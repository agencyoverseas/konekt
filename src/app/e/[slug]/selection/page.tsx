"use client";

import { useMemo, useRef, useState } from "react";
import { Button, ButtonLink, Empty, ScoreBadge, cx } from "@/components/ui";
import { IconHeart, IconX } from "@/components/icons";
import { Initials } from "@/components/initials";
import { NEEDS, SECTORS, SIZES, labelOf } from "@/lib/catalog";
import { suggestions } from "@/lib/matching";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";
import type { Participant } from "@/lib/types";

const SWIPE_THRESHOLD = 110;

export default function Selection() {
  const { event, me, base, lang, participants, like, pass, upsertParticipant } = useEventCtx();
  const t = useT();
  const [matchWith, setMatchWith] = useState<Participant | null>(null);
  const [dx, setDx] = useState(0);
  const start = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const list = useMemo(() => (event && me ? suggestions(me, participants, event, lang, 15) : []), [event, me, participants, lang]);

  if (!event) return null;
  if (!me?.profileDone || !me.questionnaireDone)
    return (
      <div>
        <h1 className="text-2xl font-extrabold">{t("Termine ton inscription", "Finish signing up")}</h1>
        <ButtonLink href={base} className="mt-4">
          {t("Continuer", "Continue")}
        </ButtonLink>
      </div>
    );

  const seen = new Set([...me.likes, ...me.passes]);
  const queue = list.filter((m) => !seen.has(m.id));
  const current = queue[0];
  const person = current ? participants.find((p) => p.id === current.id) : undefined;
  const done = list.length - queue.length;

  function decide(liked: boolean) {
    if (!current || !person) return;
    setDx(0);
    if (liked) {
      if (like(event!.id, current.id)) setMatchWith(person);
    } else pass(event!.id, current.id);
  }

  const onDown = (e: React.PointerEvent) => {
    start.current = e.clientX;
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (start.current !== null) setDx(e.clientX - start.current);
  };
  const onUp = () => {
    if (start.current === null) return;
    start.current = null;
    setDragging(false);
    if (dx > SWIPE_THRESHOLD) decide(true);
    else if (dx < -SWIPE_THRESHOLD) decide(false);
    else setDx(0);
  };

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight">{t("Ta sélection", "Your shortlist")}</h1>
        <span className="num text-sm text-ink-3">
          {Math.min(done + 1, list.length)}/{list.length}
        </span>
      </div>
      <p className="mt-1 text-sm text-ink-2">{t("Glisse à droite si la rencontre t'intéresse, à gauche sinon.", "Swipe right if you want to meet, left if not.")}</p>

      {!current || !person ? (
        <div className="mt-6 space-y-3">
          <Empty>{t("Tu as vu toute ta sélection. Tes matchs t'attendent.", "You've seen your whole shortlist. Your matches are waiting.")}</Empty>
          <div className="grid grid-cols-2 gap-3">
            <ButtonLink href={`${base}/matchs`}>{t("Voir mes matchs", "See my matches")}</ButtonLink>
            <Button variant="secondary" disabled={!me.passes.length} onClick={() => upsertParticipant({ ...me, passes: [] })}>
              {t("Revoir les profils passés", "Review skipped profiles")}
            </Button>
          </div>
        </div>
      ) : (
        <>
          <article
            className="relative mt-6 touch-pan-y select-none overflow-hidden rounded-3xl border border-line bg-card shadow-[0_8px_24px_-12px_rgba(15,61,46,0.25)]"
            style={{ transform: `translateX(${dx}px) rotate(${dx / 40}deg)`, transition: dragging ? "none" : "transform 150ms" }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            aria-label={`${person.firstName} ${person.lastName}, ${person.company}`}
          >
            <div
              className={cx("pointer-events-none absolute right-4 top-4 rounded-full border-2 px-3 py-1 text-sm font-extrabold uppercase", dx > 40 ? "border-leaf bg-mint text-forest" : "hidden")}
            >
              {t("Intéressé", "Interested")}
            </div>
            <div className={cx("pointer-events-none absolute left-4 top-4 rounded-full border-2 px-3 py-1 text-sm font-extrabold uppercase", dx < -40 ? "border-bad/50 bg-rose text-bad" : "hidden")}>
              {t("Passer", "Skip")}
            </div>

            <header className="flex items-start gap-4 border-b border-line bg-paper/60 p-5">
              <Initials first={person.firstName} last={person.lastName} size="lg" />
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-semibold leading-tight">
                  {person.firstName} {person.lastName}
                </h2>
                <p className="text-sm text-ink-2">{person.role}</p>
                <p className="mt-1 font-medium">{person.company}</p>
                <p className="text-xs text-ink-3">
                  {labelOf(SECTORS, person.sector, lang)} · {labelOf(SIZES, person.size, lang)}
                </p>
              </div>
              <ScoreBadge score={current.score} />
            </header>

            <section className="border-b border-line p-5">
              <p className="kicker">{t("Pourquoi ce profil", "Why this profile")}</p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {current.reasons.length ? (
                  current.reasons.map((r) => (
                    <li key={r} className="grid grid-cols-[1rem_1fr]">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-gold" aria-hidden />
                      <span>{r}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-ink-3">{t("Profil complémentaire au tien.", "A profile that complements yours.")}</li>
                )}
              </ul>
            </section>

            <section className="grid grid-cols-2 divide-x divide-line">
              {(
                [
                  ["offering", t("Propose", "Offers")],
                  ["seeking", t("Cherche", "Looking for")],
                ] as const
              ).map(([k, label]) => (
                <div key={k} className="p-5">
                  <p className="kicker">{label}</p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {person[k].map((n) => (
                      <li key={n} className={cx(k === "offering" && me.seeking.includes(n) && "font-semibold text-brand", k === "seeking" && me.offering.includes(n) && "font-semibold text-brand")}>
                        {labelOf(NEEDS, n, lang)}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          </article>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button variant="secondary" size="lg" onClick={() => decide(false)} aria-label={t("Passer", "Skip")}>
              <IconX /> {t("Passer", "Skip")}
            </Button>
            <Button size="lg" onClick={() => decide(true)} aria-label={t("Je veux le rencontrer", "I want to meet")}>
              <IconHeart /> {t("Rencontrer", "Meet")}
            </Button>
          </div>
        </>
      )}

      {matchWith && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-forest/70 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="match-title">
          <div className="pop w-full max-w-md rounded-3xl border-t-4 border-gold bg-card p-6">
            <p className="kicker">{t("Like mutuel", "Mutual like")}</p>
            <h2 id="match-title" className="mt-1 text-3xl font-bold tracking-tight">
              {t("C'est un match", "It's a match")}
            </h2>
            <div className="mt-5 flex items-center gap-3">
              <Initials first={me.firstName} last={me.lastName} size="lg" muted />
              <span className="text-gold">
                <IconHeart filled className="h-7 w-7" />
              </span>
              <Initials first={matchWith.firstName} last={matchWith.lastName} size="lg" />
            </div>
            <p className="mt-4 text-sm text-ink-2">
              {t(
                event.format === "tables"
                  ? `${matchWith.firstName} (${matchWith.company}) veut aussi te rencontrer. Ses coordonnées sont dans tes matchs ; l'algo en tient compte quand il compose les tables.`
                  : `${matchWith.firstName} (${matchWith.company}) veut aussi te rencontrer. Votre créneau et votre table sont attribués automatiquement dans ton programme.`,
                event.format === "tables"
                  ? `${matchWith.firstName} (${matchWith.company}) wants to meet you too. Their contact is in your matches; the algorithm takes it into account when building tables.`
                  : `${matchWith.firstName} (${matchWith.company}) wants to meet you too. Your time slot and table are assigned automatically in your schedule.`
              )}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setMatchWith(null)}>
                {t("Continuer", "Keep going")}
              </Button>
              <ButtonLink href={`${base}/matchs`}>{t("Voir mes matchs", "See my matches")}</ButtonLink>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
