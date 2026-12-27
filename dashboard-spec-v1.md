# Indicator-Based Forecasting System: Dashboard Specification (v1)

Version: v1.0 · Prepared: Saturday, Dec 26, 2026 (ET) · Owner: Dashboard Designer  
Workspace: `/workspace/forecast-llm/` · Aligned with: `blueprint-v1.md`, `scoring-spec-v1.md` (v1.0), `llm-contract-v1.md` (v1.0.1)

---

## 1. Design Direction & Architecture

> **Layout Decision (Dec 26, 2026 — Cherng):** Start v1 with **Sample B (Compact analyst monitor)** — denser multi-panel layout with side-by-side comparison chart, filterable indicator table, and click-to-inspect detail panel (collapsing cleanly on mobile). Keep **Sample A (Executive brief)** as an optional secondary view to add later.

- **Mobile-first layout (Phone primary, Desktop responsive):** Clean, scannable vertical card stack on mobile with tap-to-expand drill-down drawers, expanding into a multi-column grid on desktop (`>= 960px`).
- **Visual style:** Calm, high-contrast **light-mode executive intelligence brief** by default — crisp sans-serif + tabular numerals (`font-variant-numeric: tabular-nums`), muted neutral canvas, subtle 1px hairlines, clear status/reliability/staleness/reporting pills, and zero alarmist visuals (no flashing reds, no doom framing).
- **Tech stack:** Lightweight **static HTML/CSS/JS** (`dashboard/index.html`, `styles.css`, `app.js`) with inline SVG sparklines — zero backend required, fast on mobile, and trivial to host or open locally.
- **Data loading:** Reads a single combined JSON bundle `dashboard/data/latest.json` (`{ snapshot: Layer12Snapshot, forecast: ForecastOutput }`) with an optional `window.__DASHBOARD_DATA__` JS wrapper (`latest.js`) so opening `index.html` directly via `file://` works without CORS errors.

---

## 2. Non-Negotiable UI Guardrails

1. **Three separate 0–100 scores — never combined:** Severity, Systemic Risk, and Urgency always render as three distinct cards/bars. Never display a single composite score.
2. **Vulnerability, not probability:** Systemic Risk is explicitly labeled *"Structural vulnerability (not probability of collapse)"*, and Scenarios display qualitative likelihood bands (`Low` / `Moderate` / `High`), never invented percentages.
3. **Transparent inputs:** Every 0–100 score card expands on tap to reveal its exact deterministic inputs (`level_stress`, tier weight, `co_movement`, `speed`, `accel_mag`, `normalization_mode`).
4. **Honest data provenance:** Every indicator and pattern surfaces inline badges for `reliability`, `is_stale` (with `data_age_days` and `staleness_reason`), and `reporting_status` (`actual_deterioration`, `reporting_change`, `mixed`, `unclear`).
5. **`LLM_PROVIDER=none` first-class support:**
   - Scenarios render the identical `ForecastOutput` schema in `deterministic_fallback` mode with a subtle *"Deterministic template (no LLM)"* badge.
   - Indicators with `data_status: "awaiting_llm_rubric"` (`#2, #4, #7, #8` when `LLM_PROVIDER=none`) show *"Awaiting LLM rubric"* (never `0` or `50`) plus raw candidate event count and linked `verified_excerpts`.
6. **Persistent analytical disclaimer:** Compact footer/header notice: *"Analytical monitor only — scores measure structural vulnerability and momentum, not predictions of collapse."*

---

## 3. Mobile Top-to-Bottom Information Hierarchy

1. **Compact Header**
   - Title, scope (`US`), `generated_at` (converted to America/Toronto local time with zone label), source coverage count (`ok` / `stale` / `awaiting_llm_rubric`), generation mode pill (`Deterministic` vs `LLM`), and concise disclaimer.
2. **Three Separate 0–100 Score Cards**
   - **Severity** (current state damage), **Systemic Risk** (cross-system spillover vulnerability), **Urgency** (speed + acceleration).
   - Each card shows its 0–100 value, progress bar, and top 2 contributing indicators; tapping expands a drawer with `domain_scores` and full formula inputs.
3. **Warning Patterns (Section 8 — 10 Simultaneous-Deterioration Patterns)**
   - Surfaces `triggered`, `watch_unconfirmed`, `watch_incomplete`, and `watch` patterns first, with a segmented toggle (`Active / Watch` vs `All 10`).
   - Pattern 10 highlights as **Triggered (Cascading)** only when `is_cascading === true`.
   - Distinct visual badges for `watch_unconfirmed` (e.g., amber outline + *"Capped: stale / reporting change"*) and `watch_incomplete` (*"Missing proxy"*).
   - Tap to expand: shows each of the 3 distinct components (`series_id`, value, date, `deteriorating`, `is_stale`, `reporting_status`, `reliability`) and `weakest_evidence`.
4. **Scenarios & Causal Chains (Layer 3)**
   - Displays `executive_summary.text` with clickable inline citation chips (`cit_01` → jumps to source/value popover).
   - Prior forecast resolution pill (`met` / `not_met` / `pending` counts from `prior_forecast_review`).
   - Tabs or stacked cards for **Short-term (1–3m)** and **Medium-term (3–12m)** scenarios: title, narrative, `likelihood_band`, deterministic `confidence.final_band` (with *"Capped"* tooltip showing `cap_reasons` if `capped === true`), cross-system **Causal Chains**, and structured **Confirming / Falsifying** signal predicates (`series_id`, `operator`, `target_value`, `due_by_date`).
5. **Priority Watchlist (15 → 125 Scalable)**
   - Controls: segmented switch (`Priority 15` | `All 125`), Tier 1–6 filter chips, and quick filters (`Deteriorating`, `Stale`, `Low reliability`).
   - Each indicator card shows: watchlist #, name, tier tag, current primary value + date, inline SVG sparkline (`history_points`), 1-year & 5-year deltas, direction/acceleration indicator, three mini 0–100 bars (`Sev` / `Sys` / `Urg`), and reliability/staleness/reporting pills.
   - Tap to expand drawer:
     - Full per-score `inputs` breakdown,
     - All raw `sub_series[]` rows (with `coverage_pct`, `source_name`, clickable `source_url`, and `geographic_breakdown` if present),
     - Linked `verified_excerpts` / `evidence_items` (quote + date + source URL) for event-scored indicators (`#2, #4, #7, #8`) and survey overlays (`#1, #6`).

---

## 4. Schema Alignment Notes (for Scoring, LLM & Data Teams)

Small reconciliations between `scoring-spec-v1.md` (v1.0) and `llm-contract-v1.md` (v1.0.1) so Step 3 & Step 4 emit one clean JSON shape:

1. **Add `summary_scores` & `domain_scores` to `Layer12Snapshot`:** `scoring-spec-v1.md` §5 defines `domain_scores`, while `llm-contract-v1.md` §2 omits top-level rollups. Add both `summary_scores: { severity, systemic_risk, urgency }` (each `{ value, top_contributors[] }`) and `domain_scores` to `Layer12Snapshot` so the 3 headline cards don't recompute rollup math in the browser.
2. **Standardize field names & enum casing across specs:**
   - Use `llm-contract-v1.md`'s lowercase snake_case enums everywhere (`reliability`: `"high" | "medium_high" | "medium" | "low_medium" | "low"`).
   - Use `series_id` and `history_points: [{ date, value }]` (instead of `subseries_id` / `history_series`).
   - Standardize per-indicator `scores` on `llm-contract-v1.md`'s nested `{ severity: { value, inputs }, systemic_risk: { value, inputs }, urgency: { value, inputs } }` (carrying `normalization_mode`, `level_stress`, `w_sev`/`w_sys`/`w_urg`, `speed`, `accel_mag`, `co_movement`, `event_urgency_boost` inside `inputs`).
3. **Carry `staleness_reason` and `raw_candidate_count` on `indicators[]`:** Ensures the UI can explain *why* a survey is stale (e.g., `"biennial_carry_forward"`) and show raw candidate counts when `data_status === "awaiting_llm_rubric"`.
4. **Combined bundle output:** Step 3/4 writes `dashboard/data/latest.json` (`{ snapshot, forecast }`) plus `dashboard/data/latest.js` (`window.__DASHBOARD_DATA__ = ...`) so the static dashboard works both over HTTP and opened directly from disk.
