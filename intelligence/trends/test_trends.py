"""Tests for Google Trends CSV ingestion and attention metrics."""
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

from intelligence.trends.client import load_trends_csv
from intelligence.trends.analysis import attention_dynamics


class TestTrendsCsv(unittest.TestCase):
    def test_reads_standard_export_with_metadata_and_bom(self):
        content = """\ufeffCategory: All categories
Search term: test
Week,test
2025-01-05,12
2025-01-12,<1
"""
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "test.csv"
            path.write_text(content, encoding="utf-8")
            points, digest = load_trends_csv(path)
        self.assertEqual(len(digest), 64)
        self.assertEqual(points[0]["value"], 12.0)
        self.assertEqual(points[1]["value"], 0.5)

    def test_rejects_unrecognized_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "bad.csv"
            path.write_text("hello,world\n", encoding="utf-8")
            with self.assertRaises(ValueError):
                load_trends_csv(path)


class TestTrendsDynamics(unittest.TestCase):
    def test_detects_acceleration_and_persistence(self):
        start = date(2025, 1, 5)
        points = [
            {"date": (start + timedelta(days=7 * i)).isoformat(),
             "value": 10.0 if i < 16 else 30.0}
            for i in range(20)
        ]
        result = attention_dynamics(points)
        self.assertEqual(result["status"], "ok")
        self.assertGreater(result["acceleration_pct"], 0)
        self.assertGreater(result["elevated_periods"], 0)

    def test_insufficient_history_is_explicit(self):
        result = attention_dynamics([{"date": "2025-01-01", "value": 10}])
        self.assertEqual(result["status"], "insufficient_history")


if __name__ == "__main__":
    unittest.main()
