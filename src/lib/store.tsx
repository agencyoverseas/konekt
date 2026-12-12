"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DEMO_CLIENTS, DEMO_EVENTS, DEMO_PARTICIPANTS } from "./demo-data";
import { QUESTION_TEMPLATES } from "./catalog";
import { compatibility, demoLikesBack } from "./matching";
import type { Client, KEvent, Lang, Participant, Role, Survey } from "./types";

/*
  Store de démonstration
  ----------------------
  Toutes les données vivent dans le navigateur (localStorage) : la démo marche sans base,
  hors connexion et sans rien casser. En production, chaque action ci-dessous devient
  un appel Supabase (tables décrites dans supabase/migrations/0001_init.sql).
*/

type State = {
  version: number;
  lang: Lang;
  role: Role;
  clients: Client[];
  events: KEvent[];
  participants: Participant[];
  surveys: Survey[];
  me: Record<string, string>; // eventId -> participantId de l'utilisateur de la démo
};

const KEY = "konekt-demo";
const VERSION = 2;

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
  }
  return {
    version: VERSION,
    lang: "fr",
    role: "superadmin",
    clients: DEMO_CLIENTS,
    events: DEMO_EVENTS,
    participants,
    surveys: [],
    me: {},
  };
}

type Ctx = State & {
  ready: boolean;
  setLang: (l: Lang) => void;
  setRole: (r: Role) => void;
  reset: () => void;
  upsertClient: (c: Client) => void;
  upsertEvent: (e: KEvent) => void;
  createEvent: (clientId: string, theme: "general" | "ia") => KEvent;
  upsertParticipant: (p: Participant) => void;
  joinEvent: (eventId: string, email: string) => Participant;
  enterAsDemo: (eventId: string) => Participant;
  like: (eventId: string, otherId: string) => boolean; // renvoie true si match
  pass: (eventId: string, otherId: string) => void;
  checkIn: (participantId: string, value?: boolean) => void;
  simulateArrival: (eventId: string) => Participant | null;
  saveSurvey: (s: Survey) => void;
};

const StoreContext = createContext<Ctx | null>(null);

const nowHHMM = () => new Date().toTimeString().slice(0, 5);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(seed);
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state);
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
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  useEffect(() => {
    if (ready) document.documentElement.lang = state.lang;
  }, [state.lang, ready]);

  const patchParticipant = useCallback((id: string, fn: (p: Participant) => Participant) => {
    setState((s) => ({ ...s, participants: s.participants.map((p) => (p.id === id ? fn(p) : p)) }));
  }, []);

  const api = useMemo<Omit<Ctx, keyof State | "ready">>(
    () => ({
      setLang: (lang) => setState((s) => ({ ...s, lang })),
      setRole: (role) => setState((s) => ({ ...s, role })),
      reset: () => {
        localStorage.removeItem(KEY);
        setState(seed());
      },
      upsertClient: (c) =>
        setState((s) => ({ ...s, clients: s.clients.some((x) => x.id === c.id) ? s.clients.map((x) => (x.id === c.id ? c : x)) : [...s.clients, c] })),
      upsertEvent: (e) =>
        setState((s) => ({ ...s, events: s.events.some((x) => x.id === e.id) ? s.events.map((x) => (x.id === e.id ? e : x)) : [...s.events, e] })),
      createEvent: (clientId, theme) => {
        const id = `evt-${Date.now().toString(36)}`;
        const ev: KEvent = {
          id,
          slug: id,
          clientId,
          title: { fr: "Nouvel événement", en: "New event" },
          theme,
          date: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
          venue: "",
          startTime: "14:00",
          meetingsPerPerson: 6,
          meetingMinutes: 10,
          breakMinutes: 3,
          tables: 20,
          status: "draft",
          questions: structuredClone(QUESTION_TEMPLATES[theme]),
        };
        setState((s) => ({ ...s, events: [...s.events, ev] }));
        return ev;
      },
      upsertParticipant: (p) =>
        setState((s) => ({
          ...s,
          participants: s.participants.some((x) => x.id === p.id) ? s.participants.map((x) => (x.id === p.id ? p : x)) : [...s.participants, p],
        })),
      joinEvent: (eventId, email) => {
        const id = `${eventId}-me-${Date.now().toString(36)}`;
        const p: Participant = {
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
      enterAsDemo: (eventId) => {
        const id = `${eventId}-me-demo`;
        const ev = stateRef.current.events.find((e) => e.id === eventId) ?? DEMO_EVENTS[0];
        const answers: Record<string, string[]> = {};
        for (const q of ev.questions) answers[q.id] = [q.options[q.type === "single" ? Math.min(1, q.options.length - 1) : 0].id];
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
          sector: "services",
          size: "2-9",
          seeking: ["clients", "digital", "fournisseurs"],
          offering: ["marketing", "partenaires", "hebergement"],
          answers,
          checkedIn: true,
          checkInAt: "13:42",
          share: { email: true, phone: false, linkedin: true },
          likes: [],
          passes: [],
          isDemoUser: true,
          profileDone: true,
          questionnaireDone: true,
        };
        setState((s) => ({
          ...s,
          participants: [...s.participants.filter((x) => x.id !== id), p],
          me: { ...s.me, [eventId]: id },
        }));
        return p;
      },
      like: (eventId, otherId) => {
        // Décision calculée sur l'état courant, puis appliquée : la valeur de retour est fiable.
        const s0 = stateRef.current;
        const meId = s0.me[eventId];
        const ev = s0.events.find((e) => e.id === eventId);
        const me = s0.participants.find((p) => p.id === meId);
        const other = s0.participants.find((p) => p.id === otherId);
        if (!ev || !me || !other) return false;
        const backs = other.isDemoUser ? other.likes.includes(me.id) : other.likes.includes(me.id) || demoLikesBack(other, me, ev);
        setState((s) => ({
          ...s,
          participants: s.participants.map((p) => {
            if (p.id === me.id) return { ...p, likes: [...new Set([...p.likes, otherId])], passes: p.passes.filter((x) => x !== otherId) };
            if (p.id === other.id && backs && !other.isDemoUser) return { ...p, likes: [...new Set([...p.likes, me.id])] };
            return p;
          }),
        }));
        return backs;
      },
      pass: (eventId, otherId) =>
        setState((s) => {
          const meId = s.me[eventId];
          return {
            ...s,
            participants: s.participants.map((p) => (p.id === meId ? { ...p, passes: [...new Set([...p.passes, otherId])] } : p)),
          };
        }),
      checkIn: (participantId, value = true) =>
        patchParticipant(participantId, (p) => ({ ...p, checkedIn: value, checkInAt: value ? nowHHMM() : undefined })),
      simulateArrival: (eventId) => {
        const absent = stateRef.current.participants.filter((p) => p.eventId === eventId && !p.checkedIn);
        if (!absent.length) return null;
        const target = absent[Math.floor(Math.random() * absent.length)];
        patchParticipant(target.id, (p) => ({ ...p, checkedIn: true, checkInAt: nowHHMM() }));
        return target;
      },
      saveSurvey: (sv) => setState((s) => ({ ...s, surveys: [...s.surveys.filter((x) => x.participantId !== sv.participantId), sv] })),
    }),
    [patchParticipant]
  );

  const value = useMemo<Ctx>(() => ({ ...state, ...api, ready }), [state, api, ready]);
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
