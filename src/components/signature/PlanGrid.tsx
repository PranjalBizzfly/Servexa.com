"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Plan } from "@/content/plans";
import "./signature.css";

/*
 * Plan cards, with the pricing page's "value and decision" motion when roll is on:
 *  - prices roll up into place character by character, like an odometer, when the cards come into view and
 *    whenever the billing period changes;
 *  - a sliding pill toggle switches Monthly / Annual. It appears only once at least one plan has an annual price
 *    in src/content/plans.ts (none is published yet), so the page never offers a choice that changes nothing.
 * The Pro card's slow border shimmer lives in card-motion.css.
 */
const ROWS: { key: "features" | "limits" | "tools" | "support"; label: string }[] = [
  { key: "features", label: "Key Features" },
  { key: "limits", label: "Usage Limits" },
  { key: "tools", label: "Included Tools" },
  { key: "support", label: "Support And Extras" },
];
type Billing = "monthly" | "annual";

function Odometer({ text }: { text: string }) {
  return (
    <span className="od" aria-label={text} key={text}>
      {[...text].map((ch, i) => <span key={i} className="od-ch" aria-hidden="true" style={{ "--i": i } as React.CSSProperties}><span>{ch === " " ? "\u00a0" : ch}</span></span>)}
    </span>
  );
}

function Card({ plan, billing, roll }: { plan: Plan; billing: Billing; roll: boolean }) {
  const rows = ROWS.filter((r) => plan[r.key].length > 0);
  const external = plan.cta.href.startsWith("http");
  const cls = `btn mt-auto w-full justify-center ${plan.recommended ? "btn-primary" : "btn-ghost"}`;
  const annual = billing === "annual" && plan.annualPrice;
  const price = annual ? plan.annualPrice! : plan.price;
  const period = annual ? plan.annualPeriod : plan.period;
  return (
    <article className={`card relative flex w-full flex-col p-6 text-left ${plan.recommended ? "ring-2 ring-accent" : ""}`} aria-labelledby={`plan-${plan.id}`}>
      {plan.recommended && <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-0.5 text-xs font-bold text-white">Recommended</span>}
      <h3 id={`plan-${plan.id}`} className="text-xs font-bold uppercase tracking-[0.12em] !text-accent2">{plan.name} Plan</h3>
      <p className="mt-3">
        <span className={`font-extrabold tracking-tight ${price ? "text-3xl" : "text-xl text-muted"}`}>{roll ? <Odometer text={price ?? "Price To Be Confirmed"} /> : price ?? "Price To Be Confirmed"}</span>
        {price && period && <span className="ml-1 text-sm text-muted">{period}</span>}
      </p>
      {plan.summary && <p className="mt-2 text-sm text-muted">{plan.summary}</p>}
      <div className="mt-5 flex-1 border-t border-line pt-5">
        {rows.length ? rows.map((r) => (
          <div key={r.key} className="mb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">{r.label}</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {plan[r.key].map((f) => <li key={f} className="flex gap-2"><span aria-hidden="true" className="text-accent2">✓</span>{f}</li>)}
            </ul>
          </div>
        )) : (
          <p className="text-sm text-muted">Features, usage limits and support for this plan have not been published yet.</p>
        )}
      </div>
      <div className="mt-6">
        {external ? <a href={plan.cta.href} className={cls}>{plan.cta.label}</a> : <Link href={plan.cta.href} className={cls}>{plan.cta.label}</Link>}
      </div>
    </article>
  );
}

export default function PlanGrid({ plans, roll = false, className = "" }: { plans: Plan[]; roll?: boolean; className?: string }) {
  const [billing, setBilling] = useState<Billing>("monthly");
  const grid = useRef<HTMLDivElement>(null);
  const hasAnnual = plans.some((p) => p.annualPrice);
  useEffect(() => {
    const el = grid.current;
    if (!roll || !el || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    el.classList.add("is-armed");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [roll]);
  return (
    <div ref={grid} className={`pg ${roll ? "is-roll" : ""}`}>
      {hasAnnual && (
        <div className="pg-toggle" role="radiogroup" aria-label="Billing period" data-billing={billing}>
          <span className="pg-thumb" aria-hidden="true" />
          {(["monthly", "annual"] as Billing[]).map((b) => (
            <button key={b} type="button" role="radio" aria-checked={billing === b} onClick={() => setBilling(b)}>{b === "monthly" ? "Monthly" : "Annual"}</button>
          ))}
        </div>
      )}
      <ul className={`grid gap-5 md:grid-cols-3 ${className}`}>
        {plans.map((p) => <li key={p.id} id={`plan-card-${p.id}`} className="flex"><Card plan={p} billing={billing} roll={roll} /></li>)}
      </ul>
    </div>
  );
}
