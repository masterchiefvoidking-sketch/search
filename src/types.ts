/**
 * Core types for the search infrastructure package.
 */

export interface SearchDocument {
  id: string;
  type: string;
  title: string;
  body: string;
  tags: string[];
  owner: string;
  source: string;
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, unknown>;
}

export interface DateRange {
  after?: string;
  before?: string;
}

export interface SearchFilter {
  types?: string[];
  tags?: string[];
  owner?: string;
  source?: string;
  dateRange?: DateRange;
}

export interface SearchQuery {
  text: string;
  types: string[];
  tags: string[];
  owner?: string;
  source?: string;
  dateRange?: DateRange;
  limit: number;
}

export interface SearchHit {
  document: SearchDocument;
  score: number;
  matchedFields: string[];
  highlights: Record<string, string>;
}

export type SearchStatus = "ok" | "empty" | "invalid_query";

export interface SearchResult {
  hits: SearchHit[];
  total: number;
  query: SearchQuery;
  status: SearchStatus;
}

export interface SearchRankingConfig {
  titleTokenScore: number;
  bodyTokenScore: number;
  titlePhraseScore: number;
  bodyPhraseScore: number;
  tagScore: number;
  recencyWeight: number;
  enableRecency: boolean;
}

export interface SearchIndex {
  documents: Map<string, SearchDocument>;
  byType: Map<string, Set<string>>;
  byOwner: Map<string, Set<string>>;
  bySource: Map<string, Set<string>>;
  byTag: Map<string, Set<string>>;
}

export const DEFAULT_SEARCH_QUERY: SearchQuery = {
  text: "",
  types: [],
  tags: [],
  limit: 50,
};

export const DEFAULT_RANKING_CONFIG: SearchRankingConfig = {
  titleTokenScore: 10,
  bodyTokenScore: 3,
  titlePhraseScore: 50,
  bodyPhraseScore: 15,
  tagScore: 8,
  recencyWeight: 0.1,
  enableRecency: false,
};
