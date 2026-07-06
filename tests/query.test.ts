import { describe, expect, it } from "vitest";
import { parseSearchQuery } from "../src/query.js";

describe("parseSearchQuery", () => {
  it("parses plain text queries", () => {
    expect(parseSearchQuery("hello world")).toEqual({
      text: "hello world",
      types: [],
      tags: [],
      limit: 50,
    });
  });

  it("parses filter syntax from strings", () => {
    expect(
      parseSearchQuery(
        "budget type:note tag:finance owner:alice source:ledger after:2024-01-01 before:2024-12-31 limit:10",
      ),
    ).toEqual({
      text: "budget",
      types: ["note"],
      tags: ["finance"],
      owner: "alice",
      source: "ledger",
      dateRange: {
        after: "2024-01-01",
        before: "2024-12-31",
      },
      limit: 10,
    });
  });

  it("accepts structured partial queries", () => {
    expect(
      parseSearchQuery({
        text: "notes",
        types: ["note", "task"],
        tags: ["work"],
        owner: "alice",
        limit: 5,
      }),
    ).toEqual({
      text: "notes",
      types: ["note", "task"],
      tags: ["work"],
      owner: "alice",
      limit: 5,
    });
  });
});
