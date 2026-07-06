import { describe, expect, it } from "vitest";
import { rankSearchDocuments } from "../src/rank.js";
import type { SearchDocument } from "../src/types.js";

function makeDocument(overrides: Partial<SearchDocument>): SearchDocument {
  return {
    id: "doc-1",
    type: "note",
    title: "Alpha",
    body: "common term",
    tags: [],
    owner: "alice",
    source: "notes",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
    metadata: {},
    ...overrides,
  };
}

describe("rankSearchDocuments", () => {
  it("ranks title matches above body-only matches", () => {
    const documents = [
      makeDocument({ id: "body-hit", title: "Other", body: "budget report" }),
      makeDocument({ id: "title-hit", title: "Budget plan", body: "other" }),
    ];

    const hits = rankSearchDocuments(documents, {
      text: "budget",
      types: [],
      tags: [],
      limit: 10,
    });

    expect(hits.map((hit) => hit.document.id)).toEqual([
      "title-hit",
      "body-hit",
    ]);
    expect(hits[0]?.score).toBeGreaterThan(hits[1]?.score ?? 0);
  });

  it("uses deterministic ordering for equal scores", () => {
    const documents = [
      makeDocument({ id: "doc-b", title: "budget b", body: "" }),
      makeDocument({ id: "doc-a", title: "budget a", body: "" }),
    ];

    const hits = rankSearchDocuments(documents, {
      text: "budget",
      types: [],
      tags: [],
      limit: 10,
    });

    expect(hits.map((hit) => hit.document.id)).toEqual(["doc-a", "doc-b"]);
  });

  it("adds score for tag matches", () => {
    const documents = [
      makeDocument({ id: "tagged", tags: ["finance"] }),
      makeDocument({ id: "untagged", tags: [] }),
    ];

    const hits = rankSearchDocuments(documents, {
      text: "",
      types: [],
      tags: ["finance"],
      limit: 10,
    });

    expect(hits).toHaveLength(1);
    expect(hits[0]?.document.id).toBe("tagged");
    expect(hits[0]?.matchedFields).toContain("tags");
  });
});
