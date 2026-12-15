"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStatusLabel } from "@/components/admin/status";
import { Button, Card, Chip, Pill, inputCls } from "@/components/ui";
import { mutualPairs } from "@/lib/matching";
import { useT } from "@/lib/store";
import { themeColor } from "@/lib/themes";
import { CCI_ID, useAdmin } from "@/lib/use-admin";
import type { EventFormat } from "@/lib/types";

export default function EventsPage() {
  const { visibleEvents, clients, participants, role, lang, createEvent, setCurrentEvent, visibleThemes, themes } = useAdmin();
  const t = useT();
  const router = useRouter();
  const statusLabel = useStatusLabel();
  const [clientId, setClientId] = useState(CCI_ID);
  const [format, setFormat] = useState<EventFormat>("tables");
  const [picked, setPicked] = useState<string[]>(["th-general"]);
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t("Événements", "Events")}</h1>
          <p className="mt-1 text-sm text-ink-2">{role === "superadmin" ? t("Tous les clients", "All clients") : "CCI de Saint-Martin"}</p>
        </div>
        <Button variant="forest" onClick={() => setOpen((o) => !o)}>
          {open ? t("Annuler", "Cancel") : t("Créer un événement", "Create event")}
        </Button>
      </div>

      {open && (
        <Card title={t("Nouvel événement", "New event")} className="pop">
          <div className="grid gap-4 md:grid-cols-3">
            {role === "superadmin" && (
              <label className="block">
                <span className="mb-1 block text-sm font-semibold">{t("Client", "Client")}</span>
                <select className={inputCls} value={clientId} onChange={(e) => setClientId(e.target.value)}>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">{t("Format", "Format")}</span>
              <select className={inputCls} value={format} onChange={(e) => setFormat(e.target.value as EventFormat)}>
                <option value="tables">{t("Tables de groupe", "Group tables")}</option>
                <option value="one-to-one">{t("Face-à-face", "One-to-one")}</option>
              </select>
            </label>
          </div>
          <p className="mt-4 mb-2 text-sm font-semibold">{t("Thèmes de la bibliothèque", "Themes from the library")}</p>
          <div className="flex flex-wrap gap-2">
            {visibleThemes.map((th) => (
                <Chip key={th.id} active={picked.includes(th.id)} onClick={() => setPicked((p) => (p.includes(th.id) ? (p.length > 1 ? p.filter((x) => x !== th.id) : p) : [...p, th.id]))}>
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: themeColor(th) }} />
                  {th.name[lang]}
                </Chip>
              ))}
          </div>
          <Button
            className="mt-4"
            onClick={() => {
              createEvent(role === "superadmin" ? clientId : CCI_ID, picked, format);
              router.push("/admin/reglages");
            }}
          >
            {t("Créer et régler", "Create and configure")}
          </Button>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleEvents.map((e) => {
          const ps = participants.filter((p) => p.eventId === e.id);
          const present = ps.filter((p) => p.checkedIn).length;
          return (
            <article key={e.id} className="flex flex-col rounded-2xl border border-line bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <Pill tone={e.status === "live" ? "ok" : e.status === "open" ? "gold" : "neutral"}>{statusLabel(e.status)}</Pill>
                {role === "superadmin" && <span className="text-xs font-semibold text-ink-3">{clients.find((c) => c.id === e.clientId)?.shortName}</span>}
              </div>
              <h2 className="mt-3 text-lg leading-snug font-extrabold tracking-tight">{e.title[lang]}</h2>
              <p className="mt-1 text-sm text-ink-2">
                {new Date(e.date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" })} · {e.venue || "—"}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Pill tone="forest">{e.format === "tables" ? t(`Tables de ${e.tableSize} · ${e.rounds} tours`, `Tables of ${e.tableSize} · ${e.rounds} rounds`) : t("Face-à-face", "One-to-one")}</Pill>
                {e.themeIds.map((id) => {
                  const th = themes.find((x) => x.id === id);
                  return (
                    <span key={id} className="inline-flex h-6 items-center gap-1.5 rounded-full bg-paper px-2.5 text-xs font-semibold text-ink-2">
                      <span className="h-2 w-2 rounded-full" style={{ background: themeColor(th) }} />
                      {th?.name[lang]}
                    </span>
                  );
                })}
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                <div>
                  <dt className="text-xs text-ink-3">{t("Inscrits", "Registered")}</dt>
                  <dd className="num text-lg font-extrabold">{ps.length}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-3">{t("Présents", "Present")}</dt>
                  <dd className="num text-lg font-extrabold">{present}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-3">{t("Matchs", "Matches")}</dt>
                  <dd className="num text-lg font-extrabold">{mutualPairs(ps).length}</dd>
                </div>
              </dl>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => {
                    setCurrentEvent(e.id);
                    router.push("/admin");
                  }}
                  className="h-9 flex-1 rounded-xl bg-forest text-sm font-bold text-white hover:bg-forest-2"
                >
                  {t("Ouvrir le dashboard", "Open dashboard")}
                </button>
                <Link href={`/e/${e.slug}`} target="_blank" className="inline-flex h-9 items-center rounded-xl border border-line px-3 text-sm font-bold hover:border-ink-3">
                  {t("Page publique", "Public page")}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
