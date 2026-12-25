import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Relative asset URLs so the static build also works when served from a sub-path (the preview link).
  assetPrefix: process.env.PREVIEW ? "./" : undefined,
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};

export default nextConfig;
