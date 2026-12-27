# Indicator-Based Forecasting System: Step 1 Blueprint
## Architecture and Verified Data Sources (United States, 15-indicator priority watchlist)

Version: v1 · Prepared: Saturday, Dec 26, 2026 (ET) · Status: **Step 1 only. Nothing has been built yet.**

Scope comes from Cherng's notes: Section 7 (the 15 indicators to monitor together), Section 8 (10 simultaneous-deterioration warning patterns) and Section 9 (three separate 0–100 scores, plus the per-indicator tracking fields). Cherng chose to start small with the 15-indicator watchlist for the United States.

> Every URL and series ID below was requested from the box on Dec 26, 2026 and returned real data, unless it is marked otherwise. Raw responses are saved in /workspace/forecast-llm/verify/. Where a source failed or needs a key, this document says so.

---

## 0. Summary

| Class | Count | Indicators |
|---|---|---|
| **(a) Live quantitative feed** (automated, no key) | **6** | #3 Violent crime, #9 Unemployment & real wages, #10 Household debt delinquency, #11 Bank deposits & liquidity, #12 Bank capital adequacy, #14 Government debt sustainability |
| **(b) Periodic survey / annual report** | **5** | #1 Interpersonal & racial trust, #5 Charity fraud & institutional dishonesty, #6 Trust in government & courts, #13 Business failures & bankruptcies, #15 Charitable giving & volunteerism |
| **(c) Qualitative / event-scored (LLM rubric)** | **4** | #2 Political violence & intimidation, #4 Misinformation & information integrity, #7 Federal-state cooperation, #8 Constitutional compliance |

Notes on the split:
- #13 is counted as (b) because its best free measure, US Courts bankruptcy filings, is a quarterly PDF table, and Census business exits are annual. Both can still be downloaded automatically.
- #5 combines an annual report (FBI IC3) with DOJ case events.
- #1 and #6 are slow surveys. They get a news/event overlay so sudden shocks show up between survey waves.

**Environment note on FRED.** The FRED CSV endpoint (https://fred.stlouisfed.org/graph/fredgraph.csv?id=<SERIES>) returned HTTP 200 with current data through the box's HTTP fetch client. Plain curl on the box failed on every FRED URL: the connection was dropped after the TLS handshake. So FRED works, but the ingestion code should (1) use a client that FRED accepts, (2) retry with backoff, and (3) fall back to the primary source wherever one exists: BLS for labor and CPI, Treasury for debt and yields. Every FRED series ID listed here was checked, including its title on the FRED series page.

---

## 1. The 15 indicators: verified sources

Reliability labels used below:
- **High**: official statistical agency, defined methodology, revised on a schedule.
- **Medium**: official but lagged, partial coverage, or a survey with sampling and mode effects.
- **Low–Medium**: administrative or complaint data that mixes real change with reporting change.
- **Low**: LLM-scored events from news. Always shown with the label and the evidence.

### #1 Interpersonal and racial trust: (b) Periodic survey + (c) event overlay
| Source | Verified endpoint | Cadence | Reliability |
|---|---|---|---|
| NORC General Social Survey (GSS), cumulative 1972–2024 Release 3a | https://gss.norc.org/content/dam/gss/get-the-data/documents/stata/GSS_stata.zip (47.6 MB zip containing gss7224_r3a.dta). Single-year file: https://gss.norc.org/content/dam/gss/get-the-data/documents/stata/2024_stata.zip | Every 2 years (latest wave 2024, released July 2026) | Medium–High |
| GSS variables | TRUST "Can people be trusted" (1 = can trust), FAIR, HELPFUL; weight WTSSNRPS | | |
| FBI hate-crime statistics (racial-hostility proxy) | CDE hate-crime JSON endpoints returned **all zeros** in testing, and fbi.gov returned 403. Treat as a manual or annual download until a working endpoint is found. | Annual | Low–Medium (reporting-sensitive) |
| Event overlay | GDELT 2.0 raw files + DOJ Civil Rights Division press releases (see #2) | 15 min / daily | Low |

Computed from the GSS cumulative file (weighted, WTSSNRPS): share saying "most people can be trusted" was **33.9% (2018), 26.5% (2022), 24.3% (2024)**. TRUST was not asked in 2021.

Ingestion: download the zip when NORC announces a new release (check quarterly). Compute weighted shares and store the wave year. Between waves, carry the last value forward, mark it "stale survey", and let the event overlay adjust Urgency only, never the survey value itself.

### #2 Political violence and intimidation: (c) Qualitative / event-scored
| Source | Verified endpoint | Cadence | Reliability |
|---|---|---|---|
| GDELT 2.0 raw event files (no key) | http://data.gdeltproject.org/gdeltv2/lastupdate.txt lists the latest export, mentions and GKG files. The export zip downloaded OK (648 events in the 2026-12-27 01:45 UTC file). | Every 15 min | Low (machine-coded events) |
| GDELT DOC 2.0 API | https://api.gdeltproject.org/api/v2/doc/doc?query=... worked once (timelinevol, "political violence" sourcecountry:US). Later calls returned **HTTP 429** (rate limit: one request per 5 s, and the shared box IP may be throttled). Use it only with throttling and backoff. | Near real time | Low |
| DOJ press releases API (no key) | https://www.justice.gov/api/v1/press_releases.json?pagesize=N&sort=date&direction=DESC (verified; includes US Attorney offices) | Daily | Medium (official, but only prosecuted cases) |
| ACLED | https://acleddata.com/api/acled/read returned **403 "authentication required"**. Needs a registered account, so it is not used in v1. | | |

**Rubric (0–100 event score, monthly):**
- Count distinct incidents, de-duplicated across outlets, in these categories: (i) physical attack or plot against officials, candidates, election workers or judges; (ii) threats or intimidation against officials or voters; (iii) violent clashes at political events; (iv) organized armed intimidation.
- Weight each incident: 1 = threat or intimidation, 3 = assault or property attack, 6 = serious injury, attempted killing or plot, 10 = killing or mass-casualty attack.
- Add a targeting factor (×1.5 if aimed at election administration or courts) and a coordination factor (×1.5 if an organized group).
- Normalize against the trailing 5-year monthly distribution (percentile), then have the LLM confirm each incident from at least one primary or reputable source and cite it.
- Reliability label: **Low**. Always show incident counts next to the score.

### #3 Violent crime and public safety: (a) Live quantitative feed
| Source | Verified endpoint | Cadence | Reliability |
|---|---|---|---|
| FBI Crime Data Explorer (CDE) summarized national violent crime (no key) | https://cde.ucr.cjis.gov/LATEST/summarized/national/violent-crime?from=01-2020&to=12-2026 | Monthly (last refresh 12/15/2026) | Medium–High, with a coverage caveat |

The response includes monthly offense counts, rates, the population covered by reporting agencies, and the refresh date.

**Reporting-lag caveat (verified):** agency coverage falls for recent months. It was 97% in Jan 2025, 87% in Jul 2026, 74% in Oct 2026, 53% in Nov 2026 and 20% in Dec 2026. The engine must use only months with coverage of at least 85%, compare year-to-date windows with similar coverage, and compute rates per participating population.

Computed Jan–Sep violent offenses per 100k of participating population: **270.1 (2021), 250.9 (2025), 234.2 (2026)**. That is a decline, so the direction is improving.

Reporting vs deterioration: a rise can come from more agencies reporting through NIBRS. Track the coverage share alongside the rate.

### #4 Misinformation and information integrity: (c) Qualitative / event-scored + survey anchor
| Source | Verified endpoint | Cadence | Reliability |
|---|---|---|---|
| GDELT 2.0 raw files (themes and tone) | as in #2 | 15 min | Low |
| DOJ press releases (foreign influence, election disinformation prosecutions) | as in #2 | Daily | Medium |
| GSS confidence in the press (CONPRESS) | GSS cumulative file | Every 2 years | Medium |
| Gallup confidence in institutions (television news) | https://news.gallup.com/poll/1597/confidence-institutions.aspx (verified page) | Annual | Medium |

**Rubric (monthly):** score 0–5 on each of four dimensions:
1. Documented coordinated inauthentic campaigns (platform or government reports, DOJ cases).
2. False claims about elections or public safety amplified by officials or major outlets.
3. Attacks on or restrictions of independent information sources.
4. Public trust in news (survey anchor).

The score is the weighted sum, scaled to 0–100. Every scored item needs a cited excerpt. Reliability: **Low**. There is no official US misinformation statistic, so this indicator must never be presented as a measured rate.

### #5 Charity fraud and institutional dishonesty: (b) Annual report + (c) case events
| Source | Verified endpoint | Cadence | Reliability |
|---|---|---|---|
| FBI IC3 annual report (crime type "Charity") | https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf (verified, 66 pages). The 2025 report lists **662 charity complaints and $7.9M in reported losses**. | Annual | Low–Medium (complaints, not incidence) |
| DOJ press releases, title filter "charity" | https://www.justice.gov/api/v1/press_releases.json?pagesize=3&sort=date&direction=DESC&parameters[title]=charity (verified: 188 matching releases, latest Dec 18, 2026) | Daily | Medium |
| IRS automatic revocations list | https://apps.irs.gov/pub/epostcard/data-download-revocation.zip (verified, 47.7 MB, dated 2026-12-08) | Periodic | Low as a fraud proxy. Revocation is usually for not filing returns, not fraud, so use it only as context. |

Ingestion: parse the IC3 PDF once a year. Count DOJ charity-fraud releases monthly as an event signal, with the rubric confirming each is a real enforcement action. Flag complaint-driven changes as "reporting" unless prosecutions move the same way.

### #6 Trust in government and courts: (b) Periodic survey
| Source | Verified endpoint | Cadence | Reliability |
|---|---|---|---|
| GSS confidence: CONFED (executive branch), CONLEGIS (Congress), CONJUDGE (Supreme Court) | GSS cumulative zip (above) | Every 2 years | Medium–High |
| Pew Research, "Public Trust in Government: 1958–2025" | https://www.pewresearch.org/politics/2025/12/04/public-trust-in-government-1958-2025/ (verified) | Several times a year | Medium–High |
| Gallup Confidence in Institutions | https://news.gallup.com/poll/1597/confidence-institutions.aspx (verified; includes 2026 values for Supreme Court, police, presidency) | Annual (June) | Medium–High |

Verified values:
- GSS "great deal of confidence": Supreme Court 33.2% (2018), 17.5% (2022), 18.4% (2024). Congress 5.6% (2024).
- Pew, Sept 2025: **17%** trust the government in Washington "just about always" or "most of the time", down from 22% a year earlier.
- Gallup 2026: Supreme Court 27% "great deal/quite a lot"; police 45%.

Ingestion: parse the published tables, or enter them manually with a citation, after each release. Store the survey date and sample.

### #7 Federal-state cooperation: (c) Qualitative / event-scored
| Source | Verified endpoint | Cadence | Reliability |
|---|---|---|---|
| DOJ press releases (suits by or against states, National Guard or federal deployments) | DOJ API (above) | Daily | Medium |
| Federal Register API, presidential documents (no key) | https://www.federalregister.gov/api/v1/documents.json?per_page=2&order=newest&conditions[type][]=PRESDOCU (verified; 8,633 presidential documents) | Daily | High (official record) |
| GDELT 2.0 raw files | as in #2 | 15 min | Low |
| Supreme Court slip opinions | https://www.supremecourt.gov/opinions/slipopinion/25 (page loads, but the opinion list is rendered by script, so scraping needs work) | Term | High |

**Rubric (monthly, 0–100):**
- Count and weight: federal lawsuits against states or states against the federal government over authority; state refusals to carry out federal directives, or federal withholding of funds as leverage; deployment of federal forces over a state's objection; breakdowns in disaster or public-health coordination; emergency-powers conflicts.
- Weight by scope (number of states involved), by whether the conflict is escalating or resolved, and by whether it touches elections, public safety or disaster response.
- Reliability: **Low–Medium**. Court filings and official documents raise reliability when cited.

### #8 Constitutional compliance: (c) Qualitative / event-scored
| Source | Verified endpoint | Cadence | Reliability |
|---|---|---|---|
| DOJ press releases | DOJ API | Daily | Medium |
| Federal Register API | as above | Daily | High |
| Supreme Court orders and opinions | supremecourt.gov (above) | Term | High |
| GDELT 2.0 raw files | as in #2 | 15 min | Low |
| CourtListener API | **401**, authentication required. Not used in v1. | | |
| Congress.gov API | **403**, API key required. Not used in v1. | | |

**Rubric (monthly, 0–100):** score documented events only:
- Court findings that a government actor violated constitutional rights or separation of powers.
- Non-compliance with, or delay in carrying out, court orders (ties to "sustained failure to enforce court decisions").
- Due-process violations found by courts.
- Use of emergency powers later struck down.
- Interference with lawful elections or the peaceful transfer of power.

Weight by the level of court (Supreme Court > appeals > district), by whether the finding is final, and by whether the government complied afterward. Record contested claims as "alleged" and do not score them until a court rules or the facts are confirmed by multiple reliable sources. Reliability: **Low**. This is the most judgment-heavy indicator, so every score must link its evidence, and Cherng should be able to review it.

### #9 Unemployment and real wage growth: (a) Live quantitative feed
| Measure | Verified endpoint | Latest verified value | Cadence | Reliability |
|---|---|---|---|---|
| Unemployment rate (BLS LNS14000000) | https://api.bls.gov/publicAPI/v2/timeseries/data/LNS14000000 (no key) | **4.0% (Nov 2026)**; 4.1% Oct 2026; 4.5% Nov 2025; 4.1% Nov 2021 | Monthly | High |
| Real average hourly earnings, all employees, 1982–84 dollars (BLS CES0500000013) | same API; series title confirmed on https://data.bls.gov/timeseries/CES0500000013 | **11.30 (Nov 2026)**, −0.70% YoY | Monthly | High |
| Nominal average hourly earnings (BLS CES0500000003 / FRED CES0500000003) | BLS API; FRED CSV | 38.10 (Nov 2026), +2.97% YoY | Monthly | High |
| CPI-U (BLS CUUR0000SA0 / FRED CPIAUCSL) | BLS API; FRED CSV | +3.68% YoY (Nov 2026) | Monthly | High |
| U-6 underemployment (BLS LNS13327709) | BLS API | 7.5% (Nov 2026) | Monthly | High |
| Median usual weekly real earnings (FRED LES1252881600Q) | FRED CSV | 370 (2026 Q3) | Quarterly | High |
| Weekly initial and continuing claims (FRED ICSA, CCSA) | FRED CSV | ICSA 181,000 (week ending Dec 19, 2026) | Weekly | High |
| FRED mirror of unemployment (UNRATE) | https://fred.stlouisfed.org/graph/fredgraph.csv?id=UNRATE | 4.0 (Nov 2026) | Monthly | High |

The BLS API without a key allows 10 years per query and 25 queries a day. A POST with multiple series was verified. Registering a free key raises those limits.

### #10 Household debt delinquency: (a) Live quantitative feed (quarterly)
| Measure | Verified endpoint | Latest verified value | Cadence | Reliability |
|---|---|---|---|---|
| NY Fed Household Debt and Credit Report data | https://www.newyorkfed.org/medialibrary/interactives/householdcredit/data/xls/hhd_c_report_2026q3.xlsx (verified, also 2026q2). The file name follows the pattern hhd_c_report_<YYYY>q<N>.xlsx | Page 12: share of balance 90+ days delinquent, 2026 Q3: **all 3.26%**, mortgage 1.13%, auto 5.66%, credit card 12.90%, student loan 10.92% | Quarterly | High |
| NY Fed state tables (same workbook, Pages 32–39) | same file | state-level delinquency, transitions, foreclosures | Quarterly | High (gives geographic distribution) |
| Delinquency rate on credit card loans, all commercial banks (FRED DRCCLACBS) | FRED CSV | 2.83% (2026 Q3) | Quarterly | High |
| Delinquency rate on single-family mortgages (FRED DRSFRMACBS) | FRED CSV | 1.81% (2026 Q3) | Quarterly | High |
| Delinquency rate on consumer loans (FRED DRCLACBS) | FRED CSV | 2.62% (2026 Q3) | Quarterly | High |
| Credit card charge-off rate (FRED CORCCACBS) | FRED CSV | 3.64% (2026 Q3) | Quarterly | High |
| Household debt service ratio (FRED TDSP) | FRED CSV | 11.07% (2026 Q3) | Quarterly | High |

The NY Fed series is the primary one because it covers all lenders, not only banks. Note that the NY Fed credit-card 90+ delinquency rate (12.9%) and the bank-loan delinquency rate from the Fed's charge-off and delinquency release (2.83%) use different definitions, so never mix them in one series.

### #11 Bank deposits and liquidity: (a) Live quantitative feed
| Measure | Verified endpoint | Latest verified value | Cadence | Reliability |
|---|---|---|---|---|
| FDIC BankFind financials, aggregated by quarter (no key) | https://api.fdic.gov/banks/financials?filters=REPDTE:[20200930 TO 20260930]&fields=REPDTE&agg_by=REPDTE&agg_sum_fields=DEP,ASSET,EQ,DEPUNINS,DEPINS,COREDEP,EQTOT&agg_limit=100&limit=1 | 2026 Q3: **total deposits $21.06T**, uninsured share **42.0%**, core deposit share 81.0%, 4,284 institutions | Quarterly (latest 2026-09-30) | High |
| Deposits, all commercial banks, weekly (FRED DPSACBW027SBOG) | FRED CSV | about $20.0T (week of Dec 9, 2026) | Weekly | High |
| FDIC failures list (no key) | https://api.fdic.gov/banks/failures?fields=NAME,FAILDATE,QBFASSET&sort_by=FAILDATE&sort_order=DESC | Latest failure: United Fidelity Bank FSB, 11/27/2026. Failures by year: 2023: 5, 2024: 2, 2025: 2, **2026: 7** | Event / as it happens | High |
| Reserve balances with Federal Reserve Banks (FRED WRESBAL) | FRED CSV | system liquidity context | Weekly | High |
| Overnight reverse repo (FRED RRPONTSYD) | FRED CSV | liquidity context | Daily | High |

Derived signals: quarter-over-quarter and year-over-year change in deposits, change in the uninsured-deposit share, change in the core-deposit share, and a count of failures in the trailing 4 quarters. The FDIC figures are in thousands of dollars.

### #12 Bank capital adequacy: (a) Live quantitative feed (quarterly)
| Measure | Verified endpoint | Latest verified value | Cadence | Reliability |
|---|---|---|---|---|
| FDIC BankFind financials: tier 1 capital (RBCT1J), assets (ASSET), equity (EQ) | same aggregation endpoint with agg_sum_fields=RBCT1J,ASSET,EQ | 2026 Q3: **aggregate tier 1 leverage ratio 8.62%** (sum RBCT1J / sum ASSET); equity/assets 9.57% | Quarterly | High |

Compute the aggregate ratio from summed dollars, not by averaging bank-level ratios. Some banks report 0 for risk-based ratios (for example community bank leverage ratio banks), which would distort an average. Five-year comparison: the aggregate tier 1 leverage ratio was 8.57% in 2021 Q3 and peaked near 9.15% in 2024 Q4.

### #13 Business failures and bankruptcies: (b) Quarterly / annual report (downloadable)
| Measure | Verified endpoint | Latest verified value | Cadence | Reliability |
|---|---|---|---|---|
| US Courts, Table F-2, business and nonbusiness filings | https://www.uscourts.gov/sites/default/files/document/bf_f2_0930.2026.pdf (quarter page: https://www.uscourts.gov/data-news/reports/statistical-reports/bankruptcy-filing-statistics/september-2026-quarterly-bankruptcy-filings). Older files use /sites/default/files/data_tables/ (for example bf_f2_0930.2021.pdf). | **Business filings, 12 months ending Sep 30, 2026: 27,054**; 24,039 a year earlier; 16,140 in the 12 months ending Sep 30, 2021 | Quarterly | High |
| Census Business Dynamics Statistics: establishment exits and firm deaths | https://www2.census.gov/programs-surveys/bds/tables/time-series/2023/bds2023.csv (latest available; 2024 returned 404) | 2023: 699,980 establishment exits (9.4% rate); 523,958 firm deaths | Annual, lagged | High |
| Census Business Formation Statistics (business applications, context only) | https://www.census.gov/econ/bfs/csv/bfs_monthly.csv (verified) | through Nov 2026 | Monthly | High |
| Business loan delinquency (FRED DRBLACBS) | FRED CSV | 1.27% (2026 Q3) | Quarterly | High |

Business filings rose about 12.5% year over year and about 68% versus 2021. Ingestion: download the quarterly PDF, extract the "Total" row with pdftotext, and take the "Business, All Chapters" column. Validate against the previous quarter's stored value.

### #14 Government debt sustainability: (a) Live quantitative feed
| Measure | Verified endpoint | Latest verified value | Cadence | Reliability |
|---|---|---|---|---|
| Debt to the Penny (Treasury Fiscal Data, no key) | https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page[size]=2 | **Total public debt $40.83T**, held by public $33.05T (Dec 23, 2026). Total debt +6.4% YoY, +39.1% vs Dec 23, 2021 | Daily | High |
| Average interest rates on Treasury securities | https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?sort=-record_date | Total interest-bearing debt 3.627% (Nov 30, 2026) | Monthly | High |
| Monthly Treasury Statement, Table 9 (outlays by function, incl. Net Interest) | https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/mts/mts_table_9?sort=-record_date&page[size]=400 | FY2026 (ending Sep 30, 2026): **net interest $1.052T**, total receipts $5.403T, so **interest = 19.5% of receipts**; total outlays $7.396T | Monthly | High |
| Daily Treasury yield curve (10-year, 2-year) | https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve&field_tdr_date_value=2026 | Dec 24, 2026: 10-yr 5.04%, 2-yr 4.85% | Daily | High |
| Federal debt as % of GDP (FRED GFDEGDQ188S) | FRED CSV | 121.5% (2026 Q3) | Quarterly | High |
| Federal surplus/deficit as % of GDP (FRED FYFSGDA188S) | FRED CSV | −5.75% (FY2025) | Annual | High |
| Real GDP growth (FRED A191RL1Q225SBEA) | FRED CSV | 4.3% (2026 Q3, annualized) | Quarterly | High |
| 10-yr Treasury yield (FRED DGS10) | FRED CSV. The full-history download was cut off at about 1 MB, so request with cosd=YYYY-MM-DD | 5.02% (Dec 22, 2026) | Daily | High |
| 10-yr minus 2-yr spread (FRED T10Y2Y) | FRED CSV | 0.19 (Dec 24, 2026) | Daily | High |

Composite: debt/GDP level and trend, interest/receipts, average interest rate versus nominal growth, deficit/GDP, and the 10-year yield trend.

### #15 Charitable giving and volunteerism: (b) Periodic survey / annual report
| Measure | Verified endpoint | Latest verified value | Cadence | Reliability |
|---|---|---|---|---|
| Census CPS Civic Engagement and Volunteering Supplement (Sept), public-use file | https://www2.census.gov/programs-surveys/cps/datasets/2025/supp/sep25pub.csv (verified, 151 MB). Technical documentation: https://www2.census.gov/programs-surveys/cps/techdocs/cpssep25.pdf | **Formal volunteering rate 32.6%** (PES16 = yes, or PES16A = yes, ages 16+, weighted by PWSSWGT); neighborhood engagement (PES7) 24.5% | Every 2 years (2017, 2019, 2021, 2023, 2025) | High |
| AmeriCorps volunteering and civic life data portal | https://data.americorps.gov/dataset/2025-CEV-Data-Current-Population-Survey-Civic-Enga/m6yw-8nvi/about_data (verified; Socrata API responds) | variable documentation | Every 2 years | High |
| Giving USA annual report | https://givingusa.org/looking-beyond-the-headlines-what-giving-usa-2026-means-for-nonprofit-leaders/ (public article: "Americans gave an estimated **$617.2 billion** to charitable causes" in 2025). Full data tables are sold: https://givingusa.org/product/2026-data-tables/ | Annual (June) | Medium–High |

Ingestion: compute the volunteer rate from the CPS microdata every two years, and adjust for inflation when comparing giving in dollars. Between releases, carry the value forward and mark it stale.

---

## 2. Supporting series for Section 8 patterns that fall outside the 15

Several Section 8 patterns name indicators that are not among the 15. Each is mapped to a verified proxy so the pattern detector can run on the 15 plus a small set of supporting series.

| Pattern component | Proxy | Verified source | Class |
|---|---|---|---|
| Declining police confidence | Gallup confidence in police (the GSS cumulative file has no standard "confidence in police" item; checked) | Gallup institutions page (2026: 45%) | (b) |
| Bank failures | FDIC failures | FDIC BankFind failures API | (a) |
| Liquidity stress | uninsured deposit share, reserve balances, high-yield spread | FDIC; FRED WRESBAL; FRED BAMLH0A0HYM2 (3.55 on Dec 23, 2026; FRED holds only about 3 years of this ICE series) | (a) |
| Judicial distrust | GSS CONJUDGE; Gallup Supreme Court | GSS; Gallup | (b) |
| Inflation | CPI-U | BLS CUUR0000SA0 / FRED CPIAUCSL | (a) |
| Wage stagnation | real average hourly earnings | BLS CES0500000013 | (a) |
| Rising bond yields | 10-yr yield | Treasury yield curve XML / FRED DGS10 | (a) |
| Weak growth | real GDP growth; unemployment trend | FRED A191RL1Q225SBEA; BLS | (a) |
| Political hostility / polarization | event scoring | GDELT + DOJ | (c) |
| Election distrust, homelessness, business closures | not verified in Step 1 | candidate sources to verify in Step 2/3 | TBD |

---

## 3. Hybrid architecture

Principle: **numbers come from deterministic code, and the LLM interprets.** The LLM never invents values, probabilities or sources. It receives a structured snapshot and cited excerpts, and every claim it makes must point to an item in that input.

~~~
 [Public sources] -> Ingestion adapters -> Raw store -> Normalized time series (SQLite/Postgres)
                                                            |
                    +---------------------------------------v------------------------------+
                    | Layer 1: Deterministic Data & Scoring Engine                          |
                    |  values, deltas, direction, acceleration, reliability, 3 scores, flags |
                    +---------------------------------------+------------------------------+
                                                            |
                    +---------------------------------------v------------------------------+
                    | Layer 2: Warning Pattern Detector (10 Section 8 combinations)         |
                    +---------------------------------------+------------------------------+
                                                            |
                    +---------------------------------------v------------------------------+
                    | Layer 3: LLM Forecasting & Scenario Engine (pluggable provider)       |
                    |  grounded scenarios, causal chains, confidence bands, confirm/falsify |
                    +---------------------------------------+------------------------------+
                                                            v
                                            Dashboard / report / alerts
~~~

### Layer 1: Deterministic Data & Scoring Engine

**Ingestion adapters** (one per source type):
- bls_api (POST JSON)
- fred_csv (with fallback)
- fdic_api (aggregation)
- treasury_fiscaldata
- treasury_yield_xml
- nyfed_hhdc_xlsx
- fbi_cde_json
- uscourts_pdf
- census_csv / cps_microdata
- gss_dta
- ic3_pdf
- survey_tables (Pew, Gallup, Giving USA; parsed or entered manually with citation)
- gdelt_raw
- doj_press_api
- federalregister_api

Each adapter records source URL, retrieval time, observation date, and a content hash, so revisions can be detected.

**Per-indicator record** (Section 9 fields):
- current value and observation date
- previous period value
- 1-year change (absolute and %)
- 5-year comparison (value 5 years earlier and % change)
- historical average and percentile within the full history
- geographic distribution, where available (NY Fed state tables, US Courts districts, CPS/GSS by region)
- direction: improving / stable / deteriorating, based on the sign of the change measured in the "bad" direction, with a dead-band (for example ±0.25 standard deviations of period changes)
- acceleration flag: true when the latest change in the bad direction is larger than the change in the prior period, and the second difference exceeds a threshold
- data reliability label and data age (days since observation), with a staleness flag
- reporting-vs-deterioration flag (see below)

**Three separate 0–100 scores** (never summed into one number):

1. **Severity**: how damaging the current state is.
   Severity = 100 × (0.6 × level_percentile + 0.4 × baseline_weight)
   - level_percentile is the indicator's percentile in its own history, oriented so that worse means higher.
   - baseline_weight comes from the Section 1–6 priority tier in the notes (Extreme = 1.0, Very high = 0.85, High = 0.7, Moderate–high = 0.55).
2. **Systemic Risk**: how capable the problem is of spreading to other systems.
   Systemic Risk = 100 × tier_systemic_weight × (0.5 + 0.5 × co_movement)
   - tier_systemic_weight comes from the notes' systemic-risk column.
   - co_movement is the share of linked indicators (from the Section 8 patterns that include this indicator) that are also deteriorating.
   - This is a vulnerability score, not a probability of collapse, and the UI must label it that way.
3. **Urgency**: how quickly it could worsen or become hard to reverse.
   Urgency = 100 × (0.4 × speed + 0.3 × acceleration + 0.3 × tier_urgency_weight)
   - speed is the magnitude of the recent change in the bad direction, normalized.
   - For event-scored indicators, recent high-severity events raise Urgency directly.

All weights are configuration values stored in a file, so Cherng can tune them. Scores are shown with their inputs.

**Reporting-vs-deterioration flags.** Each change is labeled as one of:
- actual_deterioration
- reporting_change
- mixed
- unclear

Rules:
- Crime and hate crime: compare against the coverage or participation rate. If coverage changed by more than 3 percentage points, flag reporting_change or mixed.
- Complaint data (IC3): flag mixed unless enforcement actions confirm.
- Survey data: flag mode or methodology changes noted by the publisher.
- Event-scored indicators: a rise in news volume alone is flagged as possible reporting or attention change unless confirmed incidents rose too.

**Event-scored indicators (#2, #4, #7, #8)** go through the rubric pipeline:
1. Collect candidate items.
2. De-duplicate them.
3. Have the LLM classify each item against the rubric, returning JSON with category, severity weight, evidence quote and URL.
4. A deterministic aggregator computes the monthly score.

The LLM classifies evidence but does not set the final number.

### Layer 2: Warning Pattern Detector

Each pattern is evaluated on its components. A component counts as "deteriorating" when Layer 1 marks its direction as deteriorating, or when its Severity is at or above 60 and it is not improving. A pattern's status is:
- **Triggered**: all components deteriorating.
- **Watch**: all but one deteriorating.
- **Inactive**: otherwise.

Each result lists the components, their values and dates, and the weakest evidence.

| # | Section 8 combination | Mapped inputs (15-list + supporting) |
|---|---|---|
| 1 | Racial distrust + political violence + declining police confidence | #1 (racial trust component) + #2 + Gallup police confidence |
| 2 | Fraud + charity abuse + declining donations | #5 + #5 (charity abuse) + #15 (giving) |
| 3 | Unemployment + defaults + bankruptcies | #9 + #10 + #13 |
| 4 | Deposit outflows + liquidity stress + bank failures | #11 deposits + #11 uninsured share / reserves + FDIC failures |
| 5 | Constitutional noncompliance + judicial distrust + federal-state conflict | #8 + GSS/Gallup court confidence + #7 |
| 6 | Crime + homelessness + business closures | #3 + homelessness (TBD) + #13 / BDS exits |
| 7 | Inflation + wage stagnation + housing distress | CPI + #9 real wages + #10 mortgage delinquency (NY Fed) |
| 8 | Misinformation + political hostility + election distrust | #4 + #2 / polarization events + election trust (TBD) |
| 9 | Government debt stress + rising bond yields + weak growth | #14 + 10-yr yield + real GDP / unemployment |
| 10 | Social distrust + economic distress + institutional paralysis | #1/#6 + #9/#10/#13 + #7/#8 |

Pattern 10 is the cascading-crisis pattern. It is highlighted when two or more of patterns 1–9 are also Triggered.

### Layer 3: LLM Forecasting & Scenario Engine

**Input (JSON):**
- the Layer 1 snapshot for all 15 indicators plus supporting series
- Layer 2 pattern statuses
- 10–30 recent verified excerpts (DOJ releases, Federal Register documents, GDELT items, survey releases), each with URL and date
- the prior forecast, for tracking how it resolved

**Output (JSON validated against a schema, then rendered):**
- **Short-term scenarios (1–3 months)** and **medium-term scenarios (3–12 months)**. Each has a title, a narrative, a qualitative likelihood band (low / moderate / high, not a made-up percentage), and the indicators it depends on.
- **Causal chains across systems**, for example: unemployment ↑ → delinquencies ↑ → bank charge-offs ↑ → credit tightening → business failures ↑. Each link cites the indicators involved.
- **Confidence bands**, based on data freshness, reliability labels and agreement between sources.
- **Confirming signals** and **falsifying signals**: specific, observable data releases or events with dates, for example "UNRATE above 4.6% in the next two releases".
- **Evidence list**: every claim is tied to an input item. A validator rejects outputs that cite numbers not present in the input.

**Guardrails:**
- No invented statistics.
- Label scores as vulnerability, not probability.
- Keep the three scores separate.
- Show reliability labels.
- Include a disclaimer that this is an analytical monitor, not a prediction of collapse.

**LLM backend options (pluggable via environment variables):**
- LLM_PROVIDER = openai | anthropic | xai | local | none
- plus the matching API key variable (OPENAI_API_KEY, ANTHROPIC_API_KEY, XAI_API_KEY) and LLM_MODEL
- A local option (for example an Ollama-compatible endpoint via LLM_BASE_URL) keeps data on the box.
- With none, the system still produces Layers 1 and 2 and a template-based report.
- Use structured JSON output or tool calling where the provider supports it.
- No LLM key has been configured or tested yet. Choosing a provider is a decision for Cherng.

---

## 4. Proposed build plan (for check-in with Cherng)

**Step 2: Data ingestion and storage (Layer 1 inputs)**
- Build adapters for the 6 live feeds: BLS, FDIC ×2, Treasury ×3, NY Fed, FBI CDE, FRED with fallback.
- Build download-and-parse jobs for the periodic sources: US Courts PDF, GSS, CPS volunteering, IC3, BDS.
- Add manual or parsed entry with citation for Pew, Gallup and Giving USA.
- Store everything in SQLite with source, retrieval time and hash.
- Deliverable: a refreshed dataset plus a table of current values for all 15 indicators, with sources and dates.
- Check in with Cherng to review the values.

**Step 3: Scoring and warning patterns (Layers 1 and 2)**
- Compute deltas, direction, acceleration, reliability and staleness.
- Compute the three scores and the reporting-vs-deterioration flags.
- Implement the 10 pattern rules and the event-rubric pipeline for #2, #4, #7 and #8, with GDELT raw files and DOJ.
- Verify the homelessness and election-trust proxies.
- Deliverable: a scored snapshot and pattern report.
- Check in with Cherng to tune weights and review the rubric scores.

**Step 4: LLM scenario engine and interface (Layer 3)**
- Add the provider-pluggable LLM layer, the output schema and validator, and scenario tracking (did confirming or falsifying signals occur?).
- Build a simple dashboard or report: 15-indicator table, three scores, pattern status, scenarios.
- Add optional scheduled refresh.
- Deliverable: an end-to-end prototype.
- QA pass, then check in with Cherng.

---

## 5. Open issues and decisions for Cherng
1. **LLM provider**: OpenAI, Anthropic, xAI, local, or none for now.
2. **Event-scored indicators** (#2, #4, #7, #8): accept the LLM-rubric approach with Low reliability labels and linked evidence?
3. **FRED access**: it works through one HTTP client but not curl on the box. Use primary sources (BLS, Treasury) as the default where possible?
4. **Paid or restricted sources not used**: ACLED (login), CourtListener (auth), Congress.gov (key), Giving USA data tables (paid). Register for any of them?
5. **Survey staleness**: GSS and CPS are biennial. Accept carrying values forward with a "stale" flag between waves?
