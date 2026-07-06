# Future

## Near-term extensions

### Persistence adapters

`storage` may serialize/deserialize `SearchIndex` snapshots. Search should expose stable document/index shapes for that integration.

### Contracts alignment

Shared `SearchQuery` and `SearchResult` types may move into or mirror `contracts` for cross-repo compatibility.

### Richer query syntax

Possible additions:

- quoted phrases
- negation (`-tag:archived`)
- field-specific search (`title:budget`)

### Incremental indexing helpers

Token posting lists and inverted indexes for faster candidate selection on larger local datasets.

## Medium-term extensions

### Embeddings hook points

Optional semantic scoring should remain pluggable without making embeddings mandatory.

### External engine adapters

Adapters for Tantivy, Meilisearch, or similar could sit behind the same `searchDocuments()` interface.

### Highlight improvements

Snippet extraction around matches, not just inline markers.

## Consuming repositories

| Repository | Expected use |
| --- | --- |
| **memory** | Retrieve candidate records for recall workflows |
| **workbench** | Power local search UI and command palettes |
| **reasoning** | Fetch supporting records for analysis |

## Next recommended repository

After `search`, **`contracts`** is the recommended next repository so shared query/result/document shapes are canonical across identity, storage, memory, workbench, and search.
