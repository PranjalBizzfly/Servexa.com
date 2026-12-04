import Link from "next/link";
import { Breadcrumbs, pageMeta } from "@/components/Seo";
import CountryTable from "@/components/launch/CountryTable";
import { Band, Section } from "@/components/launch/Parts";
import PointerGlow from "@/components/launch/PointerGlow";
import Typed from "@/components/launch/Typed";
import { COUNTRIES, DISCOUNTS_APPROVED, GDP_SOURCE, TIERS, discountLabel } from "@/content/fair-price";
import "../../launch.css";

export const metadata = pageMeta("/pricing/fair-price-guarantee", "Fair Price Guarantee | Servexa", "A proposed country-based pricing policy for Servexa, linked to World Bank GDP per capita.");

const RULES = [
  ["Eligible countries", "Eligibility follows the tier of the business's primary country. Standard tier countries pay the standard price."],
  ["Business size", "Any size limit is still to be decided."],
  ["Country verification", "The primary country must be verified before any rate applies."],
  ["Billing and payment", "The billing details and payment method should match the verified country."],
  ["Monthly and annual billing", "How a rate applies to each billing period is still to be confirmed."],
  ["Validity and changes", "Rates and tiers may be reviewed when the published data or this policy changes."],
  ["Combining offers", "Whether a country rate can be combined with other offers is still to be decided."],
  ["Fair use", "Giving false country information may end eligibility."],
];

const STEPS = ["Find your country in the table", "Check your tier", "Contact the sales team", "Share your business's primary country", "Provide the verification requested", "Wait for written confirmation of any rate"];

export default function FairPrice() {
  const counts = TIERS.map((t) => ({ ...t, n: COUNTRIES.filter((c) => c.tier === t.id).length }));
  const withData = COUNTRIES.filter((c) => c.gdp !== null).length;
  return (
    <>
      <PointerGlow />
      <div className="launch-hero">
        <span className="orb -left-10 top-10" aria-hidden="true" />
        <span className="orb bottom-0 right-10" aria-hidden="true" />
        <div className="wrap relative grid items-center gap-10 py-16 lg:grid-cols-2">
          <div>
            <Breadcrumbs items={[{ name: "Pricing", href: "/pricing" }, { name: "Fair Price Guarantee", href: "/pricing/fair-price-guarantee" }]} />
            <h1 className="mt-6 text-4xl font-extrabold md:text-6xl"><Typed text="Fair Price" accent="Guarantee" /></h1>
            <p className="mt-5 text-lg text-muted">A country-based pricing approach, linked to each country&apos;s GDP per capita.</p>
            {!DISCOUNTS_APPROVED && <p className="mt-4 rounded-xl border border-line p-4 text-sm font-semibold">Draft policy. Rates and rules are not yet approved, and no discount can be claimed from this page.</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#countries" className="btn btn-primary">Find Your Country</a>
              <Link href="/pricing" className="btn btn-ghost">View Plans</Link>
            </div>
            <p className="mt-5 text-sm text-muted">{COUNTRIES.length} countries and economies listed, {withData} with a GDP figure.</p>
          </div>
          <div className="card tilt-in p-6">
            <h2 className="font-bold">Countries by tier</h2>
            {counts.map((t) => (
              <div key={t.id} className="mt-4">
                <p className="flex justify-between text-sm"><span>{t.name}</span><span className="text-muted">{t.n}</span></p>
                <div className="mt-1 h-2 rounded-full bg-line"><div className="bar-fill h-full rounded-full bg-accent" style={{ width: `${(t.n / COUNTRIES.length) * 100}%` }} /></div>
              </div>
            ))}
            <p className="mt-5 text-xs text-muted">Source: {GDP_SOURCE.source}. Updated by the source {GDP_SOURCE.updated}, saved {GDP_SOURCE.retrieved}.</p>
          </div>
        </div>
      </div>

      <Section label="How it works" title="One country, one tier" text="The tier comes from the business's primary country and its GDP per capita. It is verified before it applies. The bands below are proposed.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {counts.map((t) => <div key={t.id} className="card p-5"><h3 className="font-bold">{t.name}</h3><p className="mt-2 text-sm text-muted">{t.band}</p><p className="mt-3 text-sm font-bold text-accent2">{discountLabel(t)}</p></div>)}
        </div>
      </Section>

      <Section label="Draft rules" title="Eligibility and rules" text="Proposed wording, awaiting approval and legal review.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RULES.map(([t, d]) => <div key={t} className="card p-5"><h3 className="font-bold">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p></div>)}
        </div>
      </Section>

      <Section label="Apply" title="How to apply">
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => <li key={s} className="card p-5"><span className="icon-chip font-extrabold">{i + 1}</span><h3 className="mt-3 font-bold">{s}</h3></li>)}
        </ol>
      </Section>

      <Section id="countries" label="Countries" title="Discount per country">
        <CountryTable />
      </Section>

      <Band title="Questions about your country?" text="Ask the sales team what is available today." primary={["Contact sales", "/company/contact-sales"]} />
    </>
  );
}
