"""Deterministic prior-forecast signal resolver & track-record builder (llm-contract-v1.md §4)."""

from __future__ import annotations

from datetime import date
from typing import Any, Dict, List, Optional


def _eval_numeric_op(value: float, operator: str, target: float) -> bool:
    if operator == ">":
        return value > target
    if operator == ">=":
        return value >= target
    if operator == "<":
        return value < target
    if operator == "<=":
        return value <= target
    return False


def _index_series(snapshot: Dict[str, Any]) -> Dict[str, Dict[str, Any]]:
    idx: Dict[str, Dict[str, Any]] = {}
    for ind in snapshot.get("indicators", []):
        for ss in ind.get("sub_series") or ind.get("series") or []:
            sid = ss.get("series_id")
            if sid:
                idx[sid] = ss
    return idx


def _index_patterns(snapshot: Dict[str, Any]) -> Dict[str, Dict[str, Any]]:
    return {p["pattern_id"]: p for p in snapshot.get("patterns", []) if p.get("pattern_id")}


def _extract_recent_values(series_obj: Dict[str, Any]) -> List[float]:
    pts = series_obj.get("history_points") or []
    vals: List[float] = []
    for pt in pts:
        if isinstance(pt, dict) and pt.get("value") is not None:
            vals.append(float(pt["value"]))
        elif isinstance(pt, (list, tuple)) and len(pt) >= 2 and pt[1] is not None:
            vals.append(float(pt[1]))
    if not vals and series_obj.get("current_value") is not None:
        vals.append(float(series_obj["current_value"]))
    return vals


def resolve_prior_forecast(
    prior_forecast: Optional[Dict[str, Any]],
    current_snapshot: Dict[str, Any],
    as_of_date: Optional[str] = None,
) -> Optional[Dict[str, Any]]:
    """Deterministically evaluate prior confirming/falsifying predicates against current_snapshot."""
    if not prior_forecast:
        return None

    series_idx = _index_series(current_snapshot)
    pattern_idx = _index_patterns(current_snapshot)
    today_str = as_of_date or str(current_snapshot.get("generated_at", ""))[:10]
    try:
        today_dt = date.fromisoformat(today_str)
    except ValueError:
        today_dt = date.today()

    outcomes: List[Dict[str, Any]] = []
    met = not_met = pending = unobservable = 0
    confirming_met = falsifying_met = 0

    for sc in prior_forecast.get("scenarios", []):
        sc_id = sc.get("scenario_id", "unknown")
        all_signals = list(sc.get("confirming_signals", [])) + list(sc.get("falsifying_signals", []))
        for sig in all_signals:
            ptype = sig.get("predicate_type")
            kind = str(sig.get("kind", "")).lower()
            due_str = sig.get("due_by_date")
            expired = False
            if due_str:
                try:
                    expired = today_dt > date.fromisoformat(str(due_str)[:10])
                except ValueError:
                    expired = False

            status = "pending"
            obs_val: Any = None
            obs_date: Optional[str] = None

            if ptype == "quant_threshold":
                sid = sig.get("series_id")
                op = sig.get("operator", "")
                target = sig.get("target_value")
                consec = max(1, int(sig.get("consecutive_periods", 1)))
                ss = series_idx.get(sid or "")
                if not ss or target is None:
                    status = "unobservable"
                else:
                    obs_date = ss.get("observation_date") or ss.get("current_date")
                    if op in ("delta_pct_gt", "delta_pct_lt"):
                        val = ss.get("delta_1y_pct") if ss.get("delta_1y_pct") is not None else ss.get("change_1y_pct")
                        obs_val = val
                        if val is None:
                            status = "unobservable"
                        else:
                            cond = (float(val) > float(target)) if op == "delta_pct_gt" else (float(val) < float(target))
                            status = "met" if cond else ("not_met" if expired else "pending")
                    else:
                        obs_val = ss.get("current_value")
                        recent = _extract_recent_values(ss)
                        if len(recent) < consec:
                            status = "not_met" if expired else "pending"
                        else:
                            tail = recent[-consec:]
                            if all(_eval_numeric_op(v, op, float(target)) for v in tail):
                                status = "met"
                            else:
                                status = "not_met" if expired else "pending"

            elif ptype == "pattern_transition":
                pid = sig.get("pattern_id")
                target_status = str(sig.get("target_pattern_status", "")).lower()
                pat = pattern_idx.get(pid or "")
                if not pat:
                    status = "unobservable"
                else:
                    obs_val = str(pat.get("status", "")).lower()
                    obs_date = today_str
                    if obs_val == target_status:
                        status = "met"
                    else:
                        status = "not_met" if expired else "pending"

            elif ptype == "event_condition":
                status = "not_met" if expired else "pending"
                obs_date = today_str
            else:
                status = "unobservable"

            if status == "met":
                met += 1
                if kind == "confirming":
                    confirming_met += 1
                elif kind == "falsifying":
                    falsifying_met += 1
            elif status == "not_met":
                not_met += 1
            elif status == "pending":
                pending += 1
            else:
                unobservable += 1

            outcomes.append(
                {
                    "signal_id": sig.get("signal_id"),
                    "scenario_id": sc_id,
                    "kind": sig.get("kind"),
                    "label": sig.get("label"),
                    "status": status,
                    "observed_value": obs_val,
                    "observed_date": obs_date,
                    "predicate": {
                        k: sig[k]
                        for k in (
                            "predicate_type",
                            "indicator_id",
                            "series_id",
                            "pattern_id",
                            "operator",
                            "target_value",
                            "consecutive_periods",
                            "target_pattern_status",
                            "due_by_date",
                        )
                        if k in sig
                    },
                }
            )

    return {
        "prior_forecast_id": prior_forecast.get("forecast_id"),
        "prior_generated_at": prior_forecast.get("generated_at"),
        "prior_snapshot_id": prior_forecast.get("snapshot_id"),
        "prior_generation_mode": prior_forecast.get("generation_mode"),
        "met_count": met,
        "not_met_count": not_met,
        "pending_count": pending,
        "unobservable_count": unobservable,
        "confirming_met": confirming_met,
        "falsifying_met": falsifying_met,
        "signal_outcomes": outcomes,
    }


def build_forecast_track_record(
    prior_forecasts: List[Dict[str, Any]],
    current_snapshot: Dict[str, Any],
    as_of_date: Optional[str] = None,
) -> Dict[str, Any]:
    """Resolve up to N prior forecasts (newest first) into a structured Forecast Track Record."""
    history: List[Dict[str, Any]] = []
    tot_signals = tot_met = tot_not_met = tot_pending = tot_unobs = 0
    tot_conf_met = tot_fals_met = 0

    for pf in prior_forecasts:
        res = resolve_prior_forecast(pf, current_snapshot, as_of_date=as_of_date)
        if not res:
            continue
        history.append(res)
        tot_signals += len(res["signal_outcomes"])
        tot_met += res["met_count"]
        tot_not_met += res["not_met_count"]
        tot_pending += res["pending_count"]
        tot_unobs += res["unobservable_count"]
        tot_conf_met += res["confirming_met"]
        tot_fals_met += res["falsifying_met"]

    return {
        "latest_resolution": history[0] if history else None,
        "history": history,
        "cumulative": {
            "runs_evaluated": len(history),
            "total_signals": tot_signals,
            "met_count": tot_met,
            "not_met_count": tot_not_met,
            "pending_count": tot_pending,
            "unobservable_count": tot_unobs,
            "confirming_met": tot_conf_met,
            "falsifying_met": tot_fals_met,
        },
    }
