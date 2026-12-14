"use client";
import { toTitleCase as T } from "@/lib/title";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import NavSearch from "./NavSearch";
import { PAGES, SITE } from "@/content/pages";
import { NAV_GROUPS } from "@/lib/links";
import { MODULES } from "@/lib/guide";
import Icon from "./Icon";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState<string | null>(null);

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
      <div className="mx-auto flex h-[76px] max-w-[1520px] items-center gap-3 px-5">
        <Link href="/" aria-label="Servexa home" className="mr-auto xl:mr-6" onClick={() => setOpen(false)}>
          <Logo onLight />
        </Link>

        <nav aria-label="Main" className="mr-auto hidden items-center xl:flex">
          <Link href="/" aria-current={current === "Home" ? "page" : undefined} className="nav-link" onMouseEnter={() => setMega(null)}>Home</Link>
          {[...NAV_GROUPS.map((g) => g.title), "Product guide"].map((title) => (
            <button key={title} type="button" className="nav-link" aria-current={current === title ? "true" : undefined} aria-expanded={mega === title} onMouseEnter={() => setMega(title)} onClick={() => setMega(mega === title ? null : title)}>
              {T(title)} <Icon name="chevron" className="h-3.5 w-3.5" />
            </button>
          ))}
          <Link href="/pricing" aria-current={current === "Pricing" ? "page" : undefined} className="nav-link" onMouseEnter={() => setMega(null)}>Pricing</Link>
          <Link href="/company/contact-sales" className="nav-link !hidden 2xl:!inline-flex" onMouseEnter={() => setMega(null)}>Contact</Link>
        </nav>

        <NavSearch />
        <ThemeToggle />
        <a href={SITE.app.login} className="nav-link !hidden sm:!inline-flex">Sign In</a>
        <Link href="/company/contact-sales" className="nav-cta !hidden md:!inline-flex">
          Talk To Sales <span className="nav-cta-arrow"><Icon name="arrow" className="h-4 w-4" /></span>
        </Link>

        <button className="rounded-lg p-2 xl:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} className="h-6 w-6" />
        </button>
      </div>

      {/* mega menu */}
      {mega === "Product guide" && (
        <div className="hidden max-h-[70vh] overflow-y-auto border-t border-line bg-white shadow-xl xl:block">
          <div className="mx-auto grid max-w-7xl grid-cols-4 gap-1 px-5 py-6">
            {MODULES.map((m) => (
              <Link key={m.slug} href={`/product-guide/${m.slug}`} onClick={() => setMega(null)} className="rounded-lg px-3 py-2 text-sm hover:bg-ice"><span className="font-semibold">{T(m.name)}</span></Link>
            ))}
            <Link href="/product-guide" onClick={() => setMega(null)} className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-navy">Product Guide <Icon name="arrow" className="h-4 w-4" /></Link>
          </div>
        </div>
      )}

      {mega && mega !== "Product guide" && (
        <div className="hidden border-t border-line bg-white shadow-xl xl:block">
          <div className="mx-auto grid max-w-7xl grid-cols-3 gap-2 px-5 py-6">
            {PAGES.filter((p) => p.group === NAV_GROUPS.find((g) => g.title === mega)!.group).map((p) => (
              <Link key={p.slug} href={`/${p.slug}`} onClick={() => setMega(null)} className="flex gap-3 rounded-xl p-3 hover:bg-ice">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy/10 text-navy"><Icon name={p.icon} /></span>
                <span>
                  <span className="block text-sm font-semibold">{T(p.label)}</span>
                  <span className="line-clamp-2 text-xs text-muted">{p.lead}</span>
                </span>
              </Link>
            ))}
            {mega === "Company" && <Link href="/about-servexa/awards" onClick={() => setMega(null)} className="flex items-center gap-2 p-3 text-sm font-semibold">Awards And Recognition</Link>}
            {NAV_GROUPS.find((g) => g.title === mega)!.hub && (
              <Link href={NAV_GROUPS.find((g) => g.title === mega)!.hub!} onClick={() => setMega(null)} className="flex items-center gap-2 p-3 text-sm font-semibold text-navy">
                View All <Icon name="arrow" className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* mobile nav */}
      {open && (
        <div className="absolute inset-x-0 top-[76px] h-[calc(100dvh-76px)] bg-black/50 xl:hidden" onClick={() => setOpen(false)}>
        <nav aria-label="Mobile" onClick={(e) => e.stopPropagation()} className="ml-auto max-h-full w-[82%] max-w-[360px] overflow-y-auto overscroll-contain bg-white px-5 py-1 text-sm text-ink shadow-2xl">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className="block border-b border-line py-2 font-semibold aria-[current=page]:text-accent2" onClick={() => setOpen(false)}>Home</Link>
          {NAV_GROUPS.map((g) => (
            <details key={g.title} className="border-b border-line">
              <summary className="cursor-pointer py-2 font-semibold">{T(g.title)}</summary>
              <ul className="pb-2 pl-2">
                {PAGES.filter((p) => p.group === g.group).map((p) => (
                  <li key={p.slug}><Link className="block py-1.5 text-sm text-muted" href={`/${p.slug}`} onClick={() => setOpen(false)}>{T(p.label)}</Link></li>
                ))}
                {g.title === "Company" && <li><Link className="block py-1.5 text-sm text-muted" href="/about-servexa/awards" onClick={() => setOpen(false)}>Awards And Recognition</Link></li>}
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
          {[["/pricing", "Pricing"], ["/pricing/free-plan", "Free Plan"]].map(([href, label]) => (
            <Link key={href} href={href} className="block border-b border-line py-2 font-semibold" onClick={() => setOpen(false)}>{label}</Link>
          ))}
          <div className="my-3 flex gap-2">
            <a href={SITE.app.login} className="btn btn-ghost flex-1 !py-2">Login</a>
            <Link href="/company/contact-sales" className="btn btn-primary flex-1 whitespace-nowrap !py-2" onClick={() => setOpen(false)}>Contact Sales</Link>
          </div>
        </nav>
        </div>
      )}
    </header>
  );
}
