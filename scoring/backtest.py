#!/usr/bin/env python3
"""
Strict no-lookahead historical backtest of the Layer 1 / Layer 2 scoring engine.

Evaluative only: never writes scoring/engine.py, scoring/config_v1.json,
data/forecast.db or data/scored_snapshot_v1.json.

Method
------
For every checkpoint date D the source DB is opened read-only and copied (SQLite
backup API) into a throw-away temp DB. In that copy every observation with
obs_date > D and every event with published_date > D is deleted. The untouched
engine.run_scoring(..., as_of=D, out_path=None) is then run on the copy, so the
math is exactly the production math while no information dated after D can enter.

Caveats recorded in the output:
* obs_date is the period date, not the publication date, so real-time release lag
  (e.g. quarterly FDIC/NY Fed data published ~6-8 weeks after quarter end) is not
  modelled.
* Stored values are the latest revised vintages, not the first-release vintages.
* The 4 event_rubric priority indicators (IND-02/04/07/08) are never scored by the
  deterministic engine (awaiting LLM rubric), historically or today.

Outputs: data/backtest_v1.json, scoring/backtest_report_v1.md
"""
from __future__ import annotations

import datetime as dt
import hashlib
import json
import sqlite3
import sys
import tempfile
from pathlib import Path
from typing import Any, Dict, List, Optional

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scoring"))
import engine  # noqa: E402  (exact production scoring math)

DB = ROOT / "data" / "forecast.db"
CONFIG = ROOT / "scoring" / "config_v1.json"
SNAPSHOT = ROOT / "data" / "scored_snapshot_v1.json"
ENGINE = ROOT / "scoring" / "engine.py"
OUT_JSON = ROOT / "data" / "backtest_v1.json"
OUT_MD = ROOT / "scoring" / "backtest_report_v1.md"

PROTECTED = [ENGINE, CONFIG, DB, SNAPSHOT]

KEY_INDICATORS = ["IND-09", "IND-10", "IND-11", "IND-12", "IND-13", "IND-14", "IND-01", "IND-06"]
EVENT_RUBRIC = ["IND-02", "IND-04", "IND-07", "IND-08"]
WATCH_STATUSES = ("watch", "watch_unconfirmed", "watch_incomplete")

EXTRA_DATES = [
    "2006-12-31", "2007-12-31", "2008-12-31", "2009-12-31", "2010-12-31",
    "2011-12-31", "2012-12-31", "2013-12-31", "2014-12-31", "2015-12-31",
    "2020-04-30", "2020-05-31", "2022-06-30", "2023-03-31", "2023-05-31", "2023-09-30",
    "2026-12-26",
]

SUMMARY_DATES = [
    ("2008-12-31", "2008 Q4 (GFC, sparse)"),
    ("2012-12-31", "2012 Q4 (sparse)"),
    ("2016-12-31", "2016 Q4"),
    ("2017-12-31", "2017 Q4"),
    ("2018-12-31", "2018 Q4"),
    ("2019-12-31", "2019 Q4"),
    ("2020-04-30", "2020 Apr"),
    ("2020-06-30", "2020 Q2"),
    ("2021-12-31", "2021 Q4"),
    ("2022-09-30", "2022 Q3"),
    ("2023-03-31", "2023 Q1"),
    ("2023-06-30", "2023 Q2"),
    ("2024-12-31", "2024 Q4"),
    ("2026-12-26", "2026 Q4 (latest)"),
]


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def quarter_ends(start_year: int, end: dt.date) -> List[str]:
    out = []
    for y in range(start_year, end.year + 1):
        for m, d in ((3, 31), (6, 30), (9, 30), (12, 31)):
            q = dt.date(y, m, d)
            if q <= end:
                out.append(q.isoformat())
    return out


def build_checkpoints() -> List[str]:
    dates = set(quarter_ends(2016, dt.date(2026, 12, 26)))
    dates.update(EXTRA_DATES)
    return sorted(dates)


def make_asof_db(as_of: str, tmpdir: str) -> Dict[str, Any]:
    dst = Path(tmpdir) / "asof.db"
    src = sqlite3.connect(f"file:{DB}?mode=ro", uri=True)
    tgt = sqlite3.connect(str(dst))
    src.backup(tgt)
    src.close()
    obs_removed = tgt.execute("DELETE FROM observations WHERE obs_date > ?", (as_of,)).rowcount
    ev_removed = tgt.execute("DELETE FROM events WHERE published_date > ?", (as_of,)).rowcount
    tgt.commit()
    max_obs = tgt.execute("SELECT MAX(obs_date) FROM observations").fetchone()[0]
    max_ev = tgt.execute("SELECT MAX(published_date) FROM events").fetchone()[0]
    n_obs = tgt.execute("SELECT COUNT(*) FROM observations").fetchone()[0]
    tgt.close()
    # Hard no-lookahead assertion
    assert max_obs is None or max_obs <= as_of, (as_of, max_obs)
    assert max_ev is None or max_ev <= as_of, (as_of, max_ev)
    return {"path": dst, "obs_removed": obs_removed, "events_removed": ev_removed,
            "obs_kept": n_obs, "max_obs_date": max_obs, "max_event_date": max_ev}


def priority_coverage(as_of: str) -> Dict[str, Any]:
    """Which priority indicators have ANY stored observation dated <= as_of (independent of scoring)."""
    c = sqlite3.connect(f"file:{DB}?mode=ro", uri=True)
    rows = c.execute(
        """SELECT i.indicator_id, i.source_class,
                  SUM(CASE WHEN o.obs_date <= ? THEN 1 ELSE 0 END) AS n
           FROM indicators i
           LEFT JOIN series s ON s.indicator_id = i.indicator_id
           LEFT JOIN observations o ON o.series_id = s.series_id
           WHERE i.is_priority_15 = 1
           GROUP BY i.indicator_id ORDER BY i.indicator_id""",
        (as_of,),
    ).fetchall()
    c.close()
    with_obs = [r[0] for r in rows if (r[2] or 0) > 0]
    return {"priority_with_any_observation": with_obs, "priority_with_any_observation_count": len(with_obs)}


def top_contribs(summary: Dict[str, Any], metric: str, n: int = 2) -> List[Dict[str, Any]]:
    return [
        {"indicator_id": t["indicator_id"], "name": t["name"], "value": t["value"]}
        for t in summary[metric]["top_contributors"][:n]
    ]


def score_checkpoint(as_of: str) -> Dict[str, Any]:
    with tempfile.TemporaryDirectory() as td:
        info = make_asof_db(as_of, td)
        snap = engine.run_scoring(db_path=info["path"], config_path=CONFIG, out_path=None,
                                  as_of=dt.date.fromisoformat(as_of))

    # Verify no indicator/series observation used is dated after the checkpoint.
    for ind in snap["indicators"]:
        for s in ind.get("sub_series", []) or []:
            od = s.get("observation_date")
            assert od is None or od[:10] <= as_of, (as_of, s.get("series_id"), od)

    ss = snap["summary_scores"]
    inds = {x["indicator_id"]: x for x in snap["indicators"]}
    p15 = [x for x in snap["indicators"] if x["is_priority_15"]]
    scored = [x["indicator_id"] for x in p15 if x["data_status"] == "ok" and x["scores"] is not None]
    status_counts: Dict[str, int] = {}
    for x in p15:
        status_counts[x["data_status"]] = status_counts.get(x["data_status"], 0) + 1

    key = {}
    for iid in KEY_INDICATORS:
        x = inds[iid]
        sc = x["scores"]
        key[iid] = {
            "name": x["name"],
            "data_status": x["data_status"],
            "observation_date": x["observation_date"],
            "current_value": x["current_value"],
            "direction": x["direction"],
            "is_stale": x["is_stale"],
            "data_age_days": x["data_age_days"],
            "severity": sc["severity"]["value"] if sc else None,
            "systemic_risk": sc["systemic_risk"]["value"] if sc else None,
            "urgency": sc["urgency"]["value"] if sc else None,
            "level_stress": sc["severity"]["inputs"].get("level_stress") if sc else None,
            "measurement_confidence": x["measurement_confidence"]["level"],
        }

    patterns = []
    for p in snap["patterns"]:
        patterns.append({
            "pattern_number": p["pattern_number"],
            "name": p["name"],
            "status": p["status"],
            "deteriorating_count": p["deteriorating_count"],
            "total_components": p["total_components"],
            "missing_count": p["missing_count"],
            "unconfirmed_count": p["unconfirmed_count"],
            "capped_by": p["capped_by"],
            "components": [
                {"series_id": c["series_id"], "indicator_id": c["indicator_id"],
                 "deteriorating": c["deteriorating"], "data_status": c["data_status"],
                 "current_value": c["current_value"], "observation_date": c["observation_date"]}
                for c in p["components"]
            ],
        })

    cov = priority_coverage(as_of)
    return {
        "as_of_date": as_of,
        "no_lookahead": {
            "observations_kept": info["obs_kept"],
            "observations_removed_after_as_of": info["obs_removed"],
            "events_removed_after_as_of": info["events_removed"],
            "max_observation_date_used": info["max_obs_date"],
            "max_event_published_date_used": info["max_event_date"],
        },
        "headline": {
            m: {"value": ss[m]["value"], "top_contributors": top_contribs(ss, m)}
            for m in ("severity", "systemic_risk", "urgency")
        },
        "domain_scores": snap["domain_scores"],
        "coverage": {
            "priority_15_scored_ok": len(scored),
            "priority_15_scored_ok_ids": scored,
            "priority_15_status_counts": status_counts,
            "priority_15_event_rubric_unscored": [i for i in EVENT_RUBRIC],
            **cov,
        },
        "patterns": patterns,
        "patterns_triggered": [p["pattern_number"] for p in patterns if p["status"] == "triggered"],
        "patterns_watch_any": [p["pattern_number"] for p in patterns if p["status"] in WATCH_STATUSES],
        "key_indicators": key,
        "all_priority_indicators": {
            x["indicator_id"]: {
                "data_status": x["data_status"],
                "observation_date": x["observation_date"],
                "direction": x["direction"],
                "severity": x["scores"]["severity"]["value"] if x["scores"] else None,
                "systemic_risk": x["scores"]["systemic_risk"]["value"] if x["scores"] else None,
                "urgency": x["scores"]["urgency"]["value"] if x["scores"] else None,
            } for x in p15
        },
    }


def series_values(series_id: str, start: str, end: str) -> List[List[Any]]:
    c = sqlite3.connect(f"file:{DB}?mode=ro", uri=True)
    rows = c.execute("SELECT obs_date, value FROM observations WHERE series_id=? AND obs_date BETWEEN ? AND ? ORDER BY obs_date",
                     (series_id, start, end)).fetchall()
    c.close()
    return [[r[0], r[1]] for r in rows]


def identity_check() -> Dict[str, Any]:
    snap = json.loads(SNAPSHOT.read_text())
    live = engine.run_scoring(db_path=DB, config_path=CONFIG, out_path=None)
    filt = score_checkpoint("2026-12-26")
    live_scores = {m: live["summary_scores"][m]["value"] for m in ("severity", "systemic_risk", "urgency")}
    snap_scores = {m: snap["summary_scores"][m]["value"] for m in ("severity", "systemic_risk", "urgency")}
    filt_scores = {m: filt["headline"][m]["value"] for m in ("severity", "systemic_risk", "urgency")}
    c = sqlite3.connect(f"file:{DB}?mode=ro", uri=True)
    future = c.execute("SELECT series_id, obs_date, value FROM observations WHERE obs_date > '2026-12-26' ORDER BY series_id").fetchall()
    future_ev = c.execute("SELECT COUNT(*) FROM events WHERE published_date > '2026-12-26'").fetchone()[0]
    c.close()
    return {
        "snapshot_summary": snap_scores,
        "engine_rerun_unfiltered_summary": live_scores,
        "engine_rerun_matches_snapshot": live_scores == snap_scores and [
            (x["indicator_id"], x["scores"]) for x in live["indicators"]
        ] == [(x["indicator_id"], x["scores"]) for x in snap["indicators"]],
        "backtest_2026_12_26_filtered_summary": filt_scores,
        "rows_dated_after_2026_12_26_excluded_by_no_lookahead": [
            {"series_id": r[0], "obs_date": r[1], "value": r[2]} for r in future],
        "events_published_after_2026_12_26": future_ev,
    }


def fmt(v: Optional[float]) -> str:
    return "—" if v is None else f"{v:.1f}"


def pat_str(cp: Dict[str, Any], statuses) -> str:
    nums = [str(p["pattern_number"]) for p in cp["patterns"] if p["status"] in statuses]
    return ", ".join(nums) if nums else "none"


def regime_slice(cps: Dict[str, Dict[str, Any]], dates: List[str]) -> List[Dict[str, Any]]:
    out = []
    for d in dates:
        cp = cps[d]
        out.append({
            "as_of_date": d,
            "severity": cp["headline"]["severity"]["value"],
            "systemic_risk": cp["headline"]["systemic_risk"]["value"],
            "urgency": cp["headline"]["urgency"]["value"],
            "priority_scored_ok": cp["coverage"]["priority_15_scored_ok"],
            "triggered": cp["patterns_triggered"],
            "watch_any": cp["patterns_watch_any"],
            "pattern_status": {str(p["pattern_number"]): f'{p["status"]} ({p["deteriorating_count"]}/{p["total_components"]} det, {p["missing_count"]} missing)' for p in cp["patterns"]},
            "key_indicators": {k: {"severity": v["severity"], "urgency": v["urgency"], "systemic_risk": v["systemic_risk"],
                                   "direction": v["direction"], "observation_date": v["observation_date"], "data_status": v["data_status"]}
                               for k, v in cp["key_indicators"].items()},
        })
    return out


def main() -> None:
    before = {str(p): sha256(p) for p in PROTECTED}
    checkpoints = build_checkpoints()
    results = [score_checkpoint(d) for d in checkpoints]
    cps = {r["as_of_date"]: r for r in results}
    ident = identity_check()

    regimes = {
        "sparse_prehistory_2006_2015": {
            "dates": [d for d in checkpoints if d < "2016-01-01"],
            "note": "Only GSS trust/confidence (IND-01/04/06, from 2006) and Census BDS exits (IND-13 sub-series, from 2010) exist; at most 1 priority indicator is scoreable, so headline scores are single-indicator artefacts.",
        },
        "pre_covid_baseline_2016_2019": {
            "dates": [d for d in checkpoints if "2016-01-01" <= d <= "2019-12-31"],
        },
        "calm_baseline_2019H2_2021H2": {
            "dates": ["2019-06-30", "2019-09-30", "2019-12-31", "2021-06-30", "2021-09-30", "2021-12-31"],
        },
        "covid_shock_2020": {
            "dates": ["2019-12-31", "2020-03-31", "2020-04-30", "2020-05-31", "2020-06-30", "2020-09-30", "2020-12-31"],
        },
        "inflation_rate_surge_2022": {
            "dates": ["2021-12-31", "2022-03-31", "2022-06-30", "2022-09-30", "2022-12-31", "2023-03-31"],
        },
        "regional_bank_stress_2023": {
            "dates": ["2022-12-31", "2023-03-31", "2023-05-31", "2023-06-30", "2023-09-30", "2023-12-31"],
        },
    }
    for r in regimes.values():
        r["checkpoints"] = regime_slice(cps, r["dates"])

    context_series = {
        sid: series_values(sid, "2016-01-01", "2026-12-31")
        for sid in ["bls_unemployment_rate", "fred_initial_claims", "nyfed_delinq_all_90p", "bls_cpi_u_yoy_pct",
                    "bls_real_hourly_earnings", "fdic_total_deposits_tril", "fdic_uninsured_dep_share",
                    "fdic_failures_trailing_4q", "fred_weekly_bank_deposits", "treasury_interest_pct_receipts",
                    "uscourts_business_bankruptcies_12m", "fred_business_loan_delinq"]
    }

    after = {str(p): sha256(p) for p in PROTECTED}
    assert before == after, "Protected files changed during backtest!"

    out = {
        "backtest_version": "v1",
        "generated_at_local": dt.datetime.now().isoformat(timespec="seconds"),
        "method": __doc__.strip(),
        "protected_file_sha256": after,
        "protected_files_unchanged": True,
        "identity_check": ident,
        "checkpoints": results,
        "regimes": regimes,
        "context_series": context_series,
    }
    OUT_JSON.write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
    report_script = ROOT / "scoring" / "backtest_report.py"
    if report_script.exists():
        import subprocess
        subprocess.run([sys.executable, str(report_script)], check=True)
    print(f"Wrote {OUT_JSON} ({len(results)} checkpoints)")
    for d, label in SUMMARY_DATES:
        cp = cps[d]
        h = cp["headline"]
        print(f"{label:24s} {d}  Sev {fmt(h['severity']['value']):>5s}  Sys {fmt(h['systemic_risk']['value']):>5s}  "
              f"Urg {fmt(h['urgency']['value']):>5s}  scored {cp['coverage']['priority_15_scored_ok']:2d}/15  "
              f"trig [{pat_str(cp, ('triggered',))}]  watch [{pat_str(cp, WATCH_STATUSES)}]")
    print("identity:", json.dumps(ident))


if __name__ == "__main__":
    main()
