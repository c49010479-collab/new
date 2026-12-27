"""CLI entry point for Layer 3 Forecasting Engine."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from .config import LLMConfig
from .engine import run_forecast

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    parser = argparse.ArgumentParser(description="Run Layer 3 Forecasting & Scenario Engine.")
    parser.add_argument(
        "--snapshot",
        default=str(ROOT / "data" / "scored_snapshot_v1.json"),
        help="Path to Layer 1/2 scored_snapshot_v1.json (falls back to snapshot_v1.json if specified).",
    )
    parser.add_argument(
        "--db",
        default=str(ROOT / "data" / "forecast.db"),
        help="Path to SQLite forecast.db for rubric_versions and forecast_runs.",
    )
    parser.add_argument(
        "--out",
        default=str(ROOT / "data" / "forecast_v1.json"),
        help="Path to write ForecastOutput JSON.",
    )
    parser.add_argument(
        "--dashboard-dir",
        default=None,
        help="Optional directory to emit combined latest.json + latest.js bundle (e.g. dashboard/data).",
    )
    args = parser.parse_args()

    snap_path = Path(args.snapshot)
    if not snap_path.exists():
        print(f"Snapshot not found: {snap_path}", file=sys.stderr)
        return 1

    cfg = LLMConfig.from_env()
    result = run_forecast(
        snapshot_path=snap_path,
        db_path=args.db,
        output_path=args.out,
        dashboard_data_dir=args.dashboard_dir,
        config=cfg,
    )
    rep = result["validation_report"]
    print(
        f"Forecast {result['forecast_id']} generated ({result['generation_mode']}, provider={cfg.provider}): "
        f"{len(result['scenarios'])} scenarios, {len(result['causal_chains'])} causal chains, "
        f"validation_passed={rep['passed']} (checked {rep['checked_numbers_count']} numbers, "
        f"{rep['confidence_caps_applied']} confidence caps applied)."
    )
    return 0 if rep["passed"] else 2


if __name__ == "__main__":
    raise SystemExit(main())
