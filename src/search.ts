import { filterSearchDocuments } from "./filter.js";
import { isValidSearchQuery, parseSearchQuery } from "./query.js";
import { rankSearchDocuments } from "./rank.js";
import { normalizeSearchText } from "./normalize.js";
import { tokenizeSearchText } from "./tokenize.js";
import {
  DEFAULT_RANKING_CONFIG,
  type SearchHit,
  type SearchIndex,
  type SearchQuery,
  type SearchRankingConfig,
  type SearchResult,
  type SearchFilter,
} from "./types.js";

export { parseSearchQuery } from "./query.js";
export { createSearchIndex, addSearchDocument, removeSearchDocument, updateSearchDocument } from "./index.js";
export { normalizeSearchText } from "./normalize.js";
export { tokenizeSearchText } from "./tokenize.js";
export { filterSearchDocuments } from "./filter.js";
export { rankSearchDocuments } from "./rank.js";
export type * from "./types.js";

const DEFAULT_HIGHLIGHT_START = "[[";
const DEFAULT_HIGHLIGHT_END = "]]";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildHighlightPattern(queryText: string): RegExp | null {
  const normalized = normalizeSearchText(queryText);
  const tokens = tokenizeSearchText(queryText);
  const parts = new Set<string>();

  if (normalized.length > 0) {
    parts.add(escapeRegExp(normalized));
  }
  for (const token of tokens) {
    parts.add(escapeRegExp(token));
  }

  if (parts.size === 0) {
    return null;
  }

  const pattern = Array.from(parts)
    .sort((left, right) => right.length - left.length)
    .join("|");

  return new RegExp(`(${pattern})`, "giu");
}

/**
 * Wrap matched query terms in a field value.
 */
export function highlightMatches(
  text: string,
  queryText: string,
  markers: { start?: string; end?: string } = {},
): string {
  const pattern = buildHighlightPattern(queryText);
  if (!pattern) {
    return text;
  }

  const start = markers.start ?? DEFAULT_HIGHLIGHT_START;
  const end = markers.end ?? DEFAULT_HIGHLIGHT_END;

  return text.replace(pattern, `${start}$1${end}`);
}

function attachHighlights(hit: SearchHit, query: SearchQuery): SearchHit {
  const highlights: Record<string, string> = {};

  if (hit.matchedFields.includes("title")) {
    highlights.title = highlightMatches(hit.document.title, query.text);
  }
  if (hit.matchedFields.includes("body")) {
    highlights.body = highlightMatches(hit.document.body, query.text);
  }
  if (hit.matchedFields.includes("tags")) {
    highlights.tags = hit.document.tags.join(", ");
  }

  return {
    ...hit,
    highlights,
  };
}

/**
 * Search documents in an index using query text, filters, ranking, and limits.
 */
export function searchDocuments(
  index: SearchIndex,
  input: string | SearchQuery,
  rankingConfig: SearchRankingConfig = DEFAULT_RANKING_CONFIG,
): SearchResult {
  const query = typeof input === "string" ? parseSearchQuery(input) : input;

  if (!isValidSearchQuery(query)) {
    return {
      hits: [],
      total: 0,
      query,
      status: "invalid_query",
    };
  }

  const filter: SearchFilter = {};

  if (query.types.length > 0) {
    filter.types = query.types;
  }
  if (query.tags.length > 0) {
    filter.tags = query.tags;
  }
  if (query.owner !== undefined) {
    filter.owner = query.owner;
  }
  if (query.source !== undefined) {
    filter.source = query.source;
  }
  if (query.dateRange !== undefined) {
    const dateRange: NonNullable<SearchFilter["dateRange"]> = {};
    if (query.dateRange.after !== undefined) {
      dateRange.after = query.dateRange.after;
    }
    if (query.dateRange.before !== undefined) {
      dateRange.before = query.dateRange.before;
    }
    filter.dateRange = dateRange;
  }

  const filtered = filterSearchDocuments(index, filter);

  const ranked = rankSearchDocuments(filtered, query, rankingConfig).map((hit) =>
    attachHighlights(hit, query),
  );

  const limited = query.limit > 0 ? ranked.slice(0, query.limit) : ranked;

  return {
    hits: limited,
    total: ranked.length,
    query,
    status: ranked.length === 0 ? "empty" : "ok",
  };
}
