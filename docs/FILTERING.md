# Filtering

## Purpose

Filtering narrows candidate documents before ranking.

## Supported filters

| Filter | Behavior |
| --- | --- |
| `types` | Document `type` must be in the list |
| `tags` | Document must contain all listed tags |
| `owner` | Exact owner match |
| `source` | Exact source match |
| `dateRange.after` | `updatedAt` or `createdAt` must be on/after the date |
| `dateRange.before` | `updatedAt` or `createdAt` must be on/before the date |

## Combination semantics

- Multiple filter dimensions intersect (AND).
- Multiple `types` union within the type dimension (OR across types).
- Multiple `tags` require all tags (AND across tags).

## Date handling

Date comparisons use `updatedAt`, falling back to `createdAt`. Values are parsed with `Date.parse()`. Unparseable document timestamps fail the date filter.

## Empty filter set

When no filters are provided, all indexed documents are candidates for ranking.

## Relationship to query parsing

`searchDocuments()` maps `SearchQuery` fields into `SearchFilter` before ranking. Free-text query content does not act as a filter; it affects score only.

## Non-goals

- fuzzy owner matching
- hierarchical tag trees
- geo filters
- permission models

Authorization and visibility belong in identity and consuming applications, not in this baseline search package.
