/**
 * API Integration directory (/technology-ecosystem/api): the only place its content lives.
 *
 * Every entry is a product guide topic that already exists (guide.generated.json). Name, summary and
 * link are read from that topic; this file only adds grouping (category, kind, keywords, popular).
 * A topic that cannot be found is dropped, never faked. Nothing here describes a public API
 * reference, rate limits or SDKs: the guide says those have not been published.
 */

import { getModule } from "@/lib/guide";
import type { CategoryDef, DirectoryConfig, DirectoryItem, IntegrationKind } from "./integrations-directory";

export const API_PATH = "/technology-ecosystem/api";

const KINDS: IntegrationKind[] = ["API", "Connection", "Developer tool", "Built in"];

const CATEGORIES: CategoryDef[] = [
  { id: "getting-connected", name: "Getting Connected", blurb: "Registering a product and taking its connection from pending to active.", icon: "plug" },
  { id: "keys-credentials", name: "Keys & Credentials", blurb: "Each key, token and code, and the one job it does.", icon: "lock" },
  { id: "webhooks", name: "Outbound Webhooks", blurb: "Signed events Frubia sends when a ticket or suggestion changes status.", icon: "bolt" },
  { id: "claude-plugin", name: "Claude Plugin & Contract", blurb: "Building against the versioned integration contract.", icon: "code" },
  { id: "data-gateway", name: "Data Platform Gateway", blurb: "Key-protected reading for approved central data platforms.", icon: "database" },
  { id: "integration-settings", name: "Integration Settings", blurb: "The API address and chat widget addresses applications use.", icon: "route" },
  { id: "developer-access", name: "Developer Access", blurb: "Who may work on an application, and where.", icon: "users" },
];

interface Meta {
  category: string;
  kind: IntegrationKind;
  keywords: string;
  audience: string;
  popular?: number;
  /** Display name when the guide title is too generic to stand alone. */
  name?: string;
}

const ADMIN = "Administrators";
const DEV = "Application developers";

/** Keys: "<guide module>/<topic>". Order does not matter; the directory sorts itself. */
const META: Record<string, Meta> = {
  /* Getting connected */
  "applications/register-application": { category: "getting-connected", kind: "Connection", popular: 1, audience: ADMIN, keywords: "register new application code ticket prefix one-time integration key" },
  "applications/connection-status": { category: "getting-connected", kind: "Connection", audience: ADMIN, keywords: "pending active rejected revoked approve reject first api key" },
  "integration-settings/approve-or-reject": { name: "Connection requests", category: "getting-connected", kind: "Built in", audience: ADMIN, keywords: "approve reject bulk requests block pending" },
  "applications/connection-information": { name: "Base URL and widget address", category: "getting-connected", kind: "Connection", audience: DEV, keywords: "base url endpoint widget address copy note generated last used" },
  "applications/what-is-enabled": { name: "Tickets and suggestions", category: "getting-connected", kind: "API", audience: DEV, keywords: "submit support tickets feature suggestions active enabled" },
  "applications/integration-lifecycle": { category: "getting-connected", kind: "Built in", audience: ADMIN, keywords: "lifecycle registered connected rejected revoked history steps" },

  /* Keys & credentials */
  "applications/integration-credential": { name: "Integration API key", category: "keys-credentials", kind: "API", popular: 2, audience: ADMIN, keywords: "api key credential masked regenerate revoke resend email recipient" },
  "applications/guide-token": { category: "keys-credentials", kind: "API", popular: 6, audience: DEV, keywords: "read-only token documentation claude plugin guide update check" },
  "applications/public-issue-reporting": { name: "Public issue reporting code", category: "keys-credentials", kind: "API", audience: DEV, keywords: "public code visitors sign-in sign-up problems regenerate leaked" },
  "central-platforms/keys": { name: "Data platform keys", category: "keys-credentials", kind: "API", audience: ADMIN, keywords: "gateway keys masked limits read last used status" },
  "central-platforms/issue-a-key-switch-on-or-off": { name: "Issue or switch off platform keys", category: "keys-credentials", kind: "Built in", audience: ADMIN, keywords: "issue new key shown once switch off platform stop" },

  /* Outbound webhooks */
  "applications/outbound-webhook": { category: "webhooks", kind: "API", popular: 3, audience: DEV, keywords: "webhook address event callback status change ticket feature suggestion" },
  "applications/signing-secret": { name: "Webhook signing secret", category: "webhooks", kind: "API", audience: DEV, keywords: "webhook signature signed secret verify rotate generate" },
  "applications/event-delivery-log": { name: "Webhook delivery log", category: "webhooks", kind: "Built in", audience: ADMIN, keywords: "webhook deliveries attempts retry failed event arrived" },

  /* Claude plugin & contract */
  "claude-plugin-guide/integrate-with-the-claude-plugin": { name: "Frubia Claude plugin", category: "claude-plugin", kind: "Developer tool", popular: 4, audience: DEV, keywords: "claude plugin connect application active version live contract" },
  "claude-plugin-guide/one-time-setup": { name: "Plugin one-time setup", category: "claude-plugin", kind: "Developer tool", audience: DEV, keywords: "claude plugin install machine command connect build" },
  "claude-plugin-guide/regular-use": { name: "Plugin regular use", category: "claude-plugin", kind: "Developer tool", audience: DEV, keywords: "claude plugin repository current branch new version changes update" },
  "claude-plugin-guide/versions": { name: "Contract versions", category: "claude-plugin", kind: "Built in", audience: DEV, keywords: "contract versions state published active summary changes" },
  "claude-plugin-guide/activation": { name: "Version activation", category: "claude-plugin", kind: "Built in", audience: ADMIN, keywords: "contract version candidates checks run reject roll back" },
  "claude-plugin-guide/facts": { name: "Version facts", category: "claude-plugin", kind: "Built in", audience: DEV, keywords: "contract version status recorded activated size sha-256 checksum" },
  "claude-plugin-guide/download-latest-md": { name: "Download the active contract", category: "claude-plugin", kind: "Developer tool", audience: DEV, keywords: "contract markdown md download active version" },
  "claude-plugin-guide/view-download-compare": { name: "Compare contract versions", category: "claude-plugin", kind: "Built in", audience: DEV, keywords: "contract view download compare diff active previous version" },
  "claude-plugin-guide/brief-and-download": { name: "Integration brief", category: "claude-plugin", kind: "Developer tool", audience: DEV, keywords: "brief copy markdown coding agent developers" },
  "claude-plugin-guide/this-application-in-frubia": { name: "Application integration status", category: "claude-plugin", kind: "Built in", audience: DEV, keywords: "integration status webhook public issue code guide token integrated" },
  "claude-plugin-guide/check-your-own-files": { category: "claude-plugin", kind: "Developer tool", audience: DEV, keywords: "project files contract terms changed browser search nothing uploaded" },
  "claude-plugin-guide/checklist": { name: "Change checklist", category: "claude-plugin", kind: "Developer tool", audience: DEV, keywords: "contract checklist items breaking changes tick accept" },

  /* Data platform gateway */
  "central-platforms/central-platforms": { name: "Central data platforms", category: "data-gateway", kind: "Connection", popular: 5, audience: ADMIN, keywords: "softwarewatch gateway data platform read refused" },
  "central-platforms/new-data-platform": { category: "data-gateway", kind: "Connection", audience: ADMIN, keywords: "gateway create platform first key shown once softwarewatch" },
  "central-platforms/disable-or-revoke": { name: "Disable or revoke a platform key", category: "data-gateway", kind: "Built in", audience: ADMIN, keywords: "gateway disable pause undo revoke 401 key" },
  "central-platforms/access-log": { name: "Gateway access log", category: "data-gateway", kind: "Built in", audience: ADMIN, keywords: "gateway calls answered refused masked key filter log" },
  "central-platforms/re-map-approvals": { name: "Gateway re-map approvals", category: "data-gateway", kind: "Built in", audience: ADMIN, keywords: "gateway database changes rename removal approve mapping" },
  "central-platforms/gateway-health": { category: "data-gateway", kind: "Built in", audience: ADMIN, keywords: "gateway answers version deploys hourly job health" },
  "central-platforms/gateway-checks": { category: "data-gateway", kind: "Built in", audience: ADMIN, keywords: "gateway compare row resource declares hourly job run now checks" },

  /* Integration settings */
  "integration-settings/frubia-api-address": { category: "integration-settings", kind: "Connection", popular: 7, audience: ADMIN, keywords: "api address https endpoint server badge base url" },
  "integration-settings/chat-widget-url": { name: "Chat widget URL", category: "integration-settings", kind: "Connection", audience: ADMIN, keywords: "servexa-chat-widget.js chat widget script web host address" },
  "integration-settings/test-widget-url": { name: "Chat widget check", category: "integration-settings", kind: "Built in", audience: ADMIN, keywords: "test fetch verify chat widget address nothing saved" },
  "integration-settings/save-or-remove": { name: "Save or remove addresses", category: "integration-settings", kind: "Built in", audience: ADMIN, keywords: "save remove addresses rebuild fallback server configuration" },
  "integration-settings/good-to-know": { name: "Where integration keys are set", category: "integration-settings", kind: "Built in", audience: ADMIN, keywords: "integration key application blank field server configuration" },

  /* Developer access */
  "applications/developer-workspace": { category: "developer-access", kind: "Developer tool", popular: 8, audience: ADMIN, keywords: "invite developer email invitation workspace board" },
  "applications/development-access": { category: "developer-access", kind: "Built in", audience: ADMIN, keywords: "grant developer qa tester team whole application access" },
  "applications/my-applications": { category: "developer-access", kind: "Built in", audience: DEV, keywords: "my applications development access list administrator" },
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const API_DIRECTORY: DirectoryItem[] = Object.entries(META)
  .map(([ref, meta]) => {
    const [mod, topic] = ref.split("/");
    const m = getModule(mod);
    const t = m?.topics.find((x) => x.slug === topic);
    if (!m || !t) return null;
    const name = meta.name ?? t.title;
    return {
      slug: slugify(name),
      href: `/product-guide/${m.slug}/${t.slug}`,
      name,
      summary: t.text,
      audience: meta.audience,
      category: meta.category,
      kind: meta.kind,
      keywords: meta.keywords.toLowerCase(),
      popular: meta.popular ?? null,
    };
  })
  .filter((x): x is DirectoryItem => x !== null)
  .sort((a, b) => a.name.localeCompare(b.name));

const USED_CATEGORIES = CATEGORIES.filter((c) => API_DIRECTORY.some((i) => i.category === c.id));

export const API_CONFIG: DirectoryConfig = {
  items: API_DIRECTORY,
  categories: USED_CATEGORIES,
  kinds: KINDS.filter((k) => API_DIRECTORY.some((i) => i.kind === k)),
  popular: API_DIRECTORY.filter((i) => i.popular !== null).sort((a, b) => a.popular! - b.popular!),
  topSearches: [
    { label: "Webhooks", q: "webhook" },
    { label: "API keys", q: "key" },
    { label: "Claude plugin", q: "claude" },
    { label: "Data platform gateway", q: "gateway" },
    { label: "SoftwareWatch", q: "softwarewatch" },
    { label: "Contract versions", q: "version" },
    { label: "Revoking a key", q: "revoke" },
    { label: "Signed deliveries", q: "signed" },
    { label: "Chat widget", q: "widget" },
    { label: "Developer invitations", q: "invite" },
  ],
  examples: ["Webhook", "API key", "Claude", "Gateway"],
  noun: "API resources",
  nounTitle: "API Resources",
  categorySuffix: "",
  strip: [
    { icon: "phone", title: "Request an integration", text: "Tell the team what you need connected.", href: "/company/contact-sales", cta: "Contact sales" },
    { icon: "plug", title: "Browse all integrations", text: "Email, calendar, chat and data platform connections.", href: "/technology-ecosystem/integrations", cta: "Integrations" },
    { icon: "layers", title: "See what Frubia does", text: "Tickets, live chat, SLAs and routing in one workspace.", href: "/features", cta: "All features" },
    { icon: "info", title: "Learn more", text: "The Claude plugin guide, screen by screen.", href: "/product-guide/claude-plugin-guide", cta: "Plugin guide" },
  ],
};
