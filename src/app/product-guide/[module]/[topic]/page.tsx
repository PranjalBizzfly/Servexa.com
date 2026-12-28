import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MODULES, MODULE_CORE, getModule, firstSentence, topicTitle, trim } from "@/lib/guide";
import { Hero, Related, Cta } from "@/components/PageView";
import { DIRECTORY } from "@/content/integrations-directory";
import { JsonLd, pageMeta } from "@/components/Seo";
import { SITE } from "@/content/pages";
import Icon from "@/components/Icon";
import Extra from "@/components/Extra";
import { Rows, Sec } from "@/components/Flow";
import { enrichedTopic } from "@/lib/enriched";
import GuideMotion from "@/components/signature/GuideMotion";

export const dynamicParams = false;
export const generateStaticParams = () => MODULES.flatMap((m) => m.topics.map((t) => ({ module: m.slug, topic: t.slug })));

function find(mod: string, topic: string) {
  const m = getModule(mod);
  const i = m?.topics.findIndex((t) => t.slug === topic) ?? -1;
  return m && i >= 0 ? { m, i, t: m.topics[i] } : null;
}

export async function generateMetadata({ params }: PageProps<"/product-guide/[module]/[topic]">): Promise<Metadata> {
  const p = await params;
  const f = find(p.module, p.topic);
  if (!f) return {};
  return pageMeta(`/product-guide/${f.m.slug}/${f.t.slug}`, topicTitle(f.t, f.m), trim(f.t.text, 155));
}

export default async function TopicPage({ params }: PageProps<"/product-guide/[module]/[topic]">) {
  const p = await params;
  const f = find(p.module, p.topic);
  if (!f) notFound();
  const { m, i, t } = f;
  const others = m.topics.filter((x) => x.slug !== t.slug);
  // neighbours first (a sliding window), so sibling pages show different context
  const near = [...others.slice(Math.max(0, i - 2), i + 2)].slice(0, 4);
  const prev = m.topics[i - 1], next = m.topics[i + 1];
  const path = `/product-guide/${m.slug}/${t.slug}`;
  return (
    <>
      <Hero
        items={[t.title, ...near.map((x) => x.title)]}
        eyebrow={m.name}
        h1={`${t.title} in ${m.name}`}
        lead={t.text}
        icon="info"
        crumbs={[{ name: "Product guide", href: "/product-guide" }, { name: m.name, href: `/product-guide/${m.slug}` }, { name: t.title, href: path }]}
      />
      {/* Documentation layout: the module's topics beside the article on large screens. */}
      <div className="flow guide-layout">
        <aside className="guide-side" aria-label={`Topics in ${m.name}`}>
          <p className="guide-side-title"><Link href={`/product-guide/${m.slug}`}>{T(m.name)}</Link></p>
          <ol>
            {m.topics.map((x) => (
              <li key={x.slug}>
                <Link href={`/product-guide/${m.slug}/${x.slug}`} aria-current={x.slug === t.slug ? "page" : undefined}>{T(x.title)}</Link>
              </li>
            ))}
          </ol>
        </aside>

        <div className="min-w-0">
          <Sec id="what" title={`What ${t.title} Does`} kicker={m.name}>
            {/* The topic summary is a documentation callout: highlighted line by line as it comes into view (GuideMotion). */}
            <div className="fl-prose guide-callout"><p className="fl-lead"><span className="gm-mark">{t.text}</span></p></div>
            <p className="mt-5 text-muted">
              This is part of the <Link className="font-semibold text-accent2 underline" href={`/product-guide/${m.slug}`}>{m.name}</Link> module of Frubia, the centralized support management platform that connects multiple software products with their support teams.
            </p>
          </Sec>

          <Extra entry={{ sections: enrichedTopic(m.slug, t.slug)?.sections }} start={1} />

          {near.length > 0 && (
            <Sec id="around" title={`Around ${t.title} In ${m.name}`} intro={`${firstSentence(t.text, 160)} These neighbouring parts of the same screen work alongside it.`}>
              <Rows items={near.map((x) => ({ title: x.title, text: x.text, href: `/product-guide/${m.slug}/${x.slug}` }))} />
            </Sec>
          )}

          <nav aria-label="Previous and next topic" className="guide-pager">
            {prev ? <Link href={`/product-guide/${m.slug}/${prev.slug}`}><span>Previous</span><strong><Icon name="arrow" className="h-4 w-4 rotate-180" /> {T(prev.title)}</strong></Link> : <span />}
            {next ? <Link href={`/product-guide/${m.slug}/${next.slug}`} className="is-next"><span>Next</span><strong>{T(next.title)} <Icon name="arrow" className="h-4 w-4" /></strong></Link> : <span />}
          </nav>
          <Extra entry={{ faq: enrichedTopic(m.slug, t.slug)?.faq }} />
        </div>
      </div>
      <div className="flow pt-0">
        <Related slugs={["product", ...(MODULE_CORE[m.slug] ?? ["platform"]), ...(DIRECTORY.some((i) => i.href.startsWith(`/product-guide/${m.slug}`)) ? ["integrations"] : [])]} />
      </div>
      <Cta />
      <GuideMotion />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TechArticle", headline: `${t.title} in ${m.name}`, description: trim(t.text, 200), url: `${SITE.url}${path}`, isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url } }} />
    </>
  );
}
