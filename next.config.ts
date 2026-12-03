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
    moved.push(["recognition", "about-servexa/awards"], ["company/recognition", "about-servexa/awards"]);
    // Header-menu pages now live under their section name.
    const sectioned: [string, string][] = [
      ["platform", "platform/platform-overview"], ["platform-overview", "platform/platform-overview"],
      ["how-it-works", "platform/how-it-works"],
      ["about", "company/about-servexa"], ["about-servexa", "company/about-servexa"],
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
