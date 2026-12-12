"use client";

import { useState } from "react";
import { Button, inputCls } from "@/components/ui";
import { NEEDS, SECTORS, labelOf } from "@/lib/catalog";
import { download, toCSV } from "@/lib/csv";
import { mutualPairs } from "@/lib/matching";
import { useStore, useT } from "@/lib/store";
import type { KEvent, Participant } from "@/lib/types";

export function Participants({ event, people }: { event: KEvent; people: Participant[] }) {
  const { lang } = useStore();
  const t = useT();
  const [q, setQ] = useState("");
  const pairs = mutualPairs(people);
  const matchCount = (id: string) => pairs.filter(([a, b]) => a.id === id || b.id === id).length;
  const list = people.filter((p) => `${p.firstName} ${p.lastName} ${p.company}`.toLowerCase().includes(q.toLowerCase()));
  const needs = (ids: string[]) => ids.map((n) => labelOf(NEEDS, n, "fr")).join(", ");

  const exportPeople = () =>
    download(
      `participants-${event.slug}.csv`,
      toCSV([
        ["Prénom", "Nom", "Entreprise", "Poste", "Secteur", "Taille", "Email", "Cherche", "Propose", "Présent", "Heure d'arrivée", "Matchs"],
        ...people.map((p) => [p.firstName, p.lastName, p.company, p.role, labelOf(SECTORS, p.sector, "fr"), p.size, p.email, needs(p.seeking), needs(p.offering), p.checkedIn ? "oui" : "non", p.checkInAt, matchCount(p.id)]),
      ])
    );
  const exportMatches = () =>
    download(
      `matchs-${event.slug}.csv`,
      toCSV([["Participant A", "Entreprise A", "Participant B", "Entreprise B"], ...pairs.map(([a, b]) => [`${a.firstName} ${a.lastName}`, a.company, `${b.firstName} ${b.lastName}`, b.company])])
    );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input className={`${inputCls} max-w-xs`} placeholder={t("Rechercher", "Search")} value={q} onChange={(e) => setQ(e.target.value)} />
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
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[44rem] text-sm">
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th className="py-2 pr-3 font-semibold">{t("Nom", "Name")}</th>
              <th className="py-2 pr-3 font-semibold">{t("Entreprise", "Company")}</th>
              <th className="py-2 pr-3 font-semibold">{t("Secteur", "Sector")}</th>
              <th className="py-2 pr-3 font-semibold">{t("Cherche", "Looking for")}</th>
              <th className="py-2 pr-3 font-semibold">{t("Présent", "Present")}</th>
              <th className="num py-2 text-right font-semibold">{t("Matchs", "Matches")}</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-b border-line align-top">
                <td className="py-2 pr-3 font-medium">
                  {p.firstName} {p.lastName}
                  <span className="block text-xs font-normal text-ink-3">{p.role}</span>
                </td>
                <td className="py-2 pr-3">{p.company}</td>
                <td className="py-2 pr-3 text-ink-2">{labelOf(SECTORS, p.sector, lang)}</td>
                <td className="py-2 pr-3 text-ink-2">{p.seeking.map((n) => labelOf(NEEDS, n, lang)).join(", ")}</td>
                <td className="num py-2 pr-3">{p.checkedIn ? <span className="text-ok">{p.checkInAt}</span> : <span className="text-ink-3">—</span>}</td>
                <td className="num py-2 text-right">{matchCount(p.id)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
