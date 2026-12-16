"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { cx } from "@/components/ui";
import { daysUntil, isPast } from "@/lib/account";
import { useStore, useT } from "@/lib/store";
import { useAccount } from "@/lib/use-account";
import type { KEvent } from "@/lib/types";

/** Mes événements : à venir / passés, puis les événements ouverts aux inscriptions (« À découvrir »). */
export default function MesEvenements() {
  const { events, clients, me, lang } = useStore();
  const t = useT();
  const { day, contacts } = useAccount();
  const [tab, setTab] = useState<"next" | "past">("next");
  const mine = events.filter((e) => me[e.id]);
  const next = mine.filter((e) => !isPast(e, day)).sort((a, b) => a.date.localeCompare(b.date));
  const past = mine.filter((e) => isPast(e, day)).sort((a, b) => b.date.localeCompare(a.date));
  const discover = events.filter((e) => !me[e.id] && (e.status === "open" || e.status === "live"));
  const list = tab === "next" ? next : past;

  const Row = ({ e, joined }: { e: KEvent; joined: boolean }) => {
    const d = new Date(e.date + "T12:00:00");
    const client = clients.find((c) => c.id === e.clientId);
    const n = contacts.filter((c) => c.events.includes(e)).length;
    const href = !joined ? `/e/${e.slug}` : isPast(e, day) ? `/e/${e.slug}/bilan` : `/e/${e.slug}`;
    return (
      <Link href={href} className="glass flex items-center gap-4 rounded-2xl p-3.5">
        <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-line bg-[rgba(255,255,255,0.04)]">
          <span className="serif num text-2xl leading-none">{d.getDate()}</span>
          <span className="text-[10px] font-bold tracking-wider text-gold uppercase">{d.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { month: "short" }).replace(".", "")}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{e.title[lang]}</span>
          <span className="block truncate text-xs text-ink-3">
            {client?.shortName} · {e.venue || "—"}
          </span>
          <span className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-bold">
            {e.status === "live" && <span className="rounded-full bg-mint px-2 py-0.5 text-mint">{t("En direct", "Live")}</span>}
            {joined && !isPast(e, day) && e.status !== "live" && (
              <span className="rounded-full border border-line px-2 py-0.5 text-ink-2">{t(`Dans ${daysUntil(e.date, day)} jours`, `In ${daysUntil(e.date, day)} days`)}</span>
            )}
            {joined && isPast(e, day) && <span className="rounded-full bg-mint px-2 py-0.5 text-mint">{t(`${n} contacts`, `${n} contacts`)}</span>}
            {!joined && <span className="rounded-full bg-gold-soft px-2 py-0.5 text-gold">{t("Inscriptions ouvertes", "Registration open")}</span>}
          </span>
        </span>
        <Icon name="chevron" className="h-4 w-4 shrink-0 text-ink-3" />
      </Link>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/moi" className="inline-flex items-center gap-1 text-sm text-ink-3 hover:text-ink">
          <Icon name="back" className="h-4 w-4" /> {t("Accueil", "Home")}
        </Link>
        <h1 className="mt-2">{t("Mes événements", "My events")}</h1>
      </div>
      <div className="glass inline-flex rounded-full p-1 text-sm font-bold" role="tablist">
        {(
          [
            ["next", t(`À venir (${next.length})`, `Upcoming (${next.length})`)],
            ["past", t(`Passés (${past.length})`, `Past (${past.length})`)],
          ] as const
        ).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cx("h-9 rounded-full px-4", tab === k ? "bg-gradient-to-b from-[#ecd49a] to-[#b8954f] text-[#17120a]" : "text-ink-2")}>
            {label}
          </button>
        ))}
      </div>
      <ul className="space-y-2.5">
        {list.length ? list.map((e) => <li key={e.id}><Row e={e} joined /></li>) : <li className="text-sm text-ink-3">{t("Aucun événement.", "No events.")}</li>}
      </ul>

      <section>
        <h2 className="flex items-center gap-2 font-bold">
          <Icon name="spark" className="h-4 w-4 text-gold" /> {t("À découvrir", "Discover")}
        </h2>
        <p className="mt-1 text-sm text-ink-3">{t("Les prochains événements ouverts aux inscriptions.", "Upcoming events open for registration.")}</p>
        <ul className="mt-3 space-y-2.5">
          {discover.length ? (
            discover.map((e) => (
              <li key={e.id}>
                <Row e={e} joined={false} />
              </li>
            ))
          ) : (
            <li className="glass rounded-2xl p-4 text-sm text-ink-3">{t("Tu es déjà inscrit à tous les événements ouverts. Les prochains apparaîtront ici.", "You're already registered for every open event. New ones will show up here.")}</li>
          )}
        </ul>
      </section>
    </div>
  );
}
