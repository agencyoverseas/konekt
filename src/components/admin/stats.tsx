"use client";

import { Bar, Stat } from "@/components/ui";
import { NEEDS, SECTORS, labelOf } from "@/lib/catalog";
import { mutualPairs, schedulePool } from "@/lib/matching";
import { planOf, tableEncounters } from "@/lib/tables";
import { useStore, useT } from "@/lib/store";
import type { KEvent, Meeting, Participant } from "@/lib/types";

export function computeStats(event: KEvent, people: Participant[], schedule: Meeting[]) {
  const pairs = mutualPairs(people).length;
  const schedulable = mutualPairs(schedulePool(event, people)).length;
  const likes = people.reduce((t, p) => t + p.likes.length, 0);
  const present = people.filter((p) => p.checkedIn).length;
  const withMatch = new Set(mutualPairs(people).flatMap(([a, b]) => [a.id, b.id])).size;
  const count = (key: (p: Participant) => string[]) => {
    const m = new Map<string, number>();
    people.forEach((p) => key(p).forEach((k) => m.set(k, (m.get(k) ?? 0) + 1)));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  // Format tables : rencontres = paires assises ensemble (présents seulement une fois l'événement commencé).
  const live = event.status === "live" || event.status === "closed";
  const presentIds = new Set(people.filter((p) => p.checkedIn).map((p) => p.id));
  const encounters = event.format === "tables" ? tableEncounters(planOf(event, people), live ? (id) => presentIds.has(id) : undefined) : schedule.length;
  return {
    encounters,
    pairs,
    likes,
    present,
    withMatch,
    meetings: schedule.length,
    schedulable,
    meetingRate: schedulable ? Math.round((schedule.length / schedulable) * 100) : 0,
    likeToMatch: likes ? Math.round(((pairs * 2) / likes) * 100) : 0,
    sectors: count((p) => [p.sector]),
    seeking: count((p) => p.seeking),
    offering: count((p) => p.offering),
  };
}

export function Stats({ event, people, schedule }: { event: KEvent; people: Participant[]; schedule: Meeting[] }) {
  const { lang, surveys } = useStore();
  const t = useT();
  const s = computeStats(event, people, schedule);
  const sv = surveys.filter((x) => x.eventId === event.id);
  const avg = sv.length ? (sv.reduce((a, b) => a + b.rating, 0) / sv.length).toFixed(1) : "—";

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label={t("Inscrits", "Registered")} value={people.length} />
        <Stat label={t("Présents", "Present")} value={s.present} />
        <Stat label={t("Matchs", "Matches")} value={s.pairs} sub={t(`${s.withMatch} personnes avec ≥ 1 match`, `${s.withMatch} people with ≥ 1 match`)} />
        {event.format === "tables" ? (
          <Stat label={t("Rencontres en table", "Table encounters")} value={s.encounters} sub={t(`${event.rounds} tours, tables de ${event.tableSize}`, `${event.rounds} rounds, tables of ${event.tableSize}`)} />
        ) : (
          <Stat label={t("Taux de RDV", "Meeting rate")} value={`${s.meetingRate} %`} sub={t(`${s.meetings} RDV / ${s.schedulable} matchs planifiables`, `${s.meetings} meetings / ${s.schedulable} schedulable matches`)} />
        )}
        <Stat label={t("Likes → match", "Likes → match")} value={`${s.likeToMatch} %`} sub={t(`${s.likes} likes`, `${s.likes} likes`)} />
        <Stat label={t("Satisfaction", "Satisfaction")} value={avg} sub={t(`${sv.length} avis · note /5`, `${sv.length} reviews · out of 5`)} />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-3">
        <section>
          <h3 className="kicker border-b border-line pb-1">{t("Secteurs représentés", "Sectors")}</h3>
          <div className="mt-3 space-y-2">
            {s.sectors.map(([k, v]) => (
              <Bar key={k} label={labelOf(SECTORS, k, lang)} value={v} max={s.sectors[0]?.[1] ?? 1} />
            ))}
          </div>
        </section>
        <section>
          <h3 className="kicker border-b border-line pb-1">{t("Ce qu'ils cherchent", "What they look for")}</h3>
          <div className="mt-3 space-y-2">
            {s.seeking.slice(0, 10).map(([k, v]) => (
              <Bar key={k} label={labelOf(NEEDS, k, lang)} value={v} max={s.seeking[0]?.[1] ?? 1} />
            ))}
          </div>
        </section>
        <section>
          <h3 className="kicker border-b border-line pb-1">{t("Ce qu'ils proposent", "What they offer")}</h3>
          <div className="mt-3 space-y-2">
            {s.offering.slice(0, 10).map(([k, v]) => (
              <Bar key={k} label={labelOf(NEEDS, k, lang)} value={v} max={s.offering[0]?.[1] ?? 1} />
            ))}
          </div>
          <p className="mt-4 text-xs text-ink-3">
            {t("Un besoin très demandé et peu proposé = un thème pour votre prochain événement.", "A need in high demand but rarely offered = a theme for your next event.")}
          </p>
        </section>
      </div>
    </div>
  );
}
