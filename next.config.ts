import type { NextConfig } from "next";

// Prototype majoritairement côté client (données de démo en localStorage) :
// on garde le rendu classique, sans Cache Components.
// STATIC_EXPORT=1 (scripts/build-pages.mjs) produit un site statique pour GitHub Pages, sous NEXT_PUBLIC_BASE_PATH.
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(staticExport && {
    output: "export",
    basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
    trailingSlash: true,
    images: { unoptimized: true },
  }),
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
