import { toTitleCase as T } from "@/lib/title";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MODULES, MODULE_CORE, getModule, firstSentence, trim } from "@/lib/guide";
import { Hero, Related, Cta } from "@/components/PageView";
import { DIRECTORY } from "@/content/integrations-directory";
import { Rows, Sec } from "@/components/Flow";
import { pageMeta } from "@/components/Seo";
import Extra from "@/components/Extra";
import { enrichedModule } from "@/lib/enriched";
import GuideMotion from "@/components/signature/GuideMotion";

export const dynamicParams = false;
export const generateStaticParams = () => MODULES.map((m) => ({ module: m.slug }));

export async function generateMetadata({ params }: PageProps<"/product-guide/[module]">): Promise<Metadata> {
  const m = getModule((await params).module);
  if (!m) return {};
  return pageMeta(
    `/product-guide/${m.slug}`,
    `${m.name} | Frubia Product Guide`,
    trim(`${m.name} in Frubia: ${m.topics.length} topics. ${firstSentence(m.topics[0].text, 100)}`, 155)
  );
}

export default async function ModulePage({ params }: PageProps<"/product-guide/[module]">) {
  const m = getModule((await params).module);
  if (!m) notFound();
  return (
    <>
      <Hero
        items={m.topics.map((t) => t.title)}
        eyebrow="Product guide"
        h1={m.name}
        lead={`${m.topics.length} topics covering ${m.name} in Frubia. ${firstSentence(m.topics[0].text, 200)}`}
        icon="layers"
        crumbs={[{ name: "Product guide", href: "/product-guide" }, { name: m.name, href: `/product-guide/${m.slug}` }]}
      />
      <div className="flow">
      <Sec id="topics" title={`What's In ${m.name}`} intro={`${m.topics.length} topics, in the order they appear in the product.`}>
        <Rows numbered items={m.topics.map((t) => ({ title: t.title, text: t.text, href: `/product-guide/${m.slug}/${t.slug}` }))} />
      </Sec>
      {m.minor.length > 0 && (
        <Sec id="more" title="Also In This Module" tint>
          <dl className="grid gap-x-10 gap-y-5 md:grid-cols-2">
            {m.minor.map((x) => (
              <div key={x.title + x.text} className="guide-callout border-l-2 border-accent pl-4">
                <dt className="font-semibold">{T(x.title)}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted"><span className="gm-mark">{x.text}</span></dd>
              </div>
            ))}
          </dl>
        </Sec>
      )}
      <Extra entry={enrichedModule(m.slug)} />
      <Related slugs={["product", ...(MODULE_CORE[m.slug] ?? ["platform"]), ...(DIRECTORY.some((i) => i.href.startsWith(`/product-guide/${m.slug}`)) ? ["integrations"] : [])]} />
      </div>
      <Cta />
      <GuideMotion />
    </>
  );
}
