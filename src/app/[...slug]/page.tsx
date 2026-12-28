import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PAGES, HUBS, hubPath } from "@/content/pages";
import PageView, { HubView } from "@/components/PageView";
import { pageMeta } from "@/components/Seo";
import CorporateView, { corpLead } from "@/components/CorporateView";
import { CORP, corpBySlug } from "@/content/corporate";
import { trim } from "@/lib/guide";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...PAGES.map((p) => ({ slug: p.slug.split("/") })), ...Object.keys(HUBS).map((k) => ({ slug: [hubPath(k)] })), ...CORP.filter((p) => p.key !== "about/awards" && p.key !== "ecosystem/integrations" && p.key !== "ecosystem/api").map((p) => ({ slug: p.slug.split("/") }))];
}

export async function generateMetadata({ params }: PageProps<"/[...slug]">): Promise<Metadata> {
  const { slug } = await params;
  const key = slug.join("/");
  const hub = Object.keys(HUBS).find((k) => hubPath(k) === key);
  if (hub) return pageMeta(`/${key}`, HUBS[hub].title, HUBS[hub].description);
  const page = PAGES.find((p) => p.slug === key);
  const corp = corpBySlug(key);
  if (corp) {
    const meta = pageMeta(`/${key}`, `${corp.label} | Frubia`, trim(`${corp.label}: ${corpLead(corp)}`, 155));
    return corp.today ? meta : { ...meta, robots: { index: false, follow: true } };
  }
  if (!page) return {};
  return pageMeta(`/${key}`, page.title, page.description);
}

export default async function Page({ params }: PageProps<"/[...slug]">) {
  const { slug } = await params;
  const key = slug.join("/");
  const hub = Object.keys(HUBS).find((k) => hubPath(k) === key);
  if (hub === "features" || hub === "roles") return <HubView hubKey={hub} />;
  const page = PAGES.find((p) => p.slug === key);
  const corp = corpBySlug(key);
  if (corp) return <CorporateView page={corp} />;
  if (!page) notFound();
  return <PageView page={page} />;
}
