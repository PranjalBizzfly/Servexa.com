import type { MetadataRoute } from "next";
import { PAGES, HUBS, SITE, hubPath } from "@/content/pages";
import { MODULES } from "@/lib/guide";
import { CORP } from "@/content/corporate";
import { DEALS } from "@/content/deals";
import { dealHref, DEALS_PATH } from "@/lib/deals";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    ...Object.keys(HUBS).map((k) => `/${hubPath(k)}`),
    ...PAGES.map((p) => `/${p.slug}`),
    "/product-guide",
    "/frubia",
    "/about-frubia/awards",
    "/pricing/fair-price-guarantee",
    DEALS_PATH,
    ...DEALS.map((d) => dealHref(d.slug)),
    ...CORP.filter((p) => p.today).map((p) => `/${p.slug}`),
    ...MODULES.flatMap((m) => [`/product-guide/${m.slug}`, ...m.topics.map((t) => `/product-guide/${m.slug}/${t.slug}`)]),
  ];
  return paths.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : p.split("/").length > 3 ? 0.5 : 0.7 }));
}
