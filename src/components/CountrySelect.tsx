"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { COUNTRIES } from "@/lib/countries";
import { searchTerm } from "@/lib/search-term";

/** Searchable country code picker: type a name ("ind") or a code ("+91", "91"). */
export default function CountrySelect({ value, onChange }: { value: string; onChange: (iso: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = COUNTRIES.find((c) => c.iso === value) ?? COUNTRIES[0];

  const term = searchTerm(query);
  const code = term.replace(/[+\s-]/g, "");
  const matches = COUNTRIES.filter((c) => !term || c.name.toLowerCase().includes(term) || (/^\d+$/.test(code) && c.dial.slice(1).startsWith(code)));

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`cc-${matches[active]?.iso}`)?.scrollIntoView({ block: "nearest" });
  });

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  const pick = (iso: string) => {
    onChange(iso);
    close();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, matches.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (matches[active]) pick(matches[active].iso); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={root} className="relative sm:w-64 sm:shrink-0">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code: ${selected.name} ${selected.dial}`}
        onClick={() => { setOpen(!open); setQuery(""); setActive(0); }}
        className="w-full truncate rounded-xl border border-line bg-white px-4 py-3 text-left"
      >
        {selected.flag} {selected.name} {selected.dial}
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-1 w-full min-w-64 rounded-xl border border-line bg-white p-2 shadow-xl">
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="cc-list"
            aria-activedescendant={matches[active] ? `cc-${matches[active].iso}` : undefined}
            aria-label="Search country or code"
            placeholder="Search country or code"
            maxLength={40}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={onKey}
            className="mb-2 w-full rounded-lg border border-line px-3 py-2 text-base"
          />
          <ul id="cc-list" role="listbox" className="max-h-60 overflow-y-auto">
            {matches.map((c, i) => (
              <li key={c.iso} id={`cc-${c.iso}`} role="option" aria-selected={c.iso === value} onMouseEnter={() => setActive(i)} onClick={() => pick(c.iso)} className={`cursor-pointer rounded-lg px-3 py-2 text-sm ${i === active ? "bg-ice" : ""}`}>
                {c.flag} {c.name} {c.dial}
              </li>
            ))}
          </ul>
          {matches.length === 0 && <p className="px-3 py-2 text-sm text-muted">No country found.</p>}
        </div>
      )}
    </div>
  );
}
