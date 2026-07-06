import { describe, expect, it } from "vitest";
import { normalizeSearchText } from "../src/normalize.js";

describe("normalizeSearchText", () => {
  it("lowercases and trims text", () => {
    expect(normalizeSearchText("  Hello World  ")).toBe("hello world");
  });

  it("collapses internal whitespace", () => {
    expect(normalizeSearchText("hello    world")).toBe("hello world");
  });

  it("removes diacritics", () => {
    expect(normalizeSearchText("Café")).toBe("cafe");
  });

  it("returns empty string for whitespace-only input", () => {
    expect(normalizeSearchText("   ")).toBe("");
  });
});
