"""Unit & integration tests for Layer 3 Forecaster, Validator, Confidence Caps, Resolver & Rubrics."""

from __future__ import annotations

import json
import sqlite3
import tempfile
import unittest
from pathlib import Path

from forecaster.confidence import apply_confidence_caps
from forecaster.config import LLMConfig
from forecaster.engine import run_forecast, write_dashboard_bundle
from forecaster.fallback import generate_deterministic_forecast
from forecaster.resolver import build_forecast_track_record, resolve_prior_forecast
from forecaster.rubrics import (
    detect_rubric_drift,
    enforce_classification_weight,
    seed_rubric_versions,
)
from forecaster.validator import validate_forecast


def _sample_scored_snapshot() -> dict:
    return {
        "schema_version": "1.0.0",
        "snapshot_id": "snap_2026-12-26T21:00:00Z",
        "generated_at": "2026-12-26T21:00:00Z",
        "scope": "US",
        "watchlist_mode": "priority_15",
        "indicators": [
            {
                "indicator_id": "IND-09",
                "watchlist_num": 9,
                "name": "Unemployment and real wage growth",
                "tier": 5,
                "is_priority_15": True,
                "source_class": "live_quant",
                "data_status": "ok",
                "direction": "deteriorating",
                "accelerating": False,
                "reliability": "high",
                "data_age_days": 21,
                "is_stale": False,
                "reporting_status": "actual_deterioration",
                "confidence_cap": "high",
                "scores": {
                    "severity": {"value": 34.2, "inputs": {"level_stress": 0.42}},
                    "systemic_risk": {"value": 28.0, "inputs": {"co_movement": 0.33}},
                    "urgency": {"value": 52.5, "inputs": {"speed": 0.45}},
                },
                "sub_series": [
                    {
                        "series_id": "bls_unrate",
                        "label": "US Unemployment Rate (U-3)",
                        "unit": "percent",
                        "worse_direction": "higher",
                        "current_value": 4.2,
                        "observation_date": "2026-11-01",
                        "delta_1y_pct": 7.69,
                        "source_url": "https://api.bls.gov/publicAPI/v2/timeseries/data/",
                        "history_points": [
                            {"date": "2026-09-01", "value": 4.0},
                            {"date": "2026-10-01", "value": 4.1},
                            {"date": "2026-11-01", "value": 4.2},
                        ],
                    }
                ],
            },
            {
                "indicator_id": "IND-10",
                "watchlist_num": 10,
                "name": "Household debt delinquency",
                "tier": 5,
                "is_priority_15": True,
                "source_class": "live_quant",
                "data_status": "ok",
                "direction": "deteriorating",
                "accelerating": True,
                "reliability": "high",
                "data_age_days": 45,
                "is_stale": False,
                "reporting_status": "actual_deterioration",
                "confidence_cap": "high",
                "scores": {
                    "severity": {"value": 64.0, "inputs": {"level_stress": 0.72}},
                    "systemic_risk": {"value": 58.0, "inputs": {"co_movement": 0.67}},
                    "urgency": {"value": 61.0, "inputs": {"speed": 0.60}},
                },
                "sub_series": [
                    {
                        "series_id": "nyfed_delinq_all_90p",
                        "label": "90+ Day Delinquency Rate",
                        "unit": "percent",
                        "worse_direction": "higher",
                        "current_value": 2.1,
                        "observation_date": "2026-09-30",
                        "delta_1y_pct": 9.4,
                        "source_url": "https://www.newyorkfed.org/microeconomics/hhdc",
                        "history_points": [
                            {"date": "2026-03-31", "value": 1.9},
                            {"date": "2026-06-30", "value": 2.0},
                            {"date": "2026-09-30", "value": 2.1},
                        ],
                    }
                ],
            },
            {
                "indicator_id": "IND-08",
                "watchlist_num": 8,
                "name": "Constitutional compliance",
                "tier": 4,
                "is_priority_15": True,
                "source_class": "event_rubric",
                "data_status": "awaiting_llm_rubric",
                "direction": "unknown",
                "accelerating": False,
                "reliability": "low",
                "data_age_days": 1,
                "is_stale": False,
                "reporting_status": "unclear",
                "confidence_cap": "low",
                "raw_candidate_count": 7,
                "scores": {
                    "severity": {"value": None, "inputs": {}},
                    "systemic_risk": {"value": None, "inputs": {}},
                    "urgency": {"value": None, "inputs": {}},
                },
                "sub_series": [],
            },
        ],
        "patterns": [
            {
                "pattern_id": "PAT-03",
                "name": "Unemployment + defaults + bankruptcies",
                "status": "watch",
                "is_cascading": False,
                "capped_by": None,
                "confidence_cap": "high",
                "components": [
                    {"indicator_id": "IND-09", "series_id": "bls_unrate", "deteriorating": True},
                    {"indicator_id": "IND-10", "series_id": "nyfed_delinq_all_90p", "deteriorating": True},
                ],
            }
        ],
        "verified_excerpts": [
            {
                "excerpt_id": "exc_doj_01",
                "source_type": "doj",
                "title": "DOJ Announces Charity Fraud Indictment",
                "published_at": "2026-12-18",
                "url": "https://www.justice.gov/opa/pr/sample",
                "excerpt_text": "Federal prosecutors charged three individuals with misappropriating $4.2 million in charitable donations.",
                "related_indicator_ids": ["IND-05"],
                "reliability": "medium",
            }
        ],
    }


class TestLayer3Forecaster(unittest.TestCase):
    def test_deterministic_fallback_passes_validation(self):
        snap = _sample_scored_snapshot()
        cfg = LLMConfig(provider="none")
        fc = generate_deterministic_forecast(snap, cfg.to_provider_meta())
        apply_confidence_caps(fc, snap)
        rep = validate_forecast(fc, snap)
        self.assertTrue(rep["passed"], f"Validation failed: {rep['rejected_claims']}")
        self.assertEqual(fc["generation_mode"], "deterministic_fallback")
        self.assertGreaterEqual(len(fc["scenarios"]), 2)
        self.assertGreaterEqual(len(fc["causal_chains"]), 1)

    def test_validator_rejects_ungrounded_numbers_and_probabilities(self):
        snap = _sample_scored_snapshot()
        cfg = LLMConfig(provider="none")
        fc = generate_deterministic_forecast(snap, cfg.to_provider_meta())
        # Inject an invented number and a fabricated probability
        fc["scenarios"][0]["narrative"] += " There is a 68% chance unemployment hits 9.7%."
        rep = validate_forecast(fc, snap)
        self.assertFalse(rep["passed"])
        joined = " ".join(rep["rejected_claims"])
        self.assertIn("fabricated probability", joined)
        self.assertIn("9.7", joined)

    def test_validator_allows_valid_threshold_and_rejects_scale_hallucination(self):
        snap = _sample_scored_snapshot()
        cfg = LLMConfig(provider="none")
        fc = generate_deterministic_forecast(snap, cfg.to_provider_meta())
        # Valid forward threshold: UNRATE >= 4.6% (not in input, but valid predicate!)
        fc["scenarios"][0]["confirming_signals"] = [
            {
                "signal_id": "sig_valid",
                "kind": "confirming",
                "label": "UNRATE >= 4.6%",
                "predicate_type": "quant_threshold",
                "indicator_id": "IND-09",
                "series_id": "bls_unrate",
                "operator": ">=",
                "target_value": 4.6,
                "consecutive_periods": 2,
                "horizon_days": 90,
                "due_by_date": "2027-03-20",
            }
        ]
        rep_ok = validate_forecast(fc, snap)
        self.assertTrue(rep_ok["passed"], f"Unexpected failure: {rep_ok['rejected_claims']}")

        # Implausible scale hallucination: UNRATE >= 46.0%
        fc["scenarios"][0]["confirming_signals"][0]["target_value"] = 46.0
        rep_bad = validate_forecast(fc, snap)
        self.assertFalse(rep_bad["passed"])
        self.assertTrue(any("implausible" in r for r in rep_bad["rejected_claims"]))

        # Wrong direction confirming signal: UNRATE <= 3.8%
        fc["scenarios"][0]["confirming_signals"][0]["operator"] = "<="
        fc["scenarios"][0]["confirming_signals"][0]["target_value"] = 3.8
        rep_dir = validate_forecast(fc, snap)
        self.assertFalse(rep_dir["passed"])
        self.assertTrue(any("worsens upward" in r for r in rep_dir["rejected_claims"]))

    def test_confidence_caps_enforce_low_and_moderate(self):
        snap = _sample_scored_snapshot()
        # Scenario depending on IND-08 (low reliability, awaiting_llm_rubric, unclear) must be capped to low
        fc = {
            "generation_mode": "llm",
            "scenarios": [
                {
                    "scenario_id": "sc_low",
                    "depends_on_indicators": ["IND-08"],
                    "depends_on_patterns": [],
                    "confidence": {"llm_proposed_band": "high"},
                },
                {
                    "scenario_id": "sc_high",
                    "depends_on_indicators": ["IND-09", "IND-10"],
                    "depends_on_patterns": ["PAT-03"],
                    "confidence": {"llm_proposed_band": "high"},
                },
            ],
            "causal_chains": [],
        }
        caps = apply_confidence_caps(fc, snap)
        self.assertEqual(caps, 1)
        self.assertEqual(fc["scenarios"][0]["confidence"]["final_band"], "low")
        self.assertTrue(fc["scenarios"][0]["confidence"]["capped"])
        self.assertEqual(fc["scenarios"][1]["confidence"]["final_band"], "high")
        self.assertFalse(fc["scenarios"][1]["confidence"]["capped"])

    def test_prior_forecast_resolver_evaluates_predicates(self):
        snap = _sample_scored_snapshot()
        prior = {
            "forecast_id": "fc_prev",
            "generated_at": "2026-12-01T00:00:00Z",
            "scenarios": [
                {
                    "scenario_id": "sc_1",
                    "confirming_signals": [
                        {
                            "signal_id": "s_met",
                            "kind": "confirming",
                            "predicate_type": "quant_threshold",
                            "indicator_id": "IND-09",
                            "series_id": "bls_unrate",
                            "operator": ">=",
                            "target_value": 4.1,
                            "consecutive_periods": 2,
                            "due_by_date": "2027-03-01",
                        },
                        {
                            "signal_id": "s_pending",
                            "kind": "confirming",
                            "predicate_type": "quant_threshold",
                            "indicator_id": "IND-09",
                            "series_id": "bls_unrate",
                            "operator": ">=",
                            "target_value": 4.6,
                            "consecutive_periods": 1,
                            "due_by_date": "2027-03-01",
                        },
                    ],
                    "falsifying_signals": [
                        {
                            "signal_id": "s_expired",
                            "kind": "falsifying",
                            "predicate_type": "quant_threshold",
                            "indicator_id": "IND-09",
                            "series_id": "bls_unrate",
                            "operator": "<=",
                            "target_value": 3.5,
                            "consecutive_periods": 1,
                            "due_by_date": "2026-12-15",
                        }
                    ],
                }
            ],
        }
        res = resolve_prior_forecast(prior, snap, as_of_date="2026-12-26")
        self.assertEqual(res["met_count"], 1)
        self.assertEqual(res["pending_count"], 1)
        self.assertEqual(res["not_met_count"], 1)

    def test_ind08_alleged_weight_is_zero(self):
        alleged = enforce_classification_weight(
            "IND-08",
            {"category": "court_order_noncompliance_or_delay", "court_tier": "supreme_court", "verification_status": "alleged"},
        )
        self.assertEqual(alleged["severity_weight"], 0.0)
        confirmed = enforce_classification_weight(
            "IND-08",
            {
                "category": "court_order_noncompliance_or_delay",
                "court_tier": "supreme_court",
                "is_final_ruling": True,
                "government_complied_afterward": False,
                "verification_status": "confirmed",
            },
        )
        self.assertEqual(confirmed["severity_weight"], 9.0)

    def test_end_to_end_bundle_and_sqlite_rubric_seeding(self):
        db_path = Path(__file__).resolve().parent.parent / "data" / "forecast.db"
        if not db_path.exists():
            self.skipTest("forecast.db not present")
        seeded = seed_rubric_versions(db_path)
        self.assertEqual(len(seeded), 5)

        with tempfile.TemporaryDirectory() as td:
            snap_file = Path(td) / "scored.json"
            out_file = Path(td) / "forecast.json"
            dash_dir = Path(td) / "dash_data"
            snap_file.write_text(json.dumps(_sample_scored_snapshot()), encoding="utf-8")

            fc = run_forecast(
                snapshot_path=snap_file,
                db_path=None,  # don't pollute forecast.db with synthetic test run
                output_path=out_file,
                dashboard_data_dir=dash_dir,
                config=LLMConfig(provider="none"),
            )
            self.assertTrue(fc["validation_report"]["passed"])
            self.assertTrue((dash_dir / "latest.json").exists())
            self.assertTrue((dash_dir / "latest.js").exists())
            js_txt = (dash_dir / "latest.js").read_text(encoding="utf-8")
            self.assertTrue(js_txt.startswith("window.__DASHBOARD_DATA__ = "))



    def test_measurement_confidence_caps_scenarios(self):
        snap = _sample_scored_snapshot()
        # Add measurement_confidence to IND-09 (high), IND-10 (medium), and a new IND-05 (low)
        snap["indicators"][0]["measurement_confidence"] = {
            "level": "high",
            "score": 88,
            "reason": "4 series · 120 pts · fresh",
        }
        snap["indicators"][1]["measurement_confidence"] = {
            "level": "medium",
            "score": 55,
            "reason": "2 series · quarterly lag",
        }
        snap["indicators"].append(
            {
                "indicator_id": "IND-05",
                "watchlist_num": 5,
                "name": "Charity fraud and institutional dishonesty",
                "tier": 2,
                "is_priority_15": True,
                "source_class": "periodic_survey",
                "data_status": "ok",
                "direction": "deteriorating",
                "accelerating": False,
                "reliability": "high",  # intentionally high source reliability to isolate measurement_confidence cap
                "data_age_days": 30,
                "is_stale": False,
                "reporting_status": "actual_deterioration",
                "confidence_cap": "high",
                "measurement_confidence": {
                    "level": "low",
                    "score": 15,
                    "reason": "1 obs · mixed reporting",
                },
                "scores": {
                    "severity": {"value": 45.0, "inputs": {}},
                    "systemic_risk": {"value": 30.0, "inputs": {}},
                    "urgency": {"value": 20.0, "inputs": {}},
                },
                "sub_series": [],
            }
        )

        fc = {
            "generation_mode": "llm",
            "scenarios": [
                {
                    "scenario_id": "sc_mc_medium",
                    "depends_on_indicators": ["IND-09", "IND-10"],
                    "depends_on_patterns": [],
                    "confidence": {"llm_proposed_band": "high"},
                },
                {
                    "scenario_id": "sc_mc_low_strict",
                    "depends_on_indicators": ["IND-09", "IND-05"],
                    "depends_on_patterns": [],
                    "confidence": {"llm_proposed_band": "high"},
                },
                {
                    "scenario_id": "sc_mc_high",
                    "depends_on_indicators": ["IND-09"],
                    "depends_on_patterns": [],
                    "confidence": {"llm_proposed_band": "high"},
                },
            ],
            "causal_chains": [],
        }

        caps = apply_confidence_caps(fc, snap)
        self.assertEqual(caps, 2)
        c_med = fc["scenarios"][0]["confidence"]
        self.assertEqual(c_med["final_band"], "moderate")
        self.assertEqual(c_med["measurement_confidence_summary"]["min_level"], "medium")
        self.assertEqual(c_med["measurement_confidence_summary"]["min_score"], 55.0)
        self.assertTrue(any("measurement_confidence is medium" in r for r in c_med["cap_reasons"]))

        c_low = fc["scenarios"][1]["confidence"]
        self.assertEqual(c_low["final_band"], "low")
        self.assertEqual(c_low["measurement_confidence_summary"]["min_level"], "low")
        self.assertEqual(c_low["measurement_confidence_summary"]["low_count"], 1)
        self.assertTrue(any("measurement_confidence is low" in r for r in c_low["cap_reasons"]))

        c_high = fc["scenarios"][2]["confidence"]
        self.assertEqual(c_high["final_band"], "high")
        self.assertEqual(c_high["measurement_confidence_summary"]["min_level"], "high")

    def test_prior_forecast_resolution_history_in_forecast_output(self):
        snap = _sample_scored_snapshot()
        with tempfile.TemporaryDirectory() as td:
            db_file = Path(td) / "test.db"
            # Minimal indicators table for rubric_versions FK
            with sqlite3.connect(str(db_file)) as conn:
                conn.execute(
                    "CREATE TABLE indicators (indicator_id TEXT PRIMARY KEY)"
                )
                for iid in ("IND-02", "IND-04", "IND-05", "IND-07", "IND-08", "IND-09", "IND-10"):
                    conn.execute("INSERT INTO indicators VALUES (?)", (iid,))
                conn.execute("CREATE TABLE events (event_id TEXT PRIMARY KEY)")
                conn.commit()

            snap_file = Path(td) / "scored.json"
            snap_file.write_text(json.dumps(snap), encoding="utf-8")

            # Run 1: no prior history yet
            fc1 = run_forecast(snapshot_path=snap_file, db_path=db_file, config=LLMConfig(provider="none"))
            self.assertEqual(fc1["prior_forecast_resolution"]["cumulative"]["runs_evaluated"], 0)
            self.assertIsNone(fc1["prior_forecast_resolution"]["latest_resolution"])

            # Run 2: resolves Run 1 deterministically and surfaces history
            snap2 = _sample_scored_snapshot()
            snap2["snapshot_id"] = "snap_2026-12-27T00:00:00Z"
            snap2["generated_at"] = "2026-12-27T00:00:00Z"
            # Push UNRATE above confirming threshold so at least one signal resolves as met
            snap2["indicators"][0]["sub_series"][0]["current_value"] = 4.6
            snap2["indicators"][0]["sub_series"][0]["history_points"].extend(
                [{"date": "2026-12-01", "value": 4.6}, {"date": "2026-12-27", "value": 4.6}]
            )
            snap_file2 = Path(td) / "scored2.json"
            snap_file2.write_text(json.dumps(snap2), encoding="utf-8")

            fc2 = run_forecast(snapshot_path=snap_file2, db_path=db_file, config=LLMConfig(provider="none"))
            tr = fc2["prior_forecast_resolution"]
            self.assertEqual(tr["cumulative"]["runs_evaluated"], 1)
            self.assertEqual(len(tr["history"]), 1)
            self.assertEqual(tr["latest_resolution"]["prior_forecast_id"], fc1["forecast_id"])
            self.assertGreaterEqual(tr["cumulative"]["met_count"], 1)
            self.assertGreaterEqual(tr["cumulative"]["confirming_met"], 1)
            self.assertIsNotNone(fc2["prior_forecast_review"])
            self.assertTrue(fc2["validation_report"]["passed"])


if __name__ == "__main__":
    unittest.main()
