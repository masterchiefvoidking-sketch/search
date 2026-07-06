import { normalizeSearchText } from "./normalize.js";
import { tokenizeSearchText } from "./tokenize.js";
import {
  DEFAULT_RANKING_CONFIG,
  type SearchDocument,
  type SearchHit,
  type SearchQuery,
  type SearchRankingConfig,
} from "./types.js";

function containsExactPhrase(fieldText: string, phrase: string): boolean {
  if (phrase.length === 0) {
    return false;
  }
  return normalizeSearchText(fieldText).includes(normalizeSearchText(phrase));
}

function countTokenMatches(fieldText: string, tokens: string[]): number {
  const fieldTokens = new Set(tokenizeSearchText(fieldText));
  let count = 0;
  for (const token of tokens) {
    if (fieldTokens.has(token)) {
      count += 1;
    }
  }
  return count;
}

function countTagMatches(document: SearchDocument, queryTags: string[]): number {
  if (queryTags.length === 0) {
    return 0;
  }
  const documentTags = new Set(
    document.tags.map((tag) => normalizeSearchText(tag)),
  );
  let count = 0;
  for (const tag of queryTags) {
    if (documentTags.has(normalizeSearchText(tag))) {
      count += 1;
    }
  }
  return count;
}

function recencyScore(document: SearchDocument): number {
  const timestamp = Date.parse(document.updatedAt || document.createdAt);
  if (Number.isNaN(timestamp)) {
    return 0;
  }
  return timestamp / 1_000_000_000_000;
}

function scoreDocument(
  document: SearchDocument,
  query: SearchQuery,
  config: SearchRankingConfig,
): { score: number; matchedFields: string[] } {
  const queryText = normalizeSearchText(query.text);
  const queryTokens = tokenizeSearchText(query.text);
  const queryTags = query.tags;
  const matchedFields: string[] = [];
  let score = 0;

  if (queryText.length > 0) {
    if (containsExactPhrase(document.title, queryText)) {
      score += config.titlePhraseScore;
      matchedFields.push("title");
    } else {
      const titleMatches = countTokenMatches(document.title, queryTokens);
      if (titleMatches > 0) {
        score += titleMatches * config.titleTokenScore;
        matchedFields.push("title");
      }
    }

    if (containsExactPhrase(document.body, queryText)) {
      score += config.bodyPhraseScore;
      if (!matchedFields.includes("body")) {
        matchedFields.push("body");
      }
    } else {
      const bodyMatches = countTokenMatches(document.body, queryTokens);
      if (bodyMatches > 0) {
        score += bodyMatches * config.bodyTokenScore;
        if (!matchedFields.includes("body")) {
          matchedFields.push("body");
        }
      }
    }
  }

  const tagMatches = countTagMatches(document, queryTags);
  if (tagMatches > 0) {
    score += tagMatches * config.tagScore;
    matchedFields.push("tags");
  }

  if (config.enableRecency) {
    score += recencyScore(document) * config.recencyWeight;
  }

  return { score, matchedFields };
}

function compareHits(left: SearchHit, right: SearchHit): number {
  if (right.score !== left.score) {
    return right.score - left.score;
  }
  return left.document.id.localeCompare(right.document.id);
}

/**
 * Rank documents for a query using deterministic scoring rules.
 */
export function rankSearchDocuments(
  documents: SearchDocument[],
  query: SearchQuery,
  config: SearchRankingConfig = DEFAULT_RANKING_CONFIG,
): SearchHit[] {
  const queryText = normalizeSearchText(query.text);
  const queryTokens = tokenizeSearchText(query.text);
  const hasTextQuery = queryText.length > 0 || queryTokens.length > 0;
  const hasTagQuery = query.tags.length > 0;

  const hits: SearchHit[] = [];

  for (const document of documents) {
    const { score, matchedFields } = scoreDocument(document, query, config);

    if (hasTextQuery || hasTagQuery) {
      if (score <= 0) {
        continue;
      }
    }

    hits.push({
      document,
      score,
      matchedFields,
      highlights: {},
    });
  }

  hits.sort(compareHits);
  return hits;
}
