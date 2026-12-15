import { mutualPairs } from "./matching";
import { tableEncounters, tableStatus, type TableStatus } from "./tables";
import type { KEvent, Meeting, Participant, Survey, TablePlan } from "./types";

/** Inscriptions cumulées par jour, sur les N derniers jours avant l'événement (courbe « Avant »). */
export function registrationsCurve(people: Participant[], event: KEvent, days = 30) {
  const end = new Date(event.date + "T12:00:00Z").getTime();
  const labels: string[] = [];
  const values: number[] = [];
  for (let d = days; d >= 1; d--) {
    const day = new Date(end - d * 864e5).toISOString().slice(0, 10);
    labels.push(`${day.slice(8, 10)}/${day.slice(5, 7)}`);
    values.push(people.filter((p) => p.registeredAt <= day).length);
  }
  return { labels, values };
}

/** Arrivées par tranche de 15 minutes (courbe « Jour J »). */
export function arrivalsCurve(people: Participant[], from = "13:00", to = "13:45") {
  const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}h${String(m % 60).padStart(2, "0")}`;
  const start = toMin(from);
  const last = Math.max(toMin(to), ...people.filter((p) => p.checkInAt).map((p) => toMin(p.checkInAt!)));
  const labels: string[] = [];
  const values: number[] = [];
  for (let m = start; m <= last; m += 15) {
    labels.push(fmt(m));
    values.push(people.filter((p) => p.checkInAt && toMin(p.checkInAt) >= m && toMin(p.checkInAt) < m + 15).length);
  }
  return { labels, values };
}

/** Indice du tour affiché : le tour en cours, sinon le premier. */
export const roundIndex = (event: KEvent) => Math.max(0, Math.min(event.rounds - 1, event.currentRound - 1));

export function tablesSummary(event: KEvent, plan: TablePlan, people: Participant[], round = roundIndex(event)) {
  const present = new Set(people.filter((p) => p.checkedIn).map((p) => p.id));
  const tables = plan[round] ?? [];
  const counts: Record<TableStatus, number> = { full: 0, ok: 0, incomplete: 0, empty: 0 };
  let seated = 0;
  for (const t of tables) {
    const s = tableStatus(event, t, (id) => present.has(id));
    counts[s.status] += 1;
    seated += s.seated;
  }
  const capacity = tables.length * event.tableSize;
  const fill = capacity ? Math.round((seated / capacity) * 100) : 0;
  const seatedIds = new Set(tables.flatMap((t) => t.members));
  const unseated = people.filter((p) => (event.status === "live" ? p.checkedIn : true) && !seatedIds.has(p.id));
  return { tables: tables.length, counts, seated, capacity, fill, unseated };
}

export type MatchRow = { a: Participant; b: Participant; at: string };
export function recentMatches(people: Participant[]): MatchRow[] {
  return mutualPairs(people)
    .map(([a, b]) => ({ a, b, at: a.matchedAt?.[b.id] ?? b.matchedAt?.[a.id] ?? "" }))
    .sort((x, y) => y.at.localeCompare(x.at) || mix(x) - mix(y));
}
/** Départage stable des matchs à la même minute, pour ne pas aligner toujours la même personne. */
function mix({ a, b }: MatchRow) {
  let h = 7;
  for (const c of a.id + b.id) h = (h * 31 + c.charCodeAt(0)) % 100003;
  return h;
}

export function eventKpis(event: KEvent, people: Participant[], plan: TablePlan, schedule: Meeting[], surveys: Survey[]) {
  const present = people.filter((p) => p.checkedIn).length;
  const matches = mutualPairs(people).length;
  const presentSet = new Set(people.filter((p) => p.checkedIn).map((p) => p.id));
  const live = event.status === "live" || event.status === "closed";
  const encounters = event.format === "tables" ? tableEncounters(plan, live ? (id) => presentSet.has(id) : undefined) : schedule.length;
  const sv = surveys.filter((s) => s.eventId === event.id);
  const satisfaction = sv.length ? sv.reduce((t, s) => t + s.rating, 0) / sv.length : null;
  return { registered: people.length, present, matches, encounters, satisfaction, surveyCount: sv.length };
}
