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
    return moved.map(([from, to]) => ({ source: `/${from}`, destination: `/${to}`, permanent: true }));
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
