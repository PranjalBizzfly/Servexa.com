import { SITE } from "@/content/pages";
import { JsonLd, orgLd, pageMeta } from "@/components/Seo";
import RefHome from "@/components/ref-home/landing";
import HomeSections from "@/components/HomeSections";
import HomeDepth from "@/components/HomeDepth";
import LuxeHome from "@/components/luxe/LuxeHome";
import { DashboardPreview, IntegrationsBand } from "@/components/HomeExtras";
import AwardShowcase from "@/components/recognition/AwardShowcase";
import PricingPlans from "@/components/PricingPlans";
import "./ref-home.css";

export const metadata = pageMeta("/", `${SITE.name} | ${SITE.tagline}`, SITE.description);

/** The copied landing sections (see research/capture/emit.cjs) run inside their own light-themed wrapper. */
const Ref = ({ only }: { only: NonNullable<Parameters<typeof RefHome>[0]["only"]> }) => (
  <div className="ref-home" data-theme="light" style={{ minHeight: 0 }}><RefHome only={only} /></div>
);

// Order: hero with the live simulation, metrics, feature cards (LuxeHome), recognition, dashboard and analytics, ticket management, team collaboration,
// workflow and support management, integrations, pricing, FAQ, final call to action.
export default function Home() {
  return (
    <>
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Geist:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
      {/* Hero, metrics rings and the three feature cards over one moving ambient background */}
      <LuxeHome />
      {/* Awards band. Filled from verifiedAwards; reserved slots until then. */}
      <AwardShowcase />

      {/* Dashboard and analytics preview */}
      <DashboardPreview />
      {/* Ticket management */}
      <Ref only={["howItWorks"]} />
      <HomeSections only={["steps"]} />
      {/* Team collaboration */}
      <Ref only={["assign", "chat"]} />
      <HomeSections only={["roles"]} />
      {/* Workflow and support management */}
      <Ref only={["line", "ideas"]} />
      <HomeSections only={["safeguards", "capabilities", "modules"]} />
      {/* Integrations */}
      <Ref only={["products"]} />
      <IntegrationsBand />
      {/* The current offer, once per session, only while an approved offer is live. */}
      {/* Pricing, FAQ, final call to action */}
      <PricingPlans standalone />
      <HomeSections only={["faq"]} />
      <div className="ref-home" data-theme="light" style={{ minHeight: 0 }}>
        <RefHome cta />
      </div>
      <HomeDepth />
      <JsonLd data={orgLd} />
    </>
  );
}
