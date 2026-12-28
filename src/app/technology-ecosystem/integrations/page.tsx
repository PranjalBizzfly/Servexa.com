import Scene3D from "@/components/Scene3D";
import IntegrationsDirectory from "@/components/IntegrationsDirectory";
import { Breadcrumbs, JsonLd, breadcrumbLd, pageMeta } from "@/components/Seo";
import { DIRECTORY, DIRECTORY_PATH, INTEGRATIONS_CONFIG, USED_CATEGORIES } from "@/content/integrations-directory";
import { SITE } from "@/content/pages";
import { canonical } from "@/lib/links";

// This route replaces the placeholder "Integrations" page of the Technology ecosystem section
// (key "ecosystem/integrations" in corporate.ts), which the catch-all route therefore skips.
const COUNT = DIRECTORY.length;
const crumbs = [{ name: "Integrations", href: DIRECTORY_PATH }];

export const metadata = pageMeta(
  DIRECTORY_PATH,
  `${COUNT} Frubia Integrations: Webhooks, SMTP, Google Meet | Frubia`,
  `Browse ${COUNT} ways Frubia connects: project API keys, the chat widget, outbound webhooks, SMTP email, the Claude plugin, SoftwareWatch and Google Meet.`,
);

export default function IntegrationsPage() {
  const url = canonical(DIRECTORY_PATH);
  return (
    <>
      <div className="explore-hero relative isolate overflow-hidden border-b border-line">
        <Scene3D className="scene-hero" />
        <div className="wrap pt-12 pb-20 md:pt-16">
          <Breadcrumbs items={crumbs} ld={false} />
          <p className="eyebrow mt-8">Technology ecosystem</p>
          <h1 className="mt-6 text-4xl font-extrabold md:text-6xl">{SITE.name} Integrations</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            {COUNT} ways your products, email, calendar and developer tools connect with {SITE.name}, across {USED_CATEGORIES.length} categories.
            Each product connects with its own project API key; every entry below links to the page that explains it.
          </p>
        </div>
      </div>
      <IntegrationsDirectory config={INTEGRATIONS_CONFIG} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { ...breadcrumbLd(crumbs), "@id": `${url}#breadcrumb` },
            {
              "@type": "CollectionPage",
              "@id": url,
              url,
              name: `${SITE.name} Integrations`,
              isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
              breadcrumb: { "@id": `${url}#breadcrumb` },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: COUNT,
                itemListElement: DIRECTORY.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.name, url: canonical(i.href) })),
              },
            },
          ],
        }}
      />
    </>
  );
}
