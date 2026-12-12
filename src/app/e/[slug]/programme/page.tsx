"use client";

import { QRCodeSVG } from "qrcode.react";
import { useMemo } from "react";
import { ButtonLink, Empty } from "@/components/ui";
import { buildSchedule } from "@/lib/matching";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";

export default function Programme() {
  const { event, me, base, participants } = useEventCtx();
  const t = useT();
  const people = useMemo(() => participants.filter((p) => p.eventId === event?.id), [participants, event]);
  const schedule = useMemo(() => (event ? buildSchedule(event, people) : []), [event, people]);

  if (!event) return null;
  if (!me) return <ButtonLink href={`${base}/connexion`}>{t("Se connecter", "Sign in")}</ButtonLink>;

  const mine = schedule.filter((m) => m.a === me.id || m.b === me.id);
  const other = (id: string) => people.find((p) => p.id === id);

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">{t("Ton programme", "Your schedule")}</h1>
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
          <ol className="mt-6 border-t-2 border-ink">
            {mine.map((m) => {
              const o = other(m.a === me.id ? m.b : m.a);
              return (
                <li key={`${m.a}-${m.b}`} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 border-b border-line py-3">
                  <span className="num text-lg font-semibold">{m.time}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {o?.firstName} {o?.lastName}
                    </span>
                    <span className="block truncate text-sm text-ink-3">{o?.company}</span>
                  </span>
                  <span className="num bg-paper-2 px-2 py-1 text-sm font-semibold">
                    {t("Table", "Table")} {m.table}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="border border-line p-5">
        <p className="kicker">{t("Badge d'accueil", "Check-in badge")}</p>
        <div className="mt-3 flex items-center gap-5">
          <div className="bg-white p-2">
            <QRCodeSVG value={`konekt:checkin:${me.id}`} size={132} level="M" />
          </div>
          <div className="text-sm">
            <p className="font-semibold">
              {me.firstName} {me.lastName}
            </p>
            <p className="text-ink-2">{me.company}</p>
            <p className="mt-2 text-ink-3">{t("Montre ce code à l'accueil en arrivant.", "Show this code at the desk when you arrive.")}</p>
            <p className={me.checkedIn ? "mt-2 font-semibold text-ok" : "mt-2 font-semibold text-warn"}>
              {me.checkedIn ? t(`Présent depuis ${me.checkInAt ?? ""}`, `Checked in at ${me.checkInAt ?? ""}`) : t("Pas encore pointé", "Not checked in yet")}
            </p>
          </div>
        </div>
      </section>

      {event.status === "closed" || event.status === "live" ? (
        <ButtonLink href={`${base}/bilan`} variant="secondary" className="w-full">
          {t("Après l'événement : récap et avis", "After the event: recap and feedback")}
        </ButtonLink>
      ) : null}
    </div>
  );
}
