import { SITE } from "@/content/pages";
import { JsonLd, orgLd, pageMeta } from "@/components/Seo";
import RefHome from "@/components/ref-home/landing";
import HomeSections from "@/components/HomeSections";
import "./ref-home.css";

export const metadata = pageMeta("/", `${SITE.name} | ${SITE.tagline}`, SITE.description);

// The reference homepage below its navbar, running its own components (see research/capture/emit.cjs).
export default function Home() {
  return (
    <>
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Geist:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
      <div className="ref-home" data-theme="light">
        <RefHome />
      </div>
      <HomeSections />
      <div className="ref-home" data-theme="light" style={{ minHeight: 0 }}>
        <RefHome cta />
      </div>
      <JsonLd data={orgLd} />
    </>
  );
}
