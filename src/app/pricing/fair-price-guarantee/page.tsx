import Link from "next/link";
import PricingPlans from "@/components/PricingPlans";
import { PricingDeals } from "@/components/deals/DealWidgets";
import { todayIn } from "@/lib/deals";
import type { CSSProperties, ReactNode } from "react";
import { Breadcrumbs, pageMeta } from "@/components/Seo";
import CountryTable from "@/components/launch/CountryTable";
import Reveal from "@/components/launch/Reveal";
import Typed from "@/components/launch/Typed";
import { COUNTRIES, DISCOUNTS_APPROVED, GDP_SOURCE, TIERS, bandLabel, rateLabel } from "@/content/fair-price";
import { SITE } from "@/content/pages";
import "./fair-price.css";

export const metadata = pageMeta("/pricing/fair-price-guarantee", "Fair Price Guarantee | Frubia", "A proposed country-based pricing policy for Frubia, linked to World Bank GDP per capita. Rates are not yet confirmed.");

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const Icon = ({ d: path }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
);

function Heading({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: ReactNode }) {
  return (
    <div className="pp-heading" data-rv>
      <span className="lpx-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {lead && <p>{lead}</p>}
    </div>
  );
}

const GLOBE = "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20";
const SHIELD = "M9 12l2 2 4-4M12 3l7 4v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V7z";

const HOW = [
  { icon: GLOBE, title: "Based On Your Primary Country", body: "The tier follows the business's primary country, not where an individual user happens to sign in from." },
  { icon: "M3 3v18h18M7 15l4-4 3 3 5-6", title: "Linked To GDP Per Capita", body: "Each country is placed in a proposed tier using its GDP per capita, as published by the World Bank." },
  { icon: SHIELD, title: "Verified Before It Applies", body: "The primary country must be verified before any rate applies, and any rate is confirmed in writing." },
];

/** Draft wording. It must be approved by the owner, including legal review, before it is treated as policy. */
const RULES = [
  { icon: GLOBE, title: "Eligible Countries", body: "Eligibility follows the tier of the business's primary country. Countries without a published figure are reviewed individually." },
  { icon: "M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4", title: "Business Size", body: "Any limit on business size is still to be decided." },
  { icon: SHIELD, title: "Country Verification", body: "The primary country must be verified before any rate applies." },
  { icon: "M2 7h20v12H2zM2 11h20M6 15h4", title: "Billing And Payment", body: "The billing details and payment method should match the verified country." },
  { icon: "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4", title: "Monthly And Annual Billing", body: "How a rate applies to each billing period is still to be confirmed." },
  { icon: "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", title: "Validity And Changes", body: "Rates and tiers may be reviewed when the published data or this policy changes." },
  { icon: "M9 9l6 6M15 9h.01M9 15h.01M20 12l-8 8-9-9V3h8z", title: "Combining Offers", body: "Whether a country rate can be combined with other offers is still to be decided." },
  { icon: "M12 3v18M5 7h14M5 7l-3 7a4 4 0 0 0 6 0zM19 7l-3 7a4 4 0 0 0 6 0z", title: "Fair Use", body: "Giving false country information may end eligibility." },
];

const STEPS = [
  { title: "Find Your Country", body: "Look up your business's primary country in the table below." },
  { title: "Check Your Tier", body: "The table shows the proposed tier for that country." },
  { title: "Contact The Sales Team", body: "Ask the Frubia team about pricing for your country." },
  { title: "Share Your Primary Country", body: "Tell the team where your business is based." },
  { title: "Provide The Verification Requested", body: "Share the details the team asks for to verify the country." },
  { title: "Wait For Written Confirmation", body: "No rate applies until it has been confirmed to you in writing." },
];

export default function FairPrice() {
  const counts = TIERS.map((t) => ({ t, n: COUNTRIES.filter((c) => c.tier === t.id).length }));
  const withData = COUNTRIES.filter((c) => c.gdp !== null).length;
  const years = [...new Set(COUNTRIES.map((c) => c.year).filter(Boolean))].sort();
  return (
    <div className="fp-page">
      <Reveal />
      <section className="pp-hero fp-hero">
        <div className="pp-grid-bg" aria-hidden="true" />
        <div className="hero-plane pp-plane" aria-hidden="true" />
        <div className="par-slow pp-par" aria-hidden="true"><div className="pp-orb pp-orb-a" /></div>
        <div className="par-fast pp-par" aria-hidden="true"><div className="pp-orb pp-orb-b" /></div>
        <div className="lpx-container relative z-10 fp-hero-grid">
          <div>
            <Breadcrumbs items={[{ name: "Pricing", href: "/pricing" }, { name: "Fair Price Guarantee", href: "/pricing/fair-price-guarantee" }]} />
            <span className="lpx-eyebrow mt-6">Pricing Policy · Draft</span>
            <h1 className="pp-title"><Typed text="Fair Price" accent="Guarantee." accentClass="lpx-grad-text" /></h1>
            <p className="pp-lead">A proposed country-based pricing approach for {SITE.name}. Each country is placed in a tier using its GDP per capita, so pricing can reflect the economy a business operates in.</p>
            {!DISCOUNTS_APPROVED && (
              <div className="fp-notice">
                <Icon d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <p><b>Draft policy.</b> Rates and rules are not yet approved, and no discount can be claimed from this page.</p>
              </div>
            )}
            <div className="pp-hero-actions">
              <a className="lpx-btn lpx-btn-primary" href="#discounts"><span className="relative z-10">Find Your Country</span></a>
              <Link className="lpx-btn lpx-btn-ghost" href="/pricing">View Plans</Link>
            </div>
            <div className="fp-hero-stats">
              <div><b>{COUNTRIES.length}</b><span>Countries Listed</span></div>
              <div><b>{withData}</b><span>With A GDP Figure</span></div>
              <div><b>{TIERS.length - 1}</b><span>Proposed Tiers</span></div>
            </div>
          </div>

          <aside className="fp-snapshot" aria-label="Countries per proposed tier">
            <div className="fp-snapshot-head">
              <span className="fp-snapshot-dot" aria-hidden="true" />
              <b>Proposed Tiers</b>
              <small>by GDP per capita</small>
            </div>
            <ul>
              {counts.map(({ t, n }, i) => (
                <li key={t.id} data-tier={t.id}>
                  <div className="fp-snapshot-row">
                    <span className="fp-badge" data-tier={t.id}>{t.label}</span>
                    <span className="fp-snapshot-val">{t.id === "review" ? "Case by case" : rateLabel(t)}</span>
                  </div>
                  <div className="fp-bar" aria-hidden="true"><i style={{ width: `${(n / COUNTRIES.length) * 100}%`, "--i": i } as CSSProperties} /></div>
                  <small>{n} countries and economies</small>
                </li>
              ))}
            </ul>
            <p className="fp-snapshot-foot">Source: {GDP_SOURCE.source}. Figures from {years[0]} to {years[years.length - 1]}; updated by the source {GDP_SOURCE.updated}, saved {GDP_SOURCE.retrieved}.</p>
          </aside>
        </div>
      </section>

      <section className="lpx-section">
        <div className="lpx-container">
          <Heading eyebrow="How It Works" title="How Country-Based Pricing Works." lead="The tier comes from the business's primary country and its GDP per capita, and is verified before it applies. The bands below are proposed." />
          <div className="pp-cards" data-cols={3}>
            {HOW.map((c, i) => (
              <div key={c.title} className="pp-card lpx-card" data-rv style={d(i * 60)}>
                <span className="pp-card-icon"><Icon d={c.icon} /></span>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </div>
            ))}
          </div>
          <div className="fp-tiers">
            {counts.map(({ t, n }, i) => (
              <div key={t.id} className="fp-tier" data-tier={t.id} data-rv style={d(i * 60)}>
                <span className="fp-badge" data-tier={t.id}>{t.label}</span>
                <b>{t.id === "review" ? "Case by case" : rateLabel(t)}</b>
                <small>{bandLabel(t)}</small>
                <small>{n} countries and economies</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lpx-section">
        <div className="lpx-container">
          <Heading eyebrow="Eligibility · Draft" title="Eligibility And Rules." lead="Proposed wording, awaiting approval and legal review." />
          <div className="fp-rules">
            {RULES.map((r, i) => (
              <div key={r.title} className="fp-rule lpx-card" data-rv style={d((i % 4) * 50)}>
                <span className="fp-rule-check" aria-hidden="true"><Icon d={r.icon} /></span>
                <div>
                  <h3>{r.title}</h3>
                  <p>{r.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lpx-section">
        <div className="lpx-container">
          <Heading eyebrow="How To Apply" title="Six Steps To Ask About Your Rate." />
          <ol className="fp-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="fp-step lpx-card" data-rv style={d((i % 3) * 60)}>
                <span className="pp-step-n">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="fp-apply">
            <Link className="lpx-btn lpx-btn-primary" href="/company/contact-sales"><span className="relative z-10">Contact The Sales Team</span></Link>
          </div>
        </div>
      </section>

      <section className="lpx-section scroll-mt-20" id="discounts">
        <div className="lpx-container">
          <Heading eyebrow="Discount Per Country" title="Find Your Country's Tier." lead={<>Search, filter and sort all {COUNTRIES.length} countries and economies. Listed from the lowest GDP per capita to the highest.</>} />
          <CountryTable />
        </div>
      </section>

      {/* Offers come straight after the fair-pricing tiers (same section as on the Pricing page). */}
      <div className="lpx-container">
        <PricingDeals buildDay={todayIn()} />
      </div>

      <PricingPlans standalone id="fp-plans" roll />

      <section className="lpx-section">
        <div className="lpx-container">
          <div className="pp-cta" data-rv>
            <div>
              <h2>Questions About Your Country?</h2>
              <p>Ask the sales team what is available for your business today.</p>
            </div>
            <div className="pp-cta-actions">
              <Link className="lpx-btn lpx-btn-primary" href="/company/contact-sales"><span className="relative z-10">Contact Sales</span></Link>
              <a className="lpx-btn lpx-btn-ghost" href={SITE.app.signup}>Start Free</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
