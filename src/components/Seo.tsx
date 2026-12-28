import Link from "next/link";
import { SITE } from "@/content/pages";
import { canonical } from "@/lib/links";

export type Crumb = { name: string; href: string };

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const breadcrumbLd = (items: Crumb[]) => {
  const all = [{ name: "Home", href: "/" }, ...items];
  return { "@type": "BreadcrumbList", itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: canonical(c.href) })) };
};

/** `ld={false}` when the page puts the BreadcrumbList in its own @graph. */
export function Breadcrumbs({ items, ld = true }: { items: Crumb[]; ld?: boolean }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((c, i) => (
            <li key={c.href} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>/</span>}
              {i < all.length - 1 ? <Link href={c.href} className="hover:text-navy">{c.name}</Link> : <span aria-current="page" className="text-ink">{c.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
      {ld && <JsonLd data={{ "@context": "https://schema.org", ...breadcrumbLd(items) }} />}
    </>
  );
}

export const orgLd = { "@context": "https://schema.org", "@type": "Organization", name: SITE.name, url: SITE.url, description: SITE.description };

export function pageMeta(path: string, title: string, description: string) {
  const url = canonical(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website" as const, siteName: SITE.name },
    twitter: { card: "summary_large_image" as const, title, description },
  };
}
