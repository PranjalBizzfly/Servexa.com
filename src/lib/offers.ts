// Where deals come from. One rule for every page: the offers API when it is configured, otherwise the list in
// src/content/deals.ts. Nothing else (no demo data) ever supplies an offer.
//
// BACKEND HOOK. When the offers API exists, set NEXT_PUBLIC_OFFERS_API to its URL (it must allow this site in CORS,
// since the footer and popup refresh from the browser), for example:
//   NEXT_PUBLIC_OFFERS_API=https://<backend>/api/v1/public/offers
// It must answer GET with a JSON array of DealRecord (or { offers: DealRecord[] }). Records that do not match are
// skipped. If the API fails, the site shows no offers rather than stale or sample ones.

import { DEALS, type Deal, type DealArt, type DealTerms } from "../content/deals.ts";
import { SLUG_RE } from "./deals.ts";

/** A deal as the API sends it: fixed dates instead of a yearly rule. */
export type DealRecord = Omit<Deal, "window" | "steps" | "guidance" | "faq" | "art" | "sample"> & {
  startDate: string;
  endDate: string;
  steps?: Deal["steps"];
  guidance?: Deal["guidance"];
  faq?: Deal["faq"];
  art?: DealArt;
  /** Records from the API are real offers unless they say otherwise. */
  sample?: boolean;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ARTS: DealArt[] = ["gift", "box", "vault", "ticket"];
const str = (v: unknown) => typeof v === "string" && v.trim() !== "";

function isTerms(t: unknown): t is DealTerms {
  if (!t || typeof t !== "object") return false;
  const o = t as Record<string, unknown>;
  return ["discount", "short", "billing", "eligibility", "verification"].every((k) => str(o[k]))
    && ["free", "pro", "customised"].includes(o.plan as string)
    && (o.code === undefined || typeof o.code === "string")
    && Array.isArray(o.conditions) && o.conditions.every(str);
}

/** Accept only well-formed records from outside, so a bad one cannot break a page. */
export function isDealRecord(x: unknown): x is DealRecord {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return str(o.slug) && SLUG_RE.test(o.slug as string)
    && ["title", "summary", "valueProp"].every((k) => str(o[k]))
    && ["Holiday", "Seasonal"].includes(o.badge as string)
    && DAY.test(o.startDate as string) && DAY.test(o.endDate as string) && (o.startDate as string) <= (o.endDate as string)
    && isTerms(o.terms);
}

/** An API record in the shape every page uses. */
export function fromRecord(r: DealRecord): Deal {
  const { startDate, endDate, ...rest } = r;
  return {
    ...rest,
    window: () => ({ startDate, endDate }),
    steps: r.steps ?? [],
    guidance: r.guidance ?? [],
    faq: r.faq ?? [],
    art: r.art && ARTS.includes(r.art) ? r.art : "ticket",
    sample: r.sample ?? false,
  };
}

export const OFFERS_API = process.env.NEXT_PUBLIC_OFFERS_API;

async function loadFromApi(url: string): Promise<Deal[]> {
  try {
    const res = await fetch(url, { headers: { accept: "application/json" }, cache: "no-store" });
    if (!res.ok) return [];
    const body: unknown = await res.json();
    const list = Array.isArray(body) ? body : (body as { offers?: unknown })?.offers;
    if (!Array.isArray(list)) return [];
    // first record wins for a repeated slug, so no deal appears twice
    const seen = new Set<string>();
    return list.filter(isDealRecord).filter((r) => !seen.has(r.slug) && seen.add(r.slug)).map(fromRecord);
  } catch {
    return [];
  }
}

/** Every deal, from the API when configured, else from src/content/deals.ts. */
export async function loadDeals(api: string | undefined = OFFERS_API): Promise<Deal[]> {
  return api ? loadFromApi(api) : DEALS;
}

export async function getDeal(slug: string): Promise<Deal | undefined> {
  return (await loadDeals()).find((d) => d.slug === slug);
}

/** Popup behaviour. "session": once per browser session. "every-visit": each time the home page loads. */
export const POPUP_MODE: "session" | "every-visit" = "session";
/** sessionStorage key that remembers the popup was shown. */
export const POPUP_SEEN_KEY = "frubia-offer-popup";

/**
 * The promo code chosen with Claim Offer, kept for this browser session so checkout can apply it.
 * CHECKOUT HOOK: signup and checkout run in the Frubia app, which does not take a code from this site yet. When it
 * does, read getSavedCoupon() and pass it on (for example as a query parameter on the signup link).
 */
export const COUPON_KEY = "frubia-coupon";
export function getSavedCoupon(): { offer: string; code: string } | null {
  try { const v = JSON.parse(sessionStorage.getItem(COUPON_KEY) ?? "null"); return v && typeof v.code === "string" ? v : null; } catch { return null; }
}
