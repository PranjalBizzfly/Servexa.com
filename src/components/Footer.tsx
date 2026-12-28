import Link from "next/link";
import CurrentYear from "./CurrentYear";
import FooterDeals from "./FooterDeals";
import Icon from "./Icon";
import Logo from "./Logo";
import { DEALS_PATH, todayIn } from "@/lib/deals";
import { getModule, MODULES } from "@/lib/guide";
import { toTitleCase as T } from "@/lib/title";
import { CORP, CORP_GROUPS, type CorpPage } from "@/content/corporate";
import { PAGES, SITE } from "@/content/pages";
import "./footer.css";

/*
 * Mega-footer on every page except the landing page (which uses FooterCompact), in three sections:
 *   1. a tagline pill on the top border, the brand column, then five link columns;
 *   2. the company directory: every corporate page group, plus the live Deals and Offers list (FooterDeals);
 *   3. the bottom bar: "We Accept" payment cards, then copyright, "Made with mengo.si" and the legal links.
 * Every link points at a page that exists. The guide groups are built from the product guide
 * data (the first eight topics of a module), so they stay in step with the guide pages.
 * data-own: the footer has its own entrance (footer.css), so the site-wide per-item reveal skips its links.
 */

// Standard order: Facebook · Instagram · LinkedIn · X, then Email. No profile URLs are known yet:
// paste each one into href; until then the icon shows without a link.
const SOCIALS: { name: string; cls: string; href: string; path: string }[] = [
  { name: "Facebook", cls: "is-fb", href: "", path: "M14 8h3V4h-3c-2.8 0-4.5 1.7-4.5 4.6V11H7v4h2.5v7h4v-7h3l.7-4h-3.7V9c0-.7.3-1 .5-1Z" },
  { name: "Instagram", cls: "is-ig", href: "", path: "M8 2h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6Zm0 2a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4H8Zm4 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.2-3.4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" },
  { name: "LinkedIn", cls: "is-in", href: "", path: "M4 9h4v12H4V9Zm2-6a2.3 2.3 0 1 1 0 4.6A2.3 2.3 0 0 1 6 3Zm4 6h3.8v1.7c.6-1 1.9-2 3.8-2 4 0 4.4 2.5 4.4 5.8V21h-4v-5.8c0-1.4 0-3-1.9-3s-2.1 1.4-2.1 2.9V21h-4V9Z" },
  { name: "X", cls: "is-x", href: "", path: "M3 3h5.3l4.2 5.8L17.6 3H20l-6.4 7.4L21 21h-5.3l-4.5-6.2L5.8 21H3.4l6.7-7.7L3 3Zm3.4 1.7 10.2 14.6h1.4L7.8 4.7H6.4Z" },
  // Mail: links to SITE.email (NEXT_PUBLIC_CONTACT_EMAIL) once it is set.
  { name: "Email", cls: "is-mail", href: SITE.email ? `mailto:${SITE.email}` : "", path: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1 2.4V17h16V7.4l-8 5.3-8-5.3ZM5.6 7l6.4 4.3L18.4 7H5.6Z" },
];

type Item = { label: string; href: string };
type Group = { title?: string; items: Item[]; all?: Item };

const page = (key: string) => `/${PAGES.find((p) => p.key === key)!.slug}`;
const corp = (key: string, fallback: string) => `/${CORP.find((p) => p.key === key)?.slug ?? fallback}`;
const GUIDE = "/product-guide";

/** A guide module as a footer group: its first eight topics and an "All …" pill. */
function guide(slug: string): Group {
  const m = getModule(slug);
  if (!m) return { items: [] };
  return {
    title: m.name,
    items: m.topics.slice(0, 8).map((t) => ({ label: T(t.title), href: `${GUIDE}/${m.slug}/${t.slug}` })),
    all: { label: `All ${T(m.name)}`, href: `${GUIDE}/${m.slug}` },
  };
}

const FEATURE_KEYS: [string, string][] = [
  ["ticket-workflow", "Ticket Workflow"], ["sla-management", "SLA Management"], ["smart-assignment", "Smart Assignment"],
  ["live-chat", "Live Chat"], ["feature-suggestions", "Feature Suggestions"], ["role-based-access", "Role-based Access"],
  ["reports-analytics", "Reports & Analytics"], ["customer-ratings", "Customer Ratings"],
];

const COLUMNS: Group[][] = [
  [
    { title: "Features", items: FEATURE_KEYS.map(([k, label]) => ({ label, href: page(`features/${k}`) })), all: { label: "All Features", href: "/features" } },
    { title: "Platform", items: [{ label: "Platform Overview", href: page("platform") }, { label: "How It Works", href: page("how-it-works") }] },
    {
      title: "Company",
      items: [
        { label: "About Frubia", href: page("about") },
        { label: "Contact Us", href: page("contact") },
        { label: "Awards And Recognition", href: "/about-frubia/awards" },
        { label: "Landing Page", href: "/frubia" },
      ],
    },
  ],
  [
    {
      items: [
        { label: "Deals & Offers", href: DEALS_PATH },
        { label: "Pricing", href: corp("pricing", "pricing") },
        { label: "Free Plan", href: corp("pricing/free-plan", "pricing/free-plan") },
        { label: "Fair Price Guarantee", href: "/pricing/fair-price-guarantee" },
      ],
    },
    {
      title: "Teams & Roles",
      items: [
        { label: "All Roles", href: "/teams-and-roles" },
        { label: "Managers", href: page("roles/manager") },
        { label: "Team Leaders", href: page("roles/team-leader") },
        { label: "Team Members", href: page("roles/team-member") },
        { label: "Engineering", href: page("roles/engineering") },
      ],
    },
    {
      title: "Product Guide",
      items: MODULES.slice(0, 8).map((m) => ({ label: T(m.name), href: `${GUIDE}/${m.slug}` })),
      all: { label: "All Product Guide", href: GUIDE },
    },
  ],
  [guide("applications"), guide("claude-plugin-guide")],
  [guide("knowledge-base"), guide("clients")],
  [guide("email-delivery"), guide("scheduled-reports")],
];

const QUICK: { icon: string; title: string; text: string; href: string }[] = [
  { icon: "ticket", title: "Ticket Workflow", text: "Every request, tracked", href: page("features/ticket-workflow") },
  { icon: "chart", title: "Reports", text: "Reports and analytics", href: page("features/reports-analytics") },
  { icon: "shield", title: "Security", text: "Accounts and access", href: page("features/account-security") },
];

const BOTTOM: Item[] = [
  { label: "Privacy Policy", href: "/legal/privacy-policy" },
  { label: "Terms & Conditions", href: "/legal/terms-and-conditions" },
  { label: "Sitemap", href: "/sitemap.xml" },
];

// Payment logos: coloured tiles for Mastercard, Maestro and Amex; white tiles with a hairline border for Diners Club, PayPal and Visa.
const CARDS = [
  { name: "Mastercard", bg: "bg-[#211f6b]", art: <><circle cx="20" cy="16" r="7.5" fill="#eb001b" /><circle cx="30" cy="16" r="7.5" fill="#f79e1b" /><path d="M25 10.4a7.5 7.5 0 0 1 0 11.2a7.5 7.5 0 0 1 0-11.2Z" fill="#ff5f00" /></> },
  { name: "Maestro", bg: "bg-[#0b4ea2]", art: <><circle cx="20" cy="16" r="7.5" fill="#eb001b" /><circle cx="30" cy="16" r="7.5" fill="#e3001b" /><path d="M25 10.4a7.5 7.5 0 0 1 0 11.2a7.5 7.5 0 0 1 0-11.2Z" fill="#a4001a" /></> },
  { name: "Diners Club", bg: "bg-[#fff] ring-1 ring-inset ring-black/10", art: <><circle cx="25" cy="16" r="9" fill="none" stroke="#0079be" strokeWidth="2.2" /><path d="M22.2 10.5v11M27.8 10.5v11" stroke="#0079be" strokeWidth="2.2" strokeLinecap="round" /></> },
  { name: "PayPal", bg: "bg-[#fff] ring-1 ring-inset ring-black/10", art: <g fontSize="10" fontWeight="800" fontStyle="italic" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif"><text x="24" y="15" fill="#003087">Pay</text><text x="26" y="25" fill="#009cde">Pal</text></g> },
  { name: "American Express", bg: "bg-[#2e77bb]", art: <g fontSize="6.4" fontWeight="900" fill="#fff" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif"><text x="25" y="15">AMERICAN</text><text x="25" y="22.5">EXPRESS</text></g> },
  { name: "Visa", bg: "bg-[#fff] ring-1 ring-inset ring-black/10", art: <text x="25" y="20.5" textAnchor="middle" fontSize="12.5" fontWeight="900" fontStyle="italic" fill="#1a1f71" fontFamily="Arial, Helvetica, sans-serif">VISA</text> },
];

// Section 2: the corporate page groups in fixed positions, read column by column. Groups not listed go in the last
// column. Pricing is in section 1, so its group is not repeated; Support and contact is split into two groups.
const S2_LAYOUT = [
  ["About", "Offerings", "Customers", "Resources"],
  ["Partners and affiliates", "Corporate", "Trust and security"],
  ["Feedback and reporting", "Support", "Contact", "Legal"],
  ["Customer ecosystem", "Business ecosystem", "Technology ecosystem"],
  ["Corporate ecosystem", "Deals and offers"],
];
// Footer-only link names: the API page is the API Integration page.
const FOOTER_LABELS: Record<string, string> = { "technology-ecosystem/api": "API Integration" };

function directory(): CorpPage[][][] {
  const pg = (key: string) => PAGES.find((p) => p.key === key)!;
  const asCorp = (key: string, label: string, group: string): CorpPage => ({ key, slug: pg(key).slug, label, group, covers: [], today: "", related: [] });
  const support = CORP_GROUPS.find((g) => g[0].group === "Support and contact") ?? [];
  const groups: CorpPage[][] = [
    ...CORP_GROUPS.flatMap((g) => {
      if (g[0].group === "About") return [[asCorp("about", "About", "About"), ...g]];
      if (g[0].group !== "Support and contact") return [g];
      return [
        support.filter((p) => p.key.startsWith("support")).map((p) => ({ ...p, group: "Support" })),
        [asCorp("contact", "Contact Us", "Contact"), ...support.filter((p) => !p.key.startsWith("support")).map((p) => ({ ...p, group: "Contact" }))],
      ];
    }),
    // Deals and offers: its list is filled by FooterDeals from the shared deal list (src/content/deals.ts).
    [{ key: "deals", slug: DEALS_PATH.slice(1), label: "Deals and offers", group: "Deals and offers", covers: [], today: "", related: [] }],
  ];
  const placed = new Set(S2_LAYOUT.flat());
  const extra = groups.map((g) => g[0].group).filter((n) => !placed.has(n) && n !== "Pricing");
  const all = [...S2_LAYOUT.flat(), ...extra].map((n) => groups.find((g) => g[0]?.group === n)).filter((g): g is CorpPage[] => !!g && g.length > 0);
  const early = S2_LAYOUT.slice(0, 4).flat();
  return S2_LAYOUT.map((col, i) => all.filter((g) => (i === 4 ? !early.includes(g[0].group) : col.includes(g[0].group))));
}

function FooterLink({ item, className = "mf-link" }: { item: Item; className?: string }) {
  return item.href.startsWith("http")
    ? <a className={className} href={item.href}>{item.label}</a>
    : <Link className={className} href={item.href} title={className === "mf-pill" ? item.label : undefined}>{item.label}</Link>;
}

export default function Footer() {
  return (
    <footer data-own="footer" className="site-footer mf border-t border-[var(--ft-line)] bg-[var(--ft-bg)] text-[var(--ft-ink)]">
      <p className="mf-tag"><span>Every Request, In Plain Sight</span></p>

      <div className="mf-grid mx-auto max-w-[var(--header-max)] px-[var(--page-pad)]">
        {/* Column 1: brand, socials, recognition and quick links. */}
        <div className="mf-brand">
          <Link href="/" aria-label="Frubia home" className="inline-block"><Logo onLight /></Link>
          <p className="mf-desc">Centralized support for every product: tickets, live chat, SLAs and routing in one tracked workspace.</p>

          <p className="mf-label">Follow Us</p>
          <ul className="mf-socials" aria-label="Follow Frubia">
            {SOCIALS.map((s) => {
              const icon = <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={s.path} /></svg>;
              const cls = `mf-social ${s.cls}`;
              return (
                <li key={s.name}>
                  {s.href
                    ? <a href={s.href} aria-label={s.name} className={cls} {...(s.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{icon}</a>
                    : <span role="img" aria-label={s.name} className={cls}>{icon}</span>}
                </li>
              );
            })}
          </ul>

          <Link href="/about-frubia/awards" className="mf-award">
            <span className="mf-ribbon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="9" r="5.5" /><path d="m8.6 13.4-1.6 7.6 5-2.6 5 2.6-1.6-7.6" /></svg>
            </span>
            <span><span className="mf-award-k">Recognition</span><span className="mf-award-t">View Our Recognition</span></span>
          </Link>

          <Link href={page("contact")} className="mf-contact"><Icon name="mail" className="h-4 w-4" />Contact our team</Link>

          <ul className="mf-quick">
            {QUICK.map((q) => (
              <li key={q.title}>
                <Link href={q.href} className="mf-qcard">
                  <span className="mf-qicon"><Icon name={q.icon} className="h-4 w-4" /></span>
                  <span><span className="mf-qt">{q.title}</span><span className="mf-qs">{q.text}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {COLUMNS.map((col, ci) => (
          <div key={ci} className="mf-col">
            {col.map((g, gi) => (
              <nav key={gi} aria-label={g.title ?? "Pricing"} className="mf-group">
                {g.title && <p className="mf-h">{g.title}</p>}
                <ul>
                  {g.items.map((item) => <li key={item.href}><FooterLink item={item} /></li>)}
                </ul>
                {g.all && <FooterLink item={g.all} className="mf-pill" />}
              </nav>
            ))}
          </div>
        ))}
      </div>

      {/* Section 2: the company directory. Desktop: 5 fixed columns; narrower: one flow in reading order. */}
      <div className="mf-dir mx-auto max-w-[var(--header-max)] px-[var(--page-pad)]">
        {directory().map((col, i) => (
          <div key={i} className="mf-dir-col">
            {col.map((pages) => (
              <nav key={pages[0].group} aria-label={pages[0].group} className="mf-group">
                <p className="mf-h mf-h-line">{T(pages[0].group)}</p>
                {pages[0].group === "Deals and offers" ? (
                  <>
                    <FooterDeals buildDay={todayIn()} linkClass="mf-link" />
                    <Link href={DEALS_PATH} className="mf-pill">See All Offers</Link>
                  </>
                ) : (
                  <ul>
                    {pages.map((p) => <li key={p.slug}><Link className="mf-link" href={`/${p.slug}`}>{FOOTER_LABELS[p.slug] ?? T(p.label)}</Link></li>)}
                  </ul>
                )}
              </nav>
            ))}
          </div>
        ))}
      </div>

      {/* Section 3: the bottom bar. Row 1: We Accept and the cards, centred. Row 2: copyright left, Made with mengo.si
          centred, the legal links right. The side padding at lg+ keeps the floating buttons clear of the links. */}
      <div data-float-avoid className="mf-bar">
        <div className="mx-auto flex max-w-[var(--header-max)] flex-wrap items-center justify-center gap-2 px-[var(--page-pad)] py-3.5">
          <p className="mr-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--ft-muted)]">We Accept</p>
          {CARDS.map((c) => (
            <svg key={c.name} viewBox="0 0 50 32" role="img" aria-label={c.name} className={`mf-cardlogo h-8 w-[50px] rounded-md shadow-[0_1px_3px_rgba(0,0,0,.12)] ${c.bg}`}>{c.art}</svg>
          ))}
        </div>
      </div>
      <div data-float-avoid className="mf-bar border-t border-[var(--ft-line)]">
        <div className="mx-auto grid max-w-[var(--header-max)] items-center justify-items-center gap-2 px-[var(--page-pad)] py-3.5 text-sm text-[var(--ft-muted)] lg:grid-cols-[1fr_auto_1fr] lg:!px-24">
          <p className="order-2 lg:order-1 lg:justify-self-start">© <CurrentYear buildYear={new Date().getFullYear()} /> Frubia. All rights reserved.</p>
          <p className="order-3 font-bold text-[var(--ft-ink)] lg:order-2">Made with <a href="https://mengo.si" target="_blank" rel="noopener noreferrer" className="text-[var(--ft-accent-2)] hover:underline">mengo.si</a></p>
          <ul className="order-1 flex flex-wrap items-center justify-center gap-x-2 text-[13px] lg:order-3 lg:justify-self-end">
            {BOTTOM.map((l, i) => (
              <li key={l.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">·</span>}
                <Link className="transition-colors hover:text-[var(--ft-link-hover)]" href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
