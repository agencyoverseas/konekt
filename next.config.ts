import type { NextConfig } from "next";

// Prototype majoritairement côté client (données de démo en localStorage) :
// on garde le rendu classique, sans Cache Components.
const nextConfig: NextConfig = {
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
