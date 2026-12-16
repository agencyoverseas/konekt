import { BASE } from "./base";

/** Lien public de la carte de visite d'un participant : c'est aussi ce que contient son badge QR. */
export function cardUrl(participantId: string) {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}${BASE}/carte/?id=${encodeURIComponent(participantId)}`;
}

/** Lit un QR scanné : carte d'un participant, ou page d'un événement. */
export function parseScan(text: string): { kind: "card"; id: string } | { kind: "event"; slug: string } | null {
  try {
    const u = new URL(text, "https://konekt.local");
    const id = u.searchParams.get("id");
    if (/\/carte\/?$/.test(u.pathname) && id) return { kind: "card", id };
    const m = u.pathname.match(/\/e\/([^/]+)/);
    if (m && m[1] !== "_") return { kind: "event", slug: decodeURIComponent(m[1]) };
  } catch {}
  return null;
}
