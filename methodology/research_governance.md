# Research governance and data provenance

## Immutable source archive

For every retrieval retain original bytes where licensing permits, URL, publisher, retrieval timestamp, content hash, MIME type, parser version and access/redistribution restrictions. Never overwrite prior source files when publishers revise them; store a new vintage.

## Observation-level lineage

Every derived observation points to exact source documents and hashes; source table/page/row/column or API fields; extraction code/version; transformation and unit conversion; reference period and publication date; reviewer/validation status; and upstream inputs for aggregates.

A composite observation built from multiple sources must not claim one source URL/hash as if it represented all inputs. Store component lineage and a manifest hash for the derived record.

## Data quality gates

Fail closed when required parser fields are missing; expected tables/rows are absent; units/schema differ; source hash is absent; duplicate/impossible values appear; coverage is below a declared threshold; or a new vintage is not comparable.

Parser failure is an error state, not a reason to insert a remembered or hand-coded value. Manual transcription is a separate labelled workflow with exact page/table citation, double-entry verification and reviewer identity.

## Versioning

Version source registry; indicator dictionary/constructs; extraction adapters; event rubric; scoring configuration; outcome registry; validation protocol; and published forecast snapshots separately. Every release identifies all applicable versions. Preserve old results; never silently rewrite a previously issued forecast.

## Research independence

Separate source facts, analyst interpretation and model output. Record disagreement and uncertainty. Avoid tuning thresholds to produce a preferred narrative or fit a few famous episodes. A reviewer must be able to reproduce every reported number from archived source material and versioned code.
