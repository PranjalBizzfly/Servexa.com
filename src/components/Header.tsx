"use client";
import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import NavSearch from "./NavSearch";
import { PAGES, SITE } from "@/content/pages";
import { NAV_GROUPS } from "@/lib/links";
import { MODULES } from "@/lib/guide";
import Icon from "./Icon";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import NavInk from "./luxe/NavInk";
import "./luxe/header.css";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mega, setMegaTitle] = useState<string | null>(null);
  // centre of the open tab, relative to the header, so its dropdown sits right under it
  const [anchorX, setAnchorX] = useState(0);
  const setMega = (title: string | null, tab?: HTMLElement) => {
    if (tab) {
      const r = tab.getBoundingClientRect();
      const h = tab.closest("header")!.getBoundingClientRect();
      setAnchorX(r.left + r.width / 2 - h.left);
    }
    setMegaTitle(title);
  };

  // Highlight the menu holding this page, if any.
  const group = PAGES.find((p) => `/${p.slug}` === pathname)?.group;
  const current = pathname === "/" ? "Home" : pathname.startsWith("/pricing") ? "Pricing" : pathname.startsWith("/product-guide/") || pathname === "/product-guide" ? "Product guide" : NAV_GROUPS.find((g) => g.group === group || g.hub === pathname)?.title ?? null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="site-header sticky top-0 z-50" onMouseLeave={() => setMega(null)}>
      <div className="mx-auto flex h-[76px] max-w-[var(--header-max)] items-center justify-between gap-3 px-[var(--page-pad)]">
        {/* Logo left, tabs in the middle, actions right, with equal space between the three groups. */}
        <div className="flex shrink-0 items-center">
          <Link href="/" aria-label="Frubia home" onClick={() => setOpen(false)}>
            <Logo onLight />
          </Link>
        </div>

        <nav aria-label="Main" className="hidden shrink-0 items-center min-[1440px]:flex">
          <Link href="/" aria-current={current === "Home" ? "page" : undefined} className="nav-link" onMouseEnter={() => setMega(null)}>Home</Link>
          <Link href="/company/about-frubia" aria-current={pathname === "/company/about-frubia" ? "page" : undefined} className="nav-link" onMouseEnter={() => setMega(null)}>About</Link>
          {[...NAV_GROUPS.map((g) => g.title), "Product guide"].map((title) => (
            <button key={title} type="button" className="nav-link" aria-current={current === title ? "true" : undefined} aria-expanded={mega === title} onMouseEnter={(e) => setMega(title, e.currentTarget)} onClick={(e) => setMega(mega === title ? null : title, e.currentTarget)}>
              {T(title)} <Icon name="chevron" className="h-3.5 w-3.5" />
            </button>
          ))}
          <Link href="/pricing" aria-current={current === "Pricing" ? "page" : undefined} className="nav-link" onMouseEnter={() => setMega(null)}>Pricing</Link>
          <Link href="/company/contact-sales" className="nav-link" onMouseEnter={() => setMega(null)}>Contact Us</Link>
          {/* liquid underline: rests under the current tab, slides to the hovered one */}
          <NavInk current={pathname} />
        </nav>

        <div className="hdr-actions flex shrink-0 items-center justify-end">
        <a href={SITE.app.bookCall} className="nav-pill nav-demo !hidden px-4 lg:!inline-flex">Book a Demo</a>
        <NavSearch />
        <ThemeToggle />
        <a href={SITE.app.login} className="nav-link !hidden sm:!inline-flex">Sign In</a>
        <a href={SITE.app.signup} className="nav-cta !hidden md:!inline-flex">
          Get Started <span className="nav-cta-arrow"><Icon name="arrow" className="h-4 w-4" /></span>
        </a>

        <button className="rounded-lg p-2 min-[1440px]:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} className="h-6 w-6" />
        </button>
        </div>
      </div>

      {/* mega menu */}
      {mega === "Product guide" && (
        <div className="mega hidden min-[1440px]:block">
        <div className="mega-panel is-wide" style={{ "--x": `${anchorX}px` } as CSSProperties}>
          <div className="mega-card grid max-h-[70vh] grid-cols-4 gap-x-3 gap-y-1 overflow-y-auto bg-white p-5">
            {MODULES.map((m) => (
              <Link key={m.slug} href={`/product-guide/${m.slug}`} onClick={() => setMega(null)} className="rounded-lg px-3 py-2 text-sm hover:bg-ice"><span className="font-semibold">{T(m.name)}</span></Link>
            ))}
            <Link href="/product-guide" onClick={() => setMega(null)} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-navy">Product Guide <Icon name="arrow" className="h-4 w-4" /></Link>
          </div>
        </div>
        </div>
      )}

      {mega && mega !== "Product guide" && (
        <div className="mega hidden min-[1440px]:block">
        <div className="mega-panel" style={{ "--x": `${anchorX}px` } as CSSProperties}>
          <div className="mega-card grid grid-cols-3 gap-x-3 gap-y-1 bg-white p-4">
            {PAGES.filter((p) => p.group === NAV_GROUPS.find((g) => g.title === mega)!.group).map((p) => (
              <Link key={p.slug} href={`/${p.slug}`} onClick={() => setMega(null)} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-ice">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-navy/10 text-navy"><Icon name={p.icon} /></span>
                <span className="text-sm font-semibold">{T(p.label)}</span>
              </Link>
            ))}
            {mega === "Company" && <Link href="/about-frubia/awards" onClick={() => setMega(null)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-ice">Awards And Recognition</Link>}
            {NAV_GROUPS.find((g) => g.title === mega)!.hub && (
              <Link href={NAV_GROUPS.find((g) => g.title === mega)!.hub!} onClick={() => setMega(null)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-navy hover:bg-ice">
                View All <Icon name="arrow" className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
        </div>
      )}

      {/* mobile nav */}
      {open && (
        <div className="absolute inset-x-0 top-[76px] h-[calc(100dvh-76px)] bg-black/50 min-[1440px]:hidden" onClick={() => setOpen(false)}>
        <nav aria-label="Mobile" onClick={(e) => e.stopPropagation()} className="ml-auto max-h-full w-[82%] max-w-[360px] overflow-y-auto overscroll-contain bg-white px-5 py-1 text-sm text-ink shadow-2xl">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className="block border-b border-line py-2 font-semibold aria-[current=page]:text-accent2" onClick={() => setOpen(false)}>Home</Link>
          <Link href="/company/about-frubia" aria-current={pathname === "/company/about-frubia" ? "page" : undefined} className="block border-b border-line py-2 font-semibold aria-[current=page]:text-accent2" onClick={() => setOpen(false)}>About</Link>
          {NAV_GROUPS.map((g) => (
            <details key={g.title} className="border-b border-line">
              <summary className="cursor-pointer py-2 font-semibold">{T(g.title)}</summary>
              <ul className="pb-2 pl-2">
                {PAGES.filter((p) => p.group === g.group).map((p) => (
                  <li key={p.slug}><Link className="block py-1.5 text-sm text-muted" href={`/${p.slug}`} onClick={() => setOpen(false)}>{T(p.label)}</Link></li>
                ))}
                {g.title === "Company" && <li><Link className="block py-1.5 text-sm text-muted" href="/about-frubia/awards" onClick={() => setOpen(false)}>Awards And Recognition</Link></li>}
              </ul>
            </details>
          ))}
          <details className="border-b border-line">
            <summary className="cursor-pointer py-2 font-semibold">Product Guide</summary>
            <ul className="pb-2 pl-2">
              <li><Link className="block py-1.5 text-sm font-semibold text-navy" href="/product-guide" onClick={() => setOpen(false)}>Product Guide</Link></li>
              {MODULES.map((m) => (<li key={m.slug}><Link className="block py-1.5 text-sm text-muted" href={`/product-guide/${m.slug}`} onClick={() => setOpen(false)}>{T(m.name)}</Link></li>))}
            </ul>
          </details>
          {[["/pricing", "Pricing"], ["/pricing/free-plan", "Free Plan"], ["/pricing/deals_and_offers", "Deals & Offers"], ["/company/contact-sales", "Contact Us"]].map(([href, label]) => (
            <Link key={href} href={href} className="block border-b border-line py-2 font-semibold" onClick={() => setOpen(false)}>{label}</Link>
          ))}
          <div className="my-3 flex gap-2">
            <a href={SITE.app.login} className="btn btn-ghost flex-1 !py-2">Login</a>
            <a href={SITE.app.signup} className="btn btn-primary flex-1 whitespace-nowrap !py-2">Get Started</a>
          </div>
          <a href={SITE.app.bookCall} className="btn btn-ghost mb-3 w-full justify-center !py-2">Book a Demo</a>
        </nav>
        </div>
      )}
    </header>
  );
}
