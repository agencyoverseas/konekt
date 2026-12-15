import { NEEDS, SECTORS, labelOf } from "./catalog";
import type { KEvent, Lang, Meeting, Participant } from "./types";

/*
  Algorithme de compatibilité Konekt (V1, sans IA)
  -------------------------------------------------
  score = 60 % complémentarité + 40 % points communs

  1. Complémentarité (besoin / offre), dans les deux sens :
     - part de ce que A cherche que B propose
     - part de ce que B cherche que A propose
     -> moyenne des deux. Un « match » où les deux s'apportent quelque chose monte plus haut.
  2. Points communs : pour chaque question du thème, recouvrement des réponses
     (indice de Jaccard : réponses communes / réponses distinctes), puis moyenne.
     + petit bonus si même secteur.

  Les raisons affichées sont les éléments concrets qui ont fait monter le score.
*/

export type MatchResult = { id: string; score: number; reasons: string[] };

const inter = (a: string[], b: string[]) => a.filter((x) => b.includes(x));

function jaccard(a: string[] = [], b: string[] = []) {
  if (!a.length && !b.length) return 0;
  const union = new Set([...a, ...b]).size;
  return inter(a, b).length / union;
}

export function compatibility(me: Participant, other: Participant, event: KEvent, lang: Lang = "fr"): MatchResult {
  const theyOffer = inter(me.seeking, other.offering);
  const iOffer = inter(other.seeking, me.offering);
  const compA = me.seeking.length ? theyOffer.length / me.seeking.length : 0;
  const compB = other.seeking.length ? iOffer.length / other.seeking.length : 0;
  const complement = (compA + compB) / 2;

  // Seulement les questions auxquelles les deux ont répondu (événement multi-thèmes : chacun a son questionnaire).
  const qScores = event.questions.filter((q) => me.answers[q.id]?.length && other.answers[q.id]?.length).map((q) => ({ q, s: jaccard(me.answers[q.id], other.answers[q.id]) }));
  const common = qScores.length ? qScores.reduce((t, x) => t + x.s, 0) / qScores.length : 0;
  const sameSector = me.sector === other.sector;
  const commonPart = Math.min(1, common + (sameSector ? 0.1 : 0));

  // Montée non linéaire : un seul vrai croisement besoin/offre suffit à rendre la rencontre utile.
  const raw = 0.6 * Math.sqrt(complement) + 0.4 * commonPart;
  const score = Math.max(5, Math.min(99, Math.round(raw * 100)));

  const reasons: string[] = [];
  const name = other.firstName;
  if (theyOffer.length)
    reasons.push(
      lang === "fr"
        ? `${name} propose : ${theyOffer.map((n) => labelOf(NEEDS, n, lang).toLowerCase()).join(", ")}, ce que tu cherches`
        : `${name} offers ${theyOffer.map((n) => labelOf(NEEDS, n, lang).toLowerCase()).join(", ")}, which you are looking for`
    );
  if (iOffer.length)
    reasons.push(
      lang === "fr"
        ? `Tu proposes : ${iOffer.map((n) => labelOf(NEEDS, n, lang).toLowerCase()).join(", ")}, ce que ${name} cherche`
        : `You offer ${iOffer.map((n) => labelOf(NEEDS, n, lang).toLowerCase()).join(", ")}, which ${name} needs`
    );
  const best = qScores.filter((x) => x.s >= 0.5).sort((a, b) => b.s - a.s)[0];
  if (best) {
    const shared = inter(me.answers[best.q.id] ?? [], other.answers[best.q.id] ?? [])
      .map((id) => best.q.options.find((op) => op.id === id)?.label[lang])
      .filter(Boolean);
    if (shared.length)
      reasons.push(lang === "fr" ? `Même réponse à « ${best.q.label.fr} » : ${shared.join(", ")}` : `Same answer to "${best.q.label.en}": ${shared.join(", ")}`);
  }
  if (sameSector && reasons.length < 3)
    reasons.push(lang === "fr" ? `Même secteur : ${labelOf(SECTORS, me.sector, lang)}` : `Same sector: ${labelOf(SECTORS, me.sector, lang)}`);

  return { id: other.id, score, reasons: reasons.slice(0, 3) };
}

/** Sélection proposée : les plus compatibles, hors soi-même et hors profils déjà vus. */
export function suggestions(me: Participant, all: Participant[], event: KEvent, lang: Lang, limit = 15): MatchResult[] {
  return all
    .filter((p) => p.id !== me.id && p.eventId === event.id && p.profileDone)
    .map((p) => compatibility(me, p, event, lang))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Paires de like mutuel. */
export function mutualPairs(people: Participant[]): [Participant, Participant][] {
  const byId = new Map(people.map((p) => [p.id, p]));
  const pairs: [Participant, Participant][] = [];
  for (const a of people)
    for (const bid of a.likes) {
      const b = byId.get(bid);
      if (b && a.id < b.id && b.likes.includes(a.id)) pairs.push([a, b]);
    }
  return pairs;
}

export function addMinutes(hhmm: string, minutes: number) {
  const [h, m] = hhmm.split(":").map(Number);
  const t = h * 60 + m + minutes;
  return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/*
  Planning automatique des RDV
  ----------------------------
  - On prend les matchs mutuels, du plus compatible au moins compatible.
  - Si l'événement a commencé (statut « live »), les absents (non pointés) sont retirés.
  - Chaque RDV va dans le premier créneau où les deux personnes sont libres et où il reste une table.
  - Plafond : nombre de RDV par personne réglé par l'admin.
*/
/** Personnes planifiables : tout le monde avant l'événement, seulement les présents une fois qu'il a commencé. */
export function schedulePool(event: KEvent, people: Participant[]) {
  return event.status === "live" || event.status === "closed" ? people.filter((p) => p.checkedIn) : people;
}

export function buildSchedule(event: KEvent, people: Participant[]): Meeting[] {
  const pool = schedulePool(event, people);
  const pairs = mutualPairs(pool)
    .map(([a, b]) => ({ a, b, score: compatibility(a, b, event).score }))
    .sort((x, y) => y.score - x.score);

  const slots = event.meetingsPerPerson;
  const busy = new Map<string, Set<number>>();
  const count = new Map<string, number>();
  const tablesUsed: number[] = Array(slots).fill(0);
  const meetings: Meeting[] = [];

  for (const { a, b, score } of pairs) {
    if ((count.get(a.id) ?? 0) >= slots || (count.get(b.id) ?? 0) >= slots) continue;
    for (let s = 0; s < slots; s++) {
      const ba = busy.get(a.id) ?? new Set();
      const bb = busy.get(b.id) ?? new Set();
      if (ba.has(s) || bb.has(s) || tablesUsed[s] >= event.tables) continue;
      tablesUsed[s] += 1;
      ba.add(s);
      bb.add(s);
      busy.set(a.id, ba);
      busy.set(b.id, bb);
      count.set(a.id, (count.get(a.id) ?? 0) + 1);
      count.set(b.id, (count.get(b.id) ?? 0) + 1);
      meetings.push({
        a: a.id,
        b: b.id,
        slot: s,
        table: tablesUsed[s],
        time: addMinutes(event.startTime, s * (event.meetingMinutes + event.breakMinutes)),
        score,
      });
      break;
    }
  }
  return meetings.sort((x, y) => x.slot - y.slot || x.table - y.table);
}

/** Les profils de démo « répondent » : un participant fictif like en retour si la compatibilité est bonne. */
export function demoLikesBack(other: Participant, me: Participant, event: KEvent) {
  const s = compatibility(other, me, event).score;
  const h = [...(me.id + other.id)].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7);
  return s >= 60 || (s >= 40 && h % 2 === 0);
}
