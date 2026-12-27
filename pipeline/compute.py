"""Deterministic Layer 1 per-series metrics & snapshot export."""

import json
import math
import statistics
from datetime import datetime, timezone
from pathlib import Path

from pipeline.schema import DB_PATH, init_db

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT_PATH = ROOT / "data" / "snapshot_v1.json"
SUMMARY_PATH = ROOT / "data" / "step2_summary.md"


def _parse_date(s: str):
    return datetime.strptime(s[:10], "%Y-%m-%d").date()


def _norm_enum(s: str) -> str:
    return (s or "").strip().lower().replace("-", "_").replace(" ", "_")


def _find_nearest_before(pts: list, target_date, max_days_diff: int):
    """pts is sorted ascending [(date_obj, date_str, val, cov), ...]."""
    best = None
    best_diff = None
    for dt, ds, val, cov in pts:
        diff = abs((target_date - dt).days)
        if diff <= max_days_diff and (best_diff is None or diff < best_diff):
            best = (dt, ds, val, cov)
            best_diff = diff
    return best


def compute_all_metrics(conn) -> dict:
    now_dt = datetime.now(timezone.utc)
    now_iso = now_dt.strftime("%Y-%m-%dT%H:%M:%SZ")
    today = now_dt.date()

    series_rows = conn.execute("SELECT * FROM series ORDER BY indicator_id, is_primary DESC, series_id").fetchall()
    metrics_rows = []
    series_out = {}

    for s in series_rows:
        sid = s["series_id"]
        bad_dir = s["bad_direction"]
        stale_days = s["stale_after_days"]

        obs = conn.execute(
            "SELECT obs_date, value, coverage_pct, source_url, source_hash, notes "
            "FROM observations WHERE series_id = ? AND geo_scope = 'US' ORDER BY obs_date ASC",
            (sid,),
        ).fetchall()

        if not obs:
            continue

        pts = [(_parse_date(r["obs_date"]), r["obs_date"], float(r["value"]), r["coverage_pct"]) for r in obs]
        vals = [p[2] for p in pts]
        cur_dt, cur_ds, cur_val, cur_cov = pts[-1]
        prev_dt, prev_ds, prev_val, _ = pts[-2] if len(pts) >= 2 else (None, None, None, None)

        # 1-year and 5-year lookbacks
        p1y = _find_nearest_before(pts[:-1], cur_dt.replace(year=cur_dt.year - 1) if not (cur_dt.month == 2 and cur_dt.day == 29) else cur_dt.replace(year=cur_dt.year - 1, day=28), max_days_diff=120) if len(pts) >= 2 else None
        try:
            t5y = cur_dt.replace(year=cur_dt.year - 5)
        except ValueError:
            t5y = cur_dt.replace(year=cur_dt.year - 5, day=28)
        p5y = _find_nearest_before(pts[:-1], t5y, max_days_diff=400) if len(pts) >= 2 else None

        ch1y_abs = round(cur_val - p1y[2], 4) if p1y else None
        ch1y_pct = round(100.0 * (cur_val - p1y[2]) / abs(p1y[2]), 2) if (p1y and p1y[2] != 0) else None
        val5y = p5y[2] if p5y else None
        date5y = p5y[1] if p5y else None
        ch5y_pct = round(100.0 * (cur_val - val5y) / abs(val5y), 2) if (val5y is not None and val5y != 0) else None

        hist_avg = round(sum(vals) / len(vals), 4)
        # Percentile oriented so worse = higher (0..100)
        if len(vals) >= 2:
            if bad_dir == "up":
                rank = sum(1 for v in vals if v <= cur_val)
            else:
                rank = sum(1 for v in vals if v >= cur_val)
            hist_pct = round(100.0 * (rank - 1) / (len(vals) - 1), 1)
        else:
            hist_pct = None

        # Trend-confirmed direction with +-0.25 SD dead-band (guards against single-period blips)
        direction = "insufficient_data"
        accelerating = None
        if len(vals) >= 2:
            sign = 1.0 if bad_dir == "up" else -1.0
            cadence = s["cadence"]
            diffs = [sign * (vals[i] - vals[i - 1]) for i in range(1, len(vals))]
            sd = statistics.pstdev(diffs) if len(diffs) >= 3 else 0.0
            dead_band = 0.25 * sd if sd > 0 else 1e-9

            # For daily series, use ~1-month lookback (20 trading days) instead of 1-day noise
            if cadence == "daily" and len(pts) >= 5:
                p1m = _find_nearest_before(pts[:-1], cur_dt.replace(day=1) if cur_dt.day > 20 else cur_dt, max_days_diff=45)
                # Better: nearest observation ~30 days prior
                from datetime import timedelta
                p30 = _find_nearest_before(pts[:-1], cur_dt - timedelta(days=30), max_days_diff=20)
                latest_d = sign * (cur_val - p30[2]) if p30 else diffs[-1]
                sd_ref = statistics.pstdev(vals[-20:]) if len(vals) >= 20 else sd
                eff_band = max(dead_band, 0.25 * sd_ref) if sd_ref > 0 else dead_band
            else:
                latest_d = diffs[-1]
                eff_band = dead_band

            if latest_d > eff_band:
                direction = "deteriorating"
            elif latest_d < -eff_band:
                direction = "improving"
            else:
                direction = "stable"

            # Guard against single-period counter-trend blips vs 1Y (or 5Y for biennial surveys)
            long_delta = None
            if ch1y_abs is not None:
                long_delta = sign * ch1y_abs
            elif cadence == "biennial" and val5y is not None:
                long_delta = sign * (cur_val - val5y)

            if long_delta is not None:
                # If longer trend is materially deteriorating (> 0.5*sd), a minor 1-period dip cannot flip to 'improving'
                if direction == "improving" and long_delta > max(eff_band, 0.5 * sd):
                    direction = "deteriorating" if abs(latest_d) < 0.5 * sd else "stable"
                # If 1-period is stable/flat but 1Y deterioration is strong (> 1.0*sd), mark deteriorating
                elif direction == "stable" and ch1y_abs is not None and long_delta > max(eff_band, 1.0 * sd):
                    direction = "deteriorating"

            if len(diffs) >= 2:
                prev_d = diffs[-2]
                second_diff = diffs[-1] - prev_d
                accelerating = 1 if (direction == "deteriorating" and diffs[-1] > 0 and second_diff > dead_band) else 0

        age_days = max(0, (today - cur_dt).days)
        is_stale = 1 if age_days > stale_days else 0
        staleness_reason = None
        if is_stale:
            staleness_reason = f"Latest {s['cadence']} observation ({cur_ds}) is {age_days} days old (threshold {stale_days}d)"

        # Lightweight sparkline (up to 60 points, preserving endpoints)
        if len(pts) > 60:
            step = max(1, len(pts) // 59)
            sampled = pts[::step]
            if sampled[-1][1] != pts[-1][1]:
                sampled.append(pts[-1])
        else:
            sampled = pts
        history_points = [[p[1], p[2]] for p in sampled]

        metrics_rows.append((
            sid, now_iso, cur_val, cur_ds, prev_val, prev_ds,
            ch1y_abs, ch1y_pct, val5y, date5y, ch5y_pct,
            hist_avg, hist_pct, len(vals), direction, accelerating,
            age_days, is_stale, cur_cov, json.dumps(history_points),
        ))

        series_out[sid] = {
            "series_id": sid,
            "indicator_id": s["indicator_id"],
            "name": s["name"],
            "source_name": s["source_name"],
            "source_url": obs[-1]["source_url"],
            "source_hash": obs[-1]["source_hash"],
            "unit": s["unit"],
            "cadence": s["cadence"],
            "bad_direction": bad_dir,
            "reliability": _norm_enum(s["reliability"]),
            "is_primary": bool(s["is_primary"]),
            "current_value": cur_val,
            "current_date": cur_ds,
            "prev_value": prev_val,
            "prev_date": prev_ds,
            "change_1y_abs": ch1y_abs,
            "change_1y_pct": ch1y_pct,
            "value_5y_ago": val5y,
            "date_5y_ago": date5y,
            "change_5y_pct": ch5y_pct,
            "hist_avg": hist_avg,
            "hist_percentile": hist_pct,
            "hist_count": len(vals),
            "direction": direction,
            "accelerating": bool(accelerating) if accelerating is not None else None,
            "data_age_days": age_days,
            "is_stale": bool(is_stale),
            "staleness_reason": staleness_reason,
            "coverage_pct": cur_cov,
            "history_points": history_points,
        }

    conn.executemany(
        """
        INSERT INTO series_metrics (
            series_id, computed_at, current_value, current_date, prev_value, prev_date,
            change_1y_abs, change_1y_pct, value_5y_ago, date_5y_ago, change_5y_pct,
            hist_avg, hist_percentile, hist_count, direction, accelerating,
            data_age_days, is_stale, coverage_pct, sparkline_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(series_id) DO UPDATE SET
            computed_at=excluded.computed_at,
            current_value=excluded.current_value,
            current_date=excluded.current_date,
            prev_value=excluded.prev_value,
            prev_date=excluded.prev_date,
            change_1y_abs=excluded.change_1y_abs,
            change_1y_pct=excluded.change_1y_pct,
            value_5y_ago=excluded.value_5y_ago,
            date_5y_ago=excluded.date_5y_ago,
            change_5y_pct=excluded.change_5y_pct,
            hist_avg=excluded.hist_avg,
            hist_percentile=excluded.hist_percentile,
            hist_count=excluded.hist_count,
            direction=excluded.direction,
            accelerating=excluded.accelerating,
            data_age_days=excluded.data_age_days,
            is_stale=excluded.is_stale,
            coverage_pct=excluded.coverage_pct,
            sparkline_json=excluded.sparkline_json
        """,
        metrics_rows,
    )
    conn.commit()

    # Build structured snapshot JSON grouped by indicator
    ind_rows = conn.execute("SELECT * FROM indicators ORDER BY is_priority_15 DESC, watchlist_num ASC, indicator_id ASC").fetchall()
    ev_rows = conn.execute("SELECT event_id, source, published_date, title, url, summary, indicator_tags FROM events ORDER BY published_date DESC LIMIT 100").fetchall()

    # Count raw candidate events per indicator
    ev_counts = {}
    for ev in ev_rows:
        for tg in json.loads(ev["indicator_tags"]):
            ev_counts[tg] = ev_counts.get(tg, 0) + 1

    indicators_out = []
    for ind in ind_rows:
        iid = ind["indicator_id"]
        sub_series = [v for v in series_out.values() if v["indicator_id"] == iid]
        primary = next((x for x in sub_series if x["is_primary"]), sub_series[0] if sub_series else None)
        indicators_out.append({
            "indicator_id": iid,
            "watchlist_num": ind["watchlist_num"],
            "name": ind["name"],
            "category": _norm_enum(ind["category"]),
            "tier": ind["tier"],
            "is_priority_15": bool(ind["is_priority_15"]),
            "source_class": ind["source_class"],
            "reliability": _norm_enum(ind["reliability"]),
            "primary_series_id": primary["series_id"] if primary else None,
            "current_value": primary["current_value"] if primary else None,
            "current_date": primary["current_date"] if primary else None,
            "unit": primary["unit"] if primary else None,
            "direction": primary["direction"] if primary else "insufficient_data",
            "is_stale": primary["is_stale"] if primary else False,
            "staleness_reason": primary["staleness_reason"] if primary else None,
            "raw_candidate_count": ev_counts.get(iid, 0) if ind["source_class"] == "event_rubric" else None,
            "series": sub_series,
        })

    snapshot = {
        "schema_version": "step2-v1",
        "generated_at": now_iso,
        "db_path": str(DB_PATH),
        "totals": {
            "indicators": len(indicators_out),
            "priority_15": sum(1 for x in indicators_out if x["is_priority_15"]),
            "supporting": sum(1 for x in indicators_out if not x["is_priority_15"]),
            "series": len(series_out),
            "observations": conn.execute("SELECT COUNT(*) FROM observations").fetchone()[0],
            "events": conn.execute("SELECT COUNT(*) FROM events").fetchone()[0],
        },
        "indicators": indicators_out,
        "recent_events": [
            {
                "event_id": r["event_id"],
                "source": r["source"],
                "published_date": r["published_date"],
                "title": r["title"],
                "url": r["url"],
                "summary": r["summary"],
                "indicator_tags": json.loads(r["indicator_tags"]),
            }
            for r in ev_rows[:40]
        ],
    }

    SNAPSHOT_PATH.write_text(json.dumps(snapshot, indent=2))

    # Write readable Markdown summary table
    lines = [
        "# Step 2 Data Snapshot — 15 Priority Indicators + Supporting Series",
        f"Generated: `{now_iso}` · Database: `{DB_PATH}` · Observations: `{snapshot['totals']['observations']}` · Events: `{snapshot['totals']['events']}`",
        "",
        "| # | Indicator | Tier | Primary Series | Current Value | Date | 1Y Δ | 5Y Δ | Direction | Reliability | Stale |",
        "|---|---|---|---|---|---|---|---|---|---|---|",
    ]
    for ind in indicators_out:
        num = f"#{ind['watchlist_num']}" if ind["watchlist_num"] else ind["indicator_id"]
        p = next((x for x in ind["series"] if x["is_primary"]), ind["series"][0] if ind["series"] else None)
        if not p:
            continue
        val_str = f"{p['current_value']} {p['unit']}"
        c1y = f"{p['change_1y_pct']:+.1f}%" if p["change_1y_pct"] is not None else "—"
        c5y = f"{p['change_5y_pct']:+.1f}%" if p["change_5y_pct"] is not None else "—"
        stale_str = "stale" if p["is_stale"] else "fresh"
        lines.append(
            f"| {num} | {ind['name']} | T{ind['tier']} | `{p['series_id']}` | {val_str} | {p['current_date']} | {c1y} | {c5y} | {p['direction']} | {p['reliability']} | {stale_str} |"
        )
    SUMMARY_PATH.write_text("\n".join(lines) + "\n")
    return snapshot
