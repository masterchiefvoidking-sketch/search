# Decisions

## Generation 2 baseline decisions

### TypeScript only

The package uses simple TypeScript with no runtime beyond Node-compatible ESM modules.

### In-memory index first

Persistence is deferred to `storage`. This keeps the first version small and testable.

### Deterministic ranking

Scores and tie-breakers must be reproducible. No randomness, no hidden learning.

### Filter before rank

Structured filters reduce the candidate set before text scoring. This keeps behavior predictable and mirrors common search architecture.

### Title beats body

Short fields are stronger relevance signals for personal records where titles are often intentional labels.

### Exact phrase beats tokens

Phrase matches receive a higher boost than individual token overlaps within the same field.

### Weak recency by default

Recency is optional and disabled in the default config so older but highly relevant records are not buried.

### Duplicate ids are errors on add

Index integrity is enforced at write time. Updates must use `updateSearchDocument()`.

### Public entry via `search.ts`

`src/search.ts` re-exports the package surface so consumers have one import path while implementation remains modular.

### Vitest for tests

Fast unit tests cover normalization, indexing, filtering, ranking, and end-to-end search behavior.

### ESLint with typescript-eslint

Linting uses the flat ESLint config with type-aware rules where safe.
