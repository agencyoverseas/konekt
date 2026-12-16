"use client";

import Link from "next/link";
import { useState } from "react";
import { AnnounceCard } from "@/components/admin/announce";
import { AreaChart, Donut, Tabs } from "@/components/admin/charts";
import { Icon } from "@/components/icons";
import { Avatar, Card, Empty, Kpi, Pill, cx } from "@/components/ui";
import { mutualPairs } from "@/lib/matching";
import { arrivalsCurve, eventKpis, recentMatches, registrationsCurve, roundIndex, tablesSummary } from "@/lib/metrics";
import { useT } from "@/lib/store";
import { themeColor } from "@/lib/themes";
import { useAdmin } from "@/lib/use-admin";

/*
  Dashboard d'accueil (comme la référence) :
  rangée de KPI, courbe Avant (inscriptions) / Jour J (arrivées par 15 min),
  anneau d'état des tables, dernières arrivées, derniers matchs.
  Super-admin : en plus, une vue de tous les clients.
*/
export default function Dashboard() {
  const { event, people, plan, schedule, surveys, role, clients, events, participants, lang, themes } = useAdmin();
  const t = useT();
  const [curve, setCurve] = useState<"before" | "day">(event?.status === "live" || event?.status === "closed" ? "day" : "before");
  if (!event) return <Empty>{t("Aucun événement.", "No events.")}</Empty>;

  const k = eventKpis(event, people, plan, schedule, surveys);
  const isTables = event.format === "tables";
  const ts = isTables ? tablesSummary(event, plan, people) : null;
  const pctPresent = k.registered ? Math.round((k.present / k.registered) * 100) : 0;
  const reg = registrationsCurve(people, event);
  const arr = arrivalsCurve(people);
  const arrivals = people.filter((p) => p.checkedIn && p.checkInAt).sort((a, b) => (b.checkInAt ?? "").localeCompare(a.checkInAt ?? "")).slice(0, 6);
  const matches = recentMatches(people).slice(0, 6);
  const theme = (id: string) => themes.find((x) => x.id === id);
  const live = event.status === "live";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{role === "superadmin" ? t("Bonjour Obrayan", "Hello Obrayan") : t("Bonjour l'équipe CCI", "Hello CCI team")}</h1>
          <p className="mt-1 text-sm text-ink-2">
            {new Date(event.date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long" })} · {event.venue}
            {isTables && live && (
              <>
                {" "}
                · {t("Tour", "Round")} <strong className="num">{event.currentRound}</strong>/{event.rounds}
              </>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/accueil" className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-bold hover:border-ink-3">
            <Icon name="checkin" className="h-4 w-4" /> {t("Accueil", "Check-in")}
          </Link>
          <Link href="/admin/tables" className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-bold text-white hover:bg-forest-2">
            <Icon name="tables" className="h-4 w-4" /> {isTables ? t("Plan de salle", "Floor plan") : t("Planning", "Schedule")}
          </Link>
        </div>
      </div>

      {event.status !== "closed" && <AnnounceCard event={event} />}

      {/* KPI */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-5">
        <Kpi label={t("Présents", "Present")} icon={<Icon name="user" className="h-4 w-4" />} value={<>{k.present}<span className="text-lg font-bold text-ink-3">/{k.registered}</span></>} sub={<Trend v={`${pctPresent} %`} txt={t("des inscrits", "of registered")} />} />
        {ts ? (
          <Kpi label={t("Remplissage tables", "Table fill")} tone="gold" icon={<Icon name="tables" className="h-4 w-4" />} value={`${ts.fill} %`} sub={t(`${ts.seated} places sur ${ts.capacity}`, `${ts.seated} of ${ts.capacity} seats`)} />
        ) : (
          <Kpi label={t("RDV planifiés", "Meetings")} tone="gold" icon={<Icon name="clock" className="h-4 w-4" />} value={schedule.length} sub={t(`${event.meetingsPerPerson} créneaux`, `${event.meetingsPerPerson} slots`)} />
        )}
        <Kpi label={t("Matchs mutuels", "Mutual matches")} tone="rose" icon={<Icon name="matches" className="h-4 w-4" />} value={k.matches} sub={t(`${(k.matches / Math.max(1, k.registered)).toFixed(1).replace(".", ",")} par participant`, `${(k.matches / Math.max(1, k.registered)).toFixed(1)} per attendee`)} />
        <Kpi
          label={isTables ? t("Rencontres en table", "Table encounters") : t("Rencontres", "Encounters")}
          tone="mint"
          icon={<Icon name="people" className="h-4 w-4" />}
          value={k.encounters}
          sub={isTables ? t(`${event.rounds} tours de ${event.roundMinutes} min`, `${event.rounds} rounds of ${event.roundMinutes} min`) : t("face-à-face", "one-to-one")}
        />
        <Kpi
          className="col-span-2 xl:col-span-1"
          label={t("Satisfaction", "Satisfaction")}
          tone="gold"
          icon={<Icon name="star" className="h-4 w-4" />}
          value={k.satisfaction ? `${k.satisfaction.toFixed(1).replace(".", lang === "fr" ? "," : ".")}/5` : "—"}
          sub={k.surveyCount ? t(`${k.surveyCount} réponses`, `${k.surveyCount} answers`) : t("Sondage envoyé après l'événement", "Survey sent after the event")}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card
          className="xl:col-span-2"
          title={curve === "before" ? t("Inscriptions (cumul)", "Registrations (cumulative)") : t("Arrivées par quart d'heure", "Arrivals per 15 minutes")}
          action={
            <Tabs
              label={t("Période", "Period")}
              value={curve}
              onChange={setCurve}
              options={[
                { id: "before", label: t("Avant", "Before") },
                { id: "day", label: t("Jour J", "Event day") },
              ]}
            />
          }
        >
          {curve === "before" ? <AreaChart labels={reg.labels} values={reg.values} /> : k.present ? <AreaChart labels={arr.labels} values={arr.values} /> : <Empty>{t("Aucune arrivée pour l'instant.", "No arrivals yet.")}</Empty>}
        </Card>

        <Card title={ts ? t(`État des tables · tour ${roundIndex(event) + 1}`, `Table status · round ${roundIndex(event) + 1}`) : t("Présence", "Attendance")} action={ts && <Link href="/admin/tables" className="text-xs font-bold text-leaf hover:underline">{t("Voir le plan", "See plan")}</Link>}>
          {ts ? (
            <>
              <Donut
                center={String(ts.tables)}
                sub={t("tables", "tables")}
                segments={[
                  { label: t("Complètes", "Full"), value: ts.counts.full, color: "#2e6b4f" },
                  { label: t("Correctes", "OK"), value: ts.counts.ok, color: "#9cc49a" },
                  { label: t("Incomplètes", "Incomplete"), value: ts.counts.incomplete, color: "#e0a448" },
                  { label: t("Vides", "Empty"), value: ts.counts.empty, color: "#d9b7ab" },
                ]}
              />
              {ts.counts.incomplete > 0 && live && (
                <Link href="/admin/tables" className="mt-4 flex items-center gap-2 rounded-xl bg-amber px-3 py-2 text-sm font-bold text-warn">
                  <Icon name="alert" className="h-4 w-4" />
                  {t(`${ts.counts.incomplete} table(s) incomplète(s) : rééquilibrage proposé`, `${ts.counts.incomplete} incomplete table(s): rebalancing proposed`)}
                </Link>
              )}
            </>
          ) : (
            <Donut
              center={`${pctPresent} %`}
              sub={t("présents", "present")}
              segments={[
                { label: t("Présents", "Present"), value: k.present, color: "#2e6b4f" },
                { label: t("Attendus", "Expected"), value: k.registered - k.present, color: "#e3dccb" },
              ]}
            />
          )}
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card title={t("Dernières arrivées", "Latest arrivals")} action={<Link href="/admin/accueil" className="text-xs font-bold text-leaf hover:underline">{t("Accueil", "Check-in")}</Link>}>
          {arrivals.length ? (
            <ul className="divide-y divide-line">
              {arrivals.map((p) => {
                const seat = isTables ? plan[roundIndex(event)]?.find((x) => x.members.includes(p.id))?.table : undefined;
                return (
                  <li key={p.id} className="pop flex items-center gap-3 py-2.5">
                    <Avatar first={p.firstName} last={p.lastName} />
                    <Link href={`/admin/participants/${p.id}`} className="min-w-0 flex-1 hover:underline">
                      <span className="block truncate text-sm font-bold">
                        {p.firstName} {p.lastName}
                      </span>
                      <span className="block truncate text-xs text-ink-3">{p.company}</span>
                    </Link>
                    {isTables && (seat ? <Pill tone="ok">{t(`Table ${seat}`, `Table ${seat}`)}</Pill> : <Pill tone="warn">{t("À placer", "To seat")}</Pill>)}
                    <span className="num w-12 text-right text-xs font-semibold text-ink-3">{p.checkInAt}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty>{t("Les arrivées s'afficheront ici en direct.", "Arrivals will show here live.")}</Empty>
          )}
        </Card>
        <Card title={t("Derniers matchs", "Latest matches")} action={<Link href="/admin/matchs" className="text-xs font-bold text-leaf hover:underline">{t("Tous les matchs", "All matches")}</Link>}>
          {matches.length ? (
            <ul className="divide-y divide-line">
              {matches.map(({ a, b, at }) => (
                <li key={a.id + b.id} className="pop flex items-center gap-3 py-2.5">
                  <span className="flex -space-x-2">
                    <Avatar first={a.firstName} last={a.lastName} />
                    <Avatar first={b.firstName} last={b.lastName} tone="var(--gold-soft)" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-bold">
                      {a.firstName} {a.lastName} · {b.firstName} {b.lastName}
                    </span>
                    <span className="block truncate text-xs text-ink-3">
                      {a.company} · {b.company}
                    </span>
                  </span>
                  {event.themeIds.length > 1 && (
                    <span className="hidden h-2.5 w-2.5 rounded-full sm:block" style={{ background: themeColor(theme(a.themeId)) }} title={theme(a.themeId)?.name[lang]} />
                  )}
                  <span className="num w-12 text-right text-xs font-semibold text-ink-3">{at}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{t("Pas encore de match.", "No matches yet.")}</Empty>
          )}
        </Card>
      </div>

      {role === "superadmin" && (
        <Card title={t("Tous les clients", "All clients")} action={<Pill tone="gold">NexusAI</Pill>}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="text-left text-xs text-ink-3">
                  <th className="pb-2 font-semibold">{t("Client", "Client")}</th>
                  <th className="pb-2 font-semibold">{t("Événements", "Events")}</th>
                  <th className="pb-2 text-right font-semibold">{t("Inscrits", "Registered")}</th>
                  <th className="pb-2 text-right font-semibold">{t("Présents", "Present")}</th>
                  <th className="pb-2 text-right font-semibold">{t("Matchs", "Matches")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {clients.map((c) => {
                  const evs = events.filter((e) => e.clientId === c.id);
                  const ps = participants.filter((p) => evs.some((e) => e.id === p.eventId));
                  const m = evs.reduce((tot, e) => tot + mutualPairs(ps.filter((p) => p.eventId === e.id)).length, 0);
                  return (
                    <tr key={c.id}>
                      <td className="py-2.5 font-bold">
                        <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: c.color }} />
                        {c.name}
                      </td>
                      <td className="py-2.5 text-ink-2">{evs.length}</td>
                      <td className="num py-2.5 text-right">{ps.length}</td>
                      <td className="num py-2.5 text-right">{ps.filter((p) => p.checkedIn).length}</td>
                      <td className="num py-2.5 text-right">{m}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function Trend({ v, txt }: { v: string; txt: string }) {
  return (
    <span>
      <span className={cx("mr-1 rounded-md bg-mint px-1.5 py-0.5 font-bold text-forest")}>{v}</span>
      {txt}
    </span>
  );
}
