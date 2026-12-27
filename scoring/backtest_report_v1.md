# Historical backtest of the scoring engine (v1, strict no-lookahead)

Evaluative pass only. `scoring/engine.py`, `scoring/config_v1.json`, `data/forecast.db` and `data/scored_snapshot_v1.json` were not modified (SHA-256 checked before and after the run: unchanged = True).

## Method

- `scoring/backtest.py` imports `engine.run_scoring` directly, so the scoring math is identical to production.
- For each checkpoint D, `forecast.db` is opened read-only and copied to a temporary DB. Every observation with `obs_date > D` and every event with `published_date > D` is deleted from the copy, and `run_scoring(as_of=D)` runs on the copy. The script asserts that nothing dated after D survives and that no series evaluation reports an observation date after D.
- 57 checkpoints: annual year-ends 2006-2015 (sparse prehistory), every quarter-end from 2016-03-31 to 2026-09-30, the stress months 2020-04-30, 2020-05-31 and 2023-05-31, and 2026-12-26.
- Identity check: re-running the engine unfiltered reproduces `scored_snapshot_v1.json` exactly (True): Severity 65.7, Systemic Risk 39.0, Urgency 16.1.
- The strict 2026-12-26 checkpoint reads Severity 65.6 / Systemic Risk 39.0 / Urgency 17.7. It differs from the snapshot because rows dated after 2026-12-26 are excluded: `event_const_compliance_count` 2026-12-27, `event_fed_state_count` 2026-12-27, `event_misinfo_count` 2026-12-27, `event_pol_violence_count` 2026-12-27, `fdic_failures_trailing_4q` 2026-12-31; plus 25 GDELT events published 2026-12-27.

**Limits on how real-time this is.** `obs_date` is the period the data describes, not its publication date, so release lag is not modelled (quarterly FDIC and NY Fed data typically arrives 6-8 weeks after quarter-end). Stored values are the latest revised vintages, not first releases. The 4 event-rubric priority indicators (IND-02, 04, 07, 08) are never scored by the deterministic engine, in history or today, so at most 11 of the 15 priority indicators can be scored.

## Data depth: what history exists

- GSS trust and confidence series (IND-01, and sub-series of IND-04/IND-06) go back to **2006-06-01**. Census BDS establishment exits (an IND-13 sub-series) go back to **2010-12-31**. No economic, banking or fiscal series goes back to 2008.
- Most economic, banking and fiscal series start in **2016**. IND-09 becomes scoreable in 2017 Q1, IND-14 in 2018 Q3, IND-03 in 2020 Q1, IND-06 in 2021 Q2, IND-13 in 2021 Q3 (its primary US Courts series has only 3 points: 2021, 2025, 2026), and IND-05 in 2025.
- IND-06 is `source_unavailable` before 2021 even though its GSS sub-series go back to 2006, because the engine marks an indicator unavailable when its primary series (Pew, from 2021) has no data.

## Checkpoint summary

Triggered and Watch columns list pattern numbers. Watch (any) includes watch, watch_unconfirmed and watch_incomplete. Scored = priority indicators with `data_status = ok`.

| Checkpoint | Date | Severity | Systemic Risk | Urgency | Scored /15 | Triggered | Watch (any) | Top Severity contributors | Top Urgency contributors |
|---|---|---|---|---|---|---|---|---|---|
| 2008 Q4 (GFC, sparse) | 2008-12-31 | 30.0 | 13.5 | 14.3 | 1 | none | 1, 10 | IND-01 30.0 | IND-01 14.3 |
| 2012 Q4 (sparse) | 2012-12-31 | 65.0 | 29.2 | 53.0 | 1 | none | 1, 10 | IND-01 65.0 | IND-01 53.0 |
| 2016 Q4 | 2016-12-31 | 56.8 | 25.8 | 14.7 | 4 | none | 9 | IND-01 65.0, IND-11 58.1 | IND-11 35.9, IND-10 5.2 |
| 2017 Q4 | 2017-12-31 | 48.3 | 21.3 | 13.7 | 6 | none | 4 | IND-11 71.0, IND-01 65.0 | IND-11 39.1, IND-09 19.6 |
| 2018 Q4 | 2018-12-31 | 20.6 | 9.8 | 3.2 | 7 | none | 8 | IND-11 58.6, IND-14 28.2 | IND-11 11.8, IND-12 8.4 |
| 2019 Q4 | 2019-12-31 | 21.0 | 10.0 | 8.9 | 7 | none | 2, 4, 9 | IND-11 66.4, IND-10 34.4 | IND-11 29.7, IND-10 21.0 |
| 2020 Apr | 2020-04-30 | 41.5 | 24.9 | 25.7 | 8 | none | 2, 4, 9 | IND-09 69.1, IND-11 68.3 | IND-09 56.7, IND-11 45.6 |
| 2020 Q2 | 2020-06-30 | 53.9 | 25.4 | 21.7 | 8 | none | 2, 4, 9 | IND-03 77.7, IND-11 67.1 | IND-09 31.9, IND-11 31.5 |
| 2021 Q4 | 2021-12-31 | 51.3 | 20.5 | 17.6 | 10 | none | 2 | IND-03 82.9, IND-15 67.5 | IND-15 52.0, IND-03 29.1 |
| 2022 Q3 | 2022-09-30 | 54.1 | 25.6 | 33.8 | 10 | 9 | 1, 2, 5, 8 | IND-01 91.2, IND-15 67.5 | IND-01 91.1, IND-15 52.0 |
| 2023 Q1 | 2023-03-31 | 51.8 | 25.1 | 29.9 | 10 | none | 1, 2, 4, 5, 8, 9, 10 | IND-01 91.2, IND-15 67.5 | IND-01 91.1, IND-06 25.9 |
| 2023 Q2 | 2023-06-30 | 53.1 | 24.9 | 28.5 | 10 | none | 1, 2, 9 | IND-01 91.2, IND-15 67.5 | IND-01 91.1, IND-06 25.9 |
| 2024 Q4 | 2024-12-31 | 57.1 | 32.5 | 12.0 | 10 | 9 | 3, 6, 10 | IND-01 92.2, IND-14 84.6 | IND-14 32.9, IND-01 28.1 |
| 2026 Q4 (latest) | 2026-12-26 | 65.6 | 39.0 | 17.7 | 11 | none | 3, 4, 7, 9, 10 | IND-01 92.2, IND-14 86.7 | IND-11 36.5, IND-13 23.0 |

## All checkpoints

Pattern strip = patterns 1-10 in order. T = triggered, W = watch, U = watch_unconfirmed, I = watch_incomplete, · = inactive; the digit is the deteriorating component count. Key-indicator columns show Severity.

| Date | Sev | Sys | Urg | Scored /15 | Any data /15 | Patterns 1-10 | IND-09 | IND-10 | IND-11 | IND-12 | IND-13 | IND-14 | IND-01 | IND-06 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2006-12-31 | 30.0 | 13.5 | 0.0 | 1 | 3 | ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 | — | — | — | — | — | — | 30.0 | — |
| 2007-12-31 | 30.0 | 13.5 | 0.0 | 1 | 3 | ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 | — | — | — | — | — | — | 30.0 | — |
| 2008-12-31 | 30.0 | 13.5 | 14.3 | 1 | 3 | I1 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 I1 | — | — | — | — | — | — | 30.0 | — |
| 2009-12-31 | 30.0 | 13.5 | 3.6 | 1 | 3 | I1 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 I1 | — | — | — | — | — | — | 30.0 | — |
| 2010-12-31 | 10.0 | 4.5 | 0.0 | 1 | 4 | ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 | — | — | — | — | — | — | 10.0 | — |
| 2011-12-31 | 10.0 | 4.5 | 0.0 | 1 | 4 | ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 | — | — | — | — | — | — | 10.0 | — |
| 2012-12-31 | 65.0 | 29.2 | 53.0 | 1 | 4 | I1 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 I1 | — | — | — | — | — | — | 65.0 | — |
| 2013-12-31 | 65.0 | 29.2 | 16.6 | 1 | 4 | I1 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 I1 | — | — | — | — | — | — | 65.0 | — |
| 2014-12-31 | 86.0 | 38.7 | 75.9 | 1 | 4 | I1 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 I1 | — | — | — | — | — | — | 86.0 | — |
| 2015-12-31 | 86.0 | 38.7 | 27.1 | 1 | 4 | I1 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 I1 | — | — | — | — | — | — | 86.0 | — |
| 2016-03-31 | 59.8 | 26.9 | 15.1 | 4 | 9 | I1 ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 I1 | — | 30.0 | 30.0 | 8.0 | — | — | 86.0 | — |
| 2016-06-30 | 48.2 | 23.4 | 5.0 | 4 | 9 | ·0 ·0 ·0 ·1 ·0 ·0 ·0 ·0 I1 ·0 | — | 30.0 | 30.0 | 8.0 | — | — | 65.0 | — |
| 2016-09-30 | 55.1 | 24.8 | 12.6 | 4 | 9 | ·0 ·0 ·0 ·1 ·0 ·0 ·0 ·0 ·0 ·0 | — | 10.0 | 55.0 | 8.2 | — | — | 65.0 | — |
| 2016-12-31 | 56.8 | 25.8 | 14.7 | 4 | 9 | ·0 ·0 ·0 ·1 ·0 ·0 ·0 ·0 I1 ·0 | — | 22.5 | 58.1 | 7.7 | — | — | 65.0 | — |
| 2017-03-31 | 43.2 | 22.9 | 6.1 | 5 | 9 | ·0 ·0 ·1 ·1 ·0 ·0 ·1 ·0 I1 ·1 | 9.4 | 58.0 | 47.8 | 7.7 | — | — | 65.0 | — |
| 2017-06-30 | 38.3 | 17.2 | 4.1 | 5 | 9 | ·0 ·0 ·0 ·1 ·0 ·0 ·0 ·0 ·0 ·0 | 7.0 | 5.0 | 47.2 | 6.4 | — | — | 65.0 | — |
| 2017-09-30 | 37.6 | 16.4 | 5.8 | 6 | 10 | ·0 ·0 ·0 ·1 ·0 ·0 ·0 ·0 ·0 ·0 | 15.4 | 4.3 | 44.2 | 6.4 | — | — | 65.0 | — |
| 2017-12-31 | 48.3 | 21.3 | 13.7 | 6 | 10 | ·0 ·0 ·0 W2 ·0 ·0 ·0 ·0 ·0 ·0 | 38.6 | 3.8 | 71.0 | 6.9 | — | — | 65.0 | — |
| 2018-03-31 | 35.9 | 16.3 | 1.5 | 6 | 10 | ·0 ·0 ·0 ·0 ·0 ·0 ·0 ·0 I1 ·0 | 12.9 | 3.3 | 38.8 | 6.7 | — | — | 65.0 | — |
| 2018-06-30 | 14.0 | 6.5 | 3.3 | 6 | 10 | ·0 ·0 ·1 ·1 ·0 ·0 ·0 ·0 I1 ·1 | 13.9 | 3.0 | 21.4 | 5.6 | — | — | 4.3 | — |
| 2018-09-30 | 16.5 | 8.3 | 4.2 | 7 | 10 | ·0 ·0 ·1 ·1 ·0 ·0 ·0 I1 ·1 ·1 | 3.7 | 8.2 | 47.3 | 5.5 | — | 28.2 | 4.3 | — |
| 2018-12-31 | 20.6 | 9.8 | 3.2 | 7 | 10 | ·0 ·0 ·1 ·1 ·0 ·0 ·0 I1 ·1 ·1 | 11.4 | 12.5 | 58.6 | 6.4 | — | 28.2 | 4.3 | — |
| 2019-03-31 | 15.2 | 6.3 | 1.3 | 7 | 10 | ·0 ·0 ·0 ·0 ·0 ·0 ·0 I1 ·0 ·0 | 7.5 | 6.9 | 34.4 | 5.8 | — | 28.2 | 4.3 | — |
| 2019-06-30 | 16.2 | 6.8 | 4.6 | 7 | 10 | ·0 ·0 ·0 W2 ·0 ·0 ·0 I1 ·0 ·0 | 2.7 | 2.1 | 47.9 | 5.5 | — | 28.2 | 4.3 | — |
| 2019-09-30 | 18.6 | 8.0 | 8.1 | 7 | 10 | ·0 I1 ·1 ·1 ·0 ·0 ·1 ·0 ·1 ·1 | 1.9 | 8.0 | 61.8 | 6.6 | — | 28.2 | 4.3 | — |
| 2019-12-31 | 21.0 | 10.0 | 8.9 | 7 | 10 | ·0 I1 ·1 W2 ·0 ·0 ·1 ·0 I2 ·1 | 5.5 | 34.4 | 66.4 | 7.2 | — | 28.2 | 4.3 | — |
| 2020-03-31 | 41.1 | 23.9 | 29.8 | 8 | 11 | ·0 I1 ·1 W2 ·0 ·1 ·1 ·0 I2 ·1 | 61.2 | 38.2 | 68.3 | 16.9 | — | 28.2 | 4.3 | — |
| 2020-04-30 | 41.5 | 24.9 | 25.7 | 8 | 11 | ·0 I1 ·1 W2 ·0 ·0 ·1 ·0 I2 ·1 | 69.1 | 38.2 | 68.3 | 16.9 | — | 28.2 | 4.3 | — |
| 2020-05-31 | 54.9 | 29.2 | 36.0 | 8 | 11 | ·0 I1 ·0 W2 ·0 ·1 ·1 ·0 I2 ·0 | 67.0 | 38.2 | 68.3 | 16.9 | — | 28.2 | 4.3 | — |
| 2020-06-30 | 53.9 | 25.4 | 21.7 | 8 | 11 | ·0 I1 ·0 W2 ·0 ·1 ·0 ·0 I2 ·0 | 65.0 | 1.7 | 67.1 | 20.1 | — | 28.2 | 4.3 | — |
| 2020-09-30 | 43.1 | 18.0 | 14.6 | 8 | 11 | ·0 I1 ·1 W2 ·0 ·0 ·0 ·0 ·0 ·1 | 59.8 | 1.6 | 67.2 | 17.8 | — | 28.2 | 4.3 | — |
| 2020-12-31 | 52.5 | 24.2 | 30.3 | 8 | 11 | ·0 I1 ·1 ·1 ·0 ·1 ·0 ·0 ·1 ·1 | 55.2 | 1.5 | 65.8 | 19.1 | — | 28.2 | 4.3 | — |
| 2021-03-31 | 50.6 | 20.3 | 12.9 | 8 | 11 | ·0 I1 ·1 ·1 ·0 ·1 ·0 ·0 ·1 ·1 | 51.4 | 1.4 | 60.1 | 20.0 | — | 28.2 | 4.3 | — |
| 2021-06-30 | 51.6 | 22.9 | 12.9 | 9 | 11 | ·0 I1 ·1 ·1 ·0 ·1 W2 ·0 ·0 ·1 | 49.4 | 1.4 | 62.1 | 18.4 | — | 28.2 | 4.3 | 56.4 |
| 2021-09-30 | 54.9 | 23.0 | 17.2 | 10 | 11 | ·0 I1 ·0 ·1 ·0 ·1 ·1 ·0 W2 ·0 | 40.6 | 1.3 | 62.1 | 18.7 | 24.0 | 7.0 | 4.3 | 56.4 |
| 2021-12-31 | 51.3 | 20.5 | 17.6 | 10 | 11 | ·0 I1 ·0 ·1 ·0 ·1 ·1 ·0 ·1 ·0 | 19.3 | 1.2 | 56.4 | 20.1 | 24.0 | 7.0 | 4.3 | 56.4 |
| 2022-03-31 | 41.1 | 17.1 | 13.6 | 10 | 11 | ·0 I1 ·0 ·0 ·0 ·1 W2 ·0 W2 ·0 | 16.1 | 1.2 | 53.2 | 23.3 | 24.0 | 7.0 | 4.3 | 56.4 |
| 2022-06-30 | 56.4 | 27.1 | 34.3 | 10 | 11 | I2 I1 ·0 ·1 I1 ·1 W2 ·1 W2 ·1 | 24.2 | 1.1 | 45.1 | 21.7 | 24.0 | 7.0 | 91.2 | 67.1 |
| 2022-09-30 | 54.1 | 25.6 | 33.8 | 10 | 11 | I2 I1 ·0 ·1 I1 ·0 ·1 I2 T3 ·1 | 14.1 | 1.1 | 37.2 | 21.6 | 24.0 | 16.9 | 91.2 | 67.1 |
| 2022-12-31 | 55.5 | 26.8 | 30.9 | 10 | 11 | I2 I1 ·0 ·1 I1 ·1 ·1 I2 T3 ·1 | 12.7 | 1.1 | 32.8 | 19.4 | 24.0 | 16.9 | 91.2 | 67.1 |
| 2023-03-31 | 51.8 | 25.1 | 29.9 | 10 | 11 | I2 I1 ·1 W2 I1 ·1 ·0 I2 W2 I2 | 12.4 | 3.1 | 29.3 | 18.3 | 24.0 | 16.9 | 91.2 | 67.1 |
| 2023-05-31 | 54.1 | 25.9 | 30.4 | 10 | 11 | I2 I1 ·1 W2 I1 ·1 ·0 I2 W2 I2 | 14.8 | 3.1 | 29.3 | 18.3 | 24.0 | 16.9 | 91.2 | 67.1 |
| 2023-06-30 | 53.1 | 24.9 | 28.5 | 10 | 11 | I2 I1 ·0 ·1 ·0 ·0 ·0 ·1 W2 ·1 | 15.3 | 5.0 | 31.8 | 16.7 | 24.0 | 16.9 | 91.2 | 67.1 |
| 2023-09-30 | 58.5 | 27.9 | 28.0 | 10 | 11 | I2 ·0 W2 ·1 ·0 ·0 ·1 ·1 W2 I2 | 19.0 | 6.8 | 38.3 | 15.4 | 24.0 | 83.0 | 91.2 | 77.2 |
| 2023-12-31 | 60.0 | 28.9 | 29.6 | 10 | 11 | I2 ·0 W2 ·1 ·0 ·1 ·1 ·1 W2 I2 | 21.8 | 10.3 | 35.2 | 16.6 | 24.0 | 83.0 | 91.2 | 77.2 |
| 2024-03-31 | 58.6 | 35.0 | 28.3 | 10 | 12 | I2 ·0 W2 ·0 ·0 W2 ·1 ·1 T3 I2 | 26.6 | 14.5 | 25.9 | 16.6 | 24.0 | 83.0 | 91.2 | 77.2 |
| 2024-06-30 | 57.8 | 26.0 | 16.1 | 10 | 12 | ·1 ·0 W2 ·1 ·0 ·1 ·1 I2 W2 I2 | 34.8 | 15.0 | 26.3 | 13.9 | 24.0 | 83.0 | 92.2 | 61.8 |
| 2024-09-30 | 57.4 | 32.7 | 11.7 | 10 | 12 | ·1 ·0 W2 ·1 ·0 ·1 ·1 ·1 T3 I2 | 34.3 | 21.4 | 22.6 | 13.1 | 24.0 | 84.6 | 92.2 | 61.8 |
| 2024-12-31 | 57.1 | 32.5 | 12.0 | 10 | 12 | ·1 ·0 W2 ·1 ·0 W2 ·1 ·1 T3 I2 | 32.6 | 22.5 | 29.3 | 12.9 | 24.0 | 84.6 | 92.2 | 61.8 |
| 2025-03-31 | 58.1 | 33.8 | 18.0 | 10 | 12 | ·1 ·0 W2 ·1 ·0 W2 ·1 ·1 W2 I2 | 39.3 | 33.8 | 30.4 | 13.2 | 24.0 | 84.6 | 92.2 | 61.8 |
| 2025-06-30 | 57.3 | 28.2 | 15.6 | 10 | 12 | I2 ·0 ·1 ·1 I1 ·1 ·1 ·1 ·1 I2 | 30.6 | 39.2 | 34.9 | 13.5 | 24.0 | 84.6 | 92.2 | 61.8 |
| 2025-09-30 | 59.1 | 36.2 | 25.2 | 10 | 12 | I2 ·0 T3 W2 I1 W2 ·1 I2 W2 I2 | 48.3 | 37.2 | 37.5 | 12.5 | 54.7 | 85.8 | 92.2 | 75.2 |
| 2025-12-31 | 64.0 | 43.8 | 29.4 | 11 | 12 | I2 ·0 T3 ·1 I1 T3 ·1 I2 T3 I2 | 47.9 | 66.8 | 40.1 | 12.9 | 54.7 | 85.8 | 92.2 | 75.2 |
| 2026-03-31 | 69.3 | 40.7 | 26.8 | 11 | 12 | I2 ·0 W2 ·1 I1 W2 ·1 I2 ·1 I2 | 41.4 | 91.5 | 40.7 | 16.4 | 54.7 | 85.8 | 92.2 | 75.2 |
| 2026-06-30 | 64.1 | 38.5 | 19.8 | 11 | 12 | ·1 ·1 W2 ·1 ·0 ·1 ·0 I2 W2 I2 | 33.4 | 85.0 | 41.6 | 17.8 | 54.7 | 85.8 | 92.2 | 75.2 |
| 2026-09-30 | 66.0 | 40.5 | 26.1 | 11 | 12 | ·1 ·1 T3 W2 ·0 ·1 T3 ·1 W2 I2 | 34.4 | 74.0 | 51.4 | 20.1 | 65.9 | 86.7 | 92.2 | 75.2 |
| 2026-12-26 | 65.6 | 39.0 | 17.7 | 11 | 12 | ·1 ·1 W2 W2 ·0 ·1 W2 ·1 W2 I2 | 23.2 | 74.0 | 51.4 | 20.1 | 65.9 | 86.7 | 92.2 | 75.2 |

## Regime findings

### Sparse prehistory, 2006-2015 (annual checkpoints)
Only IND-01 (GSS interpersonal trust) is scoreable, so the headline is a single-indicator artefact. Severity reads 30.0 in 2006-2009, 10.0 in 2010-2011, 65.0 in 2012-2013 and 86.0 in 2014-2015, and Urgency hits 75.9 at 2014-12-31. No pattern triggered; Patterns 1 and 10 sit at watch_incomplete whenever GSS trust is deteriorating. These numbers cannot be compared with later headlines, and the 2008-09 financial crisis is invisible because no economic or banking series is stored before 2016.

### Pre-COVID baseline, 2016-2019, and calm baseline 2019 H2
- 2016: Severity 48.2-59.8 with only 4 of 15 priority indicators scored (IND-01, 10, 11, 12). IND-01 Severity is 65.0-86.0 and IND-11 Urgency reaches 35.9 at 2016-12-31. Short-history fallback normalisation (under 5 years of data) inflates these readings.
- 2017 Q4: Severity 48.3, Systemic Risk 21.3, Urgency 13.7 (6/15 scored). Pattern 4 is on **watch** (2/3): uninsured deposit share deteriorating and trailing-4Q bank failures = 8. IND-11 Severity is 71.0.
- 2018: Severity falls to 14.0-20.6 and Urgency to 1.5-4.2 (6-7/15 scored). No triggers.
- 2019 H2: Severity 18.6-21.0, Systemic Risk 8.0-10.0, Urgency 8.1-8.9 (7/15 scored). No pattern triggered. Watch states: Pattern 4 watch at 2019-06-30 and 2019-12-31 (uninsured share + failures = 4), Pattern 2 watch_incomplete, Pattern 9 watch_incomplete (10Y yield missing before 2021).
- Verdict: no false **triggers** in any pre-COVID or calm checkpoint. But Pattern 4 watch fired in calm 2017 and 2019, so a Pattern 4 watch on its own is not specific to banking stress. Headline Severity in 2016-2017 (up to 59.8) sits above the 2020 COVID peak months, which is a coverage and short-history artefact rather than real stress.

### Calm baseline, 2021 H2
Severity 51.6-54.9, Systemic Risk 22.9-23.0, Urgency 12.9-17.6 (9-10/15 scored). No pattern triggered; Pattern 2 is watch_incomplete throughout, Pattern 7 watch at 2021-06-30 (CPI 5.4% with falling real wages) and Pattern 9 watch at 2021-09-30.
The elevated Severity is largely a data artefact. The FBI violent-crime series has a December 2020 value of **57.23**, against 30.26 in November 2020 and about 30 in January 2022. All 2021 FBI months fail the 85% coverage filter, so IND-03 carries the December 2020 value through every 2021 checkpoint: IND-03 Severity **82.9**, the top Severity contributor at 2021-06-30, 2021-09-30 and 2021-12-31. December values are also high in 2022 (38.1) and 2023 (33.9), which looks like a seasonal or December-specific effect in the source.

### 2020 COVID shock
| Date | Severity | Systemic Risk | Urgency | IND-09 Sev / Urg | Pattern 3 | Pattern 7 |
|---|---|---|---|---|---|---|
| 2019-12-31 | 21.0 | 10.0 | 8.9 | 5.5 / 1.9 | inactive (1 det, 1 missing) | inactive (1 det) |
| 2020-03-31 | 41.1 | 23.9 | 29.8 | 61.2 / 54.4 | inactive (1 det, 1 missing) | inactive (1 det) |
| 2020-04-30 | 41.5 | 24.9 | 25.7 | 69.1 / 56.7 | inactive (1 det, 1 missing) | inactive (1 det) |
| 2020-05-31 | 54.9 | 29.2 | 36.0 | 67.0 / 38.3 | inactive (0 det, 1 missing) | inactive (1 det) |
| 2020-06-30 | 53.9 | 25.4 | 21.7 | 65.0 / 31.9 | inactive (0 det, 1 missing) | inactive (0 det) |

- Indicator level: caught. IND-09 Severity rose from 5.5 to 69.1 and its Urgency from 1.9 to 56.7, with unemployment at 14.8% in April 2020. Headline Urgency roughly tripled (8.9 to 29.8 at 2020-03-31) and Systemic Risk rose from 10.0 to 24.9.
- Headline Severity rose from 21.0 to 41.5 by April, but its May jump to 54.9 came mostly from IND-03 violent crime (Severity 75.7 in May, 77.7 in June), not from the labour shock.
- Pattern 3 (economic and household financial crisis) never left **inactive**. US Courts bankruptcies are missing before 2021-09-30. Unemployment counted as deteriorating only in March and April; by May it was falling from its peak (14.8 to 13.2 to 11.0), and a component whose direction is "improving" is not counted even when its level is extreme. NY Fed 90+ delinquency did not rise (3.17 in Q1, 2.61 in Q2) because of forbearance and stimulus.
- Pattern 7 (living standards) stayed inactive: CPI inflation fell to 0.12-0.65%, and real hourly earnings rose in April 2020 (composition effect). Initial jobless claims, which peaked above 6 million in late March 2020, are stored but are not part of the IND-09 blend or any pattern.

### 2022 inflation and rate surge
| Date | Severity | Systemic Risk | Urgency | Pattern 7 | Pattern 9 |
|---|---|---|---|---|---|
| 2021-12-31 | 51.3 | 20.5 | 17.6 | inactive (1 det) | inactive (1 det) |
| 2022-03-31 | 41.1 | 17.1 | 13.6 | watch (2 det) | watch (2 det) |
| 2022-06-30 | 56.4 | 27.1 | 34.3 | watch (2 det) | watch (2 det) |
| 2022-09-30 | 54.1 | 25.6 | 33.8 | inactive (1 det) | **triggered** (3 det) |
| 2022-12-31 | 55.5 | 26.8 | 30.9 | inactive (1 det) | **triggered** (3 det) |

- Pattern 7 responded early but only reached watch (2022-03-31 and 2022-06-30, CPI 9.06% with falling real hourly earnings). It dropped back to inactive by 2022-09-30 because real hourly earnings ticked up month to month, while CPI was still 8.2%. It never triggered during the inflation surge.
- Pattern 9 responded: watch from 2022-03-31, triggered at 2022-09-30 and 2022-12-31. Caveat: at 2022-09-30 the interest-to-receipts component was only 9.7% (level stress 0.18) and real GDP growth was +2.7% (level stress 0.30). Both counted as deteriorating because of direction, and the 10Y yield (3.72%, level stress 0.99) carried the level. Pattern 9 also triggered at 2024-09-30 with GDP growth at +3.2%, so it behaves more like a "rates rising" detector than a fiscal-stress detector.
- Headline moves in 2022 were driven by trust, not inflation. Urgency rose from 13.6 (2022-03-31) to 34.3 (2022-06-30) because the GSS 2022 trust reading took IND-01 Severity to 91.2 and Urgency to 91.1. IND-01 and IND-15 are the top Severity contributors through 2022.

### 2023 regional bank stress (SVB, Signature, First Republic)
| Date | Severity | Systemic Risk | Urgency | IND-11 Sev / Urg | IND-12 Sev | Pattern 4 |
|---|---|---|---|---|---|---|
| 2022-12-31 | 55.5 | 26.8 | 30.9 | 32.8 / 4.8 | 19.4 | inactive (1 det) |
| 2023-03-31 | 51.8 | 25.1 | 29.9 | 29.3 / 21.1 | 18.3 | watch (2 det) |
| 2023-05-31 | 54.1 | 25.9 | 30.4 | 29.3 / 21.1 | 18.3 | watch (2 det) |
| 2023-06-30 | 53.1 | 24.9 | 28.5 | 31.8 / 13.3 | 16.7 | inactive (1 det) |
| 2023-09-30 | 58.5 | 27.9 | 28.0 | 38.3 / 27.5 | 15.4 | inactive (1 det) |

- Missed at the indicator level. IND-11 Severity **fell** from 32.8 (2022 Q4) to 29.3 (2023 Q1), below its calm pre-COVID readings of 66.4 (2019 Q4) and 71.0 (2017 Q4). IND-11 Urgency rose only from 4.8 to 21.1. Headline scores did not move: Severity 55.5 to 51.8, Systemic Risk 26.8 to 25.1.
- Why: total deposits are scored on level percentile, and 18.85T in 2023 Q1 was still high relative to 2016-2022 history (stress 0.13) despite the quarterly outflow from 19.33T. The uninsured deposit share **fell** from 42.27% to 39.92% as uninsured deposits left, and since "up" is the bad direction for that series, it read as improving (stress 0.35). Failures went from 0 to 2 (stress 0.30). The weekly deposit series is stored but not in the IND-11 blend.
- Pattern 4 reached **watch** at 2023-03-31 and 2023-05-31 (total deposits and failures deteriorating), the same status it had in calm 2017 Q4 and 2019, and fell back to inactive at 2023-06-30. It never triggered.
- Timing caveat: the Q1 2023 FDIC call-report data is dated 2023-03-31 but would have been published around late May 2023. Even the watch signal would have arrived about two months after the March failures.

## What worked
- No pattern **triggered** in any pre-COVID checkpoint (2006-2019), in 2020, or in 2021 H2. The only triggers in the whole history are Pattern 9 (2022 Q3-Q4, 2024, 2025 Q4), Pattern 3 (2025 Q3-Q4, 2026 Q3) and Patterns 6 and 7 (2025 Q4, 2026 Q3).
- The 2018-2019 calm period reads low and stable: Severity 14.0-21.0, Urgency 1.3-8.9.
- The COVID labour shock shows clearly at indicator level (IND-09 Severity 5.5 to 69.1, Urgency 1.9 to 56.7), and headline Urgency and Systemic Risk rose.
- Pattern 9 moved from inactive to watch to triggered during the 2022 rate surge.
- Pattern 4 did move to watch during March-May 2023, but no more strongly than in calm periods.

## Blind spots, false alarms and lag
1. **2023 bank stress missed.** IND-11 Severity 32.8 to 29.3; Pattern 4 only watch, same as calm 2017/2019.
2. **COVID missed by the economic patterns.** Pattern 3 and Pattern 7 inactive throughout 2020 Q1-Q2, because of missing bankruptcies, the "improving from peak" rule, and delinquency suppressed by forbearance.
3. **Pattern 7 never triggered during 2021-2022 inflation.** It reached watch only, and went inactive in 2022 Q3 while CPI was 8.2%.
4. **Stale December 2020 crime value inflates 2021.** IND-03 Severity 82.9 across all of 2021 lifts the "calm" 2021 H2 Severity to 51.6-54.9.
5. **Short history and thin coverage inflate 2016-2017.** Severity up to 59.8 with 4-6 of 15 scored, above the COVID readings.
6. **Pattern 9 triggers on direction rather than level.** It triggered with GDP growth of +2.7% (2022 Q3) and +3.2% (2024 Q3).
7. **Structural watch_incomplete noise.** Patterns 1, 2, 5, 8 and 10 are capped by missing event-rubric or thin components for long stretches (Pattern 2 watch_incomplete from 2019 Q3 to 2023), which makes "watch" counts hard to read.
8. **Coverage changes confound headline comparisons.** Scored priority indicators rise from 4 (2016) to 7 (2019) to 10 (2021 Q3) to 11 (2025 Q4).

## Calibration recommendations (proposals only, nothing changed)
1. **Make IND-11 and Pattern 4 sensitive to flows and runs.** Score deposit *changes* (quarterly and weekly outflow rates) instead of, or alongside, the deposit level percentile. Treat a falling uninsured share during deposit outflows as stress rather than improvement. Add the weekly deposit series to the IND-11 blend. Require a level or flow threshold before Pattern 4 can move to watch, so calm-period watches (2017, 2019) drop away.
2. **Let extreme levels count even while improving, and fill the bankruptcy gap.** For Pattern 3 and IND-09, count a component as deteriorating when level stress is at or above 0.65 even if direction is "improving", or add initial claims as a Pattern 3 component or to the IND-09 blend. Use the Census BDS exit rate (stored from 2010) as the IND-13 proxy before 2021-09 so Pattern 3 is not structurally missing a component.
3. **Clean up stale and thin inputs, and gate Pattern 9 on levels.** Investigate and repair the December FBI crime values (57.23 in December 2020) and stop a stale carry-forward from dominating a domain. Report headline scores with coverage, and do not compare headlines across periods with different scored counts. For Pattern 9, require the GDP component to be weak in level (for example growth below about 1%) rather than merely slowing, and require interest-to-receipts to be elevated in level.

Structured output: `data/backtest_v1.json` (every checkpoint's headline scores and top contributors, domain scores, all 10 pattern statuses with component detail, coverage, key indicator scores, regime slices, and context series).
