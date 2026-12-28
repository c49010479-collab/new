"""Exploratory attention metrics for weekly Google Trends observations."""
from __future__ import annotations

import math
from statistics import median


def attention_dynamics(points: list[dict], recent_periods: int = 4,
                       persistence_periods: int = 8) -> dict:
    """Measure recent acceleration and persistence; values are relative interest."""
    ordered = sorted(points, key=lambda p: p["date"])
    values = [float(p["value"]) for p in ordered]
    if len(values) < recent_periods * 2:
        return {"status": "insufficient_history", "acceleration_pct": None,
                "elevated_periods": None, "persistence_periods": persistence_periods}

    prior = values[-2 * recent_periods:-recent_periods]
    recent = values[-recent_periods:]
    prior_mean = sum(prior) / len(prior)
    recent_mean = sum(recent) / len(recent)
    if prior_mean > 0:
        acceleration = (recent_mean - prior_mean) / prior_mean * 100.0
    else:
        acceleration = None

    baseline = values[:-persistence_periods] if len(values) > persistence_periods else []
    if len(baseline) >= 6:
        base_mean = sum(baseline) / len(baseline)
        variance = sum((v - base_mean) ** 2 for v in baseline) / max(1, len(baseline) - 1)
        threshold = base_mean + math.sqrt(variance)
        elevated = sum(v > threshold for v in values[-persistence_periods:])
        baseline_median = median(baseline)
    else:
        elevated = None
        baseline_median = median(values)

    return {
        "status": "ok",
        "recent_mean": round(recent_mean, 4),
        "prior_mean": round(prior_mean, 4),
        "acceleration_pct": round(acceleration, 2) if acceleration is not None else None,
        "baseline_median": round(baseline_median, 4),
        "elevated_periods": elevated,
        "persistence_periods": min(persistence_periods, len(values)),
        "interpretation": "Relative search interest only; not absolute search volume or evidence of underlying risk.",
    }
