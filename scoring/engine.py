#!/usr/bin/env python3
"""
Deterministic Layer 1 (Scoring & Validation) & Layer 2 (10 Warning Patterns) Engine.

Reads raw time series and events from SQLite (data/forecast.db),
applies scoring/config_v1.json per scoring-spec-v1.md + llm-contract-v1.md,
and writes data/scored_snapshot_v1.json.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import math
import sqlite3
import statistics
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DB = ROOT / "data" / "forecast.db"
DEFAULT_CONFIG = ROOT / "scoring" / "config_v1.json"
DEFAULT_OUT = ROOT / "data" / "scored_snapshot_v1.json"


def norm_reliability(val: Optional[str]) -> str:
    if not val:
        return "low"
    s = val.strip().lower().replace("-", "_").replace(" ", "_")
    mapping = {
        "high": "high",
        "medium_high": "medium_high",
        "medium": "medium",
        "low_medium": "low_medium",
        "low": "low",
    }
    return mapping.get(s, "low")


def clip(x: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return max(lo, min(hi, x))


def parse_iso_date(s: str) -> dt.date:
    return dt.date.fromisoformat(s[:10])


def piecewise_percentile_to_stress(p: float) -> float:
    """Map oriented historical percentile p in [0, 1] to level_stress in [0, 1].
    Healthy-to-median (0..0.50) maps to 0.00..0.30; above-median (0.50..1.0) ramps to 0.30..1.00.
    """
    p = clip(p, 0.0, 1.0)
    if p <= 0.50:
        return 0.30 * (p / 0.50)
    return 0.30 + 0.70 * ((p - 0.50) / 0.50)


def interpolate_fixed_anchor(value: float, points: List[List[float]]) -> float:
    """Piecewise linear interpolation over sorted [raw_value, stress] anchor points."""
    pts = sorted(points, key=lambda pair: pair[0])
    if value <= pts[0][0]:
        return clip(float(pts[0][1]), 0.0, 1.0)
    if value >= pts[-1][0]:
        return clip(float(pts[-1][1]), 0.0, 1.0)
    for i in range(len(pts) - 1):
        x0, y0 = float(pts[i][0]), float(pts[i][1])
        x1, y1 = float(pts[i + 1][0]), float(pts[i + 1][1])
        if x0 <= value <= x1:
            if x1 == x0:
                return clip(y1, 0.0, 1.0)
            frac = (value - x0) / (x1 - x0)
            return clip(y0 + frac * (y1 - y0), 0.0, 1.0)
    return clip(float(pts[-1][1]), 0.0, 1.0)


def compute_empirical_percentile(values: List[float], current: float, bad_direction: str) -> float:
    """Compute oriented empirical percentile in [0, 1] where 1.0 = worst historical reading."""
    if not values:
        return 0.5
    if len(values) == 1:
        return 0.5
    sign = 1.0 if bad_direction == "up" else -1.0
    oriented = [sign * v for v in values]
    cur = sign * current
    less = sum(1 for v in oriented if v < cur)
    equal = sum(1 for v in oriented if v == cur)
    return clip((less + 0.5 * equal) / len(oriented), 0.0, 1.0)


def find_nearest_prior_obs(
    obs: List[Dict[str, Any]], target_date: dt.date, max_gap_days: int
) -> Optional[Dict[str, Any]]:
    best = None
    best_diff = None
    for row in obs:
        d = parse_iso_date(row["obs_date"])
        diff = abs((d - target_date).days)
        if diff <= max_gap_days and (best_diff is None or diff < best_diff):
            best = row
            best_diff = diff
    return best


def compute_confidence_cap(
    reliability: str, is_stale: bool, reporting_status: str
) -> str:
    """Deterministic confidence cap: high | moderate | low."""
    if reliability == "low" or reporting_status == "reporting_change":
        return "low"
    if is_stale or reliability == "low_medium" or reporting_status in ("mixed", "unclear"):
        return "moderate"
    return "high"


def min_confidence(caps: List[str]) -> str:
    order = {"low": 0, "moderate": 1, "high": 2}
    inv = {0: "low", 1: "moderate", 2: "high"}
    if not caps:
        return "low"
    return inv[min(order.get(c, 0) for c in caps)]

def compute_measurement_confidence(
    reliability: str,
    data_status: str,
    is_stale: bool,
    data_age_days: Optional[int],
    reporting_status: str,
    series_count: int,
    primary_obs_count: int,
) -> Dict[str, Any]:
    """Deterministic measurement confidence: high | medium | low + 0-100 score + short reason."""
    reasons: List[str] = []

    if data_status == "awaiting_llm_rubric":
        return {
            "level": "low",
            "score": 20,
            "reason": "event count · awaiting rubric",
            "factors": {
                "source_reliability": reliability,
                "series_count": series_count,
                "primary_obs_count": primary_obs_count,
                "is_stale": is_stale,
                "data_age_days": data_age_days,
                "reporting_status": reporting_status,
                "data_status": data_status,
            },
        }
    if data_status != "ok":
        return {
            "level": "low",
            "score": 10,
            "reason": "source unavailable",
            "factors": {
                "source_reliability": reliability,
                "series_count": series_count,
                "primary_obs_count": primary_obs_count,
                "is_stale": is_stale,
                "data_age_days": data_age_days,
                "reporting_status": reporting_status,
                "data_status": data_status,
            },
        }

    # Base score from source reliability
    rel_base = {
        "high": 92,
        "medium_high": 82,
        "medium": 68,
        "low_medium": 52,
        "low": 32,
    }.get(reliability, 40)
    score = rel_base

    # Depth penalty / bonus
    if primary_obs_count <= 1:
        score -= 35
        reasons.append(f"{primary_obs_count} obs")
    elif primary_obs_count < 5:
        score -= 18
        reasons.append(f"{primary_obs_count} obs · thin history")
    else:
        if series_count >= 2:
            reasons.append(f"{series_count} series")
        reasons.append(f"{primary_obs_count} pts")

    # Freshness penalty
    if is_stale:
        score -= 18 if (data_age_days is None or data_age_days < 730) else 25
        if data_age_days is not None:
            reasons.append(f"stale ({data_age_days}d)")
        else:
            reasons.append("stale")
    else:
        if primary_obs_count >= 5:
            reasons.append("fresh")

    # Reporting-change penalty
    if reporting_status == "reporting_change":
        score -= 35
        reasons.append("reporting shift")
    elif reporting_status in ("mixed", "unclear"):
        score -= 15
        reasons.append("mixed reporting")

    score = int(round(clip(score, 15, 100)))

    # Hard level caps
    if (
        reliability == "low"
        or reporting_status == "reporting_change"
        or primary_obs_count <= 1
    ):
        level = "low"
        score = min(score, 44)
    elif (
        is_stale
        or reliability in ("low_medium", "medium")
        or reporting_status in ("mixed", "unclear")
        or primary_obs_count < 5
    ):
        level = "medium"
        score = min(score, 74)
    else:
        level = "high"

    return {
        "level": level,
        "score": score,
        "reason": " · ".join(reasons[:3]),
        "factors": {
            "source_reliability": reliability,
            "series_count": series_count,
            "primary_obs_count": primary_obs_count,
            "is_stale": is_stale,
            "data_age_days": data_age_days,
            "reporting_status": reporting_status,
            "data_status": data_status,
        },
    }



def score_severity(level_stress: float, w_sev: float) -> float:
    """Severity = 100 * level_stress * (0.60 + 0.40 * w_sev). No flat floor."""
    return round(100.0 * clip(level_stress) * (0.60 + 0.40 * w_sev), 1)


def score_systemic_risk(
    level_stress: float, speed: float, w_sys: float, co_movement: float
) -> Tuple[float, float]:
    """Systemic Risk = 100 * own_stress * w_sys * (0.45 + 0.55 * co_movement). No flat floor."""
    own_stress = clip(max(level_stress, 0.75 * speed))
    val = 100.0 * own_stress * w_sys * (0.45 + 0.55 * clip(co_movement))
    return round(val, 1), round(own_stress, 4)


def score_urgency(
    speed: float,
    accel_mag: float,
    level_stress: float,
    w_urg: float,
    event_urgency_boost: float = 0.0,
) -> Tuple[float, float]:
    """Urgency = 100 * active_pressure * (0.55 + 0.45 * w_urg) + event_urgency_boost (capped 100)."""
    active_pressure = clip(
        0.55 * clip(speed)
        + 0.30 * clip(accel_mag)
        + 0.15 * max(0.0, clip(level_stress) - 0.50) * 2.0
    )
    base = 100.0 * active_pressure * (0.55 + 0.45 * w_urg)
    total = clip(base + max(0.0, event_urgency_boost), 0.0, 100.0)
    return round(total, 1), round(active_pressure, 4)


def evaluate_series(
    series_meta: Dict[str, Any],
    obs_rows: List[Dict[str, Any]],
    cfg: Dict[str, Any],
    as_of_date: dt.date,
    doj_charity_rising: bool = False,
) -> Dict[str, Any]:
    """Compute normalized Layer 1 metrics for a single raw sub-series."""
    sid = series_meta["series_id"]
    cadence = series_meta["cadence"]
    bad_dir = series_meta["bad_direction"]  # "up" | "down"
    sign = 1.0 if bad_dir == "up" else -1.0
    reliability = norm_reliability(series_meta["reliability"])

    # Filter FBI violent crime months with coverage_pct < 85% (except explicit _raw series)
    filtered_obs = list(obs_rows)
    if sid == "fbi_violent_crime_rate":
        min_cov = float(cfg.get("fbi_min_coverage_pct", 85.0))
        filtered_obs = [
            r for r in obs_rows if r["coverage_pct"] is None or float(r["coverage_pct"]) >= min_cov
        ]

    filtered_obs.sort(key=lambda r: r["obs_date"])

    if not filtered_obs:
        return {
            "series_id": sid,
            "indicator_id": series_meta["indicator_id"],
            "label": series_meta["name"],
            "unit": series_meta["unit"],
            "cadence": cadence,
            "worse_direction": "higher" if bad_dir == "up" else "lower",
            "is_primary": bool(series_meta["is_primary"]),
            "reliability": reliability,
            "current_value": None,
            "observation_date": None,
            "previous_value": None,
            "previous_date": None,
            "delta_1y_abs": None,
            "delta_1y_pct": None,
            "delta_5y_pct": None,
            "historical_avg": None,
            "history_span_years": 0.0,
            "history_obs_count": 0,
            "normalization_mode": "fixed_anchor",
            "level_percentile": None,
            "level_stress": None,
            "direction": "unknown",
            "speed": 0.0,
            "accelerating": False,
            "accel_mag": 0.0,
            "data_age_days": None,
            "is_stale": True,
            "staleness_reason": "no_observations",
            "coverage_pct": None,
            "reporting_status": "unclear",
            "reporting_notes": "No valid observations available.",
            "confidence_cap": "low",
            "geographic_breakdown": None,
            "source_name": series_meta["source_name"],
            "source_url": series_meta["source_url"],
            "source_hash": None,
            "history_points": [],
        }

    latest = filtered_obs[-1]
    prev = filtered_obs[-2] if len(filtered_obs) >= 2 else None
    cur_val = float(latest["value"])
    cur_date = parse_iso_date(latest["obs_date"])
    min_date = parse_iso_date(filtered_obs[0]["obs_date"])
    span_years = round((cur_date - min_date).days / 365.25, 2)
    n_obs = len(filtered_obs)

    # 1Y and 5Y comparisons
    yoy_max_gap = 120 if cadence in ("annual", "biennial") else 60
    obs_1y = find_nearest_prior_obs(filtered_obs[:-1], cur_date - dt.timedelta(days=365), yoy_max_gap)
    obs_5y = find_nearest_prior_obs(filtered_obs[:-1], cur_date - dt.timedelta(days=365 * 5), 400)

    delta_1y_abs = round(cur_val - float(obs_1y["value"]), 4) if obs_1y else None
    delta_1y_pct = (
        round(((cur_val - float(obs_1y["value"])) / abs(float(obs_1y["value"]))) * 100.0, 2)
        if obs_1y and abs(float(obs_1y["value"])) > 1e-12
        else None
    )
    delta_5y_pct = (
        round(((cur_val - float(obs_5y["value"])) / abs(float(obs_5y["value"]))) * 100.0, 2)
        if obs_5y and abs(float(obs_5y["value"])) > 1e-12
        else None
    )

    vals = [float(r["value"]) for r in filtered_obs]
    hist_avg = round(statistics.mean(vals), 4)

    # Staleness
    age_days = max(0, (as_of_date - cur_date).days)
    stale_thresh = int(cfg["staleness_days_by_cadence"].get(cadence, 150))
    is_stale = age_days > stale_thresh
    staleness_reason = None
    if is_stale:
        if cadence == "biennial":
            staleness_reason = "biennial_carry_forward"
        elif cadence == "annual":
            staleness_reason = "annual_release_lag"
        else:
            staleness_reason = f"age_{age_days}d_exceeds_{stale_thresh}d"

    # Normalization mode: historical_percentile vs fixed_anchor
    fixed_anchors = cfg.get("fixed_anchors", {})
    min_hist = cfg["min_history_by_cadence"].get(cadence, {"min_years": 5.0, "min_obs": 20})
    meets_history_gate = (span_years >= float(min_hist["min_years"])) and (n_obs >= int(min_hist["min_obs"]))

    period_pct_change = (
        round(((cur_val - float(prev["value"])) / abs(float(prev["value"]))) * 100.0, 2)
        if prev is not None and abs(float(prev["value"])) > 1e-12
        else None
    )
    outflow_cfg = cfg.get("outflow_stress_series", {}).get(sid)

    if cadence == "event":
        norm_mode = "fixed_anchor"
        level_pct = None
        level_stress = None  # Event count is raw candidate count; rubric sets score when LLM runs
    elif outflow_cfg is not None:
        norm_mode = "outflow_rate"
        level_pct = round(compute_empirical_percentile(vals, cur_val, bad_dir), 4) if n_obs >= 3 else None
        yoy_full = float(outflow_cfg.get("yoy_full_stress_pct", -5.0))
        per_full = float(outflow_cfg.get("period_full_stress_pct", -2.5))
        yoy_stress = clip(delta_1y_pct / yoy_full, 0.0, 1.0) if (delta_1y_pct is not None and delta_1y_pct < 0 and yoy_full < 0) else 0.0
        per_stress = clip(period_pct_change / per_full, 0.0, 1.0) if (period_pct_change is not None and period_pct_change < 0 and per_full < 0) else 0.0
        outflow_stress = max(yoy_stress, per_stress)
        if outflow_stress > 0.0:
            level_stress = round(outflow_stress, 4)
        else:
            growth_cap = float(outflow_cfg.get("growth_level_cap", 0.20))
            base_s = piecewise_percentile_to_stress(level_pct) if level_pct is not None else 0.10
            level_stress = round(min(base_s, growth_cap), 4)
    elif sid in fixed_anchors:
        norm_mode = "fixed_anchor"
        level_pct = round(compute_empirical_percentile(vals, cur_val, bad_dir), 4) if n_obs >= 3 else None
        level_stress = round(interpolate_fixed_anchor(cur_val, fixed_anchors[sid]["points"]), 4)
    elif meets_history_gate:
        norm_mode = "historical_percentile"
        level_pct = round(compute_empirical_percentile(vals, cur_val, bad_dir), 4)
        level_stress = round(piecewise_percentile_to_stress(level_pct), 4)
    else:
        norm_mode = "fixed_anchor"
        level_pct = round(compute_empirical_percentile(vals, cur_val, bad_dir), 4) if n_obs >= 3 else None
        # Conservative fallback anchor when neither 5y history nor explicit anchor exists
        level_stress = round(piecewise_percentile_to_stress(level_pct), 4) if level_pct is not None else 0.30

    # Cap stale high-frequency carry-forward spikes (e.g. monthly crime series missing >180d)
    stale_hf_days = int(cfg.get("stale_high_freq_max_age_days", 180))
    stale_hf_cap = float(cfg.get("stale_high_freq_severity_cap", 0.35))
    if (
        level_stress is not None
        and cadence in ("daily", "weekly", "monthly")
        and is_stale
        and age_days > stale_hf_days
    ):
        level_stress = round(min(level_stress, stale_hf_cap), 4)

    # Direction, Speed, Acceleration
    dead_band = float(cfg.get("dead_band_sigma", 0.25))
    speed_scale = float(cfg.get("speed_scale_sigma", 2.5))
    accel_thresh = float(cfg.get("accel_threshold_sigma", 0.25))
    accel_scale = float(cfg.get("accel_scale_sigma", 2.0))

    direction = "unknown"
    speed = 0.0
    accelerating = False
    accel_mag = 0.0

    if cadence != "event" and prev is not None:
        # Compute period-to-period changes over trailing 5y (or full history)
        cutoff_5y = cur_date - dt.timedelta(days=365 * 5)
        recent_obs = [r for r in filtered_obs if parse_iso_date(r["obs_date"]) >= cutoff_5y]
        if len(recent_obs) < 4:
            recent_obs = filtered_obs
        diffs_bad = [
            sign * (float(recent_obs[i]["value"]) - float(recent_obs[i - 1]["value"]))
            for i in range(1, len(recent_obs))
        ]
        delta_bad = sign * (cur_val - float(prev["value"]))
        sigma_d = statistics.stdev(diffs_bad) if len(diffs_bad) >= 2 else (abs(delta_bad) if abs(delta_bad) > 1e-9 else 1.0)
        if sigma_d < 1e-9:
            sigma_d = max(abs(cur_val) * 0.02, 1e-6)

        if delta_bad > dead_band * sigma_d:
            direction = "deteriorating"
        elif delta_bad < -dead_band * sigma_d:
            direction = "improving"
        else:
            direction = "stable"

        # Guard against single-period blip flipping a strongly worsening 1Y/5Y trend to "improving"
        yoy_bad = sign * (cur_val - float(obs_1y["value"])) if obs_1y else None
        five_y_bad = sign * (cur_val - float(obs_5y["value"])) if obs_5y else None
        if direction in ("improving", "stable"):
            minor_period_dip = abs(delta_bad) < 0.75 * sigma_d
            yoy_strongly_worsening = (
                yoy_bad is not None
                and obs_1y is not None
                and abs(float(obs_1y["value"])) > 1e-9
                and (yoy_bad / abs(float(obs_1y["value"]))) > 0.05
            )
            five_y_strongly_worsening = (
                five_y_bad is not None
                and obs_5y is not None
                and abs(float(obs_5y["value"])) > 1e-9
                and (five_y_bad / abs(float(obs_5y["value"]))) > 0.25
            )
            if (minor_period_dip and yoy_strongly_worsening) or (
                cadence in ("annual", "biennial") and five_y_strongly_worsening and abs(delta_bad) < sigma_d
            ):
                direction = "deteriorating"

        # Speed: max of period speed and 1Y speed (for slow/quarterly series)
        period_speed = clip(max(0.0, delta_bad) / (speed_scale * sigma_d))
        yoy_speed = 0.0
        if yoy_bad is not None and yoy_bad > 0:
            # Approximate 1Y sigma scaling by sqrt(periods per year)
            ppy = {"daily": 252, "weekly": 52, "monthly": 12, "quarterly": 4, "annual": 1, "biennial": 1}.get(cadence, 4)
            sigma_1y = sigma_d * math.sqrt(ppy)
            yoy_speed = clip(yoy_bad / (speed_scale * sigma_1y))
        speed = round(max(period_speed, yoy_speed), 4)

        # Acceleration
        if len(filtered_obs) >= 3:
            prev2 = filtered_obs[-3]
            prev_delta_bad = sign * (float(prev["value"]) - float(prev2["value"]))
            d2_bad = delta_bad - prev_delta_bad
            if direction == "deteriorating" and delta_bad > prev_delta_bad and d2_bad > accel_thresh * sigma_d:
                accelerating = True
            if delta_bad > 0 and d2_bad > 0:
                accel_mag = round(clip(d2_bad / (accel_scale * sigma_d)), 4)

    # Reporting-vs-deterioration status
    reporting_status = "not_applicable"
    reporting_notes = None
    cov_latest = float(latest["coverage_pct"]) if latest["coverage_pct"] is not None else None

    if cadence == "event":
        reporting_status = "unclear"
        reporting_notes = "Raw candidate event count; awaiting LLM rubric classification."
    elif sid in ("fbi_violent_crime_rate", "fbi_violent_crime_rate_raw", "fbi_hate_crime_incidents", "fbi_hate_crime_race_incidents"):
        jump_pp = float(cfg.get("fbi_coverage_jump_pp", 3.0))
        comp_obs = obs_1y or prev
        cov_comp = float(comp_obs["coverage_pct"]) if comp_obs and comp_obs["coverage_pct"] is not None else None
        if cov_latest is not None and cov_latest < float(cfg.get("fbi_min_coverage_pct", 85.0)):
            reporting_status = "reporting_change"
            reporting_notes = f"FBI agency coverage {cov_latest:.1f}% below 85% threshold."
        elif cov_latest is not None and cov_comp is not None and abs(cov_latest - cov_comp) > jump_pp:
            cov_delta = cov_latest - cov_comp
            reporting_status = "reporting_change" if direction == "deteriorating" else "mixed"
            reporting_notes = f"FBI coverage shifted by {cov_delta:+.1f} pp ({cov_comp:.1f}% -> {cov_latest:.1f}%)."
        elif direction == "deteriorating":
            reporting_status = "actual_deterioration"
            reporting_notes = f"Coverage stable ({cov_latest:.1f}%)." if cov_latest is not None else None
    elif sid in ("ic3_charity_complaints", "ic3_charity_losses_usd"):
        if doj_charity_rising:
            reporting_status = "actual_deterioration" if direction == "deteriorating" else "mixed"
            reporting_notes = "IC3 complaints corroborated by DOJ charity-fraud enforcement."
        else:
            reporting_status = "mixed"
            reporting_notes = "Complaint-driven IC3 data mixes real incidence with reporting behavior."
    elif direction == "deteriorating":
        reporting_status = "actual_deterioration"
    else:
        reporting_status = "not_applicable"

    conf_cap = compute_confidence_cap(reliability, is_stale, reporting_status)

    # Lightweight history points for sparklines (up to 60 points, sampled evenly if longer)
    if len(filtered_obs) <= 60:
        pts_src = filtered_obs
    else:
        step = len(filtered_obs) / 60.0
        idxs = sorted(set([int(i * step) for i in range(59)] + [len(filtered_obs) - 1]))
        pts_src = [filtered_obs[i] for i in idxs]
    history_points = [{"date": r["obs_date"], "value": round(float(r["value"]), 4)} for r in pts_src]

    return {
        "series_id": sid,
        "indicator_id": series_meta["indicator_id"],
        "label": series_meta["name"],
        "unit": series_meta["unit"],
        "cadence": cadence,
        "worse_direction": "higher" if bad_dir == "up" else "lower",
        "is_primary": bool(series_meta["is_primary"]),
        "reliability": reliability,
        "current_value": round(cur_val, 4),
        "observation_date": latest["obs_date"],
        "previous_value": round(float(prev["value"]), 4) if prev else None,
        "previous_date": prev["obs_date"] if prev else None,
        "period_pct_change": period_pct_change,
        "delta_1y_abs": delta_1y_abs,
        "delta_1y_pct": delta_1y_pct,
        "delta_5y_pct": delta_5y_pct,
        "historical_avg": hist_avg,
        "history_span_years": span_years,
        "history_obs_count": n_obs,
        "normalization_mode": norm_mode,
        "level_percentile": level_pct,
        "level_stress": level_stress,
        "direction": direction,
        "speed": speed,
        "accelerating": accelerating,
        "accel_mag": accel_mag,
        "data_age_days": age_days,
        "is_stale": is_stale,
        "staleness_reason": staleness_reason,
        "coverage_pct": round(cov_latest, 2) if cov_latest is not None else None,
        "reporting_status": reporting_status,
        "reporting_notes": reporting_notes,
        "confidence_cap": conf_cap,
        "geographic_breakdown": None,
        "source_name": series_meta["source_name"],
        "source_url": latest["source_url"] or series_meta["source_url"],
        "source_hash": latest["source_hash"],
        "history_points": history_points,
    }


def is_component_deteriorating(
    series_eval: Dict[str, Any],
    comp_cfg: Dict[str, Any],
    stress_thresh: float,
    extreme_stress_thresh: float = 0.75,
) -> bool:
    """Decoupled from static tier weights: deteriorating iff direction=='deteriorating'
    OR (level_stress >= 0.65 and direction != 'improving')
    OR (level_stress >= extreme_stress_thresh even on a minor off-peak bounce),
    with optional level/outflow guards.
    """
    if series_eval.get("current_value") is None or series_eval.get("cadence") == "event":
        return False

    # Level / outflow guards (Pattern 4, Pattern 7, Pattern 9)
    if "min_value_trigger" in comp_cfg:
        if float(series_eval["current_value"]) < float(comp_cfg["min_value_trigger"]):
            return False
    if "max_value_trigger" in comp_cfg:
        if float(series_eval["current_value"]) > float(comp_cfg["max_value_trigger"]):
            return False
    if comp_cfg.get("require_yoy_nonpositive"):
        d1y = series_eval.get("delta_1y_pct")
        if d1y is None or float(d1y) > 0.0:
            return False
    if comp_cfg.get("require_outflow"):
        d1y = series_eval.get("delta_1y_pct")
        dp = series_eval.get("period_pct_change")
        has_outflow = (d1y is not None and float(d1y) <= -0.5) or (dp is not None and float(dp) <= -0.5)
        if not has_outflow:
            return False

    direction = series_eval.get("direction")
    stress = series_eval.get("level_stress")
    if direction == "deteriorating":
        return True
    if stress is not None and float(stress) >= extreme_stress_thresh:
        return True
    if stress is not None and float(stress) >= stress_thresh and direction != "improving":
        return True
    return False


def evaluate_patterns(
    cfg: Dict[str, Any], series_by_id: Dict[str, Dict[str, Any]]
) -> List[Dict[str, Any]]:
    """Evaluate all 10 Section 8 warning patterns with anti-double-counting and gating."""
    stress_thresh = float(cfg.get("level_stress_deteriorating_threshold", 0.65))
    extreme_stress_thresh = float(cfg.get("extreme_level_stress_threshold", 0.75))
    results: List[Dict[str, Any]] = []

    # First pass: evaluate Patterns 1..9, then Pattern 10 (needs count of triggered 1..9)
    patterns_cfg = sorted(cfg["patterns"], key=lambda p: int(p["pattern_number"]))
    triggered_1_to_9 = 0

    for pat in patterns_cfg:
        pnum = int(pat["pattern_number"])
        seen_series = set()
        comp_results = []
        deteriorating_cnt = 0
        missing_cnt = 0
        unconfirmed_cnt = 0
        low_rel_deteriorating_cnt = 0
        comp_caps: List[str] = []
        weakest_notes: List[Tuple[int, str]] = []  # (priority_rank_lower_is_weaker, note)

        for comp in pat["components"]:
            sid = comp["series_id"]
            if sid in seen_series:
                raise ValueError(f"Duplicate series_id {sid} in pattern {pat['pattern_id']}")
            seen_series.add(sid)

            # For Pattern 10 pillars, check primary + alt_series_ids and pick the most stressed
            candidate_ids = [sid] + list(comp.get("alt_series_ids", []))
            chosen_eval = None
            chosen_det = False
            for cid in candidate_ids:
                ev = series_by_id.get(cid)
                if ev is None:
                    continue
                det = is_component_deteriorating(ev, comp, stress_thresh, extreme_stress_thresh)
                if chosen_eval is None or (chosen_eval.get("current_value") is None and ev.get("current_value") is not None) or (det and not chosen_det):
                    chosen_eval = ev
                    chosen_det = det
                    if det:
                        break

            if chosen_eval is None or chosen_eval.get("current_value") is None:
                missing_cnt += 1
                comp_caps.append("low")
                weakest_notes.append((0, f"{comp['label']} ({sid}: missing data)"))
                comp_results.append(
                    {
                        "label": comp["label"],
                        "indicator_id": comp["indicator_id"],
                        "series_id": sid,
                        "deteriorating": False,
                        "data_status": "missing",
                        "current_value": None,
                        "observation_date": None,
                        "reliability": "low",
                        "is_stale": True,
                        "reporting_status": "unclear",
                    }
                )
                continue

            # Un-scored event rubric series count as missing/awaiting rather than silent false
            if chosen_eval.get("cadence") == "event" and chosen_eval.get("level_stress") is None:
                missing_cnt += 1
                comp_caps.append("low")
                weakest_notes.append((0, f"{comp['label']} ({chosen_eval['series_id']}: awaiting LLM rubric)"))
                comp_results.append(
                    {
                        "label": comp["label"],
                        "indicator_id": chosen_eval["indicator_id"],
                        "series_id": chosen_eval["series_id"],
                        "deteriorating": False,
                        "data_status": "awaiting_llm_rubric",
                        "current_value": chosen_eval["current_value"],
                        "observation_date": chosen_eval["observation_date"],
                        "reliability": chosen_eval["reliability"],
                        "is_stale": chosen_eval["is_stale"],
                        "reporting_status": chosen_eval["reporting_status"],
                    }
                )
                continue

            if chosen_det:
                deteriorating_cnt += 1
                if chosen_eval["reporting_status"] == "reporting_change" or chosen_eval["is_stale"]:
                    unconfirmed_cnt += 1
                if chosen_eval["reliability"] == "low":
                    low_rel_deteriorating_cnt += 1

            comp_caps.append(chosen_eval["confidence_cap"])
            rel_rank = {"low": 1, "low_medium": 2, "medium": 3, "medium_high": 4, "high": 5}.get(
                chosen_eval["reliability"], 1
            )
            stale_pen = -2 if chosen_eval["is_stale"] else 0
            rep_pen = -3 if chosen_eval["reporting_status"] == "reporting_change" else 0
            note_bits = [chosen_eval["reliability"]]
            if chosen_eval["is_stale"]:
                note_bits.append(f"stale {chosen_eval['data_age_days']}d")
            if chosen_eval["reporting_status"] in ("reporting_change", "mixed", "unclear"):
                note_bits.append(chosen_eval["reporting_status"])
            weakest_notes.append(
                (rel_rank + stale_pen + rep_pen, f"{chosen_eval['series_id']} ({', '.join(note_bits)})")
            )

            comp_results.append(
                {
                    "label": comp["label"],
                    "indicator_id": chosen_eval["indicator_id"],
                    "series_id": chosen_eval["series_id"],
                    "deteriorating": chosen_det,
                    "data_status": "ok",
                    "current_value": chosen_eval["current_value"],
                    "observation_date": chosen_eval["observation_date"],
                    "reliability": chosen_eval["reliability"],
                    "is_stale": chosen_eval["is_stale"],
                    "reporting_status": chosen_eval["reporting_status"],
                }
            )

        total_n = len(pat["components"])
        avail_n = total_n - missing_cnt
        capped_by = None
        is_cascading = False

        if missing_cnt > 0:
            if avail_n > 0 and deteriorating_cnt == avail_n:
                status = "watch_incomplete"
                capped_by = "missing_component"
            elif deteriorating_cnt >= max(1, total_n - 1):
                status = "watch_incomplete"
                capped_by = "missing_component"
            else:
                status = "inactive"
        else:
            if deteriorating_cnt == total_n:
                if unconfirmed_cnt > 0:
                    status = "watch_unconfirmed"
                    capped_by = "stale_or_reporting_change"
                elif low_rel_deteriorating_cnt > 1:
                    status = "watch_unconfirmed"
                    capped_by = "low_reliability_only"
                else:
                    status = "triggered"
            elif deteriorating_cnt == total_n - 1:
                status = "watch"
            else:
                status = "inactive"

        # Pattern 10 cascading escalation rule
        if pat.get("is_cascading_pattern"):
            if status == "triggered" and triggered_1_to_9 >= 2:
                is_cascading = True
            elif status == "triggered" and triggered_1_to_9 < 2:
                status = "watch"
                capped_by = "fewer_than_2_subpatterns_triggered"
        else:
            if status == "triggered":
                triggered_1_to_9 += 1

        weakest_notes.sort(key=lambda pair: pair[0])
        weakest_evidence = weakest_notes[0][1] if weakest_notes else "none"

        results.append(
            {
                "pattern_id": pat["pattern_id"],
                "pattern_number": pnum,
                "name": pat["name"],
                "description": pat["description"],
                "status": status,
                "is_cascading": is_cascading,
                "capped_by": capped_by,
                "deteriorating_count": deteriorating_cnt,
                "total_components": total_n,
                "missing_count": missing_cnt,
                "unconfirmed_count": unconfirmed_cnt,
                "confidence_cap": min_confidence(comp_caps),
                "weakest_evidence": weakest_evidence,
                "components": comp_results,
            }
        )

    return results


def build_co_movement_map(
    cfg: Dict[str, Any], series_by_id: Dict[str, Dict[str, Any]]
) -> Dict[str, float]:
    """For each indicator_id, compute fraction of distinct partner indicators across Section 8
    patterns that are currently deteriorating (excluding reporting_change-only spikes).
    """
    stress_thresh = float(cfg.get("level_stress_deteriorating_threshold", 0.65))
    partners: Dict[str, set] = {}
    ind_deteriorating: Dict[str, bool] = {}

    for pat in cfg["patterns"]:
        pat_inds = list({c["indicator_id"] for c in pat["components"]})
        for c in pat["components"]:
            iid = c["indicator_id"]
            ev = series_by_id.get(c["series_id"])
            if ev and is_component_deteriorating(ev, c, stress_thresh):
                if ev.get("reporting_status") != "reporting_change":
                    ind_deteriorating[iid] = True
            else:
                ind_deteriorating.setdefault(iid, False)
        for iid in pat_inds:
            partners.setdefault(iid, set()).update(p for p in pat_inds if p != iid)

    co_map: Dict[str, float] = {}
    for iid, pset in partners.items():
        if not pset:
            co_map[iid] = 0.0
        else:
            det_partners = sum(1 for p in pset if ind_deteriorating.get(p, False))
            co_map[iid] = round(det_partners / len(pset), 4)
    return co_map


def run_scoring(
    db_path: Path = DEFAULT_DB,
    config_path: Path = DEFAULT_CONFIG,
    out_path: Optional[Path] = DEFAULT_OUT,
    as_of: Optional[dt.date] = None,
) -> Dict[str, Any]:
    cfg_raw = config_path.read_text(encoding="utf-8")
    cfg = json.loads(cfg_raw)
    config_hash = "sha256:" + hashlib.sha256(cfg_raw.encode("utf-8")).hexdigest()[:16]

    now_utc = dt.datetime.now(dt.timezone.utc)
    as_of_date = as_of or now_utc.date()

    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row

    indicators_rows = [
        dict(r)
        for r in conn.execute(
            "SELECT * FROM indicators ORDER BY is_priority_15 DESC, watchlist_num, indicator_id"
        )
    ]
    series_rows = [dict(r) for r in conn.execute("SELECT * FROM series ORDER BY indicator_id, is_primary DESC, series_id")]

    obs_by_series: Dict[str, List[Dict[str, Any]]] = {}
    for r in conn.execute(
        "SELECT series_id, obs_date, value, coverage_pct, source_url, source_hash FROM observations WHERE geo_scope = 'US' ORDER BY series_id, obs_date"
    ):
        obs_by_series.setdefault(r["series_id"], []).append(dict(r))

    events_rows = [
        dict(r)
        for r in conn.execute(
            "SELECT event_id, source, published_date, title, url, summary, indicator_tags, source_hash FROM events ORDER BY published_date DESC"
        )
    ]
    conn.close()

    # Check if DOJ charity releases are rising (used to corroborate IC3 complaints in #5)
    doj_charity_obs = obs_by_series.get("doj_charity_releases_total", [])
    doj_charity_rising = False
    if len(doj_charity_obs) >= 6:
        recent_3 = sum(float(r["value"]) for r in doj_charity_obs[-3:])
        prior_3 = sum(float(r["value"]) for r in doj_charity_obs[-6:-3])
        doj_charity_rising = recent_3 > prior_3

    # Evaluate every raw sub-series
    series_by_id: Dict[str, Dict[str, Any]] = {}
    series_by_indicator: Dict[str, List[Dict[str, Any]]] = {}
    for s_meta in series_rows:
        ev = evaluate_series(
            s_meta,
            obs_by_series.get(s_meta["series_id"], []),
            cfg,
            as_of_date,
            doj_charity_rising=doj_charity_rising,
        )
        series_by_id[ev["series_id"]] = ev
        series_by_indicator.setdefault(ev["indicator_id"], []).append(ev)

    # Count raw candidate events per indicator
    event_counts_by_ind: Dict[str, int] = {}
    for ev_row in events_rows:
        try:
            tags = json.loads(ev_row["indicator_tags"])
        except Exception:
            tags = []
        for t in tags:
            event_counts_by_ind[t] = event_counts_by_ind.get(t, 0) + 1

    # Cross-series banking check: falling uninsured deposit share DURING aggregate deposit outflows = uninsured flight (stress, not improvement)
    dep_q = series_by_id.get("fdic_total_deposits_tril")
    dep_w = series_by_id.get("fred_weekly_bank_deposits")
    unins = series_by_id.get("fdic_uninsured_dep_share")
    if unins is not None and unins.get("current_value") is not None and unins.get("previous_value") is not None:
        q_outflow = dep_q is not None and (
            (dep_q.get("delta_1y_pct") is not None and float(dep_q["delta_1y_pct"]) <= -1.0)
            or (dep_q.get("period_pct_change") is not None and float(dep_q["period_pct_change"]) <= -0.75)
        )
        w_outflow = dep_w is not None and (
            (dep_w.get("delta_1y_pct") is not None and float(dep_w["delta_1y_pct"]) <= -1.0)
            or (dep_w.get("period_pct_change") is not None and float(dep_w["period_pct_change"]) <= -0.75)
        )
        unins_drop = float(unins["current_value"]) - float(unins["previous_value"])
        if (q_outflow or w_outflow) and unins_drop <= -0.5:
            unins["direction"] = "deteriorating"
            if unins.get("level_stress") is not None:
                unins["level_stress"] = round(clip(float(unins["level_stress"]) + 0.25), 4)
            unins["speed"] = round(max(float(unins.get("speed", 0.0)), clip(abs(unins_drop) / 3.0)), 4)
            unins["reporting_status"] = "actual_deterioration"
            unins["reporting_notes"] = "Uninsured deposit share fell during aggregate deposit outflows (uninsured flight)."

    # Build co-movement map and evaluate 10 Section 8 warning patterns
    co_map = build_co_movement_map(cfg, series_by_id)
    patterns_out = evaluate_patterns(cfg, series_by_id)

    # Build per-indicator records
    indicators_out: List[Dict[str, Any]] = []
    tier_weights = cfg["tier_weights"]
    domain_map = cfg["indicator_domain_map"]

    for ind in indicators_rows:
        iid = ind["indicator_id"]
        sub_list = series_by_indicator.get(iid, [])
        primary = next((s for s in sub_list if s["is_primary"]), sub_list[0] if sub_list else None)
        tw = tier_weights.get(str(ind["tier"]), tier_weights["3"])
        w_sev = float(tw["w_sev"])
        w_sys = float(tw["w_sys"])
        w_urg = float(tw["w_urg"])
        ind_rel = norm_reliability(ind["reliability"])
        raw_cand_cnt = event_counts_by_ind.get(iid, 0)
        if primary and primary["cadence"] == "event" and primary["current_value"] is not None:
            raw_cand_cnt = max(raw_cand_cnt, int(round(primary["current_value"])))

        # Event-rubric indicators (#2, #4, #7, #8) without rubric scores -> awaiting_llm_rubric
        if ind["source_class"] == "event_rubric":
            data_status = "awaiting_llm_rubric"
            scores_obj = None
            direction = primary["direction"] if primary and primary["cadence"] != "event" else "unknown"
            accelerating = primary["accelerating"] if primary and primary["cadence"] != "event" else False
            data_age = primary["data_age_days"] if primary else None
            is_stale = primary["is_stale"] if primary else False
            staleness_reason = primary["staleness_reason"] if primary else None
            rep_status = "unclear"
            conf_cap = "low"
        elif primary is None or primary["current_value"] is None:
            data_status = "source_unavailable"
            scores_obj = None
            direction = "unknown"
            accelerating = False
            data_age = None
            is_stale = True
            staleness_reason = "source_unavailable"
            rep_status = "unclear"
            conf_cap = "low"
        else:
            data_status = "ok"
            blend_cfg = cfg.get("indicator_blends", {}).get(iid)
            blend_info = None
            direction = primary["direction"]
            accelerating = primary["accelerating"]
            norm_mode_used = primary["normalization_mode"]

            if blend_cfg:
                sub_by_id = {s["series_id"]: s for s in sub_list}
                active_comps = []
                for bc in blend_cfg.get("components", []):
                    se = sub_by_id.get(bc["series_id"])
                    if se and se.get("level_stress") is not None:
                        active_comps.append((se, float(bc["weight"])))
                if active_comps:
                    tot_w = sum(w for _, w in active_comps)
                    w_mean_stress = sum(float(se["level_stress"]) * w for se, w in active_comps) / tot_w
                    max_stress = max(float(se["level_stress"]) for se, _ in active_comps)
                    max_w = float(blend_cfg.get("max_component_weight", 0.0))
                    level_stress = round(clip((1.0 - max_w) * w_mean_stress + max_w * max_stress), 4)

                    speed = round(clip(sum(float(se["speed"]) * w for se, w in active_comps) / tot_w), 4)
                    accel_mag = round(clip(sum(float(se["accel_mag"]) * w for se, w in active_comps) / tot_w), 4)

                    det_weight = sum(w for se, w in active_comps if se.get("direction") == "deteriorating") / tot_w
                    imp_weight = sum(w for se, w in active_comps if se.get("direction") == "improving") / tot_w
                    if det_weight >= 0.45 or (det_weight >= 0.25 and level_stress >= 0.45):
                        direction = "deteriorating"
                    elif imp_weight >= 0.55 and det_weight == 0.0:
                        direction = "improving"
                    else:
                        direction = "stable" if primary["direction"] != "deteriorating" else "deteriorating"

                    accelerating = any(bool(se.get("accelerating")) for se, w in active_comps if (w / tot_w) >= 0.25)
                    norm_mode_used = f"blended_{blend_cfg.get('mode', 'weighted')}"
                    blend_info = [
                        {
                            "series_id": se["series_id"],
                            "weight": round(w / tot_w, 3),
                            "level_stress": se["level_stress"],
                            "direction": se["direction"],
                        }
                        for se, w in active_comps
                    ]
                else:
                    level_stress = float(primary["level_stress"])
                    speed = float(primary["speed"])
                    accel_mag = float(primary["accel_mag"])
            else:
                level_stress = float(primary["level_stress"])
                speed = float(primary["speed"])
                accel_mag = float(primary["accel_mag"])

            co_move = float(co_map.get(iid, 0.0))

            # Event overlay urgency boost for stale slow surveys (#1 and #6 only; never alters Severity)
            event_boost = 0.0
            if iid in ("IND-01", "IND-06") and primary["is_stale"] and raw_cand_cnt > 0:
                cap = float(cfg.get("event_urgency_boost_cap", 25.0))
                event_boost = round(min(cap, raw_cand_cnt * 1.5), 1)

            stale_decay = float(cfg.get("stale_urgency_decay", 0.25)) if primary["is_stale"] else 1.0
            # Dampen Urgency speed/accel when level_stress is comfortably inside a healthy structural range
            healthy_floor = float(cfg.get("healthy_level_urgency_floor", 0.30))
            healthy_min_mult = float(cfg.get("healthy_level_urgency_min_mult", 0.35))
            if level_stress < healthy_floor and healthy_floor > 0:
                ratio = level_stress / healthy_floor
                healthy_mult = round(
                    healthy_min_mult + (1.0 - healthy_min_mult) * (ratio * ratio), 4
                )
            else:
                healthy_mult = 1.0

            eff_speed = round(speed * stale_decay * healthy_mult, 4)
            eff_accel = round(accel_mag * stale_decay * healthy_mult, 4)

            sev_val = score_severity(level_stress, w_sev)
            sys_val, own_stress = score_systemic_risk(level_stress, eff_speed, w_sys, co_move)
            urg_val, active_pressure = score_urgency(eff_speed, eff_accel, level_stress, w_urg, event_boost)

            sev_inputs = {
                "level_stress": level_stress,
                "level_percentile": primary["level_percentile"],
                "normalization_mode": norm_mode_used,
                "w_sev": w_sev,
            }
            if blend_info is not None:
                sev_inputs["blend_components"] = blend_info

            scores_obj = {
                "severity": {
                    "value": sev_val,
                    "inputs": sev_inputs,
                },
                "systemic_risk": {
                    "value": sys_val,
                    "inputs": {
                        "own_stress": own_stress,
                        "co_movement": co_move,
                        "w_sys": w_sys,
                    },
                },
                "urgency": {
                    "value": urg_val,
                    "inputs": {
                        "active_pressure": active_pressure,
                        "speed": eff_speed,
                        "accel_mag": eff_accel,
                        "stale_urgency_decay": stale_decay,
                        "healthy_level_urgency_mult": healthy_mult,
                        "w_urg": w_urg,
                        "event_urgency_boost": event_boost,
                    },
                },
            }
            data_age = primary["data_age_days"]
            is_stale = primary["is_stale"]
            staleness_reason = primary["staleness_reason"]
            rep_status = primary["reporting_status"]

        primary_obs_cnt = int(primary["history_obs_count"]) if primary else 0
        meas_conf = compute_measurement_confidence(
            reliability=ind_rel,
            data_status=data_status,
            is_stale=is_stale,
            data_age_days=data_age,
            reporting_status=rep_status,
            series_count=len(sub_list),
            primary_obs_count=primary_obs_cnt,
        )
        # Keep confidence_cap aligned with measurement_confidence (medium -> moderate for contract compatibility)
        conf_cap = {"high": "high", "medium": "moderate", "low": "low"}[meas_conf["level"]]

        indicators_out.append(
            {
                "indicator_id": iid,
                "watchlist_number": ind["watchlist_num"],
                "name": ind["name"],
                "category": ind["category"],
                "domain": domain_map.get(iid, "other"),
                "tier": int(ind["tier"]),
                "is_priority_15": bool(ind["is_priority_15"]),
                "source_class": ind["source_class"],
                "data_status": data_status,
                "primary_series_id": primary["series_id"] if primary else None,
                "current_value": primary["current_value"] if primary else None,
                "observation_date": primary["observation_date"] if primary else None,
                "unit": primary["unit"] if primary else None,
                "direction": direction,
                "accelerating": accelerating,
                "reliability": ind_rel,
                "data_age_days": data_age,
                "is_stale": is_stale,
                "staleness_reason": staleness_reason,
                "reporting_status": rep_status,
                "confidence_cap": conf_cap,
                "measurement_confidence": meas_conf,
                "raw_candidate_count": raw_cand_cnt,
                "scores": scores_obj,
                "sub_series": sub_list,
                "rubric_meta": None,
            }
        )

    # Domain rollups (0.60 * max + 0.40 * mean within each domain, priority-15 scored indicators,
    # excluding reporting_change-only spikes)
    domain_scores: Dict[str, Dict[str, Any]] = {}
    for dom in cfg["domain_attention_weights"]:
        dom_inds = [
            x
            for x in indicators_out
            if x["is_priority_15"]
            and x["domain"] == dom
            and x["scores"] is not None
            and x["reporting_status"] != "reporting_change"
        ]
        if not dom_inds:
            domain_scores[dom] = {
                "severity": None,
                "systemic_risk": None,
                "urgency": None,
                "scored_indicator_count": 0,
            }
            continue
        dom_entry: Dict[str, Any] = {"scored_indicator_count": len(dom_inds)}
        for metric in ("severity", "systemic_risk", "urgency"):
            vals = [float(x["scores"][metric]["value"]) for x in dom_inds]
            dom_entry[metric] = round(0.60 * max(vals) + 0.40 * statistics.mean(vals), 1)
        domain_scores[dom] = dom_entry

    # Top-level summary_scores (3 separate 0-100 rollups; NEVER combined into 1 number)
    summary_scores: Dict[str, Dict[str, Any]] = {}
    scored_p15 = [
        x
        for x in indicators_out
        if x["is_priority_15"] and x["scores"] is not None and x["reporting_status"] != "reporting_change"
    ]
    for metric in ("severity", "systemic_risk", "urgency"):
        num = 0.0
        den = 0.0
        for dom, weight in cfg["domain_attention_weights"].items():
            dval = domain_scores[dom].get(metric)
            if dval is not None:
                num += float(weight) * float(dval)
                den += float(weight)
        rollup = round(num / den, 1) if den > 0 else None
        top = sorted(scored_p15, key=lambda x: float(x["scores"][metric]["value"]), reverse=True)[:3]
        summary_scores[metric] = {
            "value": rollup,
            "top_contributors": [
                {
                    "indicator_id": x["indicator_id"],
                    "name": x["name"],
                    "value": x["scores"][metric]["value"],
                }
                for x in top
            ],
        }

    # Verified excerpts (balanced top 25 across DOJ, Federal Register, GDELT)
    source_rel = {"federal_register": "high", "doj": "medium", "gdelt": "low"}
    excerpts_out: List[Dict[str, Any]] = []
    per_source_limit = {"doj": 10, "federal_register": 8, "gdelt": 7}
    per_source_seen: Dict[str, int] = {}
    for ev_row in events_rows:
        src = ev_row["source"]
        if per_source_seen.get(src, 0) >= per_source_limit.get(src, 5):
            continue
        per_source_seen[src] = per_source_seen.get(src, 0) + 1
        try:
            tags = json.loads(ev_row["indicator_tags"])
        except Exception:
            tags = []
        txt = (ev_row["summary"] or ev_row["title"] or "").strip()[:400]
        excerpts_out.append(
            {
                "excerpt_id": f"exc_{ev_row['event_id']}",
                "source_type": src,
                "title": ev_row["title"],
                "published_at": ev_row["published_date"],
                "url": ev_row["url"],
                "excerpt_text": txt,
                "related_indicator_ids": tags,
                "reliability": source_rel.get(src, "low"),
                "content_hash": f"sha256:{ev_row['source_hash']}" if not str(ev_row["source_hash"]).startswith("sha256:") else ev_row["source_hash"],
            }
        )

    snapshot = {
        "schema_version": "1.0.1",
        "snapshot_id": f"snap_{now_utc.strftime('%Y-%m-%dT%H:%M:%SZ')}",
        "generated_at": now_utc.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "spec_version": cfg["spec_version"],
        "config_hash": config_hash,
        "scope": "US",
        "watchlist_mode": "priority_15",
        "disclaimer": "Analytical monitoring output only. Scores reflect structural vulnerability and momentum, not probabilities of collapse.",
        "counts": {
            "total_indicators": len(indicators_out),
            "priority_15_count": sum(1 for x in indicators_out if x["is_priority_15"]),
            "scored_ok": sum(1 for x in indicators_out if x["data_status"] == "ok"),
            "awaiting_llm_rubric": sum(1 for x in indicators_out if x["data_status"] == "awaiting_llm_rubric"),
            "stale_count": sum(1 for x in indicators_out if x["is_stale"]),
            "patterns_triggered": sum(1 for p in patterns_out if p["status"] == "triggered"),
            "patterns_watch": sum(1 for p in patterns_out if p["status"] in ("watch", "watch_unconfirmed", "watch_incomplete")),
        },
        "summary_scores": summary_scores,
        "domain_scores": domain_scores,
        "indicators": indicators_out,
        "patterns": patterns_out,
        "verified_excerpts": excerpts_out,
        "prior_forecast_resolution": None,
    }

    if out_path is not None:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(snapshot, indent=2) + "\n", encoding="utf-8")

    return snapshot


def main() -> None:
    parser = argparse.ArgumentParser(description="Run Layer 1 & Layer 2 deterministic scoring engine.")
    parser.add_argument("--db", type=Path, default=DEFAULT_DB)
    parser.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    args = parser.parse_args()

    snap = run_scoring(db_path=args.db, config_path=args.config, out_path=args.out)
    print(f"Wrote {args.out} ({snap['counts']['total_indicators']} indicators, {len(snap['patterns'])} patterns)")
    print("Summary scores (separate 0-100):", {k: v["value"] for k, v in snap["summary_scores"].items()})
    for p in snap["patterns"]:
        print(f"  Pattern {p['pattern_number']:2d} [{p['status']:17s}] ({p['deteriorating_count']}/{p['total_components']} det, miss={p['missing_count']}, unconf={p['unconfirmed_count']}) {p['name']}")


if __name__ == "__main__":
    main()
