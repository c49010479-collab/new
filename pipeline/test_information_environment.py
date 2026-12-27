"""Schema contract tests for the claim-evidence research layer."""
import sqlite3
import unittest

from pipeline.schema import DDL


class InformationEnvironmentSchemaTests(unittest.TestCase):
    def test_information_environment_tables_exist(self):
        conn = sqlite3.connect(":memory:")
        conn.executescript(DDL)
        tables = {
            row[0] for row in conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table'"
            )
        }
        self.assertTrue({
            "claim_sources", "claims", "claim_evidence",
            "claim_assessments", "narrative_metrics",
        } <= tables)
        conn.close()

    def test_claim_evidence_requires_existing_claim(self):
        conn = sqlite3.connect(":memory:")
        conn.execute("PRAGMA foreign_keys=ON")
        conn.executescript(DDL)
        with self.assertRaises(sqlite3.IntegrityError):
            conn.execute(
                """INSERT INTO claim_evidence
                   (evidence_id, claim_id, url, evidence_type, stance, retrieved_at)
                   VALUES ('e1', 'missing-claim', 'https://example.org',
                           'independent_reporting', 'supports', '2026-12-27T00:00:00Z')"""
            )
        conn.close()

    def test_claim_assessment_score_is_ordinal_integer(self):
        conn = sqlite3.connect(":memory:")
        conn.executescript(DDL)
        conn.execute(
            """INSERT INTO claims
               (claim_id, cluster_id, normalized_claim, claim_type, first_seen_at)
               VALUES ('c1', 'cluster1', 'Testable proposition', 'factual',
                       '2026-12-27T00:00:00Z')"""
        )
        conn.execute(
            """INSERT INTO claim_assessments
               (assessment_id, claim_id, assessed_at, rubric_version,
                evidence_strength, reviewer_type, rationale)
               VALUES ('a1', 'c1', '2026-12-27T00:00:00Z', 'v1',
                       80, 'human', 'Test rationale')"""
        )
        value = conn.execute(
            "SELECT evidence_strength FROM claim_assessments WHERE assessment_id='a1'"
        ).fetchone()[0]
        self.assertEqual(value, 80)
        conn.close()


if __name__ == "__main__":
    unittest.main()
