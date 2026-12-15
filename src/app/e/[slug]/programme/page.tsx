"use client";

import { useMemo } from "react";
import { Badge, MyTables } from "@/components/my-tables";
import { ButtonLink, Empty } from "@/components/ui";
import { buildSchedule } from "@/lib/matching";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";

export default function Programme() {
  const { event, me, base, participants, themes, lang } = useEventCtx();
  const t = useT();
  const people = useMemo(() => participants.filter((p) => p.eventId === event?.id), [participants, event]);
  const schedule = useMemo(() => (event && event.format === "one-to-one" ? buildSchedule(event, people) : []), [event, people]);

  if (!event) return null;
  if (!me) return <ButtonLink href={`${base}/connexion`}>{t("Se connecter", "Sign in")}</ButtonLink>;

  if (event.format === "tables") return <MyTables event={event} me={me} people={people} themes={themes} lang={lang} base={base} />;

  const mine = schedule.filter((m) => m.a === me.id || m.b === me.id);
  const other = (id: string) => people.find((p) => p.id === id);

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-extrabold tracking-tight">{t("Ton programme", "Your schedule")}</h1>
        <p className="mt-1 text-sm text-ink-2">
          {t(
            `Créneaux de ${event.meetingMinutes} min. Le planning se met à jour avec les arrivées : un absent libère ta place.`,
            `${event.meetingMinutes}-minute slots. The schedule updates as people arrive: a no-show frees your slot.`
          )}
        </p>
        {!mine.length ? (
          <div className="mt-6">
            <Empty>
              {event.status === "live" && !me.checkedIn
                ? t("L'événement a commencé : présente ton badge à l'accueil, tes rendez-vous s'affichent dès que tu es pointé.", "The event has started: show your badge at the desk, your meetings appear once you are checked in.")
                : t("Aucun rendez-vous pour l'instant. Ils apparaissent dès tes premiers matchs.", "No meetings yet. They appear with your first matches.")}
            </Empty>
          </div>
        ) : (
          <ol className="mt-6 divide-y divide-line rounded-2xl border border-line bg-card px-4">
            {mine.map((m) => {
              const o = other(m.a === me.id ? m.b : m.a);
              return (
                <li key={`${m.a}-${m.b}`} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 py-3">
                  <span className="num text-lg font-semibold">{m.time}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {o?.firstName} {o?.lastName}
                    </span>
                    <span className="block truncate text-sm text-ink-3">{o?.company}</span>
                  </span>
                  <span className="num rounded-full bg-forest px-2.5 py-1 text-sm font-bold text-white">
                    {t("Table", "Table")} {m.table}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <Badge me={me} t={t} />

      {event.status === "closed" || event.status === "live" ? (
        <ButtonLink href={`${base}/bilan`} variant="secondary" className="w-full">
          {t("Après l'événement : récap et avis", "After the event: recap and feedback")}
        </ButtonLink>
      ) : null}
    </div>
  );
}
