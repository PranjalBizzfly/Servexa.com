import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MODULES, MODULE_CORE, getModule, firstSentence, topicTitle, trim } from "@/lib/guide";
import { Hero, Related, Cta } from "@/components/PageView";
import { JsonLd, pageMeta } from "@/components/Seo";
import { SITE } from "@/content/pages";
import Icon from "@/components/Icon";
import Extra from "@/components/Extra";
import { enrichedTopic } from "@/lib/enriched";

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
      <div className="bands">
        <section aria-labelledby="what">
          <h2 id="what">What {T(t.title)} Does</h2>
          <p className="mt-4 text-lg leading-relaxed">{t.text}</p>
          <p className="mt-4 text-muted">
            This is part of the <Link className="font-semibold text-accent2 underline" href={`/product-guide/${m.slug}`}>{m.name}</Link> module of Servexa, the centralized support management platform that connects multiple software products with their support teams.
          </p>
        </section>

        <Extra entry={{ sections: enrichedTopic(m.slug, t.slug)?.sections }} />

        {near.length > 0 && (
          <section aria-labelledby="around">
            <h2 id="around">Around {T(t.title)} In {T(m.name)}</h2>
            <p>{firstSentence(t.text, 160)} These neighbouring parts of the same screen work alongside it.</p>
            <div className="grid gap-4 md:grid-cols-2">
              {near.map((x) => (
                <Link key={x.slug} href={`/product-guide/${m.slug}/${x.slug}`} className="card p-6">
                  <h3 className="font-semibold text-navy">{T(x.title)}</h3>
                  <p className="mt-2 text-sm text-muted">{x.text}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <nav aria-label="Previous and next topic" className="flex flex-wrap justify-between gap-4">
          {prev ? <Link className="btn btn-ghost" href={`/product-guide/${m.slug}/${prev.slug}`}><Icon name="arrow" className="h-4 w-4 rotate-180" /> {T(prev.title)}</Link> : <span />}
          {next ? <Link className="btn btn-ghost" href={`/product-guide/${m.slug}/${next.slug}`}>{T(next.title)} <Icon name="arrow" className="h-4 w-4" /></Link> : <span />}
        </nav>
        <Extra entry={{ faq: enrichedTopic(m.slug, t.slug)?.faq }} />
        <Related slugs={["product", ...(MODULE_CORE[m.slug] ?? ["platform"])]} />
      </div>
      <Cta />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TechArticle", headline: `${t.title} in ${m.name}`, description: trim(t.text, 200), url: `${SITE.url}${path}`, isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url } }} />
    </>
  );
}
