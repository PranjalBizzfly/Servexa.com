// Crawl audit: node scripts/audit.mjs [baseUrl]
// Fetches every URL in /sitemap.xml and checks status, title, description, canonical, og/twitter,
// exactly one h1, h2 presence, JSON-LD, internal-link health, duplicate titles/descriptions, image alts.
import { writeFileSync, mkdirSync } from "node:fs";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const get = async (u) => { const r = await fetch(u, { redirect: "manual" }); return { status: r.status, text: await r.text() }; };
const tag = (html, re) => (html.match(re) ?? [])[1]?.trim();

const sm = await get(`${base}/sitemap.xml`);
const urls = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const robots = await get(`${base}/robots.txt`);

const rows = [], titles = new Map(), descs = new Map(), internal = new Set();
for (const p of urls) {
  const { status, text } = await get(base + p);
  const issues = [];
  if (status !== 200) issues.push(`status ${status}`);
  const title = tag(text, /<title[^>]*>([^<]*)<\/title>/);
  const desc = tag(text, /<meta name="description" content="([^"]*)"/);
  if (!title) issues.push("no title");
  if (!desc) issues.push("no description");
  if (!/<link rel="canonical" href="[^"]+"/.test(text)) issues.push("no canonical");
  if (!/property="og:title"/.test(text)) issues.push("no og:title");
  if (!/name="twitter:card"/.test(text)) issues.push("no twitter:card");
  const h1s = (text.match(/<h1[\s>]/g) ?? []).length;
  if (h1s !== 1) issues.push(`h1 count ${h1s}`);
  if (!/<h2[\s>]/.test(text)) issues.push("no h2");
  if (!/application\/ld\+json/.test(text)) issues.push("no JSON-LD");
  for (const m of text.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(m[0])) issues.push("img without alt");
  const mainHtml = (text.match(/<main[\s\S]*?<\/main>/) ?? [text])[0];
  const words = mainHtml.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (words < 120) issues.push(`thin content (${words} words)`);
  for (const m of text.matchAll(/<a [^>]*href="(\/[^"#?]*)"/g)) internal.add(m[1]);
  titles.set(title, [...(titles.get(title) ?? []), p]);
  descs.set(desc, [...(descs.get(desc) ?? []), p]);
  rows.push({ path: p, status, title, words, issues });
}
for (const [, ps] of titles) if (ps.length > 1) for (const p of ps) rows.find((r) => r.path === p).issues.push(`duplicate title`);
for (const [, ps] of descs) if (ps.length > 1) for (const p of ps) rows.find((r) => r.path === p).issues.push(`duplicate description`);

const broken = [];
for (const l of internal) {
  if (urls.includes(l) || l === "/") continue;
  const r = await fetch(base + l, { redirect: "manual" });
  if (r.status >= 400) broken.push(`${l} -> ${r.status}`);
}

const failed = rows.filter((r) => r.issues.length);
const md = [
  `# Servexa page audit`, ``, `Base: ${base}  `, `Pages in sitemap: ${urls.length}  `,
  `robots.txt: ${robots.status} (${/Sitemap:/i.test(robots.text) ? "references sitemap" : "NO sitemap line"})  `,
  `Pages with issues: ${failed.length}  `, `Broken internal links: ${broken.length}`, ``,
  `| Path | Status | Words | Issues |`, `|---|---|---|---|`,
  ...rows.map((r) => `| ${r.path} | ${r.status} | ${r.words} | ${r.issues.join("; ") || "ok"} |`),
  ...(broken.length ? ["", "## Broken links", ...broken.map((b) => `- ${b}`)] : []),
].join("\n");
mkdirSync("docs", { recursive: true });
writeFileSync("docs/AUDIT.md", md);
console.log(md.split("\n").slice(0, 8).join("\n"));
process.exit(failed.length || broken.length ? 1 : 0);
