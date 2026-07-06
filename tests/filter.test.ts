import { describe, expect, it } from "vitest";
import { addSearchDocument, createSearchIndex } from "../src/index.js";
import { filterSearchDocuments } from "../src/filter.js";
import type { SearchDocument } from "../src/types.js";

function makeDocument(overrides: Partial<SearchDocument>): SearchDocument {
  return {
    id: "doc-1",
    type: "note",
    title: "Title",
    body: "Body",
    tags: ["work"],
    owner: "alice",
    source: "notes",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-06-01T00:00:00.000Z",
    metadata: {},
    ...overrides,
  };
}

describe("filterSearchDocuments", () => {
  const index = createSearchIndex();
  addSearchDocument(
    index,
    makeDocument({ id: "doc-1", type: "note", tags: ["work"], owner: "alice" }),
  );
  addSearchDocument(
    index,
    makeDocument({
      id: "doc-2",
      type: "task",
      tags: ["personal"],
      owner: "bob",
      source: "tasks",
      updatedAt: "2024-03-01T00:00:00.000Z",
    }),
  );

  it("filters by type", () => {
    const results = filterSearchDocuments(index, { types: ["task"] });
    expect(results.map((doc) => doc.id)).toEqual(["doc-2"]);
  });

  it("filters by tag", () => {
    const results = filterSearchDocuments(index, { tags: ["work"] });
    expect(results.map((doc) => doc.id)).toEqual(["doc-1"]);
  });

  it("filters by owner", () => {
    const results = filterSearchDocuments(index, { owner: "alice" });
    expect(results.map((doc) => doc.id)).toEqual(["doc-1"]);
  });

  it("filters by date range", () => {
    const results = filterSearchDocuments(index, {
      dateRange: { after: "2024-04-01T00:00:00.000Z" },
    });
    expect(results.map((doc) => doc.id)).toEqual(["doc-1"]);
  });
});
