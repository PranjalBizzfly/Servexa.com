import Link from "next/link";
import { toTitleCase as T } from "@/lib/title";
import { PAGES } from "@/content/pages";
import { IntakeArt, UnifiedDashboard } from "./art/Showcase";
import Icon from "./Icon";
import { IconList } from "./Flow";
import { DIRECTORY, DIRECTORY_PATH, POPULAR, USED_CATEGORIES, USED_KINDS, categoryCount, categoryIcon, categoryName } from "@/content/integrations-directory";
import { OVERVIEW } from "@/content/api-integration";
import "./integrations-band.css";

/* Home page sections that the copied landing sections do not cover. Every line restates a product page on this site. */

const reports = PAGES.find((p) => p.key === "features/reports-analytics");
const sla = PAGES.find((p) => p.key === "features/sla-management");
const ratings = PAGES.find((p) => p.key === "features/customer-ratings");


/** Dashboard and analytics preview: the hero's dashboard, large, beside what Frubia reports on. */
export function DashboardPreview() {
  const cards = reports?.sections[0].cards ?? [];
  return (
    <div className="flow">
      {/* Split screen: the live-looking dashboard beside what it reports on. */}
      <section id="dashboard" aria-labelledby="dashboard-h" className="fl reveal-scroll">
        <header className="fl-head fl-center">
          <span className="fl-kicker">Dashboard And Analytics</span>
          <h2 id="dashboard-h">{T("See how support is performing")}</h2>
          <p className="fl-intro">{reports?.lead ?? ""}</p>
        </header>
        {/* a full-width product shot, then what it reports on */}
        <div className="mt-10 grid gap-10">
          {/* its own picture: the hero shows a different screen */}
          <UnifiedDashboard />
          <IconList cols={4} icon="chart" items={[...cards, ...(sla ? [{ title: sla.label, text: sla.lead }] : [])]} />
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {[reports, sla, ratings].filter((p) => p !== undefined).map((p) => (
            <Link key={p.slug} href={`/${p.slug}`} className="btn btn-ghost">{T(p.label)} <Icon name="arrow" className="h-4 w-4" /></Link>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Integrations: how products connect, what can be connected, and where to go next. Every count, name and line comes from
 *  the integrations directory and the API page data, so the band can never list something those pages do not. */
export function IntegrationsBand() {
  const popular = POPULAR.slice(0, 6);
  const kinds = USED_KINDS.map((k) => ({ k, n: DIRECTORY.filter((i) => i.kind === k).length }));
  return (
    <div className="flow">
      <section aria-labelledby="integrations-h" className="fl reveal-scroll">
        {/* A full-width highlighted band rather than another box. */}
        <div className="fl-band !mt-0">
          <span className="fl-callout-ic"><Icon name="plug" className="h-6 w-6" /></span>
          <div className="min-w-0 flex-1">
            <span className="fl-kicker">API &amp; Integrations</span>
            <h2 id="integrations-h">{T("Connect every product you support")}</h2>
            <p>Register each product and connect it securely with its own project API key. Tickets and feature ideas from your products then land in Frubia automatically.</p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Integrations by type">
              <li className="ib-chip"><b>{DIRECTORY.length}</b> Integrations</li>
              {kinds.map(({ k, n }) => <li key={k} className="ib-chip"><b>{n}</b> {k}</li>)}
            </ul>
          </div>
          <div className="flex min-w-0 flex-wrap gap-3 md:shrink-0">
            <Link href={DIRECTORY_PATH} className="btn btn-primary">Browse Integrations <Icon name="arrow" className="h-4 w-4" /></Link>
            <Link href="/technology-ecosystem/api" className="btn btn-ghost">API Integration</Link>
          </div>
        </div>

        <IntakeArt />

        {/* The four ways software talks to Frubia, each opening its guide topic. */}
        <h3 className="ib-h">{T("Four ways software talks to Frubia")}</h3>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OVERVIEW.map((o) => (
            <li key={o.name}>
              <Link href={o.href} className="ib-card group">
                <span className="ib-ic"><Icon name={o.icon} className="h-5 w-5" /></span>
                <strong>{o.name}</strong>
                <span className="ib-text">{o.text}</span>
                <span className="ib-more">Read more <Icon name="arrow" className="h-4 w-4" /></span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <h3 className="ib-h !mt-0">{T("Popular integrations")}</h3>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {popular.map((i) => (
                <li key={i.slug}>
                  <Link href={i.href} className="ib-card">
                    <span className="ib-badge">{i.kind}</span>
                    <strong>{i.name}</strong>
                    <span className="ib-text">{i.summary}</span>
                    <span className="ib-cat"><Icon name={categoryIcon(i.category)} className="h-4 w-4" /> {categoryName(i.category)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <aside className="min-w-0" aria-labelledby="ib-cats">
            <h3 id="ib-cats" className="ib-h !mt-0">{T("Browse by category")}</h3>
            <ul className="ib-cats mt-5">
              {USED_CATEGORIES.map((c) => (
                <li key={c.id}>
                  <Link href={`${DIRECTORY_PATH}?category=${c.id}`}>
                    <Icon name={c.icon} className="h-4 w-4 shrink-0 text-accent2" />
                    <span className="min-w-0 flex-1">{c.name}</span>
                    <span className="ib-count">{categoryCount(c.id)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="ib-ask">
              <strong>Looking for something else?</strong>
              <p>Tell us what you need to connect and we will tell you what is possible today.</p>
              <Link href="/company/contact-sales" className="ib-more">Request an integration <Icon name="arrow" className="h-4 w-4" /></Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
