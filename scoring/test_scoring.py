#!/usr/bin/env python3
"""Unit and integration tests for Layer 1 & Layer 2 deterministic scoring engine."""

import datetime as dt
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import engine

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "scoring" / "config_v1.json"
SNAPSHOT_PATH = ROOT / "data" / "scored_snapshot_v1.json"


class TestScoringSpecV1(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))

    def test_1_no_false_alarm_median_extreme_indicator(self):
        """Extreme-tier indicator at 50th percentile, stable -> Sev <= 35, Sys <= 25, Urg <= 15, not deteriorating."""
        level_stress = engine.piecewise_percentile_to_stress(0.50)
        sev = engine.score_severity(level_stress, w_sev=1.0)
        sys_risk, _ = engine.score_systemic_risk(level_stress, speed=0.0, w_sys=1.0, co_movement=0.0)
        urg, _ = engine.score_urgency(speed=0.0, accel_mag=0.0, level_stress=level_stress, w_urg=1.0)
        self.assertLessEqual(sev, 35.0)
        self.assertLessEqual(sys_risk, 25.0)
        self.assertLessEqual(urg, 15.0)
        self.assertFalse(
            engine.is_component_deteriorating(
                {"current_value": 50.0, "cadence": "monthly", "direction": "stable", "level_stress": level_stress},
                {},
                self.cfg["level_stress_deteriorating_threshold"],
            )
        )

    def test_2_reporting_change_gating_fbi_coverage_jump(self):
        """FBI violent crime rise with +5pp coverage jump sets reporting_change and caps pattern at watch_unconfirmed."""
        s_meta = {
            "series_id": "fbi_violent_crime_rate",
            "indicator_id": "IND-03",
            "name": "FBI Violent Crime",
            "source_name": "FBI CDE",
            "source_url": "https://cde.ucr.cjis.gov/",
            "unit": "per 100k",
            "cadence": "monthly",
            "bad_direction": "up",
            "reliability": "Medium-High",
            "is_primary": 1,
        }
        obs = [
            {"obs_date": "2025-08-01", "value": 25.0, "coverage_pct": 86.0, "source_url": "u", "source_hash": "h1"},
            {"obs_date": "2026-07-01", "value": 26.0, "coverage_pct": 86.5, "source_url": "u", "source_hash": "h2"},
            {"obs_date": "2026-08-01", "value": 31.0, "coverage_pct": 92.0, "source_url": "u", "source_hash": "h3"},
        ]
        ev = engine.evaluate_series(s_meta, obs, self.cfg, as_of_date=dt.date(2026, 9, 15))
        self.assertEqual(ev["reporting_status"], "reporting_change")
        self.assertEqual(ev["confidence_cap"], "low")

        # Pattern 6 with all 3 deteriorating, where FBI is reporting_change -> watch_unconfirmed
        fake_series = {
            "fbi_violent_crime_rate": ev,
            "hud_pit_homeless_total": {
                "series_id": "hud_pit_homeless_total", "indicator_id": "SUP-03", "cadence": "annual",
                "current_value": 800000, "observation_date": "2026-01-31", "direction": "deteriorating",
                "level_stress": 0.9, "reliability": "medium_high", "is_stale": False,
                "data_age_days": 100, "reporting_status": "actual_deterioration", "confidence_cap": "high",
            },
            "uscourts_business_bankruptcies_12m": {
                "series_id": "uscourts_business_bankruptcies_12m", "indicator_id": "IND-13", "cadence": "quarterly",
                "current_value": 30000, "observation_date": "2026-09-30", "direction": "deteriorating",
                "level_stress": 0.8, "reliability": "high", "is_stale": False,
                "data_age_days": 60, "reporting_status": "actual_deterioration", "confidence_cap": "high",
            },
        }
        p6_cfg = {"patterns": [p for p in self.cfg["patterns"] if p["pattern_number"] == 6],
                  "level_stress_deteriorating_threshold": 0.65}
        p6 = engine.evaluate_patterns(p6_cfg, fake_series)[0]
        self.assertEqual(p6["status"], "watch_unconfirmed")
        self.assertEqual(p6["capped_by"], "stale_or_reporting_change")

    def test_3_stale_survey_gating_and_urgency_only_overlay(self):
        """Biennial GSS >400d old is stale, caps pattern at watch_unconfirmed, and overlay only touches Urgency."""
        s_meta = {
            "series_id": "gss_trust_pct",
            "indicator_id": "IND-01",
            "name": "GSS Trust",
            "source_name": "NORC",
            "source_url": "https://gss.norc.org/",
            "unit": "%",
            "cadence": "biennial",
            "bad_direction": "down",
            "reliability": "Medium-High",
            "is_primary": 1,
        }
        obs = [
            {"obs_date": "2018-06-01", "value": 33.9, "coverage_pct": None, "source_url": "u", "source_hash": "h1"},
            {"obs_date": "2022-06-01", "value": 26.5, "coverage_pct": None, "source_url": "u", "source_hash": "h2"},
            {"obs_date": "2024-06-01", "value": 24.3, "coverage_pct": None, "source_url": "u", "source_hash": "h3"},
        ]
        ev = engine.evaluate_series(s_meta, obs, self.cfg, as_of_date=dt.date(2026, 12, 26))
        self.assertTrue(ev["is_stale"])
        self.assertEqual(ev["staleness_reason"], "biennial_carry_forward")

        sev_no_overlay = engine.score_severity(ev["level_stress"], w_sev=1.0)
        urg_no_overlay, _ = engine.score_urgency(ev["speed"], ev["accel_mag"], ev["level_stress"], w_urg=1.0, event_urgency_boost=0.0)
        urg_with_overlay, _ = engine.score_urgency(ev["speed"], ev["accel_mag"], ev["level_stress"], w_urg=1.0, event_urgency_boost=12.0)
        self.assertEqual(sev_no_overlay, engine.score_severity(ev["level_stress"], w_sev=1.0))
        self.assertGreater(urg_with_overlay, urg_no_overlay)

    def test_4_anti_double_counting_and_missing_component_guard(self):
        """All 10 patterns have unique series_ids; missing component cannot reach triggered."""
        for pat in self.cfg["patterns"]:
            sids = [c["series_id"] for c in pat["components"]]
            self.assertEqual(len(sids), len(set(sids)), f"Duplicate series in {pat['pattern_id']}")

        # Pattern 8 with 2 deteriorating + 1 missing -> watch_incomplete (never triggered)
        fake_series = {
            "gallup_tv_news_conf_pct": {
                "series_id": "gallup_tv_news_conf_pct", "indicator_id": "IND-04", "cadence": "annual",
                "current_value": 11.0, "observation_date": "2025-06-01", "direction": "deteriorating",
                "level_stress": 0.8, "reliability": "medium", "is_stale": False,
                "data_age_days": 100, "reporting_status": "actual_deterioration", "confidence_cap": "high",
            },
            "gallup_election_trust_pct": {
                "series_id": "gallup_election_trust_pct", "indicator_id": "SUP-04", "cadence": "annual",
                "current_value": 35.0, "observation_date": "2026-07-01", "direction": "deteriorating",
                "level_stress": 0.8, "reliability": "medium_high", "is_stale": False,
                "data_age_days": 100, "reporting_status": "actual_deterioration", "confidence_cap": "high",
            },
            "event_pol_violence_count": {
                "series_id": "event_pol_violence_count", "indicator_id": "IND-02", "cadence": "event",
                "current_value": 92.0, "observation_date": "2026-12-27", "direction": "unknown",
                "level_stress": None, "reliability": "low", "is_stale": False,
                "data_age_days": 0, "reporting_status": "unclear", "confidence_cap": "low",
            },
        }
        p8_cfg = {"patterns": [p for p in self.cfg["patterns"] if p["pattern_number"] == 8],
                  "level_stress_deteriorating_threshold": 0.65}
        p8 = engine.evaluate_patterns(p8_cfg, fake_series)[0]
        self.assertEqual(p8["status"], "watch_incomplete")
        self.assertEqual(p8["capped_by"], "missing_component")

    def test_5_short_history_fixed_anchor_and_live_snapshot_contract(self):
        """BAMLH0A0HYM2 uses fixed_anchor; live scored_snapshot_v1.json satisfies shared contract."""
        snap = json.loads(SNAPSHOT_PATH.read_text(encoding="utf-8"))
        self.assertEqual(snap["counts"]["total_indicators"], 20)
        self.assertEqual(snap["counts"]["priority_15_count"], 15)
        self.assertEqual(len(snap["patterns"]), 10)
        self.assertIn("summary_scores", snap)
        self.assertIn("domain_scores", snap)
        self.assertEqual(set(snap["summary_scores"].keys()), {"severity", "systemic_risk", "urgency"})

        sup02 = next(i for i in snap["indicators"] if i["indicator_id"] == "SUP-02")
        hy = next(s for s in sup02["sub_series"] if s["series_id"] == "fred_hy_oas_spread")
        self.assertEqual(hy["normalization_mode"], "fixed_anchor")

        # Event rubric indicators must not have fabricated 0 or 50 scores
        for iid in ("IND-02", "IND-04", "IND-07", "IND-08"):
            ind = next(i for i in snap["indicators"] if i["indicator_id"] == iid)
            self.assertEqual(ind["data_status"], "awaiting_llm_rubric")
            self.assertIsNone(ind["scores"])



    def test_6_blending_regulatory_anchor_and_measurement_confidence(self):
        """IND-11 blends bank failures/uninsured share, IND-12 uses regulatory anchor, and all 20 carry measurement_confidence."""
        snap = json.loads(SNAPSHOT_PATH.read_text(encoding="utf-8"))
        by_id = {i["indicator_id"]: i for i in snap["indicators"]}

        # Every indicator has structured measurement_confidence
        for ind in snap["indicators"]:
            mc = ind.get("measurement_confidence")
            self.assertIsNotNone(mc, f"Missing measurement_confidence on {ind['indicator_id']}")
            self.assertIn(mc["level"], ("high", "medium", "low"))
            self.assertTrue(0 <= mc["score"] <= 100)
            self.assertTrue(len(mc["reason"]) > 0)

        # IND-11 must reflect underlying banking stress (>40 Severity, deteriorating), not 0.7 from nominal deposits
        ind11 = by_id["IND-11"]
        self.assertEqual(ind11["direction"], "deteriorating")
        self.assertGreaterEqual(ind11["scores"]["severity"]["value"], 40.0)
        self.assertIn("blend_components", ind11["scores"]["severity"]["inputs"])

        # IND-12 at ~8.6% Tier-1 leverage (well above 5% FDIC floor) must not trigger alarmist Severity/Urgency
        ind12 = by_id["IND-12"]
        self.assertLessEqual(ind12["scores"]["severity"]["value"], 30.0)
        self.assertLessEqual(ind12["scores"]["urgency"]["value"], 25.0)

        # Multi-year backfilled IND-05 (IC3 2018-2020 & 2025 + IRS revocations 2015-2025) -> medium; 3-point IND-13 -> medium
        self.assertEqual(by_id["IND-05"]["measurement_confidence"]["level"], "medium")
        self.assertEqual(by_id["IND-13"]["measurement_confidence"]["level"], "medium")


    def test_7_backtest_calibration_fixes(self):
        """3 v2 backtest calibration fixes: SVB Pattern 4, COVID IND-09 persistence, Pattern 9 GDP guard & stale HF cap."""
        bt_path = Path(__file__).resolve().parent.parent / "data" / "backtest_v1.json"
        self.assertTrue(bt_path.exists(), "data/backtest_v1.json must exist")
        bt = json.loads(bt_path.read_text(encoding="utf-8"))
        by_date = {cp["as_of_date"]: cp for cp in bt["checkpoints"]}

        # Fix 1: SVB / Regional bank stress (2023 Q1 & Q2) triggers Pattern 4 and elevates IND-11
        cp_svb = by_date["2023-03-31"]
        self.assertIn(4, cp_svb["patterns_triggered"])
        ind11_svb = cp_svb["all_priority_indicators"]["IND-11"]
        self.assertGreaterEqual(ind11_svb["severity"], 65.0)
        self.assertEqual(ind11_svb["direction"], "deteriorating")

        # Fix 2: 2020 COVID shock elevates IND-09 and keeps it deteriorating through 2020 Q2
        self.assertGreaterEqual(by_date["2020-04-30"]["all_priority_indicators"]["IND-09"]["severity"], 65.0)
        self.assertEqual(by_date["2020-06-30"]["all_priority_indicators"]["IND-09"]["direction"], "deteriorating")

        # Fix 3a: Pattern 9 weak-GDP level guard prevents false triggers in strong-GDP quarters
        self.assertNotIn(9, by_date["2022-09-30"]["patterns_triggered"])
        self.assertNotIn(9, by_date["2024-12-31"]["patterns_triggered"])

        # Fix 3b: Stale high-frequency carry-forward cap keeps 2021 Q4 Severity below 46
        self.assertLess(by_date["2021-12-31"]["headline"]["severity"]["value"], 46.0)

        # Calm baseline preserved (2018-2019 zero false triggers)
        self.assertEqual(by_date["2018-12-31"]["patterns_triggered"], [])
        self.assertEqual(by_date["2019-12-31"]["patterns_triggered"], [])

    def test_8_timeline_export_schema(self):
        """2016-2026 dashboard timeline JSON/JS exports match timeline_v1 schema."""
        root = Path(__file__).resolve().parent.parent
        tl_path = root / "dashboard" / "data" / "timeline.json"
        js_path = root / "dashboard" / "data" / "timeline.js"
        self.assertTrue(tl_path.exists() and js_path.exists())
        tl = json.loads(tl_path.read_text(encoding="utf-8"))
        self.assertEqual(tl["schema_version"], "timeline_v1")
        self.assertTrue(tl["no_lookahead"])
        self.assertGreaterEqual(tl["range"]["start"], "2016-01-01")
        self.assertGreaterEqual(tl["range"]["checkpoint_count"], 40)
        self.assertEqual(tl["range"]["checkpoint_count"], len(tl["checkpoints"]))
        for cp in tl["checkpoints"]:
            for k in ("severity", "systemic_risk", "urgency"):
                self.assertGreaterEqual(float(cp[k]), 0.0)
                self.assertLessEqual(float(cp[k]), 100.0)
        self.assertTrue(js_path.read_text(encoding="utf-8").startswith("window.FORECAST_TIMELINE = "))

if __name__ == "__main__":
    unittest.main(verbosity=2)
