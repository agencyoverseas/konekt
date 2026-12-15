"use client";

import Link from "next/link";
import { useState } from "react";
import { computeStats } from "@/components/admin/stats";
import { Avatar, Card, Empty, Kpi, ScoreBadge, inputCls } from "@/components/ui";
import { Icon } from "@/components/icons";
import { compatibility } from "@/lib/matching";
import { recentMatches } from "@/lib/metrics";
import { useT } from "@/lib/store";
import { themeColor } from "@/lib/themes";
import { useAdmin } from "@/lib/use-admin";

export default function MatchesPage() {
  const { event, people, schedule, lang, themes } = useAdmin();
  const t = useT();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"recent" | "score">("recent");
  if (!event) return <Empty>{t("Aucun événement.", "No events.")}</Empty>;
  const s = computeStats(event, people, schedule);
  const rows = recentMatches(people)
    .map((m) => ({ ...m, c: compatibility(m.a, m.b, event, lang) }))
    .filter(({ a, b }) => `${a.firstName} ${a.lastName} ${a.company} ${b.firstName} ${b.lastName} ${b.company}`.toLowerCase().includes(q.toLowerCase()))
    .sort((x, y) => (sort === "score" ? y.c.score - x.c.score : y.at.localeCompare(x.at)));
  const count = new Map<string, number>();
  recentMatches(people).forEach(({ a, b }) => [a, b].forEach((p) => count.set(p.id, (count.get(p.id) ?? 0) + 1)));
  const top = [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const byId = new Map(people.map((p) => [p.id, p]));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t("Matchs", "Matches")}</h1>
        <p className="mt-1 text-sm text-ink-2">{t("Un match = like mutuel dans l'appli. Les deux reçoivent les contacts qu'ils ont choisi de partager.", "A match = mutual like in the app. Both get the contacts they chose to share.")}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={t("Matchs mutuels", "Mutual matches")} tone="rose" icon={<Icon name="matches" className="h-4 w-4" />} value={s.pairs} />
        <Kpi label={t("Likes envoyés", "Likes sent")} tone="gold" icon={<Icon name="star" className="h-4 w-4" />} value={s.likes} />
        <Kpi label={t("Like → match", "Like → match")} tone="mint" icon={<Icon name="sync" className="h-4 w-4" />} value={`${s.likeToMatch} %`} />
        <Kpi label={t("Avec au moins 1 match", "With at least 1 match")} tone="mint" icon={<Icon name="people" className="h-4 w-4" />} value={`${s.withMatch}/${people.length}`} />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card
          className="p-0 xl:col-span-2"
          title={<span className="px-5 pt-5 inline-block">{t("Tous les matchs", "All matches")}</span>}
          action={
            <div className="flex flex-wrap gap-2 px-5 pt-5">
              <input className={`${inputCls} h-9 w-44`} placeholder={t("Rechercher", "Search")} value={q} onChange={(e) => setQ(e.target.value)} />
              <select className={`${inputCls} h-9 w-auto`} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label={t("Tri", "Sort")}>
                <option value="recent">{t("Plus récents", "Most recent")}</option>
                <option value="score">{t("Meilleur score", "Best score")}</option>
              </select>
            </div>
          }
        >
          {rows.length ? (
            <ul className="max-h-[38rem] divide-y divide-line overflow-auto border-t border-line">
              {rows.map(({ a, b, at, c }) => (
                <li key={a.id + b.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="flex -space-x-2">
                    <Avatar first={a.firstName} last={a.lastName} />
                    <Avatar first={b.firstName} last={b.lastName} tone="var(--gold-soft)" />
                  </span>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-bold">
                      <Link href={`/admin/participants/${a.id}`} className="hover:underline">
                        {a.firstName} {a.lastName}
                      </Link>{" "}
                      ·{" "}
                      <Link href={`/admin/participants/${b.id}`} className="hover:underline">
                        {b.firstName} {b.lastName}
                      </Link>
                    </p>
                    <p className="truncate text-xs text-ink-3">{c.reasons[0] ?? `${a.company} · ${b.company}`}</p>
                  </div>
                  <span className="hidden h-2.5 w-2.5 rounded-full sm:block" style={{ background: themeColor(themes.find((x) => x.id === a.themeId)) }} />
                  <span className="num hidden w-12 text-right text-xs text-ink-3 sm:block">{at}</span>
                  <ScoreBadge score={c.score} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <Empty>{t("Aucun match.", "No matches.")}</Empty>
            </div>
          )}
        </Card>
        <Card title={t("Les plus demandés", "Most in demand")}>
          <ol className="space-y-3">
            {top.map(([id, n], i) => {
              const p = byId.get(id)!;
              return (
                <li key={id} className="flex items-center gap-3">
                  <span className="num w-5 text-sm font-extrabold text-gold">{i + 1}</span>
                  <Avatar first={p.firstName} last={p.lastName} size={32} />
                  <Link href={`/admin/participants/${id}`} className="min-w-0 flex-1 hover:underline">
                    <span className="block truncate text-sm font-bold">
                      {p.firstName} {p.lastName}
                    </span>
                    <span className="block truncate text-xs text-ink-3">{p.company}</span>
                  </Link>
                  <span className="num text-sm font-extrabold">{n}</span>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>
    </div>
  );
}
