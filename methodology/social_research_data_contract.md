# Social research batch data contract (v1)

The dashboard optionally reads dashboard/data/social/latest.json. This is a reviewed research bundle, not a live feed.

## Top-level fields
- bundle_version: social-research-v1.
- generated_at, collection_window, collection_method, queries, coverage_note, language_coverage.
- claims[]: one row per atomic claim grouped by cluster_id. Include normalized_claim, claim_type, status, status_rationale, evidence_strength (ordinal only), five evidence_dimensions, human_review_required, examples[], evidence[], and diffusion fields.
- sources[]: source attributes are nullable. Never synthesize track-record scores without an adjudicated sample.
- narrative_metrics[]: platform-specific counts, time windows, sampling method and coverage.

## Ingestion rules
1. Validate URLs, timestamps, enum values and numeric ranges.
2. Preserve source text, publication and retrieval timestamps, original language and content hashes at ingestion.
3. Null is not zero. Missing coverage is not complete coverage.
4. Do not infer total platform activity from search-result counts or convenience samples.
5. A Grok-proposed status is a candidate assessment only; human reviewers approve high-impact claims.
6. Deduplicate copies and syndication, but retain dependency links.
7. Keep each collection batch immutable and versioned. Corrections create a new batch.
8. Keep this module excluded from the systemic-risk composite until preregistered validation and governance approval.
