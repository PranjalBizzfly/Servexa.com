// Date filtering and links for deals. Pure functions: the same input gives the same output on the server and in the
// browser. The deals themselves live in src/content/deals.ts (or come from the offers API, src/lib/offers.ts).
import { DEALS, type Day, type Deal, type Window } from "../content/deals.ts";

export const DEAL_TIMEZONE = "Asia/Kolkata";
/** IST is UTC+5:30 all year (no daylight saving). */
const IST_OFFSET_MS = 5.5 * 3_600_000;

/** The Deals & Offers hub, inside Pricing. */
export const DEALS_PATH = "/pricing/deals_and_offers";
export const dealHref = (slug: string) => `${DEALS_PATH}/${slug}`;
/** Deal slugs are lowercase snake_case. */
export const SLUG_RE = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

/** Today's calendar day in the deal timezone (IST), as YYYY-MM-DD. */
export function todayIn(now: Date = new Date(), timeZone: string = DEAL_TIMEZONE): Day {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export type Status = "live" | "upcoming";
export type Occurrence = Window & { status: Status };
export type Dated = Deal & Occurrence;

/** A deal's windows around `year` (the one before, so a window crossing New Year is found, and the one after). */
export const windowsOf = (deal: Pick<Deal, "window">, year: number): Window[] => [year - 1, year, year + 1].map((y) => deal.window(y));

/** Which window applies on `today`: the live one, else the next to start. Expired windows are ignored. */
export function occurrenceOn(windows: Window[], today: Day): Occurrence | null {
  const open = windows.filter((w) => w.endDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const live = open.find((w) => w.startDate <= today);
  if (live) return { ...live, status: "live" };
  return open[0] ? { ...open[0], status: "upcoming" } : null;
}

/**
 * Every deal on `today`, each at most once: live deals (startDate <= today <= endDate) by start date, then up to
 * `upcoming` upcoming ones (startDate > today) by start date. A deal with no open window is dropped.
 */
export function dealsOn(today: Day, { upcoming = 50, deals = DEALS }: { upcoming?: number; deals?: Deal[] } = {}): Dated[] {
  const year = Number(today.slice(0, 4));
  const all = deals
    .map((d): Dated | null => { const o = occurrenceOn(windowsOf(d, year), today); return o ? { ...d, ...o } : null; })
    .filter((d): d is Dated => d !== null)
    .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate) || a.slug.localeCompare(b.slug));
  return [...all.filter((d) => d.status === "live"), ...all.filter((d) => d.status === "upcoming").slice(0, upcoming)];
}

/** What the footer shows: 1-2 live deals and 2-3 upcoming ones. */
export const FOOTER_LIMITS = { live: 2, upcoming: 3 };
export function footerDeals(today: Day, deals: Deal[] = DEALS): Dated[] {
  const list = dealsOn(today, { deals });
  return [...list.filter((d) => d.status === "live").slice(0, FOOTER_LIMITS.live), ...list.filter((d) => d.status === "upcoming").slice(0, FOOTER_LIMITS.upcoming)];
}

/** What a claim link (?offer=slug) points to on `today`: the live deal, or why it cannot be claimed. */
export function offerFor(today: Day, slug: string, deals: Deal[] = DEALS): { state: "active"; deal: Dated } | { state: "ended" | "unknown"; title?: string } {
  const d = dealsOn(today, { deals }).find((x) => x.slug === slug);
  if (d?.status === "live") return { state: "active", deal: d };
  const known = deals.find((x) => x.slug === slug);
  return known ? { state: "ended", title: known.title } : { state: "unknown" };
}

/** "31 Dec" for a YYYY-MM-DD day, without a timezone shift. */
export function shortDate(d: Day): string {
  const [y, m, dd] = d.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, dd)));
}

/** "31 Dec 2026" for a YYYY-MM-DD day, without a timezone shift. */
export function longDate(d: Day): string {
  const [y, m, dd] = d.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, dd)));
}

/** The instant a day starts in IST, in ms since the epoch. */
export const istStart = (d: Day) => { const [y, m, dd] = d.split("-").map(Number); return Date.UTC(y, m - 1, dd) - IST_OFFSET_MS; };
/** The countdown target: the start of a live deal's day after it ends, or an upcoming deal's first day (IST). */
export const countdownTarget = (o: Occurrence) => (o.status === "live" ? istStart(o.endDate) + 86_400_000 : istStart(o.startDate));

/** Claim Offer: the plan's card on the Pricing page, with the offer (and its code) in the address. */
export function claimHref(slug: string, plan: string, code?: string): string {
  const q = new URLSearchParams({ plan, offer: slug });
  if (code) q.set("coupon", code);
  return `/pricing?${q.toString()}#plan-card-${plan}`;
}
