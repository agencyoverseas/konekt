import { SECTORS, labelOf } from "./catalog";
import { addMinutes } from "./matching";
import type { Announcement, Exchange, KEvent, Lang, Participant } from "./types";

/*
  Espace perso multi-événements
  -----------------------------
  Un compte Konekt = une personne (son email) inscrite à plusieurs événements.
  Dans la démo, chaque inscription est un enregistrement Participant (un par événement),
  reliés par la table « me » (eventId -> participantId). Ce fichier regroupe ces inscriptions :
  événement à mettre en avant, carnet de contacts global, activité récente, réseau par secteur.
*/

type Slice = {
  me: Record<string, string>;
  participants: Participant[];
  events: KEvent[];
  exchanges: Exchange[];
  announcements: Announcement[];
};

/** Les inscriptions du compte, de l'événement le plus récent au plus ancien. */
export function accountRecords(s: Pick<Slice, "me" | "participants" | "events">): Participant[] {
  const byId = new Map(s.participants.map((p) => [p.id, p]));
  const date = (p: Participant) => s.events.find((e) => e.id === p.eventId)?.date ?? "";
  return Object.values(s.me)
    .map((id) => byId.get(id))
    .filter((p): p is Participant => !!p)
    .sort((a, b) => date(b).localeCompare(date(a)));
}

/** Fiche de référence du compte : la plus complète, la plus récente. */
export function accountProfile(s: Pick<Slice, "me" | "participants" | "events">) {
  const recs = accountRecords(s);
  return recs.find((p) => p.profileDone) ?? recs[0];
}

export const isPast = (e: KEvent, today: string) => e.status === "closed" || (e.date < today && e.status !== "live");

/** Événement mis en avant sur l'accueil : celui en cours, sinon le prochain, sinon le dernier. */
export function focusEvent(s: Pick<Slice, "me" | "events">, today: string): KEvent | undefined {
  const mine = s.events.filter((e) => s.me[e.id]);
  return (
    mine.find((e) => e.status === "live") ??
    mine.filter((e) => !isPast(e, today)).sort((a, b) => a.date.localeCompare(b.date))[0] ??
    mine.sort((a, b) => b.date.localeCompare(a.date))[0]
  );
}

export type Contact = {
  key: string; // email : une même personne rencontrée à plusieurs événements = un seul contact
  person: Participant;
  event: KEvent;
  via: "match" | "scan";
  at: string;
  events: KEvent[];
};

/** Carnet de contacts global : matchs mutuels + badges scannés, sur tous les événements du compte. */
export function contactsOf(s: Slice): Contact[] {
  const out = new Map<string, Contact>();
  const evById = new Map(s.events.map((e) => [e.id, e]));
  const pById = new Map(s.participants.map((p) => [p.id, p]));
  const add = (person: Participant, event: KEvent, via: Contact["via"], at: string) => {
    const key = (person.email || person.id).toLowerCase();
    const cur = out.get(key);
    if (!cur) out.set(key, { key, person, event, via, at, events: [event] });
    else if (!cur.events.includes(event)) cur.events.push(event);
  };
  for (const me of accountRecords(s)) {
    const ev = evById.get(me.eventId);
    if (!ev) continue;
    for (const o of s.participants) {
      if (o.eventId !== ev.id || o.id === me.id) continue;
      if (me.likes.includes(o.id) && o.likes.includes(me.id)) add(o, ev, "match", me.matchedAt?.[o.id] ?? o.matchedAt?.[me.id] ?? "");
    }
    for (const x of s.exchanges) {
      const otherId = x.a === me.id ? x.b : x.b === me.id ? x.a : null;
      const o = otherId ? pById.get(otherId) : undefined;
      if (o) add(o, evById.get(x.eventId) ?? ev, "scan", x.at);
    }
  }
  return [...out.values()].sort((a, b) => (b.event.date + b.at).localeCompare(a.event.date + a.at));
}

/** Réseau par secteur, pour l'anneau de l'accueil. */
export function networkBySector(contacts: Contact[], lang: Lang, max = 4) {
  const counts = new Map<string, number>();
  for (const c of contacts) counts.set(c.person.sector, (counts.get(c.person.sector) ?? 0) + 1);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const head = sorted.slice(0, max).map(([id, n]) => ({ id, label: labelOf(SECTORS, id, lang), n }));
  const rest = sorted.slice(max).reduce((t, [, n]) => t + n, 0);
  return rest ? [...head, { id: "autres", label: lang === "fr" ? "Autres" : "Others", n: rest }] : head;
}

export type Activity =
  | { kind: "match"; key: string; date: string; at: string; person: Participant; event: KEvent }
  | { kind: "scan"; key: string; date: string; at: string; person: Participant; event: KEvent }
  | { kind: "likes"; key: string; date: string; at: string; count: number; event: KEvent }
  | { kind: "announce"; key: string; date: string; at: string; text: string; event: KEvent; auto: boolean };

/** Activité récente : nouveaux matchs, badges scannés, likes reçus (anonymes), annonces de l'organisateur. */
export function activityOf(s: Slice, contacts: Contact[], lang: Lang): Activity[] {
  const items: Activity[] = [];
  for (const c of contacts)
    items.push({ kind: c.via === "scan" ? "scan" : "match", key: `${c.via}-${c.key}`, date: c.event.date, at: c.at, person: c.person, event: c.event });
  for (const me of accountRecords(s)) {
    const ev = s.events.find((e) => e.id === me.eventId);
    if (!ev || ev.status === "closed") continue;
    // Quelqu'un t'a liké et tu n'as pas encore répondu : on le dit, sans le nom.
    const waiting = s.participants.filter((o) => o.eventId === ev.id && o.likes.includes(me.id) && !me.likes.includes(o.id) && !me.passes.includes(o.id)).length;
    if (waiting) items.push({ kind: "likes", key: `likes-${ev.id}`, date: ev.date, at: "99:99", count: waiting, event: ev });
    // Annonce automatique tirée du planning : le tour en cours.
    if (ev.status === "live" && ev.format === "tables" && ev.currentRound > 0) {
      const at = addMinutes(ev.startTime, (ev.currentRound - 1) * ev.roundMinutes);
      items.push({
        kind: "announce",
        key: `auto-${ev.id}-${ev.currentRound}`,
        date: ev.date,
        at,
        auto: true,
        event: ev,
        text: lang === "fr" ? `Le tour ${ev.currentRound} sur ${ev.rounds} a commencé. Rejoins ta table.` : `Round ${ev.currentRound} of ${ev.rounds} has started. Join your table.`,
      });
    }
    for (const a of s.announcements.filter((x) => x.eventId === ev.id))
      items.push({ kind: "announce", key: a.id, date: ev.date, at: a.at, auto: false, event: ev, text: a.text });
  }
  return items.sort((a, b) => (b.date + b.at).localeCompare(a.date + a.at));
}

/** Jours restants avant l'événement (date du jour de la démo). */
export function daysUntil(date: string, today: string) {
  return Math.round((new Date(date + "T12:00:00Z").getTime() - new Date(today + "T12:00:00Z").getTime()) / 864e5);
}

/** Fichier vCard (3.0) d'un contact : seulement ce qu'il a choisi de partager. */
export function vcardOf(p: Participant) {
  const esc = (v: string) => v.replace(/([,;\\])/g, "\\$1");
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `N:${esc(p.lastName)};${esc(p.firstName)};;;`, `FN:${esc(`${p.firstName} ${p.lastName}`)}`, `ORG:${esc(p.company)}`, `TITLE:${esc(p.role)}`];
  if (p.share.email && p.email) lines.push(`EMAIL;TYPE=WORK:${p.email}`);
  if (p.share.phone && p.phone) lines.push(`TEL;TYPE=CELL:${p.phone.replace(/\s/g, "")}`);
  if (p.share.linkedin && p.linkedin) lines.push(`URL:https://${p.linkedin.replace(/^https?:\/\//, "")}`);
  lines.push("NOTE:Rencontré via Konekt", "END:VCARD");
  return lines.join("\r\n");
}
