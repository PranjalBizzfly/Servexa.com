# Servexa site — architecture & page inventory

**Stack:** Next.js 16 (App Router, static prerender), TypeScript, Tailwind CSS 4. No runtime animation library: scroll/entry animations are CSS (respecting `prefers-reduced-motion`).

**Source of truth:** https://servexa.oxo1.com/ is a client-rendered React app; the public site is one landing page plus `/book-a-call`, `/signup`, `/login`. All copy in `src/content/pages.ts` is derived from the landing page and the product's own interface text (extracted from its JS bundle into `research/`, git-ignored). No pricing, statistics, customers, integrations, blog or legal text exist in the source, so none were created.

**Structure**
- `src/content/pages.ts` — typed page inventory (single source for pages, nav, sitemap, related links).
- `src/app/page.tsx` — homepage. `src/app/[...slug]/page.tsx` — all inner pages + `/features`, `/roles` hubs (`generateStaticParams`, per-page metadata).
- `src/components/` — Header (mega menu + mobile nav), Footer, PageView/HubView, Seo (breadcrumbs + JSON-LD).
- `src/app/sitemap.ts`, `robots.ts` — generated.
- Login, sign-up and booking link to the existing app URLs (`SITE.app`).

**Pages (27 incl. home and 2 hubs):** home; platform, how-it-works; features hub + 14 features; roles hub + 4 roles; about, contact.

**Commands:** `npm run build`, `npm start`, `node scripts/audit.mjs http://localhost:3000` (writes `docs/AUDIT.md`).

**Not done / not verified:** no visual QA across breakpoints in a browser, no Lighthouse run, no sign-off on copy, and no forms (booking is the existing external page). Set `NEXT_PUBLIC_SITE_URL` for the final domain.

## Update: 300-page build (product guide)
- 25 marketing pages (above) + `/product` hub + 27 module hubs + 247 topic pages = **300 routes** (all in `sitemap.xml`; `docs/AUDIT.md` lists each).
- Guide pages are generated from the product's own in-app help text (453 entries extracted from the servexa.oxo1.com JS bundle, 439 distinct). Pipeline: `research/help.cjs` → `research/help.json` (git-ignored) → `node scripts/gen-guide.mjs 300` → `src/content/guide.generated.json` (committed) → routes in `src/app/product/`.
- Page body copy is the source's own wording plus module context, neighbouring topics and links; median ~300 words of main content (min 154). Sentences are not paraphrased, so copy is only as detailed as the in-app help.
- No pricing, customers, statistics, integrations, industries, blog posts or legal text were created; none exist in the source.
- Review before launch: guide covers internal/admin screens (e.g. Super Admin tools, data platforms, maintenance mode). Decide whether each should be public.

## Update: enriched copy
- `src/content/enriched/` holds A–F JSON (guide modules and topics) and M JSON (the 25 marketing pages). They add 2–3 explanatory sections and FAQ items per page, loaded by `src/lib/enriched.ts` and rendered by `src/components/Extra.tsx`. FAQs also emit FAQPage JSON-LD.
- The copy was written under a "source facts only" rule. A numeric cross-check against the source found no unsupported figures; the prose itself has not been fact-checked line by line.
- After enrichment: all 300 routes, main content min 322 / median 449 words (see `docs/AUDIT.md`).
