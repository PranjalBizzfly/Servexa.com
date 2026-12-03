import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { MODULES, sumTopics } from "@/lib/guide";
import { Hero, Related, Cta } from "@/components/PageView";
import { pageMeta } from "@/components/Seo";
import Icon from "@/components/Icon";

export const metadata = pageMeta(
  "/product-guide",
  "Servexa Product Guide | Every Module and Control Explained",
  "Browse the Servexa product guide: knowledge base, applications, SLA, reports, email, roles, clients, release notes and more."
);

export default function ProductHub() {
  return (
    <>
      <Hero
        items={MODULES.map((m) => m.name)}
        eyebrow="Product guide"
        h1="The Servexa Product Guide"
        lead={`${MODULES.length} modules and ${sumTopics()} topics, explained in the product's own words: what each screen shows and what each control does.`}
        icon="layers"
        crumbs={[{ name: "Product guide", href: "/product-guide" }]}
      />
      <div className="bands">
      <section aria-label="Modules">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <Link key={m.slug} href={`/product-guide/${m.slug}`} className="card group p-6">
              <h2 className="text-lg font-bold text-navy">{T(m.name)}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-muted">{m.topics[0].text}</p>
              <p className="mt-4 text-xs font-semibold text-muted">{m.topics.length} topics</p>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent2">Open Module <Icon name="arrow" className="h-4 w-4" /></span>
            </Link>
          ))}
        </div>
      </section>
      <Related slugs={["platform", "features", "how-it-works"]} />
      </div>
      <Cta />
    </>
  );
}
