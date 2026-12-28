import Link from "next/link";
import { DealsHub, SampleTag } from "@/components/deals/DealWidgets";
import { FlipCard, ScrollDepth } from "@/components/deals/motion";
import VoucherArt from "@/components/deals/VoucherArt";
import Icon from "@/components/Icon";
import { Breadcrumbs, JsonLd, breadcrumbLd, pageMeta } from "@/components/Seo";
import { SITE } from "@/content/pages";
import { dealHref, DEALS_PATH, todayIn } from "@/lib/deals";
import { canonical } from "@/lib/links";
import { loadDeals } from "@/lib/offers";
import "@/components/deals/deals.css";

// The Deals & Offers hub, inside Pricing. Every card comes from the shared deal list (src/content/deals.ts or the
// offers API) and links to its own page at /pricing/deals_and_offers/<offer_slug>.
const crumbs = [{ name: "Pricing", href: "/pricing" }, { name: "Deals & Offers", href: DEALS_PATH }];

export const metadata = pageMeta(DEALS_PATH, "Deals & Offers | Frubia Pricing", "Live and upcoming Frubia offers on the Pro plan: what each offer gives, its dates, its code and who can claim it.");

const HOW = [
  { title: "Pick a live offer", front: "Live offers can be claimed today", back: "Each offer shows its dates in IST. Upcoming offers open on their first day; until then their page shows a countdown." },
  { title: "Claim it on Pricing", front: "Claim Offer opens your plan", back: "The Pricing page opens with the offer attached and its plan highlighted. The code is kept for this browser session." },
  { title: "Confirm with sales", front: "Sales confirms before billing", back: "Signup does not apply codes automatically yet, so the sales team checks eligibility and applies the offer to your workspace." },
];

export default async function DealsAndOffersPage() {
  const deals = await loadDeals();
  const url = canonical(DEALS_PATH);
  const anySample = deals.some((d) => d.sample);
  return (
    <div className="dl-page">
      <section className="dl-hero dl-hub-hero" aria-labelledby="dl-hub-h">
        <div className="wrap dl-hero-grid">
          <div>
            <Breadcrumbs items={crumbs} ld={false} />
            <p className="eyebrow mt-8">Pricing</p>
            <h1 id="dl-hub-h" className="dl-h1">Deals &amp; Offers</h1>
            <p className="dl-lead">Every {SITE.name} offer that is live today or starting soon, each with its own page: what it gives, when it runs, its code and who can claim it.</p>
            <div className="dl-cta-row">
              <Link href="#offers" className="btn btn-primary">See The Offers <Icon name="arrow" className="h-4 w-4" /></Link>
              <Link href="/pricing#plans" className="btn btn-ghost">Compare Plans</Link>
            </div>
          </div>
          {/* layered vouchers: they fan out as the hero scrolls, and close again on the way back up */}
          <ScrollDepth className="dl-stack" as="ul" mode="leave">
            {deals.slice(0, 4).map((d, i) => (
              <li key={d.slug} className={`dl-stack-card dl-theme-${d.art}`} style={{ "--i": i } as React.CSSProperties}>
                <Link href={dealHref(d.slug)} tabIndex={-1} aria-hidden="true">
                  <VoucherArt art={d.art} />
                  <span><b>{d.terms.short}</b>{d.title}</span>
                </Link>
              </li>
            ))}
          </ScrollDepth>
        </div>
      </section>

      <div className="wrap dl-body">
        {anySample && (
          <p className="dl-notice" role="note"><SampleTag /> The discounts, codes and conditions shown are samples until {SITE.name} publishes approved offer terms.</p>
        )}
        <div id="offers" className="dl-anchor"><DealsHub buildDay={todayIn()} /></div>

        <section aria-labelledby="dl-how-h" className="dl-sec">
          <div className="dl-sec-head"><h2 id="dl-how-h">How Offers Work</h2><p>Press a card to turn it.</p></div>
          <ul className="dl-flips">
            {HOW.map((h, i) => (
              <li key={h.title}>
                <FlipCard
                  label={h.title}
                  front={<><span className="dl-step-n">{i + 1}</span><b>{h.title}</b><span>{h.front}</span><span className="dl-flip-hint">Details <Icon name="arrow" className="h-3.5 w-3.5" /></span></>}
                  back={<><b>{h.title}</b><span>{h.back}</span></>}
                />
              </li>
            ))}
          </ul>
        </section>

        <section className="dl-banner" aria-labelledby="dl-hub-cta-h">
          <div>
            <h2 id="dl-hub-cta-h">Not sure which plan fits?</h2>
            <p>Compare Free, Pro and Customised, or ask the sales team about pricing for your country.</p>
          </div>
          <div className="dl-cta-row">
            <Link href="/pricing#plans" className="btn btn-primary">Compare Plans</Link>
            <Link href="/company/contact-sales" className="btn btn-ghost">Contact Sales</Link>
          </div>
        </section>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { ...breadcrumbLd(crumbs), "@id": `${url}#breadcrumb` },
            {
              "@type": "CollectionPage", "@id": url, url, name: "Deals & Offers", breadcrumb: { "@id": `${url}#breadcrumb` },
              mainEntity: { "@type": "ItemList", numberOfItems: deals.length, itemListElement: deals.map((d, n) => ({ "@type": "ListItem", position: n + 1, name: d.title, url: canonical(dealHref(d.slug)) })) },
            },
          ],
        }}
      />
    </div>
  );
}
