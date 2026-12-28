"""Import Google Trends CSV exports without relying on private endpoints.

Export each configured query from trends.google.com for the configured geography
and save it under data/google_trends/<filename>.csv. The loader accepts the
standard Explore CSV format and preserves a SHA-256 digest for provenance.
"""
from __future__ import annotations

import csv
import hashlib
import io
from datetime import date, datetime
from pathlib import Path


def _parse_date(value: str) -> date:
    value = value.strip()
    for fmt in ("%Y-%m-%d", "%Y-%m-%dT%H:%M:%S", "%m/%d/%Y", "%Y-%m", "%Y"):
        try:
            parsed = datetime.strptime(value, fmt)
            return parsed.date()
        except ValueError:
            continue
    raise ValueError(f"Unsupported Google Trends date: {value!r}")


def _parse_interest(value: str) -> float:
    value = value.strip().replace(",", "")
    if value in {"", "-"}:
        return 0.0
    if value.startswith("<"):
        return 0.5
    return float(value.rstrip("%"))


def load_trends_csv(path: Path) -> tuple[list[dict], str]:
    """Return date/value points and source hash from a Google Trends CSV export."""
    raw = path.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    # Google exports may include a UTF-8 BOM and metadata rows before the header.
    rows = list(csv.reader(io.StringIO(raw.decode("utf-8-sig"))))
    header_index = None
    for index, row in enumerate(rows):
        if row and row[0].strip().lower() in {"week", "day", "month", "date"}:
            header_index = index
            break
    if header_index is None:
        raise ValueError("Could not find a Week/Day/Month/Date header in Trends CSV")

    points = []
    for row in rows[header_index + 1:]:
        if len(row) < 2 or not row[0].strip():
            continue
        try:
            points.append({"date": _parse_date(row[0]).isoformat(),
                           "value": _parse_interest(row[1])})
        except (ValueError, TypeError):
            # Ignore footer/summary rows, but malformed data rows are not silently
            # interpreted as observations.
            if row[0].strip().lower() in {"average", "note", "notes"}:
                continue
            raise
    if not points:
        raise ValueError("Trends CSV contains no usable observations")
    points.sort(key=lambda item: item["date"])
    return points, digest
