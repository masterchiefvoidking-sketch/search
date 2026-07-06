# Search Model

## Purpose

The search model defines how records become searchable and how results are returned without owning persistence or meaning.

## Core entities

### SearchDocument

A searchable record with:

- `id` — stable identifier, usually from identity
- `type` — record category (note, task, file, etc.)
- `title` — short searchable label
- `body` — main searchable content
- `tags` — categorical labels
- `owner` — owning principal
- `source` — originating system or repository
- `createdAt` / `updatedAt` — ISO timestamps
- `metadata` — opaque extension bag, not ranked by default

### SearchIndex

An in-memory structure containing:

- `documents` — id → document map
- `byType`, `byOwner`, `bySource`, `byTag` — lookup tables for filtering

### SearchQuery

A structured request with:

- `text` — free-text query
- `types`, `tags` — filter lists
- `owner`, `source` — scalar filters
- `dateRange` — optional `after` / `before`
- `limit` — maximum hits to return

### SearchHit

A ranked match containing:

- `document`
- `score`
- `matchedFields`
- `highlights`

### SearchResult

The response envelope:

- `hits`
- `total`
- `query`
- `status` — `ok`, `empty`, or `invalid_query`

## Search flow

1. Parse query text and filters.
2. Filter candidate documents from the index.
3. Score and rank remaining documents.
4. Attach highlights.
5. Apply `limit` and return `SearchResult`.

## Separation from memory

Search returns hits. It does not:

- store long-term recall
- infer importance beyond ranking rules
- mutate source records
- attach narrative meaning

Memory and reasoning may consume `SearchResult`, but search does not become memory.
