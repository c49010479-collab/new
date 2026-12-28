# Google Trends Intelligence Overlay

This is an optional, evidence-only extension of the news intelligence layer. It
adds relative search-interest context and does not alter deterministic indicator
scores, warning-pattern scores, or forecast outputs.

## Data access and first-run setup

Google's official Trends API is currently an alpha with limited tester access.
This integration therefore uses Google Trends' supported CSV export workflow
rather than reverse-engineered/private endpoints or the archived `pytrends`
library. If official API access becomes available to this project, a provider
adapter can replace the CSV importer without changing the analysis contract.

For each topic in `intelligence/trends/config.json`:

1. Open <https://trends.google.com/trends/explore>.
2. Select the configured search term, United States geography, and a weekly time
   interval. Use the same geography and date range convention for all exports.
3. Export the chart data as CSV.
4. Save it under `data/google_trends/<filename>.csv`, using the configured filename.
5. Run `python3 -m intelligence.run`.

The collector reads the first time-series column from the standard Explore CSV
format, records a SHA-256 hash, and reports missing files as unavailable rather
than treating missing observations as zero. Standard UI exports are normalized
within each request; do not compare raw levels across separate exports as if
those levels were on a common absolute scale. For longitudinal comparisons,
keep the same query, geography, category, property, and export methodology.

## Metrics

- Attention anomaly: recent four weeks against the preceding 52-week baseline
  using the existing z-score summary.
- Acceleration: percentage change in mean interest for the latest four weeks
  versus the preceding four weeks.
- Persistence: number of recent eight weeks above the historical mean plus one
  standard deviation, when enough baseline history exists.
- Lagged association: exploratory correlation between Trends observations and
  subsequent indicator changes at configured lags.

Values are relative search interest, not absolute search counts. Search activity
can reflect curiosity, news exposure, seasonal effects, or unrelated events.
Interpret spikes as prompts for investigation, not direct measures of risk.

## Tests

```bash
python3 -m unittest intelligence.test_intelligence intelligence.trends.test_trends -v
```

Before using these signals in forecasting, test incremental out-of-sample value
against the indicator-only and indicator-plus-GDELT baselines, correct for
multiple comparisons, account for seasonal patterns and overlapping query
concepts, and avoid double-counting the same event across sources.
