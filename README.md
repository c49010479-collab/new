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
python3 -m unittest intelligence.test_intelligence -v
python3 qa/run_qa_checks.py
```

GitHub Actions runs the dashboard checks and Python test/QA commands on pull requests and pushes to `main`.

## Optional news intelligence

The supplemental GDELT news-attention analysis is documented in [docs/news-social-intelligence.md](docs/news-social-intelligence.md). Run it independently with `python3 -m intelligence.run`; it writes `data/intelligence_latest.json` and does not modify existing scores or forecasts. Social listening remains disabled until a supported provider and data-provenance contract are configured.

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

## Optional Google Trends intelligence

The supplemental Google Trends overlay uses weekly US CSV exports from Google Trends Explore because the official API remains an alpha with limited access. See [docs/google-trends-intelligence.md](docs/google-trends-intelligence.md) for setup. Place configured exports in `data/google_trends/`, then run `python3 -m intelligence.run`. Missing exports are reported explicitly; no search data is fabricated. The output remains evidence-only and does not alter forecasts or risk scores. Test with `python3 -m unittest intelligence.trends.test_trends -v`.
