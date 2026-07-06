import { normalizeSearchText } from "./normalize.js";

/**
 * Split normalized text into search tokens.
 */
export function tokenizeSearchText(text: string): string[] {
  const normalized = normalizeSearchText(text);
  if (normalized.length === 0) {
    return [];
  }

  return normalized
    .split(/[^a-z0-9]+/u)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}
