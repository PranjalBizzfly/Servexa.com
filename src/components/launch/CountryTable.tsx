"use client";

/* Discount per country table (ported from the Design Kit's DiscountTable). All rates come from content/fair-price.ts. */

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { COUNTRIES, TIERS, rateLabel, tierById, type CountryRow, type TierId } from "@/content/fair-price";
import { SEARCH_MAX, searchTerm } from "@/lib/search-term";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

type SortKey = "name" | "code" | "gdp" | "discount";
type SortState = { key: SortKey; dir: 1 | -1 };

const rateOf = (c: CountryRow) => tierById(c.tier).discount;
const tierOrder = (c: CountryRow) => TIERS.findIndex((t) => t.id === c.tier);

function Th({ k, sort, onSort, children }: { k: SortKey; sort: SortState; onSort: (k: SortKey) => void; children: ReactNode }) {
  const active = sort.key === k;
  return (
    <th scope="col" aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button type="button" className="fp-sort" onClick={() => onSort(k)} data-active={active}>
        {children}
        <span aria-hidden="true">{active ? (sort.dir === 1 ? "↑" : "↓") : "↕"}</span>
      </button>
    </th>
  );
}

const Search = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.35-4.35" /></svg>
);

export default function CountryTable() {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("all");
  const [tier, setTier] = useState<"all" | TierId>("all");
  // Lowest GDP per capita first.
  const [sort, setSort] = useState<SortState>({ key: "gdp", dir: 1 });
  const query = useDeferredValue(searchTerm(q));

  const regions = useMemo(() => [...new Set(COUNTRIES.map((c) => c.region))].sort(), []);
  const rows = useMemo(() => {
    const list = COUNTRIES.filter(
      (c) => (region === "all" || c.region === region) && (tier === "all" || c.tier === tier) && (!query || c.name.toLowerCase().includes(query) || c.code.toLowerCase() === query),
    );
    const val = (c: CountryRow): string | number | null =>
      sort.key === "name" ? c.name : sort.key === "code" ? c.code : sort.key === "gdp" ? c.gdp : (rateOf(c) ?? tierOrder(c));
    return [...list].sort((a, b) => {
      const x = val(a), y = val(b);
      // Rows without data always sit at the bottom, whichever direction is chosen.
      if (x == null || y == null) return x == null && y == null ? a.name.localeCompare(b.name) : x == null ? 1 : -1;
      const r = typeof x === "string" ? x.localeCompare(y as string) : x - (y as number);
      return (r || a.name.localeCompare(b.name)) * sort.dir;
    });
  }, [query, region, tier, sort]);

  const sortBy = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key ? ((-s.dir) as 1 | -1) : 1 }));
  const th = { sort, onSort: sortBy };
  const reset = () => { setQ(""); setRegion("all"); setTier("all"); };
  const filtered = q !== "" || region !== "all" || tier !== "all";

  return (
    <div className="fp-table-card lpx-card" data-rv>
      <div className="fp-controls">
        <label className="fp-search">
          <Search />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={SEARCH_MAX} placeholder="Search country or code…" aria-label="Search countries" />
        </label>
        <label className="fp-select">
          <span>Region</span>
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="all">All regions</option>
            {regions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <label className="fp-select">
          <span>Tier</span>
          <select value={tier} onChange={(e) => setTier(e.target.value as "all" | TierId)}>
            <option value="all">All tiers</option>
            {TIERS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </label>
      </div>

      <div className="fp-meta" aria-live="polite">
        <span><b>{rows.length}</b> of {COUNTRIES.length} countries and economies</span>
        {filtered && <button type="button" onClick={reset}>Clear filters</button>}
      </div>

      <div className="fp-scroll">
        <table className="fp-table">
          <caption className="sr-only">Discount per country. Select a column header to sort.</caption>
          <thead>
            <tr>
              <Th {...th} k="name">Primary Country</Th>
              <Th {...th} k="code">Country Code</Th>
              <Th {...th} k="gdp">GDP Per Capita</Th>
              <Th {...th} k="discount">% Discount</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const t = tierById(c.tier);
              return (
                <tr key={c.code}>
                  <th scope="row" data-label="Primary country">{c.name}</th>
                  <td data-label="Country code"><code>{c.code}</code></td>
                  <td data-label="GDP per capita">{c.gdp != null ? <>{usd.format(c.gdp)}<small>{c.year}</small></> : <span className="fp-muted">Not reported</span>}</td>
                  <td data-label="% Discount"><span className="fp-rate">{rateLabel(t)}</span> <span className="fp-badge" data-tier={t.id}>{t.label}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="fp-empty">No countries match your search. <button type="button" onClick={reset}>Clear filters</button></p>}
      </div>
    </div>
  );
}
