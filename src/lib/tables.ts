import { compatibility, schedulePool } from "./matching";
import type { KEvent, Participant, SeatTable, TablePlan } from "./types";

/*
  Tables de groupe
  ----------------
  Format « tables » : des tables de 4 à 8 personnes, plusieurs tours (1 à 6).
  1. Chaque thème de l'événement = une zone de tables (le BTP avec le BTP, etc.).
  2. Pour chaque tour, l'algo compose les tables de la zone :
     - nombre de tables = effectif de la zone / taille de table (arrondi au-dessus), tailles équilibrées ;
     - chaque personne va à la table où elle est la plus compatible avec ceux déjà assis,
     - bonus si un de ses matchs (like mutuel) y est déjà assis,
     - forte pénalité si elle a déjà rencontré quelqu'un de cette table à un tour précédent.
  3. L'admin peut déplacer quelqu'un à la main. Si des absents laissent une table trop vide
     (moins de 75 % de la taille), elle passe en orange et l'algo propose un rééquilibrage.
*/

const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** Seuil sous lequel une table est « incomplète » : 75 % de la taille prévue. */
export const minSeats = (size: number) => Math.ceil(size * 0.75);

function zoneOrder(event: KEvent) {
  return event.themeIds;
}

/** Calcule un plan complet (tous les tours) pour les personnes données. */
export function computePlan(event: KEvent, people: Participant[]): TablePlan {
  const score = new Map<string, number>();
  const s = (a: Participant, b: Participant) => {
    const k = pairKey(a.id, b.id);
    let v = score.get(k);
    if (v === undefined) {
      v = compatibility(a, b, event).score;
      score.set(k, v);
    }
    return v;
  };
  const met = new Set<string>();
  const plan: TablePlan = [];
  for (let r = 0; r < event.rounds; r++) {
    const round: SeatTable[] = [];
    let tableNo = 1;
    for (const zone of zoneOrder(event)) {
      const zp = people.filter((p) => p.themeId === zone).sort((a, b) => a.id.localeCompare(b.id));
      if (!zp.length) continue;
      const k = Math.max(1, Math.ceil(zp.length / event.tableSize));
      const cap = Array.from({ length: k }, (_, i) => Math.floor(zp.length / k) + (i < zp.length % k ? 1 : 0));
      const tables: Participant[][] = Array.from({ length: k }, () => []);
      // Ordre de placement qui tourne à chaque tour, pour varier les « têtes de table ».
      const shift = (r * 7) % zp.length;
      const order = [...zp.slice(shift), ...zp.slice(0, shift)];
      for (const p of order) {
        let best = -1;
        let bestVal = -Infinity;
        tables.forEach((t, i) => {
          if (t.length >= cap[i]) return;
          const comp = t.length ? t.reduce((sum, o) => sum + s(p, o), 0) / t.length : 50;
          const repeats = t.filter((o) => met.has(pairKey(p.id, o.id))).length;
          // Bonus si un match mutuel (like réciproque) est déjà assis là et qu'ils ne se sont pas encore vus.
          const matched = t.filter((o) => p.likes.includes(o.id) && o.likes.includes(p.id) && !met.has(pairKey(p.id, o.id))).length;
          // Table vide : on préfère remplir les tables dans l'ordre pour répartir les têtes.
          const val = comp + matched * 30 - repeats * 100 - (t.length ? 0 : 5 * i);
          if (val > bestVal) {
            bestVal = val;
            best = i;
          }
        });
        tables[best].push(p);
      }
      for (const t of tables) {
        for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) met.add(pairKey(t[i].id, t[j].id));
        round.push({ table: tableNo++, zone, members: t.map((p) => p.id) });
      }
    }
    plan.push(round);
  }
  return plan;
}

/** Plan affiché : le plan figé s'il existe, sinon calculé sur les personnes planifiables. */
export function planOf(event: KEvent, people: Participant[]): TablePlan {
  return event.plan ?? computePlan(event, schedulePool(event, people));
}

export type TableStatus = "full" | "ok" | "incomplete" | "empty";

/** Statut d'une table selon les présents (pendant l'événement) ou les inscrits (avant). */
export function tableStatus(event: KEvent, t: SeatTable, present: (id: string) => boolean): { status: TableStatus; seated: number } {
  const live = event.status === "live" || event.status === "closed";
  const seated = live ? t.members.filter(present).length : t.members.length;
  const status: TableStatus = seated === 0 ? "empty" : seated < minSeats(event.tableSize) ? "incomplete" : seated >= event.tableSize ? "full" : "ok";
  return { status, seated };
}

/**
  Rééquilibrage proposé pour un tour :
  - on retire les absents ;
  - on place les présents qui n'ont pas de table ;
  - dans chaque zone, tant qu'une table est sous le seuil et qu'on peut la dissoudre,
    ses membres sont répartis sur les tables les moins remplies (jusqu'à taille + 1).
  Renvoie le nouveau tour et la liste des déplacements, pour validation par l'admin.
*/
export function proposeRebalance(event: KEvent, round: SeatTable[], people: Participant[]) {
  const presentIds = new Set(people.filter((p) => p.checkedIn).map((p) => p.id));
  const byId = new Map(people.map((p) => [p.id, p]));
  const next: SeatTable[] = round.map((t) => ({ ...t, members: t.members.filter((id) => presentIds.has(id)) }));
  const moves: { id: string; from: number | null; to: number }[] = [];
  const seated = new Set(next.flatMap((t) => t.members));
  const min = minSeats(event.tableSize);
  const score = (a: string, t: SeatTable) => {
    const pa = byId.get(a)!;
    const others = t.members.map((id) => byId.get(id)!).filter(Boolean);
    return others.length ? others.reduce((sum, o) => sum + compatibility(pa, o, event).score, 0) / others.length : 0;
  };
  const place = (id: string, zone: string, from: number | null, exclude?: number) => {
    const candidates = next.filter((t) => t.zone === zone && t.table !== exclude && t.members.length > 0 && t.members.length < event.tableSize + 1);
    if (!candidates.length) return false;
    const minLen = Math.min(...candidates.map((t) => t.members.length));
    const target = candidates.filter((t) => t.members.length === minLen).sort((a, b) => score(id, b) - score(id, a))[0];
    target.members.push(id);
    moves.push({ id, from, to: target.table });
    return true;
  };
  // 1. Présents sans table (inscrits de dernière minute, arrivées tardives).
  for (const id of presentIds) {
    if (seated.has(id)) continue;
    const p = byId.get(id);
    if (p && !place(id, p.themeId, null)) {
      const empty = next.find((t) => t.zone === p.themeId && t.members.length === 0);
      if (empty) {
        empty.members.push(id);
        moves.push({ id, from: null, to: empty.table });
      }
    }
  }
  // 2. Tables sous le seuil : d'abord compléter avec les tables trop pleines, sinon dissoudre la plus petite.
  for (const zone of event.themeIds) {
    for (let guard = 0; guard < 50; guard++) {
      const zt = next.filter((t) => t.zone === zone && t.members.length > 0);
      const low = zt.filter((t) => t.members.length < min).sort((a, b) => a.members.length - b.members.length);
      if (!low.length) break;
      const donors = zt.filter((t) => t.members.length > min).sort((a, b) => b.members.length - a.members.length);
      const need = min - low[0].members.length;
      const spare = donors.reduce((sum, t) => sum + (t.members.length - min), 0);
      if (spare >= need) {
        for (let n = 0; n < need; n++) {
          const d = next.filter((t) => t.zone === zone && t.members.length > min).sort((a, b) => b.members.length - a.members.length)[0];
          const id = [...d.members].sort((a, b) => score(b, low[0]) - score(a, low[0]))[0];
          d.members = d.members.filter((x) => x !== id);
          low[0].members.push(id);
          moves.push({ id, from: d.table, to: low[0].table });
        }
        continue;
      }
      if (zt.length <= 1) break;
      const victim = low[0];
      const ids = [...victim.members];
      victim.members = [];
      let ok = true;
      for (const id of ids) ok = place(id, zone, victim.table, victim.table) && ok;
      if (!ok) break;
    }
  }
  return { round: next, moves };
}

/** Nombre de rencontres « en table » : chaque paire assise ensemble compte une fois par tour. */
export function tableEncounters(plan: TablePlan, present?: (id: string) => boolean) {
  let n = 0;
  for (const round of plan)
    for (const t of round) {
      const m = present ? t.members.filter(present).length : t.members.length;
      n += (m * (m - 1)) / 2;
    }
  return n;
}
