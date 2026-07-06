# search

Canonical search infrastructure for the personal digital ecosystem.

Search answers:

- How do we find things?
- How do we index records?
- How do we rank results?
- How do we filter by type, tag, date, owner, and source?
- How do we keep search separate from memory?

## What search is

`search` is a small, local-first TypeScript package that provides:

- deterministic text normalization and tokenization
- an in-memory document index with lookup helpers
- structured query parsing
- filtering by type, tag, owner, source, and date range
- simple, explainable ranking
- match highlighting

Search finds things. It indexes, matches, filters, ranks, and returns hits.

## What search is not

Search is infrastructure, not an application or intelligence layer.

It is **not**:

- memory
- storage
- identity
- a database
- web crawling
- AI reasoning
- a recommendation engine
- analytics
- an app
- a workbench

Search does not remember, decide, or create meaning. See [docs/NON_GOALS.md](./docs/NON_GOALS.md).

## Local search model

Documents are indexed in memory. Queries are parsed into structured filters plus free text. Candidate documents are filtered first, then scored and ranked deterministically.

Core types:

- `SearchDocument` — a searchable record
- `SearchIndex` — in-memory index and lookup tables
- `SearchQuery` — text plus filters and limit
- `SearchHit` — document, score, matched fields, highlights
- `SearchResult` — hits, total, query, status

See [docs/SEARCH_MODEL.md](./docs/SEARCH_MODEL.md) for the full model.

## Example usage

```typescript
import {
  addSearchDocument,
  createSearchIndex,
  searchDocuments,
} from "@personal/search";

const index = createSearchIndex();

addSearchDocument(index, {
  id: "note-1",
  type: "note",
  title: "Project budget",
  body: "Annual budget review notes.",
  tags: ["finance", "work"],
  owner: "alice",
  source: "notes",
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-02T00:00:00.000Z",
  metadata: {},
});

const result = searchDocuments(index, "type:note tag:finance budget limit:10");

console.log(result.status); // "ok"
console.log(result.hits[0]?.document.title); // "Project budget"
console.log(result.hits[0]?.highlights.title); // "Project [[budget]]"
```

String queries support filter syntax such as `type:note`, `tag:work`, `owner:alice`, `source:notes`, `after:2024-01-01`, `before:2024-12-31`, and `limit:25`.

## Current limitations

- in-memory only; no persistence layer in this package
- no embeddings or semantic search
- no external search engine integration
- no distributed or cloud indexing
- basic substring/token matching, not advanced linguistic analysis
- recency scoring is optional and intentionally weak

## Relationship to other repositories

| Repository | Relationship |
| --- | --- |
| **identity** | Identifies searchable objects and stable IDs |
| **storage** | Persists records and may persist serialized indexes |
| **contracts** | Defines shared search query/result shapes across repos |
| **memory** | Will later consume search to retrieve records, not own indexing |
| **workbench** | Will later consume search for UI retrieval |
| **reasoning** | May later consume search as an input source |

`search` stays focused on finding and ranking. Other repos own identity, persistence, meaning, and presentation.

## Development

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
```

## Documentation

- [SEARCH_MODEL.md](./docs/SEARCH_MODEL.md)
- [QUERY_MODEL.md](./docs/QUERY_MODEL.md)
- [INDEX_MODEL.md](./docs/INDEX_MODEL.md)
- [RANKING.md](./docs/RANKING.md)
- [FILTERING.md](./docs/FILTERING.md)
- [NON_GOALS.md](./docs/NON_GOALS.md)
- [DECISIONS.md](./docs/DECISIONS.md)
- [FUTURE.md](./docs/FUTURE.md)

## License

MIT
