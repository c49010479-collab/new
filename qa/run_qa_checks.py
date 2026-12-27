#!/usr/bin/env python3
"""
QA & Calibration Audit Script for the forecast-llm repository.
Implements Sections 1 & 2 of qa-plan-v1.md against live artifacts.
"""
import json
import os
import re
import sqlite3
import sys
from datetime import datetime, date
from pathlib import Path

ROOT = str(Path(__file__).resolve().parent.parent)
DB_PATH = os.path.join(ROOT, "data/forecast.db")
SCORED_PATH = os.path.join(ROOT, "data/scored_snapshot_v1.json")
FORECAST_PATH = os.path.join(ROOT, "data/forecast_v1.json")
LATEST_JSON_PATH = os.path.join(ROOT, "dashboard/data/latest.json")
LATEST_JS_PATH = os.path.join(ROOT, "dashboard/data/latest.js")

blockers = []
warnings = []
passes = []

def check(cond, label, severity="B", detail=""):
    msg = f"[{severity}] {label}" + (f" — {detail}" if detail else "")
    if cond:
        passes.append(msg)
    else:
        if severity == "B":
            blockers.append(msg)
        else:
            warnings.append(msg)

# Load artifacts
with open(SCORED_PATH) as f:
    scored = json.load(f)
with open(FORECAST_PATH) as f:
    forecast = json.load(f)
with open(LATEST_JSON_PATH) as f:
    latest = json.load(f)
with open(LATEST_JS_PATH) as f:
    latest_js_raw = f.read()

# ---------------------------------------------------------
# SECTION 2.1: DB & Bundle Reconciliation
# ---------------------------------------------------------
conn = sqlite3.connect(DB_PATH)
conn.row_factory = sqlite3.Row
cur = conn.cursor()

tables = {r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()}
print("=== DB TABLES ===", sorted(tables))

ind_count_db = cur.execute("SELECT COUNT(*) FROM indicators").fetchone()[0]
prio_count_db = cur.execute("SELECT COUNT(*) FROM indicators WHERE is_priority_15 = 1").fetchone()[0]
series_count_db = cur.execute("SELECT COUNT(*) FROM sub_series").fetchone()[0] if "sub_series" in tables else cur.execute("SELECT COUNT(*) FROM series").fetchone()[0]
obs_count_db = cur.execute("SELECT COUNT(*) FROM observations").fetchone()[0]
evt_count_db = cur.execute("SELECT COUNT(*) FROM events").fetchone()[0] if "events" in tables else 0
rubric_count_db = cur.execute("SELECT COUNT(*) FROM rubric_versions").fetchone()[0] if "rubric_versions" in tables else 0

print(f"DB counts: indicators={ind_count_db} (priority_15={prio_count_db}), series={series_count_db}, obs={obs_count_db}, events={evt_count_db}, rubrics={rubric_count_db}")
check(prio_count_db == 15, "DB has 15 priority indicators", "B", f"found {prio_count_db}")
check(ind_count_db >= 20, "DB has 15 priority + 5 supporting indicators", "B", f"found {ind_count_db}")
check(rubric_count_db >= 5, "DB has 5 seeded event rubrics in rubric_versions", "B", f"found {rubric_count_db}")

# Check bundle parity
check(latest.get("snapshot") == scored, "dashboard/data/latest.json snapshot matches scored_snapshot_v1.json", "B")
check(latest.get("forecast") == forecast, "dashboard/data/latest.json forecast matches forecast_v1.json", "B")

m_js = re.search(r"window\.__DASHBOARD_DATA__\s*=\s*(\{.*\})\s*;?\s*$", latest_js_raw, re.S)
check(m_js is not None, "dashboard/data/latest.js defines window.__DASHBOARD_DATA__", "B")
if m_js:
    js_obj = json.loads(m_js.group(1))
    check(js_obj == latest, "dashboard/data/latest.js payload matches latest.json", "B")

# ---------------------------------------------------------
# SECTION 1.1: Calibration & Score Distribution
# ---------------------------------------------------------
indicators = scored.get("indicators", [])
ind_by_id = {i["indicator_id"]: i for i in indicators}
print("\n=== INDICATOR SCORE DISTRIBUTION ===")
print(f"{'ID':8s} {'#':>3s} {'T':>2s} {'Status':20s} {'Dir':14s} {'Sev':>6s} {'Sys':>6s} {'Urg':>6s} {'LvlStr':>6s} {'Mode':18s} {'Rel':11s} {'Stale':5s} {'RepStatus':20s} {'Cap':8s}")

VALID_REL = {"high", "medium_high", "medium", "low_medium", "low"}
VALID_REP = {"actual_deterioration", "reporting_change", "mixed", "unclear", "not_applicable"}
VALID_DATA_STATUS = {"ok", "awaiting_llm_rubric", "source_unavailable"}
VALID_PAT_STATUS = {"triggered", "watch", "watch_unconfirmed", "watch_incomplete", "inactive"}

enum_issues = []
bounds_issues = []
awaiting_issues = []
scored_sevs = []
scored_syss = []
scored_urgs = []

for ind in indicators:
    iid = ind["indicator_id"]
    wnum = str(ind.get("watchlist_number") or "-")
    tier = str(ind.get("tier"))
    ds = ind.get("data_status")
    direction = ind.get("direction")
    rel = ind.get("reliability")
    stale = ind.get("is_stale")
    rep = ind.get("reporting_status")
    cap = ind.get("confidence_cap")

    if rel not in VALID_REL:
        enum_issues.append(f"{iid}: reliability={rel}")
    if rep not in VALID_REP:
        enum_issues.append(f"{iid}: reporting_status={rep}")
    if ds not in VALID_DATA_STATUS:
        enum_issues.append(f"{iid}: data_status={ds}")

    sc = ind.get("scores")
    if ds == "awaiting_llm_rubric":
        if sc is not None:
            awaiting_issues.append(f"{iid}: scores should be null when awaiting_llm_rubric, got {sc}")
        if ind.get("raw_candidate_count") is None:
            awaiting_issues.append(f"{iid}: missing raw_candidate_count")
        print(f"{iid:8s} {wnum:>3s} T{tier:1s} {ds:20s} {str(direction):14s} {'null':>6s} {'null':>6s} {'null':>6s} {'-':>6s} {'-':18s} {str(rel):11s} {str(stale):5s} {str(rep):20s} {str(cap):8s}")
    else:
        sev = sc["severity"]["value"]
        sysr = sc["systemic_risk"]["value"]
        urg = sc["urgency"]["value"]
        sev_in = sc["severity"].get("inputs", {})
        ls = sev_in.get("level_stress")
        mode = sev_in.get("normalization_mode", "?")
        if not (0 <= sev <= 100 and 0 <= sysr <= 100 and 0 <= urg <= 100):
            bounds_issues.append(f"{iid}: ({sev}, {sysr}, {urg})")
        if ind.get("is_priority_15"):
            scored_sevs.append((iid, sev))
            scored_syss.append((iid, sysr))
            scored_urgs.append((iid, urg))
        # Check required breakdown inputs
        for req_k in ("level_stress", "normalization_mode"):
            if req_k not in sev_in:
                enum_issues.append(f"{iid}: missing severity.inputs.{req_k}")
        if "own_stress" not in sc["systemic_risk"].get("inputs", {}):
            enum_issues.append(f"{iid}: missing systemic_risk.inputs.own_stress")
        print(f"{iid:8s} {wnum:>3s} T{tier:1s} {ds:20s} {str(direction):14s} {sev:6.1f} {sysr:6.1f} {urg:6.1f} {str(round(ls,2) if ls is not None else '-'):>6s} {str(mode):18s} {str(rel):11s} {str(stale):5s} {str(rep):20s} {str(cap):8s}")

check(len(enum_issues) == 0, "All indicator enums & score input keys match contract", "B", "; ".join(enum_issues))
check(len(bounds_issues) == 0, "All 0–100 scores within [0, 100]", "B", "; ".join(bounds_issues))
check(len(awaiting_issues) == 0, "awaiting_llm_rubric indicators have null scores & raw_candidate_count", "B", "; ".join(awaiting_issues))

# Check awaiting_llm_rubric indicator set (#2, #4, #7, #8)
awaiting_ids = sorted([i["indicator_id"] for i in indicators if i.get("data_status") == "awaiting_llm_rubric"])
print("\nAwaiting LLM rubric indicators:", awaiting_ids)
check(set(awaiting_ids) == {"IND-02", "IND-04", "IND-07", "IND-08"}, "Indicators #2, #4, #7, #8 marked awaiting_llm_rubric", "B", f"got {awaiting_ids}")

# Check blip guard (#10, #4, SUP-02)
print("\nBlip guard check:")
for iid, expected_dir in [("ind_10", "deteriorating"), ("ind_04", "deteriorating"), ("sup_02", "deteriorating")]:
    if iid in ind_by_id:
        actual = ind_by_id[iid].get("direction")
        print(f"  {iid}: direction={actual} (expected {expected_dir})")
        check(actual == expected_dir, f"Blip guard on {iid}", "B", f"got {actual}, expected {expected_dir}")
    else:
        # try uppercase
        alt = iid.upper().replace("_", "-")
        found = next((i for i in indicators if i["indicator_id"].lower().replace("-", "_") == iid), None)
        if found:
            actual = found.get("direction")
            print(f"  {found['indicator_id']}: direction={actual} (expected {expected_dir})")
            check(actual == expected_dir, f"Blip guard on {found['indicator_id']}", "B", f"got {actual}, expected {expected_dir}")

# Check summary_scores & domain_scores
print("\n=== SUMMARY & DOMAIN SCORES ===")
print("summary_scores:", json.dumps(scored.get("summary_scores"), indent=2))
print("domain_scores:", json.dumps(scored.get("domain_scores"), indent=2))
check("summary_scores" in scored and all(k in scored["summary_scores"] for k in ("severity", "systemic_risk", "urgency")), "Top-level summary_scores has 3 separate metrics", "B")
check("composite" not in json.dumps(scored.get("summary_scores", {})).lower(), "No composite score in summary_scores", "B")
check("domain_scores" in scored and len(scored["domain_scores"]) >= 4, "domain_scores present", "B")

# Check SUP-02 fixed_anchor
sup02 = next((i for i in indicators if i["indicator_id"].lower().replace("-", "_") == "sup_02"), None)
if sup02 and sup02.get("scores"):
    mode_sup02 = sup02["scores"]["severity"]["inputs"].get("normalization_mode")
    check(mode_sup02 == "fixed_anchor", "SUP-02 (BAMLH0A0HYM2) uses fixed_anchor", "B", f"got {mode_sup02}")

# ---------------------------------------------------------
# SECTION 1.2 & 1.3: Warning Patterns (Anti-Double-Count & Gating)
# ---------------------------------------------------------
print("\n=== 10 WARNING PATTERNS ===")
patterns = scored.get("patterns", [])
check(len(patterns) == 10, "All 10 warning patterns present", "B", f"found {len(patterns)}")

dup_series_issues = []
gating_issues = []
pat_enum_issues = []
for p in patterns:
    pid = p["pattern_id"]
    st = p["status"]
    comps = p.get("components", [])
    sids = [c.get("series_id") for c in comps]
    det_comps = [c for c in comps if c.get("deteriorating")]
    missing_comps = [c for c in comps if c.get("missing") or c.get("current_value") is None or c.get("data_status") == "awaiting_llm_rubric"]
    unconf_det = [c for c in det_comps if c.get("is_stale") or c.get("reporting_status") == "reporting_change"]

    if st not in VALID_PAT_STATUS:
        pat_enum_issues.append(f"{pid}: status={st}")
    non_null_sids = [s for s in sids if s]
    if len(non_null_sids) != len(set(non_null_sids)):
        dup_series_issues.append(f"{pid}: duplicate series_ids {sids}")
    if st == "triggered" and len(unconf_det) > 0:
        gating_issues.append(f"{pid}: triggered despite stale/reporting_change component")
    if st == "triggered" and len(missing_comps) > 0:
        gating_issues.append(f"{pid}: triggered despite missing/unscored component")

    print(f"  {pid} ({p['name'][:38]:38s}): status={st:17s} cap={str(p.get('confidence_cap')):8s} series={sids} det={len(det_comps)}/{len(comps)} unconf={len(unconf_det)} missing={len(missing_comps)}")

check(len(pat_enum_issues) == 0, "All pattern statuses in valid 5-value enum", "B", "; ".join(pat_enum_issues))
check(len(dup_series_issues) == 0, "Zero duplicate series_ids within any pattern (incl. Patterns 2 & 9)", "B", "; ".join(dup_series_issues))
check(len(gating_issues) == 0, "Pattern gating prevents triggered on stale/reporting_change/missing components", "B", "; ".join(gating_issues))

# Pattern 10 cascading rule
p10 = next((p for p in patterns if p.get("pattern_number") == 10 or p["pattern_id"] == "pat_10"), None)
trig_1_9 = sum(1 for p in patterns if p.get("pattern_number", 0) != 10 and p["status"] == "triggered")
if p10:
    if trig_1_9 < 2:
        check(not p10.get("is_cascading", False), "Pattern 10 is_cascading=false when <2 of Patterns 1-9 triggered", "B")

# ---------------------------------------------------------
# SECTION 2.2: Layer 3 Grounding, Predicates & Confidence Caps
# ---------------------------------------------------------
print("\n=== LAYER 3 FORECAST & GROUNDING ===")
check(forecast.get("generation_mode") == "deterministic_fallback", "Forecast generation_mode is deterministic_fallback", "B", f"got {forecast.get('generation_mode')}")
check(forecast.get("provider_meta", {}).get("provider") == "none", "provider_meta.provider is none", "B")
check(bool(forecast.get("disclaimer")), "Forecast includes non-empty disclaimer", "B")
vr = forecast.get("validation_report", {})
print("validation_report:", json.dumps(vr))
check(vr.get("passed") is True and len(vr.get("rejected_claims", [])) == 0, "Layer 3 validation_report passed with 0 rejected claims", "B")

# Independent citation verification
cits = {c["citation_id"]: c for c in forecast.get("evidence_citations", [])}
excerpts = {e["excerpt_id"]: e for e in scored.get("verified_excerpts", [])}
series_lookup = {}
for ind in indicators:
    for s in ind.get("sub_series", []):
        series_lookup[(ind["indicator_id"], s["series_id"])] = s

cit_errors = []
for cid, c in cits.items():
    rt = c.get("ref_type")
    if rt == "series_value":
        key = (c.get("indicator_id"), c.get("series_id"))
        if key not in series_lookup:
            cit_errors.append(f"{cid}: unknown series {key}")
        else:
            s = series_lookup[key]
            actual_val = s.get(c.get("field"))
            if actual_val is None or abs(float(actual_val) - float(c["value"])) > 0.05:
                cit_errors.append(f"{cid}: value mismatch {c['value']} vs {actual_val}")
    elif rt == "score":
        ind = ind_by_id.get(c.get("indicator_id"))
        if not ind or not ind.get("scores"):
            cit_errors.append(f"{cid}: unknown/null score for {c.get('indicator_id')}")
        else:
            actual_val = ind["scores"][c["score_name"]]["value"]
            if abs(float(actual_val) - float(c["value"])) > 0.1:
                cit_errors.append(f"{cid}: score mismatch {c['value']} vs {actual_val}")
    elif rt == "excerpt":
        ex = excerpts.get(c.get("excerpt_id"))
        if not ex or c.get("quote", "").lower() not in ex.get("excerpt_text", "").lower():
            cit_errors.append(f"{cid}: excerpt quote not found")
check(len(cit_errors) == 0, f"All {len(cits)} evidence_citations independently verified against snapshot", "B", "; ".join(cit_errors))

# Independent probability-language check
prob_re = re.compile(r"\b\d+(?:\.\d+)?%\s*(?:chance|probability|likelihood|odds)\b", re.I)
all_prose = [forecast.get("executive_summary", {}).get("text", "")]
for sc in forecast.get("scenarios", []):
    all_prose.append(sc.get("narrative", ""))
for ch in forecast.get("causal_chains", []):
    for lk in ch.get("links", []):
        all_prose.append(lk.get("mechanism", ""))
prob_hits = [p for p in all_prose if prob_re.search(p)]
check(len(prob_hits) == 0, "Zero invented probability percentages in forecast prose", "B", f"hits={prob_hits}")

# Independent confidence cap & predicate check
BAND_RANK = {"low": 0, "moderate": 1, "high": 2}
pat_by_id = {p["pattern_id"]: p for p in patterns}
cap_errors = []
pred_errors = []
gen_date = date.fromisoformat(forecast["generated_at"][:10])

for sc in forecast.get("scenarios", []):
    sid = sc["scenario_id"]
    conf = sc.get("confidence", {})
    fb = conf.get("final_band")
    # Recompute strictest cap per llm-contract-v1.md §5
    expected_max = "high"
    dep_inds = [ind_by_id[i] for i in sc.get("depends_on_indicators", []) if i in ind_by_id]
    dep_pats = [pat_by_id[p] for p in sc.get("depends_on_patterns", []) if p in pat_by_id]

    stale_cnt = sum(1 for i in dep_inds if i.get("is_stale"))
    if dep_inds and (stale_cnt / len(dep_inds)) > 0.5:
        expected_max = "low"
    for i in dep_inds:
        if i.get("reporting_status") in {"reporting_change", "unclear"} or i.get("confidence_cap") == "low":
            expected_max = "low"
        elif i.get("reliability") in {"low", "low_medium", "medium"} or i.get("reporting_status") == "mixed" or i.get("is_stale") or i.get("confidence_cap") == "moderate":
            if BAND_RANK[expected_max] > BAND_RANK["moderate"]:
                expected_max = "moderate"
    for p in dep_pats:
        if p.get("status") in {"watch_unconfirmed", "watch_incomplete"} or p.get("confidence_cap") == "low":
            expected_max = "low"
        elif p.get("confidence_cap") == "moderate" and BAND_RANK[expected_max] > BAND_RANK["moderate"]:
            expected_max = "moderate"

    if BAND_RANK.get(fb, 99) > BAND_RANK[expected_max]:
        cap_errors.append(f"{sid}: final_band={fb} exceeds expected_max={expected_max}")
    if conf.get("capped") and not conf.get("cap_reasons"):
        cap_errors.append(f"{sid}: capped=true but cap_reasons empty")

    max_days = 95 if "short" in sc.get("horizon", "") else 370
    for sig in sc.get("confirming_signals", []) + sc.get("falsifying_signals", []):
        pt = sig.get("predicate_type")
        if pt not in {"quant_threshold", "pattern_transition", "event_condition"}:
            pred_errors.append(f"{sid}/{sig.get('signal_id')}: invalid predicate_type {pt}")
        if sig.get("due_by_date"):
            d_due = date.fromisoformat(sig["due_by_date"])
            delta_d = (d_due - gen_date).days
            if delta_d < 0 or delta_d > max_days:
                pred_errors.append(f"{sid}/{sig.get('signal_id')}: due_by_date {sig['due_by_date']} ({delta_d}d) outside {max_days}d horizon")
    print(f"  Scenario {sid} ({sc['horizon']}): likelihood={sc['likelihood_band']}, conf={conf['llm_proposed_band']}->{fb} (capped={conf['capped']}, reasons={conf.get('cap_reasons')}), confirming={len(sc.get('confirming_signals',[]))}, falsifying={len(sc.get('falsifying_signals',[]))}")

check(len(cap_errors) == 0, "All scenario confidence caps enforced deterministically", "B", "; ".join(cap_errors))
check(len(pred_errors) == 0, "All confirming/falsifying signal predicates valid & within horizon", "B", "; ".join(pred_errors))

# Summary
print("\n=== QA SCRIPT SUMMARY ===")
print(f"PASSED:   {len(passes)}")
print(f"WARNINGS: {len(warnings)}")
print(f"BLOCKERS: {len(blockers)}")
for w in warnings:
    print("  WARN:", w)
for b in blockers:
    print("  BLOCKER:", b)
sys.exit(1 if blockers else 0)
