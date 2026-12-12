"use client";

import { useEffect } from "react";

/** Enregistre le service worker (PWA installable + écrans déjà vus disponibles hors connexion). */
export function SwRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
