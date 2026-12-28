import type { NextConfig } from "next";
import renames from "./src/content/renames.json";

const nextConfig: NextConfig = {
  // Old URLs of renamed pages.
  async redirects() {
    const moved = Object.entries(renames);
    // Section pages also lived briefly at /ecosystem/<new name>.
    for (const [from, to] of Object.entries(renames)) {
      const interim = `ecosystem/${to.split("/")[1]}`;
      if (from.startsWith("ecosystem/") && interim !== from) moved.push([interim, to]);
    }
    moved.push(["recognition", "about-frubia/awards"], ["company/recognition", "about-frubia/awards"]);
    // Deals & Offers now live inside Pricing (src/content/deals.ts). Old addresses of the deals that remain move to
    // their new pages; the removed legacy deals (Black Friday, 11.11 and others) have no page and no redirect.
    moved.push(["offers-and-deals", "pricing/deals_and_offers"], ["deals", "pricing/deals_and_offers"]);
    for (const [old, slug] of [["christmas", "christmas_offer"], ["boxing-day", "boxing_day_offer"], ["year-end-clearance", "year_end_clearance_offer"], ["new-year", "new_year_offer"]]) {
      moved.push([`deals/${old}`, `pricing/deals_and_offers/${slug}`], [`deals/${old}-offer`, `pricing/deals_and_offers/${slug}`]);
    }
    // Other names for the integrations directory.
    moved.push(["integrations", "technology-ecosystem/integrations"], ["apps", "technology-ecosystem/integrations"], ["apps-directory", "technology-ecosystem/integrations"]);
    // Header-menu pages now live under their section name.
    const sectioned: [string, string][] = [
      ["platform", "platform/platform-overview"], ["platform-overview", "platform/platform-overview"],
      ["how-it-works", "platform/how-it-works"],
      ["about", "company/about-frubia"], ["about-frubia", "company/about-frubia"],
      // Old Servexa-branded URLs.
      ["servexa", "frubia"], ["about-servexa", "company/about-frubia"], ["company/about-servexa", "company/about-frubia"],
      ["about-servexa/:path*", "about-frubia/:path*"],
      ["product-guide/integration-settings/servexa-api-address", "product-guide/integration-settings/frubia-api-address"],
      ["product-guide/claude-plugin-guide/this-application-in-servexa", "product-guide/claude-plugin-guide/this-application-in-frubia"],
      ["contact", "company/contact-sales"], ["contact-sales", "company/contact-sales"],
      ["roles", "teams-and-roles"], ["roles/:name", "teams-and-roles/:name"],
      ["roles/manager", "teams-and-roles/managers"], ["roles/team-leader", "teams-and-roles/team-leaders"], ["roles/team-member", "teams-and-roles/team-members"],
      ["product", "product-guide"], ["product/:path*", "product-guide/:path*"],
    ];
    const old = new Set(sectioned.map(([from]) => from));
    // Specific rules first, so they win over the ":name" patterns.
    const all = [...moved.filter(([from]) => !old.has(from)), ...sectioned.sort((a, b) => Number(a[0].includes(":")) - Number(b[0].includes(":")))];
    return all.map(([from, to]) => ({ source: `/${from}`, destination: `/${to}`, permanent: true }));
  },
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
