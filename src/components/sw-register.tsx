"use client";

import { useEffect } from "react";
import { BASE } from "@/lib/base";

/** Enregistre le service worker (PWA installable + écrans déjà vus disponibles hors connexion). */
export function SwRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register(`${BASE}/sw.js`, { scope: `${BASE}/` }).catch(() => {});
    }
  }, []);
  return null;
}
