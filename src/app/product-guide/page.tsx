import { MODULES, sumTopics } from "@/lib/guide";
import { Hero, Related, Cta } from "@/components/PageView";
import { pageMeta } from "@/components/Seo";
import { Rows, Sec } from "@/components/Flow";

export const metadata = pageMeta(
  "/product-guide",
  "Frubia Product Guide | Every Module and Control Explained",
  "Browse the Frubia product guide: knowledge base, applications, SLA, reports, email, roles, clients, release notes and more."
);

export default function ProductHub() {
  return (
    <>
      <Hero
        items={MODULES.map((m) => m.name)}
        eyebrow="Product guide"
        h1="The Frubia Product Guide"
        lead={`${MODULES.length} modules and ${sumTopics()} topics, explained in the product's own words: what each screen shows and what each control does.`}
        icon="layers"
        crumbs={[{ name: "Product guide", href: "/product-guide" }]}
      />
      <div className="flow">
      <Sec title="All Modules" intro="Each module covers one part of the product. Open one to see its topics.">
        <Rows numbered items={MODULES.map((m) => ({ title: m.name, text: `${m.topics.length} topics. ${m.topics[0].text}`, href: `/product-guide/${m.slug}` }))} />
      </Sec>
      <Related slugs={["platform", "features", "how-it-works"]} />
      </div>
      <Cta />
    </>
  );
}
