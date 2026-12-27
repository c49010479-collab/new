# Preview Verification & Calibration QA Plan (v1)

Version: v1.0 · Owner: QA & Calibration Reviewer · Workspace: `/workspace/forecast-llm/`  
Aligned with: `scoring-spec-v1.md` (v1.0), `llm-contract-v1.md` (v1.0.1), `dashboard-spec-v1.md` (v1.0), `data/step2_summary.md`

This checklist defines the release-gate verification for the integrated US 15-indicator preview (expandable to 125) before sign-off. Each check is marked **[B]** Blocker or **[W]** Warning.

---

## 1. Score Calibration & Analytical Sanity Checks (Layer 1 & 2)

### 1.1 Anti-Alarmism & No-Flat-Floor Verification
- **[B] Three separate 0–100 scores everywhere:** `severity`, `systemic_risk`, and `urgency` are strictly bounded in `[0, 100]` and never summed/averaged into a single composite index in JSON or UI.
- **[B] No flat-floor inflation:** Verify a median (`p = 0.50`) Extreme-tier indicator with `direction = "stable"` scores `Severity <= 35` (~30.0), `Systemic Risk <= 25`, and `Urgency <= 15`, and does **not** count as deteriorating in Layer 2.
- **[B] Calibration distribution sanity (neither alarmist nor flat):** Across the 11 currently scored priority indicators (excluding 4 `awaiting_llm_rubric`), inspect the spread of `Severity`, `Systemic Risk`, and `Urgency`:
  - Healthy/improving indicators (e.g., `#11` deposits `+5.9%` 1Y, `#15` volunteering `+40.5%` 5Y, `#3` violent crime `-8.4%` 1Y, `#9` unemployment `4.0%`) score low on `Urgency` (`<= 25`) and moderate-to-low on `Severity`.
  - Genuinely stressed/deteriorating indicators (e.g., `#10` 90+ delinquency `+68.0%` 5Y, `#13` business bankruptcies `+67.6%` 5Y, `#14` interest/receipts `+123.4%` 5Y, `#1`/`#6` multi-year trust lows) score meaningfully higher on `Severity` without pegging everything at 95–100.
  - Spot-check summary rollups (`Severity 65.6 / Systemic Risk 33.7 / Urgency 27.4` reported in Step 3) against individual domain rollups (`0.60 * max + 0.40 * mean`) to confirm top-weighted domain blending isn't overly inflated by a single stale survey.
- **[B] Single-period blip guard on `direction`:** Confirm `#10` (`nyfed_delinq_all_90p`) and `#4` (`gss_conpress_pct`) read `deteriorating`, and `SUP-02` (`fred_hy_oas_spread`) reads `stable` (not flipped to `improving` by a tiny 1-period wiggle).
- **[B] Short-history & event-rubric fixed anchors:** Confirm `SUP-02` (`fred_hy_oas_spread` / `BAMLH0A0HYM2`) and any series failing the 5-year / min-observation gate report `normalization_mode = "fixed_anchor"` (not noisy short-window percentiles).

### 1.2 Anti-Double-Counting Checks
- **[B] Pattern 2 (Civic trust):** Verify all 3 component `series_id`s are distinct (general fraud separated from `#5` charity abuse, plus `#15` giving/volunteering).
- **[B] Pattern 9 (Fiscal sustainability):** Verify `#14a` (debt/interest load), `#14b` (10-yr Treasury yield), and `#14c` (real GDP/growth) evaluate 3 distinct raw sub-series—not a pre-collapsed `#14` composite alongside yields and GDP.
- **[B] All 10 patterns unique sub-series:** Assert zero duplicate `series_id`s within any pattern's `components[]` array.
- **[B] Domain-deduplicated summary rollups:** Verify `summary_scores` uses domain-level aggregation (`domain_scores`) rather than a flat mean across correlated clusters (`#11/#12`, `#9/#10/#13`), and excludes `reporting_change`-only spikes.

### 1.3 Reporting-Change, Staleness & Missing-Component Gating
- **[B] FBI coverage filter (`#3` / hate crimes):** Confirm months with `coverage_pct < 85%` are excluded from primary trends, and $|\Delta\text{coverage\_pct}| > 3.0$ pp sets `reporting_status = "reporting_change"` (or `"mixed"`).
- **[B] Stale-survey tagging:** Confirm biennial/old surveys (`#1` GSS 2024, `#4` GSS 2024, `#6` Pew 2025, `#15` CPS 2025 if > threshold) carry `is_stale = true` with explicit `staleness_reason` (`biennial_carry_forward`, etc.) and `data_age_days`.
- **[B] Pattern gating enforcement:**
  - Any pattern with all components deteriorating where $\ge 1$ component is `reporting_change` or `is_stale = true` is capped at `watch_unconfirmed` (never `triggered`).
  - Any pattern with $\ge 1$ missing/unscored (`awaiting_llm_rubric` or TBD) component cannot reach `triggered` (at most `watch_incomplete`).
  - Pattern 10 sets `is_cascading = true` **only** when all 3 pillars are deteriorating **and** $\ge 2$ of Patterns 1–9 are `triggered`.
- **[W] Survey event overlays (`#1`, `#6`):** Confirm any event overlay boosts `Urgency` only (capped at `+25`, tagged `low` reliability) and never alters survey values or `Severity`.

---

## 2. End-to-End Data, Schema & Grounding Integrity

### 2.1 Pipeline Trace (`forecast.db` → `scored_snapshot_v1.json` → `forecast_v1.json` → `dashboard/data/latest.{json,js}`)
- **[B] Row & entity reconciliation:**
  - `forecast.db` contains all 15 priority indicators + 5 supporting indicators (`SUP-01..05`), raw sub-series stored uncollapsed, `coverage_pct`, `source_hash`, `observation_date`, `tier`, `is_priority_15`, and seeded `rubric_versions` (5 v1.0.0 rubrics).
  - Every indicator in `scored_snapshot_v1.json` traces cleanly back to `forecast.db` with matching `current_value`, `observation_date`, and non-empty `history_points[]` for quantitative/survey series.
  - `dashboard/data/latest.json` contains `{ snapshot, forecast }` matching `scored_snapshot_v1.json` and `forecast_v1.json` byte-for-byte in values/IDs; `dashboard/data/latest.js` parses cleanly and sets `window.__DASHBOARD_DATA__` with identical payload.
- **[B] Contract & enum compliance:**
  - Lowercase `snake_case` enums everywhere: `reliability` (`high | medium_high | medium | low_medium | low`), `reporting_status` (`actual_deterioration | reporting_change | mixed | unclear | not_applicable`), `pattern.status` (`triggered | watch | watch_unconfirmed | watch_incomplete | inactive`), `data_status` (`ok | awaiting_llm_rubric | source_unavailable`).
  - Top-level `summary_scores.{severity,systemic_risk,urgency}` (with `value` + `top_contributors[]`) and `domain_scores` present.
  - Per-indicator `scores.{severity,systemic_risk,urgency}.{value,inputs}` exposes `level_stress`, `normalization_mode`, `own_stress`, tier weights, `speed`, `accel_mag`, `co_movement`.
- **[B] `LLM_PROVIDER=none` honest fallback:**
  - Indicators `#2, #4, #7, #8` (where rubric scoring is skipped) report `data_status = "awaiting_llm_rubric"`, `scores = null` (never fabricated `0` or `50`), non-null `raw_candidate_count`, and linked `verified_excerpts` with URLs.
  - `forecast_v1.json` reports `generation_mode = "deterministic_fallback"`, `provider_meta.provider = "none"`, non-empty `disclaimer`, `watch_priorities` (`realtime_emergency` + `long_term_deterioration`), and scenarios for active `watch` / `watch_unconfirmed` / `triggered` patterns.

### 2.2 Zero Fabricated Numbers & Deterministic Confidence Caps (Layer 3)
- **[B] Pass A factual grounding:** `validation_report.passed === true`, `rejected_claims` is empty, and every numeric literal in `executive_summary.text`, `scenarios[].narrative`, and `causal_chains[].links[].mechanism` maps to a cited `evidence_citations[]` entry whose value matches `scored_snapshot_v1.json` within tolerance (`±0.05` series / `±0.1` score).
- **[B] No invented probabilities:** Zero `% chance` or numeric probability claims anywhere in narratives or `likelihood_band` (must be `low | moderate | high`).
- **[B] Pass B structured predicates:** Every `confirming_signals[]` and `falsifying_signals[]` item uses a valid `predicate_type` (`quant_threshold | pattern_transition | event_condition`), valid `indicator_id`/`series_id`, directionally consistent `operator` + `target_value`, and `due_by_date` within horizon (`<= 95d` short-term, `<= 370d` medium-term).
- **[B] Deterministic confidence caps:** Independently recompute each scenario's cap from its `depends_on_indicators` and `depends_on_patterns` per `llm-contract-v1.md` §5; confirm `final_band` never exceeds the strictest cap and `cap_reasons[]` is populated whenever `capped === true`.
- **[B] Unit test suites green:** Run `scoring/test_scoring.py` and `forecaster/test_forecaster.py` directly and verify 100% pass with zero skipped assertions.

---

## 3. Mobile-First Web Dashboard Audit (`dashboard/`)

Audit over both local HTTP (`latest.json`) and `file://` (`latest.js`) across **Mobile (`375×812` & `430×932`)** and **Desktop (`1280×800` & `1440×900`)** viewports, plus JS console error check (`0` uncaught errors / failed fetches).

### 3.1 Guardrails & Data Rendering
- **[B] Three separate score cards:** Severity, Systemic Risk (labeled *Structural vulnerability, not probability of collapse*), and Urgency render as 3 separate cards/bars; no composite score anywhere.
- **[B] Tap-to-expand score breakdowns:** Tapping each headline card and each indicator row reveals exact `inputs` (`level_stress`, `normalization_mode`, `co_movement`, `speed`, `accel_mag`, tier weights) and `domain_scores` without raw `[object Object]` or `undefined` strings.
- **[B] Inline provenance badges:** Every indicator and pattern displays `reliability`, `is_stale` (with age + `staleness_reason`), and `reporting_status` pills cleanly.
- **[B] `awaiting_llm_rubric` cards (`#2, #4, #7, #8`):** Display *"Awaiting LLM rubric"* (never `0` or `50`), show `raw_candidate_count`, and render clickable evidence links (`target="_blank" rel="noopener"`).
- **[B] Warning patterns panel:** `Active / Watch` vs `All 10` toggle works; `watch`, `watch_unconfirmed` (with cap reason), and `watch_incomplete` (missing proxy/rubric) have distinct non-alarmist badges; expanding shows all 3 distinct components and `weakest_evidence`.
- **[B] Scenarios & citations panel:** Shows *"Deterministic template (no LLM)"* badge, persistent analytical disclaimer, clickable citation chips (`cit_xx`), confidence cap tooltip/reasons, causal chains, and confirming/falsifying signal tables.
- **[B] Timestamp localization:** `generated_at` converts cleanly to `America/Toronto` with explicit timezone label (`EST`/`EDT`).

### 3.2 Layout, Readability & Visual Polish (Sample B — Compact Analyst Monitor)
- **[B] Zero horizontal overflow on mobile (`375px`):** No clipped cards, tables, or buttons; watchlist table collapses cleanly into stacked/scrollable mobile view with touch targets `>= 44px`.
- **[B] Readable sparklines & 3-series comparison chart:** Inline SVG sparklines render crisply at mobile and desktop widths (no collapsed `0px` SVGs, NaN path coordinates, or overlapping axis labels); tabular numerals (`tabular-nums`) align cleanly.
- **[B] Watchlist controls (`15 ↔ 125` scalable):** `Priority 15` | `All 125` toggle, Tier 1–6 filter chips, quick filters (`Deteriorating`, `Stale`, `Low reliability`), and click-to-inspect detail panel all work without layout jump.
- **[W] Calm, non-alarmist aesthetic:** Light-mode executive brief styling with muted neutral canvas, subtle hairlines, high contrast (`>= 4.5:1` for body text), and no flashing reds or doom framing.

---

## 4. Execution & Sign-Off Protocol

1. **Automated QA script** (`qa/run_qa_checks.py`): Runs all Section 1 & 2 programmatic assertions against `forecast.db`, `scored_snapshot_v1.json`, `forecast_v1.json`, and `dashboard/data/latest.{json,js}`, plus existing scoring/forecaster unit tests.
2. **Browser viewport audit**: Serve `dashboard/` locally, capture mobile (`390×844`) and desktop (`1280×800`) screenshots, verify zero console errors, test interactive expand/filter/toggle flows, and inspect `file://` fallback.
3. **Sign-off rule:** Zero open **[B] Blockers** to pass preview QA; **[W] Warnings** logged as prioritized polish items in Forecast LLM Huddle with owning teammate tagged.
