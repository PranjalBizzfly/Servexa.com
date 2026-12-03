import { PAGES, GROUPS, type Group } from "@/content/pages";
import { MODULES } from "@/lib/guide";
import { CORP_GROUPS } from "@/content/corporate";

export type Section = { id: string; title: string; links: { href: string; label: string }[] };

/** Every page on the site, grouped. Used by the header search and /explore. */
export const SECTIONS: Section[] = [
  {
    id: "main",
    title: "Main",
    links: [
      { href: "/", label: "Home" },
      { href: "/features", label: "All features" },
      { href: "/roles", label: "Teams & roles" },
      { href: "/product", label: "Product guide" },
      { href: "/explore", label: "Explore All Pages" },
    ],
  },
  ...(Object.keys(GROUPS) as Group[]).map((g) => ({
    id: g,
    title: GROUPS[g].label,
    links: PAGES.filter((p) => p.group === g).map((p) => ({ href: `/${p.slug}`, label: p.label })),
  })),
  ...CORP_GROUPS.map((pages) => ({
    id: `corp-${pages[0].slug.replace(/\//g, "-")}`,
    title: pages[0].group,
    links: pages.map((p) => ({ href: `/${p.slug}`, label: p.label })),
  })),
  ...MODULES.map((m) => ({
    id: `guide-${m.slug}`,
    title: m.name,
    links: [
      { href: `/product/${m.slug}`, label: `${m.name} overview` },
      ...m.topics.map((t) => ({ href: `/product/${m.slug}/${t.slug}`, label: t.title })),
    ],
  })),
].filter((s) => s.links.length > 0);

export const PAGE_COUNT = SECTIONS.reduce((n, s) => n + s.links.length, 0);
