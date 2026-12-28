import Link from "next/link";
import CurrentYear from "./CurrentYear";
import { DEALS_PATH } from "@/lib/deals";
import { CORP } from "@/content/corporate";
import { PAGES, SITE } from "@/content/pages";
import "./footer-compact.css";

/*
 * Compact five-column footer, used on the landing page (/frubia) only; every other page has the full Footer.
 * Brand and socials, Product, Pricing, Company, Resources; then a centred
 * "We Accept" row and the bottom bar. Colours come from the theme tokens in src/app/theme.css, so the footer
 * switches with the header and the page. Every link points at a page that exists; Book a demo opens the BookDemo
 * popup (it listens for links to the booking page).
 */
const EMAIL = "contact@frubia.com";

// Facebook · Instagram · LinkedIn · X. No profile URLs are known yet: paste each one into href; until then the icon
// shows without a link.
const SOCIALS: { name: string; cls: string; href: string; path: string }[] = [
  { name: "Facebook", cls: "is-fb", href: "", path: "M14 8h3V4h-3c-2.8 0-4.5 1.7-4.5 4.6V11H7v4h2.5v7h4v-7h3l.7-4h-3.7V9c0-.7.3-1 .5-1Z" },
  { name: "Instagram", cls: "is-ig", href: "", path: "M8 2h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6Zm0 2a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4H8Zm4 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.2-3.4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" },
  { name: "LinkedIn", cls: "is-in", href: "", path: "M4 9h4v12H4V9Zm2-6a2.3 2.3 0 1 1 0 4.6A2.3 2.3 0 0 1 6 3Zm4 6h3.8v1.7c.6-1 1.9-2 3.8-2 4 0 4.4 2.5 4.4 5.8V21h-4v-5.8c0-1.4 0-3-1.9-3s-2.1 1.4-2.1 2.9V21h-4V9Z" },
  { name: "X", cls: "is-x", href: "", path: "M3 3h5.3l4.2 5.8L17.6 3H20l-6.4 7.4L21 21h-5.3l-4.5-6.2L5.8 21H3.4l6.7-7.7L3 3Zm3.4 1.7 10.2 14.6h1.4L7.8 4.7H6.4Z" },
];

type Item = { label: string; href: string };
const page = (key: string) => `/${PAGES.find((p) => p.key === key)!.slug}`;
const corp = (key: string) => `/${CORP.find((p) => p.key === key)!.slug}`;

const COLUMNS: { title: string; items: Item[] }[] = [
  {
    title: "Product",
    items: [
      { label: "All features", href: "/features" },
      { label: "How it works", href: page("how-it-works") },
      { label: "Solutions", href: corp("solutions") },
      { label: "Integrations", href: corp("ecosystem/integrations") },
      { label: "Security", href: corp("trust/security") },
    ],
  },
  {
    title: "Pricing",
    items: [
      { label: "Plans and prices", href: corp("pricing") },
      { label: "Compare plans", href: `${corp("pricing")}#plans-h` },
      { label: "Deals & Offers", href: DEALS_PATH },
      { label: "Fair Price Guarantee", href: "/pricing/fair-price-guarantee" },
      { label: "Talk to sales", href: page("contact") },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About Frubia", href: page("about") },
      { label: "Recognition", href: "/about-frubia/awards" },
      { label: "Contact", href: corp("support/contact") },
      { label: "Book a demo", href: SITE.app.bookCall },
      { label: "Main website", href: "/" },
    ],
  },
  {
    title: "Resources",
    items: [
      { label: "All resources", href: corp("resources") },
      { label: "Help centre", href: corp("support/help-centre") },
      { label: "FAQ", href: corp("support/faq") },
      { label: "Getting started guide", href: "/product-guide" },
    ],
  },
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

const BOTTOM: Item[] = [
  { label: "Privacy Policy", href: "/legal/privacy-policy" },
  { label: "Terms Of Service", href: "/legal/terms-and-conditions" },
  { label: "Sitemap", href: "/sitemap.xml" },
];

function FooterLink({ item }: { item: Item }) {
  return item.href.startsWith("http")
    ? <a className="ftr-link" href={item.href}>{item.label}</a>
    : <Link className="ftr-link" href={item.href}>{item.label}</Link>;
}

export default function FooterCompact() {
  return (
    // data-own: the site-wide per-item scroll reveal skips the footer, so its links never sit hidden
    <footer data-own="footer" className="site-footer ftr">
      <div className="ftr-grid">
        <div className="ftr-brand">
          <p className="ftr-tagline">Centralized support for every product and team.</p>
          <a className="ftr-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <p className="ftr-follow">Follow Us</p>
          <ul className="ftr-socials" aria-label="Follow Frubia">
            {SOCIALS.map((s) => {
              const icon = <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={s.path} /></svg>;
              return (
                <li key={s.name}>
                  {s.href
                    ? <a href={s.href} aria-label={s.name} target="_blank" rel="noopener noreferrer" className={`ftr-social ${s.cls}`}>{icon}</a>
                    : <span role="img" aria-label={s.name} className={`ftr-social ${s.cls}`}>{icon}</span>}
                </li>
              );
            })}
          </ul>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="ftr-h">{col.title}</p>
            <ul className="ftr-list">
              {col.items.map((item) => <li key={item.label}><FooterLink item={item} /></li>)}
            </ul>
          </nav>
        ))}
      </div>

      <div className="ftr-pay">
        <p>We Accept</p>
        {CARDS.map((c) => (
          <svg key={c.name} viewBox="0 0 50 32" role="img" aria-label={c.name} className={`ftr-card ${c.bg}`}>{c.art}</svg>
        ))}
      </div>

      {/* Bottom bar. The side padding at lg+ keeps the floating buttons clear of the links. */}
      <div data-float-avoid className="ftr-bar">
        <div className="ftr-bar-in">
          <p>© <CurrentYear buildYear={new Date().getFullYear()} /> Frubia. All rights reserved.</p>
          <p className="ftr-made">Made with <a href="https://mengo.si" target="_blank" rel="noopener noreferrer">mengo.si</a></p>
          <ul>
            {BOTTOM.map((l, i) => (
              <li key={l.label}>
                {i > 0 && <span aria-hidden="true">·</span>}
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
