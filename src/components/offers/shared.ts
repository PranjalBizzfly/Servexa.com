"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { DEALS, type Deal } from "@/content/deals";
import { todayIn } from "@/lib/deals";
import { loadDeals, OFFERS_API } from "@/lib/offers";
import { PLANS } from "@/content/plans";

// No store to watch: on mount, ask React once to compare, so the build day is swapped for today (IST).
const checkOnce = (onChange: () => void) => {
  onChange();
  return () => {};
};

/** Today in the deal timezone. Pre-rendered pages use the build day for hydration, then the browser's day. */
export function useDealDay(buildDay: string): string {
  return useSyncExternalStore(checkOnce, () => todayIn(), () => buildDay);
}

/**
 * Today and the deal list, for every client component that shows deals (footer, popup, hub, Pricing section,
 * related offers, claim banner). It starts from src/content/deals.ts; with the offers API configured it switches to
 * the API's list once loaded, so all of them agree.
 */
export function useDeals(buildDay: string): { today: string; deals: Deal[]; ready: boolean } {
  const today = useDealDay(buildDay);
  const [api, setApi] = useState<Deal[] | null>(null);
  useEffect(() => {
    if (!OFFERS_API) return;
    let alive = true;
    loadDeals().then((d) => { if (alive) setApi(d); });
    return () => { alive = false; };
  }, []);
  return { today, deals: OFFERS_API ? api ?? [] : DEALS, ready: !OFFERS_API || api !== null };
}

export const planName = (id: string) => PLANS.find((p) => p.id === id)?.name ?? id;
