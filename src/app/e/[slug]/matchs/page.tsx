"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ButtonLink, Empty, ScoreBadge } from "@/components/ui";
import { Initials } from "@/components/initials";
import { buildSchedule, compatibility } from "@/lib/matching";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";

export default function Matchs() {
  const { event, me, base, lang, participants } = useEventCtx();
  const t = useT();

  const people = useMemo(() => participants.filter((p) => p.eventId === event?.id), [participants, event]);
  const schedule = useMemo(() => (event ? buildSchedule(event, people) : []), [event, people]);

  if (!event) return null;
  if (!me)
    return (
      <ButtonLink href={`${base}/connexion`}>{t("Se connecter", "Sign in")}</ButtonLink>
    );

  const matches = people
    .filter((p) => p.id !== me.id && me.likes.includes(p.id) && p.likes.includes(me.id))
    .map((p) => ({ p, c: compatibility(me, p, event, lang), m: schedule.find((x) => (x.a === me.id && x.b === p.id) || (x.b === me.id && x.a === p.id)) }))
    .sort((a, b) => b.c.score - a.c.score);
  // Pendant l'événement, seuls les présents sont planifiés : un participant pas encore pointé attend son arrivée.
  const waitingCheckIn = event.status === "live" && !me.checkedIn;
  const pending = me.likes.filter((id) => !matches.some((m) => m.p.id === id)).length;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{t("Tes matchs", "Your matches")}</h1>
      <p className="mt-1 text-sm text-ink-2">
        {matches.length} {t("match(s)", "match(es)")} · {pending} {t("en attente de réponse", "awaiting reply")}
      </p>

      {!matches.length ? (
        <div className="mt-6">
          <Empty>{t("Pas encore de match. Continue ta sélection.", "No match yet. Keep going through your shortlist.")}</Empty>
          <ButtonLink href={`${base}/selection`} className="mt-3 w-full">
            {t("Ma sélection", "My shortlist")}
          </ButtonLink>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {matches.map(({ p, c, m }) => (
            <li key={p.id} className="py-4">
              <div className="flex items-start gap-3">
                <Initials first={p.firstName} last={p.lastName} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-tight">
                    {p.firstName} {p.lastName}
                  </p>
                  <p className="text-sm text-ink-2">
                    {p.role} · {p.company}
                  </p>
                </div>
                <ScoreBadge score={c.score} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div className="border-l-2 border-brand pl-3">
                  <p className="kicker">{t("Rendez-vous", "Meeting")}</p>
                  {m ? (
                    <p className="mt-0.5 font-semibold">
                      {m.time} · {t("table", "table")} {m.table}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-ink-3">
                      {waitingCheckIn
                        ? t("Attribué dès ton arrivée à l'accueil", "Assigned once you check in")
                        : t("Planning complet : à caler sur place", "Schedule full: arrange on site")}
                    </p>
                  )}
                </div>
                <div className="border-l-2 border-line pl-3">
                  <p className="kicker">{t("Contact partagé", "Shared contact")}</p>
                  <ul className="mt-0.5 space-y-0.5 break-all">
                    {p.share.email && (
                      <li>
                        <a className="underline" href={`mailto:${p.email}`}>
                          {p.email}
                        </a>
                      </li>
                    )}
                    {p.share.phone && p.phone && <li className="num">{p.phone}</li>}
                    {p.share.linkedin && p.linkedin && <li>{p.linkedin}</li>}
                    {!p.share.email && !p.share.phone && !p.share.linkedin && <li className="text-ink-3">{t("Rien de partagé", "Nothing shared")}</li>}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-6 text-xs text-ink-3">
        {t("Tu choisis ce que tes matchs voient de toi dans", "You choose what your matches see in")}{" "}
        <Link href={`${base}/profil`} className="underline">
          {t("ton profil", "your profile")}
        </Link>
        .
      </p>
    </div>
  );
}
