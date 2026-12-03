"use client";
import { useState } from "react";
import { COUNTRIES, TIERS } from "@/content/fair-price";

const COLS = [["name", "Primary Country"], ["code", "Country Code"], ["gdp", "GDP Per Capita"], ["discount", "% Discount"]] as const;
const REGIONS = [...new Set(COUNTRIES.map((c) => c.region))].sort();
const field = "nav-surface rounded-xl border border-line px-4 py-2.5";

export default function CountryTable() {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const [tier, setTier] = useState("");
  const [sort, setSort] = useState<{ key: (typeof COLS)[number][0]; dir: 1 | -1 }>({ key: "name", dir: 1 });

  const term = q.trim().toLowerCase();
  const rows = COUNTRIES.filter((c) => (!term || c.name.toLowerCase().includes(term) || c.code.toLowerCase() === term) && (!region || c.region === region) && (!tier || c.tier === tier)).sort(
    (a, b) => sort.dir * (sort.key === "gdp" ? (a.gdp ?? -1) - (b.gdp ?? -1) : a[sort.key].localeCompare(b[sort.key])),
  );
  const clear = () => { setQ(""); setRegion(""); setTier(""); };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search country or code" aria-label="Search country or code" className={`${field} min-w-0 flex-1`} />
        <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Region" className={`${field} max-w-full`}>
          <option value="">All regions</option>
          {REGIONS.map((r) => <option key={r}>{r}</option>)}
        </select>
        <select value={tier} onChange={(e) => setTier(e.target.value)} aria-label="Tier" className={field}>
          <option value="">All tiers</option>
          {TIERS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <button type="button" className="btn btn-ghost !py-2" onClick={clear}>Clear filters</button>
      </div>
      <p className="my-4 text-sm text-muted" aria-live="polite">{rows.length} of {COUNTRIES.length} countries and economies</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {COLS.map(([key, label]) => (
          <button key={key} type="button" className="chip" aria-pressed={sort.key === key} onClick={() => setSort({ key, dir: sort.key === key && sort.dir === 1 ? -1 : 1 })}>
            Sort: {label} {sort.key === key ? (sort.dir === 1 ? "↑" : "↓") : ""}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-line p-8 text-center">No country matches. <button type="button" className="underline" onClick={clear}>Clear filters</button></p>
      ) : (
        <div className="max-h-[560px] overflow-y-auto rounded-2xl border border-line">
          <table className="stack-table w-full text-left text-sm">
            <thead><tr>{COLS.map(([k, l]) => <th key={k} scope="col" className="nav-surface sticky top-0 p-3">{l}</th>)}</tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.code} className="border-t border-line">
                  <td data-label="Primary Country" className="p-3 font-semibold">{c.name}</td>
                  <td data-label="Country Code" className="p-3">{c.code}</td>
                  <td data-label="GDP Per Capita" className="p-3">{c.gdp === null ? "No data" : `US$${c.gdp.toLocaleString("en-US")} (${c.year})`}</td>
                  <td data-label="% Discount" className="p-3">{c.discount}<span className="block text-xs text-muted">{c.tierName}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
