# Index Model

## Purpose

The index makes documents retrievable and filterable in memory.

## Structure

`SearchIndex` contains:

- `documents: Map<string, SearchDocument>`
- `byType: Map<string, Set<string>>`
- `byOwner: Map<string, Set<string>>`
- `bySource: Map<string, Set<string>>`
- `byTag: Map<string, Set<string>>`

Each lookup table maps a field value to document IDs.

## Operations

| Function | Behavior |
| --- | --- |
| `createSearchIndex()` | Returns an empty index |
| `addSearchDocument()` | Inserts a new document; throws on duplicate id |
| `removeSearchDocument()` | Removes by id; returns `false` if missing |
| `updateSearchDocument()` | Replaces an existing document and rebuilds lookups |

## Update semantics

Updates are full-document replacements. Partial patch updates are intentionally not supported in v0.1.0.

## Persistence

This package keeps indexes in memory only. The `storage` repository may later serialize/deserialize indexes, but that responsibility stays outside `search`.

## Scale assumptions

The index is designed for personal-scale local datasets: thousands to low millions of documents in memory, with simple lookup tables and linear ranking over filtered candidates.

## Non-goals

- distributed sharding
- write-ahead logs
- automatic compaction
- database query planning
