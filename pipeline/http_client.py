"""HTTP client with retry/backoff, ETag/Last-Modified caching, and SHA-256 hashing."""

import hashlib
import json
import os
import time
from pathlib import Path
from typing import Optional, Tuple

import requests

CACHE_DIR = Path(__file__).resolve().parent.parent / "data" / "cache"
MANIFEST_PATH = CACHE_DIR / "cache_manifest.json"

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
            return json.loads(MANIFEST_PATH.read_text())
        except Exception:
            return {}
    return {}


def _save_manifest(manifest: dict) -> None:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2, sort_keys=True))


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
                time.sleep(backoff * (2 ** attempt))
                continue
            resp.raise_for_status()
            raw = resp.content
            return raw, sha256_bytes(raw), resp.status_code
        except Exception as exc:
            last_err = exc
            if attempt < retries - 1:
                time.sleep(backoff * (2 ** attempt))
    raise RuntimeError(f"Failed to fetch {url} after {retries} attempts: {last_err}")


def fetch_cached_file(
    url: str,
    cache_filename: str,
    *,
    max_age_hours: float = 168.0,
    timeout: int = 60,
) -> Tuple[Path, str, bool]:
    """
    Download or reuse a cached file under data/cache/ using ETag/Last-Modified and max_age.
    Returns (local_path, sha256_hex, used_cache).
    """
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    local_path = CACHE_DIR / cache_filename
    manifest = _load_manifest()
    entry = manifest.get(cache_filename, {})

    if local_path.exists():
        mtime_age_hours = (time.time() - local_path.stat().st_mtime) / 3600.0
        if mtime_age_hours <= max_age_hours:
            file_hash = entry.get("sha256") or sha256_file(local_path)
            if not entry.get("sha256"):
                manifest[cache_filename] = {
                    "url": url,
                    "sha256": file_hash,
                    "cached_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                }
                _save_manifest(manifest)
            return local_path, file_hash, True

    # Conditional GET if we have ETag or Last-Modified
    hdrs = dict(DEFAULT_HEADERS)
    if local_path.exists():
        if entry.get("etag"):
            hdrs["If-None-Match"] = entry["etag"]
        if entry.get("last_modified"):
            hdrs["If-Modified-Since"] = entry["last_modified"]

    try:
        resp = requests.get(url, headers=hdrs, timeout=timeout, stream=True)
        if resp.status_code == 304 and local_path.exists():
            os.utime(local_path, None)
            file_hash = entry.get("sha256") or sha256_file(local_path)
            return local_path, file_hash, True
        resp.raise_for_status()
        tmp_path = local_path.with_suffix(local_path.suffix + ".tmp")
        h = hashlib.sha256()
        with open(tmp_path, "wb") as f:
            for chunk in resp.iter_content(chunk_size=1 << 20):
                if chunk:
                    f.write(chunk)
                    h.update(chunk)
        tmp_path.replace(local_path)
        file_hash = h.hexdigest()
        manifest[cache_filename] = {
            "url": url,
            "sha256": file_hash,
            "etag": resp.headers.get("ETag"),
            "last_modified": resp.headers.get("Last-Modified"),
            "cached_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }
        _save_manifest(manifest)
        return local_path, file_hash, False
    except Exception:
        if local_path.exists():
            file_hash = entry.get("sha256") or sha256_file(local_path)
            return local_path, file_hash, True
        raise
