# Indicator dictionary and proxy map

The names of series in the code are not proof that the intended construct is measured.

| ID | Construct | Direct measure(s) | Proxy/supporting measure(s) | Exclusions and caveats |
|---|---|---|---|---|
| IND-01 | Social trust/intergroup cohesion | Direct intergroup trust, attitudes, discrimination and hostility measures (research gap) | GSS TRUST/FAIR/HELPFUL for generalized trust only; hate-crime reports as a separate administrative outcome | Generalized trust is not racial trust; hate crime is not general racial hostility |
| IND-02 | Political violence/intimidation | Reviewed incident registry with event date, type, severity and corroboration | DOJ/GDELT discovery candidates | No article, keyword or mention count as incident |
| IND-03 | Public safety | FBI reported crime rates with population and agency coverage | Aligned state/local administrative data | Reported crime is not all crime; coverage shifts mimic trends |
| IND-04 | Information integrity | Independent misinformation exposure, coordinated campaigns and information-quality measures (research gap) | GSS CONPRESS / Gallup news confidence as context only | Press confidence is not misinformation prevalence |
| IND-05 | Fraud/nonprofit integrity | Substantiated cases, adjudicated outcomes and IRS administrative records | IC3 complaints/losses and DOJ enforcement activity | Complaint, enforcement and prevalence populations differ |
| IND-06 | Institutional trust | Repeated identical questions about named institutions | GSS, Pew and Gallup kept as separate series | Do not splice unlike questions or institutions |
| IND-07 | Federal-state relations | Documented cooperation, litigation, compliance and coordination outcomes | DOJ/Federal Register/GDELT discovery only | Document or mention is not a conflict event |
| IND-08 | Constitutional/rule-of-law compliance | Verified compliance outcomes, final judgments, court-order compliance and continuity measures | Court dockets and official documents as candidates | Allegations, policy disputes and executive documents are not violations |
| IND-09 | Labor/real-income conditions | BLS unemployment, underemployment, real earnings, claims and CPI | FRED distribution copies | Keep frequency, seasonality and population explicit |
| IND-10 | Household debt distress | NY Fed delinquency rates and balances by loan type | Fed bank delinquency and debt-service measures | Keep student, mortgage, auto and card distinct |
| IND-11 | Bank funding/liquidity | FDIC deposits, uninsured/core shares, failures; Fed deposits/reserves/facilities | Credit spreads | Deposit growth is not automatically stress |
| IND-12 | Bank capital | FDIC aggregate capital numerator / aggregate asset denominator | Equity/assets | Do not average bank-level ratios without rationale |
| IND-13 | Business distress | US Courts filings, Census BDS exits/deaths, loan delinquencies | Business applications as context | Filings, exits, deaths and applications differ |
| IND-14 | Sovereign fiscal capacity | Debt/GDP, interest/revenue, primary balance, maturity/refinancing measures | Treasury yields, GDP growth | Debt/yields alone do not establish unsustainability |
| IND-15 | Civic participation/giving | CPS volunteering/engagement; real charitable giving | IRS nonprofit administrative context | Distinguish formal volunteering, informal helping and giving |

## Required series metadata

Every series must specify: series ID, construct ID, source organization, original publisher, endpoint, source table/field, unit, geography, population/universe, numerator, denominator, seasonal-adjustment status, frequency, observation date, publication date, retrieval timestamp, source hash, data vintage, revision status, sample size/coverage, transformation, missingness state, freshness rule and known breaks.

## Measurement status

Use explicit states: observed, not_yet_released, delayed, parser_error, coverage_insufficient, not_comparable, stale and not_applicable. Never map any state to numeric zero.
