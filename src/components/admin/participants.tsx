"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, Button, Card, Pill, inputCls } from "@/components/ui";
import { NEEDS, SECTORS, labelOf } from "@/lib/catalog";
import { download, toCSV } from "@/lib/csv";
import { mutualPairs } from "@/lib/matching";
import { roundIndex } from "@/lib/metrics";
import { useStore, useT } from "@/lib/store";
import { themeColor } from "@/lib/themes";
import type { KEvent, Participant, TablePlan } from "@/lib/types";

export function Participants({ event, people, plan }: { event: KEvent; people: Participant[]; plan: TablePlan }) {
  const { lang, themes } = useStore();
  const t = useT();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const pairs = mutualPairs(people);
  const matchCount = (id: string) => pairs.filter(([a, b]) => a.id === id || b.id === id).length;
  const list = people
    .filter((p) => `${p.firstName} ${p.lastName} ${p.company}`.toLowerCase().includes(q.toLowerCase()))
    .filter((p) => (filter === "in" ? p.checkedIn : filter === "out" ? !p.checkedIn : true));
  const needs = (ids: string[]) => ids.map((n) => labelOf(NEEDS, n, "fr")).join(", ");
  const theme = (id: string) => themes.find((x) => x.id === id);
  const seatOf = (id: string) => plan[roundIndex(event)]?.find((x) => x.members.includes(id))?.table;

  const exportPeople = () =>
    download(
      `participants-${event.slug}.csv`,
      toCSV([
        ["Prénom", "Nom", "Entreprise", "Poste", "Secteur", "Thème", "Taille", "Email", "Cherche", "Propose", "Présent", "Heure d'arrivée", "Matchs"],
        ...people.map((p) => [p.firstName, p.lastName, p.company, p.role, labelOf(SECTORS, p.sector, "fr"), theme(p.themeId)?.name.fr, p.size, p.email, needs(p.seeking), needs(p.offering), p.checkedIn ? "oui" : "non", p.checkInAt, matchCount(p.id)]),
      ])
    );
  const exportMatches = () =>
    download(
      `matchs-${event.slug}.csv`,
      toCSV([["Participant A", "Entreprise A", "Participant B", "Entreprise B"], ...pairs.map(([a, b]) => [`${a.firstName} ${a.lastName}`, a.company, `${b.firstName} ${b.lastName}`, b.company])])
    );

  return (
    <Card className="p-0">
      <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
        <input className={`${inputCls} max-w-xs`} placeholder={t("Rechercher un nom, une entreprise", "Search name or company")} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={`${inputCls} w-auto`} value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label={t("Filtre", "Filter")}>
          <option value="all">{t("Tous", "All")}</option>
          <option value="in">{t("Présents", "Present")}</option>
          <option value="out">{t("Absents", "Absent")}</option>
        </select>
        <span className="num text-sm text-ink-3">
          {list.length}/{people.length}
        </span>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" size="sm" onClick={exportPeople}>
            {t("Participants (CSV)", "Attendees (CSV)")}
          </Button>
          <Button variant="secondary" size="sm" onClick={exportMatches}>
            {t("Matchs (CSV)", "Matches (CSV)")}
          </Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[46rem] text-sm">
          <thead>
            <tr className="bg-paper text-left text-xs text-ink-3">
              <th className="px-4 py-2.5 font-bold">{t("Participant", "Attendee")}</th>
              <th className="px-3 py-2.5 font-bold">{t("Thème", "Theme")}</th>
              <th className="px-3 py-2.5 font-bold">{t("Cherche", "Looking for")}</th>
              <th className="px-3 py-2.5 font-bold">{t("Statut", "Status")}</th>
              {event.format === "tables" && <th className="px-3 py-2.5 font-bold">{t("Table", "Table")}</th>}
              <th className="px-4 py-2.5 text-right font-bold">{t("Matchs", "Matches")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((p) => {
              const seat = seatOf(p.id);
              return (
                <tr key={p.id} className="hover:bg-paper">
                  <td className="px-4 py-2.5">
                    <Link href={`/admin/participants/${p.id}`} className="flex items-center gap-3">
                      <Avatar first={p.firstName} last={p.lastName} size={34} />
                      <span className="min-w-0">
                        <span className="block truncate font-bold hover:underline">
                          {p.firstName} {p.lastName}
                        </span>
                        <span className="block truncate text-xs text-ink-3">
                          {p.role} · {p.company}
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2">
                      <span className="h-2 w-2 rounded-full" style={{ background: themeColor(theme(p.themeId)) }} />
                      {theme(p.themeId)?.name[lang]}
                    </span>
                  </td>
                  <td className="max-w-56 truncate px-3 py-2.5 text-ink-2">{p.seeking.map((n) => labelOf(NEEDS, n, lang)).join(", ")}</td>
                  <td className="px-3 py-2.5">{p.checkedIn ? <Pill tone="ok">{t(`Arrivé ${p.checkInAt}`, `In ${p.checkInAt}`)}</Pill> : <Pill tone="neutral">{t("Attendu", "Expected")}</Pill>}</td>
                  {event.format === "tables" && <td className="num px-3 py-2.5 font-bold">{seat ? `T${seat}` : "—"}</td>}
                  <td className="num px-4 py-2.5 text-right font-bold">{matchCount(p.id)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
