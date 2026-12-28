"use client";
import Link from "next/link";
import { useState } from "react";
import { SECTIONS, PAGE_COUNT } from "@/lib/directory";
import Icon from "./Icon";
import { toTitleCase as T } from "@/lib/title";
import { SEARCH_MAX, searchTerm } from "@/lib/search-term";

export default function Directory() {
  const [q, setQ] = useState("");
  const [only, setOnly] = useState("all");
  const [closed, setClosed] = useState<string[]>([]);

  const term = searchTerm(q);
  const shown = SECTIONS.filter((s) => only === "all" || s.id === only || (only === "guide" && s.id.startsWith("guide-")))
    .map((s) => ({ ...s, links: s.links.filter((l) => l.label.toLowerCase().includes(term)) }))
    .filter((s) => s.links.length > 0);
  const count = shown.reduce((n, s) => n + s.links.length, 0);
  const allClosed = shown.length > 0 && shown.every((s) => closed.includes(s.id));
  // One chip for the whole product guide: a chip per module would bury the filter panel.
  const guide = SECTIONS.filter((s) => s.id.startsWith("guide-"));
  const chips = [
    { id: "all", title: "All", n: PAGE_COUNT },
    ...SECTIONS.filter((s) => !s.id.startsWith("guide-")).map((s) => ({ id: s.id, title: s.title, n: s.links.length })),
    { id: "guide", title: "Product guide", n: guide.reduce((n, s) => n + s.links.length, 0) },
  ];

  return (
    <div className="wrap py-12">
      <div className="nav-surface rounded-3xl border border-line p-6">
        <div className="flex flex-wrap items-center gap-6">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={SEARCH_MAX} placeholder="Search pages..." aria-label="Search pages" className="min-w-60 flex-1 rounded-full border border-line bg-ice px-6 py-3.5" />
          <p className="text-sm font-extrabold uppercase tracking-wider" aria-live="polite">{count} pages</p>
          <button type="button" className="border-b-2 border-accent text-sm font-bold" onClick={() => setClosed(allClosed ? [] : shown.map((s) => s.id))}>
            {allClosed ? "Expand All" : "Collapse All"}
          </button>
        </div>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {chips.map((c) => (
            <button key={c.id} type="button" aria-pressed={only === c.id} onClick={() => setOnly(c.id)} className="chip">
              {T(c.title)} <span className="text-xs text-muted">{c.n}</span>
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 && <p className="mt-10 text-muted" role="status">No pages match “{q.trim()}”{only !== "all" ? " in this section" : ""}. <button type="button" className="font-bold text-ink underline" onClick={() => { setQ(""); setOnly("all"); }}>Clear search</button></p>}
      {shown.map((s) => {
        const isOpen = !closed.includes(s.id);
        return (
          <section key={s.id} className="mt-16">
            <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
              <h2 className="text-4xl font-extrabold md:text-5xl">
                {T(s.title)}
                <span className="mt-3 block h-[3px] w-12 rounded bg-accent" />
              </h2>
              <button type="button" aria-expanded={isOpen} className="flex shrink-0 items-center gap-2 text-sm font-extrabold" onClick={() => setClosed(isOpen ? [...closed, s.id] : closed.filter((id) => id !== s.id))}>
                {s.links.length} Pages <Icon name="chevron" className={`h-4 w-4 ${isOpen ? "rotate-180" : ""}`} />
              </button>
            </div>
            {/* hidden rather than removed, so every link stays in the HTML */}
            <ul className={`mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 ${isOpen ? "" : "hidden"}`}>
              {s.links.map((l) => (
                <li key={l.href}><Link href={l.href} prefetch={false} className="font-bold hover:text-accent2">{T(l.label)}</Link></li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
