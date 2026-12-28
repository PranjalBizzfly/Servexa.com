import data from "@/content/guide.generated.json";

export type Topic = { slug: string; id: string; title: string; text: string };
export type Module = { slug: string; name: string; topics: Topic[]; minor: { title: string; text: string }[] };

export const MODULES = data.modules as Module[];
export const getModule = (slug: string) => MODULES.find((m) => m.slug === slug);

/** Marketing-site feature pages that relate to a guide module. */
export const MODULE_CORE: Record<string, string[]> = {
  "knowledge-base": ["ticket-workflow", "canned-replies"],
  applications: ["project-connections", "how-it-works", "integrations"],
  "claude-plugin-guide": ["project-connections", "engineering-handoff", "integrations"],
  "scheduled-reports": ["reports-analytics", "email-notifications"],
  "application-status-reports": ["reports-analytics", "project-connections"],
  "email-delivery": ["email-notifications", "audit-trail"],
  "email-templates": ["email-notifications", "audit-trail"],
  clients: ["sla-management", "ticket-workflow"],
  "release-notes": ["engineering-handoff", "feature-suggestions"],
  "sales-booking": ["contact", "about"],
  "roles-permissions": ["role-based-access", "account-security"],
  "platform-health": ["audit-trail", "account-security"],
  "menus-portals": ["role-based-access", "manager"],
  "feature-suggestions": ["feature-suggestions", "engineering-handoff"],
  "reports-analytics": ["reports-analytics", "sla-management"],
  "customer-feedback": ["customer-ratings", "reports-analytics"],
  "sla-policies": ["sla-management", "reports-analytics"],
  "central-platforms": ["project-connections", "account-security", "integrations"],
  "teams-people": ["role-based-access", "team-leader"],
  invitations: ["role-based-access", "team-member"],
  "account-preferences": ["account-security", "email-notifications"],
  "notification-sounds": ["email-notifications", "account-security"],
  "canned-replies": ["canned-replies", "live-chat"],
  "integration-settings": ["live-chat", "project-connections", "integrations"],
  "feature-flags": ["audit-trail", "account-security"],
  "maintenance-mode": ["account-security", "audit-trail"],
  "working-with-tables": ["reports-analytics", "audit-trail"],
};

export const firstSentence = (s: string, max = 150) => {
  const m = s.match(/^.+?[.!?](\s|$)/);
  const t = (m ? m[0] : s).trim();
  return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
};

export const trim = (s: string, max: number) => (s.length <= max ? s : s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…");

export const topicTitle = (t: Topic, m: Module) => {
  const full = `${t.title} in ${m.name} | Frubia Guide`;
  return full.length <= 70 ? full : `${t.title} | ${m.name} Guide`;
};

export const sumTopics = () => MODULES.reduce((n, m) => n + m.topics.length, 0);
