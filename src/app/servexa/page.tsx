import Link from "next/link";
import Icon from "@/components/Icon";
import Logo from "@/components/Logo";
import { pageMeta } from "@/components/Seo";
import { Compare, Demo, Engine, HeroCards, Popup, Showcase, StickyBar, Workflow, type Feature } from "@/components/launch/Landing";
import { Band, Section } from "@/components/launch/Parts";
import PointerGlow from "@/components/launch/PointerGlow";
import Typed from "@/components/launch/Typed";
import { PAGES, SITE } from "@/content/pages";
import "../launch.css";

export const metadata = pageMeta("/servexa", "Servexa: One Workspace For Every Product", "See how Servexa receives, routes, tracks and resolves support requests from every product in one workspace.");

const TICKER = ["Tickets", "Live chat", "SLA tracking", "Smart assignment", "Feature suggestions", "Customer ratings", "Role based access", "Audit trail"];

const FEATURES: Feature[] = [
  { name: "Ticket workflow", text: "Every ticket moves through clear stages with an owner and a full timeline.", href: "/features", rows: ["Payment issue · assigned", "API error · in progress", "Export delay · resolved"] },
  { name: "Live chat", text: "Customers chat from inside your product, and the chat is rated when it closes.", href: "/features", rows: ["Customer: Can't sign in", "Agent: Checking now", "Chat closed · rating requested"] },
  { name: "SLA management", text: "SLA clocks run on each ticket so due work is visible.", href: "/features", rows: ["First response due in 12 min", "Resolution on track", "SLA met"] },
  { name: "Smart assignment", text: "When someone is away, their work moves using the mode your team picks.", href: "/features", rows: ["Owner on leave", "Ticket reassigned", "SLA on track"] },
  { name: "Feature suggestions", text: "Ideas are validated and approved by a manager before developers see them.", href: "/features", rows: ["Suggestion received", "Validated", "Approved for development"] },
];

const INTEGRATIONS = [
  ["Project API key", "Connect each of your own products securely.", "Connect"],
  ["Chat widget", "Let customers chat from inside your product.", "In product"],
  ["Claude plugin", "A documented path for developers connecting an application.", "Developers"],
  ["Central data platforms", "Approved platforms read data through a gateway with their own keys.", "Data access"],
];

const FAQ = [
  ["What is Servexa?", SITE.description],
  ["How do I connect a product?", "Register each product and connect it with its own project API key. Tickets and feature ideas then arrive automatically."],
  ["What happens when someone is away?", "Their work moves using the mode your team picks, so a ticket never sits with someone who is away."],
  ["Can customers chat with support?", "Yes. Customers chat from inside your product, and the chat is rated when it closes."],
  ["Is there a free trial?", "Yes, a free 14-day trial with no card needed."],
];

const COLUMNS: { title: string; links: [string, string][] }[] = [
  { title: "Product", links: [["Showcase", "#showcase"], ["How it works", "#engine"], ["FAQ", "#faq"], ["Product guide", "/product-guide"]] },
  { title: "Company", links: [["About Servexa", "/company/about-servexa"], ["Awards", "/about-servexa/awards"], ["Contact sales", "/company/contact-sales"]] },
  { title: "Resources", links: [["Features", "/features"], ["Teams and roles", "/teams-and-roles"], ["Pricing", "/pricing"], ["Fair Price Guarantee", "/pricing/fair-price-guarantee"]] },
  { title: "Legal", links: [["Privacy policy", "/legal/privacy-policy"], ["Terms", "/legal/terms-and-conditions"], ["Cookie policy", "/legal/cookie-policy"]] },
];

export default function LandingPage() {
  const roles = PAGES.filter((p) => p.group === "roles");
  return (
    <div className="landing3d">
      <Popup />
      <PointerGlow />
      <div className="launch-hero">
        <div className="wrap grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="eyebrow">Support management platform</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight md:text-6xl"><Typed text="Every product's requests," accent="one clear workspace." /></h1>
            <p className="mt-5 max-w-xl text-lg text-muted">{SITE.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={SITE.app.signup} className="btn btn-primary">Start free</a>
              <a href="#showcase" className="btn btn-ghost">Explore features</a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {["Free 14-day trial", "No card needed", "Role based access"].map((x) => <li key={x}>✓ {x}</li>)}
            </ul>
          </div>
          <HeroCards />
        </div>
      </div>

      <div className="ticker border-y border-line py-4">
        <ul>{[...TICKER, ...TICKER].map((t, i) => <li key={i} aria-hidden={i >= TICKER.length}>{t}</li>)}</ul>
      </div>

      <Section label="Try it" title="Follow one request" text="A small simulation of how a request moves."><Demo /></Section>
      <Section id="engine" label="The engine" title="How it works"><Engine /></Section>
      <Band title="Put every request in one place" text="Start with one product and add the rest when you are ready." primary={["Start free", SITE.app.signup]} secondary={["Book a demo", SITE.app.bookCall]} />
      <Section id="showcase" label="Features" title="See what each part does"><Showcase features={FEATURES} /></Section>

      <Section label="Integrations" title="How your products connect">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INTEGRATIONS.map(([t, d, tag], n) => <div key={t} className="card p-6"><span className="icon-chip mb-4"><Icon name={["layers", "users", "info", "layers"][n]} /></span><p className="mb-3 text-xs font-extrabold uppercase tracking-widest text-accent2">{tag}</p><h3 className="font-bold">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p></div>)}
        </div>
      </Section>

      <Section label="Workflow" title="Step by step">
        <Workflow />
      </Section>
      <Band title="Ready to see your own workflow?" text="Walk through it with the team." primary={["Book a demo", SITE.app.bookCall]} />

      <Section label="Before and after" title="Drag to compare"><Compare /></Section>

      <Section label="Audience" title="Who it is for">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map((r, n) => <Link key={r.slug} href={`/${r.slug}`} className="card p-6"><p className="mb-3 text-3xl font-extrabold text-accent">0{n + 1}</p><span className="icon-chip mb-3"><Icon name={r.icon} /></span><h3 className="font-bold">{r.label}</h3><p className="mt-2 text-sm text-muted">{r.lead}</p><p className="mt-4 text-sm font-bold text-accent2">Read more →</p></Link>)}
        </div>
      </Section>
      <Band title="Give every role a clear view" text="Everyone sees only what their role and applications allow." primary={["Create your account", SITE.app.signup]} />

      <Section id="faq" label="FAQ" title="Questions, answered">
        <div className="mx-auto max-w-3xl space-y-3">
          {FAQ.map(([q, a], n) => (
            <details key={q} name="landing-faq" open={n === 0} className="faq-item">
              <summary>{q}<span aria-hidden="true" className="faq-plus">+</span></summary>
              <p className="px-5 pb-5 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <div className="relative">
        <div className="wrap flex justify-center gap-3" aria-hidden="true">{["Tickets", "Chat", "Ratings"].map((x) => <span key={x} className="chip floaty">{x}</span>)}</div>
        <Band title="One platform. Every product." text="Free 14-day trial. No card needed. Set up in minutes." primary={["Start free", SITE.app.signup]} secondary={["Talk to sales", "/company/contact-sales"]} />
      </div>
      <StickyBar />

      <footer className="mt-12 border-t border-line bg-tint">
        <div className="wrap grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div>
            <Logo onLight />
            <p className="mt-4 text-sm text-muted">Centralized support for every product in one tracked workspace.</p>
            <div className="mt-4 flex gap-2">
              <a href={SITE.app.signup} className="btn btn-primary !py-2">Sign up</a>
              <a href={SITE.app.login} className="btn btn-ghost !py-2">Login</a>
            </div>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="font-bold">{c.title}</p>
              <ul className="mt-3 space-y-2 text-sm text-muted">{c.links.map(([l, h]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="wrap flex flex-wrap gap-5 border-t border-line py-5 text-sm text-muted">
          <Link href="/">Main Website</Link>
          <Link href="/explore">All Pages</Link>
          <a href="#main">Back To Top</a>
        </div>
      </footer>
    </div>
  );
}
