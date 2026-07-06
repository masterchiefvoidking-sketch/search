import type { SearchDocument, SearchFilter, SearchIndex } from "./types.js";

function intersectSets(left: Set<string>, right: Set<string>): Set<string> {
  const result = new Set<string>();
  for (const value of left) {
    if (right.has(value)) {
      result.add(value);
    }
  }
  return result;
}

function unionDocumentIds(sets: Array<Set<string> | undefined>): Set<string> {
  const result = new Set<string>();
  for (const set of sets) {
    if (!set) {
      continue;
    }
    for (const id of set) {
      result.add(id);
    }
  }
  return result;
}

function matchesDateRange(
  document: SearchDocument,
  dateRange: NonNullable<SearchFilter["dateRange"]>,
): boolean {
  const timestamp = Date.parse(document.updatedAt || document.createdAt);
  if (Number.isNaN(timestamp)) {
    return false;
  }

  if (dateRange.after !== undefined) {
    const after = Date.parse(dateRange.after);
    if (!Number.isNaN(after) && timestamp < after) {
      return false;
    }
  }

  if (dateRange.before !== undefined) {
    const before = Date.parse(dateRange.before);
    if (!Number.isNaN(before) && timestamp > before) {
      return false;
    }
  }

  return true;
}

function collectIdsForTypes(
  index: SearchIndex,
  types: string[],
): Set<string> | undefined {
  if (types.length === 0) {
    return undefined;
  }

  const buckets = types
    .map((type) => index.byType.get(type))
    .filter((bucket): bucket is Set<string> => bucket !== undefined);

  return unionDocumentIds(buckets);
}

function collectIdsForTags(
  index: SearchIndex,
  tags: string[],
): Set<string> | undefined {
  if (tags.length === 0) {
    return undefined;
  }

  let matched: Set<string> | undefined;
  for (const tag of tags) {
    const bucket = index.byTag.get(tag);
    if (!bucket || bucket.size === 0) {
      return new Set();
    }
    matched = matched ? intersectSets(matched, bucket) : new Set(bucket);
  }

  return matched;
}

/**
 * Filter documents in an index using structured criteria.
 */
export function filterSearchDocuments(
  index: SearchIndex,
  filter: SearchFilter = {},
): SearchDocument[] {
  let candidateIds: Set<string> | undefined;

  const typeIds = collectIdsForTypes(index, filter.types ?? []);
  if (typeIds !== undefined) {
    candidateIds = typeIds;
  }

  const tagIds = collectIdsForTags(index, filter.tags ?? []);
  if (tagIds !== undefined) {
    candidateIds = candidateIds ? intersectSets(candidateIds, tagIds) : tagIds;
  }

  if (filter.owner !== undefined) {
    const ownerIds = index.byOwner.get(filter.owner) ?? new Set<string>();
    candidateIds = candidateIds
      ? intersectSets(candidateIds, ownerIds)
      : new Set(ownerIds);
  }

  if (filter.source !== undefined) {
    const sourceIds = index.bySource.get(filter.source) ?? new Set<string>();
    candidateIds = candidateIds
      ? intersectSets(candidateIds, sourceIds)
      : new Set(sourceIds);
  }

  const documents =
    candidateIds === undefined
      ? [...index.documents.values()]
      : [...candidateIds]
          .map((id) => index.documents.get(id))
          .filter((document): document is SearchDocument => document !== undefined);

  if (filter.dateRange === undefined) {
    return documents;
  }

  return documents.filter((document) =>
    matchesDateRange(document, filter.dateRange!),
  );
}
