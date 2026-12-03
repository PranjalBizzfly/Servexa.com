import Scene3D from "@/components/Scene3D";
import Link from "next/link";
import Directory from "@/components/Directory";
import { pageMeta } from "@/components/Seo";
import { SECTIONS, PAGE_COUNT } from "@/lib/directory";

export const metadata = pageMeta("/explore", "Explore All Pages | Servexa", "Every Servexa page in one place. Filter by section or type to find a page by name.");

export default function Explore() {
  return (
    <>
      <div className="explore-hero relative isolate overflow-hidden border-b border-line">
        <Scene3D className="scene-hero" />
        <div className="wrap py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/">Home</Link> <span aria-hidden="true">›</span> <span className="font-bold text-ink">Explore All Pages</span>
          </nav>
          <p className="eyebrow mt-8">Directory</p>
          <h1 className="mt-6 text-4xl font-extrabold md:text-6xl">Every Page, In One Place</h1>
          <p className="mt-5 max-w-2xl text-lg">{PAGE_COUNT} pages across {SECTIONS.length} sections. Filter by section, or type to find a page by name.</p>
        </div>
      </div>
      <Directory />
    </>
  );
}
