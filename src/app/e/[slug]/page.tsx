"use client";

import { ButtonLink } from "@/components/ui";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";

export default function EventHome() {
  const { event, client, me, base, lang, participants } = useEventCtx();
  const t = useT();
  if (!event) return null;
  const count = participants.filter((p) => p.eventId === event.id).length;
  const onboarded = me?.profileDone && me?.questionnaireDone;
  const next = !me ? `${base}/connexion` : !me.profileDone ? `${base}/profil` : !me.questionnaireDone ? `${base}/questionnaire` : `${base}/selection`;

  return (
    <div>
      <p className="kicker">{client?.name}</p>
      <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight md:text-4xl">{event.title[lang]}</h1>
      <dl className="mt-6 grid grid-cols-2 gap-x-6 border-t-2 border-ink text-sm">
        {[
          [t("Date", "Date"), new Date(event.date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long" })],
          [t("Lieu", "Venue"), event.venue || "—"],
          [t("Rendez-vous", "Meetings"), t(`${event.meetingsPerPerson} × ${event.meetingMinutes} min dès ${event.startTime}`, `${event.meetingsPerPerson} × ${event.meetingMinutes} min from ${event.startTime}`)],
          [t("Inscrits", "Registered"), String(count)],
        ].map(([k, v]) => (
          <div key={k} className="border-b border-line py-3">
            <dt className="text-ink-3">{k}</dt>
            <dd className="mt-0.5 font-medium first-letter:uppercase">{v}</dd>
          </div>
        ))}
      </dl>

      <ol className="mt-8 space-y-4">
        {[
          [t("Ton profil", "Your profile"), t("Ce que tu cherches, ce que tu proposes. 2 minutes.", "What you look for, what you offer. 2 minutes.")],
          [t("Le questionnaire", "The questionnaire"), t(`${event.questions.length} questions à choix, adaptées au thème.`, `${event.questions.length} multiple-choice questions on the theme.`)],
          [t("Ta sélection", "Your shortlist"), t("Les profils les plus compatibles, avec le score et les raisons.", "The most compatible profiles, with score and reasons.")],
          [t("Tes rendez-vous", "Your meetings"), t("Like mutuel = match. Heure et table attribuées automatiquement.", "Mutual like = match. Time and table assigned automatically.")],
        ].map(([h, d], i) => (
          <li key={h} className="grid grid-cols-[2.5rem_1fr]">
            <span className="num text-2xl font-semibold text-brand">{i + 1}</span>
            <span>
              <span className="block font-semibold">{h}</span>
              <span className="block text-sm text-ink-2">{d}</span>
            </span>
          </li>
        ))}
      </ol>

      {event.status === "draft" ? (
        <p className="mt-8 border-l-2 border-warn pl-3 text-sm">{t("Les inscriptions ne sont pas encore ouvertes.", "Registration is not open yet.")}</p>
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
