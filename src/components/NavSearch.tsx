"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SECTIONS, PAGE_COUNT } from "@/lib/directory";
import Icon from "./Icon";
import { SEARCH_MAX, searchTerm } from "@/lib/search-term";

const ITEMS = SECTIONS.flatMap((s) => s.links.map((l) => ({ ...l, section: s.title })));
const START = ["/platform/how-it-works", "/features", "/teams-and-roles", "/product-guide", "/company/about-frubia", "/company/contact-sales"]
  .map((href) => ITEMS.find((i) => i.href === href))
  .filter((i) => i !== undefined);

function Glass() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
  );
}

export default function NavSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  const term = searchTerm(q);
  const results = term ? ITEMS.filter((i) => `${i.label} ${i.section}`.toLowerCase().includes(term)).slice(0, 6) : START;

  function show() {
    setQ("");
    setActive(0);
    setOpen(true);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
      const typing = (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
      if (e.key === "/" && !typing) {
        e.preventDefault();
        show();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (results.length ? (a + step + results.length) % results.length : 0));
    } else if (e.key === "Enter" && results[active]) {
      setOpen(false);
      router.push(results[active].href);
    }
  }

  return (
    <>
      {/* Icon only; the "/" shortcut still opens search (shown in the tooltip). */}
      <button type="button" className="nav-pill w-[42px]" onClick={show} aria-label="Search" title="Search (press /)">
        <Glass />
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] h-screen bg-black/60 px-4 pt-10 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Search the site" className="nav-surface mx-auto max-w-[702px] overflow-hidden rounded-2xl border border-line text-ink shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 rounded-t-2xl border-2 border-accent px-4 py-3">
              <Glass />
              <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }} onKeyDown={onInputKey} maxLength={SEARCH_MAX} enterKeyHint="go" placeholder="Search features, solutions, guides..." aria-label="Search pages" aria-describedby="nav-search-status" className="min-w-0 flex-1 bg-transparent text-base outline-none focus-visible:outline-none" />
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-line px-2.5 py-1 text-xs font-bold text-muted">Esc</button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-3">
              <p className="px-3 py-2 text-xs font-extrabold uppercase tracking-widest text-accent2">{term ? "Results" : "Start here"}</p>
              <ul>
                {results.map((r, i) => (
                  <li key={r.href}>
                    <Link href={r.href} onClick={() => setOpen(false)} onMouseEnter={() => setActive(i)} className={`search-row ${i === active ? "is-active" : ""}`}>
                      <span>{r.label}{term && <span className="ml-2 text-xs font-medium text-muted">{r.section}</span>}</span>
                      <Icon name="arrow" className="h-4 w-4 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
              <p id="nav-search-status" role="status" className="px-3 py-3 text-sm text-muted">{results.length ? "Type to search every page on the site. Use ↑ ↓ to move, Enter to open." : <>No pages match “{q.trim()}”. Try a shorter word, or <Link href="/explore" onClick={() => setOpen(false)} className="font-bold text-ink underline">browse all pages</Link>.</>}</p>
            </div>
            <Link href="/explore" onClick={() => setOpen(false)} className="flex items-center justify-between border-t border-line px-5 py-4 text-sm font-bold">
              <span>▦ Explore All Pages</span>
              <span className="flex items-center gap-2 font-semibold text-muted">{PAGE_COUNT} Pages <Icon name="arrow" className="h-4 w-4" /></span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
