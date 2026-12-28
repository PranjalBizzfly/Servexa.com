import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { CORP, CORP_CALL, CORP_FACT, type CorpPage } from "@/content/corporate";
import { SITE } from "@/content/pages";
import { resolve } from "@/lib/links";
import { Hero, Related, Cta } from "./PageView";
import Extra from "./Extra";
import ContactForm from "./ContactForm";
import PricingPlans from "./PricingPlans";
import { PricingDeals } from "./deals/DealWidgets";
import FairPricing from "./FairPricing";
import { todayIn } from "@/lib/deals";
import { corpCopy } from "@/lib/corporate-copy";
import { Callout, IconList, Rows, Sec, Prose } from "./Flow";

export function corpLead(p: CorpPage) {
  const list = `${p.covers.slice(0, -1).join(", ")} and ${p.covers[p.covers.length - 1]}`;
  return p.today ? `${p.label} at Frubia: ${list}.` : `This page is reserved for Frubia's ${list}. Nothing has been published here yet.`;
}

export default function CorporateView({ page }: { page: CorpPage }) {
  const siblings = CORP.filter((p) => p.group === page.group && p.slug !== page.slug).slice(0, 8);
  const capabilities = page.related.map(resolve).filter((l) => l !== null);
  const topic = page.label.toLowerCase();
  // Sensitive reporting pages must never steer people to the sales booking page.
  const sensitive = page.key.startsWith("speak-up") || page.key === "feedback/complaints" || page.key === "trust/responsible-disclosure";
  const warning = "No reporting channel is available through this website yet, and nothing can be submitted here. Do not send confidential or sensitive details through the sales booking page. Use a channel your organization or local authority provides.";
  const status = sensitive ? warning : page.today || `Frubia has not published ${topic} information. We would rather leave this open than show details that have not been confirmed. If you need it now, ask the team directly.`;
  const copy = page.today ? undefined : corpCopy(page.key);
  return (
    <>
      <Hero items={page.covers.map((c) => c.charAt(0).toUpperCase() + c.slice(1))} eyebrow={page.group} h1={page.label} lead={corpLead(page)} icon="info" crumbs={[...CORP.filter((p) => page.key.startsWith(`${p.key}/`)).map((p) => ({ name: p.label, href: `/${p.slug}` })), { name: page.label, href: `/${page.slug}` }]} />
      <div className="flow">
        {/* What is true today comes first, as a highlighted statement. */}
        <Callout id="today" title={page.today ? "What Is Available Today" : "Current Status"} text={status} icon={sensitive ? "shield" : page.today ? "check" : "info"} />
        {/* The plans come right after the status on the pricing pages (they also link the Fair Price Guarantee). */}
        {(page.key === "pricing" || page.key === "pricing/free-plan") && <PricingPlans claim={page.key === "pricing"} roll />}
        {/* Fair & Transparent Pricing sits directly under the plan cards, as on linkit.gg. */}
        {page.key === "pricing" && <FairPricing />}
        {/* Offers come straight after the plans and their Fair Price Guarantee line. */}
        {page.key === "pricing" && <PricingDeals buildDay={todayIn()} />}
        {(page.key.startsWith("contact/") || page.key === "support/contact") && <ContactForm kind={page.key === "support/contact" ? "support" : page.key === "contact/sales" ? "inquiry" : "contact"} />}
        <Sec id="covers" title={page.today ? "What This Page Covers" : "Understanding The Topics"} intro={copy ? `${copy.intro} This is general guidance, not a statement about Frubia.` : undefined}>
          <IconList cols={page.covers.length >= 4 ? 4 : 3} icon="layers" items={page.covers.map((c, i) => ({ title: c, text: page.today ? `Part of ${topic} at Frubia.` : copy?.topics[i] ?? "Not yet published." }))} />
        </Sec>
        {copy && <Extra entry={{ sections: copy.sections }} start={1} />}
        <Sec id="about-frubia" title="About Frubia" split tint>
          <Prose paras={[`${CORP_FACT} It helps teams receive, route, track and resolve requests from one place.`]} lead />
          <Rows items={capabilities.map((l) => ({ title: l.label, text: l.blurb, href: l.href }))} />
        </Sec>
        <Extra
          entry={{
            faq: [
              ...(copy?.faq ?? []),
              { q: `Is ${topic} information available?`, a: sensitive ? warning : page.today || "Not yet. Nothing has been published on this page." },
              { q: sensitive ? "Can I submit a report here?" : "How do I ask the Frubia team a question?", a: sensitive ? warning : CORP_CALL },
              { q: "Where can I learn about the product?", a: "The platform, feature and product guide pages on this site describe how Frubia works." },
            ],
          }}
        />
        <Sec id="more-in-group" title={`More In ${T(page.group)}`} center>
          <div className="flex flex-wrap justify-center gap-3">
            {siblings.map((p) => <Link key={p.slug} href={`/${p.slug}`} className="chip">{T(p.label)}</Link>)}
            {!sensitive && <a href={SITE.app.bookCall} className="chip">Book A Call</a>}
          </div>
        </Sec>
        <Related slugs={["platform", "features", "product"]} />
      </div>
      <Cta />
    </>
  );
}
