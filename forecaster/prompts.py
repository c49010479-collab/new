"""System prompt, JSON schema, and repair prompt for live LLM providers."""

from __future__ import annotations

from typing import Any, Dict, List

FORECAST_SYSTEM_PROMPT = """You are the LLM Forecaster Architect for a US indicator-based early-warning system.
Read the provided Layer12Snapshot JSON and emit a single valid ForecastOutput JSON object.

STRICT RULES:
1. NEVER invent numbers, statistics, or percentages. Every factual number in executive_summary, scenario narratives, or causal chain mechanisms MUST correspond to an exact entry in evidence_citations[] that matches the input JSON.
2. NEVER output percentage probabilities (e.g. "65% chance"). Use qualitative likelihood_band: "low" | "moderate" | "high".
3. Keep the three 0-100 scores (severity, systemic_risk, urgency) strictly separate. Treat scores as vulnerability/momentum, never probability of collapse.
4. Confirming and falsifying signals MUST use structured threshold predicates (quant_threshold, pattern_transition, or event_condition) with valid series_id/pattern_id/indicator_id from the input and plausible target_value + due_by_date within the scenario horizon.
5. Respect data reliability, staleness, and reporting_status flags. Do not overstate confidence when inputs are Low reliability, stale, or flagged reporting_change/mixed.
6. Include the exact disclaimer: "Analytical monitoring output only. Scores reflect structural vulnerability and momentum, not probabilities of collapse."
"""

FORECAST_OUTPUT_SCHEMA: Dict[str, Any] = {
    "type": "object",
    "required": [
        "schema_version",
        "forecast_id",
        "snapshot_id",
        "generated_at",
        "generation_mode",
        "provider_meta",
        "disclaimer",
        "executive_summary",
        "watch_priorities",
        "scenarios",
        "causal_chains",
        "evidence_citations",
    ],
}


def build_repair_payload(
    snapshot_payload: Dict[str, Any],
    failed_output: Dict[str, Any],
    rejected_claims: List[str],
) -> Dict[str, Any]:
    return {
        "instruction": (
            "Your prior ForecastOutput JSON failed deterministic grounding validation. "
            "Fix every listed error without fabricating any numbers, and return ONLY the corrected ForecastOutput JSON."
        ),
        "validation_errors": rejected_claims,
        "prior_output": failed_output,
        "snapshot": snapshot_payload,
    }
