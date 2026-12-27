"""Main Layer 3 orchestrator: normalizes snapshot, runs fallback or live LLM, validates, persists, and bundles."""

from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Optional

from .confidence import apply_confidence_caps
from .config import LLMConfig
from .fallback import DISCLAIMER, generate_deterministic_forecast
from .prompts import FORECAST_OUTPUT_SCHEMA, FORECAST_SYSTEM_PROMPT, build_repair_payload
from .providers import ProviderError, build_provider
from .resolver import build_forecast_track_record
from .rubrics import ensure_layer3_tables, seed_rubric_versions
from .validator import validate_forecast


def normalize_snapshot(raw: Dict[str, Any]) -> Dict[str, Any]:
    """Normalize minor schema aliases between Step 2 snapshot_v1.json and Step 3 scored_snapshot_v1.json."""
    snap = dict(raw)
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    snap.setdefault("schema_version", "1.0.0")
    snap.setdefault("generated_at", now_iso)
    snap.setdefault("snapshot_id", f"snap_{snap['generated_at']}")
    snap.setdefault("scope", "US")
    snap.setdefault("watchlist_mode", "priority_15")
    snap.setdefault("patterns", [])

    # Normalize verified_excerpts / recent_events
    if "verified_excerpts" not in snap and "recent_events" in snap:
        snap["verified_excerpts"] = [
            {
                "excerpt_id": ev.get("event_id") or ev.get("excerpt_id"),
                "source_type": ev.get("source") or ev.get("source_type", "unknown"),
                "title": ev.get("title", ""),
                "published_at": ev.get("published_date") or ev.get("published_at", ""),
                "url": ev.get("url", ""),
                "excerpt_text": ev.get("summary") or ev.get("excerpt_text") or ev.get("title", ""),
                "related_indicator_ids": ev.get("indicator_tags") or ev.get("related_indicator_ids") or [],
                "reliability": "low" if ev.get("source") == "gdelt" else "medium",
                "content_hash": ev.get("source_hash", ""),
            }
            for ev in snap.get("recent_events", [])
        ]

    # Normalize indicators & sub_series aliases
    norm_inds = []
    for ind in snap.get("indicators", []):
        ni = dict(ind)
        ni["reliability"] = str(ni.get("reliability", "medium")).lower().replace("-", "_").replace(" ", "_")
        ni.setdefault("reporting_status", ni.get("reporting_flag", "actual_deterioration"))
        if ni.get("source_class") == "event_rubric" and ni.get("current_value") is None and not ni.get("scores"):
            ni.setdefault("data_status", "awaiting_llm_rubric")
        else:
            ni.setdefault("data_status", "ok")
        sub = ni.get("sub_series") if "sub_series" in ni else ni.get("series", [])
        norm_sub = []
        for ss in sub:
            ns = dict(ss)
            if "label" not in ns and "name" in ns:
                ns["label"] = ns["name"]
            if "observation_date" not in ns and "current_date" in ns:
                ns["observation_date"] = ns["current_date"]
            if "worse_direction" not in ns and "bad_direction" in ns:
                ns["worse_direction"] = "higher" if str(ns["bad_direction"]).lower() in ("up", "higher") else "lower"
            if "history_points" not in ns and "sparkline" in ns:
                ns["history_points"] = ns["sparkline"]
            norm_sub.append(ns)
        ni["sub_series"] = norm_sub
        norm_inds.append(ni)
    snap["indicators"] = norm_inds
    return snap


def load_prior_forecasts(db_path: str | Path, limit: int = 10) -> list[Dict[str, Any]]:
    path = Path(db_path)
    if not path.exists():
        return []
    with sqlite3.connect(str(path)) as conn:
        ensure_layer3_tables(conn)
        rows = conn.execute(
            "SELECT output_json FROM forecast_runs WHERE validation_passed = 1 ORDER BY generated_at DESC LIMIT ?",
            (max(1, int(limit)),),
        ).fetchall()
        results: list[Dict[str, Any]] = []
        for (raw_json,) in rows:
            try:
                results.append(json.loads(raw_json))
            except json.JSONDecodeError:
                continue
        return results


def load_latest_prior_forecast(db_path: str | Path) -> Optional[Dict[str, Any]]:
    priors = load_prior_forecasts(db_path, limit=1)
    return priors[0] if priors else None


def save_forecast_run(db_path: str | Path, forecast: Dict[str, Any]) -> None:
    path = Path(db_path)
    if not path.exists():
        return
    meta = forecast.get("provider_meta") or {}
    val_rep = forecast.get("validation_report") or {}
    with sqlite3.connect(str(path)) as conn:
        ensure_layer3_tables(conn)
        conn.execute(
            """
            INSERT OR REPLACE INTO forecast_runs (
                forecast_id, snapshot_id, generated_at, generation_mode,
                provider, model, prompt_version, validation_passed, output_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                forecast["forecast_id"],
                forecast["snapshot_id"],
                forecast["generated_at"],
                forecast.get("generation_mode", "deterministic_fallback"),
                meta.get("provider", "none"),
                meta.get("model"),
                meta.get("prompt_version", "forecast_prompt_v1.0.0"),
                1 if val_rep.get("passed") else 0,
                json.dumps(forecast, ensure_ascii=False),
            ),
        )
        conn.commit()


def write_dashboard_bundle(
    snapshot: Dict[str, Any], forecast: Dict[str, Any], dashboard_data_dir: str | Path
) -> Dict[str, str]:
    out_dir = Path(dashboard_data_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    bundle = {"snapshot": snapshot, "forecast": forecast}
    json_path = out_dir / "latest.json"
    js_path = out_dir / "latest.js"
    serialized = json.dumps(bundle, indent=2, ensure_ascii=False)
    json_path.write_text(serialized + "\n", encoding="utf-8")
    js_path.write_text(f"window.__DASHBOARD_DATA__ = {serialized};\n", encoding="utf-8")
    return {"json": str(json_path), "js": str(js_path)}


def _compact_snapshot_for_llm(snapshot: Dict[str, Any]) -> Dict[str, Any]:
    """Strip long sparkline arrays before sending snapshot to a live LLM to keep token usage lean."""
    compact = dict(snapshot)
    compact_inds = []
    for ind in snapshot.get("indicators", []):
        ci = dict(ind)
        ci["sub_series"] = [
            {k: v for k, v in ss.items() if k not in ("history_points", "sparkline")}
            for ss in ind.get("sub_series", [])
        ]
        compact_inds.append(ci)
    compact["indicators"] = compact_inds
    compact["verified_excerpts"] = snapshot.get("verified_excerpts", [])[:25]
    return compact


def run_forecast(
    snapshot_path: str | Path,
    db_path: Optional[str | Path] = None,
    output_path: Optional[str | Path] = None,
    dashboard_data_dir: Optional[str | Path] = None,
    config: Optional[LLMConfig] = None,
) -> Dict[str, Any]:
    """Run Layer 3 end-to-end on a Layer 1/2 snapshot."""
    cfg = config or LLMConfig.from_env()
    raw_snap = json.loads(Path(snapshot_path).read_text(encoding="utf-8"))
    snapshot = normalize_snapshot(raw_snap)

    prior_forecasts: list[Dict[str, Any]] = []
    if db_path and Path(db_path).exists():
        seed_rubric_versions(db_path)
        prior_forecasts = load_prior_forecasts(db_path, limit=10)

    track_record = build_forecast_track_record(prior_forecasts, snapshot)
    prior_resolution = track_record["latest_resolution"]
    prompt_snapshot = dict(snapshot)
    if prior_resolution:
        prompt_snapshot["prior_forecast_resolution"] = prior_resolution

    forecast: Dict[str, Any]
    if cfg.provider == "none":
        forecast = generate_deterministic_forecast(
            snapshot, cfg.to_provider_meta(), prior_resolution, track_record=track_record
        )
    else:
        provider = build_provider(cfg)
        llm_payload = _compact_snapshot_for_llm(prompt_snapshot)
        try:
            candidate = provider.generate_json(FORECAST_SYSTEM_PROMPT, llm_payload, FORECAST_OUTPUT_SCHEMA)
            candidate.setdefault("generation_mode", "llm")
            candidate.setdefault("provider_meta", cfg.to_provider_meta())
            candidate.setdefault("disclaimer", DISCLAIMER)
            apply_confidence_caps(candidate, snapshot)
            val = validate_forecast(candidate, snapshot)
            if not val["passed"]:
                repair_payload = build_repair_payload(llm_payload, candidate, val["rejected_claims"])
                candidate = provider.generate_json(FORECAST_SYSTEM_PROMPT, repair_payload, FORECAST_OUTPUT_SCHEMA)
                candidate.setdefault("generation_mode", "llm")
                candidate.setdefault("provider_meta", cfg.to_provider_meta())
                candidate.setdefault("disclaimer", DISCLAIMER)
                apply_confidence_caps(candidate, snapshot)
                val = validate_forecast(candidate, snapshot)
            if val["passed"]:
                forecast = candidate
            else:
                # Safe fallback if retry still fails validation
                forecast = generate_deterministic_forecast(snapshot, cfg.to_provider_meta(), prior_resolution, track_record=track_record)
                forecast["fallback_reason"] = f"LLM output failed validation after retry: {val['rejected_claims'][:3]}"
        except ProviderError as exc:
            forecast = generate_deterministic_forecast(snapshot, cfg.to_provider_meta(), prior_resolution, track_record=track_record)
            forecast["fallback_reason"] = f"Provider error ({cfg.provider}): {exc}"

    # Always attach deterministic prior_forecast_resolution history (immune to LLM edits)
    forecast["prior_forecast_resolution"] = track_record

    # Always run deterministic confidence caps + Pass A/B validator before finalizing
    apply_confidence_caps(forecast, snapshot)
    forecast["validation_report"] = validate_forecast(forecast, snapshot)

    if db_path and Path(db_path).exists():
        save_forecast_run(db_path, forecast)

    if output_path:
        out_p = Path(output_path)
        out_p.parent.mkdir(parents=True, exist_ok=True)
        out_p.write_text(json.dumps(forecast, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    if dashboard_data_dir:
        write_dashboard_bundle(snapshot, forecast, dashboard_data_dir)

    return forecast
