import {
  DEFAULT_SEARCH_QUERY,
  type DateRange,
  type SearchQuery,
} from "./types.js";

const FILTER_KEYS = new Set([
  "type",
  "types",
  "tag",
  "tags",
  "owner",
  "source",
  "after",
  "before",
  "limit",
]);

function parseLimit(value: string): number | undefined {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return undefined;
  }
  return parsed;
}

function parseDateRange(
  current: DateRange | undefined,
  key: string,
  value: string,
): DateRange {
  const next: DateRange = { ...current };
  if (key === "after") {
    next.after = value;
  }
  if (key === "before") {
    next.before = value;
  }
  return next;
}

/**
 * Parse a query string or partial query into a normalized SearchQuery.
 *
 * Supported filter syntax:
 * - type:note
 * - tag:work
 * - owner:alice
 * - source:notes
 * - after:2024-01-01
 * - before:2024-12-31
 * - limit:25
 */
export function parseSearchQuery(
  input: string | Partial<SearchQuery>,
): SearchQuery {
  if (typeof input !== "string") {
    const query: SearchQuery = {
      text: input.text ?? DEFAULT_SEARCH_QUERY.text,
      types: input.types ? [...input.types] : [...DEFAULT_SEARCH_QUERY.types],
      tags: input.tags ? [...input.tags] : [...DEFAULT_SEARCH_QUERY.tags],
      limit: input.limit ?? DEFAULT_SEARCH_QUERY.limit,
    };

    if (input.owner !== undefined) {
      query.owner = input.owner;
    }
    if (input.source !== undefined) {
      query.source = input.source;
    }
    if (input.dateRange !== undefined) {
      query.dateRange = { ...input.dateRange };
    }

    return query;
  }

  const tokens = input.trim().split(/\s+/).filter((token) => token.length > 0);
  const textParts: string[] = [];
  const types: string[] = [];
  const tags: string[] = [];
  let owner: string | undefined;
  let source: string | undefined;
  let dateRange: DateRange | undefined;
  let limit = DEFAULT_SEARCH_QUERY.limit;

  for (const token of tokens) {
    const separator = token.indexOf(":");
    if (separator <= 0) {
      textParts.push(token);
      continue;
    }

    const key = token.slice(0, separator).toLowerCase();
    const value = token.slice(separator + 1);
    if (!FILTER_KEYS.has(key) || value.length === 0) {
      textParts.push(token);
      continue;
    }

    switch (key) {
      case "type":
      case "types":
        types.push(value);
        break;
      case "tag":
      case "tags":
        tags.push(value);
        break;
      case "owner":
        owner = value;
        break;
      case "source":
        source = value;
        break;
      case "after":
      case "before":
        dateRange = parseDateRange(dateRange, key, value);
        break;
      case "limit": {
        const parsedLimit = parseLimit(value);
        if (parsedLimit !== undefined) {
          limit = parsedLimit;
        }
        break;
      }
      default:
        textParts.push(token);
    }
  }

  const query: SearchQuery = {
    text: textParts.join(" "),
    types,
    tags,
    limit,
  };

  if (owner !== undefined) {
    query.owner = owner;
  }
  if (source !== undefined) {
    query.source = source;
  }
  if (dateRange !== undefined) {
    query.dateRange = dateRange;
  }

  return query;
}

export function isValidSearchQuery(query: SearchQuery): boolean {
  return Number.isFinite(query.limit) && query.limit >= 0;
}
