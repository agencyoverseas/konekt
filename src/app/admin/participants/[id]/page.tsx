"use client";

import { useRouteParam } from "@/lib/route-param";
import Link from "next/link";
import { useMemo } from "react";
import { Icon } from "@/components/icons";
import { Avatar, Button, Card, Empty, Pill, ScoreBadge, cx } from "@/components/ui";
import { NEEDS, SECTORS, SIZES, labelOf } from "@/lib/catalog";
import { addMinutes, buildSchedule, compatibility, mutualPairs } from "@/lib/matching";
import { useStore, useT } from "@/lib/store";
import { planOf } from "@/lib/tables";
import { themeColor } from "@/lib/themes";

/*
  Fiche participant complète (comme la fiche client de la référence) :
  profil, besoins / offres, réponses, matchs, tables à chaque tour, RDV, présence, sondage.
*/
export default function ParticipantRecord() {
  const id = useRouteParam("id", "participants");
  const { participants, events, themes, surveys, lang, checkIn, clients } = useStore();
  const t = useT();
  const p = participants.find((x) => x.id === id);
  const event = p ? events.find((e) => e.id === p.eventId) : undefined;
  const people = useMemo(() => (event ? participants.filter((x) => x.eventId === event.id) : []), [participants, event]);
  if (!p || !event) return <Empty>{t("Participant introuvable.", "Attendee not found.")}</Empty>;

  const byId = new Map(people.map((x) => [x.id, x]));
  const theme = themes.find((x) => x.id === p.themeId);
  const matches = mutualPairs(people)
    .filter(([a, b]) => a.id === p.id || b.id === p.id)
    .map(([a, b]) => (a.id === p.id ? b : a))
    .map((o) => ({ o, c: compatibility(p, o, event, lang), at: p.matchedAt?.[o.id] ?? "" }))
    .sort((x, y) => y.c.score - x.c.score);
  const plan = event.format === "tables" ? planOf(event, people) : [];
  const meetings = event.format === "one-to-one" ? buildSchedule(event, people).filter((m) => m.a === p.id || m.b === p.id) : [];
  const survey = surveys.find((s) => s.participantId === p.id);
  const qs = event.questions.filter((q) => p.answers[q.id]?.length);
  const client = clients.find((c) => c.id === event.clientId);

  return (
    <div className="space-y-5">
      <Link href="/admin/participants" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-3 hover:text-ink">
        ← {t("Participants", "Attendees")}
      </Link>

      {/* En-tête de fiche */}
      <section className="flex flex-wrap items-center gap-5 rounded-2xl border border-line bg-card p-5">
        <Avatar first={p.firstName} last={p.lastName} size={72} />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold tracking-tight">
            {p.firstName} {p.lastName}
          </h1>
          <p className="text-sm text-ink-2">
            {p.role} · <strong>{p.company}</strong>
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Pill tone={p.checkedIn ? "ok" : "neutral"}>{p.checkedIn ? t(`Présent depuis ${p.checkInAt}`, `Present since ${p.checkInAt}`) : t("Pas encore arrivé", "Not arrived yet")}</Pill>
            <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-paper px-2.5 text-xs font-bold text-ink-2">
              <span className="h-2 w-2 rounded-full" style={{ background: themeColor(theme) }} />
              {theme?.name[lang]}
            </span>
            <Pill tone="gold">{t(`${matches.length} matchs`, `${matches.length} matches`)}</Pill>
            <Pill>{t(`Inscrit le ${p.registeredAt.split("-").reverse().join("/")}`, `Registered ${p.registeredAt}`)}</Pill>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant={p.checkedIn ? "secondary" : "forest"} onClick={() => checkIn(p.id, !p.checkedIn)}>
            {p.checkedIn ? t("Annuler l'arrivée", "Undo check-in") : t("Pointer l'arrivée", "Check in")}
          </Button>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          {event.format === "tables" ? (
            <Card title={t("Tables, tour par tour", "Tables, round by round")}>
              <ol className="grid gap-3 sm:grid-cols-2">
                {plan.map((round, i) => {
                  const tb = round.find((x) => x.members.includes(p.id));
                  const current = event.status === "live" && event.currentRound === i + 1;
                  return (
                    <li key={i} className={cx("rounded-xl border p-3", current ? "border-gold bg-gold-soft/50" : "border-line bg-paper")}>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-extrabold">
                          {t("Tour", "Round")} {i + 1} · <span className="num font-semibold text-ink-3">{addMinutes(event.startTime, i * event.roundMinutes)}</span>
                        </span>
                        {tb ? <Pill tone="forest">{t(`Table ${tb.table}`, `Table ${tb.table}`)}</Pill> : <Pill tone="warn">{t("À placer", "To seat")}</Pill>}
                      </div>
                      {tb && (
                        <p className="mt-2 text-xs text-ink-2">
                          {tb.members
                            .filter((m) => m !== p.id)
                            .map((m) => byId.get(m))
                            .filter(Boolean)
                            .map((o) => `${o!.firstName} ${o!.lastName}`)
                            .join(" · ")}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </Card>
          ) : (
            <Card title={t("Rendez-vous", "Meetings")}>
              {meetings.length ? (
                <ul className="divide-y divide-line">
                  {meetings.map((m) => {
                    const o = byId.get(m.a === p.id ? m.b : m.a)!;
                    return (
                      <li key={m.slot} className="flex items-center gap-3 py-2 text-sm">
                        <span className="num w-12 font-bold">{m.time}</span>
                        <Pill tone="forest">T{m.table}</Pill>
                        <span className="flex-1 truncate">
                          {o.firstName} {o.lastName} · {o.company}
                        </span>
                        <span className="num text-xs text-ink-3">{m.score} %</span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <Empty>{t("Pas encore de RDV planifié.", "No meeting booked yet.")}</Empty>
              )}
            </Card>
          )}

          <Card title={t(`Matchs (${matches.length})`, `Matches (${matches.length})`)}>
            {matches.length ? (
              <ul className="space-y-2">
                {matches.map(({ o, c, at }) => (
                  <li key={o.id} className="flex items-start gap-3 rounded-xl bg-paper p-3">
                    <Avatar first={o.firstName} last={o.lastName} size={36} />
                    <div className="min-w-0 flex-1">
                      <Link href={`/admin/participants/${o.id}`} className="font-bold hover:underline">
                        {o.firstName} {o.lastName}
                      </Link>
                      <span className="text-sm text-ink-3"> · {o.company}</span>
                      {c.reasons[0] && <p className="mt-0.5 text-xs text-ink-2">{c.reasons[0]}</p>}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <ScoreBadge score={c.score} />
                      {at && <span className="num text-xs text-ink-3">{at}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>{t("Aucun match pour l'instant.", "No matches yet.")}</Empty>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card title={t("Profil", "Profile")}>
            <dl className="space-y-2.5 text-sm">
              {[
                [t("Secteur", "Sector"), labelOf(SECTORS, p.sector, lang)],
                [t("Taille", "Size"), labelOf(SIZES, p.size, lang)],
                [t("Email", "Email"), p.share.email ? p.email : t("non partagé", "not shared")],
                [t("Téléphone", "Phone"), p.share.phone ? p.phone : t("non partagé", "not shared")],
                ["LinkedIn", p.share.linkedin ? p.linkedin : t("non partagé", "not shared")],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-ink-3">{k}</dt>
                  <dd className="truncate text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-ink-3">{t("RGPD : le participant choisit ce qu'il partage avec ses matchs.", "GDPR: the attendee chooses what they share with matches.")}</p>
          </Card>
          <Card title={t("Besoins & offres", "Needs & offers")}>
            <p className="kicker">{t("Cherche", "Looking for")}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {p.seeking.map((n) => (
                <Pill key={n} tone="gold">
                  {labelOf(NEEDS, n, lang)}
                </Pill>
              ))}
            </div>
            <p className="kicker mt-4">{t("Propose", "Offers")}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {p.offering.map((n) => (
                <Pill key={n} tone="ok">
                  {labelOf(NEEDS, n, lang)}
                </Pill>
              ))}
            </div>
          </Card>
          <Card title={t("Questionnaire", "Questionnaire")}>
            <dl className="space-y-3 text-sm">
              {qs.map((q) => (
                <div key={q.id}>
                  <dt className="text-xs text-ink-3">{q.label[lang]}</dt>
                  <dd className="font-semibold">{p.answers[q.id].map((a) => q.options.find((o) => o.id === a)?.label[lang]).join(", ")}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card title={t("Sondage de satisfaction", "Satisfaction survey")}>
            {survey ? (
              <div className="text-sm">
                <p className="flex items-center gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Icon key={i} name="star" className={cx("h-5 w-5", i < survey.rating ? "fill-gold" : "text-line")} />
                  ))}
                </p>
                <p className="mt-2 text-ink-2">
                  {t("Utile", "Useful")} : <strong>{survey.useful}</strong> · {t("Reviendra", "Will return")} : <strong>{survey.again ? t("oui", "yes") : t("non", "no")}</strong>
                </p>
                {survey.comment && <p className="mt-2 rounded-xl bg-paper p-3 italic">« {survey.comment} »</p>}
              </div>
            ) : (
              <p className="text-sm text-ink-3">{t(`Envoyé après l'événement avec le récap des contacts (${client?.shortName ?? ""}).`, `Sent after the event with the contact recap (${client?.shortName ?? ""}).`)}</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
