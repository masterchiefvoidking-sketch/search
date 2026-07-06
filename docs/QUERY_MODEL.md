# Query Model

## Purpose

Queries express what to find using free text plus structured filters.

## Input forms

`parseSearchQuery()` accepts:

1. a plain string
2. a partial `SearchQuery` object

## String syntax

Free text remains in the query string. Filters use `key:value` tokens:

| Token | Example | Maps to |
| --- | --- | --- |
| `type:` / `types:` | `type:note` | `types[]` |
| `tag:` / `tags:` | `tag:finance` | `tags[]` |
| `owner:` | `owner:alice` | `owner` |
| `source:` | `source:notes` | `source` |
| `after:` | `after:2024-01-01` | `dateRange.after` |
| `before:` | `before:2024-12-31` | `dateRange.before` |
| `limit:` | `limit:25` | `limit` |

Example:

```text
budget type:note tag:finance owner:alice limit:10
```

becomes:

```json
{
  "text": "budget",
  "types": ["note"],
  "tags": ["finance"],
  "owner": "alice",
  "limit": 10
}
```

## Validation

A query is invalid when `limit` is negative or non-finite. Invalid queries return `status: "invalid_query"` with no hits.

## Defaults

- `text`: `""`
- `types`: `[]`
- `tags`: `[]`
- `limit`: `50`

## Design notes

- Filter parsing is deterministic and whitespace-based.
- Unknown `key:value` patterns remain in free text.
- Structured object input is preferred for programmatic callers.
