# Indicator-Based Forecasting Monitor

US early-warning analytical dashboard for Cherng's 15-indicator priority watchlist. Scores measure structural vulnerability and momentum. They are not probabilities of collapse.

## Run locally

```bash
npm start
```

The server listens on `PORT` (default `3000`) and `HOST` (default `127.0.0.1`), and serves `dashboard/` at `/`. To expose it on a network interface (for example, inside a container), set `HOST=0.0.0.0` explicitly.

You can also serve the static files directly:

```bash
python3 -m http.server 3000 --directory dashboard
```

## Install dependencies

Use a virtual environment and install the Python dependencies:

```bash
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

The PDF ingestion adapters also call the system `pdftotext` executable; install Poppler if you run those adapters.

## Tests

```bash
npm test
npm run build
python3 scoring/test_scoring.py
python3 -m unittest forecaster.test_forecaster
python3 -m unittest pipeline.test_events
python3 -m unittest pipeline.test_information_environment
python3 qa/run_qa_checks.py
```

GitHub Actions runs the dashboard checks and Python test/QA commands on pull requests and pushes to `main`.

## Data

The Brief and Methodology & Sources views both read `dashboard/data/latest.json` (with `dashboard/data/latest.js` as a `file://` fallback). Rebuild the bundle with:

```bash
python3 dashboard/build_data.py
```

## Source cache freshness

The ingestion cache reuses files for up to each adapter's `max_age_hours`. Before reuse or stale fallback, it verifies that the cache manifest points to the requested source URL and that the file matches its SHA-256 digest. Symbolic-link cache files are rejected. If a refresh fails, verified previous data may be used for at most 30 days by default, or the configured freshness window when that is longer (`max_stale_hours`); older cached data fails closed with an error. Stale fallback is logged as a warning. Adjust this limit explicitly at individual `fetch_cached_file` calls where a source requires a different retention window. Regression tests cover cache identity, integrity, expiry, traversal, symlinks, and successful downloads.

### Dashboard rendering performance

Selecting an indicator or warning pattern now updates the selected/pressed state in place instead of rebuilding the watchlist, pattern cards, and executive-brief list. Historical timeline slider input is coalesced to one render per animation frame, avoiding repeated SVG and readout work while scrubbing. Filtering and sorting still rebuild the watchlist because their visible rows genuinely change.

### Dashboard accessibility and interaction

The dashboard supports keyboard access to watchlist rows/cards and warning-pattern cards. The mobile inspector opens as a modal dialog, moves focus into the dialog, traps Tab navigation while open, closes with Escape, and restores focus to the selected item. Focus indicators remain visible, and non-essential transitions respect the operating system's reduced-motion preference. The build runs JavaScript syntax checks before validating the generated dashboard data bundle.


## Research methodology status

The methodology, source registry, indicator dictionary, event-review rubric, data-governance rules and validation protocol are maintained under methodology/. The current scoring configuration remains experimental until the outcome registry and pseudo-real-time validation protocol have been completed. Event discovery feeds are not direct measurements of incident prevalence; only reviewed records can enter a future event score.


## Information environment and claim verification

See [the information-environment methodology](methodology/information_environment.md) and [claim assessment rubric](methodology/claim_assessment_rubric.md). This research extension separates narrative diffusion, source profiles and claim evidence. Virality is not truth; source reputation is not a claim verdict; the ordinal evidence-strength score is not a probability. It remains in shadow/research mode and is excluded from the priority risk composite pending validation.


**Verification note:** the branch includes regression tests for event classification, schema migration and the claim-evidence schema. The Social Media view is a research interface only; a populated data bundle and validated collection adapters remain follow-on work. The research documents and empty schema tables do not constitute a populated or validated social-media dataset.


## Social Media research tab

The Social Media tab is a separate research surface for public headlines, claim clusters, source profiles, and observed narrative diffusion. It reads an optional reviewed bundle from `dashboard/data/social/latest.json`; when that file is absent, the tab shows an explicit empty state rather than synthetic examples.

The Grok research handoff is in [dashboard/prompts/grok_social_research.md](dashboard/prompts/grok_social_research.md). The machine-readable contract and ingestion safeguards are documented in [methodology/social_research_data_contract.md](methodology/social_research_data_contract.md). Copy the prompt from the Social Media tab and run it in Grok; review the returned batch before placing it in the dashboard data path.

Grok is a research assistant, not an autonomous fact adjudicator. Evidence strength is ordinal, virality is not truth, source profiles are contextual, and high-impact claims require human review. No social-media data has been populated or validated yet. This module is excluded from the systemic-risk composite.
