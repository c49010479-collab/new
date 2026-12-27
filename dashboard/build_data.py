#!/usr/bin/env python3
"""Bundle Layer 1/2 snapshot + Layer 3 forecast and a compact historical timeline.

Writes:
  dashboard/data/latest.json + latest.js
  dashboard/data/timeline.json + timeline.js
"""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
OUT_DIR = ROOT / "dashboard" / "data"
OUT_DIR.mkdir(parents=True, exist_ok=True)

HEADLINE_KEYS = ("severity", "systemic_risk", "urgency")
KEY_INDICATOR_FIELDS = (
    "name",
    "data_status",
    "observation_date",
    "current_value",
    "direction",
    "is_stale",
    "data_age_days",
    "severity",
    "systemic_risk",
    "urgency",
    "measurement_confidence",
)


def pick_snapshot() -> Path:
    for name in ("scored_snapshot_v1.json", "snapshot_v1.json"):
        p = DATA_DIR / name
        if p.exists():
            return p
    raise FileNotFoundError(f"No snapshot JSON found in {DATA_DIR}/")


def pick_forecast() -> Path | None:
    for name in ("forecast_v1.json", "forecast_output_v1.json"):
        p = DATA_DIR / name
        if p.exists():
            return p
    return None


def pick_timeline_source() -> Path | None:
    candidates = (
        DATA_DIR / "timeline_v2.json",
        OUT_DIR / "timeline.json",
        DATA_DIR / "backtest_v1.json",
    )
    for path in candidates:
        if path.exists():
            return path
    return None


def _score_value(raw):
    if raw is None:
        return None
    if isinstance(raw, dict):
        return raw.get("value")
    return raw


def compact_headline(headline, checkpoint=None) -> dict:
    headline = headline or {}
    checkpoint = checkpoint or {}
    out = {}
    for key in HEADLINE_KEYS:
        value = _score_value(headline.get(key))
        if value is None:
            value = _score_value(checkpoint.get(key))
        out[key] = value
    return out


def compact_coverage(coverage):
    if coverage is None:
        return None
    if isinstance(coverage, (int, float)):
        return {"scored": coverage, "of": 15}
    if isinstance(coverage, dict):
        scored = coverage.get("scored", coverage.get("priority_15_scored_ok"))
        of_n = coverage.get("of", 15)
        out = {"scored": scored, "of": of_n}
        if "priority_15_scored_ok" in coverage:
            out["priority_15_scored_ok"] = coverage.get("priority_15_scored_ok")
        return out
    return coverage


def compact_key_indicators(raw) -> dict:
    if not raw:
        return {}
    if isinstance(raw, list):
        items = {}
        for row in raw:
            if isinstance(row, dict) and row.get("indicator_id"):
                items[row["indicator_id"]] = row
        raw = items
    if not isinstance(raw, dict):
        return {}
    out = {}
    for iid, row in raw.items():
        if not isinstance(row, dict):
            continue
        compact = {field: row.get(field) for field in KEY_INDICATOR_FIELDS if field in row}
        if "name" not in compact and row.get("indicator_id"):
            compact["name"] = row.get("indicator_id")
        out[str(iid)] = compact
    return out


def compact_pattern_list(raw) -> list:
    if raw is None:
        return []
    if isinstance(raw, list):
        out = []
        for item in raw:
            if isinstance(item, dict):
                num = item.get("pattern_number", item.get("number"))
                if num is not None:
                    out.append(num)
            else:
                out.append(item)
        return out
    return []


def compact_checkpoint(cp: dict) -> dict:
    as_of = cp.get("as_of_date") or cp.get("date")
    headline = compact_headline(cp.get("headline") or cp.get("summary_scores") or {}, cp)
    return {
        "as_of_date": as_of,
        "date": as_of,
        "headline": headline,
        "severity": headline.get("severity"),
        "systemic_risk": headline.get("systemic_risk"),
        "urgency": headline.get("urgency"),
        "coverage": compact_coverage(cp.get("coverage")),
        "patterns_triggered": compact_pattern_list(cp.get("patterns_triggered")),
        "patterns_watch_any": compact_pattern_list(cp.get("patterns_watch_any")),
        "key_indicators": compact_key_indicators(cp.get("key_indicators")),
    }


def extract_checkpoints(payload) -> list:
    if isinstance(payload, list):
        rows = payload
    elif isinstance(payload, dict):
        rows = payload.get("checkpoints") or payload.get("history") or payload.get("results") or []
    else:
        rows = []
    checkpoints = []
    for row in rows:
        if isinstance(row, dict) and (row.get("as_of_date") or row.get("date")):
            checkpoints.append(compact_checkpoint(row))
    checkpoints.sort(key=lambda c: c.get("as_of_date") or "")
    return checkpoints


def compact_annotation(raw) -> dict | None:
    if not isinstance(raw, dict):
        if isinstance(raw, str):
            return {"date": None, "label": raw}
        return None
    date = raw.get("date") or raw.get("as_of_date") or raw.get("at")
    label = raw.get("label") or raw.get("title") or raw.get("text") or raw.get("name") or raw.get("note")
    if not date and not label:
        return None
    out = {"date": date, "label": label or date}
    if raw.get("kind"):
        out["kind"] = raw.get("kind")
    if raw.get("detail"):
        out["detail"] = raw.get("detail")
    return out


def extract_annotations(payload) -> list:
    if not isinstance(payload, dict):
        return []
    rows = payload.get("annotations") or []
    if not isinstance(rows, list):
        return []
    out = []
    for row in rows:
        item = compact_annotation(row)
        if item:
            out.append(item)
    return out


def source_label(path: Path) -> str:
    try:
        return str(path.resolve().relative_to(ROOT))
    except ValueError:
        return path.name


def write_bundle(path_json: Path, path_js: Path, payload: dict, global_names: str | tuple[str, ...]) -> str:
    json_str = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    path_json.write_text(json_str, encoding="utf-8")
    names = (global_names,) if isinstance(global_names, str) else tuple(global_names)
    lines = [f"window.{names[0]} = {json_str};"]
    for extra in names[1:]:
        lines.append(f"window.{extra} = window.{names[0]};")
    path_js.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return json_str


def main() -> None:
    snap_path = pick_snapshot()
    fc_path = pick_forecast()

    snapshot = json.loads(snap_path.read_text(encoding="utf-8"))
    forecast = json.loads(fc_path.read_text(encoding="utf-8")) if fc_path else None

    bundle = {"snapshot": snapshot, "forecast": forecast}
    latest_str = write_bundle(OUT_DIR / "latest.json", OUT_DIR / "latest.js", bundle, "__DASHBOARD_DATA__")

    generated_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    timeline_path = pick_timeline_source()
    annotations = []
    raw_timeline = None
    if timeline_path:
        raw_timeline = json.loads(timeline_path.read_text(encoding="utf-8"))
        checkpoints = extract_checkpoints(raw_timeline)
        annotations = extract_annotations(raw_timeline)
        source = source_label(timeline_path)
        if isinstance(raw_timeline, dict) and raw_timeline.get("generated_at") and timeline_path == OUT_DIR / "timeline.json":
            generated_at = raw_timeline.get("generated_at") or generated_at
            source = raw_timeline.get("source") or source
        elif isinstance(raw_timeline, dict) and raw_timeline.get("generated_at_utc"):
            generated_at = raw_timeline.get("generated_at_utc") or generated_at
    else:
        checkpoints = []
        source = None

    dates = [c.get("date") or c.get("as_of_date") for c in checkpoints if c.get("date") or c.get("as_of_date")]
    source_range = raw_timeline.get("range") if isinstance(raw_timeline, dict) else None
    timeline = {
        "schema_version": (raw_timeline.get("schema_version") if isinstance(raw_timeline, dict) else None) or "timeline_v1",
        "source": source,
        "generated_at": generated_at,
        "no_lookahead": True if not isinstance(raw_timeline, dict) else bool(raw_timeline.get("no_lookahead", True)),
        "range": source_range
        or {
            "start": dates[0] if dates else None,
            "end": dates[-1] if dates else None,
            "checkpoint_count": len(checkpoints),
        },
        "checkpoints": checkpoints,
        "annotations": annotations,
    }
    timeline["range"]["checkpoint_count"] = len(checkpoints)
    timeline_str = write_bundle(
        OUT_DIR / "timeline.json",
        OUT_DIR / "timeline.js",
        timeline,
        ("FORECAST_TIMELINE", "__TIMELINE_DATA__"),
    )

    print(
        f"Bundled snapshot={snap_path.name}, forecast={fc_path.name if fc_path else 'none'} "
        f"-> {OUT_DIR}/latest.{{json,js}} ({len(latest_str):,} bytes)"
    )
    print(
        f"Bundled timeline source={source or 'none'}, checkpoints={len(checkpoints)} "
        f"-> {OUT_DIR}/timeline.{{json,js}} ({len(timeline_str):,} bytes)"
    )


if __name__ == "__main__":
    main()
