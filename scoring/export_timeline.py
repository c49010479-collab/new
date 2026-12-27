#!/usr/bin/env python3
"""Export 2016-2026 historical timeline JSON/JS for the dashboard scrubber.

Reads data/backtest_v1.json (strict no-lookahead checkpoints) and emits:
  - data/timeline_v2.json
  - data/timeline_v1.json
  - dashboard/data/timeline.json
  - dashboard/data/timeline.js  (window.FORECAST_TIMELINE = ... for file:// fallback)
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parent.parent
BACKTEST_PATH = ROOT / "data" / "backtest_v1.json"
OUT_DATA_V2 = ROOT / "data" / "timeline_v2.json"
OUT_DATA_V1 = ROOT / "data" / "timeline_v1.json"
OUT_DASH_JSON = ROOT / "dashboard" / "data" / "timeline.json"
OUT_DASH_JS = ROOT / "dashboard" / "data" / "timeline.js"

START_DATE = "2016-01-01"

ANNOTATIONS = [
    {"date": "2018-12-31", "label": "2018-19 Calm Baseline"},
    {"date": "2020-04-30", "label": "COVID-19 Shock"},
    {"date": "2022-09-30", "label": "2022 Rate Tightening"},
    {"date": "2023-03-31", "label": "SVB / Bank Stress"},
    {"date": "2026-12-26", "label": "Current Snapshot"},
]


def build_timeline(backtest: Dict[str, Any], start_date: str = START_DATE) -> Dict[str, Any]:
    checkpoints_out: List[Dict[str, Any]] = []
    for cp in backtest.get("checkpoints", []):
        dt = cp["as_of_date"]
        if dt < start_date:
            continue
        headline = cp["headline"]
        cov = cp.get("coverage", {})
        doms: Dict[str, Dict[str, Any]] = {}
        for k, v in (cp.get("domain_scores") or {}).items():
            if isinstance(v, dict):
                doms[k] = {
                    "severity": v.get("severity"),
                    "systemic_risk": v.get("systemic_risk"),
                    "urgency": v.get("urgency"),
                    "scored_indicator_count": v.get("scored_indicator_count", 0),
                }
        inds_out: Dict[str, Dict[str, Any]] = {}
        for iid, rec in (cp.get("all_priority_indicators") or {}).items():
            inds_out[iid] = {
                "severity": rec.get("severity"),
                "systemic_risk": rec.get("systemic_risk"),
                "urgency": rec.get("urgency"),
                "direction": rec.get("direction"),
            }
        checkpoints_out.append(
            {
                # backtest_v1.json-compatible keys
                "as_of_date": dt,
                "headline": headline,
                "coverage": cov,
                "patterns_triggered": cp.get("patterns_triggered", []),
                "patterns_watch_any": cp.get("patterns_watch_any", []),
                "key_indicators": cp.get("key_indicators", {}),
                # compact flat aliases for lightweight chart rendering
                "date": dt,
                "severity": headline["severity"]["value"],
                "systemic_risk": headline["systemic_risk"]["value"],
                "urgency": headline["urgency"]["value"],
                "scored_priority_count": cov.get("scored_priority_count", 0),
                "total_priority_count": cov.get("total_priority_count", 15),
                "triggered_patterns": cp.get("patterns_triggered", []),
                "watch_patterns": cp.get("patterns_watch_any", []),
                "domains": doms,
                "indicators": inds_out,
            }
        )

    dates = [c["date"] for c in checkpoints_out]
    return {
        "schema_version": "timeline_v1",
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "no_lookahead": True,
        "range": {
            "start": dates[0] if dates else None,
            "end": dates[-1] if dates else None,
            "checkpoint_count": len(checkpoints_out),
        },
        "annotations": [a for a in ANNOTATIONS if a["date"] in set(dates)],
        "checkpoints": checkpoints_out,
    }


def main() -> None:
    backtest = json.loads(BACKTEST_PATH.read_text(encoding="utf-8"))
    timeline = build_timeline(backtest)
    payload = json.dumps(timeline, indent=2) + "\n"

    OUT_DATA_V2.write_text(payload, encoding="utf-8")
    OUT_DATA_V1.write_text(payload, encoding="utf-8")
    OUT_DASH_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_DASH_JSON.write_text(payload, encoding="utf-8")
    OUT_DASH_JS.write_text(f"window.FORECAST_TIMELINE = {payload};\n", encoding="utf-8")
    print(
        f"Exported timeline (v2/v1/dashboard): {timeline['range']['checkpoint_count']} checkpoints "
        f"({timeline['range']['start']} -> {timeline['range']['end']}), {len(payload)} bytes"
    )


if __name__ == "__main__":
    main()
