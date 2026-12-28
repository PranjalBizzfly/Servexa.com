"use client";
import { useEffect, useMemo, useState } from "react";
import { longDate, offerFor } from "@/lib/deals";
import { COUPON_KEY } from "@/lib/offers";
import Icon from "../Icon";
import { planName, useDeals } from "./shared";

const PLANS = ["free", "pro", "customised"];

/** Scroll a plan card into the middle of the screen and ring it for a few seconds. */
function focusPlan(plan: string): (() => void) | undefined {
  const card = document.getElementById(`plan-card-${plan}`);
  if (!card) return;
  card.classList.add("is-claimed");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // after the browser's own jump to the #hash, glide the card to the centre
  const raf = requestAnimationFrame(() => card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }));
  const t = setTimeout(() => card.classList.remove("is-claimed"), 5000);
  return () => { cancelAnimationFrame(raf); clearTimeout(t); card.classList.remove("is-claimed"); };
}

const clearAddress = () => window.history.replaceState(window.history.state, "", window.location.pathname + window.location.hash);

type Claim = { slug: string; plan: string | null; coupon: string | null };

/**
 * Pricing page, above the plan cards. Claim Offer on an offer page links here:
 *   /pricing?plan=pro&offer=<offer_slug>&coupon=<CODE>#plan-card-pro      (claimHref in src/lib/deals.ts)
 * The offer is re-checked against today's live deals (the shared list), so an ended or unknown link is never shown
 * as claimable. A code is kept only if it is the offer's own code; it is saved for this browser session
 * (COUPON_KEY) so checkout can apply it once the Frubia app accepts one.
 */
export default function ClaimedOffer({ buildDay }: { buildDay: string }) {
  const { today, deals, ready } = useDeals(buildDay);
  const [claim, setClaim] = useState<Claim | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const slug = q.get("offer")?.slice(0, 80);
    const plan = q.get("plan");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the address bar after hydration
    if (slug) setClaim({ slug, plan: plan && PLANS.includes(plan) ? plan : null, coupon: q.get("coupon")?.slice(0, 40) ?? null });
  }, []);

  const result = useMemo(() => (claim && ready ? offerFor(today, claim.slug, deals) : null), [claim, ready, today, deals]);
  const deal = result?.state === "active" ? result.deal : null;
  const plan = deal ? deal.terms.plan : claim?.plan ?? null;
  const code = deal?.terms.code && claim?.coupon === deal.terms.code ? deal.terms.code : null;

  useEffect(() => {
    if (!result) return;
    try {
      if (deal && code) sessionStorage.setItem(COUPON_KEY, JSON.stringify({ offer: deal.slug, code }));
      else sessionStorage.removeItem(COUPON_KEY);
    } catch {}
  }, [result, deal, code]);
  useEffect(() => (result && plan ? focusPlan(plan) : undefined), [result, plan]);

  if (!claim || !result) return null;
  const dismiss = () => {
    try { sessionStorage.removeItem(COUPON_KEY); } catch {}
    clearAddress();
    setClaim(null);
  };

  if (!deal) {
    return (
      <div className="of-claim is-ended" role="status">
        <Icon name="info" className="h-5 w-5 shrink-0" />
        <p><strong>{"title" in result && result.title ? `The ${result.title}` : "This offer"} can&apos;t be claimed right now.</strong> It has ended or has not started yet. The plans below are shown at their standard terms.</p>
        <button type="button" onClick={dismiss} className="of-claim-x" aria-label="Dismiss"><Icon name="close" className="h-4 w-4" /></button>
      </div>
    );
  }
  return (
    <div className="of-claim" role="status">
      <Icon name="check" className="h-5 w-5 shrink-0" />
      <p>
        <strong>{deal.title} selected: {deal.terms.discount}</strong> on the {planName(deal.terms.plan)} plan, valid until <time dateTime={deal.endDate}>{longDate(deal.endDate)}</time>.{" "}
        {code ? <>Code <b className="of-code">{code}</b> is saved for checkout. Enter it when you sign up if it isn&apos;t filled in.</> : <>Mention this offer when you sign up or talk to sales.</>}
        {deal.sample && <> <em>(Sample offer: terms not yet approved.)</em></>}
      </p>
      <button type="button" onClick={dismiss} className="of-claim-x" aria-label="Remove offer"><Icon name="close" className="h-4 w-4" /></button>
    </div>
  );
}
