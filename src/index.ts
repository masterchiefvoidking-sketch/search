import type { SearchDocument, SearchIndex } from "./types.js";

function addToLookup(
  lookup: Map<string, Set<string>>,
  key: string,
  documentId: string,
): void {
  const bucket = lookup.get(key);
  if (bucket) {
    bucket.add(documentId);
    return;
  }
  lookup.set(key, new Set([documentId]));
}

function removeFromLookup(
  lookup: Map<string, Set<string>>,
  key: string,
  documentId: string,
): void {
  const bucket = lookup.get(key);
  if (!bucket) {
    return;
  }
  bucket.delete(documentId);
  if (bucket.size === 0) {
    lookup.delete(key);
  }
}

function indexDocument(index: SearchIndex, document: SearchDocument): void {
  index.documents.set(document.id, document);
  addToLookup(index.byType, document.type, document.id);
  addToLookup(index.byOwner, document.owner, document.id);
  addToLookup(index.bySource, document.source, document.id);
  for (const tag of document.tags) {
    addToLookup(index.byTag, tag, document.id);
  }
}

function unindexDocument(index: SearchIndex, document: SearchDocument): void {
  index.documents.delete(document.id);
  removeFromLookup(index.byType, document.type, document.id);
  removeFromLookup(index.byOwner, document.owner, document.id);
  removeFromLookup(index.bySource, document.source, document.id);
  for (const tag of document.tags) {
    removeFromLookup(index.byTag, tag, document.id);
  }
}

/**
 * Create an empty in-memory search index.
 */
export function createSearchIndex(): SearchIndex {
  return {
    documents: new Map(),
    byType: new Map(),
    byOwner: new Map(),
    bySource: new Map(),
    byTag: new Map(),
  };
}

/**
 * Add a document to the index.
 */
export function addSearchDocument(
  index: SearchIndex,
  document: SearchDocument,
): SearchIndex {
  if (index.documents.has(document.id)) {
    throw new Error(`Document already exists: ${document.id}`);
  }
  indexDocument(index, document);
  return index;
}

/**
 * Remove a document from the index.
 */
export function removeSearchDocument(
  index: SearchIndex,
  documentId: string,
): boolean {
  const existing = index.documents.get(documentId);
  if (!existing) {
    return false;
  }
  unindexDocument(index, existing);
  return true;
}

/**
 * Update a document in the index.
 */
export function updateSearchDocument(
  index: SearchIndex,
  document: SearchDocument,
): boolean {
  const existing = index.documents.get(document.id);
  if (!existing) {
    return false;
  }
  unindexDocument(index, existing);
  indexDocument(index, document);
  return true;
}
