"use client";

import { useState } from "react";
import { Button, ButtonLink, Chip, Empty, cx } from "@/components/ui";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";

/** Après l'événement : récap des contacts (aussi envoyé par email) + mini-sondage de satisfaction. */
export default function Bilan() {
  const { event, me, base, participants, surveys, saveSurvey } = useEventCtx();
  const t = useT();
  const existing = surveys.find((s) => s.participantId === me?.id);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [useful, setUseful] = useState(existing?.useful ?? "");
  const [again, setAgain] = useState<boolean | null>(existing?.again ?? null);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [sent, setSent] = useState(Boolean(existing));

  if (!event) return null;
  if (!me) return <ButtonLink href={`${base}/connexion`}>{t("Se connecter", "Sign in")}</ButtonLink>;

  const contacts = participants.filter((p) => p.eventId === event.id && p.id !== me.id && me.likes.includes(p.id) && p.likes.includes(me.id));

  return (
    <div className="space-y-10">
      <section>
        <p className="kicker">{t("Récapitulatif", "Recap")}</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">{t("Tes contacts de la journée", "Your contacts from the day")}</h1>
        <p className="mt-1 text-sm text-ink-2">{t("Cette liste t'est aussi envoyée par email.", "This list is also sent to you by email.")}</p>
        {!contacts.length ? (
          <div className="mt-4">
            <Empty>{t("Aucun contact échangé.", "No contacts exchanged.")}</Empty>
          </div>
        ) : (
          <table className="mt-4 w-full border-t border-line text-sm">
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id} className="border-b border-line align-top">
                  <td className="py-2 pr-3">
                    <span className="block font-medium">
                      {c.firstName} {c.lastName}
                    </span>
                    <span className="block text-ink-3">{c.company}</span>
                  </td>
                  <td className="break-all py-2 text-ink-2">
                    {[c.share.email && c.email, c.share.phone && c.phone, c.share.linkedin && c.linkedin].filter(Boolean).join(" · ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <p className="kicker">{t("30 secondes", "30 seconds")}</p>
        <h2 className="mt-1 text-xl font-semibold">{t("Ton avis sur l'événement", "Your feedback")}</h2>
        {sent ? (
          <p className="mt-3 border-l-2 border-ok pl-3 text-sm">{t("Merci, ton avis a été enregistré.", "Thanks, your feedback was saved.")}</p>
        ) : (
          <div className="mt-4 space-y-5">
            <div>
              <p className="text-sm font-medium">{t("Note globale", "Overall rating")}</p>
              <div className="mt-2 flex gap-2" role="radiogroup" aria-label={t("Note sur 5", "Rating out of 5")}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    role="radio"
                    aria-checked={rating === n}
                    onClick={() => setRating(n)}
                    className={cx("num h-11 w-11 rounded-full border text-sm font-semibold", n <= rating ? "border-brand bg-brand text-brand-ink" : "border-line hover:border-ink")}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">{t("Les rencontres étaient-elles utiles ?", "Were the meetings useful?")}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {[
                  ["oui", t("Oui", "Yes")],
                  ["en-partie", t("En partie", "Partly")],
                  ["non", t("Non", "No")],
                ].map(([v, l]) => (
                  <Chip key={v} active={useful === v} onClick={() => setUseful(v)}>
                    {l}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">{t("Tu reviendrais ?", "Would you come again?")}</p>
              <div className="mt-2 flex gap-2">
                <Chip active={again === true} onClick={() => setAgain(true)}>
                  {t("Oui", "Yes")}
                </Chip>
                <Chip active={again === false} onClick={() => setAgain(false)}>
                  {t("Non", "No")}
                </Chip>
              </div>
            </div>
            <label className="block">
              <span className="text-sm font-medium">{t("Un mot pour l'organisateur (facultatif)", "A word for the organiser (optional)")}</span>
              <textarea className="mt-2 w-full rounded-xl border border-line bg-card p-3 text-sm outline-none focus:border-leaf" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
            </label>
            <Button
              size="lg"
              className="w-full"
              disabled={!rating || !useful || again === null}
              onClick={() => {
                saveSurvey({ participantId: me.id, eventId: event.id, rating, useful, again: Boolean(again), comment });
                setSent(true);
              }}
            >
              {t("Envoyer mon avis", "Send feedback")}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
