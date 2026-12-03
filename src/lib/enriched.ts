import fs from "node:fs";
import path from "node:path";

export type ESection = { h2: string; intro?: string; body?: string[]; cards?: { title: string; text: string }[] };
export type EFaq = { q: string; a: string };
export type EEntry = { sections?: ESection[]; faq?: EFaq[] };

type Store = { modules: Record<string, Record<string, EEntry>>; marketing: Record<string, EEntry> };

let cache: Store | null = null;

function load(): Store {
  if (cache) return cache;
  const store: Store = { modules: {}, marketing: {} };
  const dir = path.join(process.cwd(), "src", "content", "enriched");
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
      const data = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      if (f === "M.json") Object.assign(store.marketing, data);
      else for (const [mod, entries] of Object.entries<Record<string, EEntry>>(data)) store.modules[mod] = { ...(store.modules[mod] ?? {}), ...entries };
    }
  }
  cache = store;
  return store;
}

export const enrichedMarketing = (slug: string): EEntry | undefined => load().marketing[slug];
export const enrichedModule = (mod: string): EEntry | undefined => load().modules[mod]?._module;
export const enrichedTopic = (mod: string, topic: string): EEntry | undefined => load().modules[mod]?.[topic];
