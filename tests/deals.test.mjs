import { test } from "node:test";
import assert from "node:assert/strict";
import { claimHref, countdownTarget, dealHref, dealsOn, footerDeals, FOOTER_LIMITS, istStart, longDate, occurrenceOn, offerFor, shortDate, SLUG_RE, todayIn, windowsOf } from "../src/lib/deals.ts";
import { DEALS } from "../src/content/deals.ts";

// "slug:status" for each deal on a day, in display order.
const listed = (day) => dealsOn(day).map((d) => `${d.slug}:${d.status}`);

test("only the holiday-season deals remain; legacy campaigns are gone", () => {
  assert.deepEqual(DEALS.map((d) => d.slug), ["christmas_offer", "boxing_day_offer", "year_end_clearance_offer", "new_year_offer"]);
  for (const gone of ["black", "cyber", "singles", "11-11", "halloween", "easter", "valentine", "lifetime", "secret"]) {
    assert.ok(!DEALS.some((d) => d.slug.includes(gone)), gone);
  }
});

test("slugs are unique lowercase snake_case and pages live under /pricing/deals_and_offers", () => {
  assert.equal(new Set(DEALS.map((d) => d.slug)).size, DEALS.length);
  for (const d of DEALS) {
    assert.match(d.slug, SLUG_RE, d.slug);
    assert.equal(dealHref(d.slug), `/pricing/deals_and_offers/${d.slug}`);
  }
});

test("every deal is labelled as sample until approved, and has the content its page needs", () => {
  for (const d of DEALS) {
    assert.equal(d.sample, true, `${d.slug}: set sample to false only with approved terms`);
    assert.ok(d.terms.discount && d.terms.billing && d.terms.eligibility && d.terms.verification && d.terms.conditions.length, d.slug);
    assert.ok(d.steps.length && d.faq.length && d.summary && d.valueProp, d.slug);
  }
  assert.equal(new Set(DEALS.map((d) => d.art)).size, DEALS.length, "each deal has its own art");
});

test("date matrix: Live and Upcoming, in order, no duplicates", () => {
  const rows = {
    "2026-11-20": ["christmas_offer:upcoming", "boxing_day_offer:upcoming", "year_end_clearance_offer:upcoming", "new_year_offer:upcoming"],
    "2026-12-24": ["christmas_offer:live", "boxing_day_offer:upcoming", "year_end_clearance_offer:upcoming", "new_year_offer:upcoming"],
    "2026-12-25": ["christmas_offer:live", "boxing_day_offer:upcoming", "year_end_clearance_offer:upcoming", "new_year_offer:upcoming"],
    "2026-12-26": ["boxing_day_offer:live", "year_end_clearance_offer:upcoming", "new_year_offer:upcoming", "christmas_offer:upcoming"],
    "2026-12-28": ["year_end_clearance_offer:live", "new_year_offer:upcoming", "christmas_offer:upcoming", "boxing_day_offer:upcoming"],
    "2026-12-31": ["new_year_offer:live", "christmas_offer:upcoming", "boxing_day_offer:upcoming", "year_end_clearance_offer:upcoming"],
    "2027-01-01": ["new_year_offer:live", "christmas_offer:upcoming", "boxing_day_offer:upcoming", "year_end_clearance_offer:upcoming"],
    "2027-01-02": ["christmas_offer:upcoming", "boxing_day_offer:upcoming", "year_end_clearance_offer:upcoming", "new_year_offer:upcoming"],
  };
  for (const [day, want] of Object.entries(rows)) assert.deepEqual(listed(day), want, day);
  // an upcoming deal's dates are its next window, never the one that just ended
  const xmas = dealsOn("2026-12-28").find((d) => d.slug === "christmas_offer");
  assert.deepEqual([xmas.startDate, xmas.endDate], ["2027-12-01", "2027-12-25"]);
});

test("every day of 2026 to 2028: no expired deal, no duplicate, live ones are open, upcoming sorted", () => {
  for (let t = Date.UTC(2026, 0, 1); t <= Date.UTC(2028, 11, 31); t += 86_400_000) {
    const day = new Date(t).toISOString().slice(0, 10);
    const list = dealsOn(day);
    assert.equal(list.length, DEALS.length, day);
    assert.equal(new Set(list.map((d) => d.slug)).size, list.length, `${day} repeats a deal`);
    assert.ok(list.every((d) => d.endDate >= day), `${day} has an expired deal`);
    assert.ok(list.filter((d) => d.status === "live").every((d) => d.startDate <= day && day <= d.endDate), day);
    assert.ok(list.filter((d) => d.status === "upcoming").every((d) => d.startDate > day), day);
    const up = list.filter((d) => d.status === "upcoming").map((d) => d.startDate);
    assert.deepEqual(up, [...up].sort(), `${day} upcoming not sorted`);
    const foot = footerDeals(day);
    assert.ok(foot.filter((d) => d.status === "live").length <= FOOTER_LIMITS.live, day);
    assert.ok(foot.filter((d) => d.status === "upcoming").length <= FOOTER_LIMITS.upcoming, day);
  }
});

test("footer: 1 live and 3 upcoming on 28 Dec, each linking to its own page", () => {
  const foot = footerDeals("2026-12-28");
  assert.deepEqual(foot.map((d) => `${d.slug}:${d.status}`), ["year_end_clearance_offer:live", "new_year_offer:upcoming", "christmas_offer:upcoming", "boxing_day_offer:upcoming"]);
  assert.deepEqual(footerDeals("2026-12-28", []), []);
});

test("IST day: 18:30 UTC on 30 Dec is already 31 Dec in India", () => {
  assert.equal(todayIn(new Date("2026-12-30T18:29:00Z")), "2026-12-30");
  assert.equal(todayIn(new Date("2026-12-30T18:30:00Z")), "2026-12-31");
  assert.equal(listed(todayIn(new Date("2026-12-30T18:30:00Z")))[0], "new_year_offer:live");
});

test("countdown targets: a live deal ends at midnight IST after its last day; an upcoming one starts at midnight IST", () => {
  assert.equal(new Date(istStart("2026-12-31")).toISOString(), "2026-12-30T18:30:00.000Z");
  assert.equal(new Date(countdownTarget({ startDate: "2026-12-27", endDate: "2026-12-30", status: "live" })).toISOString(), "2026-12-30T18:30:00.000Z");
  assert.equal(new Date(countdownTarget({ startDate: "2026-12-31", endDate: "2027-01-01", status: "upcoming" })).toISOString(), "2026-12-30T18:30:00.000Z");
  assert.equal(occurrenceOn(windowsOf(DEALS[0], 2026), "2026-12-24").status, "live");
  assert.equal(occurrenceOn([{ startDate: "2020-01-01", endDate: "2020-01-02" }], "2026-12-24"), null);
});

test("claims: only a live deal can be claimed; links carry plan, offer and code", () => {
  assert.equal(offerFor("2026-12-24", "christmas_offer").state, "active");
  assert.equal(offerFor("2026-12-28", "christmas_offer").state, "ended");
  assert.equal(offerFor("2026-12-28", "new_year_offer").state, "ended"); // not started yet
  assert.equal(offerFor("2026-12-31", "new_year_offer").state, "active");
  assert.equal(offerFor("2026-12-24", "black-friday").state, "unknown");
  assert.equal(claimHref("christmas_offer", "pro", "XMAS25"), "/pricing?plan=pro&offer=christmas_offer&coupon=XMAS25#plan-card-pro");
  assert.equal(claimHref("x", "customised"), "/pricing?plan=customised&offer=x#plan-card-customised");
});

test("date formats", () => {
  assert.equal(shortDate("2026-12-31"), "31 Dec");
  assert.equal(longDate("2027-01-01"), "1 Jan 2027");
});
