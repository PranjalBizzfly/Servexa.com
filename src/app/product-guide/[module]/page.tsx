import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MODULES, MODULE_CORE, getModule, firstSentence, trim } from "@/lib/guide";
import { Hero, Related, Cta } from "@/components/PageView";
import { pageMeta } from "@/components/Seo";
import Extra from "@/components/Extra";
import { enrichedModule } from "@/lib/enriched";

export const dynamicParams = false;
export const generateStaticParams = () => MODULES.map((m) => ({ module: m.slug }));

export async function generateMetadata({ params }: PageProps<"/product-guide/[module]">): Promise<Metadata> {
  const m = getModule((await params).module);
  if (!m) return {};
  return pageMeta(
    `/product-guide/${m.slug}`,
    `${m.name} | Servexa Product Guide`,
    trim(`${m.name} in Servexa: ${m.topics.length} topics. ${firstSentence(m.topics[0].text, 100)}`, 155)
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
        lead={`${m.topics.length} topics covering ${m.name} in Servexa. ${firstSentence(m.topics[0].text, 200)}`}
        icon="layers"
        crumbs={[{ name: "Product guide", href: "/product-guide" }, { name: m.name, href: `/product-guide/${m.slug}` }]}
      />
      <div className="bands">
      <section aria-labelledby="topics">
        <h2 id="topics">What&apos;s In {T(m.name)}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {m.topics.map((t) => (
            <Link key={t.slug} href={`/product-guide/${m.slug}/${t.slug}`} className="card p-6">
              <h3 className="font-semibold text-navy">{T(t.title)}</h3>
              <p className="mt-2 text-sm text-muted">{t.text}</p>
            </Link>
          ))}
        </div>
      </section>
      {m.minor.length > 0 && (
        <section aria-labelledby="more">
          <h2 id="more">Also In This Module</h2>
          <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
            {m.minor.map((x) => (
              <div key={x.title + x.text} className="border-l-2 border-accent pl-4">
                <dt className="font-semibold">{T(x.title)}</dt>
                <dd className="text-sm text-muted">{x.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <Extra entry={enrichedModule(m.slug)} />
      <Related slugs={["product", ...(MODULE_CORE[m.slug] ?? ["platform"])]} />
      </div>
      <Cta />
    </>
  );
}
