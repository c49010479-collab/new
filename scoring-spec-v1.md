# Indicator-Based Forecasting System: Scoring & Warning Pattern Specification (v1)

Version: v1.0 · Owner: Scoring & Risk Analyst · Status: Ready for Step 2/3 implementation  
Applies to: Layer 1 (Deterministic Scoring & Validation) and Layer 2 (10 Simultaneous-Deterioration Warning Patterns)  
Scope: US 15-indicator priority watchlist (expandable to all 125 indicators across Tiers 1–6)

---

## 0. Core Analytical Guardrails

1. **Three separate 0–100 scores — never combined into one composite index.** Every indicator (and any domain/system summary) reports **Severity**, **Systemic Risk**, and **Urgency** separately.
2. **Vulnerability, not probability.** Systemic Risk measures structural vulnerability to cross-system spillover, never a statistical probability of national collapse.
3. **No flat floors that trigger false alarms.** Tier importance weights amplify *actual* deterioration; a healthy or historically average indicator must score low regardless of tier.
4. **No double-counting.** Raw sub-series are stored independently in SQLite. Pattern components and cross-indicator rollups must draw from distinct underlying series.
5. **Separate real deterioration from reporting artifacts and stale surveys.** Changes driven by reporting coverage shifts, complaint-only spikes, news-volume-only surges, or stale survey carry-forwards are explicitly flagged and cannot unilaterally trigger a warning pattern.
6. **All weights, thresholds, and anchors live in config** (`config/scoring_v1.json`) and every computed score outputs its full `score_breakdown` so Cherng can inspect and tune every input.

---

## 1. Per-Indicator Tracking Fields & Normalization (Layer 1)

### 1.1 Orientation (`worse_direction`)
Every raw sub-series has a fixed orientation in config:
- `higher_is_worse` (e.g., unemployment rate, 90+ day delinquency, violent crime rate, debt/GDP, 10-yr yield, event-rubric scores)
- `lower_is_worse` (e.g., GSS interpersonal trust, Pew/Gallup institutional confidence, Tier 1 leverage ratio, real wage growth, real GDP growth, formal volunteering rate)

Let $s \in \{+1, -1\}$ be $+1$ for `higher_is_worse` and $-1$ for `lower_is_worse`. All signed changes are oriented into **deterioration space**:
$$\Delta_{\text{bad}} = s \cdot (x_t - x_{t-1})$$
so $\Delta_{\text{bad}} > 0$ always means worsening, and $\Delta_{\text{bad}} < 0$ always means improving.

### 1.2 Standard Per-Indicator Output Fields
For each indicator (and underlying sub-series), Layer 1 computes:
- `indicator_id`, `subseries_id`, `tier` (1–6), `is_priority_15` (bool)
- `current_value`, `observation_date`, `cadence` (`daily | weekly | monthly | quarterly | annual | biennial | event`)
- `prev_period_value`, `prev_period_date`, `delta_period_abs`, `delta_period_pct`
- `yoy_value`, `delta_1y_abs`, `delta_1y_pct`
- `five_year_value`, `delta_5y_abs`, `delta_5y_pct`
- `historical_mean`, `history_span_years`, `history_obs_count`
- `geographic_distribution` (nullable JSON/summary where available, e.g., NY Fed state delinquency, US Courts districts, CPS/GSS regions)
- `history_series` (lightweight array of `{date, value}` for dashboard sparklines)
- `level_stress` $\in [0, 1]$ (see §1.4)
- `direction` $\in \{\text{improving}, \text{stable}, \text{deteriorating}\}$
- `acceleration` (bool) + `acceleration_mag` $\in [0, 1]$
- `reliability` $\in \{\text{High}, \text{Medium-High}, \text{Medium}, \text{Low-Medium}, \text{Low}\}$
- `data_age_days`, `is_stale` (bool)
- `reporting_status` $\in \{\text{actual\_deterioration}, \text{reporting\_change}, \text{mixed}, \text{unclear}, \text{not\_applicable}\}$
- `reporting_notes` (plain-language reason, e.g., FBI coverage delta or complaint-only caveat)
- `source_url`, `source_hash`, `retrieved_at`

### 1.3 Direction, Speed, and Acceleration
Let $\sigma_{\Delta}$ be the trailing 5-year standard deviation of period-to-period changes (or full available history if $<5$ years; fallback to a configured domain scale $\sigma_{\text{cfg}}$ if $<6$ observations).

- **Dead-band for `direction`** (default $k_{\text{dead}} = 0.25$):
  - `deteriorating` if $\Delta_{\text{bad}} > +k_{\text{dead}} \cdot \sigma_{\Delta}$
  - `improving` if $\Delta_{\text{bad}} < -k_{\text{dead}} \cdot \sigma_{\Delta}$
  - `stable` otherwise
- **Normalized `speed`** $\in [0, 1]$ (only positive deterioration contributes to upward urgency):
  $$\text{speed} = \text{clip}\!\left(\frac{\max(0, \Delta_{\text{bad}})}{2.5 \cdot \sigma_{\Delta}},\; 0,\; 1\right)$$
  *(For slow-moving annual/quarterly series, also evaluate the 1-year change $\Delta_{\text{bad,1y}}$ against $2.5 \cdot \sigma_{\Delta,\text{1y}}$ and take the max of period speed and 1-year speed so steady multi-quarter slides aren't masked by small single-quarter steps.)*
- **Second difference (`acceleration`)**:
  $$\Delta^2_{\text{bad}} = \Delta_{\text{bad}, t} - \Delta_{\text{bad}, t-1}$$
  - `acceleration = true` iff `direction == "deteriorating"` **and** $\Delta_{\text{bad}, t} > \Delta_{\text{bad}, t-1}$ **and** $\Delta^2_{\text{bad}} > 0.25 \cdot \sigma_{\Delta}$.
  - Normalized magnitude:
    $$\text{accel\_mag} = \text{clip}\!\left(\frac{\max(0, \Delta^2_{\text{bad}})}{2.0 \cdot \sigma_{\Delta}},\; 0,\; 1\right) \quad \text{if } \Delta_{\text{bad}, t} > 0 \text{ else } 0$$

### 1.4 Fix 4 — `level_stress` Normalization & Fixed Anchors for Short-History / Event Series
Historical percentiles (`level_percentile`) are only statistically meaningful with enough history. Layer 1 uses **two explicit normalization modes**, stored as `normalization_mode` on every series:

1. **`historical_percentile` (default for mature quantitative series)**
   - **Minimum history gate:** `history_span_years >= 5.0` **and** minimum observation counts (`>= 60` monthly, `>= 20` quarterly, `>= 5` annual/biennial, `>= 200` weekly/daily).
   - Oriented empirical percentile $p \in [0, 1]$ within the full stored history (where $0$ = best historical reading, $1$ = worst historical reading).
   - To prevent a median reading ($p = 0.50$) from looking alarming, map $p$ to `level_stress` via a piecewise baseline-anchored curve (configurable):
     - $p \le 0.50 \implies \text{level\_stress} = 0.30 \cdot (p / 0.50)$ (healthy-to-median maps to $0.00\text{–}0.30$)
     - $p > 0.50 \implies \text{level\_stress} = 0.30 + 0.70 \cdot ((p - 0.50) / 0.50)$ (above-median deterioration ramps steeply from $0.30\text{–}1.00$)
2. **`fixed_anchor` (mandatory for short-history series and all event-rubric series)**
   - Used whenever a series fails the minimum history gate (e.g., FRED `BAMLH0A0HYM2`, which only holds ~3 years on FRED) **or** is an LLM-rubric event indicator (`#2, #4, #7, #8`) until 5 years of version-consistent rubric history exist.
   - **Short-history quantitative series:** map raw value linearly (clipped to $[0, 1]$) between configured `[calm_anchor, crisis_anchor]` reference points grounded in historical US norms:
     - Example `BAMLH0A0HYM2` (ICE BofA US High Yield OAS): `calm_anchor = 3.0%` ($\text{stress} = 0.15$), `elevated_anchor = 5.0%` ($\text{stress} = 0.55$), `crisis_anchor = 8.0%+` ($\text{stress} = 1.00$).
     - Example FDIC Bank Failures (trailing 4 quarters): `0` failures $= 0.00$, `1–2` $= 0.25$, `3–5` $= 0.50$, `6–10` $= 0.75$, `>10` $= 1.00$.
   - **Event-rubric series (`#2, #4, #7, #8`):** deterministic aggregator computes a monthly raw rubric score $R \in [0, 100]$ from classified, de-duplicated incidents using fixed rubric anchor bands (never percentiles over 1–3 months of bootstrap data), so $\text{level\_stress} = R / 100$.
   - **Rubric version lock:** every event score stores `rubric_version`. A rubric or model version change sets `reporting_status = "reporting_change"` on the transition period so a prompt tweak is never mistaken for real deterioration.

---

## 2. Fix 1 — Three Separate 0–100 Scores (Stress-Scaled, No Flat Floors)

### 2.1 Tier Weight Table (from `framework-source.txt` Sections 1–6)
All three tier weights live in `config/scoring_v1.json`:
- **Severity tier weight ($w_{\text{sev}}$):** `Extreme = 1.00`, `Very high = 0.85`, `High = 0.70`, `Moderate-high = 0.55`, `Moderate = 0.40`
- **Systemic tier weight ($w_{\text{sys}}$):** `Extreme = 1.00`, `Very high = 0.85`, `High = 0.70`, `Moderate-high = 0.55`, `Moderate = 0.40`
- **Urgency tier weight ($w_{\text{urg}}$):** `Immediate = 1.00`, `High = 0.80`, `Medium = 0.55`, `Low = 0.35`

### 2.2 Severity Score (0–100) — *How damaging is the current state?*
Instead of adding a flat $+40 \cdot w_{\text{sev}}$ floor, tier importance **scales** actual stress:
$$\text{Severity} = 100 \cdot \text{level\_stress} \cdot \left(0.60 + 0.40 \cdot w_{\text{sev}}\right)$$
- **Behavior check:**
  - Healthy Extreme indicator ($\text{level\_stress} = 0.05$, $w_{\text{sev}} = 1.0$): $\text{Severity} = 5.0$ (not 40!).
  - Median Extreme indicator ($p = 0.50 \implies \text{level\_stress} = 0.30$): $\text{Severity} = 30.0$ (does **not** falsely trip Layer 2!).
  - 90th-percentile Extreme indicator ($p = 0.90 \implies \text{level\_stress} = 0.86$): $\text{Severity} = 86.0$.
  - 90th-percentile High indicator ($p = 0.90$, $w_{\text{sev}} = 0.70$): $\text{Severity} = 75.7$.

### 2.3 Systemic Risk Score (0–100) — *How likely is it to spread into other systems? (Vulnerability, not probability)*
Systemic Risk must be gated by **active stress** (`own_stress`) and amplified by **cross-system co-movement** (`co_movement`):
- Let `own_stress` $= \max(\text{level\_stress},\; 0.75 \cdot \text{speed})$ so either a severe level *or* a sharp deterioration activates systemic vulnerability.
- Let `co_movement` $\in [0, 1]$ be the fraction of *distinct* partner indicators (in Section 8 patterns containing this indicator, excluding self and duplicate sub-series) that are currently deteriorating (and not capped solely by `reporting_change`).
$$\text{Systemic Risk} = 100 \cdot \text{own\_stress} \cdot w_{\text{sys}} \cdot \left(0.45 + 0.55 \cdot \text{co\_movement}\right)$$
- **Behavior check:**
  - Healthy Extreme indicator ($\text{own\_stress} = 0.05$, `co_movement` $= 0$): $\text{Systemic Risk} = 2.3$ (not 50!).
  - Isolated stressed Extreme indicator ($\text{own\_stress} = 0.80$, `co_movement` $= 0$): $\text{Systemic Risk} = 36.0$ (elevated, not systemic yet).
  - Contagious Extreme indicator ($\text{own\_stress} = 0.80$, `co_movement` $= 1.0$): $\text{Systemic Risk} = 80.0$.

### 2.4 Urgency Score (0–100) — *How quickly could it worsen or become hard to reverse?*
Urgency is driven by deterioration **speed**, **acceleration**, and **tier urgency**, gated so an *improving* or *flat healthy* indicator cannot score high:
- Let `active_pressure` $= \text{clip}(0.55 \cdot \text{speed} + 0.30 \cdot \text{accel\_mag} + 0.15 \cdot \max(0, \text{level\_stress} - 0.50) \cdot 2,\; 0,\; 1)$.
$$\text{Urgency} = 100 \cdot \text{active\_pressure} \cdot \left(0.55 + 0.45 \cdot w_{\text{urg}}\right)$$
- **Event overlay rule for slow surveys (`#1` and `#6`):** Between biennial survey waves, the GDELT/DOJ event overlay may add an `event_urgency_boost` (capped at $+25$ points, tagged `Low` reliability with linked evidence) to **Urgency only** — it never alters the survey value or `Severity`.
- **High-severity event override (`#2, #4, #7, #8`):** If a single verified incident in the last 30 days hits maximum rubric severity (e.g., weight $\ge 6$ or Supreme Court non-compliance finding), set a floor of `active_pressure >= 0.70` for 30 days, with the specific incident linked in `score_breakdown`.

### 2.5 System-Level Rollup (Avoiding Double-Counting Across the 15/125 Indicators)
When summarizing the overall system (e.g., for dashboard header KPIs), **never** take a flat average or sum across all indicators (which over-weights correlated clusters like Banking `#11/#12` or Economy `#9/#10/#13`). Instead:
1. Group indicators into their 6 analytical domains from `framework-source.txt` Section 10 (Social cohesion & safety, Ethical & civic integrity, Financial system, Government & institutions, Household & business economy, Infrastructure & resilience).
2. Within each domain, compute the domain's **Severity**, **Systemic Risk**, and **Urgency** as a **top-weighted blend** (`0.60 × max_indicator + 0.40 × domain_mean`, excluding `reporting_change`-only spikes) so overlapping series inside one domain cannot double-count.
3. National headline scores (still 3 separate 0–100 numbers) are the **attention-weighted average across domains** (configurable weights, default balanced across active domains in v1 since Infrastructure has no priority-15 indicator yet).

---

## 3. Fix 3 — Reporting-vs-Deterioration, Staleness & Reliability Gating

### 3.1 Staleness Thresholds (`is_stale`)
An indicator is flagged `is_stale = true` when `data_age_days` exceeds its cadence threshold:
- `daily`: $> 14$ days
- `weekly`: $> 28$ days
- `monthly`: $> 75$ days (accounts for ~30–45 day publication lag on BLS/FBI)
- `quarterly`: $> 150$ days (accounts for ~60–90 day lag on FDIC/NY Fed/US Courts)
- `annual`: $> 450$ days
- `biennial`: $> 400$ days (GSS / CPS carried forward between 2-year waves are explicitly flagged `is_stale = true` with `staleness_reason = "biennial_carry_forward"`)

### 3.2 Deterministic `reporting_status` Rules
Every indicator gets a `reporting_status` each refresh:
- **FBI Violent Crime / Hate Crime (`#3`, `#1` proxy):**
  - Drop any month with `coverage_pct < 85%` from primary trend calculation.
  - Compare `coverage_pct` against the prior comparison window: if $|\Delta \text{coverage\_pct}| > 3.0$ percentage points, set `reporting_status = "reporting_change"` (if rate moved in the same direction as coverage) or `"mixed"` (if rate moved more than twice the coverage shift).
- **Complaint-driven data (IC3 in `#5`):**
  - Default `reporting_status = "mixed"` when complaints rise unless DOJ charity-fraud enforcement actions also increased in the same 12-month window (`actual_deterioration`).
- **Survey data (`#1, #6, #15`, Gallup/Pew):**
  - If the publisher metadata notes a mode change (e.g., GSS face-to-face to web/phone) between comparison waves, set `reporting_status = "mixed"` for that wave transition.
- **Event-scored indicators (`#2, #4, #7, #8`):**
  - Compare GDELT mention/volume growth against confirmed distinct incident count (de-duplicated + DOJ/Federal Register/reputable-source confirmed). If volume rose $> 30\%$ while confirmed incidents stayed flat or fell, set `reporting_status = "reporting_change"`.
  - On a `rubric_version` change, set `reporting_status = "reporting_change"` until back-scored under the new version.
- **Mature quantitative series (BLS, Treasury, FDIC, NY Fed, US Courts):**
  - Default `actual_deterioration` when deteriorating (`not_applicable` when stable/improving), unless a revision hash check flags a methodological restatement (`mixed`).

### 3.3 Deterministic Confidence Cap Hints (for Layer 3 & Dashboard)
Layer 1/2 emits a `confidence_cap` $\in \{\text{high}, \text{moderate}, \text{low}\}$ on every indicator and pattern so Layer 3 enforces it deterministically:
- Any dependency on `Low` reliability or `reporting_change` $\implies$ cap at `low`.
- Any dependency on `is_stale = true`, `Low-Medium` reliability, or `mixed` reporting status $\implies$ cap at `moderate`.
- All dependencies `Medium-High`/`High`, fresh, and `actual_deterioration` $\implies$ `high` allowed.

---

## 4. Fix 2 — Warning Pattern Detector (Layer 2: 10 Section 8 Patterns)

### 4.1 Component "Deteriorating" Rule (Decoupled from Static Tier Weights)
A pattern component counts as **deteriorating** iff:
1. Layer 1 marks its `direction == "deteriorating"`, **OR**
2. Its stress is elevated (`level_stress >= 0.65`, i.e., roughly $\ge 75\text{th}$ percentile or rubric $\ge 65$) **and** `direction != "improving"`.

*(Note: Using `level_stress >= 0.65` instead of `Severity >= 60` ensures that a median Extreme indicator cannot trigger a pattern just because of its tier.)*

### 4.2 Pattern Status & Anti-False-Alarm Gating
Each pattern has $N$ distinct components (all $N = 3$ in Section 8). Let $D$ be the count of deteriorating components, $M$ be the count of `missing/TBD` components, and $U$ be the count of deteriorating components whose signal is **unconfirmed** (`reporting_status == "reporting_change"` **or** `is_stale == true`).

- **Missing-component guard:** A pattern with $M > 0$ unverified/TBD components can **never** reach `triggered` (at most `watch_incomplete` if all $N - M$ available components are deteriorating). Missing proxies never silently shrink a 3-component rule into a 2-component trigger.
- **Status rules (when $M = 0$):**
  - **`triggered`**: $D = N$ **and** $U = 0$ (all components deteriorating on fresh, non-reporting-change signals; at most 1 `Low`-reliability event component unless confirmed by official DOJ/FedReg records).
  - **`watch_unconfirmed`**: $D = N$ **and** $U > 0$ (all components deteriorating, but at least one is `reporting_change` or `stale` — surfaced prominently with the caveat rather than firing a hard alarm).
  - **`watch`**: $D = N - 1$ (all but one component deteriorating).
  - **`inactive`**: $D < N - 1$.

### 4.3 Deduplicated Component Mapping for All 10 Patterns
Every component maps to a **distinct raw sub-series** so no single feed is counted twice inside a pattern:

| # | Section 8 Pattern | Component A (distinct sub-series) | Component B (distinct sub-series) | Component C (distinct sub-series) | Anti-Double-Count / Gap Note |
|---|---|---|---|---|---|
| **1** | Social cohesion & public-order crisis | `#1` GSS interpersonal/racial trust (`TRUST`) | `#2` Political violence event rubric (GDELT + DOJ) | Gallup confidence in police (supporting) | Distinct social, event, and police series. |
| **2** | Civic trust deterioration | **General fraud:** IC3 total complaints / FTC fraud losses (or non-charity DOJ fraud) | **Charity abuse:** `#5` DOJ charity-fraud enforcement actions + IC3 charity complaints | **Declining donations:** `#15` Giving USA inflation-adjusted giving / CPS volunteering | **Fix 2 applied:** Splits general fraud from charity-specific abuse so `#5` is never counted twice. |
| **3** | Economic & household financial crisis | `#9a` Unemployment rate (`LNS14000000`) | `#10a` Household 90+ day delinquency (NY Fed all-debt) | `#13a` Business bankruptcies (US Courts Table F-2) | Distinct labor, household, and business series. |
| **4** | Potential systemic banking crisis | `#11a` Deposit outflows (FDIC `DEP` QoQ/YoY or FRED `DPSACBW027SBOG`) | `#11b` Liquidity stress (FDIC uninsured deposit share + `WRESBAL` / `BAMLH0A0HYM2`) | `#11c` Bank failures (FDIC trailing-4Q failure count) | Separated into 3 non-overlapping banking stress axes. |
| **5** | Institutional crisis | `#8` Constitutional compliance rubric | `#6b` Judicial distrust (GSS `CONJUDGE` / Gallup Supreme Court) | `#7` Federal-state cooperation rubric | Distinct court-trust survey vs. event rubrics. |
| **6** | Local community deterioration | `#3` FBI CDE violent crime rate (`coverage >= 85%`) | Homelessness (**TBD** — HUD PIT count to verify in Step 2) | `#13b` Business closures (Census BDS establishment exits / Table F-2) | Capped at `watch_incomplete` until HUD PIT is verified. |
| **7** | Household living-standard deterioration | Inflation (`CUUR0000SA0` CPI-U YoY) | `#9b` Wage stagnation (`CES0500000013` real hourly earnings YoY) | `#10b` Housing distress (NY Fed mortgage 90+ delinquency / `DRSFRMACBS`) | Uses CPI-U, real wages, and mortgage delinquency as distinct sub-series (note: real wages = nominal / CPI, so require CPI $> 3.5\%$ AND real wages $\le 0\%$ to avoid pure-inflation double-counting). |
| **8** | Democratic legitimacy vulnerability | `#4` Misinformation & info integrity rubric | `#2b` Political hostility / intimidation (distinct from `#4` disinformation items) | Election distrust (**TBD** — Pew/Gallup election-admin trust to verify in Step 2) | Capped at `watch_incomplete` until election-trust series is verified. |
| **9** | Fiscal sustainability concerns | **Debt/fiscal load (`#14a`):** Debt/GDP (`GFDEGDQ188S`) + Net Interest / Receipts (Treasury MTS) | **Bond yields (`#14b`):** 10-yr Treasury yield (`DGS10` / Treasury XML) | **Weak growth (`#14c`):** Real GDP growth (`A191RL1Q225SBEA`) + unemployment trend | **Fix 2 applied:** Evaluates `#14a`, `#14b`, `#14c` as 3 separate sub-series instead of feeding a pre-collapsed `#14` composite alongside yields and GDP. |
| **10** | Potential cascading national crisis | **Social distrust:** `#1` or `#6` deteriorating | **Economic distress:** `#9`, `#10`, or `#13` deteriorating | **Institutional paralysis:** `#7` or `#8` deteriorating | **Cascading escalation rule:** Highlighted as **Triggered (Cascading)** only when all 3 pillars are deteriorating **AND** at least 2 of Patterns 1–9 are `triggered` (or `watch_unconfirmed` if any pillar is stale/unconfirmed). |

---

## 5. Layer 1/2 Output Contract Hints (for LLM Architect & Dashboard Designer)

Every scored snapshot emitted to Layer 3 and the Dashboard includes:
- `snapshot_meta`: `{generated_at, spec_version: "1.0", config_hash, indicator_count, priority_15_count}`
- `domain_scores`: per-domain `{severity, systemic_risk, urgency}` (never combined into 1 number)
- `indicators[]`: full §1.2 fields + `scores: {severity, systemic_risk, urgency}` + `score_breakdown: {level_stress, normalization_mode, w_sev, w_sys, w_urg, speed, accel_mag, co_movement, event_urgency_boost}` + `confidence_cap` + `evidence_items[]` (for event-scored indicators: `{date, source, url, quote, category, severity_weight, rubric_version}`)
- `patterns[]`: for each of Patterns 1–10: `{pattern_id, name, status, deteriorating_count, total_components, missing_count, unconfirmed_count, confidence_cap, components: [{label, subseries_id, value, date, deteriorating, is_stale, reporting_status, reliability}], weakest_evidence}`

---

## 6. Verification Plan for Step 3 Implementation
Before checking in with Cherng at the end of Step 3, the scoring engine must pass unit tests covering:
1. **No-false-alarm test:** An Extreme-tier indicator at its 50th historical percentile with `stable` direction scores `Severity <= 35`, `Systemic Risk <= 25`, `Urgency <= 15`, and does **not** count as deteriorating in Layer 2.
2. **Reporting-change gating test:** An FBI violent crime rise accompanied by a $+5$pp coverage jump sets `reporting_status = "reporting_change"` and caps any dependent pattern at `watch_unconfirmed`.
3. **Stale-survey gating test:** A biennial GSS wave $>400$ days old sets `is_stale = true`, caps dependent patterns at `watch_unconfirmed`, and confirms event overlays only touch `Urgency`.
4. **Anti-double-counting test:** Pattern 2 and Pattern 9 each verify all 3 component `subseries_id`s are unique; Pattern 6 and Pattern 8 cannot reach `triggered` while any component is `missing`.
5. **Short-history anchor test:** `BAMLH0A0HYM2` and newly initialized event rubrics use `fixed_anchor` mode rather than noisy short-window percentiles.
