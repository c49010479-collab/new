import hashlib
import json
import tempfile
import time
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

import requests

from pipeline import http_client


class CachedHttpClientTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.cache_dir = Path(self.temp_dir.name) / "cache"
        self.cache_dir.mkdir()
        self.manifest_path = self.cache_dir / "cache_manifest.json"
        self.cache_patch = patch.object(http_client, "CACHE_DIR", self.cache_dir)
        self.manifest_patch = patch.object(http_client, "MANIFEST_PATH", self.manifest_path)
        self.cache_patch.start()
        self.manifest_patch.start()

    def tearDown(self):
        self.cache_patch.stop()
        self.manifest_patch.stop()
        self.temp_dir.cleanup()

    def write_cache(self, content=b"cached", *, url="https://example.test/data", age_hours=48):
        path = self.cache_dir / "source.json"
        path.write_bytes(content)
        old_time = time.time() - age_hours * 3600
        import os
        os.utime(path, (old_time, old_time))
        self.manifest_path.write_text(json.dumps({
            "source.json": {"url": url, "sha256": hashlib.sha256(content).hexdigest(), "etag": '"v1"'}
        }), encoding="utf-8")
        return path

    def failed_request(self, *args, **kwargs):
        raise requests.ConnectionError("offline")

    def test_reuses_fresh_verified_cache_without_network(self):
        path = self.write_cache(age_hours=1)
        with patch.object(http_client.requests, "get", side_effect=self.failed_request) as get:
            result_path, digest, used_cache = http_client.fetch_cached_file(
                "https://example.test/data", "source.json", max_age_hours=24
            )
        self.assertEqual(result_path, path)
        self.assertEqual(digest, hashlib.sha256(b"cached").hexdigest())
        self.assertTrue(used_cache)
        get.assert_not_called()

    def test_uses_verified_stale_cache_within_limit(self):
        path = self.write_cache(age_hours=48)
        with patch.object(http_client.requests, "get", side_effect=self.failed_request):
            result_path, digest, used_cache = http_client.fetch_cached_file(
                "https://example.test/data", "source.json", max_age_hours=1, max_stale_hours=72
            )
        self.assertEqual(result_path, path)
        self.assertEqual(digest, hashlib.sha256(b"cached").hexdigest())
        self.assertTrue(used_cache)

    def test_fails_closed_when_stale_cache_exceeds_limit(self):
        self.write_cache(age_hours=96)
        with patch.object(http_client.requests, "get", side_effect=self.failed_request):
            with self.assertRaisesRegex(RuntimeError, "maximum stale age"):
                http_client.fetch_cached_file(
                    "https://example.test/data", "source.json", max_age_hours=1, max_stale_hours=72
                )

    def test_does_not_use_cache_for_a_different_url(self):
        self.write_cache(url="https://example.test/old")
        with patch.object(http_client.requests, "get", side_effect=self.failed_request):
            with self.assertRaises(requests.ConnectionError):
                http_client.fetch_cached_file(
                    "https://example.test/new", "source.json", max_age_hours=168
                )

    def test_rejects_corrupted_cache_digest(self):
        self.write_cache()
        (self.cache_dir / "source.json").write_bytes(b"tampered")
        with patch.object(http_client.requests, "get", side_effect=self.failed_request):
            with self.assertRaises(requests.ConnectionError):
                http_client.fetch_cached_file(
                    "https://example.test/data", "source.json", max_age_hours=168
                )

    def test_rejects_symlink_cache_file(self):
        outside = Path(self.temp_dir.name) / "outside.json"
        outside.write_text("outside", encoding="utf-8")
        (self.cache_dir / "source.json").symlink_to(outside)
        with self.assertRaisesRegex(ValueError, "symbolic link"):
            http_client.fetch_cached_file("https://example.test/data", "source.json")

    def test_downloads_and_records_digest(self):
        response = Mock()
        response.status_code = 200
        response.headers = {"ETag": '"v2"', "Last-Modified": "Mon, 01 Jan 2024 00:00:00 GMT"}
        response.iter_content.return_value = [b"fresh", b"-data"]
        response.raise_for_status.return_value = None
        with patch.object(http_client.requests, "get", return_value=response):
            path, digest, used_cache = http_client.fetch_cached_file(
                "https://example.test/data", "source.json"
            )
        self.assertEqual(path.read_bytes(), b"fresh-data")
        self.assertEqual(digest, hashlib.sha256(b"fresh-data").hexdigest())
        self.assertFalse(used_cache)
        entry = json.loads(self.manifest_path.read_text(encoding="utf-8"))["source.json"]
        self.assertEqual(entry["sha256"], digest)
        self.assertEqual(entry["url"], "https://example.test/data")
        self.assertFalse(path.with_suffix(".json.tmp").exists())

    def test_rejects_cache_path_traversal(self):
        with self.assertRaises(ValueError):
            http_client.fetch_cached_file("https://example.test/data", "../outside.json")


if __name__ == "__main__":
    unittest.main(verbosity=2)
