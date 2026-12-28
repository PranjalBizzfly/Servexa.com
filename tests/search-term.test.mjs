import { test } from "node:test";
import assert from "node:assert/strict";
import { SEARCH_MAX, searchTerm } from "../src/lib/search-term.ts";

test("trims, collapses spaces and lower-cases", () => {
  assert.equal(searchTerm("  Live   Chat \t"), "live chat");
});
test("whitespace-only query is empty", () => {
  assert.equal(searchTerm(" \n\t "), "");
});
test("control characters become spaces", () => {
  assert.equal(searchTerm("sla\u0000clock\u007f"), "sla clock");
});
test("capped at SEARCH_MAX with no trailing space", () => {
  const out = searchTerm("a".repeat(SEARCH_MAX - 1) + " bbbb");
  assert.ok(out.length <= SEARCH_MAX);
  assert.equal(out, out.trim());
});
