import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import Logo from "./Logo";
import Icon from "./Icon";
import { MODULES } from "@/lib/guide";
import { CORP_GROUPS } from "@/content/corporate";
import { PAGES, SITE, type Group } from "@/content/pages";

// Paste each profile URL into href. Until then the icon shows without a link.
const SOCIALS: { name: string; color: string; href: string; path: string }[] = [
  { name: "Facebook", color: "bg-[#1877f2]", href: "", path: "M14 8h3V4h-3c-2.8 0-4.5 1.7-4.5 4.6V11H7v4h2.5v7h4v-7h3l.7-4h-3.7V9c0-.7.3-1 .5-1Z" },
  { name: "Instagram", color: "bg-linear-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af]", href: "", path: "M8 2h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6Zm0 2a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4H8Zm4 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.2-3.4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" },
  { name: "LinkedIn", color: "bg-[#0a66c2]", href: "", path: "M4 9h4v12H4V9Zm2-6a2.3 2.3 0 1 1 0 4.6A2.3 2.3 0 0 1 6 3Zm4 6h3.8v1.7c.6-1 1.9-2 3.8-2 4 0 4.4 2.5 4.4 5.8V21h-4v-5.800c0-1.400 0-3-1.900-3s-2.100 1.400-2.100 2.900V21h-4V9Z" },
  { name: "X", color: "bg-black", href: "", path: "M3 3h5.3l4.2 5.800L17.6 3H20l-6.400 7.400L21 21h-5.300l-4.500-6.200L5.800 21H3.4l6.7-7.700L3 3Zm3.4 1.700 10.200 14.600h1.4L7.8 4.700H6.4Z" },
  { name: "YouTube", color: "bg-[#e60023]", href: "", path: "M22 8.200a3 3 0 0 0-2.100-2.100C18 5.600 12 5.600 12 5.600s-6 0-7.900.5A3 3 0 0 0 2 8.200 31 31 0 0 0 1.600 12 31 31 0 0 0 2 15.800a3 3 0 0 0 2.100 2.100c1.900.5 7.900.5 7.900.5s6 0 7.900-.5a3 3 0 0 0 2.100-2.100 31 31 0 0 0 .4-3.800 31 31 0 0 0-.4-3.800ZM10 15V9l5.200 3L10 15Z" },
];

const CARDS = [
  { name: "Mastercard", bg: "bg-[#1a5fb4]", art: <><circle cx="19" cy="16" r="8" fill="#eb001b" /><circle cx="31" cy="16" r="8" fill="#f79e1b" fillOpacity=".9" /></> },
  { name: "Maestro", bg: "bg-[#0a2a66]", art: <><circle cx="19" cy="16" r="8" fill="#0099df" /><circle cx="31" cy="16" r="8" fill="#ed0006" fillOpacity=".85" /></> },
  { name: "Diners Club", bg: "bg-[#e8ebf0]", art: <><circle cx="25" cy="16" r="10" fill="none" stroke="#0079be" strokeWidth="2.500" /><path d="M22 10v12M28 10v12" stroke="#0079be" strokeWidth="2.500" /></> },
  { name: "PayPal", bg: "bg-[#fff]", art: <text x="25" y="22" textAnchor="middle" fontSize="18" fontWeight="800" fontStyle="italic" fill="#003087">P</text> },
  { name: "American Express", bg: "bg-[#1f72cd]", art: <g fontSize="7" fontWeight="800" fill="#fff" textAnchor="middle"><text x="25" y="15">AMERICAN</text><text x="25" y="23">EXPRESS</text></g> },
  { name: "Visa", bg: "bg-[#fff]", art: <text x="25" y="21" textAnchor="middle" fontSize="13" fontWeight="800" fontStyle="italic" fill="#1a1f71">VISA</text> },
];

const HIGHLIGHTS = [
  { title: "Ticket Workflow", text: "Every request, tracked", href: "ticket-workflow", icon: "layers" },
  { title: "Reports", text: "Reports and analytics", href: "reports-analytics", icon: "info" },
  { title: "Security", text: "Accounts and access", href: "account-security", icon: "users" },
];

const WHY = ["Every product in one workspace", "Requests routed to the right team", "SLAs tracked on each ticket", "Customer ratings after resolution"];

type Item = { label: string; href: string };

// The four standard bottom-bar links; every page exists, so all four are links.
const BOTTOM_LINKS: Item[] = [
  { label: "Privacy Policy", href: "/legal/privacy-policy" },
  { label: "Terms and Conditions", href: "/legal/terms-and-conditions" },
  { label: "Sitemap", href: "/sitemap.xml" },
  { label: "API Integration", href: "/technology-ecosystem/api" },
];

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <p className="relative border-b border-white/10 pb-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-white after:absolute after:-bottom-px after:left-0 after:h-0.5 after:w-6 after:bg-[#4c9bf0]">
      {children}
    </p>
  );
}

// Same sizes as section 2 (standard §2.5): 13px links at a 21px pitch.
const groupLink = "block truncate text-[13px] leading-[21px] text-[#a9b4c6] transition-colors hover:text-[#6cb2ff]";

function Column({ title, items, all }: { title: string; items: Item[]; all?: { href: string; count: number } }) {
  return (
    <nav aria-label={title} className="mb-8 break-inside-avoid">
      <Heading>{title}</Heading>
      <ul className="mt-4">
        {items.map((i) => (<li key={i.href}><Link className={groupLink} href={i.href}>{T(i.label)}</Link></li>))}
      </ul>
      {all && (
        <Link href={all.href} className="mt-3 inline-flex h-7 items-center rounded-full border border-[#4c9bf0]/40 px-3 text-[11px] font-semibold text-[#6cb2ff] hover:bg-[#4c9bf0]/15">
          All {all.count} Pages
        </Link>
      )}
    </nav>
  );
}

export default function Footer() {
  const pagesIn = (...g: Group[]) => PAGES.filter((p) => g.includes(p.group)).map((p) => ({ label: p.label, href: `/${p.slug}` }));
  const find = (end: string) => PAGES.find((p) => p.key.endsWith(end))?.slug;
  const features = pagesIn("features");
  // Long modules fill the detail columns, so no column ends far above its neighbours.
  const big = [...MODULES].sort((a, b) => b.topics.length - a.topics.length);
  // Section 2: fixed standard positions, read column by column. Groups not in the standard go last.
  const layout = [
    ["About", "Offerings", "Customers", "Resources"],
    ["Partners and affiliates", "Corporate", "Trust and security"],
    ["Feedback and reporting", "Support and contact", "Legal"],
    ["Customer ecosystem", "Business ecosystem", "Technology ecosystem"],
    ["Corporate ecosystem", "Deals and offers"],
  ];
  const placed = new Set(layout.flat());
  // Pricing pages belong in section 1 (standard §2.2), so the Pricing group is not shown in section 2.
  const extra = CORP_GROUPS.map((g) => g[0].group).filter((n) => !placed.has(n) && n !== "Pricing");
  const pricing = (CORP_GROUPS.find((g) => g[0].group === "Pricing") ?? []).map((p) => ({ label: p.label, href: `/${p.slug}` }));
  const DEAL_ORDER = ["black-friday", "cyber-monday", "11-11-singles-day", "christmas", "new-year", "boxing-day", "year-end-clearance", "easter", "valentines-day", "summer-sale", "spring-sale", "halloween", "world-productivity-day", "back-to-business", "anniversary", "founders-day", "flash-sale", "lifetime-deal", "startup-small-business", "secret-deal"];
  const dealRank = (key: string) => { const i = DEAL_ORDER.indexOf(key.replace("deals/", "")); return i < 0 ? DEAL_ORDER.length : i; };
  const s2 = [...layout.flat(), ...extra]
    .map((n) => CORP_GROUPS.find((g) => g[0].group === n))
    .filter((g) => g !== undefined)
    .map((g) => (g[0].group === "Deals and offers" ? [...g].sort((a, b) => dealRank(a.key) - dealRank(b.key)) : g));
  const s2Columns = layout.map((col, i) => s2.filter((g) => (i === 4 ? !layout.slice(0, 4).flat().includes(g[0].group) : col.includes(g[0].group))));
  const columns = [
    { title: "Features", items: features.slice(0, 8), all: { href: "/features", count: features.length } },
    { title: "Platform", items: pagesIn("platform", "company") },
    { title: "Teams & roles", items: [{ label: "All roles", href: "/teams-and-roles" }, ...pagesIn("roles")] },
    { title: "Product guide", items: MODULES.slice(0, 8).map((m) => ({ label: m.name, href: `/product-guide/${m.slug}` })), all: { href: "/product-guide", count: MODULES.length } },
    ...big.slice(0, 4).map((m) => ({
      title: m.name,
      items: m.topics.slice(0, 8).map((t) => ({ label: t.title, href: `/product-guide/${m.slug}/${t.slug}` })),
      all: { href: `/product-guide/${m.slug}`, count: m.topics.length },
    })),
    // Moved from section 2 and the bottom bar (no Company group in section 1, so it is a grid group of its own).
    { title: "Pricing", items: [...pricing, { label: "Fair Price Guarantee", href: "/pricing/fair-price-guarantee" }] },
  ];
  // Balancing (standard §2.3): modules 5 and 6 sit under the side columns' fixed items, so the side columns end near the grid.
  const sideModule = (i: number) => {
    const m = big[i];
    return m && <Column title={m.name} items={m.topics.slice(0, 8).map((t) => ({ label: t.title, href: `/product-guide/${m.slug}/${t.slug}` }))} all={{ href: `/product-guide/${m.slug}`, count: m.topics.length }} />;
  };

  return (
    <footer className="border-t border-white/10 bg-[#060b14] text-white">
      <p className="mx-auto w-fit rounded-b-2xl bg-linear-to-r from-[#1268d0] to-[#0a3a75] px-9 py-2.5 text-center text-base font-bold italic">
        Every Request, In Plain Sight
      </p>

      <div className="mx-auto max-w-[1835px] px-5 sm:px-10 xl:px-16">
        <div className="grid gap-10 pt-14 lg:grid-cols-[1fr_3fr] 2xl:grid-cols-[340px_1fr_228px]">
          <div className="lg:border-r lg:border-white/10 lg:pr-10">
            <Logo />
            <p className="mt-6 leading-relaxed text-[#c3cde0]">Centralized support for every product: tickets, live chat, SLAs and routing in one tracked workspace.</p>
            <Link href="/about-servexa/awards" className="recognition-badge mt-6">
              <span className="recognition-medal" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="9" r="6" /><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7" /></svg>
              </span>
              <span>
                <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#f2c14e]">Recognition</span>
                <span className="block text-sm font-bold text-white">View Our Recognition</span>
              </span>
            </Link>
            <p className="mt-7 text-[13px] font-extrabold uppercase tracking-[0.08em]">Follow Us</p>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {SOCIALS.map((s, i) => {
                const cls = `grid h-11 w-11 place-items-center rounded-xl text-white ring-1 ring-inset ring-white/20 shadow-lg shadow-black/40 social-icon ${s.color}`;
                const icon = <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d={s.path} /></svg>;
                return (
                  <li key={s.name} className="social-item" style={{ animationDelay: `${i * 0.15}s` }}>
                    {s.href
                      ? <a href={s.href} aria-label={s.name} target="_blank" rel="noopener noreferrer" className={cls}>{icon}</a>
                      : <span role="img" aria-label={s.name} className={cls}>{icon}</span>}
                  </li>
                );
              })}
            </ul>
            <ul className="mt-8 space-y-2.5">
              {HIGHLIGHTS.map((h) => {
                const slug = find(h.href);
                return slug && (
                  <li key={h.title}>
                    <Link href={`/${slug}`} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 hover:border-[#4c9bf0]/50">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#4c9bf0]/15 text-[#6cb2ff]"><Icon name={h.icon} className="h-4 w-4" /></span>
                      <span><span className="block text-sm font-bold">{h.title}</span><span className="block text-xs text-[#a9b4c6]">{h.text}</span></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-10">{sideModule(4)}</div>
          </div>

          <div className="grid content-start gap-x-7 sm:grid-cols-2 md:grid-cols-4">
            {columns.map((c) => <Column key={c.title} {...c} />)}
          </div>

          <div className="lg:col-span-2 2xl:col-span-1 2xl:border-l 2xl:border-white/10 2xl:pl-8">
            <Heading>Why Servexa</Heading>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-1">
              {WHY.map((w) => (
                <li key={w} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3 text-sm font-bold">
                  <span className="text-[#6cb2ff]" aria-hidden="true">✓</span>{T(w)}
                </li>
              ))}
            </ul>
            <div className="mt-4 mb-10 grid max-w-sm gap-3.5">
              <Link href="/company/contact-sales" className="rounded-full border border-white/20 py-3 text-center text-sm font-extrabold hover:border-[#4c9bf0]">Talk To Sales →</Link>
              <a href={SITE.app.login} className="flex items-center justify-between rounded-full bg-linear-to-r from-[#1268d0] to-[#0a3a75] px-6 py-4 text-sm font-extrabold uppercase tracking-wide">Sign In <span aria-hidden="true">↗</span></a>
            </div>
            {sideModule(5)}
          </div>
        </div>

        {/* desktop: 5 fixed columns; narrower: one flow in reading order (3 columns, then 1) */}
        <div className="grid items-start gap-x-10 border-t border-white/10 pt-10 pb-12 md:grid-cols-3 xl:grid-cols-5">
          {s2Columns.map((col, i) => (
            <div key={i} className="contents xl:block">
              {col.map((pages) => (
                <nav key={pages[0].group} aria-label={pages[0].group} className="mb-8 xl:last:mb-0">
                  <Heading>{pages[0].group}</Heading>
                  <ul className="mt-4">
                    {pages.map((p) => (<li key={p.slug}><Link className={groupLink} href={`/${p.slug}`}>{T(p.label)}</Link></li>))}
                  </ul>
                </nav>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar (header-footer standard §4.1). Row 1: WE ACCEPT + cards, centred. Row 2: copyright left, Made with mengo.si centred, the four standard links right. */}
      <div className="border-t border-white/10 bg-black">
        <div className="mx-auto flex max-w-[1835px] flex-wrap items-center justify-center gap-2 px-5 py-3.5 sm:px-10 xl:px-16">
          <p className="mr-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#a9b4c6]">We Accept</p>
          {CARDS.map((c) => (
            <svg key={c.name} viewBox="0 0 50 32" role="img" aria-label={c.name} className={`h-8 w-[50px] rounded-md ${c.bg}`}>{c.art}</svg>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10 bg-black">
        <div className="mx-auto grid max-w-[1835px] items-center justify-items-center gap-2 px-5 py-3.5 text-sm text-[#a9b4c6] sm:px-10 lg:grid-cols-[1fr_auto_1fr] xl:px-16">
          <p className="order-2 lg:order-1 lg:justify-self-start">© {new Date().getFullYear()} Servexa. All Rights Reserved.</p>
          <p className="order-3 font-bold text-white lg:order-2">Made with <a href="https://mengo.si" target="_blank" rel="noopener noreferrer" className="text-[#6cb2ff] hover:underline">mengo.si</a></p>
          <ul className="order-1 flex flex-wrap items-center justify-center gap-x-2 text-[13px] lg:order-3 lg:justify-self-end">
            {BOTTOM_LINKS.map((l, i) => (
              <li key={l.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">·</span>}
                <Link className="transition-colors hover:text-[#6cb2ff]" href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
