#!/usr/bin/env python3
"""Validate the published dashboard JSON/JavaScript data contracts."""

from __future__ import annotations

import json
import math
import re
import sys
from datetime import date
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent / "data"
ASSIGNMENT_START_RE = re.compile(r"^\s*window\.(?P<name>[A-Za-z_$][\w$]*)\s*=\s*", re.DOTALL)


def _reject_constant(value: str) -> None:
    raise ValueError(f"non-standard JSON constant {value}")


def _load_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"), parse_constant=_reject_constant)


def _js_payload(path: Path, expected_name: str) -> Any:
    text = path.read_text(encoding="utf-8")
    match = ASSIGNMENT_START_RE.match(text)
    if not match:
        raise ValueError(f"{path.name}: expected window.{expected_name} JSON assignment")
    if match.group("name") != expected_name:
        raise ValueError(f"{path.name}: expected window.{expected_name}, found window.{match.group('name')}")
    decoder = json.JSONDecoder(parse_constant=_reject_constant)
    payload, end = decoder.raw_decode(text[match.end():])
    remainder = text[match.end() + end:].strip()
    if remainder.startswith(";"):
        remainder = remainder[1:].strip()
    if remainder and remainder != "window.__TIMELINE_DATA__ = window.FORECAST_TIMELINE;":
        raise ValueError(f"{path.name}: unexpected JavaScript after JSON payload")
    return payload


def _finite_numbers(value: Any, location: str = "$") -> list[str]:
    errors: list[str] = []
    if isinstance(value, float) and not math.isfinite(value):
        errors.append(f"{location}: non-finite number")
    elif isinstance(value, dict):
        for key, child in value.items():
            errors.extend(_finite_numbers(child, f"{location}.{key}"))
    elif isinstance(value, list):
        for index, child in enumerate(value):
            errors.extend(_finite_numbers(child, f"{location}[{index}]"))
    return errors


def validate_bundle(data_dir: Path = DATA_DIR) -> list[str]:
    errors: list[str] = []
    files = {
        "latest_json": data_dir / "latest.json",
        "latest_js": data_dir / "latest.js",
        "timeline_json": data_dir / "timeline.json",
        "timeline_js": data_dir / "timeline.js",
    }
    for path in files.values():
        if not path.is_file():
            errors.append(f"missing required file: {path.name}")
    if errors:
        return errors

    try:
        latest = _load_json(files["latest_json"])
        latest_js = _js_payload(files["latest_js"], "__DASHBOARD_DATA__")
        timeline = _load_json(files["timeline_json"])
        timeline_js = _js_payload(files["timeline_js"], "FORECAST_TIMELINE")
    except (OSError, UnicodeError, json.JSONDecodeError, ValueError) as exc:
        return [f"invalid dashboard data: {exc}"]

    if latest_js != latest:
        errors.append("latest.js payload differs from latest.json")
    if timeline_js != timeline:
        errors.append("timeline.js payload differs from timeline.json")

    if not isinstance(latest, dict) or not isinstance(latest.get("snapshot"), dict):
        errors.append("latest.json must contain an object snapshot")
        return errors
    snapshot = latest["snapshot"]
    if not isinstance(latest.get("forecast"), dict):
        errors.append("latest.json must contain an object forecast")
    for field in ("schema_version", "snapshot_id", "generated_at", "indicators", "patterns", "summary_scores"):
        if field not in snapshot:
            errors.append(f"snapshot missing required field: {field}")
    indicators = snapshot.get("indicators")
    if not isinstance(indicators, list) or not indicators:
        errors.append("snapshot.indicators must be a non-empty array")
    else:
        ids = [item.get("indicator_id") for item in indicators if isinstance(item, dict)]
        if len(ids) != len(indicators):
            errors.append("snapshot.indicators entries must all be objects")
        if len(ids) != len(set(ids)):
            errors.append("snapshot.indicators contains duplicate indicator_id values")
        for index, item in enumerate(indicators):
            if not isinstance(item, dict):
                continue
            if not isinstance(item.get("indicator_id"), str) or not item["indicator_id"]:
                errors.append(f"snapshot.indicators[{index}] missing indicator_id")
            scores = item.get("scores")
            if scores is not None:
                for metric in ("severity", "systemic_risk", "urgency"):
                    metric_obj = scores.get(metric) if isinstance(scores, dict) else None
                    value = metric_obj.get("value") if isinstance(metric_obj, dict) else None
                    if not isinstance(value, (int, float)) or isinstance(value, bool) or not 0 <= value <= 100:
                        errors.append(f"snapshot.indicators[{index}].scores.{metric}.value must be in [0, 100]")
    if not isinstance(snapshot.get("patterns"), list):
        errors.append("snapshot.patterns must be an array")

    forecast = latest.get("forecast")
    if isinstance(forecast, dict):
        report = forecast.get("validation_report")
        if not isinstance(report, dict):
            errors.append("forecast.validation_report must be an object")
        elif report.get("passed") is not True:
            errors.append("forecast.validation_report.passed must be true")

    if not isinstance(timeline, dict):
        errors.append("timeline.json must be an object")
        return errors
    if timeline.get("no_lookahead") is not True:
        errors.append("timeline.no_lookahead must be true")
    checkpoints = timeline.get("checkpoints")
    if not isinstance(checkpoints, list):
        errors.append("timeline.checkpoints must be an array")
    else:
        dates: list[str] = []
        for index, checkpoint in enumerate(checkpoints):
            if not isinstance(checkpoint, dict):
                errors.append(f"timeline.checkpoints[{index}] must be an object")
                continue
            raw_date = checkpoint.get("as_of_date") or checkpoint.get("date")
            try:
                dates.append(date.fromisoformat(raw_date).isoformat())
            except (TypeError, ValueError):
                errors.append(f"timeline.checkpoints[{index}] has invalid ISO date: {raw_date!r}")
            for metric in ("severity", "systemic_risk", "urgency"):
                value = checkpoint.get(metric)
                if value is not None and (
                    not isinstance(value, (int, float)) or isinstance(value, bool) or not 0 <= value <= 100
                ):
                    errors.append(f"timeline.checkpoints[{index}].{metric} must be null or in [0, 100]")
        if dates != sorted(dates):
            errors.append("timeline.checkpoints must be sorted by date ascending")
        range_obj = timeline.get("range")
        if isinstance(range_obj, dict) and range_obj.get("checkpoint_count") != len(checkpoints):
            errors.append("timeline.range.checkpoint_count does not match checkpoints length")

    errors.extend(_finite_numbers(latest, "latest"))
    errors.extend(_finite_numbers(timeline, "timeline"))
    return errors


def main() -> int:
    errors = validate_bundle()
    if errors:
        for error in errors:
            print(f"ERROR: {error}", file=sys.stderr)
        print(f"Dashboard bundle validation failed ({len(errors)} error(s)).", file=sys.stderr)
        return 1
    print("Dashboard bundle validation passed: JSON/JS parity, schema essentials, scores, and timeline integrity.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
