import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { GROUPS, SITE, type Page, PAGES, HUBS } from "@/content/pages";
import { resolve } from "@/lib/links";
import { Breadcrumbs, JsonLd } from "./Seo";
import Icon from "./Icon";
import Extra from "./Extra";
import Scene3D from "./Scene3D";
import SplitWords from "./SplitWords";
import ContactForm from "./ContactForm";
import HeroMockup from "./HeroMockup";
import { enrichedMarketing } from "@/lib/enriched";

export function Cta({ title = "See Servexa in action", text = "Book A Call to see how Servexa can bring every product's requests into one tracked workspace." }) {
  return (
    <section className="wrap pb-12">
      <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-linear-to-r from-[#0a2f5c] to-[#0f172a] p-8 text-white md:flex-row">
        <div>
          <h2 className="text-2xl font-bold">{T(title)}</h2>
          <p className="mt-1 text-sm text-slate-300">{text}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <a href={SITE.app.bookCall} className="btn bg-white text-navy">Book A Call <Icon name="arrow" className="h-4 w-4" /></a>
          <a href={SITE.app.signup} className="btn border border-white/75">Sign Up</a>
        </div>
      </div>
    </section>
  );
}

export function Related({ slugs }: { slugs: string[] }) {
  const links = slugs.map(resolve).filter(Boolean) as NonNullable<ReturnType<typeof resolve>>[];
  if (!links.length) return null;
  return (
    <section aria-labelledby="related">
      <h2 id="related">Related Pages</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="card p-5">
            <h3 className="font-semibold text-navy">{T(l.label)}</h3>
            <p className="mt-1 line-clamp-3 text-sm text-muted">{l.blurb}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Hero({ eyebrow, h1, lead, icon, crumbs, items }: { items: string[]; eyebrow: string; h1: string; lead: string; icon: string; crumbs: { name: string; href: string }[] }) {
  // The homepage highlights the end of its headline.
  const words = T(h1).split(" ");
  const tail = words.splice(words.length > 2 ? -2 : -1).join(" ");
  return (
    <section className="page-hero relative overflow-hidden">
      <Scene3D className="scene-hero" />
      <div className="wrap grid items-center gap-10 py-12 md:grid-cols-[1fr_auto] md:py-20">
        <div className="reveal">
          <Breadcrumbs items={crumbs} />
          <span className="eyebrow mt-6"><Icon name={icon} className="h-3.5 w-3.5" />{T(eyebrow)}</span>
          <h1 className="mt-5 max-w-3xl text-balance text-4xl font-extrabold leading-[1.1] tracking-tight md:text-[3.25rem]"><SplitWords text={words.join(" ")} /> <span className="hero-accent"><SplitWords text={tail} start={words.length} /></span></h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={SITE.app.signup} className="btn btn-primary">Start Free <Icon name="arrow" className="h-4 w-4" /></a>
            <a href={SITE.app.bookCall} className="btn btn-ghost">Book A Call</a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
            {["Secure Integration", "Role Based Access", "Real-time Tracking"].map((f) => <li key={f}>✓ {f}</li>)}
          </ul>
        </div>
        <HeroMockup title={crumbs[crumbs.length - 1].name} path={crumbs[crumbs.length - 1].href} icon={icon} items={[...new Set(items)]} />
      </div>
    </section>
  );
}

export default function PageView({ page }: { page: Page }) {
  const crumbs = [
    ...(page.group === "features" ? [{ name: "Features", href: "/features" }] : []),
    ...(page.group === "roles" ? [{ name: "Teams & roles", href: "/teams-and-roles" }] : []),
    { name: page.label, href: `/${page.slug}` },
  ];
  return (
    <>
      <Hero eyebrow={GROUPS[page.group].label} h1={page.h1} lead={page.lead} icon={page.icon} crumbs={crumbs} items={page.sections.flatMap((s) => (s.cards ?? s.steps)?.map((c) => c.title) ?? [s.h2])} />
      <div className="bands">
        {page.key === "contact" && <ContactForm />}
        {page.sections.map((s) => (
          <section key={s.h2} className="reveal-scroll" aria-labelledby={`h-${s.h2.length}-${s.h2.charCodeAt(0)}`}>
            <h2 id={`h-${s.h2.length}-${s.h2.charCodeAt(0)}`}>{T(s.h2)}</h2>
            {s.intro && <p>{s.intro}</p>}
            {s.body?.map((b) => <p key={b} className="mt-4 text-lg leading-relaxed">{b}</p>)}
            {s.cards && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {s.cards.map((c) => (
                  <div key={c.title} className="card p-6">
                    <h3 className="font-semibold text-navy">{T(c.title)}</h3>
                    <p className="mt-2 text-sm text-muted">{c.text}</p>
                  </div>
                ))}
              </div>
            )}
            {s.steps && (
              <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {s.steps.map((st, i) => (
                  <li key={st.title} className="card relative p-6 pl-16">
                    <span className="absolute left-5 top-6 grid h-8 w-8 place-items-center rounded-full bg-navy text-sm font-bold text-white">{i + 1}</span>
                    <h3 className="font-semibold text-navy">{T(st.title)}</h3>
                    <p className="mt-1 text-sm text-muted">{st.text}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
        <Extra entry={enrichedMarketing(page.key)} />
        <Related slugs={page.related} />
      </div>
      <Cta />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: page.title, description: page.description, url: `${SITE.url}/${page.slug}` }} />
    </>
  );
}

export function HubView({ hubKey }: { hubKey: "features" | "roles" }) {
  const hub = HUBS[hubKey];
  const items = PAGES.filter((p) => p.group === hub.group);
  return (
    <>
      <Hero items={items.map((p) => p.label)} eyebrow={GROUPS[hub.group].label} h1={hub.h1} lead={hub.lead} icon={hubKey === "features" ? "layers" : "users"} crumbs={[{ name: hubKey === "features" ? "Features" : "Teams & roles", href: hubKey === "features" ? "/features" : "/teams-and-roles" }]} />
      <div className="bands">
      <section aria-label={`${GROUPS[hub.group].label} list`}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <Link key={p.slug} href={`/${p.slug}`} className="card group p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy/10 text-navy transition group-hover:bg-navy group-hover:text-white"><Icon name={p.icon} /></span>
              <h2 className="mt-4 text-lg font-bold text-navy">{T(p.label)}</h2>
              <p className="mt-2 text-sm text-muted">{p.lead}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent2">Learn More <Icon name="arrow" className="h-4 w-4" /></span>
            </Link>
          ))}
        </div>
      </section>
      <Extra entry={enrichedMarketing(hubKey)} />
      <Related slugs={hub.related} />
      </div>
      <Cta />
    </>
  );
}
