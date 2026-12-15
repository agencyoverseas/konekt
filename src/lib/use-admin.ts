"use client";

import { useMemo } from "react";
import { buildSchedule } from "./matching";
import { useStore } from "./store";
import { planOf } from "./tables";

/** Le client que représente l'admin CCI dans la démo. */
export const CCI_ID = "cci-sxm";

/**
  Contexte admin : événement courant (sélecteur en haut de page), filtré selon le rôle.
  - Super-admin NexusAI : tous les clients.
  - Admin CCI : seulement les événements de la CCI.
*/
export function useAdmin() {
  const store = useStore();
  const { events, participants, clients, role, currentEventId, themes } = store;
  const visibleEvents = useMemo(() => (role === "superadmin" ? events : events.filter((e) => e.clientId === CCI_ID)), [events, role]);
  const event = visibleEvents.find((e) => e.id === currentEventId) ?? visibleEvents[0];
  const people = useMemo(() => (event ? participants.filter((p) => p.eventId === event.id) : []), [participants, event]);
  const client = event ? clients.find((c) => c.id === event.clientId) : undefined;
  const plan = useMemo(() => (event && event.format === "tables" ? planOf(event, people) : []), [event, people]);
  const schedule = useMemo(() => (event && event.format === "one-to-one" ? buildSchedule(event, people) : []), [event, people]);
  const visibleThemes = useMemo(() => (role === "superadmin" ? themes : themes.filter((t) => t.ownerClientId === null || t.ownerClientId === CCI_ID)), [themes, role]);
  return { ...store, visibleEvents, event, people, client, plan, schedule, visibleThemes };
}
