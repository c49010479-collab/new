"""Adapters for qualitative / event feeds: DOJ Press API, Federal Register API, GDELT 2.0 raw files."""

import csv
import hashlib
import io
import json
import zipfile
from collections import Counter
from datetime import datetime, timezone

from pipeline.http_client import fetch_url
from pipeline.schema import log_run, upsert_events, upsert_observations


def _now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _tag_event(text: str) -> list:
    t = text.lower()
    tags = []
    if any(k in t for k in ["threat", "intimidat", "assassinat", "attack", "militia", "election worker", "judge", "political violence", "bomb"]):
        tags.append("IND-02")
    if any(k in t for k in ["disinformation", "misinformation", "foreign influence", "propaganda", "botnet", "inauthentic"]):
        tags.append("IND-04")
    if any(k in t for k in ["charity", "nonprofit", "fraud", "embezzl"]):
        tags.append("IND-05")
    if any(k in t for k in ["state of", "governor", "national guard", "federal-state", "preempt", "sues state", "attorney general"]):
        tags.append("IND-07")
    if any(k in t for k in ["constitutional", "court order", "injunction", "due process", "separation of powers", "supreme court", "civil rights"]):
        tags.append("IND-08")
    return tags or ["IND-02"]


def ingest_events(conn) -> int:
    started = _now_iso()
    now = _now_iso()
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    event_rows = []
    obs_rows = []
    tag_counts = Counter()

    # 1. DOJ Press Releases API (recent general + charity-filtered)
    doj_url = "https://www.justice.gov/api/v1/press_releases.json?pagesize=50&sort=date&direction=DESC"
    raw, dhash, _ = fetch_url(doj_url, timeout=25)
    doj_items = json.loads(raw.decode("utf-8")).get("results", [])
    for item in doj_items:
        title = (item.get("title") or "").strip()
        url = item.get("url") or doj_url
        ts = item.get("date")
        pub_date = datetime.fromtimestamp(int(ts), timezone.utc).strftime("%Y-%m-%d") if ts else today
        teaser = (item.get("teaser") or "")[:300]
        tags = _tag_event(f"{title} {teaser}")
        for tg in tags:
            tag_counts[tg] += 1
        eid = "doj_" + hashlib.sha256(f"{url}|{title}".encode()).hexdigest()[:16]
        event_rows.append((eid, "doj", pub_date, title, url, teaser, json.dumps(tags), now, dhash))

    # DOJ charity releases (for #5 enforcement vs complaint check)
    doj_char_url = "https://www.justice.gov/api/v1/press_releases.json?pagesize=50&sort=date&direction=DESC&parameters[title]=charity"
    craw, chash, _ = fetch_url(doj_char_url, timeout=25)
    char_items = json.loads(craw.decode("utf-8")).get("results", [])
    by_ym = Counter()
    for item in char_items:
        ts = item.get("date")
        if ts:
            ym = datetime.fromtimestamp(int(ts), timezone.utc).strftime("%Y-%m-01")
            by_ym[ym] += 1
    for ym, cnt in sorted(by_ym.items()):
        obs_rows.append(("doj_charity_releases_total", ym, float(cnt), "releases", None, "US", doj_char_url, now, chash, "DOJ title=charity monthly count"))

    # 2. Federal Register Presidential Documents API
    fr_url = "https://www.federalregister.gov/api/v1/documents.json?per_page=30&order=newest&conditions[type][]=PRESDOCU"
    fraw, fhash, _ = fetch_url(fr_url, timeout=25)
    for doc in json.loads(fraw.decode("utf-8")).get("results", []):
        title = (doc.get("title") or "").strip()
        url = doc.get("html_url") or fr_url
        pub_date = doc.get("publication_date") or today
        summary = (doc.get("abstract") or doc.get("subtype") or "")[:300]
        tags = list(set(_tag_event(f"{title} {summary}") + ["IND-07", "IND-08"]))
        for tg in tags:
            tag_counts[tg] += 1
        eid = "fr_" + hashlib.sha256(f"{url}|{title}".encode()).hexdigest()[:16]
        event_rows.append((eid, "federal_register", pub_date, title, url, summary, json.dumps(sorted(tags)), now, fhash))

    # 3. GDELT 2.0 raw 15-min export file (US domestic events)
    gdelt_last_url = "http://data.gdeltproject.org/gdeltv2/lastupdate.txt"
    lraw, lhash, _ = fetch_url(gdelt_last_url, timeout=20)
    export_url = None
    for line in lraw.decode("utf-8", "ignore").splitlines():
        parts = line.strip().split()
        if len(parts) >= 3 and parts[2].endswith(".export.CSV.zip"):
            export_url = parts[2]
            break

    gdelt_us_conflict = 0
    if export_url:
        zraw, zhash, _ = fetch_url(export_url, timeout=30)
        with zipfile.ZipFile(io.BytesIO(zraw)) as zf:
            csv_name = zf.namelist()[0]
            with zf.open(csv_name) as cf:
                reader = csv.reader(io.TextIOWrapper(cf, encoding="utf-8", errors="ignore"), delimiter="\t")
                for row in reader:
                    if len(row) < 61:
                        continue
                    # Col 7 = Actor1CountryCode, Col 17 = Actor2CountryCode, Col 29 = QuadClass (3=Verbal Conflict, 4=Material Conflict), Col 53 = ActionGeo_CountryCode, Col 60 = SOURCEURL
                    action_cc = row[53]
                    quad = row[29]
                    src_url = row[60]
                    if action_cc == "US" and quad in ("3", "4") and src_url:
                        gdelt_us_conflict += 1
                        if gdelt_us_conflict <= 25:
                            tags = _tag_event(src_url)
                            for tg in tags:
                                tag_counts[tg] += 1
                            eid = "gdelt_" + hashlib.sha256(f"{row[0]}|{src_url}".encode()).hexdigest()[:16]
                            event_rows.append((eid, "gdelt", today, f"GDELT US conflict event (QuadClass={quad}, EventCode={row[26]})", src_url, f"Actor1={row[6]} Actor2={row[16]} Tone={row[34]}", json.dumps(tags), now, zhash))

    # Write candidate event counts as raw observations (pending Step 3 LLM rubric)
    count_map = [
        ("event_pol_violence_count", "IND-02"),
        ("event_misinfo_count", "IND-04"),
        ("event_fed_state_count", "IND-07"),
        ("event_const_compliance_count", "IND-08"),
    ]
    for sid, ind_id in count_map:
        obs_rows.append((sid, today, float(tag_counts[ind_id]), "events", None, "US", doj_url, now, dhash, f"Raw candidate count (GDELT US conflict={gdelt_us_conflict}); pending Step 3 rubric"))

    n_ev = upsert_events(conn, event_rows)
    n_obs = upsert_observations(conn, obs_rows)
    log_run(conn, "events_feed", started, _now_iso(), "ok", n_ev + n_obs, dhash)
    return n_ev + n_obs
