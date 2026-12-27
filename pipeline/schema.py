"""SQLite schema and indicator/series registry (15 priority + supporting, expandable to 125)."""

import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "data" / "forecast.db"

DDL = """
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS indicators (
    indicator_id TEXT PRIMARY KEY,
    watchlist_num INTEGER,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    tier INTEGER NOT NULL,                -- 1..6 from framework-source.txt
    is_priority_15 INTEGER NOT NULL,      -- 1 = in 15-indicator watchlist, 0 = supporting / expansion
    source_class TEXT NOT NULL,           -- live_quant | periodic_survey | event_rubric
    reliability TEXT NOT NULL,            -- High | Medium-High | Medium | Low-Medium | Low
    description TEXT
);

CREATE TABLE IF NOT EXISTS series (
    series_id TEXT PRIMARY KEY,
    indicator_id TEXT NOT NULL REFERENCES indicators(indicator_id),
    name TEXT NOT NULL,
    source_name TEXT NOT NULL,
    source_url TEXT NOT NULL,
    unit TEXT NOT NULL,
    cadence TEXT NOT NULL,                -- daily | weekly | monthly | quarterly | annual | biennial | event
    bad_direction TEXT NOT NULL,          -- up | down
    reliability TEXT NOT NULL,
    stale_after_days INTEGER NOT NULL,
    is_primary INTEGER NOT NULL DEFAULT 0,
    notes TEXT
);

CREATE TABLE IF NOT EXISTS observations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    series_id TEXT NOT NULL REFERENCES series(series_id),
    obs_date TEXT NOT NULL,               -- ISO YYYY-MM-DD
    value REAL NOT NULL,
    unit TEXT NOT NULL,
    coverage_pct REAL,                    -- e.g. FBI agency population coverage %
    geo_scope TEXT NOT NULL DEFAULT 'US', -- US or state/region code
    source_url TEXT NOT NULL,
    retrieved_at TEXT NOT NULL,
    source_hash TEXT NOT NULL,
    notes TEXT,
    UNIQUE(series_id, obs_date, geo_scope)
);

CREATE INDEX IF NOT EXISTS idx_obs_series_date ON observations(series_id, geo_scope, obs_date);

CREATE TABLE IF NOT EXISTS events (
    event_id TEXT PRIMARY KEY,
    source TEXT NOT NULL,                 -- gdelt | doj | federal_register
    published_date TEXT NOT NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    summary TEXT,
    indicator_tags TEXT NOT NULL,         -- JSON list of indicator_ids
    retrieved_at TEXT NOT NULL,
    source_hash TEXT NOT NULL,
    event_date TEXT,
    candidate_tags TEXT NOT NULL DEFAULT '[]',
    classification_status TEXT NOT NULL DEFAULT 'unreviewed'
);

CREATE INDEX IF NOT EXISTS idx_events_date ON events(published_date);

-- Information environment research layer. These are evidence and diffusion
-- records, not a direct measure of truth, public opinion, or social stability.
CREATE TABLE IF NOT EXISTS claim_sources (
    source_id TEXT PRIMARY KEY,
    platform TEXT NOT NULL,
    account_or_publisher TEXT NOT NULL,
    canonical_url TEXT,
    source_type TEXT NOT NULL,              -- newsroom | journalist | agency | expert | witness | account | aggregator
    identity_transparency REAL CHECK(identity_transparency IS NULL OR identity_transparency BETWEEN 0 AND 1), -- evidence-based and nullable
    correction_transparency REAL CHECK(correction_transparency IS NULL OR correction_transparency BETWEEN 0 AND 1),
    sourcing_transparency REAL CHECK(sourcing_transparency IS NULL OR sourcing_transparency BETWEEN 0 AND 1),
    expertise_fit REAL CHECK(expertise_fit IS NULL OR expertise_fit BETWEEN 0 AND 1), -- topic-specific
    track_record_score REAL CHECK(track_record_score IS NULL OR track_record_score BETWEEN 0 AND 1), -- audited sample only
    sample_size INTEGER,
    last_reviewed_at TEXT,
    profile_notes TEXT,
    profile_version TEXT NOT NULL DEFAULT 'v1'
);

CREATE TABLE IF NOT EXISTS claims (
    claim_id TEXT PRIMARY KEY,
    cluster_id TEXT NOT NULL,
    normalized_claim TEXT NOT NULL,
    claim_type TEXT NOT NULL,                -- factual | prediction | opinion | satire | unverifiable
    topic TEXT,
    first_seen_at TEXT NOT NULL,
    event_date TEXT,
    language TEXT,
    geography TEXT,
    status TEXT NOT NULL DEFAULT 'unassessed', -- unassessed | supported | mixed | unsupported | false | unverifiable | superseded
    status_rationale TEXT,
    assessment_version TEXT NOT NULL DEFAULT 'v1'
);
CREATE INDEX IF NOT EXISTS idx_claims_cluster ON claims(cluster_id);
CREATE INDEX IF NOT EXISTS idx_claims_first_seen ON claims(first_seen_at);

CREATE TABLE IF NOT EXISTS claim_evidence (
    evidence_id TEXT PRIMARY KEY,
    claim_id TEXT NOT NULL REFERENCES claims(claim_id),
    source_id TEXT REFERENCES claim_sources(source_id),
    url TEXT NOT NULL,
    publisher TEXT,
    evidence_type TEXT NOT NULL,             -- primary_document | direct_recording | firsthand | independent_reporting | official_statement | commentary | repost
    stance TEXT NOT NULL,                    -- supports | contradicts | context | repeats
    published_at TEXT,
    retrieved_at TEXT NOT NULL,
    content_hash TEXT,
    source_cluster TEXT,                     -- shared wire, press release, ownership or upstream source
    independence_notes TEXT,
    reviewer_status TEXT NOT NULL DEFAULT 'unreviewed'
);

CREATE TABLE IF NOT EXISTS claim_assessments (
    assessment_id TEXT PRIMARY KEY,
    claim_id TEXT NOT NULL REFERENCES claims(claim_id),
    assessed_at TEXT NOT NULL,
    rubric_version TEXT NOT NULL,
    evidence_strength INTEGER NOT NULL CHECK(evidence_strength BETWEEN 0 AND 100), -- ordinal; NOT probability
    source_quality INTEGER CHECK(source_quality IS NULL OR source_quality BETWEEN 0 AND 100), -- context-specific
    corroboration INTEGER CHECK(corroboration IS NULL OR corroboration BETWEEN 0 AND 100),
    context_integrity INTEGER CHECK(context_integrity IS NULL OR context_integrity BETWEEN 0 AND 100),
    counterevidence INTEGER CHECK(counterevidence IS NULL OR counterevidence BETWEEN 0 AND 100),
    uncertainty INTEGER CHECK(uncertainty IS NULL OR uncertainty BETWEEN 0 AND 100),
    reviewer_type TEXT NOT NULL,              -- human | automated_triage | adjudicated
    reviewer_id TEXT,
    rationale TEXT NOT NULL,
    calibration_cohort TEXT
);

CREATE TABLE IF NOT EXISTS narrative_metrics (
    metric_id TEXT PRIMARY KEY,
    cluster_id TEXT NOT NULL,
    platform TEXT NOT NULL,
    window_start TEXT NOT NULL,
    window_end TEXT NOT NULL,
    observed_posts INTEGER,
    unique_accounts INTEGER,
    engagement_count INTEGER,
    repost_count INTEGER,
    velocity_per_hour REAL,
    reach_estimate REAL,
    geographic_coverage TEXT,
    collection_method TEXT NOT NULL,
    api_or_sample_coverage REAL,
    deduplication_version TEXT,
    bot_or_coordination_signal REAL,
    notes TEXT
);
CREATE INDEX IF NOT EXISTS idx_narrative_cluster_window
    ON narrative_metrics(cluster_id, window_start);


CREATE TABLE IF NOT EXISTS ingestion_runs (
    run_id INTEGER PRIMARY KEY AUTOINCREMENT,
    adapter TEXT NOT NULL,
    started_at TEXT NOT NULL,
    finished_at TEXT NOT NULL,
    status TEXT NOT NULL,                 -- ok | partial | error
    rows_written INTEGER NOT NULL DEFAULT 0,
    source_hash TEXT,
    error TEXT
);

CREATE TABLE IF NOT EXISTS rubric_versions (
    rubric_id TEXT PRIMARY KEY,
    indicator_id TEXT NOT NULL REFERENCES indicators(indicator_id),
    version TEXT NOT NULL,
    prompt_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    notes TEXT
);

CREATE TABLE IF NOT EXISTS series_metrics (
    series_id TEXT PRIMARY KEY REFERENCES series(series_id),
    computed_at TEXT NOT NULL,
    current_value REAL,
    current_date TEXT,
    prev_value REAL,
    prev_date TEXT,
    change_1y_abs REAL,
    change_1y_pct REAL,
    value_5y_ago REAL,
    date_5y_ago TEXT,
    change_5y_pct REAL,
    hist_avg REAL,
    hist_percentile REAL,                 -- 0..100 oriented so worse = higher
    hist_count INTEGER,
    direction TEXT,                       -- improving | stable | deteriorating | insufficient_data
    accelerating INTEGER,                 -- 1 | 0 | NULL
    data_age_days INTEGER,
    is_stale INTEGER NOT NULL DEFAULT 0,
    coverage_pct REAL,
    sparkline_json TEXT                   -- JSON array of [obs_date, value]
);
"""

# 15 Priority Watchlist + Supporting Series for Section 8 Patterns
INDICATORS = [
    ("IND-01", 1, "Interpersonal and racial trust", "Social", 1, 1, "periodic_survey", "Medium-High", "GSS interpersonal trust (TRUST, FAIR, HELPFUL) + FBI hate crime proxy + GDELT/DOJ overlay"),
    ("IND-02", 2, "Political violence and intimidation", "Safety", 1, 1, "event_rubric", "Low", "GDELT 2.0 raw event stream + DOJ press releases (rubric-scored in Step 3)"),
    ("IND-03", 3, "Violent crime and public safety", "Safety", 3, 1, "live_quant", "Medium-High", "FBI Crime Data Explorer national violent crime rate with agency coverage filter (>=85%)"),
    ("IND-04", 4, "Misinformation and information integrity", "Information", 2, 1, "event_rubric", "Low", "GDELT/DOJ event stream anchored by GSS CONPRESS and Gallup TV news confidence"),
    ("IND-05", 5, "Charity fraud and institutional dishonesty", "Civic", 3, 1, "periodic_survey", "Low-Medium", "FBI IC3 annual charity complaints/losses + DOJ charity-fraud enforcement releases + IRS revocations context"),
    ("IND-06", 6, "Trust in government and courts", "Government", 2, 1, "periodic_survey", "Medium-High", "GSS CONFED/CONLEGIS/CONJUDGE + Pew Trust in Government + Gallup Confidence in Institutions"),
    ("IND-07", 7, "Federal-state cooperation", "Government", 1, 1, "event_rubric", "Low-Medium", "DOJ press releases + Federal Register presidential documents + GDELT event stream"),
    ("IND-08", 8, "Constitutional compliance", "Government", 1, 1, "event_rubric", "Low", "DOJ press releases + Federal Register + SCOTUS orders/opinions + GDELT event stream"),
    ("IND-09", 9, "Unemployment and real wage growth", "Economic", 1, 1, "live_quant", "High", "BLS U-3/U-6 unemployment, real & nominal hourly earnings, CPI-U, weekly claims, median weekly real earnings"),
    ("IND-10", 10, "Household debt delinquency", "Financial", 1, 1, "live_quant", "High", "NY Fed HHDC 90+ day delinquency (all, mortgage, auto, credit card, student) + Fed bank delinquency & DSR"),
    ("IND-11", 11, "Bank deposits and liquidity", "Financial", 1, 1, "live_quant", "High", "FDIC BankFind quarterly deposits, uninsured/core shares, failures + Fed weekly deposits, reserves, RRP"),
    ("IND-12", 12, "Bank capital adequacy", "Financial", 2, 1, "live_quant", "High", "FDIC BankFind aggregate Tier 1 leverage ratio (sum RBCT1J / sum ASSET) and equity/assets"),
    ("IND-13", 13, "Business failures and bankruptcies", "Economic", 2, 1, "periodic_survey", "High", "US Courts Table F-2 quarterly business bankruptcies + Census BDS exits + BFS applications + FRED business loan delinquency"),
    ("IND-14", 14, "Government debt sustainability", "Financial", 2, 1, "live_quant", "High", "Treasury Debt to the Penny, avg interest rates, MTS Table 9 interest/receipts, daily yield curve + FRED debt/GDP & deficit/GDP"),
    ("IND-15", 15, "Charitable giving and volunteerism", "Civic", 3, 1, "periodic_survey", "High", "Census CPS Civic Engagement & Volunteering microdata + Giving USA annual charitable giving"),
    # Supporting indicators for Section 8 warning patterns (expandable to 125)
    ("SUP-01", None, "Confidence in police", "Safety", 3, 0, "periodic_survey", "Medium-High", "Gallup Confidence in Institutions: Police (Pattern 1)"),
    ("SUP-02", None, "Market liquidity & credit spreads", "Financial", 4, 0, "live_quant", "High", "ICE BofA US High Yield Option-Adjusted Spread via FRED BAMLH0A0HYM2 (Pattern 4)"),
    ("SUP-03", None, "Homelessness", "Social", 3, 0, "periodic_survey", "Medium-High", "HUD Annual Homelessness Assessment Report (AHAR) Point-in-Time count (Pattern 6)"),
    ("SUP-04", None, "Trust in election administration", "Government", 2, 0, "periodic_survey", "Medium-High", "Gallup World Poll U.S. confidence in honesty of elections (Pattern 8)"),
    ("SUP-05", None, "Macroeconomic growth & inflation", "Economic", 4, 0, "live_quant", "High", "Real GDP growth (FRED A191RL1Q225SBEA) and CPI-U inflation (Patterns 7 & 9)"),
]

SERIES = [
    # IND-01 Interpersonal & racial trust
    ("gss_trust_pct", "IND-01", "GSS Interpersonal Trust ('Can be trusted')", "NORC GSS", "https://gss.norc.org/content/dam/gss/get-the-data/documents/stata/GSS_stata.zip", "%", "biennial", "down", "Medium-High", 1000, 1, "Weighted by WTSSNRPS; TRUST==1"),
    ("gss_fair_pct", "IND-01", "GSS People Try to Be Fair", "NORC GSS", "https://gss.norc.org/content/dam/gss/get-the-data/documents/stata/GSS_stata.zip", "%", "biennial", "down", "Medium-High", 1000, 0, "Weighted by WTSSNRPS; FAIR==2"),
    ("gss_helpful_pct", "IND-01", "GSS People Try to Be Helpful", "NORC GSS", "https://gss.norc.org/content/dam/gss/get-the-data/documents/stata/GSS_stata.zip", "%", "biennial", "down", "Medium-High", 1000, 0, "Weighted by WTSSNRPS; HELPFUL==1"),
    ("fbi_hate_crime_incidents", "IND-01", "FBI Reported Hate Crime Incidents (Total)", "DOJ / FBI UCR", "https://www.justice.gov/archives/hatecrimes/2024-hate-crimes-statistics", "incidents", "annual", "up", "Low-Medium", 450, 0, "Reporting-sensitive; includes population coverage_pct"),
    ("fbi_hate_crime_race_incidents", "IND-01", "FBI Reported Hate Crime Incidents (Race/Ethnicity)", "DOJ / FBI UCR", "https://www.justice.gov/archives/hatecrimes/2024-hate-crimes-statistics", "incidents", "annual", "up", "Low-Medium", 450, 0, "Single-bias Race/Ethnicity/Ancestry incidents"),
    ("fred_umcsent", "IND-01", "University of Michigan Consumer Sentiment (UMCSENT)", "FRED / UMich", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=UMCSENT", "index", "monthly", "down", "High", 75, 0, "Higher-frequency monthly public confidence proxy alongside biennial GSS"),
    ("gallup_american_people_trust_pct", "IND-01", "Gallup Trust in the American People (Q.16)", "Gallup Governance Poll", "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "%", "annual", "down", "Medium-High", 450, 0, "Great deal / fair amount; annual higher-frequency civic trust proxy alongside biennial GSS"),

    # IND-02 Political violence & intimidation
    ("event_pol_violence_count", "IND-02", "Political Violence & Intimidation Candidate Events (Raw Count)", "GDELT + DOJ", "http://data.gdeltproject.org/gdeltv2/lastupdate.txt", "events", "event", "up", "Low", 14, 1, "Raw candidate count pending Step 3 LLM rubric scoring"),

    # IND-03 Violent crime
    ("fbi_violent_crime_rate", "IND-03", "FBI National Violent Crime Rate (Monthly, Coverage >=85%)", "FBI CDE", "https://cde.ucr.cjis.gov/LATEST/summarized/national/violent-crime?from=01-2020&to=12-2026", "per 100k", "monthly", "up", "Medium-High", 160, 1, "Filtered to months with agency population coverage >= 85%"),
    ("fbi_violent_crime_rate_raw", "IND-03", "FBI National Violent Crime Rate (All Months incl. Lagged)", "FBI CDE", "https://cde.ucr.cjis.gov/LATEST/summarized/national/violent-crime?from=01-2020&to=12-2026", "per 100k", "monthly", "up", "Low-Medium", 90, 0, "Unfiltered monthly series with coverage_pct stored on every row"),

    # IND-04 Misinformation & information integrity
    ("gss_conpress_pct", "IND-04", "GSS Confidence in the Press ('Great Deal')", "NORC GSS", "https://gss.norc.org/content/dam/gss/get-the-data/documents/stata/GSS_stata.zip", "%", "biennial", "down", "Medium", 1000, 1, "Survey anchor for #4; weighted by WTSSNRPS"),
    ("gallup_tv_news_conf_pct", "IND-04", "Gallup Confidence in Television News", "Gallup", "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "%", "annual", "down", "Medium", 450, 0, "Great deal / quite a lot"),
    ("gallup_mass_media_trust_pct", "IND-04", "Gallup Trust in Mass Media (Full/Accurate/Fair)", "Gallup Governance Poll", "https://news.gallup.com/poll/714938/trust-news-media-edges-slightly-higher.aspx", "%", "annual", "down", "Medium-High", 450, 0, "Great deal / fair amount; annual 2010-2026 proxy alongside biennial GSS press confidence"),
    ("event_misinfo_count", "IND-04", "Misinformation / Disinformation Candidate Events", "GDELT + DOJ", "https://www.justice.gov/api/v1/press_releases.json", "events", "event", "up", "Low", 14, 0, "Candidate events pending Step 3 rubric scoring"),

    # IND-05 Charity fraud & institutional dishonesty
    ("ic3_charity_complaints", "IND-05", "FBI IC3 Annual Charity Fraud Complaints", "FBI IC3", "https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf", "complaints", "annual", "up", "Low-Medium", 450, 1, "Complaint-driven; cross-check against DOJ enforcement"),
    ("ic3_charity_losses_usd", "IND-05", "FBI IC3 Annual Charity Fraud Reported Losses", "FBI IC3", "https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf", "USD", "annual", "up", "Low-Medium", 450, 0, "Reported losses in USD"),
    ("doj_charity_releases_total", "IND-05", "DOJ Charity-Related Enforcement Releases (Recent Window)", "DOJ Press API", "https://www.justice.gov/api/v1/press_releases.json?parameters[title]=charity", "releases", "monthly", "up", "Medium", 45, 0, "Monthly count of DOJ press releases with 'charity' in title"),
    ("irs_exempt_revocations_annual", "IND-05", "IRS Auto-Revocations of Tax-Exempt Status (Annual)", "IRS Exempt Organizations", "https://apps.irs.gov/pub/epostcard/data-download-revocation.zip", "organizations", "annual", "up", "High", 450, 0, "Complete calendar-year counts (2015-2025) from IRS EO Auto-Revocation bulk file; partial current YTD excluded"),

    # IND-06 Trust in government & courts
    ("pew_trust_govt_pct", "IND-06", "Pew Public Trust in Federal Government", "Pew Research", "https://www.pewresearch.org/politics/2025/12/04/public-trust-in-government-1958-2025/", "%", "annual", "down", "Medium-High", 450, 1, "Trust government in Washington always / most of the time"),
    ("gss_conjudge_pct", "IND-06", "GSS Confidence in Supreme Court ('Great Deal')", "NORC GSS", "https://gss.norc.org/content/dam/gss/get-the-data/documents/stata/GSS_stata.zip", "%", "biennial", "down", "Medium-High", 1000, 0, "Weighted by WTSSNRPS"),
    ("gss_conlegis_pct", "IND-06", "GSS Confidence in Congress ('Great Deal')", "NORC GSS", "https://gss.norc.org/content/dam/gss/get-the-data/documents/stata/GSS_stata.zip", "%", "biennial", "down", "Medium-High", 1000, 0, "Weighted by WTSSNRPS"),
    ("gss_confed_pct", "IND-06", "GSS Confidence in Executive Branch ('Great Deal')", "NORC GSS", "https://gss.norc.org/content/dam/gss/get-the-data/documents/stata/GSS_stata.zip", "%", "biennial", "down", "Medium-High", 1000, 0, "Weighted by WTSSNRPS"),
    ("gallup_scotus_conf_pct", "IND-06", "Gallup Confidence in U.S. Supreme Court", "Gallup", "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "%", "annual", "down", "Medium-High", 450, 0, "Great deal / quite a lot"),
    ("fred_epu_index", "IND-06", "US Economic Policy Uncertainty Index (USEPUINDXM)", "FRED / Baker-Bloom-Davis", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=USEPUINDXM", "index", "monthly", "up", "High", 75, 0, "Higher-frequency monthly institutional/policy uncertainty proxy alongside Pew & biennial GSS"),
    ("gallup_fed_domestic_trust_pct", "IND-06", "Gallup Trust in Federal Govt — Domestic Problems (Q.10B)", "Gallup Governance Poll", "https://news.gallup.com/file/poll/715379/261013Trust.pdf", "%", "annual", "down", "Medium-High", 450, 0, "Great deal / fair amount; annual 2009-2026 proxy alongside Pew & biennial GSS"),

    # IND-07 Federal-state cooperation
    ("event_fed_state_count", "IND-07", "Federal-State Conflict Candidate Events", "DOJ + FedReg + GDELT", "https://www.federalregister.gov/api/v1/documents.json", "events", "event", "up", "Low-Medium", 14, 1, "Candidate events pending Step 3 rubric scoring"),

    # IND-08 Constitutional compliance
    ("event_const_compliance_count", "IND-08", "Constitutional Compliance Candidate Events", "DOJ + FedReg + GDELT", "https://www.federalregister.gov/api/v1/documents.json", "events", "event", "up", "Low", 14, 1, "Candidate events pending Step 3 rubric scoring"),

    # IND-09 Unemployment & real wages
    ("bls_unemployment_rate", "IND-09", "Unemployment Rate (U-3)", "BLS Public API v2", "https://api.bls.gov/publicAPI/v2/timeseries/data/LNS14000000", "%", "monthly", "up", "High", 60, 1, "BLS LNS14000000 (seasonally adjusted)"),
    ("bls_u6_underemployment", "IND-09", "Underemployment Rate (U-6)", "BLS Public API v2", "https://api.bls.gov/publicAPI/v2/timeseries/data/LNS13327709", "%", "monthly", "up", "High", 60, 0, "BLS LNS13327709"),
    ("bls_real_hourly_earnings", "IND-09", "Real Average Hourly Earnings (1982-84 $)", "BLS Public API v2", "https://api.bls.gov/publicAPI/v2/timeseries/data/CES0500000013", "1982-84 USD", "monthly", "down", "High", 60, 0, "BLS CES0500000013"),
    ("bls_nominal_hourly_earnings", "IND-09", "Nominal Average Hourly Earnings", "BLS Public API v2", "https://api.bls.gov/publicAPI/v2/timeseries/data/CES0500000003", "USD", "monthly", "down", "High", 60, 0, "BLS CES0500000003"),
    ("fred_initial_claims", "IND-09", "Weekly Initial Unemployment Claims (ICSA)", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=ICSA", "claims", "weekly", "up", "High", 21, 0, "FRED ICSA"),
    ("fred_median_weekly_real_earnings", "IND-09", "Median Usual Weekly Real Earnings", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=LES1252881600Q", "1982-84 USD", "quarterly", "down", "High", 200, 0, "FRED LES1252881600Q"),

    # IND-10 Household debt delinquency
    ("nyfed_delinq_all_90p", "IND-10", "NY Fed 90+ Day Delinquency Rate (All Debt)", "NY Fed HHDC", "https://www.newyorkfed.org/medialibrary/interactives/householdcredit/data/xls/hhd_c_report_2026q3.xlsx", "%", "quarterly", "up", "High", 200, 1, "Page 12 Data; all lenders"),
    ("nyfed_delinq_mortgage_90p", "IND-10", "NY Fed 90+ Day Delinquency Rate (Mortgage)", "NY Fed HHDC", "https://www.newyorkfed.org/medialibrary/interactives/householdcredit/data/xls/hhd_c_report_2026q3.xlsx", "%", "quarterly", "up", "High", 200, 0, "Page 12 Data; used in Pattern 7"),
    ("nyfed_delinq_auto_90p", "IND-10", "NY Fed 90+ Day Delinquency Rate (Auto)", "NY Fed HHDC", "https://www.newyorkfed.org/medialibrary/interactives/householdcredit/data/xls/hhd_c_report_2026q3.xlsx", "%", "quarterly", "up", "High", 200, 0, "Page 12 Data"),
    ("nyfed_delinq_cc_90p", "IND-10", "NY Fed 90+ Day Delinquency Rate (Credit Card)", "NY Fed HHDC", "https://www.newyorkfed.org/medialibrary/interactives/householdcredit/data/xls/hhd_c_report_2026q3.xlsx", "%", "quarterly", "up", "High", 200, 0, "Page 12 Data; distinct from Fed bank CC rate"),
    ("nyfed_delinq_student_90p", "IND-10", "NY Fed 90+ Day Delinquency Rate (Student Loan)", "NY Fed HHDC", "https://www.newyorkfed.org/medialibrary/interactives/householdcredit/data/xls/hhd_c_report_2026q3.xlsx", "%", "quarterly", "up", "High", 200, 0, "Page 12 Data"),
    ("fred_bank_cc_delinq", "IND-10", "Commercial Bank Credit Card Delinquency (DRCCLACBS)", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DRCCLACBS", "%", "quarterly", "up", "High", 200, 0, "Commercial banks only"),
    ("fred_household_dsr", "IND-10", "Household Debt Service Ratio (TDSP)", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=TDSP", "%", "quarterly", "up", "High", 200, 0, "FRED TDSP"),

    # IND-11 Bank deposits & liquidity
    ("fdic_total_deposits_tril", "IND-11", "FDIC Aggregate Total Deposits", "FDIC BankFind", "https://api.fdic.gov/banks/financials", "USD Trillions", "quarterly", "down", "High", 200, 1, "Sum of DEP across all FDIC-insured institutions"),
    ("fdic_uninsured_dep_share", "IND-11", "FDIC Uninsured Deposit Share", "FDIC BankFind", "https://api.fdic.gov/banks/financials", "%", "quarterly", "up", "High", 200, 0, "Sum DEPUNINS / sum DEP"),
    ("fdic_core_dep_share", "IND-11", "FDIC Core Deposit Share", "FDIC BankFind", "https://api.fdic.gov/banks/financials", "%", "quarterly", "down", "High", 200, 0, "Sum COREDEP / sum DEP"),
    ("fdic_failures_trailing_4q", "IND-11", "FDIC Bank Failures (Trailing 12 Months)", "FDIC BankFind", "https://api.fdic.gov/banks/failures", "banks", "quarterly", "up", "High", 90, 0, "Rolling 12-month count of failed institutions"),
    ("fred_weekly_bank_deposits", "IND-11", "Weekly Commercial Bank Deposits (DPSACBW027SBOG)", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DPSACBW027SBOG", "USD Billions", "weekly", "down", "High", 21, 0, "FRED DPSACBW027SBOG"),
    ("fred_fed_reserves", "IND-11", "Reserve Balances with Federal Reserve Banks (WRESBAL)", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=WRESBAL", "USD Millions", "weekly", "down", "High", 21, 0, "FRED WRESBAL"),

    # IND-12 Bank capital adequacy
    ("fdic_tier1_leverage_ratio", "IND-12", "FDIC Aggregate Tier 1 Leverage Ratio", "FDIC BankFind", "https://api.fdic.gov/banks/financials", "%", "quarterly", "down", "High", 200, 1, "Computed from summed dollars: sum(RBCT1J) / sum(ASSET)"),
    ("fdic_equity_to_assets", "IND-12", "FDIC Aggregate Equity-to-Assets Ratio", "FDIC BankFind", "https://api.fdic.gov/banks/financials", "%", "quarterly", "down", "High", 200, 0, "Sum(EQ) / sum(ASSET)"),

    # IND-13 Business failures & bankruptcies
    ("uscourts_business_bankruptcies_12m", "IND-13", "US Courts Business Bankruptcy Filings (12-Month Total)", "US Courts Table F-2", "https://www.uscourts.gov/sites/default/files/document/bf_f2_0930.2026.pdf", "filings", "quarterly", "up", "High", 200, 1, "All chapters business filings, 12-month ending quarter"),
    ("census_bds_estab_exit_rate", "IND-13", "Census BDS Establishment Exit Rate", "Census BDS", "https://www2.census.gov/programs-surveys/bds/tables/time-series/2023/bds2023.csv", "%", "annual", "up", "High", 730, 0, "Annual lagged series (latest 2023)"),
    ("fred_business_loan_delinq", "IND-13", "Business Loan Delinquency Rate (DRBLACBS)", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DRBLACBS", "%", "quarterly", "up", "High", 200, 0, "FRED DRBLACBS"),

    # IND-14 Government debt sustainability (stored as separate raw sub-series for Pattern 9!)
    ("treasury_debt_total_tril", "IND-14", "Total Public Debt Outstanding (Debt to the Penny)", "Treasury Fiscal Data", "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny", "USD Trillions", "daily", "up", "High", 14, 0, "Daily total public debt"),
    ("treasury_avg_interest_rate", "IND-14", "Average Interest Rate on Interest-Bearing Treasury Debt", "Treasury Fiscal Data", "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates", "%", "monthly", "up", "High", 60, 0, "Monthly average interest rate"),
    ("treasury_interest_pct_receipts", "IND-14", "Federal Net Interest as % of Total Receipts (FY)", "Treasury MTS Table 9", "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/mts/mts_table_9", "%", "annual", "up", "High", 400, 1, "FY net interest outlays / total receipts"),
    ("treasury_10y_yield", "IND-14", "10-Year Treasury Yield (Daily Curve)", "US Treasury", "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve", "%", "daily", "up", "High", 14, 0, "Primary Treasury XML (also used separately in Pattern 9)"),
    ("treasury_2y_yield", "IND-14", "2-Year Treasury Yield (Daily Curve)", "US Treasury", "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve", "%", "daily", "up", "High", 14, 0, "Primary Treasury XML"),
    ("fred_debt_pct_gdp", "IND-14", "Federal Debt as % of GDP (GFDEGDQ188S)", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=GFDEGDQ188S", "%", "quarterly", "up", "High", 200, 0, "FRED GFDEGDQ188S"),
    ("fred_deficit_pct_gdp", "IND-14", "Federal Surplus/Deficit as % of GDP (FYFSGDA188S)", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=FYFSGDA188S", "%", "annual", "down", "High", 450, 0, "Negative = deficit; lower is worse"),

    # IND-15 Charitable giving & volunteerism
    ("cps_formal_volunteering_pct", "IND-15", "CPS Formal Volunteering Rate (Ages 16+)", "Census CPS CEV", "https://www2.census.gov/programs-surveys/cps/datasets/2025/supp/sep25pub.csv", "%", "biennial", "down", "High", 1000, 1, "PES16==1 or PES16A==1, weighted by PWSSWGT"),
    ("giving_usa_total_bil", "IND-15", "Giving USA Total Charitable Giving", "Giving USA", "https://givingusa.org/looking-beyond-the-headlines-what-giving-usa-2026-means-for-nonprofit-leaders/", "USD Billions", "annual", "down", "Medium-High", 450, 0, "Annual headline estimate"),

    # Supporting series (SUP-01 .. SUP-05)
    ("gallup_police_conf_pct", "SUP-01", "Gallup Confidence in the Police", "Gallup", "https://news.gallup.com/poll/1597/confidence-institutions.aspx", "%", "annual", "down", "Medium-High", 450, 1, "Pattern 1 proxy"),
    ("fred_hy_oas_spread", "SUP-02", "ICE BofA US High Yield OAS Spread (BAMLH0A0HYM2)", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=BAMLH0A0HYM2", "%", "daily", "up", "High", 14, 1, "Pattern 4 liquidity stress proxy (~3-yr FRED history)"),
    ("hud_pit_homeless_total", "SUP-03", "HUD Point-in-Time (PIT) Total Homelessness Count", "HUD AHAR", "https://www.hud.gov/news/hud-no-26-090", "persons", "annual", "up", "Medium-High", 450, 1, "Pattern 6 proxy; single-night January count"),
    ("gallup_election_trust_pct", "SUP-04", "Gallup U.S. Confidence in Honesty of Elections", "Gallup World Poll", "https://news.gallup.com/poll/715205/trust-elections-breaks-global-pattern.aspx", "%", "annual", "down", "Medium-High", 450, 1, "Pattern 8 proxy; annual 2016-2026"),
    ("bls_cpi_u_yoy_pct", "SUP-05", "CPI-U Inflation Rate (YoY %)", "BLS Public API v2", "https://api.bls.gov/publicAPI/v2/timeseries/data/CUUR0000SA0", "%", "monthly", "up", "High", 60, 0, "Pattern 7 inflation proxy"),
    ("fred_real_gdp_growth", "SUP-05", "Real GDP Growth (Quarterly Annualized, A191RL1Q225SBEA)", "FRED", "https://fred.stlouisfed.org/graph/fredgraph.csv?id=A191RL1Q225SBEA", "%", "quarterly", "down", "High", 200, 1, "Pattern 9 weak growth proxy"),
]


def init_db(db_path: Path = DB_PATH) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.executescript(DDL)
    # Idempotent migrations for databases created before the evidence-review fields.
    event_columns = {row[1] for row in conn.execute("PRAGMA table_info(events)")}
    for column, declaration in (
        ("event_date", "TEXT"),
        ("candidate_tags", "TEXT NOT NULL DEFAULT '[]'"),
        ("classification_status", "TEXT NOT NULL DEFAULT 'unreviewed'"),
    ):
        if column not in event_columns:
            conn.execute(f"ALTER TABLE events ADD COLUMN {column} {declaration}")
    # Idempotent additive information-environment tables are created by DDL.
    # Keep the migration note explicit so older SQLite files are upgraded safely.
    conn.executemany(
        """
        INSERT INTO indicators
            (indicator_id, watchlist_num, name, category, tier, is_priority_15, source_class, reliability, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(indicator_id) DO UPDATE SET
            watchlist_num=excluded.watchlist_num,
            name=excluded.name,
            category=excluded.category,
            tier=excluded.tier,
            is_priority_15=excluded.is_priority_15,
            source_class=excluded.source_class,
            reliability=excluded.reliability,
            description=excluded.description
        """,
        INDICATORS,
    )
    conn.executemany(
        """
        INSERT INTO series
            (series_id, indicator_id, name, source_name, source_url, unit, cadence, bad_direction, reliability, stale_after_days, is_primary, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(series_id) DO UPDATE SET
            indicator_id=excluded.indicator_id,
            name=excluded.name,
            source_name=excluded.source_name,
            source_url=excluded.source_url,
            unit=excluded.unit,
            cadence=excluded.cadence,
            bad_direction=excluded.bad_direction,
            reliability=excluded.reliability,
            stale_after_days=excluded.stale_after_days,
            is_primary=excluded.is_primary,
            notes=excluded.notes
        """,
        SERIES,
    )
    conn.commit()
    return conn


def upsert_observations(conn: sqlite3.Connection, rows: list) -> int:
    """
    rows: list of tuples
      (series_id, obs_date, value, unit, coverage_pct, geo_scope, source_url, retrieved_at, source_hash, notes)
    """
    conn.executemany(
        """
        INSERT INTO observations
            (series_id, obs_date, value, unit, coverage_pct, geo_scope, source_url, retrieved_at, source_hash, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(series_id, obs_date, geo_scope) DO UPDATE SET
            value=excluded.value,
            unit=excluded.unit,
            coverage_pct=excluded.coverage_pct,
            source_url=excluded.source_url,
            retrieved_at=excluded.retrieved_at,
            source_hash=excluded.source_hash,
            notes=excluded.notes
        """,
        rows,
    )
    conn.commit()
    return len(rows)


def upsert_events(conn: sqlite3.Connection, rows: list) -> int:
    """
    Accept legacy 9-field rows and evidence-aware 12-field rows.
    Evidence-aware tuple:
      (event_id, source, published_date, event_date, title, url, summary,
       verified_indicator_tags_json, candidate_tags_json, classification_status,
       retrieved_at, source_hash)
    """
    normalized = []
    for row in rows:
        if len(row) == 9:
            event_id, source, published_date, title, url, summary, tags, retrieved_at, source_hash = row
            row = (
                event_id, source, published_date, None, title, url, summary,
                tags, "[]", "unreviewed", retrieved_at, source_hash,
            )
        if len(row) != 12:
            raise ValueError(f"event row must have 9 or 12 fields, got {len(row)}")
        normalized.append(row)
    conn.executemany(
        """
        INSERT INTO events
            (event_id, source, published_date, event_date, title, url, summary,
             indicator_tags, candidate_tags, classification_status, retrieved_at, source_hash)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(event_id) DO UPDATE SET
            published_date=excluded.published_date,
            event_date=excluded.event_date,
            title=excluded.title,
            url=excluded.url,
            summary=excluded.summary,
            indicator_tags=excluded.indicator_tags,
            candidate_tags=excluded.candidate_tags,
            classification_status=excluded.classification_status,
            retrieved_at=excluded.retrieved_at,
            source_hash=excluded.source_hash
        """,
        normalized,
    )
    conn.commit()
    return len(normalized)


def log_run(conn: sqlite3.Connection, adapter: str, started_at: str, finished_at: str, status: str, rows_written: int, source_hash: str = None, error: str = None) -> None:
    conn.execute(
        """
        INSERT INTO ingestion_runs (adapter, started_at, finished_at, status, rows_written, source_hash, error)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (adapter, started_at, finished_at, status, rows_written, source_hash, error),
    )
    conn.commit()
