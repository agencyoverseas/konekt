"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DEMO_EVENT_SLUG, LAST_EVENT_KEY } from "@/lib/demo";

/** Point d'entrée de l'appli installée (start_url du manifest) : rouvre le dernier événement consulté. */
export default function AppEntry() {
  const router = useRouter();
  useEffect(() => {
    let slug = DEMO_EVENT_SLUG;
    try {
      slug = localStorage.getItem(LAST_EVENT_KEY) || DEMO_EVENT_SLUG;
    } catch {}
    router.replace(`/e/${slug}`);
  }, [router]);
  return <div className="p-8 text-sm text-ink-3">Konekt…</div>;
}
