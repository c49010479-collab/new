"""Versioned event rubrics (#2, #4, #5, #7, #8) and SQLite persistence."""

from __future__ import annotations

import hashlib
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

RUBRIC_VERSION = "1.0.0"

RUBRIC_DEFINITIONS: Dict[str, Dict[str, Any]] = {
    "rubric_ind02_v1": {
        "indicator_id": "IND-02",
        "version": RUBRIC_VERSION,
        "reliability": "low",
        "categories": [
            "attack_or_plot_on_officials_or_courts",
            "threats_or_intimidation_officials_voters",
            "violent_clash_at_political_event",
            "organized_armed_intimidation",
            "not_relevant",
        ],
        "severity_weights": {
            "threat_or_intimidation": 1.0,
            "assault_or_property_attack": 3.0,
            "serious_injury_attempted_killing_or_plot": 6.0,
            "killing_or_mass_casualty": 10.0,
        },
        "multipliers": {
            "targeting_election_or_courts": 1.5,
            "organized_group_coordination": 1.5,
        },
        "prompt": (
            "Classify the US political violence/intimidation event item into JSON with fields: "
            "category, severity_band (threat_or_intimidation|assault_or_property_attack|"
            "serious_injury_attempted_killing_or_plot|killing_or_mass_casualty|none), "
            "targets_election_or_courts (bool), organized_group (bool), "
            "verification_status (confirmed|alleged|rejected), evidence_quote (verbatim), rationale. "
            "Confirm only from primary or reputable sources; never invent facts."
        ),
        "notes": "Political violence & intimidation monthly rubric (GDELT + DOJ). Low reliability.",
    },
    "rubric_ind04_v1": {
        "indicator_id": "IND-04",
        "version": RUBRIC_VERSION,
        "reliability": "low",
        "categories": [
            "coordinated_inauthentic_campaign",
            "official_or_major_outlet_false_claim",
            "attack_or_restriction_on_independent_info",
            "not_relevant",
        ],
        "dimension_scale": "0-5 per dimension (4 dimensions including survey trust anchor)",
        "prompt": (
            "Classify the US misinformation/information-integrity event item into JSON with fields: "
            "category, dimension_score_delta (0-5), verification_status (confirmed|alleged|rejected), "
            "evidence_quote (verbatim), rationale. Never frame as an official measured rate."
        ),
        "notes": "Misinformation & info integrity monthly rubric (GDELT + DOJ + survey anchor). Low reliability.",
    },
    "rubric_ind05_v1": {
        "indicator_id": "IND-05",
        "version": RUBRIC_VERSION,
        "reliability": "medium",
        "categories": [
            "charity_fraud_enforcement_action",
            "institutional_fraud_enforcement",
            "not_relevant",
        ],
        "prompt": (
            "Confirm whether the DOJ press release describes an actual charity-fraud or nonprofit "
            "institutional dishonesty enforcement action (indictment, conviction, settlement, or civil action). "
            "Return JSON: category, verification_status (confirmed|alleged|rejected), "
            "evidence_quote (verbatim), rationale."
        ),
        "notes": "DOJ charity-fraud enforcement confirmation for #5 reporting-vs-deterioration validation.",
    },
    "rubric_ind07_v1": {
        "indicator_id": "IND-07",
        "version": RUBRIC_VERSION,
        "reliability": "low_medium",
        "categories": [
            "federal_state_authority_lawsuit",
            "directive_refusal_or_funding_leverage",
            "contested_federal_force_deployment",
            "disaster_or_health_coordination_breakdown",
            "emergency_powers_intergovernmental_conflict",
            "not_relevant",
        ],
        "prompt": (
            "Classify the US federal-state cooperation/conflict item into JSON with fields: "
            "category, states_involved_count (int), escalating (bool), "
            "touches_elections_safety_or_disaster (bool), verification_status (confirmed|alleged|rejected), "
            "evidence_quote (verbatim), rationale."
        ),
        "notes": "Federal-state cooperation rubric (DOJ + Federal Register + GDELT). Low-Medium reliability.",
    },
    "rubric_ind08_v1": {
        "indicator_id": "IND-08",
        "version": RUBRIC_VERSION,
        "reliability": "low",
        "categories": [
            "court_finding_constitutional_violation",
            "court_order_noncompliance_or_delay",
            "court_finding_due_process_violation",
            "emergency_powers_struck_down",
            "election_or_transfer_interference",
            "not_relevant",
        ],
        "court_tier_weights": {
            "supreme_court": 3.0,
            "appeals": 2.0,
            "district": 1.0,
            "none": 0.0,
        },
        "prompt": (
            "Classify the documented US constitutional compliance item into JSON with fields: "
            "category, court_tier (supreme_court|appeals|district|none), is_final_ruling (bool), "
            "government_complied_afterward (bool|null), verification_status (confirmed|alleged|rejected), "
            "evidence_quote (verbatim), rationale. STRICT RULE: contested claims without a court ruling "
            "or multi-source confirmation MUST be verification_status='alleged' (weight=0)."
        ),
        "notes": "Constitutional compliance rubric (DOJ + Federal Register + SCOTUS + GDELT). Alleged items get weight=0.",
    },
}


def compute_prompt_hash(prompt_text: str) -> str:
    return hashlib.sha256(prompt_text.encode("utf-8")).hexdigest()[:16]


def ensure_layer3_tables(conn: sqlite3.Connection) -> None:
    """Create Layer 3 persistence tables if not already present (idempotent)."""
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS rubric_versions (
            rubric_id TEXT PRIMARY KEY,
            indicator_id TEXT NOT NULL REFERENCES indicators(indicator_id),
            version TEXT NOT NULL,
            prompt_hash TEXT NOT NULL,
            created_at TEXT NOT NULL,
            notes TEXT
        );

        CREATE TABLE IF NOT EXISTS event_classifications (
            classification_id TEXT PRIMARY KEY,
            event_id TEXT NOT NULL REFERENCES events(event_id),
            indicator_id TEXT NOT NULL REFERENCES indicators(indicator_id),
            rubric_id TEXT NOT NULL REFERENCES rubric_versions(rubric_id),
            rubric_version TEXT NOT NULL,
            provider TEXT NOT NULL,
            model TEXT,
            classified_at TEXT NOT NULL,
            category TEXT NOT NULL,
            severity_weight REAL NOT NULL DEFAULT 0.0,
            targeting_mult REAL NOT NULL DEFAULT 1.0,
            coordination_mult REAL NOT NULL DEFAULT 1.0,
            verification_status TEXT NOT NULL,
            evidence_quote TEXT,
            evidence_url TEXT,
            raw_json TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS forecast_runs (
            forecast_id TEXT PRIMARY KEY,
            snapshot_id TEXT NOT NULL,
            generated_at TEXT NOT NULL,
            generation_mode TEXT NOT NULL,
            provider TEXT NOT NULL,
            model TEXT,
            prompt_version TEXT NOT NULL,
            validation_passed INTEGER NOT NULL,
            output_json TEXT NOT NULL
        );
        """
    )


def seed_rubric_versions(db_path: str | Path) -> List[Dict[str, str]]:
    """Idempotently register all v1.0.0 event rubrics in forecast.db."""
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    seeded: List[Dict[str, str]] = []
    with sqlite3.connect(str(db_path)) as conn:
        ensure_layer3_tables(conn)
        for rubric_id, spec in RUBRIC_DEFINITIONS.items():
            p_hash = compute_prompt_hash(spec["prompt"])
            conn.execute(
                """
                INSERT INTO rubric_versions (rubric_id, indicator_id, version, prompt_hash, created_at, notes)
                VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT(rubric_id) DO UPDATE SET
                    version = excluded.version,
                    prompt_hash = excluded.prompt_hash,
                    notes = excluded.notes
                """,
                (
                    rubric_id,
                    spec["indicator_id"],
                    spec["version"],
                    p_hash,
                    now,
                    spec["notes"],
                ),
            )
            seeded.append(
                {
                    "rubric_id": rubric_id,
                    "indicator_id": spec["indicator_id"],
                    "version": spec["version"],
                    "prompt_hash": p_hash,
                }
            )
        conn.commit()
    return seeded


def detect_rubric_drift(
    conn: sqlite3.Connection, indicator_id: str, current_rubric_version: str, current_model: Optional[str]
) -> bool:
    """Return True if prior classifications for this indicator used a different rubric version or model."""
    row = conn.execute(
        """
        SELECT rubric_version, model
        FROM event_classifications
        WHERE indicator_id = ?
        ORDER BY classified_at DESC
        LIMIT 1
        """,
        (indicator_id,),
    ).fetchone()
    if row is None:
        return False
    prev_version, prev_model = row
    return (prev_version != current_rubric_version) or (prev_model != current_model)


def enforce_classification_weight(indicator_id: str, raw_result: Dict[str, Any]) -> Dict[str, Any]:
    """Deterministically enforce rubric weight rules (e.g., IND-08 alleged -> weight 0)."""
    status = str(raw_result.get("verification_status", "alleged")).lower()
    if status not in ("confirmed", "alleged", "rejected"):
        status = "alleged"

    severity_weight = 0.0
    targeting_mult = 1.0
    coordination_mult = 1.0

    if status == "confirmed":
        if indicator_id == "IND-02":
            band = str(raw_result.get("severity_band", "none")).lower()
            severity_weight = RUBRIC_DEFINITIONS["rubric_ind02_v1"]["severity_weights"].get(band, 0.0)
            if raw_result.get("targets_election_or_courts"):
                targeting_mult = 1.5
            if raw_result.get("organized_group"):
                coordination_mult = 1.5
        elif indicator_id == "IND-04":
            severity_weight = float(max(0.0, min(5.0, float(raw_result.get("dimension_score_delta", 0.0)))))
        elif indicator_id == "IND-05":
            severity_weight = 1.0 if raw_result.get("category") != "not_relevant" else 0.0
        elif indicator_id == "IND-07":
            states = max(1, int(raw_result.get("states_involved_count", 1)))
            base = 1.0 + min(4.0, (states - 1) * 0.5)
            severity_weight = base * (1.5 if raw_result.get("escalating") else 1.0)
            if raw_result.get("touches_elections_safety_or_disaster"):
                targeting_mult = 1.5
        elif indicator_id == "IND-08":
            tier = str(raw_result.get("court_tier", "none")).lower()
            base = RUBRIC_DEFINITIONS["rubric_ind08_v1"]["court_tier_weights"].get(tier, 0.0)
            if raw_result.get("is_final_ruling"):
                base *= 1.5
            if raw_result.get("government_complied_afterward") is False:
                base *= 2.0
            severity_weight = base
    # Alleged or rejected items strictly get 0.0 weight (especially critical for IND-08)

    return {
        "verification_status": status,
        "category": str(raw_result.get("category", "not_relevant")),
        "severity_weight": round(severity_weight, 4),
        "targeting_mult": targeting_mult,
        "coordination_mult": coordination_mult,
        "evidence_quote": str(raw_result.get("evidence_quote", ""))[:400],
    }
