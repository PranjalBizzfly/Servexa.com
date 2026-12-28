import "server-only";
import { PAGES, SITE, GROUPS, hubPath, type Group } from "@/content/pages";
import { CONNECT_STEPS, CREDENTIALS, GATEWAY, OVERVIEW, PLUGIN, WEBHOOKS } from "@/content/api-integration";
import { CORP } from "@/content/corporate";
import { DEALS } from "@/content/deals";
import { dealHref, DEALS_PATH } from "@/lib/deals";
import { PLANS, PLAN_NOTE } from "@/content/plans";
import { FAQ } from "@/content/faq";
import { DIRECTORY, DIRECTORY_PATH, categoryName } from "@/content/integrations-directory";
import { MODULES } from "@/lib/guide";
import { enrichedMarketing, enrichedModule, enrichedTopic, type EEntry } from "@/lib/enriched";
import { buildIndex, type Doc, type Index } from "./search";

/**
 * The assistant's knowledge base: every passage comes from content this site already publishes, and keeps the URL
 * of the page it is on. Nothing here is written for the assistant alone.
 */

type Sec = { h2: string; intro?: string; body?: string[]; cards?: { title: string; text: string }[]; steps?: { title: string; text: string }[] };

const join = (...parts: (string | undefined | false)[]) => parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
const secText = (s: Sec) => join(s.intro, ...(s.body ?? []), ...(s.cards ?? []).map((c) => `${c.title}: ${c.text}`));
const secSteps = (s: Sec) => (s.steps?.length ? s.steps.map((x) => `${x.title}: ${x.text}`) : undefined);

function fromEntry(prefix: string, title: string, url: string, e: EEntry | undefined, out: Doc[], boost = 1) {
  e?.sections?.forEach((s, i) => out.push({ id: `${prefix}#s${i}`, title: `${title}: ${s.h2}`, url, text: secText(s), boost }));
  e?.faq?.forEach((f, i) => out.push({ id: `${prefix}#f${i}`, title: f.q, url, text: f.a, keywords: title, boost: boost * 0.95 }));
}

function collect(): Doc[] {
  const docs: Doc[] = [];

  docs.push({
    id: "site",
    title: "What is Frubia",
    url: "/",
    text: join(`${SITE.description}`, `${SITE.name} is a ${SITE.tagline.toLowerCase()}.`, ...Object.values(GROUPS).map((g) => `${g.label}: ${g.blurb}`)),
    keywords: "about overview introduction platform",
    boost: 2,
  });
  docs.push({
    id: "start",
    title: "How to get started with Frubia",
    url: SITE.app.signup,
    text: join(`Create your account on the sign-up page (${SITE.app.signup}). ${PLAN_NOTE}`, `Existing users sign in at ${SITE.app.login}.`, `To see Frubia first, book a demo at ${SITE.app.bookCall}.`),
    steps: [
      `Sign up: create your account at ${SITE.app.signup}`,
      "Register each product and connect it securely with its own project API key",
      "Tickets and feature ideas from your products then land in Frubia automatically",
      "Requests flow from Manager to Team Leader to Member, so each one has an owner",
    ],
    keywords: "get started signup sign up register trial onboarding begin create account login demo",
    boost: 1.6,
  });

  // One overview per section of the site, from its pages' own descriptions.
  // A broad "what features" question should land on the features overview; the other two only when asked directly.
  const hubs: [Group, string, string, number][] = [["features", "Frubia features", "features capabilities list overview what can do", 2.6], ["roles", "Frubia teams and roles", "roles overview", 1.2], ["platform", "The Frubia platform", "platform overview architecture", 1.2]];
  for (const [g, title, keywords, boost] of hubs) {
    const pages = PAGES.filter((p) => p.group === g);
    if (pages.length) docs.push({ id: `hub:${g}`, title, url: `/${hubPath(g)}`, text: join(GROUPS[g].blurb, `${GROUPS[g].label}: ${pages.map((p) => p.label).join(", ")}.`), keywords, boost });
  }

  // The API and developer guide page.
  const API = "/technology-ecosystem/api";
  const items = (xs: { name: string; text: string }[]) => xs.map((x) => `${x.name}: ${x.text}`);
  docs.push({ id: "api", title: "Frubia API and developer integration", url: API, text: join("Ways software connects to Frubia.", ...items(OVERVIEW)), keywords: "api developer rest integrate integration endpoint key", boost: 1.5 });
  docs.push({ id: "api:connect", title: "How to connect a product to Frubia", url: API, text: join("Connecting one of your products, in order.", ...items(CONNECT_STEPS)), steps: CONNECT_STEPS.map((x) => `${x.name}: ${x.text}`), keywords: "connect product application register setup integrate api key", boost: 1.5 });
  docs.push({ id: "api:keys", title: "API keys and credentials", url: API, text: join(...items(CREDENTIALS)), keywords: "api key credentials token secret", boost: 1.3 });
  docs.push({ id: "api:webhooks", title: "Webhooks", url: API, text: join(...items(WEBHOOKS)), keywords: "webhook webhooks events outbound signing", boost: 1.5 });
  docs.push({ id: "api:plugin", title: "Claude plugin", url: API, text: join(...items(PLUGIN)), keywords: "claude plugin ai developer", boost: 1.2 });
  docs.push({ id: "api:gateway", title: "Data platform gateway", url: API, text: join(...items(GATEWAY)), keywords: "data platform gateway central", boost: 1.1 });

  FAQ.forEach((f, i) => docs.push({ id: `faq${i}`, title: f.q, url: "/", text: f.a, keywords: "faq", boost: 1.4 }));

  for (const p of PAGES) {
    const url = `/${p.slug}`;
    docs.push({ id: `page:${p.key}`, title: (p.title || p.h1).replace(/\s*\|.*$/, ""), url, text: join(p.h1, p.lead, p.description), keywords: `${p.label} ${p.group}`, boost: 1.6 });
    p.sections.forEach((s, i) => docs.push({ id: `page:${p.key}#${i}`, title: `${p.label}: ${s.h2}`, url, text: secText(s), steps: secSteps(s), keywords: p.label, boost: 1.3 }));
    fromEntry(`m:${p.key}`, p.label, url, enrichedMarketing(p.key), docs, 1.2);
  }

  for (const m of MODULES) {
    const url = `/product-guide/${m.slug}`;
    docs.push({ id: `mod:${m.slug}`, title: `${m.name} (product guide)`, url, text: join(...m.topics.map((t) => `${t.title}: ${t.text}`), ...m.minor.map((x) => `${x.title}: ${x.text}`)), keywords: `${m.name} module guide`, boost: 1.1 });
    fromEntry(`mod:${m.slug}`, m.name, url, enrichedModule(m.slug), docs, 1);
    for (const t of m.topics) {
      const turl = `${url}/${t.slug}`;
      docs.push({ id: `topic:${m.slug}/${t.slug}`, title: `${t.title} (${m.name})`, url: turl, text: t.text, keywords: m.name, boost: 0.9 });
      fromEntry(`topic:${m.slug}/${t.slug}`, `${t.title} (${m.name})`, turl, enrichedTopic(m.slug, t.slug), docs, 0.85);
    }
  }

  // Plans: only what is published. Prices and limits that are not published are said to be not published.
  docs.push({
    id: "plans",
    title: "Frubia pricing plans",
    url: "/pricing",
    text: join(
      `Frubia has ${PLANS.length} plans: ${PLANS.map((p) => p.name).join(", ")}.`,
      ...PLANS.map((p) => `${p.name} plan: ${p.price ?? "price not published yet"}${p.period ? ` ${p.period}` : ""}.${p.summary ? ` ${p.summary}` : ""}${p.features.length ? ` Includes: ${p.features.join("; ")}.` : ""}${p.limits.length ? ` Limits: ${p.limits.join("; ")}.` : ""}`),
      PLAN_NOTE,
      PLANS.every((p) => !p.features.length) && "What each plan includes and its usage limits have not been published yet.",
      "For a quote on the Customised plan, contact sales.",
    ),
    keywords: "pricing price cost plans subscription free pro customised custom enterprise trial billing",
    boost: 1.6,
  });

  for (const c of CORP) if (c.today) docs.push({ id: `corp:${c.key}`, title: c.label, url: `/${c.slug}`, text: c.today, keywords: `${c.group} ${c.covers.join(" ")}`, boost: 0.9 });

  docs.push({
    id: "integrations",
    title: "Frubia integrations directory",
    url: DIRECTORY_PATH,
    text: join(`Every way Frubia connects, ${DIRECTORY.length} entries:`, DIRECTORY.map((i) => `${i.name} (${i.kind})`).join(", ") + "."),
    keywords: "integrations connect list all directory",
    boost: 1.3,
  });
  for (const i of DIRECTORY) docs.push({ id: `int:${i.slug}`, title: `${i.name} integration`, url: i.href, text: join(i.summary, `Type: ${i.kind}. Category: ${categoryName(i.category)}.`), keywords: i.keywords, boost: 0.9 });

  // Deals & Offers: what each offer page says. Sample terms are named as samples, so they are never read as approved.
  docs.push({
    id: "deals",
    title: "Frubia Deals & Offers",
    url: DEALS_PATH,
    text: join("Frubia's seasonal offers, each with its own page and dates (IST):", DEALS.map((d) => `${d.title} (${d.badge})`).join(", ") + ".", DEALS.some((d) => d.sample) && "Their discounts, codes and conditions are samples until approved offer terms are published."),
    keywords: "deals offers discount promo code coupon sale christmas new year boxing day year-end",
    boost: 1.2,
  });
  for (const d of DEALS) docs.push({ id: `deal:${d.slug}`, title: d.title, url: dealHref(d.slug), text: join(d.summary, `${d.sample ? "Sample terms (not approved yet): " : ""}${d.terms.discount}, ${d.terms.billing}.`, `Eligibility: ${d.terms.eligibility}`), keywords: `${d.title.toLowerCase()} offer deal discount`, boost: 0.9 });

  // Drop empty passages and exact duplicates.
  const seen = new Set<string>();
  return docs.filter((d) => d.text.length > 20 && !seen.has(d.title + d.text) && seen.add(d.title + d.text));
}

let index: Index | null = null;
export function kbIndex(): Index {
  return (index ??= buildIndex(collect()));
}
