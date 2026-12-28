"""GDELT DOC API adapter for daily news-volume timelines."""

from __future__ import annotations

from datetime import date
from urllib.parse import urlencode

from pipeline.http_client import fetch_url


def fetch_news_timeline(query: str, start_date: date, end_date: date,
                        base_url: str = "https://api.gdeltproject.org/api/v2/doc/doc",
                        timeout: int = 30) -> tuple[list[dict], str]:
    """Fetch a GDELT timelinevol series and return normalized points + SHA-256."""
    if not query.strip():
        raise ValueError("GDELT query must not be empty")
    if end_date < start_date:
        raise ValueError("end_date must not precede start_date")
    params = {
        "query": query,
        "mode": "timelinevol",
        "format": "json",
        "startdatetime": start_date.strftime("%Y%m%d000000"),
        "enddatetime": end_date.strftime("%Y%m%d235959"),
        "timelinesmooth": "0",
    }
    raw, digest, _ = fetch_url(f"{base_url}?{urlencode(params)}", timeout=timeout)
    import json

    payload = json.loads(raw.decode("utf-8"))
    timelines = payload.get("timeline", [])
    if not timelines:
        return [], digest
    series = timelines[0].get("data", [])
    points = []
    for item in series:
        raw_date = str(item.get("date", ""))
        try:
            day = date.fromisoformat(raw_date[:10]) if "-" in raw_date else date(
                int(raw_date[:4]), int(raw_date[4:6]), int(raw_date[6:8])
            )
            points.append({"date": day.isoformat(), "value": float(item.get("value", 0))})
        except (TypeError, ValueError):
            continue
    return points, digest
