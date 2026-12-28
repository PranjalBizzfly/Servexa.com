// Shared by every on-site search box. No imports, so it stays tiny in the header bundle and a node test can load it.

/** Longest query a search box accepts (also set as maxLength on the inputs). */
export const SEARCH_MAX = 100;

/** The query as it is matched: control characters dropped, spaces collapsed, trimmed, lower-cased, capped at SEARCH_MAX. */
export function searchTerm(q: string): string {
  return q
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .slice(0, SEARCH_MAX)
    .trim();
}
