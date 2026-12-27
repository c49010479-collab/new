# QA & Calibration Audit Report (v1 — Final Sign-Off)

Run: Saturday, Dec 26, 2026, 9:18 PM EST · Owner: QA & Calibration Reviewer  
Targets: `data/forecast.db`, `data/scored_snapshot_v1.json`, `data/forecast_v1.json`, `dashboard/data/latest.{json,js}`, `dashboard/index.html`

## Verdict: **PASS — SIGNED OFF FOR PREVIEW** (0 Blockers, 0 Open Calibration Warnings)

### Verified Fixes
- **UI Blocker Resolved (`dashboard/styles.css`, `dashboard/app.js`):** Zero horizontal overflow across `1280×800` desktop (`scrollWidth 1265`), `390×844` mobile (`0px` overflow), and `375×812` mobile (`0px` overflow); all 3 headline score cards (`65.6 / 39.0 / 18.0`) wrap cleanly with no clipped numbers; `SUP-03 Homelessness` renders cleanly instead of `#999`.
- **Calibration Warnings Resolved (`scoring/engine.py`, `config_v1.json`):** `IND-10` and `IND-04` now retain `deteriorating` via the 1Y/5Y trend guard (bringing Pattern 7 to `watch` alongside Patterns 3, 4, and 9); stale-survey Urgency decay (`0.25×`) dropped stale `IND-06` from `54.8 → 19.8` so fresh `IND-12 Bank capital adequacy (44.5)` leads national Urgency.

### Automated & Visual Checks (All Passing)
- **Unit tests:** `scoring/test_scoring.py` (5/5 pass) & `forecaster/test_forecaster.py` (7/7 pass).
- **Automated QA (`qa/run_qa_checks.py`):** 31/31 checks pass, 0 blockers, 0 warnings.
- **Layer 3 (`LLM_PROVIDER=none`):** 14/14 numbers verified, `validation_report.passed=true`, 0 invented probabilities, 3/3 scenarios confidence-capped (`moderate → low`) with reasons, `#2/#4/#7/#8` cleanly `awaiting_llm_rubric` with `scores: null`.
- **Browser audit (`qa/run_browser_audit.mjs`):** 0 console errors & 0 page errors over both HTTP (`latest.json`) and `file://` (`latest.js`), all 17 inline SVGs valid (0 NaNs), EST timestamp and disclaimers verified.
