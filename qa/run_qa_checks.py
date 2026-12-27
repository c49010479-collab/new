#!/usr/bin/env python3
"""
QA & Calibration Audit Script for the forecast-llm repository.
Implements Sections 1 & 2 of qa-plan-v1.md against live artifacts,
plus v2 Section 3 historical stress-test benchmarks and Section 4
live-LLM / rubric pre-publish gates.
"""
import argparse
import copy
import json
import os
import re
import sqlite3
import sys
import tempfile
from datetime import datetime, date
from pathlib import Path

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(ROOT, "data/forecast.db")
SCORED_PATH = os.path.join(ROOT, "data/scored_snapshot_v1.json")
FORECAST_PATH = os.path.join(ROOT, "data/forecast_v1.json")
LATEST_JSON_PATH = os.path.join(ROOT, "dashboard/data/latest.json")
LATEST_JS_PATH = os.path.join(ROOT, "dashboard/data/latest.js")

if ROOT not in sys.path:
    sys.path.insert(0, ROOT)
_SCORING_DIR = os.path.join(ROOT, "scoring")
if _SCORING_DIR not in sys.path:
    sys.path.insert(0, _SCORING_DIR)

blockers = []
warnings = []
passes = []

_HTTP_URL_RE = re.compile(r"^https?://", re.I)
_SECRET_MARKERS = ("sk-", "xai-", "ghp_", "AIza")
_RUBRIC_INDICATORS = ("IND-02", "IND-04", "IND-07", "IND-08")
_RUBRIC_RELIABILITY = {
    "IND-02": {"low"},
    "IND-04": {"low"},
    "IND-07": {"low", "low_medium"},
    "IND-08": {"low"},
}
_STRESS_CHECKPOINTS = (
    "2008-12-31",
    "2018-12-31",
    "2019-12-31",
    "2020-04-30",
    "2022-09-30",
    "2023-03-31",
)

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

# ---------------------------------------------------------
# Helpers for v2 stress-test & publish-gate lanes
# ---------------------------------------------------------
def _headline_value(snap, metric):
    block = (snap.get("summary_scores") or {}).get(metric)
    if isinstance(block, dict):
        return block.get("value")
    return block


def _indicator(snap, indicator_id):
    return next((i for i in snap.get("indicators", []) if i.get("indicator_id") == indicator_id), None)


def _pattern(snap, pattern_id=None, pattern_number=None):
    for p in snap.get("patterns", []) or []:
        if pattern_id and p.get("pattern_id") == pattern_id:
            return p
        if pattern_number is not None and p.get("pattern_number") == pattern_number:
            return p
    return None


def _scored_priority_count(snap):
    return sum(
        1
        for i in snap.get("indicators", [])
        if i.get("is_priority_15") and i.get("data_status") == "ok" and i.get("scores") is not None
    )


def _triggered_patterns(snap):
    return [p for p in (snap.get("patterns") or []) if p.get("status") == "triggered"]


def _elevated_patterns(snap):
    return [p for p in (snap.get("patterns") or []) if p.get("status") in ("watch", "triggered")]


def _is_http_url(url):
    return isinstance(url, str) and bool(_HTTP_URL_RE.match(url.strip()))


def _run_asof_checkpoint(as_of_date: str):
    """Copy forecast.db read-only, strip post-as_of rows, and score with no lookahead."""
    import engine  # scoring/engine.py production math

    tmp_dir = tempfile.TemporaryDirectory()
    tmp_db = os.path.join(tmp_dir.name, "asof.db")
    src = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    tgt = sqlite3.connect(tmp_db)
    src.backup(tgt)
    src.close()

    tgt.execute("DELETE FROM observations WHERE obs_date > ?", (as_of_date,))
    tgt.execute("DELETE FROM events WHERE published_date > ?", (as_of_date,))
    tgt.commit()

    leaked_obs = tgt.execute(
        "SELECT COUNT(*) FROM observations WHERE obs_date > ?", (as_of_date,)
    ).fetchone()[0]
    leaked_events = tgt.execute(
        "SELECT COUNT(*) FROM events WHERE published_date > ?", (as_of_date,)
    ).fetchone()[0]
    leaked_latest = tgt.execute(
        """
        SELECT COUNT(*) FROM (
            SELECT series_id, MAX(obs_date) AS latest_date
            FROM observations
            GROUP BY series_id
        ) WHERE latest_date > ?
        """,
        (as_of_date,),
    ).fetchone()[0]
    tgt.close()

    snapshot = engine.run_scoring(
        db_path=Path(tmp_db),
        config_path=Path(ROOT) / "scoring" / "config_v1.json",
        as_of=date.fromisoformat(as_of_date),
        out_path=None,
    )

    leaked_snapshot = []
    for ind in snapshot.get("indicators", []) or []:
        od = ind.get("observation_date")
        if od and str(od)[:10] > as_of_date:
            leaked_snapshot.append(f"{ind.get('indicator_id')} observation_date={od}")
        for series in ind.get("sub_series", []) or []:
            sod = series.get("observation_date")
            if sod and str(sod)[:10] > as_of_date:
                leaked_snapshot.append(f"{series.get('series_id')} observation_date={sod}")

    tmp_dir.cleanup()
    return {
        "as_of_date": as_of_date,
        "snapshot": snapshot,
        "leaked_obs": leaked_obs,
        "leaked_events": leaked_events,
        "leaked_latest": leaked_latest,
        "leaked_snapshot": leaked_snapshot,
        "no_lookahead": leaked_obs == 0 and leaked_events == 0 and leaked_latest == 0 and not leaked_snapshot,
    }


def _load_known_rubric_versions():
    conn_rv = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    rows = conn_rv.execute(
        "SELECT indicator_id, version, rubric_id FROM rubric_versions"
    ).fetchall()
    conn_rv.close()
    by_indicator = {}
    versions = set()
    for indicator_id, version, rubric_id in rows:
        versions.add(str(version))
        versions.add(str(rubric_id))
        by_indicator.setdefault(indicator_id, set()).update({str(version), str(rubric_id)})
    return {"by_indicator": by_indicator, "versions": versions}


def _normalize_known_rubric_versions(known_rubric_versions):
    if known_rubric_versions is None:
        return _load_known_rubric_versions()
    by_indicator = {}
    versions = set()
    if isinstance(known_rubric_versions, dict):
        if "by_indicator" in known_rubric_versions or "versions" in known_rubric_versions:
            raw_by = known_rubric_versions.get("by_indicator") or {}
            for iid, vals in raw_by.items():
                bucket = {str(v) for v in (vals if isinstance(vals, (list, set, tuple)) else [vals])}
                by_indicator[iid] = bucket
                versions.update(bucket)
            versions.update(str(v) for v in (known_rubric_versions.get("versions") or []))
            return {"by_indicator": by_indicator, "versions": versions}
        for key, val in known_rubric_versions.items():
            if isinstance(val, (list, set, tuple)):
                bucket = {str(v) for v in val}
                by_indicator[str(key)] = bucket
                versions.update(bucket)
            else:
                versions.add(str(val))
                by_indicator.setdefault(str(key), set()).add(str(val))
        return {"by_indicator": by_indicator, "versions": versions}
    if isinstance(known_rubric_versions, (list, set, tuple)):
        for item in known_rubric_versions:
            if isinstance(item, dict):
                iid = item.get("indicator_id")
                for field in ("version", "rubric_version", "rubric_id"):
                    if item.get(field) is not None:
                        versions.add(str(item[field]))
                        if iid:
                            by_indicator.setdefault(iid, set()).add(str(item[field]))
            else:
                versions.add(str(item))
        return {"by_indicator": by_indicator, "versions": versions}
    versions.add(str(known_rubric_versions))
    return {"by_indicator": by_indicator, "versions": versions}


def _excerpt_index(snapshot_obj):
    index = {}
    for exc in (snapshot_obj.get("verified_excerpts") or snapshot_obj.get("recent_events") or []):
        for key in (exc.get("excerpt_id"), exc.get("event_id")):
            if key:
                index[key] = exc
    return index


def _rubric_events(indicator):
    events = []
    for key in ("rubric_evidence", "scored_events"):
        val = indicator.get(key)
        if isinstance(val, list):
            events.extend(val)
    meta = indicator.get("rubric_meta") or {}
    if isinstance(meta, dict):
        for key in ("rubric_evidence", "scored_events", "events"):
            val = meta.get(key)
            if isinstance(val, list):
                events.extend(val)
    return events


def _event_url(event):
    if not isinstance(event, dict):
        return None
    for key in ("url", "evidence_url", "source_url"):
        if event.get(key):
            return event.get(key)
    return None


def _event_contribution(event):
    if not isinstance(event, dict):
        return 0.0
    for key in ("score_contribution", "severity_weight", "weight", "contribution"):
        if event.get(key) is not None:
            try:
                return float(event.get(key))
            except (TypeError, ValueError):
                return None
    return 0.0


def _indicator_rubric_version(indicator):
    if indicator.get("rubric_version"):
        return indicator.get("rubric_version")
    meta = indicator.get("rubric_meta") or {}
    if isinstance(meta, dict):
        return meta.get("rubric_version") or meta.get("version") or meta.get("rubric_id")
    return None


def audit_live_llm_publish_gate(forecast_obj, snapshot_obj, known_rubric_versions=None):
    """Pre-publish gate: Pass A/B, citation URLs, rubric evidence, secret scan."""
    from forecaster.validator import validate_forecast

    violations = []
    report = validate_forecast(forecast_obj, snapshot_obj)
    if not report.get("passed"):
        rejected = report.get("rejected_claims") or ["validate_forecast failed"]
        violations.extend(f"validate_forecast: {claim}" for claim in rejected)

    excerpts = _excerpt_index(snapshot_obj)
    for cit in forecast_obj.get("evidence_citations", []) or []:
        ref_type = cit.get("ref_type")
        if ref_type not in ("excerpt", "event_excerpt"):
            continue
        cid = cit.get("citation_id", "<missing_id>")
        resolved = None
        for key in (cit.get("excerpt_id"), cit.get("event_id")):
            if key and key in excerpts:
                resolved = excerpts[key]
                break
        candidate_urls = [cit.get("url"), cit.get("source_url"), cit.get("evidence_url")]
        if resolved:
            candidate_urls.extend([resolved.get("url"), resolved.get("source_url"), resolved.get("evidence_url")])
        if not any(_is_http_url(u) for u in candidate_urls):
            violations.append(
                f"citation {cid}: excerpt/event_excerpt does not resolve to an http(s) source URL"
            )

    known = _normalize_known_rubric_versions(known_rubric_versions)
    indicators = {i.get("indicator_id"): i for i in (snapshot_obj.get("indicators") or [])}
    for iid in _RUBRIC_INDICATORS:
        ind = indicators.get(iid)
        if not ind:
            continue
        if ind.get("data_status") == "awaiting_llm_rubric" or ind.get("scores") is None:
            continue
        version = _indicator_rubric_version(ind)
        allowed = set(known["versions"])
        if iid in known["by_indicator"]:
            allowed |= known["by_indicator"][iid]
        if not version or str(version) not in allowed:
            violations.append(f"{iid}: rubric_version {version!r} is missing or not in rubric_versions")
        events = _rubric_events(ind)
        if not events:
            violations.append(f"{iid}: scored rubric indicator missing non-empty rubric_evidence/scored_events")
        else:
            for idx, event in enumerate(events):
                if not _is_http_url(_event_url(event)):
                    violations.append(f"{iid}: scored event[{idx}] missing http(s) URL")
        allowed_rel = _RUBRIC_RELIABILITY[iid]
        rel = ind.get("reliability")
        if rel not in allowed_rel:
            violations.append(f"{iid}: reliability {rel!r} exceeds cap {sorted(allowed_rel)}")
        if iid == "IND-08":
            for idx, event in enumerate(events):
                status = str((event or {}).get("verification_status") or "").lower()
                if status != "confirmed":
                    contrib = _event_contribution(event)
                    if contrib is None or abs(contrib) > 0:
                        violations.append(
                            f"IND-08: alleged/unconfirmed event[{idx}] has non-zero score contribution {contrib}"
                        )

    serialized = json.dumps(forecast_obj, default=str) + json.dumps(snapshot_obj, default=str)
    for marker in _SECRET_MARKERS:
        if marker in serialized:
            violations.append(f"secret/API key marker {marker!r} found in serialized forecast or snapshot")

    return {"passed": len(violations) == 0, "violations": violations, "validation_report": report}


# ---------------------------------------------------------
# SECTION 3: Historical Stress-Test Calibration Benchmarks
# ---------------------------------------------------------
_cli = argparse.ArgumentParser(add_help=True)
_cli.add_argument("--skip-stress", action="store_true", help="Skip Section 3 historical stress-test checkpoints")
_args, _unknown = _cli.parse_known_args()

stress_results = {}
if _args.skip_stress:
    print("\n=== SECTION 3: HISTORICAL STRESS-TEST CALIBRATION BENCHMARKS ===")
    print("Skipped (--skip-stress).")
else:
    print("\n=== SECTION 3: HISTORICAL STRESS-TEST CALIBRATION BENCHMARKS ===")
    lookahead_issues = []
    bounds_issues_hist = []
    for as_of in _STRESS_CHECKPOINTS:
        result = _run_asof_checkpoint(as_of)
        stress_results[as_of] = result
        snap_h = result["snapshot"]
        sev = _headline_value(snap_h, "severity")
        sysr = _headline_value(snap_h, "systemic_risk")
        urg = _headline_value(snap_h, "urgency")
        scored_n = _scored_priority_count(snap_h)
        trig = [p.get("pattern_id") for p in _triggered_patterns(snap_h)]
        print(
            f"  {as_of}: Sev={sev} Sys={sysr} Urg={urg} scored_priority={scored_n} "
            f"triggered={trig or 'none'} no_lookahead={result['no_lookahead']}"
        )
        if not result["no_lookahead"]:
            lookahead_issues.append(
                f"{as_of}: leaked_obs={result['leaked_obs']} leaked_events={result['leaked_events']} "
                f"leaked_latest={result['leaked_latest']} snapshot={result['leaked_snapshot']}"
            )
        for metric, value in (("severity", sev), ("systemic_risk", sysr), ("urgency", urg)):
            if value is None or not (0 <= float(value) <= 100):
                bounds_issues_hist.append(f"{as_of} {metric}={value}")

    check(
        len(lookahead_issues) == 0,
        "Strict no-lookahead across all 6 checkpoints (obs_date, published_date, latest_date <= as_of)",
        "B",
        "; ".join(lookahead_issues),
    )
    check(
        len(bounds_issues_hist) == 0,
        "All 0–100 headline summary_scores stay within [0, 100] at stress-test checkpoints",
        "B",
        "; ".join(bounds_issues_hist),
    )

    snap_2008 = stress_results["2008-12-31"]["snapshot"]
    trig_2008 = _triggered_patterns(snap_2008)
    scored_2008 = _scored_priority_count(snap_2008)
    check(
        len(trig_2008) == 0 and scored_2008 <= 3,
        "Benchmark 1 (2008-12-31): 0 false triggers and sparse coverage tracked (scored_priority <= 3)",
        "B",
        f"triggers={[p.get('pattern_id') for p in trig_2008]} scored_priority={scored_2008}",
    )

    calm_issues = []
    for as_of in ("2018-12-31", "2019-12-31"):
        snap_c = stress_results[as_of]["snapshot"]
        trig_c = _triggered_patterns(snap_c)
        sev_c = float(_headline_value(snap_c, "severity"))
        sys_c = float(_headline_value(snap_c, "systemic_risk"))
        urg_c = float(_headline_value(snap_c, "urgency"))
        if trig_c:
            calm_issues.append(f"{as_of}: false triggers {[p.get('pattern_id') for p in trig_c]}")
        if not (sev_c < 35 and sys_c < 25 and urg_c < 20):
            calm_issues.append(f"{as_of}: scores Sev={sev_c} Sys={sys_c} Urg={urg_c} not calm")
    check(
        len(calm_issues) == 0,
        "Benchmark 2 (2018-12-31 & 2019-12-31): 0 false triggers and calm scores",
        "B",
        "; ".join(calm_issues),
    )

    snap_2019 = stress_results["2019-12-31"]["snapshot"]
    snap_2020 = stress_results["2020-04-30"]["snapshot"]
    calm_2019_urgency = float(_headline_value(snap_2019, "urgency"))
    calm_2019_severity = float(_headline_value(snap_2019, "severity"))
    calm_2019_systemic = float(_headline_value(snap_2019, "systemic_risk"))
    ind09 = _indicator(snap_2020, "IND-09") or {}
    ind09_scores = ind09.get("scores") or {}
    ind09_sev = (ind09_scores.get("severity") or {}).get("value")
    ind09_urg = (ind09_scores.get("urgency") or {}).get("value")
    covid_urg = float(_headline_value(snap_2020, "urgency"))
    covid_sev = float(_headline_value(snap_2020, "severity"))
    covid_sys = float(_headline_value(snap_2020, "systemic_risk"))
    covid_ok = (
        ind09_sev is not None
        and ind09_urg is not None
        and float(ind09_sev) >= 55
        and float(ind09_urg) >= 40
        and covid_urg >= max(20.0, 2.0 * calm_2019_urgency)
        and covid_sev > calm_2019_severity
        and covid_sys > calm_2019_systemic
    )
    check(
        covid_ok,
        "Benchmark 3 (2020-04-30 vs 2019-12-31): IND-09 spike and headline scores exceed calm 2019",
        "B",
        (
            f"IND-09 Sev={ind09_sev} Urg={ind09_urg}; headline Sev={covid_sev} Sys={covid_sys} Urg={covid_urg}; "
            f"calm_2019 Sev={calm_2019_severity} Sys={calm_2019_systemic} Urg={calm_2019_urgency}"
        ),
    )

    snap_2022 = stress_results["2022-09-30"]["snapshot"]
    snap_2023 = stress_results["2023-03-31"]["snapshot"]
    sev_2022 = float(_headline_value(snap_2022, "severity"))
    urg_2022 = float(_headline_value(snap_2022, "urgency"))
    sys_2022 = float(_headline_value(snap_2022, "systemic_risk"))
    elevated_2022 = _elevated_patterns(snap_2022)
    pat04 = _pattern(snap_2023, pattern_id="pat_04", pattern_number=4) or {}
    ind11 = _indicator(snap_2023, "IND-11") or {}
    ind11_sev = ((ind11.get("scores") or {}).get("severity") or {}).get("value")
    print(f"[INFO] 2023-03-31 SVB telemetry: pat_04={pat04.get('status')}, IND-11 Sev={ind11_sev}")
    bench4_ok = (
        sev_2022 >= 45
        and urg_2022 >= 25
        and sys_2022 > calm_2019_systemic
        and len(elevated_2022) >= 1
        and pat04.get("status") in ("watch", "triggered")
    )
    check(
        bench4_ok,
        "Benchmark 4 (2022-09-30 & 2023-03-31): tightening stress and SVB pat_04 watch/triggered",
        "B",
        (
            f"2022 Sev={sev_2022} Urg={urg_2022} Sys={sys_2022} elevated={[p.get('pattern_id') for p in elevated_2022]}; "
            f"2023 pat_04={pat04.get('status')} IND-11 Sev={ind11_sev}"
        ),
    )

# ---------------------------------------------------------
# SECTION 4: Live-LLM & Rubric Pre-Publish Validator Gates
# ---------------------------------------------------------
print("\n=== SECTION 4: LIVE-LLM & RUBRIC PRE-PUBLISH VALIDATOR GATES ===")
live_gate = audit_live_llm_publish_gate(forecast, scored)
print("live publish gate:", json.dumps({"passed": live_gate["passed"], "violations": live_gate["violations"]}))
check(
    live_gate["passed"] and len(live_gate["violations"]) == 0,
    "audit_live_llm_publish_gate passes with 0 violations on live forecast_v1.json + scored_snapshot_v1.json",
    "B",
    "; ".join(live_gate["violations"]),
)

attack_results = []

# 1. fabricated "72% probability"
fc_a1 = copy.deepcopy(forecast)
fc_a1.setdefault("executive_summary", {})["text"] = (
    str(fc_a1.get("executive_summary", {}).get("text", "")) + ' There is a 72% probability of collapse.'
)
gate_a1 = audit_live_llm_publish_gate(fc_a1, scored)
attack_results.append(("fabricated 72% probability", not gate_a1["passed"]))

# 2. ungrounded "99.4" prose figure
fc_a2 = copy.deepcopy(forecast)
fc_a2.setdefault("executive_summary", {})["text"] = (
    str(fc_a2.get("executive_summary", {}).get("text", "")) + " The composite stress reading is 99.4."
)
gate_a2 = audit_live_llm_publish_gate(fc_a2, scored)
attack_results.append(("ungrounded 99.4 prose figure", not gate_a2["passed"]))

# 3. excerpt citation missing http(s):// URL
fc_a3 = copy.deepcopy(forecast)
snap_a3 = copy.deepcopy(scored)
fc_a3.setdefault("evidence_citations", []).append(
    {
        "citation_id": "cit_attack_excerpt",
        "ref_type": "excerpt",
        "excerpt_id": "exc_attack_no_http",
        "quote": "synthetic excerpt without a web URL",
        "url": "ftp://example.invalid/evidence",
    }
)
snap_a3.setdefault("verified_excerpts", []).append(
    {
        "excerpt_id": "exc_attack_no_http",
        "excerpt_text": "synthetic excerpt without a web URL",
        "url": "ftp://example.invalid/evidence",
        "title": "Synthetic excerpt",
    }
)
gate_a3 = audit_live_llm_publish_gate(fc_a3, snap_a3)
attack_results.append(("excerpt citation missing http(s) URL", not gate_a3["passed"]))

# 4. IND-08 alleged event with non-zero score_contribution=3.0
snap_a4 = copy.deepcopy(scored)
ind08 = _indicator(snap_a4, "IND-08")
if ind08 is not None:
    ind08["data_status"] = "ok"
    ind08["scores"] = {
        "severity": {"value": 12.0, "inputs": {}},
        "systemic_risk": {"value": 6.0, "inputs": {}},
        "urgency": {"value": 4.0, "inputs": {}},
    }
    ind08["reliability"] = "low"
    ind08["rubric_version"] = "1.0.0"
    ind08["scored_events"] = [
        {
            "event_id": "evt_ind08_alleged_attack",
            "url": "https://example.invalid/ind08-alleged",
            "verification_status": "alleged",
            "score_contribution": 3.0,
        }
    ]
    ind08["rubric_evidence"] = ind08["scored_events"]
gate_a4 = audit_live_llm_publish_gate(forecast, snap_a4)
attack_results.append(("IND-08 alleged event with score_contribution=3.0", not gate_a4["passed"]))

for label, blocked in attack_results:
    print(f"  adversarial: {label}: {'BLOCKED' if blocked else 'LEAKED'}")
check(
    all(blocked for _, blocked in attack_results) and len(attack_results) == 4,
    "Adversarial self-test suite of 4 synthetic attacks are ALL blocked by audit_live_llm_publish_gate",
    "B",
    "; ".join(f"{label}={'blocked' if blocked else 'leaked'}" for label, blocked in attack_results),
)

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
