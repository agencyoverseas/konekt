"use client";

import { useState } from "react";
import { Button, Card, Chip, Field, inputCls } from "@/components/ui";
import { addMinutes } from "@/lib/matching";
import { useStore, useT } from "@/lib/store";
import { questionsOf, themeColor, themeForSector } from "@/lib/themes";
import type { EventFormat, EventStatus, KEvent, Theme } from "@/lib/types";
import { useStatusLabel } from "./status";

export function Settings({ event, themes }: { event: KEvent; themes: Theme[] }) {
  const { upsertEvent, events, lang, participants, upsertParticipant } = useStore();
  const t = useT();
  const statusLabel = useStatusLabel();
  const [e, setE] = useState(event);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = <K extends keyof KEvent>(k: K, v: KEvent[K]) => {
    setMsg(null);
    setE({ ...e, [k]: v });
  };
  const num = (k: "meetingsPerPerson" | "meetingMinutes" | "breakMinutes" | "tables" | "tableSize" | "rounds" | "roundMinutes", min: number, max: number) => (
    <input type="number" min={min} max={max} className={inputCls} value={e[k]} onChange={(x) => set(k, Math.max(min, Math.min(max, Number(x.target.value) || min)))} />
  );
  const end = e.format === "tables" ? addMinutes(e.startTime, e.rounds * e.roundMinutes) : addMinutes(e.startTime, e.meetingsPerPerson * (e.meetingMinutes + e.breakMinutes) - e.breakMinutes);
  const registered = participants.filter((p) => p.eventId === e.id).length;
  const toggleTheme = (id: string) => {
    const ids = e.themeIds.includes(id) ? e.themeIds.filter((x) => x !== id) : [...e.themeIds, id];
    if (!ids.length) return;
    setMsg(null);
    setE({ ...e, themeIds: ids, questions: questionsOf(ids, themes), plan: undefined });
  };
  const slugTaken = events.some((x) => x.slug === e.slug && x.id !== e.id);

  return (
    <form
      className="grid gap-4 lg:grid-cols-2"
      onSubmit={(x) => {
        x.preventDefault();
        if (slugTaken || !/^[a-z0-9-]+$/.test(e.slug)) return setMsg({ ok: false, text: t("Adresse invalide ou déjà prise (minuscules, chiffres, tirets).", "Invalid or taken address (lowercase, digits, dashes).") });
        // Changement de format ou de taille : le plan figé n'est plus valable, l'algo le recalcule.
        const reshaped = e.format !== event.format || e.tableSize !== event.tableSize || e.rounds !== event.rounds;
        upsertEvent(reshaped ? { ...e, plan: undefined, currentRound: Math.min(e.currentRound, e.rounds) } : e);
        // Thème retiré : ses participants passent dans le thème le plus proche de leur secteur.
        for (const p of participants.filter((x) => x.eventId === e.id && !e.themeIds.includes(x.themeId)))
          upsertParticipant({ ...p, themeId: themeForSector(p.sector, e.themeIds, themes), questionnaireDone: false });
        setMsg({ ok: true, text: t("Enregistré", "Saved") });
      }}
    >
      <Card title={t("Événement", "Event")} className="space-y-4">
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
        <div>
          <span className="mb-1 block text-sm font-semibold">{t("Thèmes (un thème = une zone de tables)", "Themes (one theme = one table zone)")}</span>
          <div className="flex flex-wrap gap-2">
            {themes.map((th) => (
              <Chip key={th.id} active={e.themeIds.includes(th.id)} onClick={() => toggleTheme(th.id)}>
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: themeColor(th) }} />
                {th.name[lang]}
              </Chip>
            ))}
          </div>
          {registered > 0 && <p className="mt-1 text-xs text-warn">{t("Des participants sont déjà inscrits : changer les thèmes recalcule le plan de tables.", "Attendees already registered: changing themes recomputes the table plan.")}</p>}
        </div>
      </Card>

      <Card title={t("Format des rencontres", "Meeting format")} className="space-y-4">
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("Format", "Format")}>
          {(
            [
              ["tables", t("Tables de groupe", "Group tables"), t("4 à 8 personnes, plusieurs tours", "4 to 8 people, several rounds")],
              ["one-to-one", t("Face-à-face", "One-to-one"), t("RDV à deux après like mutuel", "Two-person meetings after a mutual like")],
            ] as [EventFormat, string, string][]
          ).map(([f, l, d]) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={e.format === f}
              onClick={() => set("format", f)}
              className={e.format === f ? "rounded-xl border-2 border-forest bg-mint/50 p-3 text-left" : "rounded-xl border border-line bg-card p-3 text-left hover:border-ink-3"}
            >
              <span className="block text-sm font-bold">{l}</span>
              <span className="block text-xs text-ink-3">{d}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t("Début", "Start")}>
            <input type="time" className={inputCls} value={e.startTime} onChange={(x) => set("startTime", x.target.value)} />
          </Field>
          {e.format === "tables" ? (
            <>
              <Field label={t("Personnes par table", "People per table")}>{num("tableSize", 4, 8)}</Field>
              <Field label={t("Nombre de tours", "Number of rounds")}>{num("rounds", 1, 6)}</Field>
              <Field label={t("Durée d'un tour (min)", "Round length (min)")}>{num("roundMinutes", 5, 90)}</Field>
            </>
          ) : (
            <>
          <Field label={t("RDV max par personne", "Max meetings per person")}>{num("meetingsPerPerson", 1, 15)}</Field>
          <Field label={t("Durée d'un RDV (min)", "Meeting length (min)")}>{num("meetingMinutes", 5, 60)}</Field>
          <Field label={t("Battement entre RDV (min)", "Gap between meetings (min)")}>{num("breakMinutes", 0, 30)}</Field>
          <Field label={t("Nombre de tables", "Number of tables")}>{num("tables", 1, 200)}</Field>
            </>
          )}
        </div>
        <div className="rounded-xl bg-paper p-4 text-sm">
          {e.format === "tables" ? (
            <p>
              {t("Fin prévue", "Planned end")} <strong>{end}</strong> · {t(`environ ${Math.ceil(Math.max(registered, 1) / e.tableSize)} tables pour ${registered} inscrits`, `about ${Math.ceil(Math.max(registered, 1) / e.tableSize)} tables for ${registered} registered`)} ·{" "}
              {t(`chacun rencontre jusqu'à ${(e.tableSize - 1) * e.rounds} personnes`, `everyone meets up to ${(e.tableSize - 1) * e.rounds} people`)}
            </p>
          ) : (
            <p>
              {t("Créneaux", "Slots")} : <strong>{e.meetingsPerPerson}</strong> · {t("fin prévue", "planned end")} <strong>{end}</strong> · {t("capacité", "capacity")} <strong>{e.meetingsPerPerson * e.tables}</strong> {t("RDV", "meetings")}
            </p>
          )}
          <p className="mt-1 text-ink-3">{t("Le planning se recalcule tout seul à chaque changement.", "The schedule recomputes automatically on each change.")}</p>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <Button type="submit">{t("Enregistrer", "Save")}</Button>
          {msg && <span className={msg.ok ? "text-sm text-ok" : "text-sm text-bad"}>{msg.text}</span>}
        </div>
      </Card>
    </form>
  );
}
