import { test } from "node:test";
import assert from "node:assert/strict";
import { fromRecord, isDealRecord, loadDeals } from "../src/lib/offers.ts";
import { dealsOn } from "../src/lib/deals.ts";
import { DEALS } from "../src/content/deals.ts";

const terms = { discount: "10% off Pro", short: "10%", plan: "pro", billing: "Monthly billing", eligibility: "Anyone", verification: "None", conditions: ["One per workspace."] };
const base = { slug: "spring_offer", title: "Spring Offer", badge: "Seasonal", summary: "S", valueProp: "V", startDate: "2027-03-01", endDate: "2027-03-10", terms };

test("without the offers API, every page reads src/content/deals.ts", async () => {
  assert.equal(await loadDeals(undefined), DEALS);
});

test("isDealRecord accepts well-formed API records and rejects bad ones", () => {
  assert.equal(isDealRecord(base), true);
  assert.equal(isDealRecord({ ...base, slug: "Spring-Offer" }), false, "slugs must be snake_case");
  assert.equal(isDealRecord({ ...base, endDate: "2027-02-01" }), false, "ends before it starts");
  assert.equal(isDealRecord({ ...base, startDate: "01/03/2027" }), false);
  assert.equal(isDealRecord({ ...base, badge: "Flash" }), false);
  assert.equal(isDealRecord({ ...base, terms: { ...terms, plan: "gold" } }), false);
  assert.equal(isDealRecord({ ...base, terms: { ...terms, conditions: [""] } }), false);
  assert.equal(isDealRecord(null), false);
});

test("an API record becomes a deal with fixed dates, real (not sample) by default", () => {
  const d = fromRecord(base);
  assert.deepEqual(d.window(2026), { startDate: "2027-03-01", endDate: "2027-03-10" });
  assert.equal(d.sample, false);
  assert.equal(d.art, "ticket");
  assert.deepEqual(dealsOn("2027-03-05", { deals: [d] }).map((x) => x.status), ["live"]);
  assert.deepEqual(dealsOn("2027-03-11", { deals: [d] }), [], "expired API offers disappear");
});

test("a failing offers API shows no offers rather than stale or sample ones", async () => {
  assert.deepEqual(await loadDeals("http://127.0.0.1:9/never"), []);
});
