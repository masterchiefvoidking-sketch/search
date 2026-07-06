# Ranking

## Purpose

Ranking orders matching documents using simple, explainable, deterministic rules.

## Default weights

| Signal | Score |
| --- | --- |
| Exact phrase in title | 50 |
| Token match in title | 10 per token |
| Exact phrase in body | 15 |
| Token match in body | 3 per token |
| Tag match | 8 per tag |

These values live in `DEFAULT_RANKING_CONFIG`.

## Rules

1. Title matches score higher than body matches.
2. Exact phrase matches score higher than token matches.
3. Tag matches add score when query tags are present.
4. Recency is optional and disabled by default.
5. Equal scores tie-break by ascending document `id`.

## Recency

When `enableRecency` is `true`, a small boost is applied from `updatedAt` or `createdAt`. Recency is intentionally weak so text relevance remains primary.

## Determinism

Given the same index, query, and ranking config, `rankSearchDocuments()` always returns the same order.

## Transparency

Each `SearchHit` includes:

- `score` — final numeric score
- `matchedFields` — which fields contributed (`title`, `body`, `tags`)

This makes ranking inspectable without hidden model weights.

## Future extensions

Possible later additions, outside v0.1.0:

- field-specific boosts from metadata
- type-based weights
- configurable phrase vs token precedence per field

None of these are required for the baseline local search package.
