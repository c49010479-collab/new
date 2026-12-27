"""Deterministic Fallback Forecast Generator for LLM_PROVIDER=none (llm-contract-v1.md §7)."""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from typing import Any, Dict, List, Optional, Tuple

DISCLAIMER = (
    "Analytical monitoring output only. Scores reflect structural vulnerability and momentum, "
    "not probabilities of collapse."
)


def _score_val(ind: Dict[str, Any], key: str) -> float:
    scores = ind.get("scores") or {}
    entry = scores.get(key)
    if isinstance(entry, dict):
        v = entry.get("value")
        return float(v) if v is not None else 0.0
    return float(entry) if entry is not None else 0.0


def _primary_series(ind: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    sub = ind.get("sub_series") or ind.get("series") or []
    if not sub:
        return None
    prim_id = ind.get("primary_series_id")
    if prim_id:
        for ss in sub:
            if ss.get("series_id") == prim_id:
                return ss
    return sub[0]


def _make_threshold_signal(
    sig_id: str,
    kind: str,
    ind: Dict[str, Any],
    ss: Dict[str, Any],
    base_date: date,
    horizon_days: int,
) -> Dict[str, Any]:
    """Create a plausible, directionally consistent structured threshold predicate."""
    cur = ss.get("current_value")
    unit = ss.get("unit", "")
    worse = str(ss.get("worse_direction") or ss.get("bad_direction") or "up").lower()
    worse_up = worse in ("higher", "up")
    due = (base_date + timedelta(days=horizon_days)).isoformat()

    if cur is None:
        return {
            "signal_id": sig_id,
            "kind": kind,
            "label": f"Verified release confirms {'deterioration' if kind == 'confirming' else 'stabilization'} in {ind['name']}",
            "predicate_type": "event_condition",
            "indicator_id": ind["indicator_id"],
            "horizon_days": horizon_days,
            "due_by_date": due,
        }

    cur_f = float(cur)
    step = max(abs(cur_f) * 0.05, 0.25 if "percent" in unit.lower() or "%" in unit else 0.5)
    # Confirming moves in worse direction; falsifying moves in improving direction
    move_up = worse_up if kind == "confirming" else (not worse_up)
    target = round(cur_f + step if move_up else cur_f - step, 2)
    op = ">=" if move_up else "<="
    verb = "reaches or exceeds" if move_up else "falls to or below"

    return {
        "signal_id": sig_id,
        "kind": kind,
        "label": f"{ss.get('label') or ss.get('name') or ss['series_id']} {verb} {target} {unit}".strip(),
        "predicate_type": "quant_threshold",
        "indicator_id": ind["indicator_id"],
        "series_id": ss["series_id"],
        "operator": op,
        "target_value": target,
        "consecutive_periods": 2 if kind == "confirming" and horizon_days >= 90 else 1,
        "horizon_days": horizon_days,
        "due_by_date": due,
    }


def generate_deterministic_forecast(
    snapshot: Dict[str, Any],
    provider_meta: Dict[str, Any],
    prior_resolution: Optional[Dict[str, Any]] = None,
    track_record: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Emit a schema-valid, citation-grounded ForecastOutput without calling any LLM."""
    now_dt = datetime.now(timezone.utc)
    now_iso = now_dt.strftime("%Y-%m-%dT%H:%M:%SZ")
    snap_date_str = str(snapshot.get("generated_at") or now_iso)[:10]
    try:
        base_date = date.fromisoformat(snap_date_str)
    except ValueError:
        base_date = now_dt.date()

    indicators = snapshot.get("indicators", [])
    priority_inds = [i for i in indicators if i.get("is_priority_15", True)]
    if not priority_inds:
        priority_inds = indicators
    ind_map = {i["indicator_id"]: i for i in indicators}
    patterns = snapshot.get("patterns", [])

    citations: List[Dict[str, Any]] = []
    cit_counter = 0

    def add_citation(entry: Dict[str, Any]) -> str:
        nonlocal cit_counter
        cit_counter += 1
        cid = f"cit_{cit_counter:02d}"
        entry = {"citation_id": cid, **entry}
        citations.append(entry)
        return cid

    # Watch priorities: split Real-time Emergency (Urgency) vs Long-term Deterioration (Severity)
    scored_inds = [i for i in priority_inds if i.get("data_status", "ok") == "ok"]
    top_urgency = sorted(scored_inds, key=lambda x: _score_val(x, "urgency"), reverse=True)[:3]
    top_severity = sorted(scored_inds, key=lambda x: _score_val(x, "severity"), reverse=True)[:3]

    realtime_emergency = [
        {
            "indicator_id": ind["indicator_id"],
            "name": ind["name"],
            "urgency_score": round(_score_val(ind, "urgency"), 1),
            "direction": ind.get("direction", "unknown"),
            "reason": f"Direction is {ind.get('direction', 'unknown')} with urgency {round(_score_val(ind, 'urgency'), 1)}/100.",
        }
        for ind in top_urgency
    ]
    long_term_deterioration = [
        {
            "indicator_id": ind["indicator_id"],
            "name": ind["name"],
            "severity_score": round(_score_val(ind, "severity"), 1),
            "direction": ind.get("direction", "unknown"),
            "reason": f"Structural severity {round(_score_val(ind, 'severity'), 1)}/100 (reliability: {ind.get('reliability', 'medium')}).",
        }
        for ind in top_severity
    ]

    # Executive summary with grounded citations
    det_count = sum(1 for i in priority_inds if str(i.get("direction", "")).lower() == "deteriorating")
    trig_pats = [p for p in patterns if str(p.get("status", "")).lower() == "triggered"]
    watch_pats = [
        p for p in patterns if str(p.get("status", "")).lower() in ("watch", "watch_unconfirmed", "watch_incomplete")
    ]
    awaiting_count = sum(1 for i in priority_inds if i.get("data_status") == "awaiting_llm_rubric")

    exec_cits: List[str] = []
    exec_cits.append(add_citation({"ref_type": "snapshot_count", "field": "deteriorating_priority_count", "value": det_count}))
    exec_cits.append(add_citation({"ref_type": "snapshot_count", "field": "priority_count", "value": len(priority_inds)}))
    exec_cits.append(add_citation({"ref_type": "snapshot_count", "field": "triggered_pattern_count", "value": len(trig_pats)}))
    exec_cits.append(add_citation({"ref_type": "snapshot_count", "field": "watch_pattern_count", "value": len(watch_pats)}))
    if awaiting_count > 0:
        exec_cits.append(add_citation({"ref_type": "snapshot_count", "field": "awaiting_rubric_count", "value": awaiting_count}))

    summary_parts = [
        f"Across {len(priority_inds)} priority indicators, {det_count} are currently deteriorating, "
        f"with {len(trig_pats)} warning patterns triggered and {len(watch_pats)} on watch."
    ]
    if top_urgency:
        lead_u = top_urgency[0]
        u_val = round(_score_val(lead_u, "urgency"), 1)
        exec_cits.append(add_citation({"ref_type": "score", "indicator_id": lead_u["indicator_id"], "score_name": "urgency", "value": u_val}))
        summary_parts.append(f"Highest short-term urgency is {lead_u['name']} ({lead_u['indicator_id']}, urgency {u_val}).")
    if top_severity:
        lead_s = top_severity[0]
        s_val = round(_score_val(lead_s, "severity"), 1)
        exec_cits.append(add_citation({"ref_type": "score", "indicator_id": lead_s["indicator_id"], "score_name": "severity", "value": s_val}))
        summary_parts.append(f"Highest structural severity is {lead_s['name']} ({lead_s['indicator_id']}, severity {s_val}).")
    if awaiting_count > 0:
        summary_parts.append(
            f"{awaiting_count} event-scored indicators are awaiting an LLM rubric provider and are excluded from automated alarms."
        )

    # Build Scenarios (short-term 1-3m and medium-term 3-12m) from active/watch patterns or top stress indicators
    scenarios: List[Dict[str, Any]] = []
    causal_chains: List[Dict[str, Any]] = []

    active_patterns = trig_pats + watch_pats
    if active_patterns:
        for idx, pat in enumerate(active_patterns[:3], start=1):
            pid = pat["pattern_id"]
            pstatus = str(pat.get("status", "watch")).lower()
            comp_ind_ids = list(
                dict.fromkeys(
                    c["indicator_id"] for c in pat.get("components", []) if c.get("indicator_id") in ind_map
                )
            )
            sc_cits: List[str] = [add_citation({"ref_type": "pattern", "pattern_id": pid, "status": pstatus})]
            narrative_bits = [f"Pattern {pid} ({pat['name']}) is currently {pstatus}."]
            confirming: List[Dict[str, Any]] = []
            falsifying: List[Dict[str, Any]] = []

            for c_idx, iid in enumerate(comp_ind_ids[:3], start=1):
                ind = ind_map[iid]
                ss = _primary_series(ind)
                if ss and ss.get("current_value") is not None:
                    sc_cits.append(
                        add_citation(
                            {
                                "ref_type": "series_value",
                                "indicator_id": iid,
                                "series_id": ss["series_id"],
                                "field": "current_value",
                                "value": ss["current_value"],
                                "observation_date": ss.get("observation_date") or ss.get("current_date"),
                                "source_url": ss.get("source_url", ""),
                            }
                        )
                    )
                    narrative_bits.append(
                        f"{ind['name']} ({iid}) stands at {ss['current_value']} ({ind.get('direction', 'unknown')})."
                    )
                    confirming.append(_make_threshold_signal(f"sig_st{idx}_c{c_idx}", "confirming", ind, ss, base_date, 90))
                    falsifying.append(_make_threshold_signal(f"sig_st{idx}_f{c_idx}", "falsifying", ind, ss, base_date, 90))

            if pstatus != "triggered":
                confirming.append(
                    {
                        "signal_id": f"sig_st{idx}_pat_c",
                        "kind": "confirming",
                        "label": f"Pattern {pid} ({pat['name']}) escalates to triggered",
                        "predicate_type": "pattern_transition",
                        "pattern_id": pid,
                        "target_pattern_status": "triggered",
                        "horizon_days": 90,
                        "due_by_date": (base_date + timedelta(days=90)).isoformat(),
                    }
                )
            falsifying.append(
                {
                    "signal_id": f"sig_st{idx}_pat_f",
                    "kind": "falsifying",
                    "label": f"Pattern {pid} ({pat['name']}) returns to inactive",
                    "predicate_type": "pattern_transition",
                    "pattern_id": pid,
                    "target_pattern_status": "inactive",
                    "horizon_days": 90,
                    "due_by_date": (base_date + timedelta(days=90)).isoformat(),
                }
            )

            horizon = "short_term_1_3m" if idx <= 2 else "medium_term_3_12m"
            scenarios.append(
                {
                    "scenario_id": f"sc_{'st' if horizon == 'short_term_1_3m' else 'mt'}_{idx:02d}",
                    "horizon": horizon,
                    "title": f"{pat['name']} stress continuation",
                    "narrative": " ".join(narrative_bits),
                    "likelihood_band": "high" if pstatus == "triggered" else "moderate",
                    "confidence": {"llm_proposed_band": "moderate", "final_band": "moderate", "capped": False, "cap_reasons": []},
                    "depends_on_indicators": comp_ind_ids,
                    "depends_on_patterns": [pid],
                    "evidence_citation_ids": sc_cits,
                    "confirming_signals": confirming[:3],
                    "falsifying_signals": falsifying[:3],
                }
            )

            # Build a cross-system causal chain across components
            if len(comp_ind_ids) >= 2:
                links = []
                for a, b in zip(comp_ind_ids[:-1], comp_ind_ids[1:]):
                    links.append(
                        {
                            "from_indicator_id": a,
                            "to_indicator_id": b,
                            "direction": "stress",
                            "mechanism": f"Co-movement tracked under {pat['name']} linking {ind_map[a]['name']} and {ind_map[b]['name']}.",
                            "evidence_citation_ids": [sc_cits[0]],
                        }
                    )
                causal_chains.append(
                    {
                        "chain_id": f"ch_{idx:02d}",
                        "title": pat["name"],
                        "confidence_band": "moderate",
                        "links": links,
                    }
                )

    # Guarantee at least one short-term and one medium-term scenario even when no patterns are active
    has_st = any(s["horizon"] == "short_term_1_3m" for s in scenarios)
    has_mt = any(s["horizon"] == "medium_term_3_12m" for s in scenarios)

    if not has_st and top_urgency:
        lead = top_urgency[0]
        ss = _primary_series(lead)
        cits = []
        u_val = round(_score_val(lead, "urgency"), 1)
        cits.append(add_citation({"ref_type": "score", "indicator_id": lead["indicator_id"], "score_name": "urgency", "value": u_val}))
        narr = f"Baseline short-term monitoring centers on {lead['name']} ({lead['indicator_id']}), which carries the highest urgency score at {u_val}."
        conf_sigs, fals_sigs = [], []
        if ss and ss.get("current_value") is not None:
            cits.append(
                add_citation(
                    {
                        "ref_type": "series_value",
                        "indicator_id": lead["indicator_id"],
                        "series_id": ss["series_id"],
                        "field": "current_value",
                        "value": ss["current_value"],
                        "observation_date": ss.get("observation_date") or ss.get("current_date"),
                        "source_url": ss.get("source_url", ""),
                    }
                )
            )
            narr += f" Latest primary reading is {ss['current_value']} ({lead.get('direction', 'unknown')})."
            conf_sigs.append(_make_threshold_signal("sig_st_base_c1", "confirming", lead, ss, base_date, 90))
            fals_sigs.append(_make_threshold_signal("sig_st_base_f1", "falsifying", lead, ss, base_date, 90))
        scenarios.append(
            {
                "scenario_id": "sc_st_baseline",
                "horizon": "short_term_1_3m",
                "title": f"Near-term trajectory of {lead['name']}",
                "narrative": narr,
                "likelihood_band": "moderate",
                "confidence": {"llm_proposed_band": "moderate", "final_band": "moderate", "capped": False, "cap_reasons": []},
                "depends_on_indicators": [lead["indicator_id"]],
                "depends_on_patterns": [],
                "evidence_citation_ids": cits,
                "confirming_signals": conf_sigs,
                "falsifying_signals": fals_sigs,
            }
        )

    if not has_mt and top_severity:
        lead = top_severity[0]
        ss = _primary_series(lead)
        cits = []
        s_val = round(_score_val(lead, "severity"), 1)
        cits.append(add_citation({"ref_type": "score", "indicator_id": lead["indicator_id"], "score_name": "severity", "value": s_val}))
        narr = f"Medium-term structural monitoring tracks {lead['name']} ({lead['indicator_id']}), currently at severity {s_val}."
        conf_sigs, fals_sigs = [], []
        if ss and ss.get("current_value") is not None:
            cits.append(
                add_citation(
                    {
                        "ref_type": "series_value",
                        "indicator_id": lead["indicator_id"],
                        "series_id": ss["series_id"],
                        "field": "current_value",
                        "value": ss["current_value"],
                        "observation_date": ss.get("observation_date") or ss.get("current_date"),
                        "source_url": ss.get("source_url", ""),
                    }
                )
            )
            narr += f" Latest primary reading is {ss['current_value']} ({lead.get('direction', 'unknown')})."
            conf_sigs.append(_make_threshold_signal("sig_mt_base_c1", "confirming", lead, ss, base_date, 365))
            fals_sigs.append(_make_threshold_signal("sig_mt_base_f1", "falsifying", lead, ss, base_date, 365))
        scenarios.append(
            {
                "scenario_id": "sc_mt_baseline",
                "horizon": "medium_term_3_12m",
                "title": f"Structural persistence in {lead['name']}",
                "narrative": narr,
                "likelihood_band": "moderate",
                "confidence": {"llm_proposed_band": "moderate", "final_band": "moderate", "capped": False, "cap_reasons": []},
                "depends_on_indicators": [lead["indicator_id"]],
                "depends_on_patterns": [],
                "evidence_citation_ids": cits,
                "confirming_signals": conf_sigs,
                "falsifying_signals": fals_sigs,
            }
        )

    prior_review = None
    if prior_resolution:
        prior_review = {
            "prior_forecast_id": prior_resolution.get("prior_forecast_id"),
            "summary": (
                f"Prior forecast signals resolved deterministically: "
                f"{prior_resolution.get('met_count', 0)} met, "
                f"{prior_resolution.get('not_met_count', 0)} not met, "
                f"{prior_resolution.get('pending_count', 0)} pending."
            ),
            "met_count": prior_resolution.get("met_count", 0),
            "not_met_count": prior_resolution.get("not_met_count", 0),
            "pending_count": prior_resolution.get("pending_count", 0),
        }

    return {
        "schema_version": "1.0.0",
        "forecast_id": f"fc_{now_iso}",
        "snapshot_id": snapshot.get("snapshot_id", f"snap_{now_iso}"),
        "generated_at": now_iso,
        "generation_mode": "deterministic_fallback",
        "provider_meta": provider_meta,
        "disclaimer": DISCLAIMER,
        "executive_summary": {
            "text": " ".join(summary_parts),
            "evidence_citation_ids": exec_cits,
        },
        "prior_forecast_review": prior_review,
        "prior_forecast_resolution": track_record
        if track_record is not None
        else {
            "latest_resolution": prior_resolution,
            "history": [prior_resolution] if prior_resolution else [],
            "cumulative": {
                "runs_evaluated": 1 if prior_resolution else 0,
                "total_signals": len(prior_resolution.get("signal_outcomes", [])) if prior_resolution else 0,
                "met_count": prior_resolution.get("met_count", 0) if prior_resolution else 0,
                "not_met_count": prior_resolution.get("not_met_count", 0) if prior_resolution else 0,
                "pending_count": prior_resolution.get("pending_count", 0) if prior_resolution else 0,
                "unobservable_count": prior_resolution.get("unobservable_count", 0) if prior_resolution else 0,
                "confirming_met": prior_resolution.get("confirming_met", 0) if prior_resolution else 0,
                "falsifying_met": prior_resolution.get("falsifying_met", 0) if prior_resolution else 0,
            },
        },
        "watch_priorities": {
            "realtime_emergency": realtime_emergency,
            "long_term_deterioration": long_term_deterioration,
        },
        "scenarios": scenarios,
        "causal_chains": causal_chains,
        "evidence_citations": citations,
        "validation_report": {
            "passed": True,
            "checked_numbers_count": 0,
            "rejected_claims": [],
            "confidence_caps_applied": 0,
        },
    }
