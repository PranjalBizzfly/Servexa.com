import { toTitleCase as T } from "@/lib/title";
import { GROUPS, SITE, type Page, PAGES, HUBS } from "@/content/pages";
import { resolve } from "@/lib/links";
import { Breadcrumbs, JsonLd } from "./Seo";
import Icon from "./Icon";
import Extra from "./Extra";
import Scene3D from "./Scene3D";
import SplitWords from "./SplitWords";
import ContactForm from "./ContactForm";
import HeroMockup from "./HeroMockup";
import { RoleArt } from "./art/Art";
import { enrichedMarketing } from "@/lib/enriched";
import PricingPlans from "./PricingPlans";
import { ContentSections, IconList, Onward, Sec } from "./Flow";
import AboutTimeline from "./signature/AboutTimeline";
import PlatformStack from "./signature/PlatformStack";
import FeatureCards from "./signature/FeatureCards";
import RoleOrbit from "./signature/RoleOrbit";
import FeatureDemo from "./signature/FeatureDemo";

export function Cta({ title = "See Frubia in action", text = "Book A Call to see how Frubia can bring every product's requests into one tracked workspace." }) {
  return (
    <section className="wrap pb-12">
      <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-linear-to-r from-[#0a2f5c] to-[#0f172a] p-8 text-white md:flex-row">
        <div>
          <h2 className="text-2xl font-bold">{T(title)}</h2>
          <p className="mt-1 text-sm text-slate-300">{text}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <a href={SITE.app.bookCall} className="btn bg-white text-navy">Book A Call <Icon name="arrow" className="h-4 w-4" /></a>
          <a href={SITE.app.signup} className="btn border border-white/75">Sign Up</a>
        </div>
      </div>
    </section>
  );
}

export function Related({ slugs }: { slugs: string[] }) {
  const links = slugs.map(resolve).filter(Boolean) as NonNullable<ReturnType<typeof resolve>>[];
  return <Onward title="Related Pages" links={links} />;
}

export function Hero({ eyebrow, h1, lead, icon, crumbs, items }: { items: string[]; eyebrow: string; h1: string; lead: string; icon: string; crumbs: { name: string; href: string }[] }) {
  // The homepage highlights the end of its headline.
  const words = T(h1).split(" ");
  const tail = words.splice(words.length > 2 ? -2 : -1).join(" ");
  return (
    <section className="page-hero relative overflow-hidden">
      <Scene3D className="scene-hero" />
      <div className="wrap grid items-center gap-10 py-12 md:grid-cols-[1fr_auto] md:py-20">
        <div className="reveal">
          <Breadcrumbs items={crumbs} />
          <span className="eyebrow mt-6"><Icon name={icon} className="h-3.5 w-3.5" />{T(eyebrow)}</span>
          <h1 className="mt-5 max-w-3xl text-balance text-4xl font-extrabold leading-[1.1] tracking-tight md:text-[3.25rem]"><SplitWords text={words.join(" ")} /> <span className="hero-accent"><SplitWords text={tail} start={words.length} /></span></h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={SITE.app.signup} className="btn btn-primary">Start Free <Icon name="arrow" className="h-4 w-4" /></a>
            <a href={SITE.app.bookCall} className="btn btn-ghost">Book A Call</a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
            {["Secure Integration", "Role Based Access", "Real-time Tracking"].map((f) => <li key={f}>✓ {f}</li>)}
          </ul>
        </div>
        <HeroMockup title={crumbs[crumbs.length - 1].name} path={crumbs[crumbs.length - 1].href} icon={icon} items={[...new Set(items)]} />
      </div>
    </section>
  );
}

export default function PageView({ page }: { page: Page }) {
  const crumbs = [
    ...(page.group === "features" ? [{ name: "Features", href: "/features" }] : []),
    ...(page.group === "roles" ? [{ name: "Teams & roles", href: "/teams-and-roles" }] : []),
    { name: page.label, href: `/${page.slug}` },
  ];
  return (
    <>
      <Hero eyebrow={GROUPS[page.group].label} h1={page.h1} lead={page.lead} icon={page.icon} crumbs={crumbs} items={page.sections.flatMap((s) => (s.cards ?? s.steps)?.map((c) => c.title) ?? [s.h2])} />
      <div className="flow">
        {page.key === "contact" && <ContactForm kind="inquiry" />}
        {/* Each page family has its own signature section (src/components/signature). */}
        {page.key === "about" && <AboutTimeline />}
        {page.key === "platform" && <PlatformStack />}
        {/* The contact form's side panel already covers the contact page's own sections. */}
        <ContentSections sections={page.key === "contact" ? [] : page.sections} />
        {/* Plans follow the page's own content, before the longer explanations and FAQs. */}
        <PricingPlans />
        <Extra entry={enrichedMarketing(page.key)} start={page.sections.length} />
        <Related slugs={page.related} />
      </div>
      <Cta />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: page.title, description: page.description, url: `${SITE.url}/${page.slug}` }} />
    </>
  );
}

export function HubView({ hubKey }: { hubKey: "features" | "roles" }) {
  const hub = HUBS[hubKey];
  const items = PAGES.filter((p) => p.group === hub.group);
  return (
    <>
      <Hero items={items.map((p) => p.label)} eyebrow={GROUPS[hub.group].label} h1={hub.h1} lead={hub.lead} icon={hubKey === "features" ? "layers" : "users"} crumbs={[{ name: hubKey === "features" ? "Features" : "Teams & roles", href: hubKey === "features" ? "/features" : "/teams-and-roles" }]} />
      <div className="flow">
      {hubKey === "roles" && <RoleOrbit />}
      <Sec title={`Browse ${GROUPS[hub.group].label}`} intro={GROUPS[hub.group].blurb}>
        {hubKey === "features"
          ? <><FeatureCards items={items} /><FeatureDemo /></>
          : <IconList cols={3} items={items.map((p) => ({ title: p.label, text: p.lead, href: `/${p.slug}`, icon: p.icon, art: <RoleArt slug={p.slug} /> }))} />}
      </Sec>
      <PricingPlans />
      <Extra entry={enrichedMarketing(hubKey)} />
      <Related slugs={hub.related} />
      </div>
      <Cta />
    </>
  );
}
