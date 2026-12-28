import Icon from "./Icon";
import "./art/art.css";

/**
 * Decorative product-window mockup for inner page heroes. It shows only the page's own
 * name and topics (no made-up figures). The layout is picked from the page name.
 */
export default function HeroMockup({ title, path, icon, items }: { title: string; path: string; icon: string; items: string[] }) {
  const seed = [...path].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const layout = seed % 6;
  const list = items.slice(0, 4);
  const tile = "rounded-xl border border-white/10 bg-white/[.07] p-3 text-xs font-semibold leading-snug";
  const dot = "grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-bold text-white";

  return (
    // reveal on the outside, float in the middle, tilt on hover inside: each layer owns its own transform
    <div className="reveal hidden lg:block" aria-hidden="true">
    <div className="art-float">
    <div className="art-tilt w-80 overflow-hidden rounded-2xl border border-white/15 bg-[#0b1730]/80 shadow-2xl backdrop-blur-md xl:w-[26rem]">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
        {["#74aef5", "#3086ef", "#347cd3"].map((c) => <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />)}
        <span className="ml-2 truncate text-[11px] text-slate-400">{path}</span>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent text-white"><Icon name={icon} className="h-5 w-5" /></span>
          <p className="font-bold">{title}</p>
        </div>

        {layout === 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2.5">{list.map((t) => <div key={t} className={tile}><span className="mb-3 block h-1 w-8 rounded bg-accent" />{t}</div>)}</div>
        )}
        {layout === 1 && (
          <div className="mt-4 space-y-3 border-l border-white/20 pl-4">{list.map((t) => <div key={t} className="relative text-sm font-semibold"><span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" />{t}<span className="mt-1.5 block h-1.5 w-2/3 rounded bg-white/10" /></div>)}</div>
        )}
        {layout === 2 && (
          <div className="mt-4 space-y-2">{list.map((t, i) => <div key={t} className={`${tile} flex items-center gap-3`}><span className={dot}>{i + 1}</span>{t}</div>)}</div>
        )}
        {layout === 3 && (
          <div className="mt-4 grid grid-cols-[auto_1fr] gap-3">
            <div className="space-y-2 rounded-xl bg-white/5 p-2.5">{list.map((t, i) => <span key={t} className={`block h-6 w-6 rounded-lg ${i === 0 ? "bg-accent" : "bg-white/10"}`} />)}</div>
            <div className="space-y-2">{list.map((t) => <div key={t} className={tile}>{t}<span className="mt-2 block h-1.5 w-3/4 rounded bg-white/10" /></div>)}</div>
          </div>
        )}
        {layout === 4 && (
          <div className="mt-4 space-y-3">{list.map((t, i) => <div key={t} className={`${tile} ${i % 2 ? "ml-10 !bg-accent/30" : "mr-10"}`}>{t}</div>)}</div>
        )}
        {layout === 5 && (
          <div className="mt-4 divide-y divide-white/10 rounded-xl border border-white/10">{list.map((t) => <div key={t} className="flex items-center justify-between gap-3 px-3 py-3 text-xs font-semibold">{t}<span className="flex h-5 w-9 shrink-0 justify-end rounded-full bg-accent p-0.5"><span className="h-4 w-4 rounded-full bg-white" /></span></div>)}</div>
        )}
      </div>
    </div>
    </div>
    </div>
  );
}
