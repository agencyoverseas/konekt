"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui";
import { mutualPairs } from "@/lib/matching";
import { useStore, useT } from "@/lib/store";
import { useStatusLabel } from "@/components/admin/status";

export default function AdminEvents() {
  const { events, clients, participants, role, lang, createEvent } = useStore();
  const t = useT();
  const router = useRouter();
  const statusLabel = useStatusLabel();
  const [clientId, setClientId] = useState("cci-sxm");
  const [theme, setTheme] = useState<"general" | "ia">("general");

  const visible = role === "superadmin" ? events : events.filter((e) => e.clientId === "cci-sxm");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="kicker">{role === "superadmin" ? t("Tous les clients", "All clients") : "CCI de Saint-Martin"}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{t("Événements", "Events")}</h1>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {role === "superadmin" && (
            <select className="h-10 border border-line px-2 text-sm" value={clientId} onChange={(e) => setClientId(e.target.value)} aria-label={t("Client", "Client")}>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <select className="h-10 border border-line px-2 text-sm" value={theme} onChange={(e) => setTheme(e.target.value as "general" | "ia")} aria-label={t("Modèle de questionnaire", "Questionnaire template")}>
            <option value="general">{t("Modèle : rencontres générales", "Template: general meetings")}</option>
            <option value="ia">{t("Modèle : IA & numérique", "Template: AI & digital")}</option>
          </select>
          <Button
            onClick={() => {
              const ev = createEvent(role === "superadmin" ? clientId : "cci-sxm", theme);
              router.push(`/admin/evenements/${ev.id}?tab=reglages`);
            }}
          >
            {t("Créer un événement", "Create event")}
          </Button>
        </div>
      </div>

      <table className="mt-6 w-full text-sm">
        <thead>
          <tr className="border-b-2 border-ink text-left">
            <th className="py-2 pr-4 font-semibold">{t("Événement", "Event")}</th>
            {role === "superadmin" && <th className="hidden py-2 pr-4 font-semibold md:table-cell">{t("Client", "Client")}</th>}
            <th className="py-2 pr-4 font-semibold">{t("Date", "Date")}</th>
            <th className="hidden py-2 pr-4 font-semibold sm:table-cell">{t("Statut", "Status")}</th>
            <th className="num py-2 pr-4 text-right font-semibold">{t("Inscrits", "Registered")}</th>
            <th className="num hidden py-2 pr-4 text-right font-semibold sm:table-cell">{t("Présents", "Present")}</th>
            <th className="num hidden py-2 text-right font-semibold sm:table-cell">{t("Matchs", "Matches")}</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((e) => {
            const ps = participants.filter((p) => p.eventId === e.id);
            return (
              <tr key={e.id} className="border-b border-line hover:bg-paper-2">
                <td className="py-3 pr-4">
                  <Link href={`/admin/evenements/${e.id}`} className="font-semibold underline-offset-2 hover:underline">
                    {e.title[lang]}
                  </Link>
                  <span className="block text-xs text-ink-3">{e.theme === "ia" ? t("Thème IA & numérique", "AI & digital theme") : t("Thème général", "General theme")}</span>
                </td>
                {role === "superadmin" && <td className="hidden py-3 pr-4 md:table-cell">{clients.find((c) => c.id === e.clientId)?.shortName}</td>}
                <td className="num py-3 pr-4">{new Date(e.date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB")}</td>
                <td className="hidden py-3 pr-4 sm:table-cell">
                  <span className={e.status === "live" ? "font-semibold text-ok" : "text-ink-2"}>{statusLabel(e.status)}</span>
                </td>
                <td className="num py-3 pr-4 text-right">{ps.length}</td>
                <td className="num hidden py-3 pr-4 text-right sm:table-cell">{ps.filter((p) => p.checkedIn).length}</td>
                <td className="num hidden py-3 text-right sm:table-cell">{mutualPairs(ps).length}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
