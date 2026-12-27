# Indicator-Based Forecasting Monitor

US early-warning analytical dashboard for Cherng's 15-indicator priority watchlist. Scores measure structural vulnerability and momentum. They are not probabilities of collapse.

## Run locally

```bash
npm start
```

The server listens on `PORT` (default `3000`) and serves `dashboard/` at `/`.

You can also serve the static files directly:

```bash
python3 -m http.server 3000 --directory dashboard
```

## Tests

```bash
python3 scoring/test_scoring.py
python3 -m unittest forecaster.test_forecaster
python3 qa/run_qa_checks.py
```

## Data

The Brief and Methodology & Sources views both read `dashboard/data/latest.json` (with `dashboard/data/latest.js` as a `file://` fallback). Rebuild the bundle with:

```bash
python3 dashboard/build_data.py
```
