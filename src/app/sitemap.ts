import type { MetadataRoute } from "next";
import { PAGES, HUBS, SITE } from "@/content/pages";
import { MODULES } from "@/lib/guide";
import { CORP } from "@/content/corporate";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    ...Object.keys(HUBS).map((k) => `/${k}`),
    ...PAGES.map((p) => `/${p.slug}`),
    "/product",
    ...CORP.filter((p) => p.today).map((p) => `/${p.slug}`),
    ...MODULES.flatMap((m) => [`/product/${m.slug}`, ...m.topics.map((t) => `/product/${m.slug}/${t.slug}`)]),
  ];
  return paths.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : p.split("/").length > 3 ? 0.5 : 0.7 }));
}
