import { describe, expect, it } from "vitest";
import {
  addSearchDocument,
  createSearchIndex,
  removeSearchDocument,
  updateSearchDocument,
} from "../src/index.js";
import type { SearchDocument } from "../src/types.js";

function makeDocument(overrides: Partial<SearchDocument> = {}): SearchDocument {
  return {
    id: "doc-1",
    type: "note",
    title: "First note",
    body: "Body text",
    tags: ["work"],
    owner: "alice",
    source: "notes",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-02T00:00:00.000Z",
    metadata: {},
    ...overrides,
  };
}

describe("search index", () => {
  it("creates an empty index", () => {
    const index = createSearchIndex();
    expect(index.documents.size).toBe(0);
  });

  it("adds documents to lookup tables", () => {
    const index = createSearchIndex();
    const document = makeDocument();
    addSearchDocument(index, document);

    expect(index.documents.get("doc-1")).toEqual(document);
    expect(index.byType.get("note")?.has("doc-1")).toBe(true);
    expect(index.byOwner.get("alice")?.has("doc-1")).toBe(true);
    expect(index.bySource.get("notes")?.has("doc-1")).toBe(true);
    expect(index.byTag.get("work")?.has("doc-1")).toBe(true);
  });

  it("throws when adding duplicate document ids", () => {
    const index = createSearchIndex();
    addSearchDocument(index, makeDocument());
    expect(() => addSearchDocument(index, makeDocument())).toThrow(
      "Document already exists: doc-1",
    );
  });

  it("removes documents from the index", () => {
    const index = createSearchIndex();
    addSearchDocument(index, makeDocument());

    expect(removeSearchDocument(index, "doc-1")).toBe(true);
    expect(index.documents.size).toBe(0);
    expect(index.byType.get("note")).toBeUndefined();
  });

  it("returns false when removing missing documents", () => {
    const index = createSearchIndex();
    expect(removeSearchDocument(index, "missing")).toBe(false);
  });

  it("updates documents and lookup tables", () => {
    const index = createSearchIndex();
    addSearchDocument(index, makeDocument());

    const updated = makeDocument({
      type: "task",
      tags: ["personal"],
      owner: "bob",
      source: "tasks",
      title: "Updated title",
    });

    expect(updateSearchDocument(index, updated)).toBe(true);
    expect(index.documents.get("doc-1")?.type).toBe("task");
    expect(index.byType.get("note")).toBeUndefined();
    expect(index.byType.get("task")?.has("doc-1")).toBe(true);
    expect(index.byTag.get("work")).toBeUndefined();
    expect(index.byTag.get("personal")?.has("doc-1")).toBe(true);
  });

  it("returns false when updating missing documents", () => {
    const index = createSearchIndex();
    expect(updateSearchDocument(index, makeDocument())).toBe(false);
  });
});
