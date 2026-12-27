# Data quality audit and remediation register

**Baseline reviewed:** repository snapshot on 2026-12-27. This records known defects and open research debts; it does not claim every source has been re-downloaded and independently re-estimated in this branch.

## High-priority corrections implemented on this branch

| Area | Prior behavior / risk | Branch correction |
|---|---|---|
| Event keyword classifier | Unmatched text defaulted to IND-02, forcing unrelated documents into political violence | Candidate matching now returns empty when no rule matches; candidates are stored separately from verified tags |
| Federal Register | Every presidential document was automatically tagged IND-07 and IND-08 | Document type no longer assigns an indicator; content is only a candidate for human review |
| GDELT | Latest 15-minute export and first 25 records fed daily candidate counts; event date was replaced with ingestion date | Export is discovery evidence only; event date is separately parsed; no raw GDELT aggregate is written to scoring observations |
| Event provenance | Aggregate event counts were attributed to one DOJ URL/hash despite multiple feeds | No multi-feed candidate count is written; each event retains its source hash and the run stores a source-manifest hash |
| IC3 parser | Parser failure silently inserted fixed complaints/losses values | Missing parsed fields now fail closed with an explicit error |
| Historical event observations | Old keyword-derived aggregates remained after adapter correction | Adapter deletes the four legacy candidate-count series when it runs; these are invalidated, not backfilled |

## Remaining data work before scoring

1. IND-01 construct mismatch: GSS TRUST/FAIR/HELPFUL are generalized interpersonal trust items, not racial trust. Source a direct repeated intergroup/racial attitude measure or relabel the indicator and separate constructs.
2. IND-04 construct mismatch: GSS CONPRESS and Gallup news-confidence measures are public-confidence variables, not misinformation prevalence. Source a defensible repeated misinformation/exposure measure or retain these as contextual variables.
3. IC3 complaint interpretation: complaints/losses measure reported activity, not prevalence. Charity rows are not consistently available in every annual report. Missing years remain missing, not interpolated.
4. DOJ enforcement interpretation: releases reflect prosecutorial selection and effort. Keep them as enforcement activity, not an underlying fraud rate.
5. CPS historical provenance: the current adapter inserts 2017–2023 benchmark values with an AmeriCorps URL but the 2025 CPS file hash. That hash does not identify those historical source documents. Replace with archived wave-specific files and hashes, or quarantine those observations until lineage is repaired.
6. CPS estimator reproducibility: publish exact questionnaire universe, missing-value handling, supplement response rule, weight and numerator/denominator counts. Verify PES16/PES16A against the 2025 technical documentation.
7. Survey freshness: cadence-only thresholds can misclassify an unreleased biennial wave as stale. The interim 1,000-day biennial threshold is a grace period, not a release calendar. Model not_yet_released, delayed and stale separately.
8. GSS wave/mode effects: the 2024 GSS used a multi-mode design and cumulative file has release versions. Preserve version identifiers, question coding, weights and mode metadata; rerun estimates when the source file is revised.
9. Banking aggregates: confirm ratios use summed dollar numerators divided by summed denominators and document institution/field universe. Avoid averaging institution-level ratios.
10. FRED series: FRED is a distribution channel, not always original publisher. Record original source, series ID, units, seasonal adjustment, vintage and revision policy.
11. Historical observations: current revised values are not historical real-time values. Reconstruct vintages or label the backtest pseudo-real-time and enforce publication lags.
12. Composite dependence: unemployment, delinquency, bankruptcy, deposits, capital and sovereign debt can share macro drivers. Quantify correlation/common factors and sensitivity before a composite.

## GSS release-calendar note

NORC states that GSS is conducted in even-numbered years, most recently publicly released as the 2024 cross-section; the FAQ describes the 2026 field period and says data are archived about six months after collection. A 2024 observation should not automatically be called stale merely because a fixed 400/450-day threshold elapsed while the 2026 wave was being collected/processed. Treat the 2026 wave as not_yet_released until NORC publishes it, then ingest and version it.

Official references:
- https://gss.norc.org/faq.html
- https://gss.norc.org/get-the-data.html
- https://gss.norc.org/get-the-data/spss.html

## Data snapshot caution

The existing 5,325-observation / 105-event snapshot is an engineering fixture, not a certified research dataset. Values and derived labels should not be promoted as validated until every observation has source-document lineage, publication date, vintage, exact extraction logic and independent quality checks.
