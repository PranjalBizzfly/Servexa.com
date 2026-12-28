/**
 * Integrations directory: the only place its content lives.
 *
 * Every entry points at a page that already exists on this site: a feature page from the page
 * registry (pages.ts) or a product guide module / topic (guide.generated.json). Name, summary and
 * link are read from that page; this file only adds grouping (category, kind, keywords, popular).
 * An entry whose page cannot be found is dropped, never faked. No third-party integration is
 * listed unless the product guide documents it (Google account and Meet for sales booking).
 */

import { PAGES } from "./pages";
import { getModule } from "@/lib/guide";

/** Labels supported by the site's content. No "Live" status: the owner has not confirmed one. */
export type IntegrationKind = "Built in" | "Connection" | "API" | "Developer tool";
export const KINDS: IntegrationKind[] = ["Connection", "API", "Developer tool", "Built in"];

export interface CategoryDef {
  id: string;
  name: string;
  blurb: string;
  icon: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: "connected-products", name: "Connected Products", blurb: "Your own applications, linked to Frubia with their own key.", icon: "plug" },
  { id: "live-chat", name: "Live Chat", blurb: "The chat widget your applications load for their customers.", icon: "chat" },
  { id: "webhooks-api", name: "Webhooks & API", blurb: "Addresses, keys and signed events between Frubia and an application.", icon: "bolt" },
  { id: "developer-tools", name: "Developer Tools", blurb: "The Claude plugin and integration guide for an application's developers.", icon: "code" },
  { id: "data-platforms", name: "Central Data Platforms", blurb: "Platforms such as SoftwareWatch that read data through the gateway.", icon: "database" },
  { id: "email-reports", name: "Email & Reports", blurb: "SMTP delivery, email wording and reports sent by email.", icon: "mail" },
  { id: "calendar-meetings", name: "Calendar & Meetings", blurb: "The Google account behind sales call booking.", icon: "calendar" },
  { id: "exports-logs", name: "Exports & Logs", blurb: "Taking records out of Frubia.", icon: "download" },
];

interface Meta {
  category: string;
  kind: IntegrationKind;
  keywords: string;
  audience: string;
  popular?: number;
  /** Display name when the source title is too generic to stand alone (e.g. "Connection"). */
  name?: string;
  /** For a module entry: the topic whose text is the summary (default: the first topic). */
  summaryTopic?: string;
}

/**
 * Keys: "page:<registry key>", "module:<guide module>" or "guide:<module>/<topic>".
 * Order here does not matter; the directory sorts itself.
 */
const META: Record<string, Meta> = {
  /* Connected products */
  "page:features/project-connections": { category: "connected-products", kind: "Connection", popular: 1, audience: "Administrators", keywords: "project api key connect product register application integration key" },
  "guide:integration-settings/approve-or-reject": { name: "Connection requests", category: "connected-products", kind: "Built in", audience: "Administrators", keywords: "approve reject connection request pending block bulk" },
  "guide:applications/integration-credential": { name: "Integration API key", category: "connected-products", kind: "API", audience: "Administrators", keywords: "api key credential credentials email regenerate revoke masked" },
  "guide:applications/connection-information": { name: "Base URL and widget address", category: "connected-products", kind: "Connection", audience: "Application developers", keywords: "base url endpoint widget address copy connection" },
  "guide:applications/public-issue-reporting": { category: "connected-products", kind: "API", audience: "Application developers", keywords: "public code sign-in sign-up problems report visitors regenerate" },

  /* Live chat */
  "page:features/live-chat": { category: "live-chat", kind: "Connection", popular: 2, audience: "Support teams", keywords: "chat in-app customers agents conversation widget rating" },
  "guide:integration-settings/chat-widget-url": { name: "Chat widget script", category: "live-chat", kind: "Connection", audience: "Administrators", keywords: "servexa-chat-widget.js widget url script web host chat" },
  "guide:integration-settings/test-widget-url": { name: "Chat widget check", category: "live-chat", kind: "Built in", audience: "Administrators", keywords: "test verify widget url chat" },

  /* Webhooks & API */
  "guide:applications/outbound-webhook": { category: "webhooks-api", kind: "API", popular: 3, audience: "Application developers", keywords: "webhook event callback status change ticket feature suggestion" },
  "guide:applications/signing-secret": { name: "Webhook signing secret", category: "webhooks-api", kind: "API", audience: "Application developers", keywords: "webhook signature signed secret verify rotate" },
  "guide:applications/event-delivery-log": { name: "Webhook delivery log", category: "webhooks-api", kind: "Built in", audience: "Administrators", keywords: "webhook delivery log retry failed attempts events" },
  "guide:integration-settings/frubia-api-address": { category: "webhooks-api", kind: "API", audience: "Administrators", keywords: "api address base url https endpoint server" },

  /* Developer tools */
  "module:claude-plugin-guide": { name: "Frubia Claude plugin", category: "developer-tools", kind: "Developer tool", popular: 4, audience: "Application developers", keywords: "claude plugin ai coding agent integration guide contract version repository" },
  "guide:applications/guide-token": { category: "developer-tools", kind: "API", audience: "Application developers", keywords: "guide token read-only documentation claude plugin rotate revoke" },
  "guide:claude-plugin-guide/download-latest-md": { name: "Integration guide download", category: "developer-tools", kind: "Developer tool", audience: "Application developers", keywords: "markdown md download integration guide active version" },
  "guide:claude-plugin-guide/brief-and-download": { name: "Integration brief", category: "developer-tools", kind: "Developer tool", audience: "Application developers", keywords: "brief markdown coding agent developers version changes" },
  "guide:claude-plugin-guide/check-your-own-files": { category: "developer-tools", kind: "Developer tool", audience: "Application developers", keywords: "project files contract changes browser search" },

  /* Central data platforms */
  "module:central-platforms": { name: "Central data platforms", category: "data-platforms", kind: "Connection", popular: 5, audience: "Administrators", keywords: "softwarewatch gateway data platform read keys" },
  "guide:central-platforms/keys": { name: "Data platform keys", category: "data-platforms", kind: "API", audience: "Administrators", keywords: "gateway keys limits read masked softwarewatch" },
  "guide:central-platforms/access-log": { name: "Gateway access log", category: "data-platforms", kind: "Built in", audience: "Administrators", keywords: "gateway access log calls refused platform key" },
  "guide:central-platforms/gateway-health": { category: "data-platforms", kind: "Built in", audience: "Administrators", keywords: "gateway health version deploys hourly job" },

  /* Email & reports */
  "page:features/email-notifications": { category: "email-reports", kind: "Connection", popular: 6, audience: "Administrators", keywords: "email smtp failover mail delivery notifications sounds" },
  "guide:email-delivery/add-account": { name: "SMTP accounts", category: "email-reports", kind: "Connection", audience: "Administrators", keywords: "smtp email account host port security login sender" },
  "guide:email-delivery/support-team-sender": { category: "email-reports", kind: "Built in", audience: "Administrators", keywords: "email from address reply-to sender display name support" },
  "module:email-templates": { name: "Email templates", summaryTopic: "wording", category: "email-reports", kind: "Built in", audience: "Administrators", keywords: "email template wording subject message variables" },
  "module:scheduled-reports": { name: "Scheduled reports", summaryTopic: "how-often", category: "email-reports", kind: "Built in", popular: 7, audience: "Managers", keywords: "scheduled report email daily weekly monthly recipients files" },
  "module:application-status-reports": { name: "Application status reports", summaryTopic: "application-status-report", category: "email-reports", kind: "Built in", audience: "Managers", keywords: "status report email daily activation tracking management" },

  /* Calendar & meetings */
  "guide:sales-booking/connection": { name: "Google account calendar", category: "calendar-meetings", kind: "Connection", popular: 8, audience: "Sales team", keywords: "google calendar account sales booking calls connect" },
  "guide:sales-booking/google-meet-is-not-connected": { name: "Google Meet", category: "calendar-meetings", kind: "Connection", audience: "Sales team", keywords: "google meet video call links meet now booking" },
  "guide:sales-booking/set-up": { name: "Google OAuth client set-up", category: "calendar-meetings", kind: "Connection", audience: "Administrators", keywords: "google cloud oauth client id secret redirect" },

  /* Exports & logs */
  "page:features/audit-trail": { name: "Audit log export", category: "exports-logs", kind: "Built in", audience: "Administrators", keywords: "audit log export filter history logs" },
  "guide:working-with-tables/select-rows": { name: "Table row export", category: "exports-logs", kind: "Built in", audience: "Everyone", keywords: "export rows select table bulk" },
};

export interface DirectoryItem {
  slug: string;
  href: string;
  name: string;
  summary: string;
  audience: string;
  category: string;
  kind: IntegrationKind;
  keywords: string;
  popular: number | null;
}

/** Name, summary and link of the page behind a key, or null when that page does not exist. */
function source(ref: string, meta: Meta): { name: string; summary: string; href: string } | null {
  const [type, path] = ref.split(":");
  if (type === "page") {
    const p = PAGES.find((x) => x.key === path);
    return p ? { name: p.label, summary: p.description, href: `/${p.slug}` } : null;
  }
  if (type === "module") {
    const m = getModule(path);
    const t = m && (meta.summaryTopic ? m.topics.find((x) => x.slug === meta.summaryTopic) : m.topics[0]);
    return m && t ? { name: m.name, summary: t.text, href: `/product-guide/${m.slug}` } : null;
  }
  if (type === "guide") {
    const [mod, topic] = path.split("/");
    const t = getModule(mod)?.topics.find((x) => x.slug === topic);
    return t ? { name: t.title, summary: t.text, href: `/product-guide/${mod}/${topic}` } : null;
  }
  return null;
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const DIRECTORY: DirectoryItem[] = Object.entries(META)
  .map(([ref, meta]) => {
    const src = source(ref, meta);
    if (!src) return null;
    const name = meta.name ?? src.name;
    return {
      slug: slugify(name),
      href: src.href,
      name,
      summary: src.summary,
      audience: meta.audience,
      category: meta.category,
      kind: meta.kind,
      keywords: meta.keywords.toLowerCase(),
      popular: meta.popular ?? null,
    };
  })
  .filter((x): x is DirectoryItem => x !== null)
  .sort((a, b) => a.name.localeCompare(b.name));

export const DIRECTORY_PATH = "/technology-ecosystem/integrations";

export const POPULAR = DIRECTORY.filter((i) => i.popular !== null).sort((a, b) => a.popular! - b.popular!);

export const categoryName = (id: string) => CATEGORIES.find((c) => c.id === id)?.name ?? id;
export const categoryIcon = (id: string) => CATEGORIES.find((c) => c.id === id)?.icon ?? "plug";
export const categoryCount = (id: string) => DIRECTORY.filter((i) => i.category === id).length;

/** Only categories that hold at least one entry. */
export const USED_CATEGORIES = CATEGORIES.filter((c) => categoryCount(c.id) > 0);
/** Only kinds that hold at least one entry, in KINDS order. */
export const USED_KINDS = KINDS.filter((k) => DIRECTORY.some((i) => i.kind === k));

export const letterOf = (name: string) => {
  const c = name.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : "0-9";
};
export const LETTERS = ["0-9", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")];
export const hasLetter = (l: string) => DIRECTORY.some((i) => letterOf(i.name) === l);

/** A "Looking for something else?" cell. Every href must be a route that exists. */
export interface StripCell { icon: string; title: string; text: string; href: string; cta: string }

/**
 * Everything the shared directory component shows. Plain data, so a server page can pass it to the
 * client component: the Integrations page and the API Integration page each build one.
 */
export interface DirectoryConfig {
  items: DirectoryItem[];
  /** Only categories and kinds that hold at least one item. */
  categories: CategoryDef[];
  kinds: string[];
  popular: DirectoryItem[];
  /** Offered only when they return a result (checked in the component). */
  topSearches: { label: string; q: string }[];
  /** Words for the search placeholder; kept only when they return a result. */
  examples: string[];
  /** What one entry is called: "integrations" / "Integrations". */
  noun: string;
  nounTitle: string;
  /** Appended to a category name in the "by category" list, e.g. " integrations". */
  categorySuffix: string;
  strip: StripCell[];
}

/** Search terms offered as shortcuts. The component shows only those that return a result. */
export const TOP_SEARCHES: { label: string; q: string }[] = [
  { label: "Webhook integrations", q: "webhook" },
  { label: "Email integrations", q: "email" },
  { label: "API keys", q: "key" },
  { label: "Chat widget", q: "widget" },
  { label: "Google integrations", q: "google" },
  { label: "Claude plugin", q: "claude" },
  { label: "SMTP email delivery", q: "smtp" },
  { label: "SoftwareWatch gateway", q: "softwarewatch" },
  { label: "Data exports", q: "export" },
  { label: "Scheduled reports", q: "report" },
];

export const INTEGRATIONS_CONFIG: DirectoryConfig = {
  items: DIRECTORY,
  categories: USED_CATEGORIES,
  kinds: USED_KINDS,
  popular: POPULAR,
  topSearches: TOP_SEARCHES,
  examples: ["Webhook", "SMTP", "Google Meet", "Claude"],
  noun: "integrations",
  nounTitle: "Integrations",
  categorySuffix: " integrations",
  strip: [
    { icon: "phone", title: "Request an integration", text: "Tell the team what you need connected.", href: "/company/contact-sales", cta: "Contact sales" },
    { icon: "code", title: "Build on the API", text: "How connected products and data platforms use keys.", href: "/technology-ecosystem/api", cta: "API overview" },
    { icon: "layers", title: "See what Frubia does", text: "Tickets, live chat, SLAs and routing in one workspace.", href: "/features", cta: "All features" },
    { icon: "info", title: "Learn more", text: "Every module and control, explained screen by screen.", href: "/product-guide", cta: "Product guide" },
  ],
};
