"""Unit tests for the supplemental intelligence analysis layer."""

import unittest
from datetime import date

from intelligence.analysis import attention_summary, lagged_correlations


class TestAttentionSummary(unittest.TestCase):
    def test_detects_elevated_recent_attention(self):
        points = []
        for day in range(1, 31):
            points.append({"date": f"2026-01-{day:02d}", "value": 2})
        for day in range(1, 29):
            points.append({"date": f"2026-02-{day:02d}", "value": 8})
        result = attention_summary(points, recent_days=28, baseline_days=31, minimum_points=6)
        self.assertEqual(result["status"], "ok")
        self.assertGreater(result["z_score"], 0)

    def test_insufficient_baseline_is_explicit(self):
        result = attention_summary(
            [{"date": "2026-01-01", "value": 1},
             {"date": "2026-01-02", "value": 2}],
            recent_days=1, baseline_days=30, minimum_points=6,
        )
        self.assertEqual(result["status"], "insufficient_baseline")
        self.assertIsNone(result["z_score"])

    def test_zero_variance_does_not_divide_by_zero(self):
        points = [{"date": f"2026-01-{day:02d}", "value": 3} for day in range(1, 31)]
        points += [{"date": f"2026-02-{day:02d}", "value": 3} for day in range(1, 29)]
        result = attention_summary(points, recent_days=28, baseline_days=31, minimum_points=6)
        self.assertEqual(result["status"], "zero_variance_baseline")
        self.assertIsNone(result["z_score"])


class TestLaggedCorrelations(unittest.TestCase):
    def test_correlates_aligned_news_and_indicator_changes(self):
        indicator = [
            {"date": f"2025-{month:02d}-01", "value": float(month)}
            for month in range(1, 9)
        ]
        news = [
            {"date": f"2025-{month:02d}-01", "value": float(month)}
            for month in range(1, 9)
        ]
        results = lagged_correlations(indicator, news, lag_days=[0], minimum_pairs=6)
        self.assertEqual(results[0]["status"], "exploratory")
        self.assertAlmostEqual(results[0]["pearson_r"], 1.0)

    def test_insufficient_pairs_is_not_reported_as_zero_correlation(self):
        results = lagged_correlations(
            [{"date": "2025-01-01", "value": 1}, {"date": "2025-02-01", "value": 2}],
            [{"date": "2025-02-01", "value": 1}],
            lag_days=[0], minimum_pairs=6,
        )
        self.assertEqual(results[0]["status"], "insufficient_pairs")
        self.assertIsNone(results[0]["pearson_r"])


if __name__ == "__main__":
    unittest.main()
