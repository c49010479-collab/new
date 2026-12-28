"""Pure, dependency-light analysis helpers for news/indicator evidence."""

from __future__ import annotations

import math
from datetime import date, datetime, timedelta
from typing import Iterable


def _as_date(value: str) -> date:
    return datetime.strptime(value[:10], "%Y-%m-%d").date()


def attention_summary(points: Iterable[dict], recent_days: int = 30,
                      baseline_days: int = 365, minimum_points: int = 6) -> dict:
    """Compare recent daily news volume with a prior baseline using a z-score.

    Input points use {"date": "YYYY-MM-DD", "value": number}. The baseline
    excludes the recent window to avoid comparing a period with itself.
    """
    rows = sorted(
        ((_as_date(p["date"]), float(p["value"])) for p in points),
        key=lambda item: item[0],
    )
    if not rows:
        return {"status": "insufficient_data", "recent_total": 0.0,
                "baseline_mean": None, "z_score": None, "points": 0}

    end = rows[-1][0]
    recent_start = end - timedelta(days=max(1, recent_days) - 1)
    baseline_start = recent_start - timedelta(days=max(1, baseline_days))
    recent = [v for d, v in rows if recent_start <= d <= end]
    baseline = [v for d, v in rows if baseline_start <= d < recent_start]
    if len(baseline) < minimum_points:
        return {"status": "insufficient_baseline", "recent_total": sum(recent),
                "baseline_mean": None, "z_score": None, "points": len(baseline)}

    mean = sum(baseline) / len(baseline)
    variance = sum((v - mean) ** 2 for v in baseline) / (len(baseline) - 1)
    std = math.sqrt(variance)
    recent_mean = sum(recent) / len(recent) if recent else 0.0
    z_score = (recent_mean - mean) / std if std > 0 else None
    return {
        "status": "ok" if z_score is not None else "zero_variance_baseline",
        "recent_total": round(sum(recent), 4),
        "recent_mean": round(recent_mean, 4),
        "baseline_mean": round(mean, 4),
        "baseline_std": round(std, 4),
        "z_score": round(z_score, 4) if z_score is not None else None,
        "points": len(rows),
        "recent_points": len(recent),
        "baseline_points": len(baseline),
        "window_days": recent_days,
    }


def _pearson(xs: list[float], ys: list[float]) -> float | None:
    if len(xs) < 2 or len(xs) != len(ys):
        return None
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    dx, dy = [x - mx for x in xs], [y - my for y in ys]
    denom = math.sqrt(sum(x*x for x in dx) * sum(y*y for y in dy))
    if denom == 0:
        return None
    return sum(x*y for x, y in zip(dx, dy)) / denom


def lagged_correlations(indicator_points: Iterable[dict], news_points: Iterable[dict],
                        lag_days: Iterable[int] = (0, 30, 60, 90),
                        minimum_pairs: int = 6) -> list[dict]:
    """Correlate news volume preceding each observed indicator change.

    For each indicator observation, its target is the absolute change from the
    prior observation. The news value is the nearest daily volume point to
    (observation date - lag), within a 15-day tolerance. This is exploratory,
    not causal inference.
    """
    indicators = sorted(
        ((_as_date(p["date"]), float(p["value"])) for p in indicator_points),
        key=lambda item: item[0],
    )
    news = sorted(
        ((_as_date(p["date"]), float(p["value"])) for p in news_points),
        key=lambda item: item[0],
    )
    results = []
    for lag in lag_days:
        xs, ys = [], []
        for i in range(1, len(indicators)):
            obs_date, current = indicators[i]
            previous = indicators[i - 1][1]
            target_date = obs_date - timedelta(days=int(lag))
            candidates = [(abs((d - target_date).days), value)
                          for d, value in news
                          if abs((d - target_date).days) <= 15]
            if candidates:
                _, news_value = min(candidates, key=lambda item: item[0])
                xs.append(news_value)
                ys.append(current - previous)
        corr = _pearson(xs, ys) if len(xs) >= minimum_pairs else None
        results.append({
            "lag_days": int(lag),
            "pairs": len(xs),
            "pearson_r": round(corr, 4) if corr is not None else None,
            "status": "exploratory" if corr is not None else "insufficient_pairs",
        })
    return results
