"use client";

import { Button, Empty } from "@/components/ui";
import { download, toCSV } from "@/lib/csv";
import { mutualPairs, schedulePool } from "@/lib/matching";
import { useT } from "@/lib/store";
import type { KEvent, Meeting, Participant } from "@/lib/types";

export function Planning({ event, people, schedule }: { event: KEvent; people: Participant[]; schedule: Meeting[] }) {
  const t = useT();
  const byId = new Map(people.map((p) => [p.id, p]));
  const name = (id: string) => {
    const p = byId.get(id);
    return p ? `${p.firstName} ${p.lastName}` : "?";
  };
  const pairs = mutualPairs(schedulePool(event, people)).length;
  const excluded = event.status === "live" ? people.filter((p) => !p.checkedIn).length : 0;
  const slots = [...new Set(schedule.map((m) => m.slot))].sort((a, b) => a - b);

  const exportCSV = () =>
    download(
      `planning-${event.slug}.csv`,
      toCSV([
        ["Heure", "Table", "Participant A", "Entreprise A", "Participant B", "Entreprise B", "Compatibilité %"],
        ...schedule.map((m) => [m.time, m.table, name(m.a), byId.get(m.a)?.company, name(m.b), byId.get(m.b)?.company, m.score]),
      ])
    );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-2">
          {t(
            `${schedule.length} RDV planifiés sur ${pairs} matchs planifiables · ${slots.length} créneaux · ${event.tables} tables`,
            `${schedule.length} meetings booked out of ${pairs} schedulable matches · ${slots.length} slots · ${event.tables} tables`
          )}
          {excluded > 0 && <span className="text-warn"> · {t(`${excluded} absents retirés`, `${excluded} no-shows removed`)}</span>}
        </p>
        <Button variant="secondary" size="sm" onClick={exportCSV} disabled={!schedule.length}>
          {t("Exporter le planning (CSV)", "Export schedule (CSV)")}
        </Button>
      </div>
      <p className="mt-1 text-xs text-ink-3">
        {t("Ordre : les matchs les plus compatibles sont placés en premier. Chaque personne a au plus un RDV par créneau.", "Order: the most compatible matches are placed first. Each person has at most one meeting per slot.")}
      </p>

      {!schedule.length ? (
        <div className="mt-6">
          <Empty>{t("Aucun match mutuel pour l'instant.", "No mutual matches yet.")}</Empty>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {slots.map((s) => {
            const ms = schedule.filter((m) => m.slot === s);
            return (
              <section key={s}>
                <h3 className="flex items-baseline gap-3 border-b-2 border-ink pb-1">
                  <span className="text-xl font-semibold">{ms[0].time}</span>
                  <span className="text-sm text-ink-3">
                    {t("Créneau", "Slot")} {s + 1} · {ms.length} {t("tables occupées", "tables in use")}
                  </span>
                </h3>
                <table className="w-full text-sm">
                  <tbody>
                    {ms.map((m) => (
                      <tr key={`${m.a}-${m.b}`} className="border-b border-line">
                        <td className="num w-20 py-1.5 font-semibold">T{m.table}</td>
                        <td className="py-1.5 pr-3">
                          {name(m.a)} <span className="text-ink-3">· {byId.get(m.a)?.company}</span>
                        </td>
                        <td className="py-1.5 pr-3">
                          {name(m.b)} <span className="text-ink-3">· {byId.get(m.b)?.company}</span>
                        </td>
                        <td className="num w-16 py-1.5 text-right">{m.score} %</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
