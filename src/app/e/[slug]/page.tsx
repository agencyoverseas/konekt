"use client";

import { ButtonLink } from "@/components/ui";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";

export default function EventHome() {
  const { event, client, me, base, lang, participants, themes } = useEventCtx();
  const t = useT();
  if (!event) return null;
  const count = participants.filter((p) => p.eventId === event.id).length;
  const onboarded = me?.profileDone && me?.questionnaireDone;
  const next = !me ? `${base}/connexion` : !me.profileDone ? `${base}/profil` : !me.questionnaireDone ? `${base}/questionnaire` : `${base}/selection`;

  return (
    <div>
      <p className="kicker">{client?.name}</p>
      <h1 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight md:text-4xl">{event.title[lang]}</h1>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {event.themeIds.map((id) => (
          <span key={id} className="inline-flex h-6 items-center rounded-full bg-gold-soft px-2.5 text-xs font-bold text-forest">
            {themes.find((x) => x.id === id)?.name[lang]}
          </span>
        ))}
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 rounded-2xl border border-line bg-card px-4 text-sm">
        {[
          [t("Date", "Date"), new Date(event.date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long" })],
          [t("Lieu", "Venue"), event.venue || "—"],
          event.format === "tables"
            ? [t("Format", "Format"), t(`${event.rounds} tours de table de ${event.roundMinutes} min dès ${event.startTime}`, `${event.rounds} table rounds of ${event.roundMinutes} min from ${event.startTime}`)]
            : [t("Rendez-vous", "Meetings"), t(`${event.meetingsPerPerson} × ${event.meetingMinutes} min dès ${event.startTime}`, `${event.meetingsPerPerson} × ${event.meetingMinutes} min from ${event.startTime}`)],
          [t("Inscrits", "Registered"), String(count)],
        ].map(([k, v]) => (
          <div key={k} className="border-b border-line py-3 [&:nth-last-child(-n+2)]:border-0">
            <dt className="text-ink-3">{k}</dt>
            <dd className="mt-0.5 font-medium first-letter:uppercase">{v}</dd>
          </div>
        ))}
      </dl>

      <ol className="mt-8 space-y-4">
        {[
          [t("Ton profil", "Your profile"), t("Ce que tu cherches, ce que tu proposes. 2 minutes.", "What you look for, what you offer. 2 minutes.")],
          [t("Le questionnaire", "The questionnaire"), t("Quelques questions à choix, adaptées à ton thème.", "A few multiple-choice questions on your theme.")],
          [t("Ta sélection", "Your shortlist"), t("Les profils les plus compatibles, avec le score et les raisons.", "The most compatible profiles, with score and reasons.")],
          event.format === "tables"
            ? [t("Tes tables", "Your tables"), t(`À chaque tour, une nouvelle table de ${event.tableSize} composée par l'algo. Like mutuel = match et contacts.`, `Each round, a new table of ${event.tableSize} built by the algorithm. Mutual like = match and contacts.`)]
            : [t("Tes rendez-vous", "Your meetings"), t("Like mutuel = match. Heure et table attribuées automatiquement.", "Mutual like = match. Time and table assigned automatically.")],
        ].map(([h, d], i) => (
          <li key={h} className="grid grid-cols-[2.75rem_1fr] items-start">
            <span className="num inline-flex h-8 w-8 items-center justify-center rounded-full bg-forest text-sm font-extrabold text-gold">{i + 1}</span>
            <span>
              <span className="block font-bold">{h}</span>
              <span className="block text-sm text-ink-2">{d}</span>
            </span>
          </li>
        ))}
      </ol>

      {event.status === "draft" ? (
        <p className="mt-8 rounded-xl bg-amber px-4 py-3 text-sm font-semibold text-warn">{t("Les inscriptions ne sont pas encore ouvertes.", "Registration is not open yet.")}</p>
      ) : (
      <div className="mt-8">
        <ButtonLink href={next} size="lg" className="w-full">
          {onboarded ? t("Voir ma sélection", "See my shortlist") : me ? t("Reprendre", "Continue") : t("Je participe", "Join")}
        </ButtonLink>
        <p className="mt-3 text-xs text-ink-3">
          {t(
            "Tes coordonnées ne sont partagées qu'avec tes matchs, et seulement celles que tu choisis.",
            "Your contact details are only shared with your matches, and only those you choose."
          )}
        </p>
      </div>
      )}
    </div>
  );
}
