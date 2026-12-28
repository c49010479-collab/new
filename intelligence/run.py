#!/usr/bin/env python3
"""Build optional GDELT and Google Trends evidence artifacts from local data."""

from __future__ import annotations

import argparse
import json
import sqlite3
from datetime import date, timedelta, datetime, timezone
from pathlib import Path

from intelligence.analysis import attention_summary, lagged_correlations
from intelligence.gdelt import fetch_news_timeline
from intelligence.trends.client import load_trends_csv
from intelligence.trends.analysis import attention_dynamics

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CONFIG = ROOT / "intelligence" / "config.json"
DEFAULT_TRENDS_CONFIG = ROOT / "intelligence" / "trends" / "config.json"
DEFAULT_DB = ROOT / "data" / "forecast.db"
DEFAULT_OUTPUT = ROOT / "data" / "intelligence_latest.json"


def load_indicator_points(conn: sqlite3.Connection, series_id: str) -> list[dict]:
    rows = conn.execute(
        "SELECT obs_date, value FROM observations WHERE series_id=? AND geo_scope='US' ORDER BY obs_date",
        (series_id,),
    ).fetchall()
    return [{"date": row[0], "value": row[1]} for row in rows]


def build_report(config: dict, db_path: Path, as_of: date | None = None,
                 trends_config: dict | None = None) -> dict:
    as_of = as_of or date.today()
    gdelt = config.get("gdelt", {})
    start = as_of - timedelta(days=int(gdelt.get("baseline_days", 365)) +
                              int(gdelt.get("recent_days", 30)))
    trends_config = trends_config or {}
    trends_dir = ROOT / trends_config.get("data_directory", "data/google_trends")
    conn = sqlite3.connect(str(db_path))
    try:
        reports = []
        for item in config.get("indicators", []):
            series_id = item["series_id"]
            indicator_points = load_indicator_points(conn, series_id)
            report_item = {
                "indicator_id": item["indicator_id"], "series_id": series_id,
                "query": item["query"], "source": "GDELT DOC API",
            }
            try:
                news_points, source_hash = fetch_news_timeline(
                    item["query"], start, as_of,
                    base_url=gdelt.get("base_url", "https://api.gdeltproject.org/api/v2/doc/doc"),
                    timeout=int(gdelt.get("timeout_seconds", 30)),
                )
                report_item.update({
                    "source_hash": source_hash,
                    "news_attention": attention_summary(
                        news_points,
                        recent_days=int(gdelt.get("recent_days", 30)),
                        baseline_days=int(gdelt.get("baseline_days", 365)),
                        minimum_points=int(config.get("analysis", {}).get("minimum_baseline_points", 6)),
                    ),
                    "lagged_correlations": lagged_correlations(
                        indicator_points, news_points,
                        lag_days=config.get("analysis", {}).get("lag_days", [0, 30, 60, 90]),
                        minimum_pairs=int(config.get("analysis", {}).get("minimum_correlation_pairs", 6)),
                    ),
                    "interpretation": "Exploratory association only; not causal and not used in risk scores.",
                })
            except Exception as exc:  # isolate one query failure from the rest
                report_item.update({"status": "source_error", "error": str(exc)})

            trends_results = []
            for topic in trends_config.get("topics", []):
                if item["indicator_id"] not in topic.get("indicator_ids", []):
                    continue
                csv_path = trends_dir / (topic["filename"] + ".csv")
                base = {
                    "topic_id": topic["topic_id"], "query": topic["query"],
                    "geography": trends_config.get("geography", "US"),
                    "interval": trends_config.get("interval", "WEEK"),
                    "source": "Google Trends CSV export",
                }
                if not csv_path.is_file():
                    trends_results.append({**base, "status": "not_imported",
                                            "expected_file": str(csv_path.relative_to(ROOT))})
                    continue
                try:
                    trend_points, trend_hash = load_trends_csv(csv_path)
                    trends_results.append({
                        **base, "status": "ok", "source_hash": trend_hash,
                        "observations": len(trend_points),
                        "first_observation": trend_points[0]["date"],
                        "last_observation": trend_points[-1]["date"],
                        "attention": attention_summary(
                            trend_points, recent_days=28, baseline_days=364,
                            minimum_points=int(trends_config.get("minimum_baseline_points", 6)),
                        ),
                        "dynamics": attention_dynamics(
                            trend_points,
                            recent_periods=int(trends_config.get("recent_periods", 4)),
                            persistence_periods=int(trends_config.get("persistence_periods", 8)),
                        ),
                        "lagged_correlations": lagged_correlations(
                            indicator_points, trend_points,
                            lag_days=config.get("analysis", {}).get("lag_days", [0, 30, 60, 90]),
                            minimum_pairs=int(config.get("analysis", {}).get("minimum_correlation_pairs", 6)),
                        ),
                        "interpretation": "Relative search interest; exploratory association only. Not used in risk scores.",
                    })
                except Exception as exc:
                    trends_results.append({**base, "status": "source_error", "error": str(exc)})
            report_item["google_trends"] = trends_results
            reports.append(report_item)
    finally:
        conn.close()

    return {
        "schema_version": "1.1.0",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "as_of_date": as_of.isoformat(),
        "scope": "US",
        "disclaimer": "Exploratory news and search-attention evidence. Correlation does not establish causation. Relative search interest is not absolute search volume. This artifact does not alter severity, systemic-risk, urgency, or forecast scores.",
        "social": {"status": "disabled", "reason": config.get("social", {}).get("reason")},
        "indicators": reports,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    parser.add_argument("--trends-config", type=Path, default=DEFAULT_TRENDS_CONFIG)
    parser.add_argument("--db", type=Path, default=DEFAULT_DB)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    config = json.loads(args.config.read_text(encoding="utf-8"))
    trends_config = json.loads(args.trends_config.read_text(encoding="utf-8"))
    report = build_report(config, args.db, trends_config=trends_config)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[OK] Intelligence evidence written to {args.output}")


if __name__ == "__main__":
    main()
