"""Adapters for qualitative/event feeds.

These feeds are discovery inputs, not direct measurements of incident prevalence.
No event is scored until a human-reviewed rubric record is produced downstream.
"""
import csv
import hashlib
import io
import json
import zipfile
from datetime import datetime, timezone

from pipeline.http_client import fetch_url
from pipeline.schema import log_run, upsert_events


def _now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _candidate_tags(text: str) -> list:
    """Return broad keyword candidates for reviewer triage, never verified tags."""
    t = (text or "").lower()
    tags = []
    if any(k in t for k in (
        "threat", "intimidat", "assassinat", "attack", "militia",
        "election worker", "political violence", "bomb",
    )):
        tags.append("IND-02")
    if any(k in t for k in (
        "disinformation", "misinformation", "foreign influence",
        "propaganda", "botnet", "inauthentic",
    )):
        tags.append("IND-04")
    if any(k in t for k in ("charity", "nonprofit", "fraud", "embezzl")):
        tags.append("IND-05")
    if any(k in t for k in (
        "federal-state", "preemption", "preempt", "intergovernmental",
        "governor", "national guard",
    )):
        tags.append("IND-07")
    if any(k in t for k in (
        "constitutional", "court order", "injunction", "due process",
        "separation of powers", "supreme court", "civil rights",
    )):
        tags.append("IND-08")
    return sorted(set(tags))


def _event_id(source: str, stable_key: str) -> str:
    return source + "_" + hashlib.sha256(stable_key.encode("utf-8")).hexdigest()[:20]


def _event_row(event_id, source, published_date, event_date, title, url,
               summary, candidate_tags, retrieved_at, source_hash):
    # Verified tags remain empty until a reviewer completes the evidence rubric.
    return (
        event_id, source, published_date, event_date, title, url, summary,
        "[]", json.dumps(candidate_tags), "unreviewed", retrieved_at, source_hash,
    )


def ingest_events(conn) -> int:
    started = _now_iso()
    retrieved_at = _now_iso()
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    event_rows = []
    source_hashes = {}

    # 1. DOJ releases: useful for discovering enforcement activity, not prevalence.
    doj_url = (
        "https://www.justice.gov/api/v1/press_releases.json"
        "?pagesize=50&sort=date&direction=DESC"
    )
    raw, dhash, _ = fetch_url(doj_url, timeout=25)
    source_hashes["doj"] = dhash
    doj_items = json.loads(raw.decode("utf-8")).get("results", [])
    for item in doj_items:
        title = (item.get("title") or "").strip()
        url = item.get("url") or doj_url
        ts = item.get("date")
        published_date = (
            datetime.fromtimestamp(int(ts), timezone.utc).strftime("%Y-%m-%d")
            if ts else today
        )
        summary = (item.get("teaser") or "")[:1000]
        candidates = _candidate_tags(title + " " + summary)
        event_rows.append(_event_row(
            _event_id("doj", url + "|" + title), "doj", published_date, None,
            title, url, summary, candidates, retrieved_at, dhash,
        ))

    # Separate DOJ charity query. This is an enforcement/publication series only.
    charity_url = (
        "https://www.justice.gov/api/v1/press_releases.json"
        "?pagesize=50&sort=date&direction=DESC&parameters[title]=charity"
    )
    charity_raw, charity_hash, _ = fetch_url(charity_url, timeout=25)
    source_hashes["doj_charity"] = charity_hash
    charity_items = json.loads(charity_raw.decode("utf-8")).get("results", [])
    for item in charity_items:
        title = (item.get("title") or "").strip()
        url = item.get("url") or charity_url
        ts = item.get("date")
        published_date = (
            datetime.fromtimestamp(int(ts), timezone.utc).strftime("%Y-%m-%d")
            if ts else today
        )
        summary = (item.get("teaser") or "")[:1000]
        event_rows.append(_event_row(
            _event_id("dojcharity", url + "|" + title), "doj_charity",
            published_date, None, title, url, summary,
            _candidate_tags(title + " " + summary), retrieved_at, charity_hash,
        ))

    # 2. Federal Register: presidential-document status/type is not evidence
    # of federal-state conflict or constitutional noncompliance.
    fr_url = (
        "https://www.federalregister.gov/api/v1/documents.json"
        "?per_page=30&order=newest&conditions[type][]=PRESDOCU"
    )
    fr_raw, fr_hash, _ = fetch_url(fr_url, timeout=25)
    source_hashes["federal_register"] = fr_hash
    for doc in json.loads(fr_raw.decode("utf-8")).get("results", []):
        title = (doc.get("title") or "").strip()
        url = doc.get("html_url") or fr_url
        published_date = doc.get("publication_date") or today
        summary = (doc.get("abstract") or doc.get("subtype") or "")[:1000]
        candidates = _candidate_tags(title + " " + summary)
        event_rows.append(_event_row(
            _event_id("federal_register", url + "|" + title),
            "federal_register", published_date, None, title, url, summary,
            candidates, retrieved_at, fr_hash,
        ))

    # 3. GDELT latest 15-minute export. It is retained only as discovery material.
    # It is not a representative time series and never creates score observations.
    last_url = "https://data.gdeltproject.org/gdeltv2/lastupdate.txt"
    last_raw, last_hash, _ = fetch_url(last_url, timeout=20)
    source_hashes["gdelt_manifest"] = last_hash
    export_url = None
    for line in last_raw.decode("utf-8", "ignore").splitlines():
        parts = line.strip().split()
        if len(parts) >= 3 and parts[2].endswith(".export.CSV.zip"):
            export_url = parts[2]
            break

    if export_url:
        zip_raw, zip_hash, _ = fetch_url(export_url, timeout=30)
        source_hashes["gdelt_export"] = zip_hash
        with zipfile.ZipFile(io.BytesIO(zip_raw)) as archive:
            csv_name = archive.namelist()[0]
            with archive.open(csv_name) as csv_file:
                reader = csv.reader(
                    io.TextIOWrapper(csv_file, encoding="utf-8", errors="ignore"),
                    delimiter="\t",
                )
                for row in reader:
                    if len(row) < 61:
                        continue
                    action_country = row[53]
                    quad_class = row[29]
                    source_url = row[60]
                    if action_country != "US" or quad_class not in ("3", "4") or not source_url:
                        continue
                    try:
                        event_date = datetime.strptime(row[1], "%Y%m%d").strftime("%Y-%m-%d")
                    except (ValueError, IndexError):
                        event_date = None
                    title = f"GDELT conflict-coded record (QuadClass={quad_class}, EventCode={row[26]})"
                    summary = (
                        f"Actor1={row[6]} Actor2={row[16]} Tone={row[34]}; "
                        "GDELT machine-coded discovery record; not independently verified."
                    )
                    candidate_text = source_url + " " + row[6] + " " + row[16]
                    event_rows.append(_event_row(
                        _event_id("gdelt", row[0] + "|" + source_url),
                        "gdelt", today, event_date, title, source_url, summary,
                        _candidate_tags(candidate_text), retrieved_at, zip_hash,
                    ))

    written = upsert_events(conn, event_rows)
    # Remove legacy keyword-derived aggregates: they were not verified incident
    # counts and must not remain visible as if they were measured observations.
    conn.execute(
        "DELETE FROM observations WHERE series_id IN (?, ?, ?, ?)",
        ("event_pol_violence_count", "event_misinfo_count",
         "event_fed_state_count", "event_const_compliance_count"),
    )
    conn.commit()
    # A manifest hash identifies the set of source hashes used by this run;
    # individual event rows retain the hash of their actual source response.
    manifest_hash = hashlib.sha256(
        json.dumps(source_hashes, sort_keys=True).encode("utf-8")
    ).hexdigest()
    log_run(
        conn, "events_feed", started, _now_iso(),
        "partial", written, manifest_hash,
        "Unreviewed discovery records only; event counts intentionally not scored.",
    )
    return written
