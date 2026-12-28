# News & Social Intelligence Layer (initial integration)

This optional module adds a reproducible news-attention evidence artifact alongside
the existing indicator scoring and forecasting pipeline.

## Design constraints

- Existing severity, systemic-risk, urgency, warning-pattern, and forecast scores are
  unchanged.
- GDELT news volume is contextual evidence, not a measure of underlying risk.
- Lagged Pearson correlations are exploratory associations, not causal claims.
- Insufficient samples and zero-variance baselines are reported explicitly rather
  than converted to zero.
- Query text, source hashes, generation time, and schema version are retained.
- Social listening is deliberately disabled until a supported, licensed provider
  and provenance contract are configured.

## Run

Install the repository's existing Python requirements, then run:

\`\`\`bash
python3 -m intelligence.run
\`\`\`

Optional arguments:

\`\`\`bash
python3 -m intelligence.run --config intelligence/config.json \\
  --db data/forecast.db --output data/intelligence_latest.json
\`\`\`

The SQLite database must already have been populated by the normal ingestion
pipeline. GDELT queries run independently; a failed query is recorded for that
indicator without aborting the remaining queries.

## Output

The JSON artifact contains per-indicator news attention summaries and lagged
correlations at configured lags. It is not currently consumed by Layer 3 or the
dashboard; this first integration intentionally keeps the evidence layer
decoupled pending validation and review.

## Validation

Run:

\`\`\`bash
python3 -m unittest intelligence.test_intelligence -v
\`\`\`

Before using these results in forecasting, validate the queries, align release
dates and reporting periods, assess seasonality and common trends, correct for
multiple comparisons, and backtest out of sample. Do not promote correlations
directly into risk-score weights.


## Google Trends extension

The optional Google Trends import and analysis path is documented in [google-trends-intelligence.md](google-trends-intelligence.md). It is included in the same versioned evidence artifact and remains excluded from risk scores and forecast inputs.
