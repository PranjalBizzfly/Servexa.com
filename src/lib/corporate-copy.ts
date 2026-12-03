import fs from "node:fs";
import path from "node:path";

/** General guidance for pages where Servexa has published nothing. Never company facts. */
export type CorpCopy = { intro: string; topics: string[]; sections: { h2: string; body: string[] }[]; faq: { q: string; a: string }[] };

let cache: Record<string, CorpCopy> | null = null;

export function corpCopy(slug: string): CorpCopy | undefined {
  if (!cache) {
    cache = {};
    const dir = path.join(process.cwd(), "src", "content", "corporate-copy");
    if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) Object.assign(cache, JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
  }
  return cache[slug];
}
