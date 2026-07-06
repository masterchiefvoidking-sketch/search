# Non-Goals

Search is infrastructure for finding records. The following are explicitly out of scope.

## Search does not crawl the web

No HTTP fetching, sitemap parsing, or remote content ingestion belongs here.

## Search does not create memory

Search returns hits. It does not store episodic recall, summaries, or learned associations.

## Search does not perform AI reasoning

No embeddings, LLM calls, semantic inference, or importance judgment are included in v0.1.0.

## Search does not replace storage

Indexes are in-memory helpers. Durable persistence belongs in `storage`.

## Search does not decide importance

Ranking uses transparent weights. Search does not decide what matters to a person or system over time.

## Search does not make recommendations

Similar-item suggestion, "you might also like", and proactive surfacing are not part of this package.

## Also out of scope

- identity resolution
- UI/workbench presentation
- analytics and telemetry pipelines
- cloud-hosted search services
- distributed consensus indexes
- database engines

If a feature requires remembering, persisting, identifying, or deciding, it belongs in another repository.
