# Information environment, headline and claim research module

**Module:** INFO-01 (research extension; not yet scored in the 15-indicator index)  
**Purpose:** measure the public information environment, the diffusion of narratives and the evidentiary status of factual claims without confusing popularity, political viewpoint or publisher identity with truth.

## 1. Four separate questions

1. **What claim is being made?** Extract a concise, neutral, atomic proposition from a headline/post, preserving the original text and URL.
2. **How is it spreading?** Measure observed posting, unique accounts, repost velocity, platform coverage and available reach.
3. **What evidence supports it?** Assess primary records, direct evidence, independent reporting, provenance, context and counterevidence.
4. **How reliable is this source for this subject and claim type?** Maintain a multidimensional, time-stamped source profile; never turn publisher reputation into a truth verdict.

These are separate data products. A viral false claim can have high diffusion and low evidentiary support. A true but obscure claim can have low diffusion and strong support. Neither should be collapsed into one number.

## 2. Unit of analysis and data model

The unit is a **claim cluster**, not a headline, URL, post or account. Preserve:
- original headline/post text, language, URL, publisher/account and publication timestamp;
- canonical claim text and claim type (factual, prediction, opinion, satire, unverifiable);
- cluster ID and links to near-duplicate headlines, paraphrases and translations;
- first-seen time, event date (separate), geography and topic;
- evidence documents and source-dependence relationships;
- each assessment as a versioned, time-stamped record;
- each platform metric with collection window, sampling/API method and coverage.

Never overwrite a claim's previous assessment. Claims can change as evidence emerges; append a new assessment and record why.

## 3. Headline and narrative pipeline

1. Collect public, permitted material from publisher RSS/feeds, licensed news APIs, public platform APIs and transparent research datasets.
2. Store raw text, URL, publisher/account, platform, publication time, retrieval time, language, content hash and collection method.
3. Deduplicate exact copies and syndication; preserve source relationships rather than treating wire-service republication as independent reporting.
4. Extract candidate claims. Keep direct quotes, attribution, modality, negation, dates and uncertainty. Separate headline framing from article body.
5. Cluster semantically equivalent claims, while preserving disagreement and materially different qualifiers. Human review is required for consequential clusters.
6. Measure diffusion within a platform and across platforms. Keep API coverage and sample design beside every count.
7. Attach evidence and counterevidence; assess source independence.
8. Publish claim status, evidence-strength rubric, diffusion metrics and uncertainty separately.

Automated claim extraction and clustering are triage aids. They do not decide truth, intent, coordination or political affiliation.

## 4. Source profile: context-specific, not a universal trust score

Profile dimensions (each 0–1 or unscored until evidence exists):
- identity and ownership transparency;
- correction and retraction transparency;
- sourcing transparency and linkability to original material;
- relevant subject expertise (topic-specific);
- historical accuracy on a sufficiently large, independently adjudicated sample;
- primary reporting versus aggregation/reposting;
- documented conflicts, undisclosed sponsorship or impersonation, where substantiated.

Do not use popularity, follower count, partisan identity, ideology, country, anonymity alone or agreement with official statements as a reliability score. Anonymous witnesses can supply authentic evidence; official sources can be incomplete or self-interested. Treat each source's direct evidence and incentives in context.

Historical track record requires a frozen, representative sample of claims, adjudicated outcomes, transparent inclusion rules, sample size and uncertainty. Do not label a source "reliable" based on a few cherry-picked correct or incorrect posts. Recalculate only on a scheduled, versioned basis; retain old profiles.

## 5. Claim evidence-strength rubric (ordinal 0–100, not probability)

This is a structured ordinal evidence-strength score. It must never be described as "80% likely true" unless a separate probabilistic model has been calibrated and validated.

| Dimension | Weight | High-scoring evidence |
|---|---:|---|
| Direct/primary evidence | 30 | Authentic primary records, original datasets, direct full-context media or reproducible observations |
| Independent corroboration | 25 | Multiple genuinely independent sources with distinct evidence paths |
| Provenance and source quality | 15 | Verifiable origin, transparent methods, relevant expertise and correction practices |
| Context and integrity | 15 | Full context, date/location/authenticity checked, material qualifiers preserved |
| Counterevidence resolution | 15 | Credible contrary evidence actively sought and addressed; unresolved contradictions reduce score |

Score each dimension 0–4 with written anchors, then calculate weighted score. Missing evidence is unknown, not negative proof. A single official statement or a hundred copies of one wire report do not count as independent corroboration. If provenance is unresolved, cap the overall score at 49. If material counterevidence remains unresolved, cap at 69 and mark status mixed. Fabricated or materially manipulated evidence may justify status false/unsupported only after review.

Suggested status vocabulary:
- supported: strong evidence supports the specific, bounded claim;
- mixed: some elements supported, material qualifiers or contradictions unresolved;
- unsupported: evidence is insufficient after reasonable checking;
- false: reliable evidence contradicts the claim;
- unverifiable: evidence cannot currently settle it;
- superseded: claim is outdated or corrected;
- unassessed: no review completed.

The status is not inferred mechanically from the number. High-impact claims and claims alleging criminality, election fraud, violence or institutional illegality require human review and a cited rationale.

## 6. Diffusion and virality

For each platform and fixed window (e.g., 1h, 6h, 24h, 7d), where accessible, measure:
- unique observed posts and unique accounts;
- reposts/shares and engagement, with the platform's exact definitions;
- repost velocity and acceleration;
- number of platforms and language/geographic spread;
- concentration: share of activity from top accounts and account diversity;
- cascade depth/structure when available;
- observed reach/impressions only when platform-provided and methodologically documented.

Report counts as **observed in the collected sample**, not total platform activity. Do not compare raw engagement across platforms as if definitions and denominators were equivalent. Normalize against platform-, topic- and time-specific baselines only after sufficient history. A viral score can be an ordinal diffusion percentile, not a measure of importance, truth or social harm.

## 7. Coordination and authenticity

Coordination flags are leads for review, not proof of bots or foreign influence. Candidate signals include unusually synchronized posting, repeated identical text, shared URL bursts, high repost concentration, account creation patterns where lawfully available, and network structures. Control for legitimate breaking-news behavior, scheduled campaigns, journalists, emergency alerts and organic communities.

Never infer bot status, foreign direction, identity or intent from posting frequency, political position, language or network centrality alone. Publish false-positive rates and validation sample. Keep account-level identifiers to the minimum permitted; use aggregation and retention limits.

## 8. Sampling, bias and platform coverage

- Prefer official APIs, licensed data, public RSS and documented research archives; comply with platform terms, privacy law and access controls.
- Record API limits, deleted/private content exclusions, sampling method, language coverage, time-zone normalization, query terms and collection gaps.
- Never interpret absence from a feed as absence of discussion.
- Keep source coverage and platform coverage distinct from confidence in the claim.
- News search results and GDELT are discovery samples, not a census of all reporting or public opinion.
- Maintain an inclusion audit for smaller outlets, non-English sources and underrepresented communities.
- Do not use private messages, closed groups or personal data obtained without authorization.

## 9. Reporting and dashboard

Every claim-cluster view should show:
- neutral canonical claim plus examples of differing headline frames;
- original sources and publication times;
- diffusion timeline by platform with coverage warning;
- source profile dimensions, not a single publisher star rating;
- evidence-strength dimensions, current status and reviewer rationale;
- independent versus derivative evidence map;
- strongest supporting and contradicting evidence;
- what would change the assessment;
- known unknowns and next review date.

The module should not rank political groups, infer public belief from posts, or label a narrative harmful merely because it is unpopular or viral.

## 10. Validation plan

Build an adjudicated benchmark of claims sampled across topics, platforms, languages, publishers, popularity levels and outcomes. Use at least two independent reviewers and a third adjudicator for disagreement. Freeze the evidence cutoff date and assess only evidence available at that date.

Evaluate claim-status agreement (Krippendorff's alpha or an appropriate agreement statistic), reviewer disagreement, score/status consistency, calibration if a probability model is later added, false-positive rates for manipulation flags, cluster precision/recall, duplicate detection and diffusion sampling error. Split evaluation chronologically and by publisher/platform to test generalization. Publish unresolved cases and confidence intervals.

Before operational scoring, preregister sampling, labels, rubric, thresholds and release criteria. Run the module in shadow mode; do not feed it into the systemic-risk composite until its measurement validity and incremental value are demonstrated.

## 11. Database implementation

The additive SQLite tables in `pipeline/schema.py` store source profiles, claims, claim evidence, versioned assessments and platform-window diffusion metrics. They are empty research structures; no claims or source reliability values have been populated or validated yet.

## Reference datasets and standards to evaluate

- GDELT: broad event/news discovery; machine-coded and media-coverage biased.
- Media Cloud: news ecosystem and story diffusion research; coverage depends on collection.
- Official publisher RSS and licensed news APIs: article-level source capture.
- Bluesky public APIs, Reddit API and YouTube Data API: public content subject to access, policy and coverage limits.
- X and Meta: access, API terms and public data availability may constrain reproducible collection; do not assume complete access.
- First Draft / Verification Handbook materials and IFCN principles: useful background for verification practice, not automatic labels.
- NIST AI Risk Management Framework: governance, documentation and measurement of automated classification risk.

No source platform is assumed to offer a complete or unbiased public stream. Check current access terms and API capabilities before building each adapter.
