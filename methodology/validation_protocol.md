# Validation and backtesting protocol

**Current status:** historical checkpoint tests are software regression/stress tests, not evidence of predictive validity.

## 1. Define outcomes before fitting

Create an outcome registry. Each target needs an operational definition two independent reviewers can apply; authoritative source; event onset/date precision; severity threshold and geography; inclusion/exclusion rules; adjudication; target horizon; and rationale. Do not define outcomes by the same indicators used to predict them. Avoid a vague target such as systemic crisis until components are specified. Maintain separate outcomes for financial stress, economic contraction, political violence and institutional/legal noncompliance.

## 2. Reconstruct the information set at every origin

For each historical forecast origin T, include only material published and available by T. Use first-release vintages when possible. Otherwise use latest data available as of T, historical publication lags and an explicit pseudo-real-time label. Exclude later revisions and future events. Fit normalization, imputation, feature selection, weights and thresholds on training data only. Store forecast, inputs, hashes and model version immutably.

Observation period is not publication date. A value describing January but published in February was not available in January.

## 3. Rolling design

Use expanding-window or rolling-origin evaluation, never random time-series splits. Keep a final chronological holdout untouched until the design is frozen. Use purge/embargo intervals when outcome horizons overlap adjacent folds. Report performance by era and outcome family.

## 4. Baselines

Compare against no-warning/base rate; persistence; simple trend extrapolation; a univariate benchmark for each outcome family; and a simple domain-level composite with fixed predeclared rules. A complex model must outperform simple baselines on identical origins and targets.

## 5. Metrics

For binary warnings report precision, recall and F1; false alarms per year; share of time under warning and median duration; missed events; detection lead time; precision-recall curve/PR-AUC for rare outcomes; confusion matrix and confidence intervals.

For continuous forecasts report MAE/RMSE against a named target and benchmark. For probability forecasts report Brier score, calibration curve, reliability table and base-rate comparison. Do not report Brier scores for arbitrary 0–100 vulnerability scores.

## 6. Sensitivity

Repeat the protocol under plausible alternatives for indicator inclusion, normalization, missingness/carry-forward, weights, aggregation, thresholds, alert duration, publication lags, vintages and event verification strictness. Report leave-one-indicator/domain-out results and the performance distribution across choices.

## 7. Release gate

A model is not validated because it reacts intuitively to 2008, 2020 or 2023. Those are engineering tests, not independent validation if used for design.

Do not claim predictive validity until the outcome registry is frozen; the real-time information set is reconstructed; thresholds are selected without holdout leakage; results beat relevant baselines; false-alarm and missed-event rates are acceptable; and uncertainty is published.

## Method references

- Croushore & Stark, *A Real-Time Data Set for Macroeconomists*: https://www.philadelphiafed.org/the-economy/macroeconomics/a-real-time-data-set-for-macroeconomists
- Croushore, *Forecasting with Real-Time Data*: https://doi.org/10.1016/S1574-0706(05)01017-7
- OECD, *Handbook on Constructing Composite Indicators* (2008): https://www.oecd.org/content/dam/oecd/en/publications/reports/2008/08/handbook-on-constructing-composite-indicators-methodology-and-user-guide_g1gh9301/9789264043466-en.pdf
