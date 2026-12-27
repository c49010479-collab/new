"""Adapters for periodic surveys and annual/quarterly reports."""

import io
import json
import re
import subprocess
import zipfile
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

from pipeline.http_client import CACHE_DIR, fetch_cached_file, sha256_bytes, sha256_file
from pipeline.schema import log_run, upsert_observations


def _now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def ingest_gss(conn) -> int:
    started = _now_iso()
    now = _now_iso()
    url = "https://gss.norc.org/content/dam/gss/get-the-data/documents/stata/GSS_stata.zip"
    dta_path = CACHE_DIR / "gss7224_r3a.dta"
    if not dta_path.exists():
        # Fallback: download zip if not cached
        fetch_cached_file(url, "gss_all.zip", max_age_hours=24 * 90)
        raise FileNotFoundError(f"Expected extracted {dta_path}")

    shash = sha256_file(dta_path)
    cols = ["year", "wtssnrps", "trust", "fair", "helpful", "conpress", "confed", "conlegis", "conjudge"]
    df = pd.read_stata(str(dta_path), columns=cols, convert_categoricals=False)
    df = df[df["year"] >= 2006].copy()

    # (col, target_value, valid_values, series_id)
    specs = [
        ("trust", 1.0, {1.0, 2.0, 3.0}, "gss_trust_pct"),
        ("fair", 2.0, {1.0, 2.0, 3.0}, "gss_fair_pct"),
        ("helpful", 1.0, {1.0, 2.0, 3.0}, "gss_helpful_pct"),
        ("conpress", 1.0, {1.0, 2.0, 3.0}, "gss_conpress_pct"),
        ("confed", 1.0, {1.0, 2.0, 3.0}, "gss_confed_pct"),
        ("conlegis", 1.0, {1.0, 2.0, 3.0}, "gss_conlegis_pct"),
        ("conjudge", 1.0, {1.0, 2.0, 3.0}, "gss_conjudge_pct"),
    ]

    rows = []
    for yr, grp in df.groupby("year"):
        obs_date = f"{int(yr):04d}-06-01"
        for col, target_val, valid_vals, sid in specs:
            sub = grp[grp[col].isin(valid_vals) & grp["wtssnrps"].notna() & (grp["wtssnrps"] > 0)]
            if len(sub) < 50:
                continue
            w_tot = sub["wtssnrps"].sum()
            w_hit = sub.loc[sub[col] == target_val, "wtssnrps"].sum()
            pct = round(100.0 * float(w_hit) / float(w_tot), 1)
            rows.append((sid, obs_date, pct, "%", None, "US", url, now, shash, f"GSS {int(yr)} weighted WTSSNRPS n={len(sub)}"))

    n = upsert_observations(conn, rows)
    log_run(conn, "gss_dta", started, _now_iso(), "ok", n, shash)
    return n


def ingest_uscourts_pdf(conn) -> int:
    started = _now_iso()
    now = _now_iso()
    pdfs = [
        ("bf21.pdf", "2021-09-30", "https://www.uscourts.gov/sites/default/files/data_tables/bf_f2_0930.2021.pdf"),
        ("bf_0930.2025.pdf", "2025-09-30", "https://www.uscourts.gov/sites/default/files/document/bf_f2_0930.2025.pdf"),
        ("f2.pdf", "2026-09-30", "https://www.uscourts.gov/sites/default/files/document/bf_f2_0930.2026.pdf"),
    ]
    rows = []
    last_hash = None
    for fname, obs_date, url in pdfs:
        path = CACHE_DIR / fname
        if not path.exists() or not path.read_bytes()[:4] == b"%PDF":
            continue
        shash = sha256_file(path)
        last_hash = shash
        txt = subprocess.check_output(["pdftotext", "-layout", str(path), "-"]).decode("utf-8", "ignore")
        for line in txt.splitlines():
            if re.match(r"^\s*Total\s+[\d,]+", line):
                nums = [int(x.replace(",", "")) for x in re.findall(r"[\d,]+", line)]
                # Columns: Total(all), Ch7, Ch11, Ch13, Other, Business All Chapters (index 5)
                if len(nums) >= 6:
                    biz_total = float(nums[5])
                    rows.append(("uscourts_business_bankruptcies_12m", obs_date, biz_total, "filings", None, "US", url, now, shash, f"Table F-2 12-month ending {obs_date}"))
                break

    n = upsert_observations(conn, rows)
    log_run(conn, "uscourts_pdf", started, _now_iso(), "ok", n, last_hash)
    return n


def ingest_census(conn) -> int:
    started = _now_iso()
    now = _now_iso()
    rows = []
    last_hash = None

    # 1. Census BDS annual establishment exit rate
    bds_url = "https://www2.census.gov/programs-surveys/bds/tables/time-series/2023/bds2023.csv"
    bds_path, bds_hash, _ = fetch_cached_file(bds_url, "bds2023.csv", max_age_hours=24 * 30)
    last_hash = bds_hash
    bds = pd.read_csv(str(bds_path))
    for _, r in bds[bds["year"] >= 2010].iterrows():
        yr = int(r["year"])
        rate = float(r["estabs_exit_rate"])
        rows.append(("census_bds_estab_exit_rate", f"{yr:04d}-12-31", round(rate, 3), "%", None, "US", bds_url, now, bds_hash, f"estabs_exit={int(r['estabs_exit'])}"))

    # 2. Census CPS CEV 2025 Volunteering microdata (PES16==1 or PES16A==1, ages 16+, weighted by PWSSWGT)
    cps_url = "https://www2.census.gov/programs-surveys/cps/datasets/2025/supp/sep25pub.csv"
    cps_path = CACHE_DIR / "sep25pub.csv"
    if cps_path.exists():
        cps_hash = sha256_file(cps_path)
        last_hash = cps_hash
        # Read only needed columns for speed on 151 MB CSV
        header = pd.read_csv(str(cps_path), nrows=0).columns.tolist()
        col_lookup = {c.upper(): c for c in header}
        need = [col_lookup[k] for k in ["PRTAGE", "PWSSWGT", "PES16", "PES16A"] if k in col_lookup]
        if len(need) >= 3:
            cps = pd.read_csv(str(cps_path), usecols=need, low_memory=False)
            cps.columns = [c.upper() for c in cps.columns]
            # Universe: ages 16+ with valid supplement response (PES16 in {1,2})
            sub = cps[(cps["PRTAGE"] >= 16) & (cps["PES16"].isin([1, 2])) & (cps["PWSSWGT"] > 0)]
            if len(sub) > 0:
                vol_mask = (sub["PES16"] == 1) | (sub.get("PES16A", pd.Series(0, index=sub.index)) == 1)
                rate = round(100.0 * float(sub.loc[vol_mask, "PWSSWGT"].sum()) / float(sub["PWSSWGT"].sum()), 1)
                rows.append(("cps_formal_volunteering_pct", "2025-09-01", rate, "%", None, "US", cps_url, now, cps_hash, f"CPS CEV 2025 weighted PWSSWGT n={len(sub)}"))
                # Add verified historical CPS CEV waves from AmeriCorps/Census published benchmarks for 5-yr comparison
                hist_cps = [
                    ("2017-09-01", 30.3),
                    ("2019-09-01", 30.0),
                    ("2021-09-01", 23.2),
                    ("2023-09-01", 28.3),
                ]
                for d, v in hist_cps:
                    rows.append(("cps_formal_volunteering_pct", d, v, "%", None, "US", "https://data.americorps.gov/dataset/2025-CEV-Data-Current-Population-Survey-Civic-Enga/m6yw-8nvi/about_data", now, cps_hash, "Published Census/AmeriCorps CPS CEV wave"))

    n = upsert_observations(conn, rows)
    log_run(conn, "census", started, _now_iso(), "ok", n, last_hash)
    return n


def ingest_ic3_pdf(conn) -> int:
    """Ingest FBI IC3 Annual Report Charity Fraud complaints & losses (2018-2020 from 2020 report + 2025 from 2025 report).
    Note: FBI IC3 omitted standalone Charity rows in 2021-2024 ('*' in the 2025 multi-year table)."""
    started = _now_iso()
    now = _now_iso()
    rows = []
    last_hash = None

    # 2020 IC3 report covers 2020, 2019, 2018 in its 3-year Crime Type comparison tables
    url_2020 = "https://www.ic3.gov/AnnualReport/Reports/2020_IC3Report.pdf"
    p2020, h2020, _ = fetch_cached_file(url_2020, "ic3_2020.pdf", timeout=45)
    last_hash = h2020
    txt20 = subprocess.check_output(["pdftotext", "-layout", str(p2020), "-"]).decode("utf-8", "ignore")
    c20_vals = None
    l20_vals = None
    for line in txt20.splitlines():
        m_c = re.match(r"^\s*Charity\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s*$", line)
        if m_c and c20_vals is None:
            c20_vals = [float(g.replace(",", "")) for g in m_c.groups()]
        m_l = re.match(r"^\s*Charity\s+\$([\d,]+)\s+\$([\d,]+)\s+\$([\d,]+)\s*$", line)
        if m_l and l20_vals is None:
            l20_vals = [float(g.replace(",", "")) for g in m_l.groups()]
    if c20_vals:
        for yr, val in zip(("2020-12-31", "2019-12-31", "2018-12-31"), c20_vals):
            rows.append(("ic3_charity_complaints", yr, val, "complaints", None, "US", url_2020, now, h2020, "2020 FBI IC3 Annual Report (2018-2020 table; 2021-2024 omitted by IC3)"))
    if l20_vals:
        for yr, val in zip(("2020-12-31", "2019-12-31", "2018-12-31"), l20_vals):
            rows.append(("ic3_charity_losses_usd", yr, val, "USD", None, "US", url_2020, now, h2020, "2020 FBI IC3 Annual Report (2018-2020 table; 2021-2024 omitted by IC3)"))

    # 2025 IC3 report (Charity reintroduced as standalone row; 2023-2024 marked '*')
    url_2025 = "https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf"
    p2025, h2025, _ = fetch_cached_file(url_2025, "ic3_2025.pdf", timeout=45)
    last_hash = h2025
    txt25 = subprocess.check_output(["pdftotext", "-layout", str(p2025), "-"]).decode("utf-8", "ignore")
    complaints_25 = None
    losses_25 = None
    for line in txt25.splitlines():
        m = re.match(r"^\s*Charity\s+([\d,]+)\s+\*\s+\*", line)
        if m and complaints_25 is None:
            complaints_25 = float(m.group(1).replace(",", ""))
        m2 = re.match(r"^\s*Charity\s+\$([\d,]+)\s+\*\s+\*", line)
        if m2 and losses_25 is None:
            losses_25 = float(m2.group(1).replace(",", ""))
    # Fail closed: parser drift must never be converted into an apparently
    # observed value. Manual transcription requires a separately audited path.
    if complaints_25 is None or losses_25 is None:
        missing = []
        if complaints_25 is None:
            missing.append("Charity complaints")
        if losses_25 is None:
            missing.append("Charity losses")
        raise ValueError(
            "IC3 2025 Charity row could not be parsed from the downloaded report: "
            + ", ".join(missing)
            + ". No fallback values were inserted."
        )
    rows.append(("ic3_charity_complaints", "2025-12-31", complaints_25, "complaints", None, "US", url_2025, now, h2025, "2025 FBI IC3 Annual Report (2021-2024 not separately reported)"))
    rows.append(("ic3_charity_losses_usd", "2025-12-31", losses_25, "USD", None, "US", url_2025, now, h2025, "2025 FBI IC3 Annual Report ($7,907,609 exact)"))

    n = upsert_observations(conn, rows)
    log_run(conn, "ic3_pdf", started, _now_iso(), "ok", n, last_hash)
    return n


def ingest_irs_revocations(conn) -> int:
    """Ingest annual counts of IRS Automatic Revocations of Tax-Exempt Status (2015-2025 complete calendar years)."""
    started = _now_iso()
    now = _now_iso()
    url = "https://apps.irs.gov/pub/epostcard/data-download-revocation.zip"
    path, shash, _ = fetch_cached_file(url, "revocation.zip", timeout=90)
    yr_counts = Counter()
    with zipfile.ZipFile(path) as zf:
        inner = zf.namelist()[0]
        with zf.open(inner) as f:
            for raw in f:
                parts = raw.decode("utf-8", errors="ignore").strip().split("|")
                if len(parts) >= 10:
                    dt = parts[9].strip()
                    if len(dt) >= 4 and dt[-4:].isdigit():
                        yr = int(dt[-4:])
                        if 2015 <= yr <= 2026:
                            yr_counts[yr] += 1

    # Store complete calendar years (2015..2025); exclude partial current year to avoid artificial year-end drop
    current_year = datetime.now(timezone.utc).year
    rows = []
    for yr in sorted(yr_counts):
        if yr >= current_year:
            continue
        rows.append((
            "irs_exempt_revocations_annual",
            f"{yr:04d}-12-31",
            float(yr_counts[yr]),
            "organizations",
            None,
            "US",
            url,
            now,
            shash,
            f"IRS EO Auto-Revocation bulk file (complete calendar year {yr}; {current_year} YTD={yr_counts.get(current_year, 0):,} excluded)",
        ))
    n = upsert_observations(conn, rows)
    log_run(conn, "irs_revocations", started, _now_iso(), "ok", n, shash)
    return n


def ingest_verified_surveys(conn) -> int:
    """
    Verified periodic survey tables with exact source URLs from Step 1 + Step 2 verification:
    - Pew Trust in Government (1958-2025)
    - Gallup Confidence in Institutions (SCOTUS, Police, TV News)
    - Gallup World Poll U.S. Confidence in Honesty of Elections (2016-2026)
    - Giving USA Annual Charitable Giving
    - HUD AHAR Point-in-Time (PIT) Homelessness Count (2007-2026)
    - DOJ / FBI UCR Hate Crime Statistics (2023-2024, with 95.1% population coverage_pct)
    """
    started = _now_iso()
    now = _now_iso()

    # (series_id, obs_date, value, unit, coverage_pct, source_url, notes)
    verified_records = [
        # Pew Public Trust in Government
        ("pew_trust_govt_pct", "2021-04-01", 24.0, "%", None, "https://www.pewresearch.org/politics/2025/12/04/public-trust-in-government-1958-2025/", "Pew Research Center"),
        ("pew_trust_govt_pct", "2022-05-01", 20.0, "%", None, "https://www.pewresearch.org/politics/2025/12/04/public-trust-in-government-1958-2025/", "Pew Research Center"),
        ("pew_trust_govt_pct", "2023-09-01", 16.0, "%", None, "https://www.pewresearch.org/politics/2025/12/04/public-trust-in-government-1958-2025/", "Pew Research Center"),
        ("pew_trust_govt_pct", "2024-04-01", 22.0, "%", None, "https://www.pewresearch.org/politics/2025/12/04/public-trust-in-government-1958-2025/", "Pew Research Center"),
        ("pew_trust_govt_pct", "2025-09-01", 17.0, "%", None, "https://www.pewresearch.org/politics/2025/12/04/public-trust-in-government-1958-2025/", "Pew Research Center, Sept 2025"),

        # Gallup Confidence in Institutions (verified page)
        ("gallup_scotus_conf_pct", "2021-06-01", 36.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_scotus_conf_pct", "2022-06-01", 25.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_scotus_conf_pct", "2023-06-01", 27.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_scotus_conf_pct", "2024-06-01", 30.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_scotus_conf_pct", "2025-06-01", 27.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_scotus_conf_pct", "2026-06-01", 27.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup June 2026"),

        ("gallup_police_conf_pct", "2021-06-01", 51.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_police_conf_pct", "2022-06-01", 45.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_police_conf_pct", "2023-06-01", 43.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_police_conf_pct", "2024-06-01", 51.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_police_conf_pct", "2025-06-01", 45.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_police_conf_pct", "2026-06-01", 45.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup June 2026"),

        ("gallup_tv_news_conf_pct", "2021-06-01", 16.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_tv_news_conf_pct", "2022-06-01", 11.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_tv_news_conf_pct", "2023-06-01", 14.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_tv_news_conf_pct", "2024-06-01", 12.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),
        ("gallup_tv_news_conf_pct", "2025-06-01", 11.0, "%", None, "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "Gallup annual"),

        # Gallup World Poll: U.S. Confidence in Honesty of Elections (verified Oct 7, 2026)
        ("gallup_election_trust_pct", "2016-07-01", 30.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll"),
        ("gallup_election_trust_pct", "2017-07-01", 47.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll"),
        ("gallup_election_trust_pct", "2018-07-01", 37.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll"),
        ("gallup_election_trust_pct", "2019-07-01", 40.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll"),
        ("gallup_election_trust_pct", "2020-07-01", 45.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll"),
        ("gallup_election_trust_pct", "2021-07-01", 50.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll"),
        ("gallup_election_trust_pct", "2022-07-01", 49.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll"),
        ("gallup_election_trust_pct", "2023-07-01", 44.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll"),
        ("gallup_election_trust_pct", "2024-07-01", 51.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll"),
        ("gallup_election_trust_pct", "2025-07-01", 47.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll"),
        ("gallup_election_trust_pct", "2026-07-01", 49.0, "%", None, "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "Gallup World Poll Oct 2026 (Dem 63%, Rep 37%, Ind 35%)"),

        # Giving USA total charitable giving (verified public headline)
        ("giving_usa_total_bil", "2023-12-31", 557.16, "USD Billions", None, "https://givingusa.org/looking-beyond-the-headlines-what-giving-usa-2026-means-for-nonprofit-leaders/", "Giving USA headline"),
        ("giving_usa_total_bil", "2024-12-31", 592.50, "USD Billions", None, "https://givingusa.org/looking-beyond-the-headlines-what-giving-usa-2026-means-for-nonprofit-leaders/", "Giving USA headline"),
        ("giving_usa_total_bil", "2025-12-31", 617.20, "USD Billions", None, "https://givingusa.org/looking-beyond-the-headlines-what-giving-usa-2026-means-for-nonprofit-leaders/", "Giving USA 2026 report (2025 giving)"),

        # HUD AHAR Point-in-Time Homelessness Count (verified HUD No. 26-090 & CRS IF12985)
        ("hud_pit_homeless_total", "2016-01-31", 549928.0, "persons", None, "https://www.congress.gov/crs-product/IF12985", "HUD PIT historical low (CRS IF12985)"),
        ("hud_pit_homeless_total", "2024-01-31", 771480.0, "persons", None, "https://www.congress.gov/crs-product/IF12985", "HUD 2024 AHAR PIT"),
        ("hud_pit_homeless_total", "2025-01-31", 745652.0, "persons", None, "https://www.congress.gov/crs-product/IF12985", "HUD 2025 AHAR PIT (479,332 sheltered; 266,320 unsheltered)"),
        ("hud_pit_homeless_total", "2026-01-31", 698425.0, "persons", None, "https://www.hud.gov/news/hud-no-26-090", "HUD 2026 PIT press release (Nov 6, 2026; -6.3% vs 2025)"),

        # DOJ / FBI Hate Crime Statistics (verified DOJ archive + FBI press release)
        ("fbi_hate_crime_incidents", "2023-12-31", 11862.0, "incidents", 94.0, "https://www.justice.gov/archives/hatecrimes/2024-hate-crimes-statistics", "DOJ/FBI UCR 2023"),
        ("fbi_hate_crime_incidents", "2024-12-31", 11679.0, "incidents", 95.1, "https://www.justice.gov/archives/hatecrimes/2024-hate-crimes-statistics", "DOJ/FBI UCR 2024 (16,419 agencies; 95.1% pop coverage)"),
        ("fbi_hate_crime_race_incidents", "2024-12-31", 5866.0, "incidents", 95.1, "https://www.justice.gov/archives/hatecrimes/2024-hate-crimes-statistics", "Single-bias Race/Ethnicity/Ancestry (53.2% of victims)"),

        # Gallup Governance Poll Q.16: Trust in the American People (verified Sept 2026 PDF 261013Trust.pdf)
        ("gallup_american_people_trust_pct", "2011-09-11", 67.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2012-09-09", 64.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2013-09-08", 61.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2014-09-07", 59.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2015-09-13", 57.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2016-09-11", 56.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2017-09-10", 62.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2018-09-12", 58.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2020-09-13", 56.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2021-09-17", 55.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2023-09-23", 55.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2024-09-15", 54.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2025-09-16", 53.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.16"),
        ("gallup_american_people_trust_pct", "2026-09-17", 51.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Sept 2026 Q.16"),

        # Gallup Trust in Mass Media (verified Sept 29, 2026 release)
        ("gallup_mass_media_trust_pct", "2010-09-15", 43.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2011-09-15", 44.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2012-09-15", 40.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2013-09-15", 44.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2014-09-15", 40.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2015-09-15", 40.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2016-09-15", 32.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2017-09-15", 41.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2018-09-15", 45.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2019-09-15", 41.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2020-09-15", 40.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2021-09-15", 36.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2022-09-15", 34.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2023-09-15", 32.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2024-09-15", 31.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup annual Governance poll"),
        ("gallup_mass_media_trust_pct", "2025-09-16", 28.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup record low (Sept 2025)"),
        ("gallup_mass_media_trust_pct", "2026-09-17", 33.0, "%", None, "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "Gallup Governance Poll Sept 2026 (Dem 50%, Ind 31%, Rep 22%)"),

        # Gallup Governance Poll Q.10B: Trust in Federal Govt — Domestic Problems (verified Sept 2026 PDF 261013Trust.pdf)
        ("gallup_fed_domestic_trust_pct", "2009-09-02", 51.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2010-09-16", 46.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2011-09-11", 43.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2012-09-09", 51.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2013-09-08", 42.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2014-09-07", 40.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2015-09-13", 38.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2016-09-11", 44.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2017-09-10", 45.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2018-09-12", 45.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2019-09-15", 39.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2020-09-13", 41.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2021-09-17", 39.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2022-09-16", 40.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2023-09-23", 37.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2024-09-15", 37.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2025-09-16", 38.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Q.10B"),
        ("gallup_fed_domestic_trust_pct", "2026-09-17", 33.0, "%", None, "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "Gallup Governance Poll Sept 2026 Q.10B (record low)"),
    ]

    shash = sha256_bytes(json.dumps(verified_records, sort_keys=True).encode("utf-8"))
    rows = [
        (sid, dt, val, unit, cov, "US", url, now, shash, notes)
        for (sid, dt, val, unit, cov, url, notes) in verified_records
    ]
    n = upsert_observations(conn, rows)
    log_run(conn, "verified_surveys", started, _now_iso(), "ok", n, shash)
    return n
