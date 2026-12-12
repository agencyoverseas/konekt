"use client";

import Link from "next/link";
import { ButtonLink, LangSwitch, Loading } from "@/components/ui";
import { useStore, useT } from "@/lib/store";

export default function Home() {
  const { ready, events, participants, lang, reset } = useStore();
  const t = useT();
  if (!ready) return <Loading />;

  return (
    <main className="mx-auto max-w-6xl px-5 py-6 md:px-8">
      <header className="flex items-center justify-between border-b-2 border-ink pb-4">
        <span className="inline-flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center bg-ink text-sm font-bold text-white">K</span>
          <span className="text-lg font-semibold tracking-tight">Konekt</span>
        </span>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-ink-3 sm:inline">{t("Prototype de démonstration", "Demo prototype")}</span>
          <LangSwitch />
        </div>
      </header>

      <section className="grid gap-8 border-b border-line py-12 md:grid-cols-12">
        <div className="md:col-span-8">
          <p className="kicker">{t("Matchmaking B2B pour événements", "B2B matchmaking for events")}</p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
            {t("Les bonnes rencontres d'affaires, planifiées avant même d'arriver.", "The right business meetings, scheduled before you arrive.")}
          </h1>
        </div>
        <ol className="space-y-3 text-sm md:col-span-4 md:pt-8">
          {[
            t("Le participant scanne le QR code et répond au questionnaire de l'événement.", "Attendees scan the QR code and answer the event questionnaire."),
            t("L'algorithme propose une sélection avec un score de compatibilité et ses raisons.", "The algorithm suggests a shortlist with a compatibility score and reasons."),
            t("Like mutuel = match. Le créneau et la table sont attribués automatiquement.", "Mutual like = match. Time slot and table are assigned automatically."),
          ].map((s, i) => (
            <li key={i} className="grid grid-cols-[2rem_1fr] border-t border-line pt-3">
              <span className="num font-semibold">0{i + 1}</span>
              <span className="text-ink-2">{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-10 py-10 md:grid-cols-2">
        <div>
          <p className="kicker">{t("Côté participant", "Attendee side")}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{t("Ouvrir un événement", "Open an event")}</h2>
          <p className="mt-1 text-sm text-ink-2">{t("Ce que voit un chef d'entreprise après avoir scanné le QR code.", "What a business owner sees after scanning the QR code.")}</p>
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {events
              .filter((e) => e.status !== "draft")
              .map((e) => (
                <li key={e.id}>
                  <Link href={`/e/${e.slug}`} className="grid grid-cols-[1fr_auto] items-center gap-4 py-4 hover:bg-paper-2">
                    <span>
                      <span className="block font-semibold">{e.title[lang]}</span>
                      <span className="block text-sm text-ink-3">
                        {new Date(e.date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" })} · {participants.filter((p) => p.eventId === e.id).length} {t("inscrits", "registered")}
                      </span>
                    </span>
                    <span aria-hidden className="text-xl">→</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
        <div>
          <p className="kicker">{t("Côté organisateur", "Organiser side")}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{t("Espace admin", "Admin area")}</h2>
          <p className="mt-1 text-sm text-ink-2">
            {t("Événements, questionnaires, check-in en direct, planning, statistiques et exports.", "Events, questionnaires, live check-in, schedule, statistics and exports.")}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/admin" size="lg">
              {t("Ouvrir l'espace admin", "Open admin area")}
            </ButtonLink>
          </div>
          <div className="mt-10 border-t border-line pt-4 text-sm text-ink-3">
            <p>{t("Données fictives : entreprises et personnes inventées pour la démonstration.", "Fictitious data: companies and people invented for the demo.")}</p>
            <button className="mt-2 underline hover:text-ink" onClick={() => reset()}>
              {t("Réinitialiser la démo", "Reset demo")}
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-line py-6 text-xs text-ink-3">Konekt · {t("un produit", "a product by")} NexusAI Agency</footer>
    </main>
  );
}
