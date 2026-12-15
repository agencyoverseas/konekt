"use client";

import { QRCodeSVG } from "qrcode.react";
import { useMemo } from "react";
import { Avatar, ButtonLink, Empty, Pill, ScoreBadge, cx } from "@/components/ui";
import { addMinutes, compatibility } from "@/lib/matching";
import { roundIndex } from "@/lib/metrics";
import { useT } from "@/lib/store";
import { planOf, tableStatus } from "@/lib/tables";
import { themeColor } from "@/lib/themes";
import type { KEvent, Lang, Participant, Theme } from "@/lib/types";

/*
  « Ma table » côté participant (format tables de groupe) :
  le tour en cours, le numéro de table en grand, les voisins avec le score et la raison,
  un mini-plan de la zone pour trouver sa table, puis les tours suivants.
*/
export function MyTables({ event, me, people, themes, lang, base }: { event: KEvent; me: Participant; people: Participant[]; themes: Theme[]; lang: Lang; base: string }) {
  const t = useT();
  const plan = useMemo(() => planOf(event, people), [event, people]);
  const byId = new Map(people.map((p) => [p.id, p]));
  const live = event.status === "live" || event.status === "closed";
  const r = roundIndex(event);
  const zoneTheme = themes.find((x) => x.id === me.themeId);
  const color = themeColor(zoneTheme);
  const presentSet = new Set(people.filter((p) => p.checkedIn).map((p) => p.id));

  if (live && !me.checkedIn)
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold tracking-tight">{t("Ma table", "My table")}</h1>
        <Empty>{t("L'événement a commencé : présente ton badge à l'accueil, ta table s'affiche dès que tu es pointé.", "The event has started: show your badge at the desk, your table appears once you are checked in.")}</Empty>
        <Badge me={me} t={t} />
      </div>
    );

  const round = plan[r] ?? [];
  const mine = round.find((x) => x.members.includes(me.id));
  const zoneTables = round.filter((x) => x.zone === mine?.zone);
  const neighbours = mine ? mine.members.filter((id) => id !== me.id).map((id) => byId.get(id)!).filter(Boolean) : [];
  const start = addMinutes(event.startTime, r * event.roundMinutes);

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight">{t("Ma table", "My table")}</h1>
        <span className="text-sm font-semibold text-ink-3">
          {live ? t(`Tour ${r + 1} sur ${event.rounds}`, `Round ${r + 1} of ${event.rounds}`) : t(`${event.rounds} tours prévus`, `${event.rounds} rounds planned`)}
        </span>
      </div>

      {mine ? (
        <section className="overflow-hidden rounded-3xl bg-forest text-white">
          <div className="flex items-center gap-5 p-5">
            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-4 border-gold bg-forest-2">
              <span className="text-[11px] font-bold tracking-wider text-forest-ink/80 uppercase">{t("Table", "Table")}</span>
              <span className="num text-4xl leading-none font-extrabold text-gold">{mine.table}</span>
            </div>
            <div className="min-w-0">
              <p className="text-sm text-forest-ink/80">
                <span className="num font-bold text-white">
                  {start} → {addMinutes(start, event.roundMinutes)}
                </span>
              </p>
              <p className="mt-1 flex items-center gap-2 font-bold">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
                {t("Zone", "Zone")} {zoneTheme?.name[lang]}
              </p>
              <p className="mt-1 text-sm text-forest-ink/80">{t(`${neighbours.length} voisins de table`, `${neighbours.length} table neighbours`)}</p>
            </div>
          </div>
          {/* Mini-plan de la zone : ta table en or */}
          <div className="border-t border-white/10 bg-forest-2/60 p-4">
            <p className="mb-2 text-[11px] font-bold tracking-wider text-forest-ink/70 uppercase">{t("Plan de la zone", "Zone map")}</p>
            <div className="flex flex-wrap gap-2" aria-label={t("Plan de la zone", "Zone map")}>
              {zoneTables.map((tb) => {
                const st = tableStatus(event, tb, (id) => presentSet.has(id));
                const isMine = tb.table === mine.table;
                return (
                  <span
                    key={tb.table}
                    className={cx("num inline-flex h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold", isMine ? "bg-gold text-forest ring-4 ring-gold/30" : "bg-white/10 text-forest-ink")}
                    title={`${st.seated}/${event.tableSize}`}
                  >
                    {tb.table}
                  </span>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        <Empty>{t("Ta table sera attribuée par l'organisateur dans un instant.", "The organiser will assign your table shortly.")}</Empty>
      )}

      {mine && (
        <section>
          <h2 className="font-bold">{t("À ta table", "At your table")}</h2>
          <ul className="mt-3 space-y-2">
            {neighbours.map((o) => {
              const c = compatibility(me, o, event, lang);
              const here = !live || presentSet.has(o.id);
              return (
                <li key={o.id} className={cx("flex items-start gap-3 rounded-2xl border border-line bg-card p-3", !here && "opacity-60")}>
                  <Avatar first={o.firstName} last={o.lastName} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">
                      {o.firstName} {o.lastName}
                    </p>
                    <p className="truncate text-sm text-ink-2">
                      {o.role} · {o.company}
                    </p>
                    {c.reasons[0] && <p className="mt-1 text-xs text-ink-3">{c.reasons[0]}</p>}
                    {!here && <p className="mt-1 text-xs font-semibold text-warn">{t("Pas encore arrivé", "Not arrived yet")}</p>}
                  </div>
                  <ScoreBadge score={c.score} />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <h2 className="font-bold">{t("Tes tours", "Your rounds")}</h2>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2">
          {plan.map((rd, i) => {
            const tb = rd.find((x) => x.members.includes(me.id));
            const isNow = live && i === r;
            return (
              <li key={i} className={cx("flex items-center justify-between rounded-2xl border px-4 py-3", isNow ? "border-gold bg-gold-soft" : "border-line bg-card", live && i < r && "opacity-60")}>
                <span>
                  <span className="block text-sm font-bold">
                    {t("Tour", "Round")} {i + 1}
                  </span>
                  <span className="num block text-xs text-ink-3">{addMinutes(event.startTime, i * event.roundMinutes)}</span>
                </span>
                {tb ? <Pill tone={isNow ? "forest" : "neutral"}>{t(`Table ${tb.table}`, `Table ${tb.table}`)}</Pill> : <Pill tone="warn">{t("À venir", "Coming")}</Pill>}
              </li>
            );
          })}
        </ol>
      </section>

      <Badge me={me} t={t} />

      {live && (
        <ButtonLink href={`${base}/bilan`} variant="secondary" className="w-full">
          {t("Après l'événement : récap et avis", "After the event: recap and feedback")}
        </ButtonLink>
      )}
    </div>
  );
}

export function Badge({ me, t }: { me: Participant; t: (fr: string, en: string) => string }) {
  return (
    <section className="rounded-2xl border border-line bg-card p-5">
      <p className="kicker">{t("Badge d'accueil", "Check-in badge")}</p>
      <div className="mt-3 flex items-center gap-5">
        <div className="rounded-xl bg-white p-2">
          <QRCodeSVG value={`konekt:checkin:${me.id}`} size={120} level="M" fgColor="#0f3d2e" />
        </div>
        <div className="text-sm">
          <p className="font-bold">
            {me.firstName} {me.lastName}
          </p>
          <p className="text-ink-2">{me.company}</p>
          <p className="mt-2 text-ink-3">{t("Montre ce code à l'accueil en arrivant.", "Show this code at the desk when you arrive.")}</p>
          <p className="mt-2">{me.checkedIn ? <Pill tone="ok">{t(`Présent depuis ${me.checkInAt ?? ""}`, `Checked in at ${me.checkInAt ?? ""}`)}</Pill> : <Pill tone="warn">{t("Pas encore pointé", "Not checked in yet")}</Pill>}</p>
        </div>
      </div>
    </section>
  );
}
