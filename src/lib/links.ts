import { PAGES, HUBS, SITE, hubPath, type Group } from "@/content/pages";

export type Link = { href: string; label: string; blurb?: string };

/** Resolve a short related-slug ("sla-management", "features", "manager") to a link. */
export function resolve(s: string): Link | null {
  if (s === "integrations") return { href: "/technology-ecosystem/integrations", label: "Integrations directory", blurb: "Every way Frubia connects: project API keys, the chat widget, webhooks, SMTP email, the Claude plugin and more." };
  if (s === "product") return { href: "/product-guide", label: "Product guide", blurb: "Browse every Frubia module and control, explained in the product's own words." };
  if (s in HUBS) return { href: `/${hubPath(s)}`, label: s === "features" ? "All features" : "Teams & roles", blurb: HUBS[s].description };
  const p = PAGES.find((x) => x.key === s || x.key.endsWith(`/${s}`));
  return p ? { href: `/${p.slug}`, label: p.label, blurb: p.description } : null;
}

// Company holds the About page, so it is the header's "About" tab: always right after Home (header standard §1.3).
export const NAV_GROUPS: { title: string; hub?: string; group: Group }[] = [
  { title: "Company", group: "company" },
  { title: "Platform", group: "platform" },
  { title: "Features", group: "features", hub: "/features" },
  { title: "Teams & roles", group: "roles", hub: "/teams-and-roles" },
];

export const canonical = (path: string) => new URL(path, SITE.url).toString();
