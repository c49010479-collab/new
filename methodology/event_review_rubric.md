# Event review rubric

**Purpose:** convert discovery records into an auditable event dataset. This rubric does not authorize automatic classification or scoring.

## A. Unit of analysis

One row represents one distinct real-world incident or legally meaningful institutional action, not one article, press release, URL, filing, post or mention. Multiple documents about one incident link to one event cluster.

## B. Required fields

Stable event ID and duplicate-cluster ID; event date, publication date and retrieval date separately; date precision; location/jurisdiction or explicitly unknown; actors/targets/event type; neutral factual description; primary and independent corroborating evidence URLs; source organization, document hash and source type; candidate category separate from verified category; verification status; reviewer and timestamp; rubric version; severity dimensions and rationale.

## C. Verification status

| Status | Standard | Scored total? |
|---|---|---|
| unreviewed | Automatically collected/not examined | No |
| corroborated | Credible source plus independent corroboration, but facts incomplete | No; separate watch panel |
| confirmed | Core facts independently supported and category criteria met | Yes, after deduplication |
| contested | Material disagreement or credible contrary evidence | No |
| not_supported | Evidence does not substantiate candidate classification | No |

An agency press release establishes that an agency announced an action, not the truth of every allegation. A complaint/indictment is not a conviction. A final judgment is stronger evidence of adjudicated legal status, but scope and appeal status still matter.

## D. Category tests

- Political violence/intimidation: specific threat, violence, coercion or targeted intimidation with political/electoral nexus. Exclude ordinary policy disagreement and rhetoric without credible threat.
- Information manipulation: evidence of coordinated deceptive behavior or materially false claims distributed with intent/operational coordination. Exclude ordinary error, satire and advocacy.
- Fraud/nonprofit integrity: identify conduct, affected entity, legal status and source. Separate complaint, investigation, charge, settlement, judgment and administrative action.
- Federal-state relations: specific intergovernmental dispute/cooperation failure with identifiable action and consequence. Exclude routine interaction and mere mention of officials.
- Constitutional/rule-of-law compliance: identify legal obligation, authoritative interpretation/order, responsible institution, alleged noncompliance and implementation/remedy evidence. Exclude policy disagreement and publication of an executive document.

## E. Severity dimensions

Record separately: physical harm/threat level; affected population (only if documented); geographic/institutional scope; duration/recurrence; coercion/state power; legal status/reversibility; evidence confidence. Unknown means unknown, not inferred.

## F. Deduplication/counting

Deduplicate underlying incidents, not URLs. Link updates and proceedings to the original event. Count by event date where known. Publish fixed windows and stable inclusion rules. The latest 15-minute GDELT export is not a time-series denominator or prevalence estimate.

## G. Workflow

1. Automated collection creates an unreviewed record with source hash.
2. Keyword categories are stored as candidates only.
3. Reviewer checks primary evidence and independent corroboration.
4. Reviewer records status, category, event date, legal status and rationale.
5. Second reviewer adjudicates high-severity or IND-08 cases.
6. Deduplicate before computing counts.
7. Every score contribution links to event ID, evidence URLs, reviewer, rubric version and calculation.
