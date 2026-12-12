"use client";

import { useParams } from "next/navigation";
import { useStore } from "./store";

/** Événement courant (d'après l'URL /e/[slug]), son client (marque blanche) et le participant connecté. */
export function useEventCtx() {
  const { slug } = useParams<{ slug: string }>();
  const store = useStore();
  const event = store.events.find((e) => e.slug === slug);
  const client = event ? store.clients.find((c) => c.id === event.clientId) : undefined;
  const meId = event ? store.me[event.id] : undefined;
  const me = meId ? store.participants.find((p) => p.id === meId) : undefined;
  const base = `/e/${slug}`;
  return { ...store, event, client, me, base };
}
