"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Window } from "@/content/deals";
import { claimHref, countdownTarget, dealHref, dealsOn, DEALS_PATH, longDate, occurrenceOn, shortDate, type Dated, type Occurrence } from "@/lib/deals";
import Icon from "../Icon";
import { planName, useDealDay, useDeals } from "../offers/shared";
import VoucherArt from "./VoucherArt";
import "./deals.css";

/* ---------- small pieces ---------- */

/** Live (with a foil sweep) or Upcoming, with the date that matters. */
export function StatusPill({ o, long = false }: { o: Occurrence; long?: boolean }) {
  const fmt = long ? longDate : shortDate;
  return o.status === "live" ? (
    <span className="dl-pill is-live dl-foil"><i aria-hidden="true" /> Live <span>until <time dateTime={o.endDate}>{fmt(o.endDate)}</time></span></span>
  ) : (
    <span className="dl-pill"><Icon name="calendar" className="h-3.5 w-3.5" /> Upcoming <span>from <time dateTime={o.startDate}>{fmt(o.startDate)}</time></span></span>
  );
}

export const SampleTag = () => <span className="dl-sample" title="Sample terms: not an approved offer yet">Sample</span>;

/** One offer as a card; the whole card links to its page. */
export function DealCard({ deal, headingLevel = 3 }: { deal: Dated; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link href={dealHref(deal.slug)} className={`dl-card dl-theme-${deal.art}${deal.status === "live" ? " is-live" : ""}`}>
      <span className="dl-card-sheen" aria-hidden="true" />
      <span className="dl-card-art"><VoucherArt art={deal.art} /></span>
      <span className="dl-card-body">
        <span className="dl-card-top"><StatusPill o={deal} />{deal.sample && <SampleTag />}</span>
        <H className="dl-card-title">{deal.title}</H>
        <span className="dl-card-perk">{deal.terms.discount}</span>
        <span className="dl-card-sum">{deal.summary}</span>
        <span className="dl-card-meta">
          {deal.badge} · <time dateTime={deal.startDate}>{shortDate(deal.startDate)}</time>
          {deal.endDate !== deal.startDate && <> – <time dateTime={deal.endDate}>{shortDate(deal.endDate)}</time></>}
        </span>
        <span className="dl-card-go">View offer <Icon name="arrow" className="h-4 w-4" /></span>
      </span>
    </Link>
  );
}

/* ---------- offer page: status, countdown and CTA ---------- */

function useOccurrence(windows: Window[], buildDay: string) {
  const today = useDealDay(buildDay);
  return occurrenceOn(windows, today);
}

function split(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

/** Status pill, validity window and a live countdown (ends in / starts in), all from today's date in IST. */
export function DealStatus({ windows, buildDay }: { windows: Window[]; buildDay: string }) {
  const o = useOccurrence(windows, buildDay);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock starts after hydration, so server and browser HTML match
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!o) return <p className="dl-status"><span className="dl-pill">Ended</span></p>;
  const left = now === null ? null : split(countdownTarget(o) - now);
  return (
    <div className="dl-status">
      <StatusPill o={o} long />
      <p className="dl-window">
        <Icon name="calendar" className="h-4 w-4" />
        <span>Valid <time dateTime={o.startDate}>{longDate(o.startDate)}</time>{o.endDate !== o.startDate && <> – <time dateTime={o.endDate}>{longDate(o.endDate)}</time></>} (IST)</span>
      </p>
      <div className="dl-count" aria-label={o.status === "live" ? "Time left" : "Time until it starts"}>
        <span className="dl-count-label">{o.status === "live" ? "Ends in" : "Starts in"}</span>
        {(["d", "h", "m", "s"] as const).map((k) => (
          <span key={k} className="dl-count-cell" aria-hidden={k === "s" ? "true" : undefined}>
            <b>{left === null ? "--" : String(left[k]).padStart(2, "0")}</b>
            <small>{{ d: "days", h: "hrs", m: "min", s: "sec" }[k]}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

/** The primary button: Claim Offer while live; otherwise the plans, since nothing can be claimed yet. */
export function DealCta({ windows, buildDay, slug, plan, code, size = "lg" }: { windows: Window[]; buildDay: string; slug: string; plan: string; code?: string; size?: "lg" | "sm" }) {
  const o = useOccurrence(windows, buildDay);
  const live = o?.status === "live";
  return (
    <div className={`dl-cta-row${size === "sm" ? " is-sm" : ""}`}>
      {live ? (
        <Link href={claimHref(slug, plan, code)} className="btn btn-primary">Claim Offer <Icon name="arrow" className="h-4 w-4" /></Link>
      ) : (
        <Link href="/pricing#plans" className="btn btn-primary">See {planName(plan)} Plan <Icon name="arrow" className="h-4 w-4" /></Link>
      )}
      <Link href={DEALS_PATH} className="btn btn-ghost">All Offers</Link>
      {!live && o && <p className="dl-cta-note">Claiming opens on <time dateTime={o.startDate}>{longDate(o.startDate)}</time>.</p>}
    </div>
  );
}

/* ---------- lists ---------- */

/** The hub: Live offers, then Upcoming ones, each deal once. */
export function DealsHub({ buildDay }: { buildDay: string }) {
  const { today, deals, ready } = useDeals(buildDay);
  const list = dealsOn(today, { deals });
  const live = list.filter((d) => d.status === "live");
  const next = list.filter((d) => d.status === "upcoming");
  if (ready && !list.length) {
    return (
      <div className="dl-empty" role="status">
        <h2>No offers are running right now</h2>
        <p>New offers appear here as soon as they are announced.</p>
        <Link href="/pricing#plans" className="btn btn-primary">See Pricing</Link>
      </div>
    );
  }
  return (
    <>
      {([["live", "Live now", live], ["upcoming", "Upcoming", next]] as const).map(([id, label, group]) => group.length > 0 && (
        <section key={id} id={`deals-${id}`} aria-labelledby={`deals-${id}-h`} className="dl-group">
          <h2 id={`deals-${id}-h`} className="dl-group-h">{label} <span>{group.length}</span></h2>
          <ul className="dl-grid">
            {group.map((d) => <li key={d.slug}><DealCard deal={d} /></li>)}
          </ul>
        </section>
      ))}
    </>
  );
}

/** Other live and upcoming offers, so visitors can move between offer pages. */
export function RelatedDeals({ current, buildDay }: { current: string; buildDay: string }) {
  const { today, deals } = useDeals(buildDay);
  const list = dealsOn(today, { deals }).filter((d) => d.slug !== current).slice(0, 3);
  if (!list.length) return null;
  return (
    <section aria-labelledby="dl-related-h" className="dl-sec">
      <div className="dl-sec-head">
        <h2 id="dl-related-h">More Live &amp; Upcoming Offers</h2>
        <Link href={DEALS_PATH} className="dl-link">See All Offers <Icon name="arrow" className="h-4 w-4" /></Link>
      </div>
      <ul className="dl-grid is-3">
        {list.map((d) => <li key={d.slug}><DealCard deal={d} /></li>)}
      </ul>
    </section>
  );
}

/** Pricing page: the same live and upcoming offers, each linking to its page. */
export function PricingDeals({ buildDay }: { buildDay: string }) {
  const { today, deals } = useDeals(buildDay);
  const list = dealsOn(today, { deals, upcoming: 3 });
  return (
    <section id="deals-offers" aria-labelledby="deals-offers-h" className="dl-pricing">
      <div className="dl-sec-head">
        <div>
          <p className="eyebrow">Deals &amp; Offers</p>
          <h2 id="deals-offers-h">Live &amp; Upcoming Offers</h2>
        </div>
        <Link href={DEALS_PATH} className="btn btn-ghost">See All Offers <Icon name="arrow" className="h-4 w-4" /></Link>
      </div>
      {list.length ? (
        <ul className="dl-grid is-3">{list.map((d) => <li key={d.slug}><DealCard deal={d} /></li>)}</ul>
      ) : (
        <p className="dl-empty-line">No offers are running right now.</p>
      )}
    </section>
  );
}
