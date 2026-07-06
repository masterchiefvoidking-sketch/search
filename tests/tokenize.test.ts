import { describe, expect, it } from "vitest";
import { tokenizeSearchText } from "../src/tokenize.js";

describe("tokenizeSearchText", () => {
  it("splits on punctuation and whitespace", () => {
    expect(tokenizeSearchText("Hello, world!")).toEqual(["hello", "world"]);
  });

  it("returns empty array for empty input", () => {
    expect(tokenizeSearchText("")).toEqual([]);
  });

  it("keeps numeric tokens", () => {
    expect(tokenizeSearchText("room 101")).toEqual(["room", "101"]);
  });

  it("normalizes before tokenizing", () => {
    expect(tokenizeSearchText("Café au lait")).toEqual(["cafe", "au", "lait"]);
  });
});
