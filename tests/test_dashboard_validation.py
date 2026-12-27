import json
import tempfile
import unittest
from pathlib import Path

from dashboard.validate_bundle import validate_bundle


class DashboardBundleValidationTests(unittest.TestCase):
    def write_bundle(self, root: Path, *, score=50, js_matches=True, dates=None):
        latest = {
            "snapshot": {
                "schema_version": "1.0", "snapshot_id": "snap_test", "generated_at": "2026-01-01T00:00:00Z",
                "indicators": [{"indicator_id": "IND-01", "scores": {
                    "severity": {"value": score}, "systemic_risk": {"value": 40}, "urgency": {"value": 20}
                }}],
                "patterns": [], "summary_scores": {}
            },
            "forecast": {"validation_report": {"passed": True}}
        }
        timeline_dates = dates if dates is not None else ["2025-01-01", "2026-01-01"]
        checkpoints = [{"date": item, "severity": 50, "systemic_risk": 40, "urgency": 20} for item in timeline_dates]
        timeline = {
            "schema_version": "timeline_v1", "no_lookahead": True,
            "range": {"checkpoint_count": len(checkpoints)}, "checkpoints": checkpoints
        }
        root.mkdir(parents=True, exist_ok=True)
        (root / "latest.json").write_text(json.dumps(latest), encoding="utf-8")
        latest_payload = latest if js_matches else {"snapshot": {}, "forecast": {}}
        (root / "latest.js").write_text(
            "window.__DASHBOARD_DATA__ = " + json.dumps(latest_payload) + ";\n", encoding="utf-8"
        )
        (root / "timeline.json").write_text(json.dumps(timeline), encoding="utf-8")
        (root / "timeline.js").write_text(
            "window.FORECAST_TIMELINE = " + json.dumps(timeline) + ";\n", encoding="utf-8"
        )

    def test_accepts_valid_bundle(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.write_bundle(root)
            self.assertEqual(validate_bundle(root), [])

    def test_detects_json_javascript_mismatch(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.write_bundle(root, js_matches=False)
            self.assertTrue(any("differs from" in error for error in validate_bundle(root)))

    def test_rejects_out_of_range_score(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.write_bundle(root, score=101)
            self.assertTrue(any("must be in [0, 100]" in error for error in validate_bundle(root)))

    def test_rejects_unsorted_timeline(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.write_bundle(root, dates=["2026-01-01", "2025-01-01"])
            self.assertTrue(any("sorted by date" in error for error in validate_bundle(root)))

    def test_rejects_incorrect_timeline_count(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.write_bundle(root)
            timeline = json.loads((root / "timeline.json").read_text(encoding="utf-8"))
            timeline["range"]["checkpoint_count"] = 99
            (root / "timeline.json").write_text(json.dumps(timeline), encoding="utf-8")
            (root / "timeline.js").write_text(
                "window.FORECAST_TIMELINE = " + json.dumps(timeline) + ";\n", encoding="utf-8"
            )
            self.assertTrue(any("checkpoint_count" in error for error in validate_bundle(root)))


if __name__ == "__main__":
    unittest.main(verbosity=2)
