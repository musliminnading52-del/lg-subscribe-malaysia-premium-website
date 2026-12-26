import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Relative asset URLs so the static build also works when served from a sub-path (the preview link).
  assetPrefix: process.env.PREVIEW ? "./" : undefined,
  // GitHub Pages serves the site from /<repo>; Netlify serves it from the root.
  basePath: process.env.BASE_PATH,
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};

export default nextConfig;
