# Research and measurement methodology (v2 design)

**Status:** research redesign; not yet an empirically validated forecasting model.  
**Scope:** U.S. institutional, social, economic and financial resilience.

## 1. Purpose and inference boundaries

This is a structured monitor of observable conditions that may weaken institutional or societal resilience. It is not a model of regime collapse, civil conflict, democratic breakdown or the probability of any such event.

Keep four layers distinct: (1) measurement—what a source observed, for whom, where and when; (2) interpretation—whether the measure is adverse relative to a defensible baseline; (3) synthesis—whether distinct measures show a coherent cross-domain pattern; and (4) forecasting—whether a frozen signal predicts a separately defined outcome at a stated horizon. A correctly calculated index can still lack construct validity or predictive value.

## 2. Construct validity before proxy selection

Every indicator must have a construct definition and exclusions; target population and geography; primary measure and proxies separately labelled; numerator, denominator, unit, reference period and weights; expected direction and plausible lag; known breaks, coverage limits, reporting incentives and revisions; and a rationale for relevance to resilience.

A proxy is not interchangeable with its target:
- GSS generalized interpersonal trust is not racial trust or intergroup trust.
- Confidence in the press is not misinformation prevalence or exposure.
- Hate-crime reports are not a direct measure of generalized racial hostility.
- IC3 complaints are not population prevalence of fraud.
- DOJ enforcement releases measure selected enforcement activity, not underlying misconduct prevalence.
- Federal Register publication volume is not constitutional noncompliance.
- GDELT-coded records are not a census of real-world incidents.

When no direct measure exists, retain the proxy label in all charts and reports. Do not silently rename the proxy as the construct.

## 3. Source hierarchy and limitations

Prefer primary statistical agencies and administrative datasets for quantities they are designed to measure. Use survey organizations for the exact question they asked. Use media/event aggregators for discovery and corroboration, not prevalence estimates.

| Source family | Appropriate use | Main limitation and required control |
|---|---|---|
| BLS, Census, BEA, Treasury | Labor, prices, business, national accounts and fiscal series | Survey error, release lags, revisions, definition changes |
| Federal Reserve / FRED | Distribution of macro-financial series | FRED is a distributor; retain original publisher, series ID, units and vintage |
| FDIC | Insured-bank balance sheets, failures, deposits and capital | Institution coverage, quarterly reporting, regulatory definitions and aggregation |
| NY Fed HHDC | Household debt and delinquency by product | Credit-file coverage and product definitions; not every household/liability |
| FBI UCR/NIBRS | Reported crime and hate-crime incidents | Participation, coverage, under-reporting and classification changes |
| IC3 | Cyber-enabled crime complaints and reported losses | Self-selected reporting; complaints are not incidence/prevalence |
| U.S. Courts | Bankruptcy filings | Legal-process counts; distinguish business/nonbusiness and 12-month totals |
| GSS / CPS | Population survey constructs with documented weights | Sampling, nonresponse, question wording, mode, field dates and wave gaps |
| Pew / Gallup | Exact published public-opinion questions | Do not splice distinct questions, populations, modes or scales |
| DOJ releases | Enforcement actions and official allegations | Selection and enforcement intensity; more releases may mean more enforcement |
| Federal Register | Regulatory and presidential-document metadata | Publication type alone has no negative institutional meaning |
| GDELT | Candidate discovery and media/event context | Machine coding, source selection, duplication, short-window sampling and attention bias |

An official source can be highly reliable for its own administrative count while remaining a weak proxy for a broader construct.

## 4. Indicator redesign

The fifteen priority indicators remain a watchlist taxonomy, not fifteen validated latent variables.

| ID | Construct to monitor | Measurement rule |
|---|---|---|
| IND-01 | Social trust and intergroup cohesion | Split generalized interpersonal trust, intergroup/racial attitudes, and experienced discrimination/hostility. GSS TRUST/FAIR/HELPFUL support generalized trust only. |
| IND-02 | Political violence and intimidation | Count only deduplicated, independently corroborated incidents under a published rubric. Keep threats, assaults, intimidation, property damage and rhetoric distinct. |
| IND-03 | Public safety | Use reported crime rates with population and agency coverage metadata; publish both. Treat participation shifts as measurement changes. |
| IND-04 | Information integrity | Separate misinformation exposure, coordinated influence operations, platform/media integrity and public confidence. CONPRESS is confidence, not misinformation. |
| IND-05 | Fraud and nonprofit integrity | Separate complaints/losses, substantiated enforcement cases and IRS administrative revocations. |
| IND-06 | Trust in government and courts | Preserve each question, institution, response scale and field period. Do not combine unlike questions. |
| IND-07 | Federal-state relations | Measure specific cooperation, litigation, compliance, funding/administrative coordination or disputes. A mention is not an event. |
| IND-08 | Constitutional and rule-of-law compliance | Use documented legal/institutional outcomes: court-order compliance, lawful continuity, due process and independent oversight. Allegations and policy disagreement are not violations. |
| IND-09 | Labor-market and real-income conditions | Keep unemployment, underemployment, real wages and claims separate; specify seasonality, population and lag. |
| IND-10 | Household debt distress | Keep mortgage, auto, card and student-loan delinquency separate; show balances and rates. |
| IND-11 | Bank funding/liquidity | Separate deposit outflows, uninsured share, core deposits, liquidity facilities and failures. Nominal deposit growth alone is not stress. |
| IND-12 | Bank capital | Compute ratios from summed numerator and denominator; publish the exact regulatory definition. |
| IND-13 | Business distress | Separate bankruptcy filings, establishment exits, firm deaths, loan delinquencies and applications. |
| IND-14 | Sovereign fiscal capacity | Track debt/GDP, interest/revenue, refinancing costs, primary balance and nominal growth separately. Debt/yields alone are not a crisis. |
| IND-15 | Civic participation and giving | Separate formal volunteering, informal helping, civic participation and real charitable giving. Document survey universe and weights. |

Supporting series (police confidence, credit spreads, homelessness, election-administration confidence, CPI and GDP) belong in a separate layer. They must not silently become substitute priority indicators.

## 5. Event evidence protocol

Event feeds are candidate discovery systems. They must not directly create scored observations.

Each event should retain stable event ID and duplicate-cluster ID; source organization, URL and document hash; retrieval timestamp; publication date, event date and date precision separately; location/jurisdiction where known; neutral factual description; candidate categories separately from verified categories; verification status; evidence links; reviewer, review timestamp and rubric version.

Statuses:
- unreviewed: automatically collected/not examined;
- corroborated: credible source plus independent corroboration, but key facts incomplete;
- confirmed: core facts independently supported and category criteria satisfied;
- contested: material disagreement or credible contrary evidence;
- not_supported: evidence does not substantiate the candidate classification.

Only confirmed records may contribute to quantitative event measures. Corroborated records may appear in a separate watch panel. Unreviewed, contested and not_supported records contribute zero. Do not count articles, URLs or mentions as incidents. A press release proves that an agency made a statement or took an action; it does not independently prove every allegation. A charge is not a conviction.

## 6. Missingness, freshness and revisions

Never convert missing, unparsed, suppressed or unavailable data into zero. Use explicit states: observed; not_yet_released; delayed; parser_error; coverage_insufficient; not_comparable; stale; not_applicable.

Freshness windows must be series-specific and tied to the publisher's release calendar, not merely annual/biennial labels. Show observation, publication, retrieval and vintage dates. Carry-forward is a display choice, not a new observation.

For revised data, retain each vintage where possible. Distinguish first release, current revised value and vintage used at each historical forecast origin. A backtest using today's revised values is retrospective, not real-time.

## 7. Scoring: provisional until calibrated

Keep severity, systemic vulnerability and urgency separate, but label them experimental design scores until independently validated.

- Severity: adverse level relative to a defensible series-specific baseline.
- Systemic vulnerability: evidence stress spans connected domains, accounting for dependence/common drivers.
- Urgency: speed/acceleration of deterioration, not simply a high adverse level.

Do not sum these into an opaque headline score or interpret systemic vulnerability as crisis probability. An arbitrary 0–100 transformation is not a probability.

Before public use, document construct/sign; justify normalization and anchors against substantive thresholds or historical distributions; estimate dependence and prevent double-counting; publish sensitivity to weights/windows/thresholds/missingness; show coverage and uncertainty; compare with simple baselines; version all methods. Until then, present component measurements and descriptive changes first. Keep IND-02, IND-04, IND-07 and IND-08 out of quantitative composites until reviewed event data and validation exist.

## 8. Composite construction and dependence

Prefer domain-level summaries and a transparent cross-domain panel over an opaque weighted sum. If an exploratory composite remains, normalize each series transparently; do not assume ordinal surveys and administrative counts are commensurate; cap highly correlated contributions or use a justified factor model; publish rolling correlations/common-factor diagnostics; test leave-one-indicator/domain-out sensitivity; do not silently change effective weights when data are missing; report coverage.

The OECD composite-indicator handbook is a baseline for source quality, proxy validity, normalization, weighting, aggregation and sensitivity analysis.

## 9. Forecast validation

Create a separate outcome registry with precise operational definitions, source, date rule, severity threshold, geography and adjudication. Do not define outcomes by reference to the model's own indicators. Use separate outcome families for financial stress, economic contraction, political violence and institutional/legal noncompliance.

Use expanding/rolling pseudo-real-time evaluation. At each origin, only information actually published by that date may be used. Re-estimate transformations, selection, weights and thresholds on training data only. Use first-release vintages where possible; otherwise label pseudo-real-time and model publication lags.

Report precision/recall at predeclared thresholds; false alarms per year and warning duration; missed events; detection lead time; precision-recall curves for rare outcomes; calibration/Brier score only for genuine probabilities; performance by era/domain; and naive persistence, trend and domain-specific baselines. Do not tune on famous crises and then cite those same crises as validation.

## 10. Reporting standard

Every report shows source/series IDs, value, unit, geography and reference period; publication/retrieval dates; vintage/revision status; coverage/sample size/weights; source and construct confidence separately; freshness/missingness; methodology version; proxy flag; descriptive evidence before interpretation; limitations and falsifiers.

**This is a research monitor, not a validated probability forecast of political or institutional collapse.**

## Method references

- OECD, *Handbook on Constructing Composite Indicators: Methodology and User Guide* (2008): https://www.oecd.org/content/dam/oecd/en/publications/reports/2008/08/handbook-on-constructing-composite-indicators-methodology-and-user-guide_g1gh9301/9789264043466-en.pdf
- Croushore, *Forecasting with Real-Time Data* (Handbook of Economic Forecasting): https://doi.org/10.1016/S1574-0706(05)01017-7
- Croushore & Stark, *A Real-Time Data Set for Macroeconomists*: https://www.philadelphiafed.org/the-economy/macroeconomics/a-real-time-data-set-for-macroeconomists
