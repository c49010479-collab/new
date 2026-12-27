"""Adapters for live quantitative feeds: BLS, FRED, FDIC, Treasury, NY Fed, FBI CDE."""

import csv
import io
import json
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from typing import List, Tuple

import openpyxl

from pipeline.http_client import fetch_cached_file, fetch_url
from pipeline.schema import log_run, upsert_observations


def _now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def ingest_bls(conn) -> int:
    started = _now_iso()
    url = "https://api.bls.gov/publicAPI/v2/timeseries/data/"
    bls_map = {
        "LNS14000000": ("bls_unemployment_rate", "%"),
        "LNS13327709": ("bls_u6_underemployment", "%"),
        "CES0500000013": ("bls_real_hourly_earnings", "1982-84 USD"),
        "CES0500000003": ("bls_nominal_hourly_earnings", "USD"),
        "CUUR0000SA0": (None, "index"),  # converted to YoY % -> bls_cpi_u_yoy_pct
    }
    payload = {
        "seriesid": list(bls_map.keys()),
        "startyear": "2017",
        "endyear": "2026",
    }
    try:
        raw, shash, _ = fetch_url(url, method="POST", json_body=payload, timeout=30)
        data = json.loads(raw.decode("utf-8"))
        rows = []
        cpi_levels = {}
        now = _now_iso()

        for s in data.get("Results", {}).get("series", []):
            sid_bls = s["seriesID"]
            target_sid, unit = bls_map[sid_bls]
            s_url = f"https://api.bls.gov/publicAPI/v2/timeseries/data/{sid_bls}"
            for item in s.get("data", []):
                period = item.get("period", "")
                if not period.startswith("M") or period == "M13":
                    continue
                month = int(period[1:])
                year = int(item["year"])
                obs_date = f"{year:04d}-{month:02d}-01"
                try:
                    val = float(item["value"])
                except (ValueError, TypeError):
                    continue
                if sid_bls == "CUUR0000SA0":
                    cpi_levels[(year, month)] = val
                else:
                    rows.append((target_sid, obs_date, val, unit, None, "US", s_url, now, shash, None))

        # Compute CPI-U YoY %
        cpi_url = "https://api.bls.gov/publicAPI/v2/timeseries/data/CUUR0000SA0"
        for (y, m), val in sorted(cpi_levels.items()):
            prev = cpi_levels.get((y - 1, m))
            if prev and prev > 0:
                yoy = round((val / prev - 1.0) * 100.0, 2)
                rows.append(("bls_cpi_u_yoy_pct", f"{y:04d}-{m:02d}-01", yoy, "%", None, "US", cpi_url, now, shash, "Computed YoY from CUUR0000SA0"))

        n = upsert_observations(conn, rows)
        log_run(conn, "bls_api", started, _now_iso(), "ok", n, shash)
        return n
    except Exception as exc:
        log_run(conn, "bls_api", started, _now_iso(), "error", 0, None, str(exc))
        raise


def ingest_fred(conn) -> int:
    started = _now_iso()
    # Always pass cosd= so daily series never hit the ~1 MB cutoff
    fred_series = [
        ("ICSA", "fred_initial_claims", "claims", "2016-01-01"),
        ("LES1252881600Q", "fred_median_weekly_real_earnings", "1982-84 USD", "2016-01-01"),
        ("DRCCLACBS", "fred_bank_cc_delinq", "%", "2016-01-01"),
        ("TDSP", "fred_household_dsr", "%", "2016-01-01"),
        ("DPSACBW027SBOG", "fred_weekly_bank_deposits", "USD Billions", "2016-01-01"),
        ("WRESBAL", "fred_fed_reserves", "USD Millions", "2016-01-01"),
        ("DRBLACBS", "fred_business_loan_delinq", "%", "2016-01-01"),
        ("GFDEGDQ188S", "fred_debt_pct_gdp", "%", "2016-01-01"),
        ("FYFSGDA188S", "fred_deficit_pct_gdp", "%", "2016-01-01"),
        ("BAMLH0A0HYM2", "fred_hy_oas_spread", "%", "2020-01-01"),
        ("A191RL1Q225SBEA", "fred_real_gdp_growth", "%", "2016-01-01"),
        ("UMCSENT", "fred_umcsent", "index", "2016-01-01"),
        ("USEPUINDXM", "fred_epu_index", "index", "2016-01-01"),
    ]
    total_rows = 0
    errors = []
    now = _now_iso()
    for fred_id, target_sid, unit, cosd in fred_series:
        url = f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={fred_id}&cosd={cosd}"
        try:
            raw, shash, _ = fetch_url(url, timeout=25)
            reader = csv.reader(io.StringIO(raw.decode("utf-8")))
            header = next(reader, None)
            rows = []
            for row in reader:
                if len(row) < 2 or not row[1] or row[1] == ".":
                    continue
                obs_date = row[0].strip()
                val = float(row[1])
                rows.append((target_sid, obs_date, val, unit, None, "US", url, now, shash, None))
            total_rows += upsert_observations(conn, rows)
        except Exception as exc:
            errors.append(f"{fred_id}: {exc}")

    status = "ok" if not errors else ("partial" if total_rows > 0 else "error")
    log_run(conn, "fred_csv", started, _now_iso(), status, total_rows, None, "; ".join(errors) if errors else None)
    return total_rows


def ingest_fdic(conn) -> int:
    started = _now_iso()
    now = _now_iso()
    rows = []
    # 1. Quarterly aggregated financials
    agg_url = (
        "https://api.fdic.gov/banks/financials?"
        "filters=REPDTE:[20160331 TO 20261231]&fields=REPDTE&agg_by=REPDTE"
        "&agg_sum_fields=DEP,ASSET,EQ,DEPUNINS,DEPINS,COREDEP,RBCT1J&agg_limit=100&limit=1"
    )
    raw, shash, _ = fetch_url(agg_url, timeout=30)
    data = json.loads(raw.decode("utf-8"))
    for entry in data.get("data", []):
        d = entry.get("data", {})
        rep = str(d.get("REPDTE", ""))
        if len(rep) != 8:
            continue
        obs_date = f"{rep[:4]}-{rep[4:6]}-{rep[6:8]}"
        dep = d.get("sum_DEP")
        asset = d.get("sum_ASSET")
        eq = d.get("sum_EQ")
        depunins = d.get("sum_DEPUNINS")
        coredep = d.get("sum_COREDEP")
        rbct1j = d.get("sum_RBCT1J")
        cnt = d.get("count")

        if dep:
            # FDIC reports in thousands of dollars -> Trillions = / 1e9
            rows.append(("fdic_total_deposits_tril", obs_date, round(dep / 1e9, 4), "USD Trillions", None, "US", agg_url, now, shash, f"n={cnt} banks"))
            if depunins is not None:
                rows.append(("fdic_uninsured_dep_share", obs_date, round(100.0 * depunins / dep, 2), "%", None, "US", agg_url, now, shash, None))
            if coredep is not None:
                rows.append(("fdic_core_dep_share", obs_date, round(100.0 * coredep / dep, 2), "%", None, "US", agg_url, now, shash, None))
        if asset:
            if rbct1j is not None:
                rows.append(("fdic_tier1_leverage_ratio", obs_date, round(100.0 * rbct1j / asset, 3), "%", None, "US", agg_url, now, shash, "sum(RBCT1J)/sum(ASSET)"))
            if eq is not None:
                rows.append(("fdic_equity_to_assets", obs_date, round(100.0 * eq / asset, 3), "%", None, "US", agg_url, now, shash, "sum(EQ)/sum(ASSET)"))

    # 2. FDIC bank failures -> trailing 12-month count at quarter ends
    fail_url = "https://api.fdic.gov/banks/failures?fields=NAME,FAILDATE,QBFASSET&sort_by=FAILDATE&sort_order=DESC&limit=200"
    fraw, fhash, _ = fetch_url(fail_url, timeout=30)
    fdata = json.loads(fraw.decode("utf-8"))
    fail_dates = []
    for entry in fdata.get("data", []):
        fd = entry.get("data", {}).get("FAILDATE")
        if fd:
            try:
                fail_dates.append(datetime.strptime(fd, "%m/%d/%Y").date())
            except ValueError:
                pass

    # Compute trailing 12-month failures at each quarter end from 2017-Q1 to 2026-Q4 (Dec 26, 2026)
    q_ends = []
    for y in range(2017, 2027):
        for m, day in [(3, 31), (6, 30), (9, 30), (12, 31)]:
            dt = datetime(y, m, day).date()
            if dt <= datetime(2026, 12, 31).date():
                q_ends.append(dt)
    for qe in q_ends:
        # Count failures in (qe - 365 days, qe]
        c = sum(1 for fd in fail_dates if 0 <= (qe - fd).days < 365)
        obs_str = qe.strftime("%Y-%m-%d")
        rows.append(("fdic_failures_trailing_4q", obs_str, float(c), "banks", None, "US", fail_url, now, fhash, "Rolling 365-day FDIC failure count"))

    n = upsert_observations(conn, rows)
    log_run(conn, "fdic_api", started, _now_iso(), "ok", n, shash)
    return n


def ingest_treasury(conn) -> int:
    started = _now_iso()
    now = _now_iso()
    rows = []

    # 1. Debt to the Penny (monthly snapshots + latest 30 daily points for fast storage & sparklines)
    debt_url = (
        "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny"
        "?filter=record_date:gte:2019-01-01&sort=-record_date&page[size]=2500"
    )
    raw, shash, _ = fetch_url(debt_url, timeout=30)
    ddata = json.loads(raw.decode("utf-8")).get("data", [])
    seen_ym = set()
    for idx, rec in enumerate(ddata):
        rd = rec.get("record_date")
        tot = rec.get("tot_pub_debt_out_amt")
        if not rd or not tot or tot == "null":
            continue
        ym = rd[:7]
        # Keep latest 15 daily observations + one (latest) observation per month for history
        if idx < 15 or ym not in seen_ym:
            seen_ym.add(ym)
            rows.append(("treasury_debt_total_tril", rd, round(float(tot) / 1e12, 4), "USD Trillions", None, "US", debt_url, now, shash, None))

    # 2. Average interest rates on Treasury securities (Total Interest-bearing Debt)
    air_url = (
        "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates"
        "?filter=record_date:gte:2018-01-01,security_desc:eq:Total%20Interest-bearing%20Debt&sort=-record_date&page[size]=200"
    )
    araw, ahash, _ = fetch_url(air_url, timeout=30)
    for rec in json.loads(araw.decode("utf-8")).get("data", []):
        rd = rec.get("record_date")
        rate = rec.get("avg_interest_rate_amt")
        if rd and rate and rate != "null":
            rows.append(("treasury_avg_interest_rate", rd, float(rate), "%", None, "US", air_url, now, ahash, None))

    # 3. MTS Table 9: FY Net Interest as % of Total Receipts (September records = full FY)
    mts_url = (
        "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/mts/mts_table_9"
        "?filter=record_calendar_month:eq:09,record_date:gte:2018-01-01&sort=-record_date&page[size]=500"
    )
    mraw, mhash, _ = fetch_url(mts_url, timeout=30)
    fy_interest = {}
    fy_receipts = {}
    for rec in json.loads(mraw.decode("utf-8")).get("data", []):
        rd = rec.get("record_date")
        desc = (rec.get("classification_desc") or "").strip()
        fytd = rec.get("current_fytd_rcpt_outly_amt")
        if not rd or not fytd or fytd == "null":
            continue
        val = float(fytd)
        if desc == "Net Interest":
            fy_interest[rd] = val
        elif desc == "Total" and val > 1e12:
            # MTS Table 9 has two 'Total' rows: Total Receipts (smaller) and Total Outlays (larger)
            fy_receipts[rd] = min(fy_receipts[rd], val) if rd in fy_receipts else val
    for rd in sorted(fy_interest.keys()):
        if rd in fy_receipts and fy_receipts[rd] > 0:
            pct = round(100.0 * fy_interest[rd] / fy_receipts[rd], 2)
            rows.append(("treasury_interest_pct_receipts", rd, pct, "%", None, "US", mts_url, now, mhash, f"NetInterest={fy_interest[rd]:.0f}M, Receipts={fy_receipts[rd]:.0f}M"))

    # 4. Daily Treasury Yield Curve XML (2021..2026)
    ns = {
        "atom": "http://www.w3.org/2005/Atom",
        "m": "http://schemas.microsoft.com/ado/2007/08/dataservices/metadata",
        "d": "http://schemas.microsoft.com/ado/2007/08/dataservices",
    }
    for yr in range(2021, 2027):
        yc_url = f"https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve&field_tdr_date_value={yr}"
        yraw, yhash, _ = fetch_url(yc_url, timeout=30)
        root = ET.fromstring(yraw)
        entries = root.findall(".//m:properties", ns)
        # Keep every Friday/month-end + last 15 days of 2026 to keep DB compact and fast
        for idx, props in enumerate(entries):
            dt_el = props.find("d:NEW_DATE", ns)
            y10_el = props.find("d:BC_10YEAR", ns)
            y2_el = props.find("d:BC_2YEAR", ns)
            if dt_el is None or not dt_el.text:
                continue
            obs_date = dt_el.text[:10]
            keep = (yr == 2026 and idx >= len(entries) - 20) or (idx % 5 == 0) or (idx == len(entries) - 1)
            if not keep:
                continue
            if y10_el is not None and y10_el.text:
                rows.append(("treasury_10y_yield", obs_date, float(y10_el.text), "%", None, "US", yc_url, now, yhash, None))
            if y2_el is not None and y2_el.text:
                rows.append(("treasury_2y_yield", obs_date, float(y2_el.text), "%", None, "US", yc_url, now, yhash, None))

    n = upsert_observations(conn, rows)
    log_run(conn, "treasury", started, _now_iso(), "ok", n, shash)
    return n


def ingest_nyfed(conn) -> int:
    started = _now_iso()
    now = _now_iso()
    url = "https://www.newyorkfed.org/medialibrary/interactives/householdcredit/data/xls/hhd_c_report_2026q3.xlsx"
    path, shash, _ = fetch_cached_file(url, "hhdc_2026q3.xlsx", max_age_hours=336)
    wb = openpyxl.load_workbook(str(path), read_only=True, data_only=True)
    ws = wb["Page 12 Data"]
    rows = []
    # Page 12 columns: (0) Quarter 'YY:QN', (1) Mortgage, (2) HE Revolving, (3) Auto, (4) Credit Card, (5) Student Loan, (6) Other, (7) All
    q_to_date = {"Q1": "03-31", "Q2": "06-30", "Q3": "09-30", "Q4": "12-31"}
    col_map = [
        (7, "nyfed_delinq_all_90p"),
        (1, "nyfed_delinq_mortgage_90p"),
        (3, "nyfed_delinq_auto_90p"),
        (4, "nyfed_delinq_cc_90p"),
        (5, "nyfed_delinq_student_90p"),
    ]
    for row in ws.iter_rows(values_only=True):
        if not row or not isinstance(row[0], str) or ":Q" not in row[0]:
            continue
        yy, q = row[0].strip().split(":")
        year = 2000 + int(yy)
        if year < 2016:
            continue
        obs_date = f"{year:04d}-{q_to_date[q]}"
        for col_idx, sid in col_map:
            val = row[col_idx]
            if val is not None:
                rows.append((sid, obs_date, round(float(val), 3), "%", None, "US", url, now, shash, "NY Fed HHDC Page 12"))

    wb.close()
    n = upsert_observations(conn, rows)
    log_run(conn, "nyfed_hhdc", started, _now_iso(), "ok", n, shash)
    return n


def ingest_fbi_cde(conn) -> int:
    started = _now_iso()
    now = _now_iso()
    url = "https://cde.ucr.cjis.gov/LATEST/summarized/national/violent-crime?from=01-2020&to=12-2026"
    raw, shash, _ = fetch_url(url, timeout=30)
    data = json.loads(raw.decode("utf-8"))
    rates = data.get("offenses", {}).get("rates", {}).get("United States Offenses", {})
    pops = data.get("populations", {}).get("participated_population", {}).get("United States", {})
    tot_pops = data.get("populations", {}).get("population", {}).get("United States", {})
    # Also check tooltips / percent_agencies_reporting if available
    pct_cov = data.get("tooltips", {}).get("Percent of Population Covered", {}).get("United States", {})

    rows = []
    for ym_str, rate in rates.items():
        if rate is None or "-" not in ym_str:
            continue
        mm, yyyy = ym_str.split("-")
        obs_date = f"{int(yyyy):04d}-{int(mm):02d}-01"
        cov = None
        if ym_str in pct_cov and pct_cov[ym_str] is not None:
            cov = float(pct_cov[ym_str])
        elif ym_str in pops and ym_str in tot_pops and tot_pops[ym_str]:
            cov = round(100.0 * float(pops[ym_str]) / float(tot_pops[ym_str]), 2)

        rows.append(("fbi_violent_crime_rate_raw", obs_date, float(rate), "per 100k", cov, "US", url, now, shash, "Unfiltered FBI CDE"))
        if cov is not None and cov >= 85.0:
            rows.append(("fbi_violent_crime_rate", obs_date, float(rate), "per 100k", cov, "US", url, now, shash, "Filtered coverage_pct >= 85%"))

    n = upsert_observations(conn, rows)
    log_run(conn, "fbi_cde", started, _now_iso(), "ok", n, shash)
    return n
