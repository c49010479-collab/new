# Layer 3 LLM Contract & Rubric Specification (v1)

Version: v1.1.0 (adds measurement_confidence caps & prior_forecast_resolution track record) · Prepared: Saturday, Dec 26, 2026 (ET) · Owner: LLM Forecaster Architect
Workspace: repository root · Status: **Draft contract for team review (Step 2)**

This document pins the shared JSON contract between **Layer 1/2** (Data & Signals + Deterministic Scoring & Warning Patterns), **Layer 3** (LLM Event Rubric Classifier + Scenario Forecasting Engine), and the **Dashboard**. It is designed so `LLM_PROVIDER=none` produces the exact same output schema as live LLM providers (`openai`, `anthropic`, `xai`, `local`).

---

## 1. Non-Negotiable Guardrails

1. **Zero fabricated numbers:** Every factual statistic cited in prose must map to a verifiable field in the input `Layer12Snapshot`. Forward-looking thresholds are represented as structured predicates, not free-text guesses.
2. **Three separate 0–100 scores:** `severity`, `systemic_risk`, and `urgency` are never summed or averaged into a single composite index.
3. **Vulnerability, not probability:** Scores measure structural vulnerability and momentum, never probability of collapse. Scenarios use qualitative likelihood bands (`low` / `moderate` / `high`), never fabricated percentages.
4. **Deterministic confidence caps:** The LLM proposes a confidence band, but deterministic code caps it downward based on source reliability, staleness, reporting-change flags, and cross-indicator agreement.
5. **Versioned rubrics:** Event-scored indicators (`#2`, `#4`, `#5` case events, `#7`, `#8`) pin rubric prompt versions and model IDs in SQLite so a prompt or model change is never mistaken for real-world deterioration.
6. **Analytical disclaimer:** Every `ForecastOutput` carries a fixed disclaimer stating this is an analytical monitoring system, not a prediction of collapse.

---

## 2. Input Contract: `Layer12Snapshot` (Layer 1/2 → Layer 3 & Dashboard)

Layer 1/2 produces a single versioned JSON snapshot per run, consumed identically by Layer 3 and the Dashboard.

```json
{
  "schema_version": "1.0.0",
  "snapshot_id": "snap_2026-12-26T20:45:00Z",
  "generated_at": "2026-12-26T20:45:00Z",
  "scope": "US",
  "watchlist_mode": "priority_15",
  "indicators": [
    {
      "indicator_id": "ind_09",
      "watchlist_number": 9,
      "name": "Unemployment and real wage growth",
      "tier": 5,
      "is_priority_15": true,
      "source_class": "live_quant",
      "data_status": "ok",
      "direction": "stable",
      "accelerating": false,
      "reliability": "high",
      "data_age_days": 21,
      "is_stale": false,
      "reporting_status": "actual_deterioration",
      "confidence_cap": "high",
      "scores": {
        "severity": {
          "value": 34.2,
          "inputs": { "level_percentile": 0.42, "tier_weight": 0.85 }
        },
        "systemic_risk": {
          "value": 28.0,
          "inputs": { "co_movement": 0.33, "tier_systemic_weight": 0.85 }
        },
        "urgency": {
          "value": 22.5,
          "inputs": { "speed": 0.18, "acceleration": 0.0, "tier_urgency_weight": 0.70 }
        }
      },
      "sub_series": [
        {
          "series_id": "bls_unrate",
          "label": "US Unemployment Rate (U-3)",
          "unit": "percent",
          "worse_direction": "higher",
          "current_value": 4.2,
          "observation_date": "2026-11-01",
          "previous_value": 4.1,
          "delta_1y_abs": 0.3,
          "delta_1y_pct": 7.69,
          "delta_5y_pct": 5.0,
          "historical_avg": 5.7,
          "level_percentile": 0.38,
          "coverage_pct": 100.0,
          "geographic_breakdown": null,
          "source_name": "BLS Current Population Survey",
          "source_url": "https://api.bls.gov/publicAPI/v2/timeseries/data/",
          "source_hash": "sha256:...",
          "history_points": [
            { "date": "2026-06-01", "value": 4.0 },
            { "date": "2026-11-01", "value": 4.2 }
          ]
        }
      ],
      "rubric_meta": null
    }
  ],
  "patterns": [
    {
      "pattern_id": "pat_03",
      "pattern_number": 3,
      "name": "Unemployment + defaults + bankruptcies",
      "status": "watch",
      "is_cascading": false,
      "capped_by": null,
      "confidence_cap": "moderate",
      "weakest_evidence": "ind_13 (quarterly lag, 78 days old)",
      "components": [
        {
          "indicator_id": "ind_09",
          "series_id": "bls_unrate",
          "deteriorating": true,
          "current_value": 4.2,
          "observation_date": "2026-11-01",
          "reliability": "high",
          "is_stale": false,
          "reporting_status": "actual_deterioration"
        }
      ]
    }
  ],
  "verified_excerpts": [
    {
      "excerpt_id": "exc_20261218_doj_01",
      "source_type": "doj",
      "title": "DOJ Press Release Title",
      "published_at": "2026-12-18",
      "url": "https://www.justice.gov/opa/pr/...",
      "excerpt_text": "Verbatim short excerpt (<= 400 chars).",
      "related_indicator_ids": ["ind_05"],
      "reliability": "medium",
      "content_hash": "sha256:..."
    }
  ],
  "prior_forecast_resolution": {
    "prior_forecast_id": "fc_2026-12-19T20:00:00Z",
    "prior_generated_at": "2026-12-19T20:00:00Z",
    "signal_outcomes": [
      {
        "signal_id": "sig_01",
        "scenario_id": "sc_st_01",
        "kind": "confirming",
        "status": "pending",
        "observed_value": 4.2,
        "observed_date": "2026-11-01",
        "predicate": {
          "predicate_type": "quant_threshold",
          "indicator_id": "ind_09",
          "series_id": "bls_unrate",
          "operator": ">=",
          "target_value": 4.6,
          "consecutive_periods": 2
        }
      }
    ]
  }
}
```

### Key Enum Values (Shared Across All Layers)
- `source_class`: `"live_quant" | "periodic_survey" | "event_rubric"`
- `data_status`: `"ok" | "awaiting_llm_rubric" | "source_unavailable"`
- `direction`: `"improving" | "stable" | "deteriorating" | "unknown"`
- `reliability`: `"high" | "medium_high" | "medium" | "low_medium" | "low"`
- `reporting_status`: `"actual_deterioration" | "reporting_change" | "mixed" | "unclear" | "not_applicable"`
- `pattern.status`: `"triggered" | "watch" | "watch_unconfirmed" | "watch_incomplete" | "inactive"`

*Alignment note:* Raw sub-series live in `sub_series[]` (never pre-collapsed) so Scoring & Risk Analyst can avoid double-counting in Patterns 2 and 9, Dashboard Designer can render sparklines and score breakdowns, and Layer 3 can cite exact series values.

---

## 3. Output Contract: `ForecastOutput` (Layer 3 → Storage & Dashboard)

Both live LLM runs and `LLM_PROVIDER=none` emit this exact schema:

```json
{
  "schema_version": "1.0.0",
  "forecast_id": "fc_2026-12-26T20:50:00Z",
  "snapshot_id": "snap_2026-12-26T20:45:00Z",
  "generated_at": "2026-12-26T20:50:00Z",
  "generation_mode": "llm",
  "provider_meta": {
    "provider": "none",
    "model": null,
    "prompt_version": "forecast_prompt_v1.0.0",
    "temperature": 0.2
  },
  "disclaimer": "Analytical monitoring output only. Scores reflect structural vulnerability and momentum, not probabilities of collapse.",
  "executive_summary": {
    "text": "2-4 plain sentences summarizing current stress and key watch items.",
    "evidence_citation_ids": ["cit_01", "cit_02"]
  },
  "prior_forecast_review": {
    "prior_forecast_id": "fc_2026-12-19T20:00:00Z",
    "summary": "Deterministic tally of met/not_met/pending signals from the prior run.",
    "met_count": 0,
    "not_met_count": 1,
    "pending_count": 3
  },
  "watch_priorities": {
    "realtime_emergency": [
      { "indicator_id": "ind_11", "urgency_score": 68.0, "reason": "Rapid shift in..." }
    ],
    "long_term_deterioration": [
      { "indicator_id": "ind_06", "severity_score": 74.0, "reason": "Multi-year low in..." }
    ]
  },
  "scenarios": [
    {
      "scenario_id": "sc_st_01",
      "horizon": "short_term_1_3m",
      "title": "Consumer credit strain spreads to regional lenders",
      "narrative": "Plain-language scenario grounded strictly in cited indicators.",
      "likelihood_band": "moderate",
      "confidence": {
        "llm_proposed_band": "high",
        "final_band": "moderate",
        "capped": true,
        "cap_reasons": ["ind_10 uses quarterly data (age > 45 days)"]
      },
      "depends_on_indicators": ["ind_09", "ind_10", "ind_13"],
      "depends_on_patterns": ["pat_03"],
      "evidence_citation_ids": ["cit_01", "cit_03"],
      "confirming_signals": [
        {
          "signal_id": "sig_st01_c1",
          "kind": "confirming",
          "label": "US unemployment rate reaches 4.6% or higher for two consecutive monthly releases",
          "predicate_type": "quant_threshold",
          "indicator_id": "ind_09",
          "series_id": "bls_unrate",
          "operator": ">=",
          "target_value": 4.6,
          "consecutive_periods": 2,
          "horizon_days": 90,
          "due_by_date": "2027-03-26"
        }
      ],
      "falsifying_signals": [
        {
          "signal_id": "sig_st01_f1",
          "kind": "falsifying",
          "label": "US unemployment rate drops to 3.9% or below",
          "predicate_type": "quant_threshold",
          "indicator_id": "ind_09",
          "series_id": "bls_unrate",
          "operator": "<=",
          "target_value": 3.9,
          "consecutive_periods": 1,
          "horizon_days": 90,
          "due_by_date": "2027-03-26"
        }
      ]
    }
  ],
  "causal_chains": [
    {
      "chain_id": "ch_01",
      "title": "Labor softening to small-business insolvencies",
      "confidence_band": "moderate",
      "links": [
        {
          "from_indicator_id": "ind_09",
          "to_indicator_id": "ind_10",
          "direction": "up",
          "mechanism": "Higher unemployment raises household credit card and auto delinquencies.",
          "evidence_citation_ids": ["cit_01"]
        }
      ]
    }
  ],
  "evidence_citations": [
    {
      "citation_id": "cit_01",
      "ref_type": "series_value",
      "indicator_id": "ind_09",
      "series_id": "bls_unrate",
      "field": "current_value",
      "value": 4.2,
      "observation_date": "2026-11-01",
      "source_url": "https://api.bls.gov/publicAPI/v2/timeseries/data/"
    },
    {
      "citation_id": "cit_02",
      "ref_type": "excerpt",
      "excerpt_id": "exc_20261218_doj_01",
      "quote": "Verbatim substring from verified_excerpts[].excerpt_text",
      "url": "https://www.justice.gov/opa/pr/..."
    }
  ],
  "validation_report": {
    "passed": true,
    "checked_numbers_count": 4,
    "rejected_claims": [],
    "confidence_caps_applied": 1
  }
}
```

---

## 4. Split Grounding Validator: Evidence Citations vs. Threshold Predicates

A naive regex check ("reject any number not in the input JSON") fails on forward-looking confirming/falsifying signals (e.g., proposing `UNRATE >= 4.6%` when current UNRATE is `4.2%`). Layer 3 splits validation into two distinct passes:

### Pass A — Factual Evidence Citations (`executive_summary`, `narrative`, `causal_chains`, `evidence_citations`)
1. Every entry in `evidence_citations[]` must resolve to an exact input item:
   - `ref_type == "series_value"`: `indicator_id`, `series_id`, `field`, and `observation_date` must exist in `Layer12Snapshot`, and `value` must match the snapshot value within `±0.05` (rounding tolerance).
   - `ref_type == "score"`: `indicator_id` and `score_name` (`severity` | `systemic_risk` | `urgency`) must match the snapshot score within `±0.1`.
   - `ref_type == "pattern"`: `pattern_id` and `status` must match the snapshot.
   - `ref_type == "excerpt"`: `excerpt_id` and `url` must match `verified_excerpts[]`, and `quote` must be a case-insensitive verbatim substring of `excerpt_text`.
2. Every numeric literal appearing in `executive_summary.text`, `scenarios[].narrative`, or `causal_chains[].links[].mechanism` (excluding years like `2026`, ordinal counts like `1–3 months`, and indicator/pattern IDs) must match a value in the item's referenced `evidence_citations[]`. Unmatched numbers fail validation.
3. No percentage probabilities (`"65% chance"`) are allowed in scenario narratives or likelihood fields.

### Pass B — Structured Threshold Predicates (`confirming_signals[]`, `falsifying_signals[]`)
1. Every signal must use one of three `predicate_type`s:
   - `quant_threshold`: requires valid `indicator_id`, `series_id`, `operator` (`>`, `>=`, `<`, `<=`, `delta_pct_gt`, `delta_pct_lt`), numeric `target_value`, `consecutive_periods` (1–4), and `due_by_date` within the scenario horizon (`<= 95` days for short-term, `<= 370` days for medium-term).
   - `pattern_transition`: requires valid `pattern_id` and `target_pattern_status` (`triggered`, `watch`, `inactive`).
   - `event_condition`: allowed only for `event_rubric` indicators (`#2, #4, #7, #8`) or official policy/court rulings; requires `indicator_id`, concrete observable trigger text, and `due_by_date`.
2. Plausibility guard for `quant_threshold`: `target_value` must be directionally consistent with `kind` (`confirming` vs `falsifying`) and `worse_direction`, and within reasonable bounds of the series's historical range (preventing unit/scale hallucinations like `UNRATE >= 46%`).
3. **Deterministic resolution on next run:** Before calling the LLM on run `t+1`, Python evaluates all `quant_threshold` and `pattern_transition` predicates from run `t` against the new `Layer12Snapshot` and writes `prior_forecast_resolution`. The LLM summarizes those verified outcomes; it cannot rewrite them.

### Retry & Fallback Policy
- If LLM output fails JSON Schema or Pass A/B validation, Layer 3 sends **one** structured repair retry containing the exact `rejected_claims[]` diffs.
- If the retry also fails, Layer 3 logs the failure in SQLite and emits the `deterministic_fallback` output so the pipeline never crashes or renders hallucinated numbers.

---

## 5. Deterministic Confidence Caps

After the LLM returns `confidence.llm_proposed_band`, deterministic code computes `confidence.final_band` by applying the strictest applicable cap (only ever lowering confidence, never raising it):

| Final Cap | Trigger Condition (checked across scenario's `depends_on_indicators` & `depends_on_patterns`) |
|---|---|
| **`low`** | • Any primary indicator has `reliability == "low"` AND no corroborating `high`/`medium_high` indicator is deteriorating in the scenario<br>• Any primary indicator has `reporting_status` in `{"reporting_change", "unclear"}`<br>• More than 50% of `depends_on_indicators` have `is_stale == true`<br>• Any `depends_on_patterns` is `watch_unconfirmed` or `watch_incomplete`
• Any `depends_on_indicators` or `depends_on_patterns` carries Layer 1/2 `confidence_cap == "low"`<br>• `generation_mode == "deterministic_fallback"` with sparse/conflicting signals |
| **`moderate`** | • Any `depends_on_indicators` or `depends_on_patterns` carries Layer 1/2 `confidence_cap == "moderate"`
• Any primary indicator has `reliability` in `{"low", "low_medium", "medium"}`<br>• Any primary indicator has `reporting_status == "mixed"` or `is_stale == true`<br>• Linked indicators disagree in direction (mixed improving and deteriorating) |
| **`high`** *(no cap)* | • All primary indicators are `high` or `medium_high` reliability, fresh (`is_stale == false`), `reporting_status == "actual_deterioration"`, and directionally aligned |

Every applied cap appends a plain-English explanation to `confidence.cap_reasons[]` for Dashboard display.

---

## 6. Versioned Event Rubrics (`#2`, `#4`, `#5`, `#7`, `#8`)

To prevent false alarms caused by prompt edits or model swaps, event classification is separated from score aggregation and strictly versioned in SQLite.

### SQLite Tables
- `rubric_definitions`:
  - `rubric_id TEXT`, `indicator_id TEXT`, `rubric_version TEXT` (semver, e.g. `"1.0.0"`), `prompt_sha256 TEXT`, `categories_json TEXT`, `weights_json TEXT`, `created_at TEXT`, `is_active INTEGER`
- `event_classifications`:
  - `classification_id TEXT PRIMARY KEY`, `excerpt_id TEXT`, `indicator_id TEXT`, `rubric_id TEXT`, `rubric_version TEXT`, `provider TEXT`, `model TEXT`, `classified_at TEXT`, `category TEXT`, `severity_weight REAL`, `targeting_mult REAL`, `coordination_mult REAL`, `verification_status TEXT` (`"confirmed" | "alleged" | "rejected"`), `evidence_quote TEXT`, `evidence_url TEXT`, `raw_json TEXT`

### Per-Indicator Classification Rules (v1.0.0)
- **#2 Political violence & intimidation:** De-duplicated incidents classified into 4 categories; severity weight `1 / 3 / 6 / 10`; targeting (`×1.5` election/courts) and coordination (`×1.5` organized group) multipliers applied deterministically in Python. Reliability: `low`.
- **#4 Misinformation & information integrity:** Monthly 0–5 rubric across 4 dimensions (coordinated campaigns, official/major-outlet election or safety falsehoods, attacks/restrictions on independent info, plus survey trust anchor). Never labeled a measured rate. Reliability: `low`.
- **#5 Charity fraud (DOJ case events):** Confirms each DOJ press release is an actual charity-fraud enforcement action (`confirmed` vs `rejected`); feeds Layer 1's reporting-vs-deterioration check against IC3 complaints. Reliability: `medium` (DOJ) / `low_medium` (IC3).
- **#7 Federal-state cooperation:** Classifies documented intergovernmental conflicts (federal/state suits, funding leverage, contested deployments, disaster/health coordination breakdowns) weighted by state scope, escalation status, and domain. Reliability: `low_medium` (upgraded when official DOJ/Federal Register/SCOTUS filings are cited).
- **#8 Constitutional compliance:** Documented events only (court findings of constitutional/due-process violations, court-order noncompliance, struck-down emergency powers, election interference), weighted by court tier (`SCOTUS > Appeals > District`), finality, and post-ruling compliance. **Strict rule:** contested claims without a court ruling or multi-source confirmation must be classified `verification_status: "alleged"` with `weight = 0` until confirmed. Reliability: `low`.

### Anti-Drift & `LLM_PROVIDER=none` Rules
- **Version-change guard:** If `rubric_version` or `model` changes between periods, Layer 1 marks `rubric_version_changed: true` and forces `reporting_status = "reporting_change"` for that period unless the trailing baseline window is re-scored under the new version.
- **When `LLM_PROVIDER=none`:** Candidate excerpts are still ingested, de-duplicated, and stored with URLs, but LLM rubric classification is skipped. Those indicators report `data_status: "awaiting_llm_rubric"` (never a fabricated 0 or 50), and the Dashboard shows the raw candidate event count + linked excerpts.

---

## 7. Deterministic Fallback (`LLM_PROVIDER=none`)

When `LLM_PROVIDER=none` (v1 default until Cherng chooses a provider):
- Emits a schema-valid `ForecastOutput` with `generation_mode: "deterministic_fallback"`.
- Populates `watch_priorities.realtime_emergency` (top 3 by `urgency`) and `watch_priorities.long_term_deterioration` (top 3 by `severity`).
- Generates template short-term and medium-term scenarios for every `triggered`, `watch`, or `watch_unconfirmed` pattern in Layer 2, citing exact Layer 1 `sub_series` values and auto-generating `confirming_signals` from the remaining non-deteriorating components of `watch` patterns (and `falsifying_signals` from reversal of currently deteriorating components).
- Applies the exact same Pass A/B validator and deterministic confidence caps.

---

## 8. Pluggable Provider Interface

Environment variables (no key required when `LLM_PROVIDER=none`):
- `LLM_PROVIDER`: `none` (default) | `openai` | `anthropic` | `xai` | `local`
- `LLM_MODEL`: provider-specific model ID
- `LLM_BASE_URL`: optional (used for `local` Ollama/vLLM OpenAI-compatible endpoints)
- `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` / `XAI_API_KEY`
- `LLM_TEMPERATURE`: default `0.2` · `LLM_TIMEOUT_SEC`: default `60`

All providers implement one minimal interface:
`generate_json(system_prompt: str, user_payload: dict, json_schema: dict) -> dict`
using native structured outputs / JSON schema mode where supported, followed by Pass A/B validation in Python.

---

## 9. v1.1.0 Additions (Sprint 1)

1. **`measurement_confidence` integration in Confidence Caps:** `compute_scenario_confidence_cap` now consumes each dependent indicator's `measurement_confidence` (`{level, score, reason}`) from Layer 1/2: `low` (`<40`, or `<25` strictly even with corroboration) caps scenario confidence at `low`, and `medium` (`40–69`) caps at `moderate`. Each scenario's `confidence` object also surfaces `measurement_confidence_summary` (`{min_level, min_score, low_count, medium_count, high_count}`).
2. **`prior_forecast_resolution` Track Record on `ForecastOutput`:** `ForecastOutput` now surfaces `prior_forecast_resolution: { latest_resolution, history[], cumulative }` evaluated deterministically against up to the last 10 validated runs in `forecast_runs`, alongside the backward-compatible `prior_forecast_review` summary.
