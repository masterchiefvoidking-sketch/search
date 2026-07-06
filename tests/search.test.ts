import { describe, expect, it } from "vitest";
import {
  addSearchDocument,
  createSearchIndex,
  highlightMatches,
  searchDocuments,
} from "../src/search.js";
import type { SearchDocument } from "../src/types.js";

function makeDocument(overrides: Partial<SearchDocument>): SearchDocument {
  return {
    id: "doc-1",
    type: "note",
    title: "Project budget",
    body: "The annual budget review is scheduled.",
    tags: ["finance", "work"],
    owner: "alice",
    source: "notes",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-02T00:00:00.000Z",
    metadata: {},
    ...overrides,
  };
}

describe("searchDocuments", () => {
  it("matches basic text queries", () => {
    const index = createSearchIndex();
    addSearchDocument(index, makeDocument({ id: "doc-1" }));
    addSearchDocument(
      index,
      makeDocument({ id: "doc-2", title: "Unrelated", body: "Nothing here" }),
    );

    const result = searchDocuments(index, "budget");

    expect(result.status).toBe("ok");
    expect(result.total).toBe(1);
    expect(result.hits[0]?.document.id).toBe("doc-1");
  });

  it("filters by type and tag from query syntax", () => {
    const index = createSearchIndex();
    addSearchDocument(index, makeDocument({ id: "doc-1", type: "note" }));
    addSearchDocument(
      index,
      makeDocument({ id: "doc-2", type: "task", tags: ["finance"] }),
    );

    const result = searchDocuments(index, "type:note tag:finance budget");

    expect(result.total).toBe(1);
    expect(result.hits[0]?.document.id).toBe("doc-1");
  });

  it("returns empty results when nothing matches", () => {
    const index = createSearchIndex();
    addSearchDocument(index, makeDocument({ id: "doc-1" }));

    const result = searchDocuments(index, "missing-term");

    expect(result.status).toBe("empty");
    expect(result.hits).toEqual([]);
    expect(result.total).toBe(0);
  });

  it("returns deterministic ordering across repeated searches", () => {
    const index = createSearchIndex();
    addSearchDocument(index, makeDocument({ id: "doc-b", title: "budget b" }));
    addSearchDocument(index, makeDocument({ id: "doc-a", title: "budget a" }));

    const first = searchDocuments(index, "budget");
    const second = searchDocuments(index, "budget");

    expect(first.hits.map((hit) => hit.document.id)).toEqual(
      second.hits.map((hit) => hit.document.id),
    );
    expect(first.hits.map((hit) => hit.document.id)).toEqual(["doc-a", "doc-b"]);
  });
});

describe("highlightMatches", () => {
  it("highlights matched terms", () => {
    expect(highlightMatches("Project budget", "budget")).toBe(
      "Project [[budget]]",
    );
  });

  it("supports custom markers", () => {
    expect(
      highlightMatches("Project budget", "budget", { start: "<", end: ">" }),
    ).toBe("Project <budget>");
  });
});
