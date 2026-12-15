"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Tabs } from "@/components/admin/charts";
import { MemberChip, RoundTable, STATUS_STYLE } from "@/components/admin/floor";
import { Planning } from "@/components/admin/planning";
import { Icon } from "@/components/icons";
import { Avatar, Button, Card, Empty, Loading, Pill, cx } from "@/components/ui";
import { download, toCSV } from "@/lib/csv";
import { addMinutes } from "@/lib/matching";
import { roundIndex, tablesSummary } from "@/lib/metrics";
import { useT } from "@/lib/store";
import { computePlan, minSeats, proposeRebalance, tableStatus } from "@/lib/tables";
import { themeColor } from "@/lib/themes";
import { useAdmin } from "@/lib/use-admin";
import { schedulePool } from "@/lib/matching";

function TablesPage() {
  const ctx = useAdmin();
  const { event, people, plan, schedule, themes, lang, setRound, moveSeat, setRoundPlan, freezePlan, upsertEvent } = ctx;
  const t = useT();
  const search = useSearchParams();
  const router = useRouter();
  const view = search.get("vue") === "grille" ? "grid" : "floor";
  const [round, setRoundView] = useState<number | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [proposal, setProposal] = useState(false);
  const byId = useMemo(() => new Map(people.map((p) => [p.id, p])), [people]);

  if (!event) return <Empty>{t("Aucun événement.", "No events.")}</Empty>;
  if (event.format !== "tables")
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold tracking-tight">{t("Planning des rendez-vous", "Meeting schedule")}</h1>
        <p className="text-sm text-ink-2">{t("Format face-à-face : l'algo place chaque match mutuel sur un créneau et une table.", "One-to-one format: the algorithm books each mutual match on a slot and a table.")}</p>
        <Card>
          <Planning event={event} people={people} schedule={schedule} />
        </Card>
      </div>
    );

  const r = round ?? roundIndex(event);
  const live = event.status === "live" || event.status === "closed";
  const presentSet = new Set(people.filter((p) => p.checkedIn).map((p) => p.id));
  const present = (id: string) => presentSet.has(id);
  const tables = plan[r] ?? [];
  const sum = tablesSummary(event, plan, people, r);
  const theme = (id: string) => themes.find((x) => x.id === id);
  const zones = event.themeIds.filter((z) => tables.some((tb) => tb.zone === z));
  const rb = proposal ? proposeRebalance(event, tables, people) : null;
  const selTable = tables.find((tb) => tb.table === sel);
  const start = addMinutes(event.startTime, r * event.roundMinutes);

  const exportCSV = () =>
    download(
      `tables-${event.slug}.csv`,
      toCSV([
        ["Tour", "Table", "Zone", "Prénom", "Nom", "Entreprise", "Présent"],
        ...plan.flatMap((rd, i) => rd.flatMap((tb) => tb.members.map((id) => [i + 1, tb.table, theme(tb.zone)?.name.fr, byId.get(id)?.firstName, byId.get(id)?.lastName, byId.get(id)?.company, present(id) ? "oui" : "non"]))),
      ])
    );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t("Tables & planning", "Tables & schedule")}</h1>
          <p className="mt-1 text-sm text-ink-2">
            {t(`${event.rounds} tours · tables de ${event.tableSize} · ${zones.length} zones par thème`, `${event.rounds} rounds · tables of ${event.tableSize} · ${zones.length} theme zones`)} ·{" "}
            {event.plan ? t("plan figé, ajustable à la main", "plan locked, adjustable by hand") : t("plan calculé en direct par l'algo", "plan computed live by the algorithm")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tabs
            label={t("Vue", "View")}
            value={view}
            onChange={(v) => router.replace(v === "grid" ? "/admin/tables?vue=grille" : "/admin/tables", { scroll: false })}
            options={[
              { id: "floor", label: t("Plan de salle", "Floor plan") },
              { id: "grid", label: t("Grille", "Grid") },
            ]}
          />
          <Button variant="secondary" size="sm" onClick={exportCSV}>
            CSV
          </Button>
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            {t("Imprimer", "Print")}
          </Button>
        </div>
      </div>

      {/* Tours */}
      <div className="flex flex-wrap items-center gap-2">
        {plan.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setRoundView(i);
              setSel(null);
              setProposal(false);
            }}
            className={cx("h-9 rounded-full px-4 text-sm font-bold", i === r ? "bg-forest text-white" : "border border-line bg-card text-ink-2 hover:text-ink")}
          >
            {t("Tour", "Round")} {i + 1}
            {live && event.currentRound === i + 1 && <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-gold align-middle" aria-label={t("en cours", "current")} />}
          </button>
        ))}
        <span className="num ml-1 text-sm text-ink-3">
          {start} → {addMinutes(start, event.roundMinutes)}
        </span>
        {live && (
          <span className="ml-auto flex gap-2">
            <Button size="sm" variant="secondary" disabled={event.currentRound <= 1} onClick={() => setRound(event.id, event.currentRound - 1)}>
              ← {t("Tour précédent", "Previous round")}
            </Button>
            <Button
              size="sm"
              variant="forest"
              disabled={event.currentRound >= event.rounds}
              onClick={() => {
                setRound(event.id, event.currentRound + 1);
                setRoundView(null);
              }}
            >
              {t("Lancer le tour suivant", "Start next round")} →
            </Button>
          </span>
        )}
      </div>

      {/* Alerte tables incomplètes + proposition de l'algo */}
      {live && (sum.counts.incomplete > 0 || sum.unseated.length > 0) && (
        <div className="rounded-2xl border border-amber bg-amber/50 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <Icon name="alert" className="h-5 w-5 text-warn" />
            <p className="flex-1 text-sm font-semibold text-warn">
              {sum.counts.incomplete > 0 && t(`${sum.counts.incomplete} table(s) sous ${minSeats(event.tableSize)} personnes à cause des absents.`, `${sum.counts.incomplete} table(s) under ${minSeats(event.tableSize)} people because of no-shows.`)}{" "}
              {sum.unseated.length > 0 && t(`${sum.unseated.length} présent(s) sans table.`, `${sum.unseated.length} attendee(s) without a table.`)}
            </p>
            <Button size="sm" variant="forest" onClick={() => setProposal((x) => !x)}>
              {proposal ? t("Masquer la proposition", "Hide proposal") : t("Voir la proposition de l'algo", "See the algorithm's proposal")}
            </Button>
          </div>
          {rb && (
            <div className="pop mt-4 rounded-xl bg-card p-4">
              <p className="text-sm text-ink-2">
                {t(
                  `Rééquilibrage du tour ${r + 1} : ${rb.moves.length} déplacement(s), les absents libèrent leur place, ${rb.round.filter((x) => x.members.length).length} tables au lieu de ${tables.length}.`,
                  `Round ${r + 1} rebalancing: ${rb.moves.length} move(s), no-shows free their seat, ${rb.round.filter((x) => x.members.length).length} tables instead of ${tables.length}.`
                )}
              </p>
              <ul className="mt-3 grid max-h-56 gap-1.5 overflow-auto text-sm sm:grid-cols-2">
                {rb.moves.map((m) => {
                  const p = byId.get(m.id);
                  return (
                    <li key={m.id + m.to} className="flex items-center gap-2 rounded-lg bg-paper px-2 py-1.5">
                      <span className="min-w-0 flex-1 truncate font-semibold">
                        {p?.firstName} {p?.lastName}
                      </span>
                      <span className="num text-xs text-ink-3">{m.from ? `T${m.from}` : t("sans table", "no table")}</span>
                      <Icon name="arrow" className="h-3.5 w-3.5 text-ink-3" />
                      <Pill tone="ok">T{m.to}</Pill>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex gap-2">
                <Button
                  variant="forest"
                  onClick={() => {
                    setRoundPlan(event.id, r, rb.round);
                    setProposal(false);
                  }}
                >
                  {t("Valider le rééquilibrage", "Apply rebalancing")}
                </Button>
                <Button variant="ghost" onClick={() => setProposal(false)}>
                  {t("Ignorer", "Dismiss")}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {view === "floor" ? (
        <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            {zones.map((z) => {
              const th = theme(z);
              const col = themeColor(th);
              const zt = tables.filter((tb) => tb.zone === z);
              return (
                <Card
                  key={z}
                  title={
                    <span className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full" style={{ background: col }} />
                      {t("Zone", "Zone")} {th?.name[lang]}
                    </span>
                  }
                  action={<span className="text-xs text-ink-3">{t(`${zt.length} tables`, `${zt.length} tables`)}</span>}
                >
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-1">
                    {zt.map((tb) => (
                      <RoundTable
                        key={tb.table}
                        event={event}
                        table={tb}
                        byId={byId}
                        present={present}
                        zoneColor={col}
                        selected={sel === tb.table}
                        onSelect={() => setSel(sel === tb.table ? null : tb.table)}
                        onDrop={(id) => moveSeat(event.id, r, id, tb.table)}
                      />
                    ))}
                  </div>
                </Card>
              );
            })}
            <Legend t={t} />
          </div>

          <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
            {selTable ? (
              <Card
                title={t(`Table ${selTable.table}`, `Table ${selTable.table}`)}
                action={
                  <button onClick={() => setSel(null)} className="text-ink-3 hover:text-ink" aria-label={t("Fermer", "Close")}>
                    <Icon name="close" className="h-4 w-4" />
                  </button>
                }
              >
                <p className="-mt-2 mb-3 text-xs text-ink-3">
                  {theme(selTable.zone)?.name[lang]} · {t("glisse une personne sur une autre table, ou choisis sa table", "drag a person to another table, or pick their table")}
                </p>
                <ul className="space-y-2">
                  {selTable.members.map((id) => {
                    const p = byId.get(id);
                    if (!p) return null;
                    return <MemberChip key={id} p={p} here={!live || present(id)} tables={tables} current={selTable.table} onMove={(to) => moveSeat(event.id, r, id, to)} label={t("Déplacer vers", "Move to")} />;
                  })}
                </ul>
                {selTable.members.some((id) => live && !present(id)) && <p className="mt-3 text-xs text-ink-3">{t("Grisé : inscrit pas encore arrivé.", "Greyed: registered, not arrived yet.")}</p>}
              </Card>
            ) : (
              <Card title={t("Résumé du tour", "Round summary")}>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  {(
                    [
                      ["full", t("Complètes", "Full")],
                      ["ok", t("Correctes", "OK")],
                      ["incomplete", t("Incomplètes", "Incomplete")],
                      ["empty", t("Vides", "Empty")],
                    ] as const
                  ).map(([k, l]) => (
                    <div key={k} className="rounded-xl p-3" style={{ background: STATUS_STYLE[k].fill, color: STATUS_STYLE[k].text }}>
                      <dt className="text-xs font-bold">{l}</dt>
                      <dd className="num text-2xl font-extrabold">{sum.counts[k]}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-sm text-ink-2">
                  {t(`Remplissage ${sum.fill} % · ${sum.seated} personnes assises`, `${sum.fill}% filled · ${sum.seated} seated`)}
                </p>
                <p className="mt-1 text-xs text-ink-3">{t("Clique une table pour voir qui y est assis.", "Click a table to see who sits there.")}</p>
              </Card>
            )}
            {sum.unseated.length > 0 && (
              <Card title={t(`Sans table (${sum.unseated.length})`, `No table (${sum.unseated.length})`)}>
                <ul className="space-y-2">
                  {sum.unseated.map((p) => (
                    <MemberChip
                      key={p.id}
                      p={p}
                      here
                      tables={[{ table: 0, zone: "", members: [] }, ...tables.filter((tb) => tb.zone === p.themeId)]}
                      current={0}
                      onMove={(to) => to && moveSeat(event.id, r, p.id, to)}
                      label={t("Placer à", "Seat at")}
                    />
                  ))}
                </ul>
              </Card>
            )}
            <Card title={t("Algorithme", "Algorithm")}>
              <p className="text-sm text-ink-2">
                {t(
                  "Les tables sont composées par zone de thème, en réunissant les profils les plus compatibles et en évitant de remettre ensemble des personnes déjà rencontrées.",
                  "Tables are built per theme zone, grouping the most compatible profiles and avoiding people who already met."
                )}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {!event.plan && (
                  <Button size="sm" variant="forest" onClick={() => freezePlan(event.id)}>
                    {t("Figer le plan", "Lock the plan")}
                  </Button>
                )}
                <Button size="sm" variant="secondary" onClick={() => upsertEvent({ ...event, plan: computePlan(event, schedulePool(event, people)) })}>
                  {t("Recomposer tous les tours", "Recompose all rounds")}
                </Button>
              </div>
            </Card>
          </aside>
        </div>
      ) : (
        <Grid event={event} plan={plan} byId={byId} present={present} theme={theme} lang={lang} t={t} current={r} />
      )}
    </div>
  );
}

function Legend({ t }: { t: (fr: string, en: string) => string }) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-ink-2">
      {(
        [
          ["full", t("Complète", "Full")],
          ["ok", t("Correcte", "OK")],
          ["incomplete", t("Incomplète", "Incomplete")],
          ["empty", t("Vide", "Empty")],
        ] as const
      ).map(([k, l]) => (
        <span key={k} className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border-2" style={{ background: STATUS_STYLE[k].fill, borderColor: STATUS_STYLE[k].ring }} />
          {l}
        </span>
      ))}
      <span className="flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-full border-2 border-dashed border-[#b9aa8c]" />
        {t("Inscrit absent", "Registered, absent")}
      </span>
    </div>
  );
}

/** Grille façon planning de la référence : lignes = tables, colonnes = tours, une barre par table. */
function Grid({
  event,
  plan,
  byId,
  present,
  theme,
  lang,
  t,
  current,
}: {
  event: NonNullable<ReturnType<typeof useAdmin>["event"]>;
  plan: ReturnType<typeof useAdmin>["plan"];
  byId: Map<string, import("@/lib/types").Participant>;
  present: (id: string) => boolean;
  theme: (id: string) => import("@/lib/types").Theme | undefined;
  lang: "fr" | "en";
  t: (fr: string, en: string) => string;
  current: number;
}) {
  const maxTables = Math.max(...plan.map((rd) => rd.length), 0);
  return (
    <Card className="overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="bg-paper text-left text-xs text-ink-3">
              <th className="sticky left-0 z-[1] w-24 bg-paper px-4 py-3 font-bold">{t("Table", "Table")}</th>
              {plan.map((_, i) => (
                <th key={i} className={cx("px-3 py-3 font-bold", i === current && "text-forest")}>
                  {t("Tour", "Round")} {i + 1} · <span className="num">{addMinutes(event.startTime, i * event.roundMinutes)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: maxTables }).map((_, ti) => (
              <tr key={ti} className="border-t border-line">
                <td className="sticky left-0 z-[1] bg-card px-4 py-2 font-extrabold">T{ti + 1}</td>
                {plan.map((rd, ri) => {
                  const tb = rd[ti];
                  if (!tb) return <td key={ri} />;
                  const s = tableStatus(event, tb, present);
                  const st = STATUS_STYLE[s.status];
                  const names = tb.members.map((id) => byId.get(id)).filter(Boolean);
                  return (
                    <td key={ri} className={cx("px-2 py-1.5", ri === current && "bg-gold-soft/40")}>
                      <div className="rounded-lg border-l-4 px-2.5 py-1.5" style={{ background: st.fill, borderColor: themeColor(theme(tb.zone)), color: st.text }} title={names.map((p) => `${p!.firstName} ${p!.lastName}`).join(", ")}>
                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                          <span className="truncate">{theme(tb.zone)?.name[lang]}</span>
                          <span className="num">
                            {s.seated}/{event.tableSize}
                          </span>
                        </div>
                        <div className="mt-0.5 flex -space-x-1.5">
                          {names.slice(0, 7).map((p) => (
                            <span key={p!.id} className={cx(!present(p!.id) && event.status === "live" && "opacity-40")}>
                              <Avatar first={p!.firstName} last={p!.lastName} size={20} tone="#fbf9f3" />
                            </span>
                          ))}
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-line px-4 py-3 text-xs text-ink-3">
        {t("Bord coloré = zone de thème. Fond = état de la table (vert complète, orange incomplète).", "Coloured edge = theme zone. Background = table status (green full, orange incomplete).")}{" "}
        <Link href="/admin/tables" className="font-bold text-leaf underline">
          {t("Passer au plan de salle", "Switch to floor plan")}
        </Link>
      </p>
    </Card>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <TablesPage />
    </Suspense>
  );
}
