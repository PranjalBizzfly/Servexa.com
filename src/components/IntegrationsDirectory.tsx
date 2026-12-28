"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { SEARCH_MAX, searchTerm } from "@/lib/search-term";
import { LETTERS, letterOf, type CategoryDef, type DirectoryConfig, type DirectoryItem } from "@/content/integrations-directory";

type Sort = "popular" | "az" | "category";
const SORTS: { id: Sort; label: string; phrase: string }[] = [
  { id: "popular", label: "Most Popular", phrase: "by most popular" },
  { id: "az", label: "A to Z", phrase: "from A to Z" },
  { id: "category", label: "Category", phrase: "by category" },
];
const STEP = 12;
const LETTER_RE = /^([A-Z]|0-9)$/;

const tokensOf = (q: string) => searchTerm(q).split(" ").filter(Boolean);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const nameIn = (cats: CategoryDef[], id: string) => cats.find((c) => c.id === id)?.name ?? id;

/** Relevance of an item for the typed words: every word must match (AND). -1 = no match. */
function scoreOf(item: DirectoryItem, tokens: string[], cats: CategoryDef[]) {
  let score = 0;
  const name = item.name.toLowerCase();
  const strong = `${nameIn(cats, item.category)} ${item.keywords}`.toLowerCase();
  const weak = `${item.summary} ${item.audience} ${item.kind}`.toLowerCase();
  for (const t of tokens) {
    if (name.includes(t)) score += 5;
    else if (strong.includes(t)) score += 3;
    else if (weak.includes(t)) score += 1;
    else return -1;
  }
  return score;
}

function search(items: DirectoryItem[], cats: CategoryDef[], tokens: string[], category: string | null, letter: string | null) {
  return items.map((item) => ({ item, score: tokens.length ? scoreOf(item, tokens, cats) : 0 })).filter(
    ({ item, score }) => score >= 0 && (!category || item.category === category) && (!letter || letterOf(item.name) === letter),
  );
}

function Highlight({ text, tokens }: { text: string; tokens: string[] }) {
  if (!tokens.length) return <>{text}</>;
  const re = new RegExp(`(${tokens.map(escapeRe).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 === 1 ? <mark key={i} className="rounded bg-accent/20 px-0.5 text-inherit">{part}</mark> : part,
      )}
    </>
  );
}

function ShowMoreList({ title, children, total }: { title: string; children: (limit: number) => React.ReactNode; total: number }) {
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label={title}>
      <h3 className="text-lg font-bold">{title}</h3>
      <ul className="mt-3 space-y-1">{children(open ? total : 5)}</ul>
      {total > 5 && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-accent2">
          {open ? "Show less" : `Show more (${total - 5})`} <Icon name="chevron" className={`h-4 w-4 ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    </nav>
  );
}

const listLink = "inline-flex min-h-9 items-center text-left text-[15px] text-muted hover:text-accent2";

/** The searchable directory shared by the Integrations and API Integration pages; all content comes from `config`. */
export default function IntegrationsDirectory({ config }: { config: DirectoryConfig }) {
  const { items, categories, kinds, popular, noun, nounTitle } = config;
  const categoryName = (id: string) => nameIn(categories, id);
  const categoryIcon = (id: string) => categories.find((c) => c.id === id)?.icon ?? "plug";
  const categoryCount = (id: string) => items.filter((i) => i.category === id).length;
  const hasLetter = (l: string) => items.some((i) => letterOf(i.name) === l);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [letter, setLetter] = useState<string | null>(null);
  const [kind, setKind] = useState<string>("All");
  const [sort, setSort] = useState<Sort>("popular");
  const [focused, setFocused] = useState(false);
  const [ready, setReady] = useState(false);
  const resultsRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Read a shared link once. The page is static, so the URL is only known in the browser.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const cat = p.get("category");
    const l = p.get("letter")?.toUpperCase() ?? null;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time sync from the address bar after hydration */
    if (p.get("q")) setQ(p.get("q")!.replace(/\s+/g, " ").trim().slice(0, SEARCH_MAX));
    if (cat && categories.some((c) => c.id === cat)) setCategory(cat);
    if (l && LETTER_RE.test(l) && items.some((i) => letterOf(i.name) === l)) setLetter(l);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [categories, items]);

  // Keep the address shareable.
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (searchTerm(q)) p.set("q", q.replace(/\s+/g, " ").trim());
    if (category) p.set("category", category);
    if (letter) p.set("letter", letter);
    const query = p.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [q, category, letter, ready]);

  const tokens = useMemo(() => tokensOf(q), [q]);
  const base = useMemo(() => search(items, categories, tokens, category, letter), [items, categories, tokens, category, letter]);
  const kindCount = (k: string) => (k === "All" ? base.length : base.filter((r) => r.item.kind === k).length);

  const results = useMemo(() => {
    const rows = base.filter((r) => kind === "All" || r.item.kind === kind);
    const by = (a: DirectoryItem, b: DirectoryItem) => {
      if (sort === "popular") return (a.popular ?? 999) - (b.popular ?? 999) || a.name.localeCompare(b.name);
      if (sort === "category") return nameIn(categories, a.category).localeCompare(nameIn(categories, b.category)) || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    };
    return rows.sort((a, b) => b.score - a.score || by(a.item, b.item)).map((r) => r.item);
  }, [base, kind, sort, categories]);

  // "Load more" starts again at 12 whenever a filter changes.
  const signature = JSON.stringify([q, category, letter, kind, sort]);
  const [page, setPage] = useState({ signature, count: STEP });
  // Reset during render (React's pattern for state derived from props/state), so returning to an earlier filter also starts at 12.
  if (page.signature !== signature) setPage({ signature, count: STEP });
  const visible = page.signature === signature ? page.count : STEP;
  const shown = results.slice(0, visible);
  const left = results.length - shown.length;

  const filtered = Boolean(q.trim() || category || letter || kind !== "All");
  const clearAll = () => { setQ(""); setCategory(null); setLetter(null); setKind("All"); };
  const toResults = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }));
  };

  const suggestions = tokens.length ? results.slice(0, 5) : [];
  const sortPhrase = tokens.length ? "by relevance" : SORTS.find((s) => s.id === sort)!.phrase;
  const heading = category ? categoryName(category) : letter ? `${nounTitle} starting with ${letter}` : tokens.length ? `Results for “${q.trim()}”` : `All ${noun}`;
  const searches = config.topSearches.filter((s) => search(items, categories, tokensOf(s.q), null, null).length > 0);
  const examples = config.examples.filter((w) => search(items, categories, tokensOf(w), null, null).length > 0);

  return (
    <div className="wrap pb-16">
      {/* Search */}
      <div className="relative -mt-8 max-w-3xl" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
        <form role="search" onSubmit={(e) => { e.preventDefault(); setFocused(false); toResults(); }}>
          <label htmlFor="integration-search" className="sr-only">Search {noun}</label>
          <div className="flex items-center gap-3 rounded-full border border-line bg-white px-5 shadow-lg shadow-navy/10 focus-within:border-accent">
            <Icon name="search" className="h-6 w-6 shrink-0 text-muted" />
            <input
              ref={inputRef}
              id="integration-search"
              type="text"
              autoComplete="off"
              maxLength={SEARCH_MAX}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setFocused(true)}
              onKeyDown={(e) => { if (e.key === "Escape") { setQ(""); setFocused(false); } }}
              placeholder={`Search ${noun}: ${examples.slice(0, 3).join(", ")}…`}
              aria-describedby="integration-count"
              className="min-h-16 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted/80"
            />
            {q && (
              <button type="button" aria-label="Clear search" onClick={() => { setQ(""); inputRef.current?.focus(); }} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted hover:bg-tint hover:text-ink">
                <Icon name="close" className="h-5 w-5" />
              </button>
            )}
          </div>
        </form>
        {focused && suggestions.length > 0 && (
          <ul aria-label="Suggestions" className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-line bg-white py-2 shadow-xl" onMouseDown={(e) => e.preventDefault()}>
            {suggestions.map((s) => (
              <li key={s.slug}>
                <Link href={s.href} className="flex min-h-11 items-center gap-3 px-5 py-2 hover:bg-tint">
                  <Icon name={categoryIcon(s.category)} className="h-5 w-5 shrink-0 text-navy" />
                  <span className="min-w-0 flex-1 truncate font-semibold"><Highlight text={s.name} tokens={tokens} /></span>
                  <span className="shrink-0 text-xs text-muted">{categoryName(s.category)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Type tabs */}
      <div role="tablist" aria-label={`${nounTitle} type`} className="mt-8 flex gap-2 overflow-x-auto border-b border-line pb-px">
        {["All", ...kinds].map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={kind === k}
            aria-controls="integration-results"
            onClick={() => setKind(k)}
            className={`-mb-px inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-bold ${kind === k ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {k} <span className="rounded-full bg-tint px-2 py-0.5 text-xs">{kindCount(k)}</span>
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <fieldset>
            <legend className="text-sm font-extrabold uppercase tracking-wider">Sort {nounTitle} By</legend>
            <div className="mt-2 flex flex-wrap gap-x-4 lg:flex-col">
              {SORTS.map((s) => (
                <label key={s.id} className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-[15px]">
                  <input type="radio" name="integration-sort" value={s.id} checked={sort === s.id} onChange={() => setSort(s.id)} className="h-4 w-4 accent-[var(--accent)]" />
                  {s.label}
                </label>
              ))}
            </div>
          </fieldset>
          <nav aria-label="Categories" className="mt-6">
            <p className="text-sm font-extrabold uppercase tracking-wider">Categories</p>
            <ul className="-mx-1 mt-2 flex gap-2 overflow-x-auto px-1 pb-2 lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0">
              {[{ id: null as string | null, name: `All ${nounTitle}`, count: items.length }, ...categories.map((c) => ({ id: c.id as string | null, name: c.name, count: categoryCount(c.id) }))].map((c) => {
                const active = category === c.id;
                return (
                  <li key={c.name} className="shrink-0">
                    <button
                      type="button"
                      aria-current={active ? "true" : undefined}
                      onClick={() => setCategory(c.id)}
                      className={`flex min-h-11 w-full items-center justify-between gap-3 whitespace-nowrap rounded-xl border px-3 text-left text-[15px] lg:border-transparent ${active ? "border-accent bg-accent/10 font-bold text-ink" : "border-line text-muted hover:text-ink"}`}
                    >
                      {c.name} <span className="text-xs">{c.count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Results */}
        <section ref={resultsRef} id="integration-results" aria-labelledby="results-heading" className="min-w-0 scroll-mt-28">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="results-heading" className="text-2xl font-extrabold">{heading}</h2>
              <p id="integration-count" aria-live="polite" className="mt-1 text-sm text-muted">
                {results.length > 0 ? `1 - ${shown.length} of ${results.length} ${noun} ${sortPhrase}` : `No ${noun} match`}
              </p>
            </div>
            {filtered && (
              <button type="button" onClick={clearAll} className="btn btn-ghost min-h-11 !py-2 text-sm">Clear filters</button>
            )}
          </div>

          {results.length > 0 ? (
            <>
              <ul className="mt-6 grid gap-4 xl:grid-cols-2">
                {shown.map((i) => (
                  <li key={i.slug} className="flex">
                    <Link href={i.href} className="group flex w-full gap-4 rounded-2xl border border-line bg-white p-5 transition-colors hover:border-accent">
                      <span className="int-ic grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-navy/10 text-navy"><Icon name={categoryIcon(i.category)} className="h-7 w-7" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-lg font-bold text-ink transition-colors group-hover:text-accent2"><Highlight text={i.name} tokens={tokens} /></span>
                          <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-bold text-accent2">{i.kind}</span>
                        </span>
                        <span className="mt-1.5 block text-[15px] leading-relaxed text-muted"><Highlight text={i.summary} tokens={tokens} /></span>
                        <span className="mt-2 block text-xs text-muted">{categoryName(i.category)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {left > 0 && (
                <div className="mt-8 text-center">
                  <button type="button" onClick={() => setPage({ signature, count: visible + STEP })} className="btn btn-ghost min-h-11">Load more ({left} left)</button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-line p-8 text-center">
              <p className="text-lg font-bold">No {noun} match these filters.</p>
              <p className="mt-2 text-muted">Try a shorter word, or one of: {searches.slice(0, 4).map((s) => s.q).join(", ")}.</p>
              <button type="button" onClick={clearAll} className="btn btn-primary mt-5 min-h-11">Clear filters</button>
            </div>
          )}
        </section>
      </div>

      {/* Looking for something else? */}
      <section aria-labelledby="else-heading" className="mt-16">
        <h2 id="else-heading" className="text-2xl font-extrabold">Looking for something else?</h2>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {config.strip.map((c) => (
            <li key={c.title} className="bg-white p-6">
              <Icon name={c.icon} className="h-6 w-6 text-navy" />
              <h3 className="mt-3 font-bold">{c.title}</h3>
              <p className="mt-1 text-sm text-muted">{c.text}</p>
              <Link href={c.href} className="mt-3 inline-flex min-h-9 items-center gap-1 text-sm font-bold text-accent2">{c.cta} <Icon name="arrow" className="h-4 w-4" /></Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Integrations by title */}
      <section aria-labelledby="letters-heading" className="mt-16 text-center">
        <h2 id="letters-heading" className="text-2xl font-extrabold">{nounTitle} by title</h2>
        <div className="mx-auto mt-5 flex max-w-4xl flex-wrap justify-center gap-1.5">
          {LETTERS.map((l) =>
            hasLetter(l) ? (
              <button
                key={l}
                type="button"
                aria-pressed={letter === l}
                aria-label={`${nounTitle} starting with ${l}`}
                onClick={() => { setLetter(letter === l ? null : l); toResults(); }}
                className={`grid h-11 min-w-11 place-items-center rounded-lg border px-2 text-sm font-bold ${letter === l ? "border-accent bg-accent text-white" : "border-line bg-white text-ink hover:border-accent"}`}
              >
                {l}
              </button>
            ) : (
              <span key={l} aria-hidden="true" className="grid h-11 min-w-11 place-items-center px-2 text-sm font-bold text-muted/60">{l}</span>
            ),
          )}
        </div>
      </section>

      {/* Link lists */}
      <section aria-label="More ways to browse" className="mt-16 grid gap-10 border-t border-line pt-10 md:grid-cols-3">
        <ShowMoreList title="Top searches" total={searches.length}>
          {(n) => searches.slice(0, n).map((s) => (
            <li key={s.q}><button type="button" className={listLink} onClick={() => { setQ(s.q); setCategory(null); setLetter(null); setKind("All"); toResults(); }}>{s.label}</button></li>
          ))}
        </ShowMoreList>
        <ShowMoreList title={`Popular ${noun}`} total={popular.length}>
          {(n) => popular.slice(0, n).map((i) => (
            <li key={i.slug}><Link className={listLink} href={i.href}>{i.name}</Link></li>
          ))}
        </ShowMoreList>
        <ShowMoreList title={`Top ${noun} by category`} total={categories.length}>
          {(n) => categories.slice(0, n).map((c) => (
            <li key={c.id}><button type="button" className={listLink} onClick={() => { setCategory(c.id); setLetter(null); setQ(""); toResults(); }}>{c.name}{config.categorySuffix}</button></li>
          ))}
        </ShowMoreList>
      </section>
    </div>
  );
}
