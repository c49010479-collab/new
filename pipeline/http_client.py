"""HTTP client with retry/backoff, bounded and integrity-checked cache fallback."""

import hashlib
import json
import logging
import os
import time
from pathlib import Path
from typing import Optional, Tuple

import requests

CACHE_DIR = Path(__file__).resolve().parent.parent / "data" / "cache"
MANIFEST_PATH = CACHE_DIR / "cache_manifest.json"
logger = logging.getLogger(__name__)

DEFAULT_HEADERS = {
    "User-Agent": "ForecastLLM-DataSignals/1.0 (US Public Data Pipeline; contact=local)",
    "Accept": "*/*",
}


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _load_manifest() -> dict:
    if MANIFEST_PATH.exists():
        try:
            manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
            if isinstance(manifest, dict):
                return manifest
            logger.warning("Cache manifest has an invalid structure; rebuilding metadata")
        except (OSError, json.JSONDecodeError):
            logger.warning("Cache manifest is unreadable; rebuilding metadata")
    return {}


def _save_manifest(manifest: dict) -> None:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, sort_keys=True), encoding="utf-8")


def fetch_url(
    url: str,
    *,
    method: str = "GET",
    json_body: Optional[dict] = None,
    timeout: int = 30,
    retries: int = 3,
    backoff: float = 1.5,
    headers: Optional[dict] = None,
) -> Tuple[bytes, str, int]:
    """Fetch URL with exponential backoff. Returns (content_bytes, sha256_hex, status_code)."""
    if retries < 1:
        raise ValueError("retries must be at least 1")
    hdrs = dict(DEFAULT_HEADERS)
    if headers:
        hdrs.update(headers)
    last_err = None
    for attempt in range(retries):
        try:
            if method.upper() == "POST":
                resp = requests.post(url, json=json_body, headers=hdrs, timeout=timeout)
            else:
                resp = requests.get(url, headers=hdrs, timeout=timeout)
            if resp.status_code == 429 or resp.status_code >= 500:
                last_err = RuntimeError(f"HTTP {resp.status_code} for {url}")
                if attempt < retries - 1:
                    time.sleep(backoff * (2 ** attempt))
                continue
            resp.raise_for_status()
            raw = resp.content
            return raw, sha256_bytes(raw), resp.status_code
        except Exception as exc:
            last_err = exc
            if attempt < retries - 1:
                time.sleep(backoff * (2 ** attempt))
    raise RuntimeError(f"Failed to fetch {url} after {retries} attempts: {last_err}") from last_err


def fetch_cached_file(
    url: str,
    cache_filename: str,
    *,
    max_age_hours: float = 168.0,
    max_stale_hours: Optional[float] = None,
    timeout: int = 60,
) -> Tuple[Path, str, bool]:
    """
    Download or reuse a cache entry only when its URL and SHA-256 match.

    Fresh entries are reused for max_age_hours. On refresh failure, verified
    stale data may be used only up to max_stale_hours. The default stale limit
    is the greater of 30 days and the requested freshness window. Entries with
    a different URL, invalid digest, or unsafe filesystem path are never used.
    """
    if (
        not cache_filename
        or Path(cache_filename).name != cache_filename
        or "/" in cache_filename
        or "\\" in cache_filename
        or cache_filename in {".", ".."}
    ):
        raise ValueError("cache_filename must be a plain filename inside the cache directory")
    if max_age_hours < 0:
        raise ValueError("max_age_hours must be >= 0")
    if max_stale_hours is None:
        max_stale_hours = max(720.0, max_age_hours)
    if max_stale_hours < max_age_hours:
        raise ValueError("max_stale_hours must be >= max_age_hours")

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    local_path = CACHE_DIR / cache_filename
    if local_path.is_symlink():
        raise ValueError("cache file must not be a symbolic link")
    if local_path.exists() and local_path.resolve().parent != CACHE_DIR.resolve():
        raise ValueError("cache file resolves outside the cache directory")

    manifest = _load_manifest()
    entry = manifest.get(cache_filename, {})
    if not isinstance(entry, dict):
        entry = {}

    cache_usable = False
    file_hash = None
    if local_path.is_file() and entry.get("url") == url:
        actual_hash = sha256_file(local_path)
        expected_hash = entry.get("sha256")
        if expected_hash and actual_hash != expected_hash:
            logger.warning("Cached source %s failed SHA-256 verification; discarding cache entry", cache_filename)
        else:
            cache_usable = True
            file_hash = actual_hash
            if not expected_hash:
                entry["sha256"] = actual_hash
                manifest[cache_filename] = entry
                _save_manifest(manifest)

    if cache_usable:
        age_hours = max(0.0, (time.time() - local_path.stat().st_mtime) / 3600.0)
        if age_hours <= max_age_hours:
            return local_path, file_hash, True

    hdrs = dict(DEFAULT_HEADERS)
    if cache_usable:
        if entry.get("etag"):
            hdrs["If-None-Match"] = entry["etag"]
        if entry.get("last_modified"):
            hdrs["If-Modified-Since"] = entry["last_modified"]

    try:
        resp = requests.get(url, headers=hdrs, timeout=timeout, stream=True)
        if resp.status_code == 304:
            if not cache_usable:
                raise RuntimeError("Server returned 304 but no verified cache entry is available")
            os.utime(local_path, None)
            return local_path, file_hash, True
        resp.raise_for_status()
        tmp_path = local_path.with_suffix(local_path.suffix + ".tmp")
        h = hashlib.sha256()
        try:
            with open(tmp_path, "wb") as f:
                for chunk in resp.iter_content(chunk_size=1 << 20):
                    if chunk:
                        f.write(chunk)
                        h.update(chunk)
            tmp_path.replace(local_path)
        finally:
            if tmp_path.exists():
                tmp_path.unlink()
        file_hash = h.hexdigest()
        manifest[cache_filename] = {
            "url": url, "sha256": file_hash,
            "etag": resp.headers.get("ETag"),
            "last_modified": resp.headers.get("Last-Modified"),
            "cached_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }
        _save_manifest(manifest)
        return local_path, file_hash, False
    except Exception as exc:
        if cache_usable:
            age_hours = max(0.0, (time.time() - local_path.stat().st_mtime) / 3600.0)
            if age_hours <= max_stale_hours:
                logger.warning(
                    "Source refresh failed; using verified stale cache %s (%.1f hours old; limit %.1f): %s",
                    cache_filename, age_hours, max_stale_hours, exc,
                )
                return local_path, file_hash, True
            raise RuntimeError(
                f"Source refresh failed and cached file {cache_filename} is "
                f"{age_hours:.1f} hours old (maximum stale age {max_stale_hours:.1f} hours)"
            ) from exc
        raise
