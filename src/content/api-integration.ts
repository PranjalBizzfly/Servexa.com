/**
 * API Integration page (/technology-ecosystem/api). Every description is the product guide's own text,
 * looked up by module and topic, so nothing here can drift from what the product says. A reference
 * that no longer exists in the guide is dropped instead of being shown empty.
 */
import { getModule } from "@/lib/guide";

export type Ref = { module: string; topic: string; name?: string };
export type Item = { name: string; text: string; href: string };

export const fromGuide = (r: Ref): Item | null => {
  const m = getModule(r.module);
  const t = m?.topics.find((x) => x.slug === r.topic);
  return m && t ? { name: r.name ?? t.title, text: t.text, href: `/product-guide/${m.slug}/${t.slug}` } : null;
};
const list = (refs: Ref[]) => refs.map(fromGuide).filter((x): x is Item => x !== null);

/** The four ways software talks to Frubia. */
export const OVERVIEW = [
  { icon: "plug", ...fromGuide({ module: "applications", topic: "integration-credential", name: "Project API key" })! },
  { icon: "bolt", ...fromGuide({ module: "applications", topic: "outbound-webhook", name: "Outbound webhooks" })! },
  { icon: "code", ...fromGuide({ module: "claude-plugin-guide", topic: "integrate-with-the-claude-plugin", name: "Claude plugin" })! },
  { icon: "database", ...fromGuide({ module: "central-platforms", topic: "central-platforms", name: "Data platform gateway" })! },
].filter((x) => x.text);

/** How one of your products gets connected, in order. */
export const CONNECT_STEPS = list([
  { module: "applications", topic: "register-application" },
  { module: "applications", topic: "connection-status", name: "Approve the connection" },
  { module: "applications", topic: "connection-information", name: "Copy the connection details" },
  { module: "applications", topic: "what-is-enabled", name: "Send tickets and suggestions" },
]);

export const CREDENTIALS = list([
  { module: "applications", topic: "integration-credential", name: "Integration key" },
  { module: "applications", topic: "guide-token" },
  { module: "applications", topic: "public-issue-reporting", name: "Public issue reporting code" },
  { module: "central-platforms", topic: "keys", name: "Data platform keys" },
]);

export const WEBHOOKS = list([
  { module: "applications", topic: "outbound-webhook" },
  { module: "applications", topic: "signing-secret" },
  { module: "applications", topic: "event-delivery-log" },
  { module: "applications", topic: "integration-lifecycle" },
]);

export const PLUGIN = list([
  { module: "claude-plugin-guide", topic: "one-time-setup" },
  { module: "claude-plugin-guide", topic: "regular-use" },
  { module: "claude-plugin-guide", topic: "versions", name: "Versioned contract" },
  { module: "claude-plugin-guide", topic: "activation" },
  { module: "claude-plugin-guide", topic: "facts", name: "Version facts" },
  { module: "claude-plugin-guide", topic: "download-latest-md" },
  { module: "claude-plugin-guide", topic: "check-your-own-files" },
  { module: "claude-plugin-guide", topic: "checklist", name: "Change checklist" },
]);

export const GATEWAY = list([
  { module: "central-platforms", topic: "new-data-platform" },
  { module: "central-platforms", topic: "disable-or-revoke" },
  { module: "central-platforms", topic: "access-log" },
  { module: "central-platforms", topic: "re-map-approvals" },
  { module: "central-platforms", topic: "gateway-health" },
  { module: "central-platforms", topic: "gateway-checks" },
]);

export const SETTINGS = list([
  { module: "integration-settings", topic: "frubia-api-address" },
  { module: "integration-settings", topic: "chat-widget-url" },
  { module: "integration-settings", topic: "test-widget-url" },
  { module: "integration-settings", topic: "good-to-know" },
]);

export const DEVELOPERS = list([
  { module: "applications", topic: "developer-workspace" },
  { module: "applications", topic: "development-access" },
]);

/** Security behaviour stated in the guide, each with its source topic. */
export const SECURITY = list([
  { module: "applications", topic: "integration-credential", name: "Keys are shown once, then masked" },
  { module: "applications", topic: "signing-secret", name: "Every webhook delivery is signed" },
  { module: "applications", topic: "guide-token", name: "The guide token is read-only" },
  { module: "central-platforms", topic: "disable-or-revoke", name: "Revoked keys get a 401" },
  { module: "central-platforms", topic: "access-log", name: "Every gateway call is logged" },
  { module: "claude-plugin-guide", topic: "good-to-know", name: "Never paste the guide token into a chat" },
]);

/** What has not been published, so the page does not imply it exists. */
export const NOT_PUBLISHED = ["A public API reference with every endpoint", "Published rate limits", "Official client libraries (SDKs)"];
