"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DEMO_CLIENTS, DEMO_EVENTS, DEMO_PARTICIPANTS, DEMO_THEMES } from "./demo-data";
import { compatibility, demoLikesBack, mutualPairs } from "./matching";
import { computePlan, planOf } from "./tables";
import { questionsOf } from "./themes";
import { accountRecords } from "./account";
import { themeForSector } from "./themes";
import type { Announcement, Client, EventFormat, Exchange, KEvent, Lang, Participant, Role, ShareSettings, Survey, Theme } from "./types";

/*
  Store de démonstration
  ----------------------
  Toutes les données vivent dans le navigateur (localStorage) : la démo marche sans base et hors connexion.
  Onglets connectés : chaque modification est écrite dans localStorage, et les autres onglets ouverts
  sur le même ordinateur la reçoivent aussitôt (événement « storage »). On ouvre l'admin dans un onglet,
  l'appli participant dans un autre : un check-in ou un match apparaît des deux côtés.
  En production, chaque action devient un appel Supabase + temps réel (voir supabase/migrations).
*/

type State = {
  version: number;
  lang: Lang;
  role: Role;
  clients: Client[];
  themes: Theme[];
  events: KEvent[];
  participants: Participant[];
  surveys: Survey[];
  announcements: Announcement[]; // annonces écrites par l'organisateur dans l'admin
  exchanges: Exchange[]; // échanges de contacts par scan de badge
  notes: Record<string, string>; // note perso par contact (clé = email, commune à tous les événements)
  me: Record<string, string>; // eventId -> participantId de l'utilisateur de la démo
  currentEventId: string;
  scenario: { running: boolean; owner: string; tick: number };
};

const KEY = "konekt-demo";
const VERSION = 5;

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const toHHMM = (t: number) => `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;

/** Horloge de la démo : juste après le dernier événement enregistré (évite des heures réelles incohérentes). */
export function demoClock(people: Participant[], fallback = "14:05") {
  let t = toMin(fallback);
  for (const p of people) {
    if (p.checkInAt) t = Math.max(t, toMin(p.checkInAt));
    for (const v of Object.values(p.matchedAt ?? {})) t = Math.max(t, toMin(v));
  }
  return toHHMM(t + 1);
}

function seed(): State {
  const participants = DEMO_PARTICIPANTS.map((p) => ({ ...p, likes: [...p.likes], passes: [...p.passes] }));
  // Chaque profil fictif like ses profils les plus compatibles, pour donner de la matière aux matchs.
  for (const ev of DEMO_EVENTS) {
    const ps = participants.filter((p) => p.eventId === ev.id);
    for (const p of ps) {
      p.likes = ps
        .filter((o) => o.id !== p.id)
        .map((o) => compatibility(p, o, ev))
        .sort((a, b) => b.score - a.score)
        .slice(0, 9)
        .map((m) => m.id);
    }
    // Heure de match : après l'arrivée des deux (événement en cours), sinon dans la journée.
    let k = 0;
    for (const [a, b] of mutualPairs(ps)) {
      // Matchs étalés entre les inscriptions (avant) et l'arrivée des deux, sans dépasser l'heure de la démo.
      const base = Math.max(toMin(a.checkInAt ?? "12:00"), toMin(b.checkInAt ?? "12:00"));
      const last = toMin("14:08");
      // Arrivé tard : le match a eu lieu plus tôt dans l'appli (matching avant l'arrivée).
      const at = toHHMM(base >= last ? last - 1 - ((k++ * 11) % 47) : Math.min(last, base + 1 + ((k++ * 7) % 19)));
      a.matchedAt = { ...a.matchedAt, [b.id]: at };
      b.matchedAt = { ...b.matchedAt, [a.id]: at };
    }
  }
  // Plan de tables préparé à l'avance sur les inscrits (imprimé la veille) : les absents laissent des trous.
  const events = DEMO_EVENTS.map((ev) =>
    ev.format === "tables" && ev.status === "live" ? { ...ev, plan: computePlan(ev, participants.filter((p) => p.eventId === ev.id)) } : ev
  );
  return {
    version: VERSION,
    lang: "fr",
    role: "superadmin",
    clients: DEMO_CLIENTS,
    themes: DEMO_THEMES,
    events,
    participants,
    surveys: [],
    announcements: [],
    exchanges: [],
    notes: {},
    me: {},
    currentEventId: "evt-rencontres",
    scenario: { running: false, owner: "", tick: 0 },
  };
}

type Ctx = State & {
  ready: boolean;
  tabId: string;
  setLang: (l: Lang) => void;
  setRole: (r: Role) => void;
  setCurrentEvent: (id: string) => void;
  reset: () => void;
  upsertClient: (c: Client) => void;
  upsertEvent: (e: KEvent) => void;
  createEvent: (clientId: string, themeIds: string[], format: EventFormat) => KEvent;
  upsertTheme: (t: Theme) => void;
  duplicateTheme: (id: string, clientId: string | null) => Theme | null;
  deleteTheme: (id: string) => void;
  upsertParticipant: (p: Participant) => void;
  joinEvent: (eventId: string, email: string) => Participant;
  enterAsDemo: (eventId: string) => Participant;
  enterAsDemoAccount: () => void; // profil démo inscrit à 3 événements (en cours, à venir, passé)
  announce: (eventId: string, text: string) => void;
  exchangeWith: (otherId: string) => "new" | "known" | "self" | "unknown";
  setNote: (key: string, text: string) => void;
  updateAccount: (patch: { photo?: string | null; share?: ShareSettings }) => void;
  deleteAccount: () => void;
  like: (eventId: string, otherId: string) => boolean; // renvoie true si match
  pass: (eventId: string, otherId: string) => void;
  checkIn: (participantId: string, value?: boolean) => void;
  simulateArrival: (eventId: string) => Participant | null;
  saveSurvey: (s: Survey) => void;
  freezePlan: (eventId: string) => void;
  setRoundPlan: (eventId: string, round: number, tables: NonNullable<KEvent["plan"]>[number]) => void;
  moveSeat: (eventId: string, round: number, personId: string, toTable: number) => void;
  setRound: (eventId: string, round: number) => void;
  startScenario: () => void;
  stopScenario: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(seed);
  const [ready, setReady] = useState(false);
  const [tabId] = useState(() => Math.random().toString(36).slice(2, 10));
  const stateRef = useRef(state);
  const fromOtherTab = useRef(false);
  useLayoutEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as State;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique du stockage local au montage
        if (parsed.version === VERSION) setState(parsed);
      }
    } catch {
      /* stockage illisible : on repart des données de démo */
    }
    setReady(true);
    // Synchronisation entre onglets du même ordinateur.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue) as State;
        if (parsed.version !== VERSION) return;
        fromOtherTab.current = true;
        setState(parsed);
      } catch {
        /* ignoré */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (fromOtherTab.current) {
      fromOtherTab.current = false;
      return;
    }
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  useEffect(() => {
    if (ready) document.documentElement.lang = state.lang;
  }, [state.lang, ready]);

  const patchParticipant = useCallback((id: string, fn: (p: Participant) => Participant) => {
    setState((s) => ({ ...s, participants: s.participants.map((p) => (p.id === id ? fn(p) : p)) }));
  }, []);
  const patchEvent = useCallback((id: string, fn: (e: KEvent) => KEvent) => {
    setState((s) => ({ ...s, events: s.events.map((e) => (e.id === id ? fn(e) : e)) }));
  }, []);

  // Profil de démo (Alexia) inscrit à un événement : fiche remplie, questionnaire répondu.
  const demoEnter = useCallback((eventId: string): Participant => {
    const id = `${eventId}-me-demo`;
    const s0 = stateRef.current;
    const ev = s0.events.find((e) => e.id === eventId) ?? s0.events[0];
    const themeId = ev.themeIds.includes("th-tourisme") ? "th-tourisme" : ev.themeIds[0];
    const answers: Record<string, string[]> = {};
    for (const q of ev.questions.filter((q) => !q.themeId || q.themeId === themeId)) answers[q.id] = [q.options[q.type === "single" ? Math.min(1, q.options.length - 1) : 0].id];
    const live = ev.status === "live";
    const p: Participant = {
      id,
      eventId,
      firstName: "Alexia",
      lastName: "Démo",
      email: "alexia@konekt-demo.example",
      phone: "+590 690 00 00 00",
      linkedin: "linkedin.com/in/alexia-demo",
      role: "Gérante",
      company: "Alizés Événements (démo)",
      sector: "tourisme",
      size: "2-9",
      themeId,
      registeredAt: new Date(new Date(ev.date).getTime() - 5 * 864e5).toISOString().slice(0, 10),
      seeking: ["clients", "digital", "fournisseurs"],
      offering: ["marketing", "partenaires", "hebergement"],
      answers,
      checkedIn: live,
      checkInAt: live ? demoClock(s0.participants.filter((x) => x.eventId === eventId)) : undefined,
      share: { email: true, phone: false, linkedin: true },
      likes: [],
      passes: [],
      isDemoUser: true,
      profileDone: true,
      questionnaireDone: true,
    };
    setState((s) => {
      // Dans un plan figé, la personne de démo prend la place libre de sa zone (table la moins remplie).
      const events = s.events.map((e) => {
        if (e.id !== eventId || !e.plan) return e;
        const present = new Set(s.participants.filter((x) => x.eventId === eventId && x.checkedIn).map((x) => x.id));
        const plan = e.plan.map((round) => {
          const cleaned = round.map((t) => ({ ...t, members: t.members.filter((m) => m !== id) }));
          const zone = cleaned.filter((t) => t.zone === themeId);
          if (!zone.length) return cleaned;
          // Priorité aux tables qui ont encore une chaise libre, puis à celles qui ont le moins de présents.
          const free = zone.filter((t) => t.members.length < e.tableSize);
          const pool = free.length ? free : zone;
          const target = [...pool].sort((a, b) => a.members.filter((m) => present.has(m)).length - b.members.filter((m) => present.has(m)).length)[0];
          return cleaned.map((t) => (t.table === target.table ? { ...t, members: [...t.members, id] } : t));
        });
        return { ...e, plan };
      });
      return { ...s, events, participants: [...s.participants.filter((x) => x.id !== id), p], me: { ...s.me, [eventId]: id } };
    });
    return p;
  }, []);

  const api = useMemo<Omit<Ctx, keyof State | "ready" | "tabId">>(
    () => ({
      setLang: (lang) => setState((s) => ({ ...s, lang })),
      setRole: (role) =>
        setState((s) => {
          // L'admin CCI ne voit que ses événements : on recale l'événement courant si besoin.
          const cur = s.events.find((e) => e.id === s.currentEventId);
          const currentEventId = role === "client-admin" && cur?.clientId !== "cci-sxm" ? (s.events.find((e) => e.clientId === "cci-sxm")?.id ?? s.currentEventId) : s.currentEventId;
          return { ...s, role, currentEventId };
        }),
      setCurrentEvent: (currentEventId) => setState((s) => ({ ...s, currentEventId })),
      reset: () => {
        localStorage.removeItem(KEY);
        setState(seed());
      },
      upsertClient: (c) =>
        setState((s) => ({ ...s, clients: s.clients.some((x) => x.id === c.id) ? s.clients.map((x) => (x.id === c.id ? c : x)) : [...s.clients, c] })),
      upsertEvent: (e) =>
        setState((s) => ({ ...s, events: s.events.some((x) => x.id === e.id) ? s.events.map((x) => (x.id === e.id ? e : x)) : [...s.events, e] })),
      createEvent: (clientId, themeIds, format) => {
        const id = `evt-${Date.now().toString(36)}`;
        const ev: KEvent = {
          id,
          slug: id,
          clientId,
          title: { fr: "Nouvel événement", en: "New event" },
          themeIds,
          format,
          tableSize: 5,
          rounds: 3,
          roundMinutes: 20,
          currentRound: 0,
          date: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
          venue: "",
          startTime: "14:00",
          meetingsPerPerson: 6,
          meetingMinutes: 10,
          breakMinutes: 3,
          tables: 20,
          status: "draft",
          questions: questionsOf(themeIds, stateRef.current.themes),
        };
        setState((s) => ({ ...s, events: [...s.events, ev], currentEventId: id }));
        return ev;
      },
      upsertTheme: (t) =>
        setState((s) => ({ ...s, themes: s.themes.some((x) => x.id === t.id) ? s.themes.map((x) => (x.id === t.id ? t : x)) : [...s.themes, t] })),
      duplicateTheme: (id, clientId) => {
        const src = stateRef.current.themes.find((t) => t.id === id);
        if (!src) return null;
        const nid = `th-${Date.now().toString(36)}`;
        const suffix = nid.slice(-4);
        const copy: Theme = {
          ...structuredClone(src),
          id: nid,
          name: { fr: `${src.name.fr} (copie)`, en: `${src.name.en} (copy)` },
          ownerClientId: clientId,
          sourceId: src.sourceId ?? src.id,
          // Identifiants de questions uniques : les réponses d'une copie ne se mélangent pas avec l'original.
          questions: src.questions.map((q) => ({ ...q, id: `${q.id}-${suffix}`, themeId: nid })),
        };
        setState((s) => ({ ...s, themes: [...s.themes, copy] }));
        return copy;
      },
      deleteTheme: (id) => setState((s) => ({ ...s, themes: s.themes.filter((t) => t.id !== id) })),
      upsertParticipant: (p) =>
        setState((s) => ({
          ...s,
          participants: s.participants.some((x) => x.id === p.id) ? s.participants.map((x) => (x.id === p.id ? p : x)) : [...s.participants, p],
        })),
      joinEvent: (eventId, email) => {
        const id = `${eventId}-me-${Date.now().toString(36)}`;
        const s0 = stateRef.current;
        const ev = s0.events.find((e) => e.id === eventId);
        // Compte Konekt déjà existant : la fiche est reprise, il ne reste que le questionnaire du thème.
        const prev = accountRecords(s0).find((p) => p.profileDone);
        const p: Participant = prev
          ? {
              ...prev,
              id,
              eventId,
              themeId: ev ? themeForSector(prev.sector, ev.themeIds, s0.themes) : prev.themeId,
              registeredAt: new Date().toISOString().slice(0, 10),
              answers: {},
              checkedIn: false,
              checkInAt: undefined,
              likes: [],
              passes: [],
              matchedAt: undefined,
              questionnaireDone: false,
            }
          : {
          id,
          eventId,
          firstName: "",
          lastName: "",
          email,
          phone: "",
          linkedin: "",
          role: "",
          company: "",
          sector: "",
          size: "",
          themeId: ev?.themeIds[0] ?? "",
          registeredAt: new Date().toISOString().slice(0, 10),
          seeking: [],
          offering: [],
          answers: {},
          checkedIn: false,
          share: { email: true, phone: false, linkedin: true },
          likes: [],
          passes: [],
          isDemoUser: true,
        };
        setState((s) => ({ ...s, participants: [...s.participants, p], me: { ...s.me, [eventId]: id } }));
        return p;
      },
      enterAsDemoAccount: () => {
        // Les 3 inscriptions d'Alexia : l'événement en cours, l'atelier IA de janvier et la matinale passée.
        for (const evId of ["evt-rencontres", "evt-ia", "evt-matinale"]) if (stateRef.current.events.some((e) => e.id === evId)) demoEnter(evId);
        setState((s) => {
          const past = s.events.find((e) => e.id === "evt-matinale");
          const meId = s.me["evt-matinale"];
          if (!past || !meId) return s;
          const me = s.participants.find((p) => p.id === meId)!;
          const others = s.participants.filter((p) => p.eventId === past.id && p.id !== meId);
          const top = others
            .map((o) => compatibility(me, o, past))
            .sort((a, b) => b.score - a.score)
            .map((m) => m.id);
          const matched = top.slice(0, 5);
          const times = ["08:52", "09:06", "09:14", "09:31", "09:47"];
          const matchedAt = Object.fromEntries(matched.map((id, i) => [id, times[i]]));
          const scanned = top[7];
          return {
            ...s,
            participants: s.participants.map((p) => {
              if (p.id === meId) return { ...p, likes: top.slice(0, 7), checkedIn: true, checkInAt: "08:21", matchedAt };
              const i = matched.indexOf(p.id);
              if (i >= 0) return { ...p, likes: [...new Set([...p.likes, meId])], matchedAt: { ...p.matchedAt, [meId]: times[i] } };
              return p;
            }),
            exchanges: scanned && !s.exchanges.some((x) => x.a === meId && x.b === scanned) ? [...s.exchanges, { a: meId, b: scanned, eventId: past.id, at: "10:05" }] : s.exchanges,
            notes: { ...s.notes },
          };
        });
      },
      announce: (eventId, text) => {
        const s0 = stateRef.current;
        const at = demoClock(s0.participants.filter((p) => p.eventId === eventId));
        const a: Announcement = { id: `an-${Date.now().toString(36)}`, eventId, text: text.trim(), at, date: new Date().toISOString().slice(0, 10) };
        setState((s) => ({ ...s, announcements: [...s.announcements, a] }));
      },
      exchangeWith: (otherId) => {
        const s0 = stateRef.current;
        const other = s0.participants.find((p) => p.id === otherId);
        if (!other) return "unknown";
        const mine = accountRecords(s0);
        if (mine.some((p) => p.id === otherId || (p.email && p.email === other.email))) return "self";
        const meId = s0.me[other.eventId] ?? mine[0]?.id;
        if (!meId) return "unknown";
        const known =
          s0.exchanges.some((x) => (x.a === meId && x.b === otherId) || (x.b === meId && x.a === otherId)) ||
          (mine.some((m) => m.likes.includes(otherId)) && other.likes.includes(meId));
        if (known) return "known";
        const at = demoClock(s0.participants.filter((p) => p.eventId === other.eventId));
        setState((s) => ({ ...s, exchanges: [...s.exchanges, { a: meId, b: otherId, eventId: other.eventId, at }] }));
        return "new";
      },
      setNote: (key, text) => setState((s) => ({ ...s, notes: { ...s.notes, [key]: text } })),
      updateAccount: (patch) =>
        setState((s) => {
          const ids = new Set(Object.values(s.me));
          return {
            ...s,
            participants: s.participants.map((p) =>
              ids.has(p.id)
                ? { ...p, ...(patch.share ? { share: patch.share } : {}), ...(patch.photo !== undefined ? { photo: patch.photo ?? undefined } : {}) }
                : p
            ),
          };
        }),
      deleteAccount: () =>
        setState((s) => {
          // RGPD : on efface toutes les inscriptions du compte, ses échanges et ses notes.
          const ids = new Set(Object.values(s.me));
          const events = s.events.map((e) => (e.plan ? { ...e, plan: e.plan.map((r) => r.map((t) => ({ ...t, members: t.members.filter((m) => !ids.has(m)) }))) } : e));
          return {
            ...s,
            events,
            participants: s.participants.filter((p) => !ids.has(p.id)).map((p) => ({ ...p, likes: p.likes.filter((x) => !ids.has(x)) })),
            exchanges: s.exchanges.filter((x) => !ids.has(x.a) && !ids.has(x.b)),
            notes: {},
            me: {},
          };
        }),
      enterAsDemo: (eventId) => demoEnter(eventId),
      like: (eventId, otherId) => {
        // Décision calculée sur l'état courant, puis appliquée : la valeur de retour est fiable.
        const s0 = stateRef.current;
        const meId = s0.me[eventId];
        const ev = s0.events.find((e) => e.id === eventId);
        const me = s0.participants.find((p) => p.id === meId);
        const other = s0.participants.find((p) => p.id === otherId);
        if (!ev || !me || !other) return false;
        const backs = other.isDemoUser ? other.likes.includes(me.id) : other.likes.includes(me.id) || demoLikesBack(other, me, ev);
        const at = demoClock(s0.participants.filter((p) => p.eventId === eventId));
        setState((s) => ({
          ...s,
          participants: s.participants.map((p) => {
            if (p.id === me.id)
              return { ...p, likes: [...new Set([...p.likes, otherId])], passes: p.passes.filter((x) => x !== otherId), matchedAt: backs ? { ...p.matchedAt, [otherId]: at } : p.matchedAt };
            if (p.id === other.id && backs) return { ...p, likes: [...new Set([...p.likes, me.id])], matchedAt: { ...p.matchedAt, [me.id]: at } };
            return p;
          }),
        }));
        return backs;
      },
      pass: (eventId, otherId) =>
        setState((s) => {
          const meId = s.me[eventId];
          return { ...s, participants: s.participants.map((p) => (p.id === meId ? { ...p, passes: [...new Set([...p.passes, otherId])] } : p)) };
        }),
      checkIn: (participantId, value = true) => {
        const p0 = stateRef.current.participants.find((p) => p.id === participantId);
        const at = demoClock(stateRef.current.participants.filter((p) => p.eventId === p0?.eventId));
        patchParticipant(participantId, (p) => ({ ...p, checkedIn: value, checkInAt: value ? at : undefined }));
      },
      simulateArrival: (eventId) => {
        const people = stateRef.current.participants.filter((p) => p.eventId === eventId);
        const absent = people.filter((p) => !p.checkedIn && !p.isDemoUser);
        if (!absent.length) return null;
        const target = absent[Math.floor(Math.random() * absent.length)];
        const at = demoClock(people);
        patchParticipant(target.id, (p) => ({ ...p, checkedIn: true, checkInAt: at }));
        return target;
      },
      saveSurvey: (sv) => setState((s) => ({ ...s, surveys: [...s.surveys.filter((x) => x.participantId !== sv.participantId), sv] })),
      freezePlan: (eventId) => {
        const s0 = stateRef.current;
        const ev = s0.events.find((e) => e.id === eventId);
        if (!ev) return;
        const plan = planOf({ ...ev, plan: undefined }, s0.participants.filter((p) => p.eventId === eventId));
        patchEvent(eventId, (e) => ({ ...e, plan }));
      },
      setRoundPlan: (eventId, round, tables) =>
        patchEvent(eventId, (e) => {
          const s0 = stateRef.current;
          const base = e.plan ?? planOf(e, s0.participants.filter((p) => p.eventId === eventId));
          return { ...e, plan: base.map((r, i) => (i === round ? tables : r)) };
        }),
      moveSeat: (eventId, round, personId, toTable) =>
        patchEvent(eventId, (e) => {
          const s0 = stateRef.current;
          const base = e.plan ?? planOf(e, s0.participants.filter((p) => p.eventId === eventId));
          const plan = base.map((r, i) =>
            i !== round ? r : r.map((t) => ({ ...t, members: t.table === toTable ? [...t.members.filter((m) => m !== personId), personId] : t.members.filter((m) => m !== personId) }))
          );
          return { ...e, plan };
        }),
      setRound: (eventId, round) => patchEvent(eventId, (e) => ({ ...e, currentRound: Math.max(0, Math.min(e.rounds, round)) })),
      startScenario: () => setState((s) => ({ ...s, scenario: { running: true, owner: tabId, tick: 0 } })),
      stopScenario: () => setState((s) => ({ ...s, scenario: { ...s.scenario, running: false } })),
    }),
    [patchParticipant, patchEvent, tabId, demoEnter]
  );

  /*
    Scénario automatique (bouton « Lancer le scénario »)
    Une étape toutes les 1,4 s, jouée par l'onglet qui l'a lancé (les autres onglets suivent par la synchro) :
    arrivées à l'accueil + nouveaux matchs, puis tours de tables, puis clôture et sondage de satisfaction.
  */
  const running = state.scenario.running && state.scenario.owner === tabId;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setState((s) => {
        const ev = s.events.find((e) => e.id === s.currentEventId);
        if (!ev) return { ...s, scenario: { ...s.scenario, running: false } };
        const tick = s.scenario.tick + 1;
        let participants = s.participants;
        let events = s.events;
        let surveys = s.surveys;
        let running = true;
        const people = participants.filter((p) => p.eventId === ev.id);
        const absent = people.filter((p) => !p.checkedIn && !p.isDemoUser);
        const at = demoClock(people);
        const live = { ...ev, status: "live" as const, currentRound: Math.max(1, ev.currentRound) };
        if (ev.status !== "live" && ev.status !== "closed") events = events.map((e) => (e.id === ev.id ? live : e));
        if (absent.length > Math.round(people.length * 0.04)) {
          // Phase 1 : arrivées (2 à 3 par étape) et un nouveau match entre présents.
          const arrivals = absent.slice(0, 2 + (tick % 2));
          const ids = new Set(arrivals.map((p) => p.id));
          participants = participants.map((p) => (ids.has(p.id) ? { ...p, checkedIn: true, checkInAt: at } : p));
          const present = participants.filter((p) => p.eventId === ev.id && p.checkedIn && !p.isDemoUser);
          const a = present[(tick * 7) % present.length];
          const b = a && present.filter((o) => o.id !== a.id && !a.likes.includes(o.id) && o.themeId === a.themeId)[tick % 5];
          if (a && b)
            participants = participants.map((p) =>
              p.id === a.id ? { ...p, likes: [...p.likes, b.id], matchedAt: { ...p.matchedAt, [b.id]: at } } : p.id === b.id ? { ...p, likes: [...new Set([...p.likes, a.id])], matchedAt: { ...p.matchedAt, [a.id]: at } } : p
            );
        } else if (ev.format === "tables" && ev.currentRound < ev.rounds) {
          // Phase 2 : un tour de table toutes les 3 étapes.
          if (tick % 3 === 0) events = events.map((e) => (e.id === ev.id ? { ...e, status: "live", currentRound: e.currentRound + 1 } : e));
        } else {
          // Phase 3 : clôture et sondage (70 % des présents répondent).
          events = events.map((e) => (e.id === ev.id ? { ...e, status: "closed" } : e));
          const present = people.filter((p) => p.checkedIn);
          const answered = new Set(surveys.map((x) => x.participantId));
          surveys = [
            ...surveys,
            ...present
              .filter((p, i) => i % 10 < 7 && !answered.has(p.id))
              .map((p, i) => ({ participantId: p.id, eventId: ev.id, rating: [5, 4, 5, 5, 4, 3, 5][i % 7], useful: i % 6 === 5 ? "en-partie" : "oui", again: i % 9 !== 8, comment: "" })),
          ];
          running = false;
        }
        return { ...s, participants, events, surveys, scenario: { ...s.scenario, tick, running } };
      });
    }, 1400);
    return () => window.clearInterval(id);
  }, [running]);

  const value = useMemo<Ctx>(() => ({ ...state, ...api, ready, tabId }), [state, api, ready, tabId]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore hors StoreProvider");
  return ctx;
}

/** Petit helper de traduction : tr("Bonjour", "Hello"). */
export function useT() {
  const { lang } = useStore();
  return useCallback((fr: string, en: string) => (lang === "fr" ? fr : en), [lang]);
}
