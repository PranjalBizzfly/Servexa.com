import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { CORP, CORP_CALL, CORP_FACT, type CorpPage } from "@/content/corporate";
import { SITE } from "@/content/pages";
import { resolve } from "@/lib/links";
import { Hero, Related, Cta } from "./PageView";
import Extra from "./Extra";
import ContactForm from "./ContactForm";
import { corpCopy } from "@/lib/corporate-copy";

export function corpLead(p: CorpPage) {
  const list = `${p.covers.slice(0, -1).join(", ")} and ${p.covers[p.covers.length - 1]}`;
  return p.today ? `${p.label} at Servexa: ${list}.` : `This page is reserved for Servexa's ${list}. Nothing has been published here yet.`;
}

export default function CorporateView({ page }: { page: CorpPage }) {
  const siblings = CORP.filter((p) => p.group === page.group && p.slug !== page.slug).slice(0, 8);
  const capabilities = page.related.map(resolve).filter((l) => l !== null);
  const topic = page.label.toLowerCase();
  // Sensitive reporting pages must never steer people to the sales booking page.
  const sensitive = page.key.startsWith("speak-up") || page.key === "feedback/complaints" || page.key === "trust/responsible-disclosure";
  const warning = "No reporting channel is available through this website yet, and nothing can be submitted here. Do not send confidential or sensitive details through the sales booking page. Use a channel your organization or local authority provides.";
  const status = sensitive ? warning : page.today || `Servexa has not published ${topic} information. We would rather leave this open than show details that have not been confirmed. If you need it now, ask the team directly.`;
  const copy = page.today ? undefined : corpCopy(page.key);
  return (
    <>
      <Hero items={page.covers.map((c) => c.charAt(0).toUpperCase() + c.slice(1))} eyebrow={page.group} h1={page.label} lead={corpLead(page)} icon="info" crumbs={[...CORP.filter((p) => page.key.startsWith(`${p.key}/`)).map((p) => ({ name: p.label, href: `/${p.slug}` })), { name: page.label, href: `/${page.slug}` }]} />
      <div className="bands">
        <section aria-labelledby="today">
          <h2 id="today">{page.today ? "What Is Available Today" : "Current Status"}</h2>
          <p>{status}</p>
        </section>
        {page.key === "pricing" && (
          <p><Link href="/pricing/fair-price-guarantee" className="btn btn-ghost">Fair Price Guarantee</Link></p>
        )}
        {(page.key.startsWith("contact/") || page.key === "support/contact") && <ContactForm />}
        <section aria-labelledby="covers">
          <h2 id="covers">{page.today ? "What This Page Covers" : "Understanding The Topics"}</h2>
          {copy && <p>{copy.intro} This is general guidance, not a statement about Servexa.</p>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {page.covers.map((c, i) => (
              <div key={c} className="card p-6">
                <h3 className="font-semibold">{T(c)}</h3>
                <p className="mt-2 text-sm text-muted">{page.today ? `Part of ${topic} at Servexa.` : copy?.topics[i] ?? "Not yet published."}</p>
              </div>
            ))}
          </div>
        </section>
        {copy && <Extra entry={{ sections: copy.sections }} />}
        <section aria-labelledby="about-servexa">
          <h2 id="about-servexa">About Servexa</h2>
          <p>{CORP_FACT} It helps teams receive, route, track and resolve requests from one place.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {capabilities.map((l) => (
              <Link key={l.href} href={l.href} className="card p-6">
                <h3 className="font-semibold">{T(l.label)}</h3>
                <p className="mt-2 text-sm text-muted">{l.blurb}</p>
              </Link>
            ))}
          </div>
        </section>
        <Extra
          entry={{
            faq: [
              ...(copy?.faq ?? []),
              { q: `Is ${topic} information available?`, a: sensitive ? warning : page.today || "Not yet. Nothing has been published on this page." },
              { q: sensitive ? "Can I submit a report here?" : "How do I ask the Servexa team a question?", a: sensitive ? warning : CORP_CALL },
              { q: "Where can I learn about the product?", a: "The platform, feature and product guide pages on this site describe how Servexa works." },
            ],
          }}
        />
        <section aria-labelledby="more-in-group">
          <h2 id="more-in-group">More In {T(page.group)}</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {siblings.map((p) => <Link key={p.slug} href={`/${p.slug}`} className="chip">{T(p.label)}</Link>)}
            {!sensitive && <a href={SITE.app.bookCall} className="chip">Book A Call</a>}
          </div>
        </section>
        <Related slugs={["platform", "features", "product"]} />
      </div>
      <Cta />
    </>
  );
}
