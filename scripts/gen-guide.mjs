// Builds src/content/guide.generated.json from research/help.json
// (the product's own in-app help text, extracted from https://servexa.oxo1.com/ JS bundle).
// Usage: node scripts/gen-guide.mjs [targetTotalPages=300]
import { readFileSync, writeFileSync } from "node:fs";

const TARGET_TOTAL = Number(process.argv[2] ?? 300);
const EXISTING = 25; // pages from src/content/pages.ts (+ hubs + home), see docs/AUDIT.md
const raw = JSON.parse(readFileSync("research/help.json", "utf8")).ne;

const dec = (s) => { try { return JSON.parse(`"${s}"`); } catch { return s; } };
const clean = (s) => dec(s).replace(/\s+/g, " ").trim();

// id-prefix -> module. Longest prefix wins.
const MODULES = {
  kb: ["knowledge-base", "Knowledge Base"],
  knowledge: ["knowledge-base", "Knowledge Base"],
  project: ["applications", "Applications"],
  register: ["applications", "Applications"],
  profile: ["applications", "Applications"],
  guide: ["claude-plugin-guide", "Claude Plugin Integration Guide"],
  sched: ["scheduled-reports", "Scheduled Reports"],
  scheduled: ["scheduled-reports", "Scheduled Reports"],
  email: ["email-delivery", "Email Delivery & SMTP"],
  et: ["email-templates", "Email Templates"],
  tst: ["email-templates", "Email Templates"],
  client: ["clients", "Clients"],
  page: ["clients", "Clients"],
  myorg: ["clients", "Clients"],
  rn: ["release-notes", "Release Notes"],
  sales: ["sales-booking", "Sales Booking"],
  roles: ["roles-permissions", "Roles & Permissions"],
  ops: ["platform-health", "Platform Health & Jobs"],
  nav: ["menus-portals", "Menus & Portals"],
  sidebar: ["menus-portals", "Menus & Portals"],
  feature: ["feature-suggestions", "Feature Suggestions"],
  fs: ["feature-suggestions", "Feature Suggestions"],
  reports: ["reports-analytics", "Reports & Analytics"],
  report: ["reports-analytics", "Reports & Analytics"],
  feedback: ["customer-feedback", "Customer Feedback"],
  sla: ["sla-policies", "SLA Policies & Performance"],
  appreport: ["application-status-reports", "Application Status Reports"],
  dp: ["central-platforms", "Central Data Platforms"],
  team: ["teams-people", "Teams & People"],
  teams: ["teams-people", "Teams & People"],
  manager: ["teams-people", "Teams & People"],
  admin: ["teams-people", "Teams & People"],
  add: ["teams-people", "Teams & People"],
  create: ["teams-people", "Teams & People"],
  staff: ["teams-people", "Teams & People"],
  users: ["teams-people", "Teams & People"],
  invitation: ["invitations", "Invitations"],
  settings: ["account-preferences", "Account & Preferences"],
  appearance: ["account-preferences", "Account & Preferences"],
  notification: ["account-preferences", "Account & Preferences"],
  ns: ["notification-sounds", "Notification Sounds"],
  canned: ["canned-replies", "Canned Replies"],
  crf: ["canned-replies", "Canned Replies"],
  intset: ["integration-settings", "Integration Settings"],
  ir: ["integration-settings", "Integration Settings"],
  flags: ["feature-flags", "Feature Flags"],
  maint: ["maintenance-mode", "Maintenance Mode"],
  table: ["working-with-tables", "Working with Tables"],
};

const GENERIC = /^(refresh|pages?|search|show|cancel|save|delete|edit|preview|legend|time|name|tags|files|details|activity|comments|actions|filters?|export|decline|accept|enabled|period|row actions|back .*|how many|on \/ off|save bar|save changes|save or cancel|save or discard|mark all read|invite user|all \/ none|open a team|open a menu|open a report|columns|the list|sort|only mine|cc|date range|application|scope|group by|ratings|tabs|counts|progress|assignment)$/i;

// Same title is reused by the source for reader vs. editor views; disambiguate by id.
const TITLE_OVERRIDE = {
  "kb-rca": "Root cause analysis (article view)",
  "kb-rca-fields": "Root cause analysis fields (editor)",
  "rn-detail-entries": "Changes in this release (release view)",
  "rn-entries": "Changes in this release (editor)",
};
const seen = new Set();
const all = [];
for (const o of raw) {
  if (seen.has(o.id)) continue;
  seen.add(o.id);
  const prefix = Object.keys(MODULES).filter((p) => o.id === p || o.id.startsWith(p + "-")).sort((a, b) => b.length - a.length)[0];
  if (!prefix) continue;
  const [mod, modName] = MODULES[prefix];
  const title = TITLE_OVERRIDE[o.id] ?? clean(o.title), text = clean(o.text);
  if (/hrmagix/i.test(text)) continue;
  all.push({ id: o.id, mod, modName, title, text, generic: GENERIC.test(title) || text.length < 60 });
}

const modSlugs = [...new Set(all.map((e) => e.mod))];
const budget = TARGET_TOTAL - EXISTING - 1 /* /product hub */ - modSlugs.length;
let eligible = all.filter((e) => !e.generic);
// keep the richest entries if over budget; keep module coverage (at least 3 per module when available)
if (eligible.length > budget) {
  const byLen = [...eligible].sort((a, b) => b.text.length - a.text.length);
  const keep = new Set(byLen.slice(0, budget).map((e) => e.id));
  eligible = eligible.filter((e) => keep.has(e.id));
}
const topicIds = new Set(eligible.map((e) => e.id));

const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const out = { modules: [], topics: [] };
for (const mod of modSlugs) {
  const entries = all.filter((e) => e.mod === mod);
  const used = new Set();
  const topics = [];
  for (const e of entries.filter((x) => topicIds.has(x.id))) {
    let slug = slugify(e.title);
    if (used.has(slug)) slug = slugify(e.id);
    used.add(slug);
    topics.push({ slug, id: e.id, title: e.title, text: e.text });
  }
  const minor = entries.filter((x) => !topicIds.has(x.id)).map((x) => ({ title: x.title, text: x.text }));
  out.modules.push({ slug: mod, name: entries[0].modName, topics, minor });
}
// drop empty modules
out.modules = out.modules.filter((m) => m.topics.length);
const topicCount = out.modules.reduce((n, m) => n + m.topics.length, 0);
writeFileSync("src/content/guide.generated.json", JSON.stringify(out, null, 1));
console.log(`modules: ${out.modules.length}, topics: ${topicCount}, total pages ≈ ${EXISTING + 1 + out.modules.length + topicCount}`);
for (const m of out.modules) console.log(m.slug.padEnd(30), m.topics.length, "+", m.minor.length, "minor");
