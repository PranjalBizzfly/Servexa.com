import Link from "next/link";
import { Faq, IconList, Sec, Timeline } from "@/components/Flow";
import Icon from "@/components/Icon";
import IntegrationsDirectory from "@/components/IntegrationsDirectory";
import Scene3D from "@/components/Scene3D";
import { Breadcrumbs, JsonLd, breadcrumbLd, pageMeta } from "@/components/Seo";
import { API_CONFIG, API_DIRECTORY, API_PATH } from "@/content/api-directory";
import { CONNECT_STEPS, NOT_PUBLISHED, SECURITY } from "@/content/api-integration";
import { SITE } from "@/content/pages";
import { canonical } from "@/lib/links";

// This route replaces the placeholder "API" page of the Technology ecosystem section
// (key "ecosystem/api" in corporate.ts), which the catch-all route therefore skips.
// The directory lists every API topic of the product guide; see src/content/api-directory.ts.
const COUNT = API_DIRECTORY.length;
const crumbs = [{ name: "API Integration", href: API_PATH }];

export const metadata = pageMeta(
  API_PATH,
  `Frubia API Integration: ${COUNT} Keys, Webhooks & Plugin Resources | Frubia`,
  `Browse ${COUNT} Frubia API resources: project API keys, signed outbound webhooks, the Claude plugin and its versioned contract, and the key-protected gateway for data platforms.`,
);

const FAQ = [
  { q: "How does my product connect to Frubia?", a: "Register it as an application. Frubia generates its code, ticket prefix and a one-time integration key. Once the connection is approved and active, the product can submit support tickets and feature suggestions." },
  { q: "How do I know a webhook really came from Frubia?", a: "Every delivery is signed with the application's signing secret, so the application can check it. Rotating the secret stops the old one at once." },
  { q: "What if a key leaks?", a: "Regenerate or revoke it from the application's Credential tab. A data platform key can be disabled (undoable) or revoked for good; a revoked platform gets a 401 until it is given a new key." },
  { q: "Can the guide token submit tickets?", a: "No. It is read-only and only reads the integration documentation, for the Claude plugin and the automatic guide-update check." },
  { q: "Is there a public API reference?", a: "Not yet. A public reference with every endpoint, published rate limits and official SDKs have not been released. Connected applications follow the versioned integration contract that the Claude plugin reads." },
];

export default function ApiIntegrationPage() {
  const url = canonical(API_PATH);
  return (
    <>
      <div className="explore-hero relative isolate overflow-hidden border-b border-line">
        <Scene3D className="scene-hero" />
        <div className="wrap pt-12 pb-20 md:pt-16">
          <Breadcrumbs items={crumbs} ld={false} />
          <p className="eyebrow mt-8">Technology ecosystem</p>
          <h1 className="mt-6 text-4xl font-extrabold md:text-6xl">{SITE.name} API Integration</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            Connect your own products to {SITE.name}. Each product gets its own API key to send support tickets and feature suggestions, receives signed
            webhooks when their status changes, and can be built with the {SITE.name} Claude plugin against a versioned integration contract.
            Browse all {COUNT} API resources across {API_CONFIG.categories.length} categories below.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/product-guide/claude-plugin-guide" className="btn btn-primary">Start With The Claude Plugin</Link>
            <Link href="/technology-ecosystem/integrations" className="btn btn-ghost">All Integrations</Link>
          </div>
        </div>
      </div>

      <IntegrationsDirectory config={API_CONFIG} />

      {/* After the directory: the connection steps in order, the security rules, what is not published, and the FAQ. */}
      <div className="flow">
        <Sec id="connect" title="How A Product Gets Connected" intro="A connection moves from registered to connected, or to rejected and revoked. These are the steps, in order." tint center>
          <Timeline steps={CONNECT_STEPS.map((x) => ({ title: x.name, text: x.text, href: x.href }))} />
        </Sec>

        <Sec id="security" title="Security Built In" center>
          <IconList cols={3} icon="shield" items={SECURITY.map((x) => ({ title: x.name, text: x.text }))} />
        </Sec>

        <section aria-labelledby="not-yet" className="fl fl-callout reveal-scroll">
          <span className="fl-callout-ic"><Icon name="info" className="h-6 w-6" /></span>
          <div>
            <h2 id="not-yet">Not Published Yet</h2>
            <p>These are not available today, so this page does not describe them:</p>
            <ul className="mt-4 flex flex-wrap gap-3">
              {NOT_PUBLISHED.map((n) => <li key={n} className="chip">{n}</li>)}
            </ul>
            <p className="mt-4">
              Need something specific? <Link href="/company/contact-sales" className="font-bold text-accent2 underline">Contact sales</Link> or{" "}
              <a href={SITE.app.bookCall} className="font-bold text-accent2 underline">book a call</a>.
            </p>
          </div>
        </section>

        <Faq items={FAQ} />
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { ...breadcrumbLd(crumbs), "@id": `${url}#breadcrumb` },
            {
              "@type": "CollectionPage",
              "@id": url,
              url,
              name: `${SITE.name} API Integration`,
              about: { "@type": "SoftwareApplication", name: SITE.name, url: SITE.url },
              isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
              breadcrumb: { "@id": `${url}#breadcrumb` },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: COUNT,
                itemListElement: API_DIRECTORY.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.name, url: canonical(i.href) })),
              },
            },
          ],
        }}
      />
    </>
  );
}
