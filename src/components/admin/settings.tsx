"use client";

import { useState } from "react";
import { Button, Field, inputCls } from "@/components/ui";
import { addMinutes } from "@/lib/matching";
import { useStore, useT } from "@/lib/store";
import type { EventStatus, KEvent } from "@/lib/types";
import { useStatusLabel } from "./status";

export function Settings({ event }: { event: KEvent }) {
  const { upsertEvent, events } = useStore();
  const t = useT();
  const statusLabel = useStatusLabel();
  const [e, setE] = useState(event);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = <K extends keyof KEvent>(k: K, v: KEvent[K]) => {
    setMsg(null);
    setE({ ...e, [k]: v });
  };
  const num = (k: "meetingsPerPerson" | "meetingMinutes" | "breakMinutes" | "tables", min: number, max: number) => (
    <input type="number" min={min} max={max} className={inputCls} value={e[k]} onChange={(x) => set(k, Math.max(min, Math.min(max, Number(x.target.value) || min)))} />
  );
  const end = addMinutes(e.startTime, e.meetingsPerPerson * (e.meetingMinutes + e.breakMinutes) - e.breakMinutes);
  const slugTaken = events.some((x) => x.slug === e.slug && x.id !== e.id);

  return (
    <form
      className="grid gap-10 lg:grid-cols-2"
      onSubmit={(x) => {
        x.preventDefault();
        if (slugTaken || !/^[a-z0-9-]+$/.test(e.slug)) return setMsg({ ok: false, text: t("Adresse invalide ou déjà prise (minuscules, chiffres, tirets).", "Invalid or taken address (lowercase, digits, dashes).") });
        upsertEvent(e);
        setMsg({ ok: true, text: t("Enregistré", "Saved") });
      }}
    >
      <section className="space-y-4">
        <h2 className="kicker">{t("Événement", "Event")}</h2>
        <Field label={t("Titre (FR)", "Title (FR)")}>
          <input className={inputCls} value={e.title.fr} onChange={(x) => set("title", { ...e.title, fr: x.target.value })} />
        </Field>
        <Field label={t("Titre (EN)", "Title (EN)")}>
          <input className={inputCls} value={e.title.en} onChange={(x) => set("title", { ...e.title, en: x.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t("Date", "Date")}>
            <input type="date" className={inputCls} value={e.date} onChange={(x) => set("date", x.target.value)} />
          </Field>
          <Field label={t("Statut", "Status")}>
            <select className={inputCls} value={e.status} onChange={(x) => set("status", x.target.value as EventStatus)}>
              {(["draft", "open", "live", "closed"] as const).map((s) => (
                <option key={s} value={s}>
                  {statusLabel(s)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label={t("Lieu", "Venue")}>
          <input className={inputCls} value={e.venue} onChange={(x) => set("venue", x.target.value)} />
        </Field>
        <Field label={t("Adresse de la page", "Page address")} hint={`/e/${e.slug}`}>
          <input className={inputCls} value={e.slug} onChange={(x) => set("slug", x.target.value.toLowerCase())} />
        </Field>
      </section>

      <section className="space-y-4">
        <h2 className="kicker">{t("Rendez-vous", "Meetings")}</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t("Début des RDV", "Meetings start")}>
            <input type="time" className={inputCls} value={e.startTime} onChange={(x) => set("startTime", x.target.value)} />
          </Field>
          <Field label={t("RDV max par personne", "Max meetings per person")}>{num("meetingsPerPerson", 1, 15)}</Field>
          <Field label={t("Durée d'un RDV (min)", "Meeting length (min)")}>{num("meetingMinutes", 5, 60)}</Field>
          <Field label={t("Battement entre RDV (min)", "Gap between meetings (min)")}>{num("breakMinutes", 0, 30)}</Field>
          <Field label={t("Nombre de tables", "Number of tables")}>{num("tables", 1, 200)}</Field>
        </div>
        <div className="border-l-2 border-brand bg-paper-2 p-4 text-sm">
          <p>
            {t("Créneaux", "Slots")} : <strong>{e.meetingsPerPerson}</strong> · {t("fin prévue", "planned end")} <strong>{end}</strong> · {t("capacité", "capacity")}{" "}
            <strong>{e.meetingsPerPerson * e.tables}</strong> {t("RDV", "meetings")}
          </p>
          <p className="mt-1 text-ink-3">{t("Le planning se recalcule tout seul à chaque changement.", "The schedule recomputes automatically on each change.")}</p>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <Button type="submit">{t("Enregistrer", "Save")}</Button>
          {msg && <span className={msg.ok ? "text-sm text-ok" : "text-sm text-bad"}>{msg.text}</span>}
        </div>
      </section>
    </form>
  );
}
