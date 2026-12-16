import type { MetadataRoute } from "next";
import { BASE } from "@/lib/base";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Konekt, rencontres d'affaires",
    short_name: "Konekt",
    description: "Matchmaking B2B pour événements",
    start_url: `${BASE}/app/`,
    display: "standalone",
    background_color: "#07110c",
    theme_color: "#0f3d2e",
    lang: "fr",
    icons: [
      { src: `${BASE}/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${BASE}/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${BASE}/icon-maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
