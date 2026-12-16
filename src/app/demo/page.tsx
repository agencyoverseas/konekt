"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { ButtonLink, KonektMark, LangSwitch, Loading } from "@/components/ui";
import { useStore, useT } from "@/lib/store";
import { asset } from "@/lib/base";

/** Page d'accueil de la démo : deux portes d'entrée (participant / organisateur) et le mode d'emploi de la démo connectée. */
export default function Home() {
  const { ready, events, participants, lang, reset } = useStore();
  const t = useT();
  if (!ready) return <Loading />;
  const main = events.find((e) => e.status === "live") ?? events[0];

  return (
    <main className="min-h-dvh">
      <section className="bg-forest text-white">
        <div className="mx-auto max-w-6xl px-5 pt-6 pb-14 md:px-8">
          <header className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2.5">
              <KonektMark size={34} />
              <span className="text-lg font-extrabold tracking-tight">Konekt</span>
            </span>
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-forest-ink/70 sm:inline">{t("Prototype de démonstration", "Demo prototype")}</span>
              <LangSwitch dark />
            </div>
          </header>
          <div className="mt-14 grid gap-10 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="text-xs font-bold tracking-[0.12em] text-gold uppercase">{t("Rencontres d'affaires pour événements", "Business matchmaking for events")}</p>
              <h1 className="mt-4 text-4xl leading-[1.05] font-extrabold tracking-tight md:text-6xl">
                {t("Les bonnes personnes, à la bonne table.", "The right people, at the right table.")}
              </h1>
              <p className="mt-5 max-w-xl text-forest-ink/85">
                {t(
                  "Questionnaire par thème, sélection compatible, like mutuel, tables de groupe composées par l'algorithme. Et un dashboard qui suit tout en direct.",
                  "Themed questionnaire, compatible shortlist, mutual likes, group tables built by the algorithm. And a dashboard that follows everything live."
                )}
              </p>
            </div>
            <ol className="space-y-3 text-sm md:col-span-5 md:pt-4">
              {[
                t("Le participant scanne le QR code et répond au questionnaire de son thème.", "Attendees scan the QR code and answer their theme's questionnaire."),
                t("L'algorithme propose des profils compatibles, avec un score et ses raisons.", "The algorithm suggests compatible profiles, with a score and reasons."),
                t("Le jour J, chacun reçoit sa table à chaque tour. L'organisateur suit tout sur le dashboard.", "On the day, everyone gets their table each round. The organiser follows it all on the dashboard."),
              ].map((s, i) => (
                <li key={i} className="flex gap-3 rounded-2xl bg-white/6 p-4">
                  <span className="num inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-extrabold text-forest">{i + 1}</span>
                  <span className="text-forest-ink/90">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-5 py-10 md:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-3xl border border-line bg-card p-6">
            <p className="kicker">{t("Côté participant", "Attendee side")}</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">{t("Appli participant (téléphone)", "Attendee app (phone)")}</h2>
            <p className="mt-1 text-sm text-ink-2">{t("Ce que voit un chef d'entreprise après avoir scanné le QR code.", "What a business owner sees after scanning the QR code.")}</p>
            <ul className="mt-5 space-y-2">
              {events
                .filter((e) => e.status !== "draft")
                .map((e) => (
                  <li key={e.id}>
                    <Link href={`/e/${e.slug}`} className="flex items-center gap-4 rounded-2xl bg-paper px-4 py-3 hover:bg-paper-2">
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{e.title[lang]}</span>
                        <span className="block text-sm text-ink-3">
                          {new Date(e.date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" })} · {participants.filter((p) => p.eventId === e.id).length} {t("inscrits", "registered")}
                        </span>
                      </span>
                      <Icon name="arrow" className="h-5 w-5 text-leaf" />
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
          <section className="rounded-3xl border border-line bg-card p-6">
            <p className="kicker">{t("Côté organisateur", "Organiser side")}</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">{t("Dashboard & admin", "Dashboard & admin")}</h2>
            <p className="mt-1 text-sm text-ink-2">{t("Accueil, tables et plan de salle, participants, matchs, questionnaires par thème, emails et rapports.", "Check-in, tables and floor plan, attendees, matches, themed questionnaires, emails and reports.")}</p>
            <ButtonLink href="/admin" variant="forest" size="lg" className="mt-5 w-full">
              {t("Ouvrir le dashboard", "Open the dashboard")}
            </ButtonLink>
          </section>
        </div>

        <section className="rounded-3xl bg-gold-soft p-6">
          <h2 className="text-lg font-extrabold tracking-tight">{t("Démo connectée : comment la montrer", "Connected demo: how to show it")}</h2>
          <ol className="mt-3 grid gap-3 text-sm text-ink-2 md:grid-cols-3">
            <li>
              <strong className="text-ink">1.</strong> {t("Ouvre le dashboard dans un onglet, et l'appli participant dans un autre (ou une fenêtre téléphone).", "Open the dashboard in one tab and the attendee app in another (or a phone-sized window).")}
            </li>
            <li>
              <strong className="text-ink">2.</strong> {t("Dans l'appli, « Entrer avec un profil déjà rempli », puis like des profils : les matchs arrivent sur le dashboard.", "In the app, 'Enter with a pre-filled profile', then like profiles: matches show up on the dashboard.")}
            </li>
            <li>
              <strong className="text-ink">3.</strong> {t("Sur le dashboard, « Lancer le scénario » joue la soirée : arrivées, matchs, tours de tables, sondage.", "On the dashboard, 'Run scenario' plays the evening: arrivals, matches, table rounds, survey.")}
            </li>
          </ol>
          {main && (
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={asset("/admin/")} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-bold text-white">
                {t("Dashboard (nouvel onglet)", "Dashboard (new tab)")} <Icon name="external" className="h-4 w-4" />
              </a>
              <a href={asset(`/e/${main.slug}/`)} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl border border-forest/20 bg-card px-4 text-sm font-bold">
                {t("Appli participant (nouvel onglet)", "Attendee app (new tab)")} <Icon name="external" className="h-4 w-4" />
              </a>
            </div>
          )}
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-3">
          <span>
            Konekt · {t("un produit", "a product by")} NexusAI Agency · {t("Données fictives : entreprises et personnes inventées pour la démonstration.", "Fictitious data: companies and people invented for the demo.")}
          </span>
          <button className="underline hover:text-ink" onClick={() => reset()}>
            {t("Réinitialiser la démo", "Reset demo")}
          </button>
        </footer>
      </div>
    </main>
  );
}
