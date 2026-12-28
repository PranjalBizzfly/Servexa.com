import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DealCta, DealStatus, RelatedDeals, SampleTag } from "@/components/deals/DealWidgets";
import { FlipCard, ScrollDepth } from "@/components/deals/motion";
import VoucherArt from "@/components/deals/VoucherArt";
import Icon from "@/components/Icon";
import { Breadcrumbs, JsonLd, breadcrumbLd, pageMeta } from "@/components/Seo";
import { DEALS, type Deal, type Window } from "@/content/deals";
import { PAGES, SITE } from "@/content/pages";
import { PLANS } from "@/content/plans";
import { dealHref, DEALS_PATH, todayIn } from "@/lib/deals";
import { trim } from "@/lib/guide";
import { canonical } from "@/lib/links";
import { getDeal } from "@/lib/offers";
import "@/components/deals/deals.css";

// One page per offer: /pricing/deals_and_offers/<offer_slug>. Pages for the deals in src/content/deals.ts are built
// ahead; once the offers API is configured, a slug it adds is rendered on its first visit (dynamicParams).
export function generateStaticParams() {
  return DEALS.map((d) => ({ offer_slug: d.slug }));
}

type Props = PageProps<"/pricing/deals_and_offers/[offer_slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const deal = await getDeal((await params).offer_slug);
  // notFound here, before the page streams, so an unknown slug answers with a real 404 status
  if (!deal) notFound();
  return pageMeta(dealHref(deal.slug), `${deal.title}: ${deal.terms.discount}${deal.sample ? " (Sample)" : ""} | Frubia`, trim(`${deal.valueProp} ${deal.summary}`, 155));
}

/** The deal's windows from last year to three years ahead, so a page built today stays right for years. */
const windowsFor = (deal: Deal): Window[] => {
  const y = new Date().getUTCFullYear();
  return [y - 1, y, y + 1, y + 2, y + 3].map((n) => deal.window(n));
};

/** Feature pages that exist on this site, for the "what you get" grid. */
const BENEFITS = PAGES.filter((p) => p.group === "features").slice(0, 6);

export default async function OfferPage({ params }: Props) {
  const deal = await getDeal((await params).offer_slug);
  if (!deal) notFound();
  const t = deal.terms;
  const plan = PLANS.find((p) => p.id === t.plan);
  const windows = windowsFor(deal);
  const buildDay = todayIn();
  const url = canonical(dealHref(deal.slug));
  const crumbs = [{ name: "Pricing", href: "/pricing" }, { name: "Deals & Offers", href: DEALS_PATH }, { name: deal.title, href: dealHref(deal.slug) }];

  const flips = [
    { label: "Discount", front: t.discount, back: <>{t.discount} on the {plan?.name ?? t.plan} plan.{t.code && <> Code <code className="dl-code">{t.code}</code>.</>}</> },
    { label: "Billing cycle", front: t.billing.split(":")[0], back: t.billing },
    { label: "Eligibility", front: "Who can claim", back: t.eligibility },
    { label: "Verification", front: "How it is checked", back: t.verification },
  ];

  return (
    <div className={`dl-page dl-theme-${deal.art}`}>
      {/* Hero: status and countdown, value, CTA, and a voucher that tilts with the pointer */}
      <section className="dl-hero" aria-labelledby="dl-h">
        <div className="wrap dl-hero-grid">
          <div>
            <Breadcrumbs items={crumbs} ld={false} />
            <p className="eyebrow mt-8">{deal.badge} offer</p>
            <h1 id="dl-h" className="dl-h1">{deal.title}</h1>
            <p className="dl-lead">{deal.valueProp}</p>
            <DealStatus windows={windows} buildDay={buildDay} />
            <DealCta windows={windows} buildDay={buildDay} slug={deal.slug} plan={t.plan} code={t.code} />
          </div>
          <div className="dl-voucher-wrap">
            <div className="dl-voucher">
              <span className="dl-card-sheen" aria-hidden="true" />
              <VoucherArt art={deal.art} className="dl-voucher-art" />
              <div className="dl-voucher-text">
                <span className="dl-voucher-perk">{t.discount}</span>
                <span className="dl-voucher-plan">{plan?.name ?? t.plan} plan · {t.billing.split(":")[0]}</span>
                {t.code && <span className="dl-voucher-code"><small>Code</small> <code>{t.code}</code></span>}
                {deal.sample && <SampleTag />}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap dl-body">
        {deal.sample && (
          <p className="dl-notice" role="note"><SampleTag /> The discount, code and conditions on this page are samples until {SITE.name} publishes approved offer terms.</p>
        )}

        {/* Terms and eligibility: headline on the front, the exact wording on the back */}
        <section aria-labelledby="dl-terms-h" className="dl-sec">
          <div className="dl-sec-head"><h2 id="dl-terms-h">Terms &amp; Eligibility</h2><p>Press a card to see the exact terms.</p></div>
          <ul className="dl-flips is-4">
            {flips.map((f) => (
              <li key={f.label}>
                <FlipCard
                  label={f.label}
                  front={<><small>{f.label}</small><b>{f.front}</b><span className="dl-flip-hint">Exact terms <Icon name="arrow" className="h-3.5 w-3.5" /></span></>}
                  back={<><small>{f.label}</small><span>{f.back}</span></>}
                />
              </li>
            ))}
          </ul>
          {t.conditions.length > 0 && (
            <ul className="dl-conditions" aria-label="Conditions">
              {t.conditions.map((c) => <li key={c}><Icon name="check" className="h-4 w-4" />{c}</li>)}
            </ul>
          )}
        </section>

        {/* Redemption: layered tickets that separate as you scroll, and stack again on the way back */}
        {deal.steps.length > 0 && (
          <section aria-labelledby="dl-steps-h" className="dl-sec">
            <div className="dl-sec-head"><h2 id="dl-steps-h">How To Redeem</h2></div>
            <ScrollDepth as="ol" className="dl-steps">
              {deal.steps.map((s, i) => (
                <li key={s.title} className="dl-step" style={{ "--i": i } as React.CSSProperties}>
                  <span className="dl-step-n">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ScrollDepth>
          </section>
        )}

        {/* What the plan gives you: real feature pages of this site */}
        <section aria-labelledby="dl-benefits-h" className="dl-sec">
          <div className="dl-sec-head"><h2 id="dl-benefits-h">What You Get With {SITE.name}</h2><p>The offer applies to the {plan?.name ?? t.plan} plan. Every plan runs on the same workspace.</p></div>
          <ul className="dl-benefits">
            {BENEFITS.map((b) => (
              <li key={b.slug}>
                <Link href={`/${b.slug}`} className="dl-benefit">
                  <span className="dl-benefit-ic"><Icon name={b.icon ?? "layers"} className="h-5 w-5" /></span>
                  <b>{b.label}</b>
                  <span>{b.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Plan tie-in: standard terms against the offer's terms */}
        <section aria-labelledby="dl-compare-h" className="dl-sec">
          <div className="dl-sec-head"><h2 id="dl-compare-h">{plan?.name ?? t.plan} Plan: Standard vs {deal.title}</h2></div>
          <div className="dl-table-wrap">
            <table className="dl-table">
              <thead><tr><th scope="col"><span className="sr-only">Term</span></th><th scope="col">Standard {plan?.name}</th><th scope="col">With this offer{deal.sample && <> <SampleTag /></>}</th></tr></thead>
              <tbody>
                <tr><th scope="row">Price</th><td>{plan?.price ?? "Not published yet"}</td><td>{t.discount}</td></tr>
                <tr><th scope="row">Billing</th><td>Standard billing</td><td>{t.billing}</td></tr>
                <tr><th scope="row">Code</th><td>None</td><td>{t.code ? <code className="dl-code">{t.code}</code> : "Not needed"}</td></tr>
                <tr><th scope="row">Who can use it</th><td>Any workspace</td><td>{t.eligibility}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="dl-small"><Link href="/pricing#plans" className="dl-link">Compare all plans <Icon name="arrow" className="h-4 w-4" /></Link></p>
        </section>

        {deal.guidance.length > 0 && (
          <section aria-labelledby="dl-guide-h" className="dl-sec">
            <div className="dl-sec-head"><h2 id="dl-guide-h">Before You Claim</h2></div>
            <div className="dl-guides">
              {deal.guidance.map((g) => (
                <div key={g.title} className="dl-guide">
                  <h3>{g.title}</h3>
                  {g.body.map((p) => <p key={p}>{p}</p>)}
                </div>
              ))}
            </div>
          </section>
        )}

        {deal.faq.length > 0 && (
          <section aria-labelledby="dl-faq-h" className="dl-sec">
            <div className="dl-sec-head"><h2 id="dl-faq-h">Questions</h2></div>
            <div className="dl-faq">
              {deal.faq.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}<Icon name="chevron" className="h-4 w-4" /></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <section className="dl-banner" aria-labelledby="dl-cta-h">
          <div>
            <h2 id="dl-cta-h">{deal.title}: {t.discount}</h2>
            <p>{deal.summary}</p>
          </div>
          <DealCta windows={windows} buildDay={buildDay} slug={deal.slug} plan={t.plan} code={t.code} size="sm" />
        </section>

        <RelatedDeals current={deal.slug} buildDay={buildDay} />
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { ...breadcrumbLd(crumbs), "@id": `${url}#breadcrumb` },
            { "@type": "WebPage", "@id": url, url, name: deal.title, description: deal.summary, breadcrumb: { "@id": `${url}#breadcrumb` }, isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url } },
          ],
        }}
      />
    </div>
  );
}
