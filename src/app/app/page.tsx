"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DEMO_EVENT_SLUG, LAST_EVENT_KEY } from "@/lib/demo";
import { useStore } from "@/lib/store";

/**
 * Point d'entrée de l'appli installée (start_url du manifest) :
 * avec un compte Konekt sur l'appareil, l'accueil perso ; sinon le dernier événement consulté.
 */
export default function AppEntry() {
  const router = useRouter();
  const { ready, me } = useStore();
  useEffect(() => {
    if (!ready) return;
    if (Object.keys(me).length) return router.replace("/moi");
    let slug = DEMO_EVENT_SLUG;
    try {
      slug = localStorage.getItem(LAST_EVENT_KEY) || DEMO_EVENT_SLUG;
    } catch {}
    router.replace(`/e/${slug}`);
  }, [router, ready, me]);
  return <div className="p-8 text-sm text-ink-3">Konekt…</div>;
}
