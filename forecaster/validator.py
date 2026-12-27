"""Split Pass A / Pass B Grounding Validator (llm-contract-v1.md §4)."""

from __future__ import annotations

import math
import re
from datetime import date, timedelta
from typing import Any, Dict, List, Set, Tuple

VALID_OPERATORS = {">", ">=", "<", "<=", "delta_pct_gt", "delta_pct_lt"}
VALID_PATTERN_STATUSES = {"triggered", "watch", "watch_unconfirmed", "watch_incomplete", "inactive"}
VALID_LIKELIHOODS = {"low", "moderate", "high"}
VALID_CONFIDENCES = {"low", "moderate", "high"}
VALID_HORIZONS = {"short_term_1_3m", "medium_term_3_12m"}

# Reject fabricated probability percentages like "65% chance", "70% probability", "30% likelihood"
FABRICATED_PROB_RE = re.compile(
    r"\b\d+(?:\.\d+)?\s*%\s*(?:chance|probability|likelihood|odds|risk of collapse)\b",
    re.IGNORECASE,
)

# Extract numeric tokens from prose (excluding IDs like IND-09, pat_03, 1-3 months, 3-12 months, and 4-digit years)
PROSE_NUMBER_RE = re.compile(r"(?<![A-Za-z0-9_\-#])[-+]?\d+(?:,\d{3})*(?:\.\d+)?(?![A-Za-z0-9_\-])")
IGNORE_PATTERNS = [
    re.compile(r"\b1\s*[–-]\s*3\s*months?\b", re.IGNORECASE),
    re.compile(r"\b3\s*[–-]\s*12\s*months?\b", re.IGNORECASE),
    re.compile(r"\b0\s*[–-]\s*100\b"),
    re.compile(r"\b\d+\s*[- ]?year\b", re.IGNORECASE),
    re.compile(r"\b\d{4}-\d{2}-\d{2}\b"),  # ISO dates
    re.compile(r"\b(?:19|20)\d{2}\b"),  # calendar years
    re.compile(r"\bTier\s+[1-6]\b", re.IGNORECASE),
    re.compile(r"\bPattern\s+\d+\b", re.IGNORECASE),
    re.compile(r"\b(?:IND|SUP|PAT|cit|sig|sc|ch)[-_]\w+\b", re.IGNORECASE),
    re.compile(r"#\d+\b"),
]


def _index_snapshot(snapshot: Dict[str, Any]) -> Tuple[Dict[str, Any], Dict[str, Any], Dict[str, Any], Dict[str, Any]]:
    ind_map: Dict[str, Any] = {}
    series_map: Dict[str, Any] = {}
    for ind in snapshot.get("indicators", []):
        iid = ind.get("indicator_id")
        if iid:
            ind_map[iid] = ind
        for ss in ind.get("sub_series") or ind.get("series") or []:
            sid = ss.get("series_id")
            if sid:
                series_map[sid] = (iid, ss)
    pat_map = {p["pattern_id"]: p for p in snapshot.get("patterns", []) if p.get("pattern_id")}
    exc_map = {
        e.get("excerpt_id") or e.get("event_id"): e
        for e in (snapshot.get("verified_excerpts") or snapshot.get("recent_events") or [])
        if (e.get("excerpt_id") or e.get("event_id"))
    }
    return ind_map, series_map, pat_map, exc_map


def _extract_prose_numbers(text: str) -> List[float]:
    scrubbed = text
    for pat in IGNORE_PATTERNS:
        scrubbed = pat.sub(" ", scrubbed)
    nums: List[float] = []
    for m in PROSE_NUMBER_RE.finditer(scrubbed):
        raw = m.group(0).replace(",", "")
        try:
            nums.append(float(raw))
        except ValueError:
            continue
    return nums


def _num_matches_any(num: float, allowed: Set[float], tol: float = 0.11) -> bool:
    for a in allowed:
        if math.isclose(num, a, abs_tol=tol, rel_tol=0.005):
            return True
    return False


def _validate_citation(
    cit: Dict[str, Any],
    ind_map: Dict[str, Any],
    series_map: Dict[str, Any],
    pat_map: Dict[str, Any],
    exc_map: Dict[str, Any],
) -> Tuple[List[str], Set[float]]:
    errors: List[str] = []
    allowed_nums: Set[float] = set()
    cid = cit.get("citation_id", "<missing_id>")
    rtype = cit.get("ref_type")

    if rtype == "series_value":
        sid = cit.get("series_id")
        field = cit.get("field")
        val = cit.get("value")
        if sid not in series_map:
            errors.append(f"Citation {cid}: unknown series_id={sid!r}")
            return errors, allowed_nums
        iid, ss = series_map[sid]
        if cit.get("indicator_id") and cit["indicator_id"] != iid:
            errors.append(f"Citation {cid}: series_id={sid!r} belongs to {iid!r}, not {cit['indicator_id']!r}")
        # Support canonical & alias field names
        alias_map = {
            "delta_1y_abs": "change_1y_abs",
            "delta_1y_pct": "change_1y_pct",
            "delta_5y_pct": "change_5y_pct",
            "historical_avg": "hist_avg",
            "level_percentile": "hist_percentile",
            "previous_value": "prev_value",
        }
        snap_val = ss.get(field)
        if snap_val is None and field in alias_map:
            snap_val = ss.get(alias_map[field])
        if snap_val is None:
            errors.append(f"Citation {cid}: field={field!r} missing on series_id={sid!r}")
        elif val is None or not math.isclose(float(val), float(snap_val), abs_tol=0.06, rel_tol=0.005):
            errors.append(
                f"Citation {cid}: value={val!r} does not match snapshot {sid}.{field}={snap_val!r}"
            )
        else:
            allowed_nums.add(float(val))
            allowed_nums.add(round(float(val), 1))
            allowed_nums.add(round(float(val), 2))
            allowed_nums.add(abs(float(val)))

    elif rtype == "score":
        iid = cit.get("indicator_id")
        sname = cit.get("score_name")
        val = cit.get("value")
        if iid not in ind_map:
            errors.append(f"Citation {cid}: unknown indicator_id={iid!r}")
            return errors, allowed_nums
        scores = ind_map[iid].get("scores") or {}
        score_obj = scores.get(sname)
        snap_val = score_obj.get("value") if isinstance(score_obj, dict) else score_obj
        if snap_val is None:
            errors.append(f"Citation {cid}: score {sname!r} missing on {iid!r}")
        elif val is None or not math.isclose(float(val), float(snap_val), abs_tol=0.15):
            errors.append(f"Citation {cid}: score {iid}.{sname}={val!r} != snapshot {snap_val!r}")
        else:
            allowed_nums.add(float(val))
            allowed_nums.add(round(float(val), 1))
            allowed_nums.add(round(float(val)))

    elif rtype == "pattern":
        pid = cit.get("pattern_id")
        status = str(cit.get("status", "")).lower()
        if pid not in pat_map:
            errors.append(f"Citation {cid}: unknown pattern_id={pid!r}")
        else:
            snap_status = str(pat_map[pid].get("status", "")).lower()
            if status and status != snap_status:
                errors.append(f"Citation {cid}: pattern {pid} status={status!r} != snapshot {snap_status!r}")

    elif rtype == "excerpt":
        eid = cit.get("excerpt_id")
        if eid not in exc_map:
            errors.append(f"Citation {cid}: unknown excerpt_id={eid!r}")
            return errors, allowed_nums
        exc = exc_map[eid]
        snap_url = exc.get("url", "")
        if cit.get("url") and snap_url and cit["url"] != snap_url:
            errors.append(f"Citation {cid}: URL mismatch for excerpt {eid!r}")
        quote = (cit.get("quote") or "").strip()
        haystack = ((exc.get("excerpt_text") or exc.get("summary") or "") + " " + (exc.get("title") or "")).lower()
        if quote and quote.lower() not in haystack:
            errors.append(f"Citation {cid}: quote is not a verbatim substring of excerpt {eid!r}")
    elif rtype == "snapshot_count":
        # Allows citing verified summary counts (e.g. number of deteriorating indicators / triggered patterns)
        val = cit.get("value")
        if val is not None:
            allowed_nums.add(float(val))
    else:
        errors.append(f"Citation {cid}: invalid ref_type={rtype!r}")

    return errors, allowed_nums


def _validate_predicate(
    sig: Dict[str, Any],
    horizon: str,
    base_date: date,
    ind_map: Dict[str, Any],
    series_map: Dict[str, Any],
    pat_map: Dict[str, Any],
) -> List[str]:
    errors: List[str] = []
    sid_label = sig.get("signal_id", "<missing_signal_id>")
    ptype = sig.get("predicate_type")
    kind = str(sig.get("kind", "")).lower()

    if kind not in ("confirming", "falsifying"):
        errors.append(f"Signal {sid_label}: kind must be 'confirming' or 'falsifying', got {kind!r}")

    max_days = 95 if horizon == "short_term_1_3m" else 375
    due_str = sig.get("due_by_date")
    if due_str:
        try:
            due_dt = date.fromisoformat(str(due_str)[:10])
            delta_days = (due_dt - base_date).days
            if delta_days < 0 or delta_days > max_days:
                errors.append(
                    f"Signal {sid_label}: due_by_date={due_str} outside horizon {horizon} (0..{max_days}d)"
                )
        except ValueError:
            errors.append(f"Signal {sid_label}: invalid ISO due_by_date={due_str!r}")
    else:
        errors.append(f"Signal {sid_label}: missing due_by_date")

    if ptype == "quant_threshold":
        series_id = sig.get("series_id")
        op = sig.get("operator")
        target = sig.get("target_value")
        if series_id not in series_map:
            errors.append(f"Signal {sid_label}: unknown series_id={series_id!r}")
            return errors
        if op not in VALID_OPERATORS:
            errors.append(f"Signal {sid_label}: invalid operator={op!r}")
            return errors
        if target is None or not isinstance(target, (int, float)):
            errors.append(f"Signal {sid_label}: numeric target_value required")
            return errors

        iid, ss = series_map[series_id]
        if sig.get("indicator_id") and sig["indicator_id"] != iid:
            errors.append(f"Signal {sid_label}: series_id={series_id!r} does not belong to {sig['indicator_id']!r}")

        consec = sig.get("consecutive_periods", 1)
        if not isinstance(consec, int) or consec < 1 or consec > 6:
            errors.append(f"Signal {sid_label}: consecutive_periods must be int 1..6, got {consec!r}")

        # Plausibility & directional consistency check
        worse = str(ss.get("worse_direction") or ss.get("bad_direction") or "").lower()
        worse_up = worse in ("higher", "up")
        worse_down = worse in ("lower", "down")

        if op in (">", ">=", "<", "<="):
            is_up_op = op in (">", ">=")
            if kind == "confirming":
                if worse_up and not is_up_op:
                    errors.append(f"Signal {sid_label}: confirming signal uses {op} but {series_id} worsens upward")
                elif worse_down and is_up_op:
                    errors.append(f"Signal {sid_label}: confirming signal uses {op} but {series_id} worsens downward")
            elif kind == "falsifying":
                if worse_up and is_up_op:
                    errors.append(f"Signal {sid_label}: falsifying signal uses {op} but {series_id} improves downward")
                elif worse_down and not is_up_op:
                    errors.append(f"Signal {sid_label}: falsifying signal uses {op} but {series_id} improves upward")

            # Scale hallucination guard against current_value & historical range
            cur = ss.get("current_value")
            hist_vals = [float(cur)] if cur is not None else []
            for pt in ss.get("history_points") or []:
                v = pt.get("value") if isinstance(pt, dict) else (pt[1] if isinstance(pt, (list, tuple)) and len(pt) >= 2 else None)
                if v is not None:
                    hist_vals.append(float(v))
            if hist_vals:
                lo, hi = min(hist_vals), max(hist_vals)
                span = max(abs(hi - lo), abs(cur or 0.0) * 0.5, 1.0)
                allowed_lo = lo - 3.0 * span
                allowed_hi = hi + 3.0 * span
                if not (allowed_lo <= float(target) <= allowed_hi):
                    errors.append(
                        f"Signal {sid_label}: target_value={target} implausible vs {series_id} range [{lo:.3g}, {hi:.3g}]"
                    )

    elif ptype == "pattern_transition":
        pid = sig.get("pattern_id")
        t_status = str(sig.get("target_pattern_status", "")).lower()
        if pid not in pat_map:
            errors.append(f"Signal {sid_label}: unknown pattern_id={pid!r}")
        if t_status not in VALID_PATTERN_STATUSES:
            errors.append(f"Signal {sid_label}: invalid target_pattern_status={t_status!r}")

    elif ptype == "event_condition":
        iid = sig.get("indicator_id")
        if iid not in ind_map:
            errors.append(f"Signal {sid_label}: unknown indicator_id={iid!r}")
        if not sig.get("label"):
            errors.append(f"Signal {sid_label}: event_condition requires non-empty label")
    else:
        errors.append(f"Signal {sid_label}: invalid predicate_type={ptype!r}")

    return errors


def validate_forecast(forecast: Dict[str, Any], snapshot: Dict[str, Any]) -> Dict[str, Any]:
    """Run Pass A (evidence citations + numeric grounding) and Pass B (threshold predicates)."""
    ind_map, series_map, pat_map, exc_map = _index_snapshot(snapshot)
    rejected: List[str] = []
    checked_numbers = 0

    gen_str = str(forecast.get("generated_at") or snapshot.get("generated_at") or "")[:10]
    try:
        base_date = date.fromisoformat(gen_str)
    except ValueError:
        base_date = date.today()

    # Basic required top-level structure
    if not forecast.get("disclaimer"):
        rejected.append("Missing required analytical disclaimer.")

    # Validate all evidence citations and index allowed numbers per citation_id
    cit_nums: Dict[str, Set[float]] = {}
    all_cit_ids: Set[str] = set()
    for cit in forecast.get("evidence_citations", []):
        cid = cit.get("citation_id")
        if cid:
            all_cit_ids.add(cid)
        errs, nums = _validate_citation(cit, ind_map, series_map, pat_map, exc_map)
        rejected.extend(errs)
        if cid:
            cit_nums[cid] = nums

    def check_prose_block(label: str, text: str, ref_ids: List[str]) -> None:
        nonlocal checked_numbers
        if FABRICATED_PROB_RE.search(text or ""):
            rejected.append(f"{label}: contains fabricated probability percentage")
        allowed: Set[float] = set()
        for rid in ref_ids:
            if rid not in all_cit_ids:
                rejected.append(f"{label}: references unknown citation_id={rid!r}")
            else:
                allowed |= cit_nums.get(rid, set())
        for num in _extract_prose_numbers(text or ""):
            checked_numbers += 1
            if not _num_matches_any(num, allowed):
                rejected.append(
                    f"{label}: ungrounded number {num:g} not backed by referenced evidence_citations {ref_ids}"
                )

    # Check executive summary
    exec_sum = forecast.get("executive_summary") or {}
    check_prose_block(
        "executive_summary",
        exec_sum.get("text", ""),
        exec_sum.get("evidence_citation_ids", []),
    )

    # Check scenarios (Pass A prose + Pass B predicates)
    for sc in forecast.get("scenarios", []):
        sc_id = sc.get("scenario_id", "<missing_scenario_id>")
        horizon = sc.get("horizon", "")
        if horizon not in VALID_HORIZONS:
            rejected.append(f"Scenario {sc_id}: invalid horizon={horizon!r}")
        if str(sc.get("likelihood_band", "")).lower() not in VALID_LIKELIHOODS:
            rejected.append(f"Scenario {sc_id}: invalid likelihood_band={sc.get('likelihood_band')!r}")
        conf = sc.get("confidence") or {}
        if str(conf.get("final_band", "")).lower() not in VALID_CONFIDENCES:
            rejected.append(f"Scenario {sc_id}: invalid confidence.final_band={conf.get('final_band')!r}")

        check_prose_block(
            f"scenario:{sc_id}",
            sc.get("narrative", ""),
            sc.get("evidence_citation_ids", []),
        )

        for sig in list(sc.get("confirming_signals", [])) + list(sc.get("falsifying_signals", [])):
            rejected.extend(_validate_predicate(sig, horizon, base_date, ind_map, series_map, pat_map))

    # Check causal chains
    for ch in forecast.get("causal_chains", []):
        ch_id = ch.get("chain_id", "<missing_chain_id>")
        for idx, link in enumerate(ch.get("links", [])):
            for key in ("from_indicator_id", "to_indicator_id"):
                if link.get(key) not in ind_map:
                    rejected.append(f"CausalChain {ch_id}[{idx}]: unknown {key}={link.get(key)!r}")
            check_prose_block(
                f"causal_chain:{ch_id}[{idx}]",
                link.get("mechanism", ""),
                link.get("evidence_citation_ids", []),
            )

    return {
        "passed": len(rejected) == 0,
        "checked_numbers_count": checked_numbers,
        "rejected_claims": rejected,
        "confidence_caps_applied": sum(
            1 for sc in forecast.get("scenarios", []) if (sc.get("confidence") or {}).get("capped")
        ),
    }
