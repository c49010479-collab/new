"""Regression tests for evidence-first event ingestion and storage."""
import json
import sqlite3
import unittest

from pipeline.adapters.events import _candidate_tags, _event_row
from pathlib import Path
import tempfile

from pipeline.schema import init_db, upsert_events


class EventEvidenceTests(unittest.TestCase):
    def _connection(self):
        conn = sqlite3.connect(":memory:")
        conn.executescript("""
            CREATE TABLE events (
                event_id TEXT PRIMARY KEY, source TEXT NOT NULL,
                published_date TEXT NOT NULL, title TEXT NOT NULL,
                url TEXT NOT NULL, summary TEXT, indicator_tags TEXT NOT NULL,
                retrieved_at TEXT NOT NULL, source_hash TEXT NOT NULL,
                event_date TEXT, candidate_tags TEXT NOT NULL DEFAULT '[]',
                classification_status TEXT NOT NULL DEFAULT 'unreviewed'
            );
        """)
        return conn

    def test_keyword_matches_are_candidates_not_verified_tags(self):
        candidates = _candidate_tags("A threat against an election worker")
        self.assertEqual(candidates, ["IND-02"])
        row = _event_row(
            "evt_1", "doj", "2026-01-02", None, "Example",
            "https://example.org", "Unverified report", candidates,
            "2026-01-03T00:00:00Z", "a" * 64,
        )
        self.assertEqual(json.loads(row[7]), [])
        self.assertEqual(json.loads(row[8]), ["IND-02"])
        self.assertEqual(row[9], "unreviewed")

    def test_unmatched_text_has_no_default_indicator(self):
        self.assertEqual(_candidate_tags("Routine budget announcement"), [])

    def test_event_upsert_persists_review_metadata(self):
        conn = self._connection()
        row = _event_row(
            "evt_2", "gdelt", "2026-01-03", "2026-01-02", "GDELT record",
            "https://example.org/story", "Machine-coded discovery record",
            ["IND-02"], "2026-01-03T00:00:00Z", "b" * 64,
        )
        upsert_events(conn, [row])
        saved = conn.execute(
            "SELECT event_date, indicator_tags, candidate_tags, classification_status "
            "FROM events WHERE event_id='evt_2'"
        ).fetchone()
        self.assertEqual(saved[0], "2026-01-02")
        self.assertEqual(json.loads(saved[1]), [])
        self.assertEqual(json.loads(saved[2]), ["IND-02"])
        self.assertEqual(saved[3], "unreviewed")
        conn.close()

    def test_schema_migration_adds_event_review_columns(self):
        with tempfile.TemporaryDirectory() as tmp:
            db_path = Path(tmp) / "research.db"
            conn = init_db(db_path)
            columns = {row[1] for row in conn.execute("PRAGMA table_info(events)")}
            self.assertTrue({"event_date", "candidate_tags", "classification_status"} <= columns)
            conn.close()

    def test_legacy_event_tuple_remains_compatible(self):
        conn = self._connection()
        legacy = (
            "evt_legacy", "doj", "2026-01-01", "Title", "https://example.org",
            "Summary", "[]", "2026-01-02T00:00:00Z", "c" * 64,
        )
        upsert_events(conn, [legacy])
        status = conn.execute(
            "SELECT classification_status, candidate_tags FROM events "
            "WHERE event_id='evt_legacy'"
        ).fetchone()
        self.assertEqual(status, ("unreviewed", "[]"))
        conn.close()


if __name__ == "__main__":
    unittest.main()
