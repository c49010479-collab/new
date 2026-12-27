"""Deterministic confidence cap engine (llm-contract-v1.md §5) with measurement_confidence integration."""

from __future__ import annotations

from typing import Any, Dict, List, Optional, Tuple

BAND_ORDER = {"low": 0, "moderate": 1, "high": 2}
ORDER_TO_BAND = {0: "low", 1: "moderate", 2: "high"}


def normalize_band(band: str | None) -> str:
    val = (band or "moderate").strip().lower()
    if val == "medium":
        return "moderate"
    return val if val in BAND_ORDER else "moderate"


def normalize_reliability(rel: str | None) -> str:
    return (rel or "medium").strip().lower().replace("-", "_").replace(" ", "_")


def min_band(a: str, b: str) -> str:
    return ORDER_TO_BAND[min(BAND_ORDER[normalize_band(a)], BAND_ORDER[normalize_band(b)])]


def _summarize_measurement_confidence(dep_inds: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """Aggregate Scoring's measurement_confidence across a scenario's dependent indicators."""
    mcs = [ind.get("measurement_confidence") for ind in dep_inds if isinstance(ind.get("measurement_confidence"), dict)]
    if not mcs:
        return None

    low_count = medium_count = high_count = 0
    scores: List[float] = []
    min_level = "high"

    for mc in mcs:
        lvl = normalize_band(mc.get("level"))
        if lvl == "low":
            low_count += 1
        elif lvl == "moderate":
            medium_count += 1
        else:
            high_count += 1
        min_level = min_band(min_level, lvl)
        sc = mc.get("score")
        if isinstance(sc, (int, float)):
            scores.append(float(sc))

    return {
        "min_level": "medium" if min_level == "moderate" else min_level,
        "min_score": round(min(scores), 1) if scores else None,
        "low_count": low_count,
        "medium_count": medium_count,
        "high_count": high_count,
    }


def compute_scenario_confidence_cap(
    scenario: Dict[str, Any],
    snapshot: Dict[str, Any],
    generation_mode: str = "llm",
) -> Tuple[str, List[str], Optional[Dict[str, Any]]]:
    """Compute the strictest deterministic confidence cap, plain-English reasons, and measurement_confidence summary."""
    ind_map = {ind["indicator_id"]: ind for ind in snapshot.get("indicators", [])}
    pat_map = {pat["pattern_id"]: pat for pat in snapshot.get("patterns", [])}

    dep_ind_ids: List[str] = scenario.get("depends_on_indicators", [])
    dep_pat_ids: List[str] = scenario.get("depends_on_patterns", [])

    dep_inds = [ind_map[i] for i in dep_ind_ids if i in ind_map]
    dep_pats = [pat_map[p] for p in dep_pat_ids if p in pat_map]

    mc_summary = _summarize_measurement_confidence(dep_inds)

    cap = "high"
    reasons: List[str] = []

    if not dep_inds and not dep_pats:
        return "low", ["Scenario cites no Layer 1 indicators or Layer 2 patterns"], mc_summary

    # 1. Honor Layer 1/2 confidence_cap pass-through
    for ind in dep_inds:
        l12_cap = ind.get("confidence_cap")
        if l12_cap:
            norm = normalize_band(l12_cap)
            if BAND_ORDER[norm] < BAND_ORDER[cap]:
                cap = norm
            if norm != "high":
                reasons.append(f"{ind['indicator_id']} carries Layer 1/2 confidence_cap={norm}")

    for pat in dep_pats:
        l12_cap = pat.get("confidence_cap")
        if l12_cap:
            norm = normalize_band(l12_cap)
            if BAND_ORDER[norm] < BAND_ORDER[cap]:
                cap = norm
            if norm != "high":
                reasons.append(f"{pat['pattern_id']} carries Layer 2 confidence_cap={norm}")

    # 2. Pattern status caps (watch_unconfirmed / watch_incomplete / missing_component)
    for pat in dep_pats:
        status = str(pat.get("status", "")).lower()
        capped_by = pat.get("capped_by")
        if status in ("watch_unconfirmed", "watch_incomplete") or capped_by == "missing_component":
            cap = min_band(cap, "low")
            reasons.append(f"{pat['pattern_id']} is {status} ({capped_by or 'unconfirmed signal'})")

    # 3. Indicator-level reliability, measurement_confidence, reporting_status, staleness, and awaiting_llm_rubric
    has_corroborating_high = any(
        normalize_reliability(ind.get("reliability")) in ("high", "medium_high")
        and str(ind.get("direction", "")).lower() == "deteriorating"
        for ind in dep_inds
    )
    has_corroborating_high_mc = any(
        isinstance(ind.get("measurement_confidence"), dict)
        and normalize_band(ind["measurement_confidence"].get("level")) == "high"
        and str(ind.get("direction", "")).lower() == "deteriorating"
        for ind in dep_inds
    )

    stale_count = 0
    directions = set()
    for ind in dep_inds:
        iid = ind["indicator_id"]
        rel = normalize_reliability(ind.get("reliability"))
        rep = str(ind.get("reporting_status", "actual_deterioration")).lower()
        is_stale = bool(ind.get("is_stale", False))
        data_status = str(ind.get("data_status", "ok")).lower()
        direction = str(ind.get("direction", "unknown")).lower()

        if direction in ("improving", "deteriorating"):
            directions.add(direction)
        if is_stale:
            stale_count += 1

        if data_status in ("awaiting_llm_rubric", "source_unavailable"):
            cap = min_band(cap, "low")
            reasons.append(f"{iid} has data_status={data_status}")

        # 3a. Pipe Scoring's measurement_confidence directly into confidence caps
        mc = ind.get("measurement_confidence")
        if isinstance(mc, dict):
            mc_level = normalize_band(mc.get("level"))
            mc_score = mc.get("score")
            mc_reason = mc.get("reason", "")
            score_tag = f"{mc_score}/100" if isinstance(mc_score, (int, float)) else mc_level
            detail = f" ({score_tag}: {mc_reason})" if mc_reason else f" ({score_tag})"

            if mc_level == "low" or (isinstance(mc_score, (int, float)) and mc_score < 40):
                if (isinstance(mc_score, (int, float)) and mc_score < 25) or not has_corroborating_high_mc:
                    cap = min_band(cap, "low")
                    reasons.append(f"{iid} measurement_confidence is low{detail}")
                else:
                    cap = min_band(cap, "moderate")
                    reasons.append(f"{iid} measurement_confidence is low{detail} (corroborated)")
            elif mc_level == "moderate" or (isinstance(mc_score, (int, float)) and mc_score < 70):
                cap = min_band(cap, "moderate")
                reasons.append(f"{iid} measurement_confidence is medium{detail}")

        # 3b. Source reliability caps
        if rel == "low":
            if not has_corroborating_high:
                cap = min_band(cap, "low")
                reasons.append(f"{iid} is low reliability without a corroborating high/medium-high deteriorating indicator")
            else:
                cap = min_band(cap, "moderate")
                reasons.append(f"{iid} is low reliability (corroborated)")
        elif rel in ("low_medium", "medium"):
            cap = min_band(cap, "moderate")
            reasons.append(f"{iid} has {rel} reliability")

        # 3c. Reporting status & staleness caps
        if rep in ("reporting_change", "unclear"):
            cap = min_band(cap, "low")
            reasons.append(f"{iid} flagged reporting_status={rep}")
        elif rep == "mixed":
            cap = min_band(cap, "moderate")
            reasons.append(f"{iid} flagged reporting_status=mixed")

        if is_stale:
            cap = min_band(cap, "moderate")
            age = ind.get("data_age_days")
            reasons.append(f"{iid} is stale ({age}d old)" if age is not None else f"{iid} is stale")

    if dep_inds and (stale_count / len(dep_inds)) > 0.5:
        cap = min_band(cap, "low")
        reasons.append(f"Over 50% of dependent indicators are stale ({stale_count}/{len(dep_inds)})")

    if "improving" in directions and "deteriorating" in directions:
        cap = min_band(cap, "moderate")
        reasons.append("Dependent indicators show conflicting directions (improving and deteriorating)")

    if generation_mode == "deterministic_fallback" and ("improving" in directions and "deteriorating" in directions or len(dep_inds) < 2):
        cap = min_band(cap, "low")
        reasons.append("Deterministic fallback with sparse or conflicting signals")

    # Deduplicate reasons preserving order
    dedup_reasons = list(dict.fromkeys(reasons))
    return cap, dedup_reasons, mc_summary


def apply_confidence_caps(forecast: Dict[str, Any], snapshot: Dict[str, Any]) -> int:
    """Apply deterministic confidence caps in-place to all scenarios and causal chains. Returns cap count."""
    gen_mode = str(forecast.get("generation_mode", "llm"))
    caps_applied = 0

    for sc in forecast.get("scenarios", []):
        conf = sc.get("confidence") or {}
        proposed = normalize_band(conf.get("llm_proposed_band") or conf.get("final_band") or "moderate")
        cap_band, reasons, mc_summary = compute_scenario_confidence_cap(sc, snapshot, generation_mode=gen_mode)
        final = min_band(proposed, cap_band)
        was_capped = BAND_ORDER[final] < BAND_ORDER[proposed]
        if was_capped:
            caps_applied += 1
        sc_conf: Dict[str, Any] = {
            "llm_proposed_band": proposed,
            "final_band": final,
            "capped": was_capped,
            "cap_reasons": reasons if (was_capped or final != "high") else [],
        }
        if mc_summary is not None:
            sc_conf["measurement_confidence_summary"] = mc_summary
        sc["confidence"] = sc_conf

    # Also cap causal chains based on their linked indicators
    for chain in forecast.get("causal_chains", []):
        ind_ids = set()
        for link in chain.get("links", []):
            if link.get("from_indicator_id"):
                ind_ids.add(link["from_indicator_id"])
            if link.get("to_indicator_id"):
                ind_ids.add(link["to_indicator_id"])
        pseudo_sc = {"depends_on_indicators": sorted(ind_ids), "depends_on_patterns": []}
        cap_band, _, _ = compute_scenario_confidence_cap(pseudo_sc, snapshot, generation_mode=gen_mode)
        proposed = normalize_band(chain.get("confidence_band", "moderate"))
        chain["confidence_band"] = min_band(proposed, cap_band)

    return caps_applied
