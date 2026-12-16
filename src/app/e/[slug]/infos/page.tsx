"use client";

import { Icon } from "@/components/icons";
import { addMinutes } from "@/lib/matching";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";

/** Aide / infos pratiques : lieu et accès, horaires, contact de l'organisateur, FAQ courte. */
export default function Infos() {
  const { event, client, lang } = useEventCtx();
  const t = useT();
  if (!event) return null;
  const end = event.format === "tables" ? addMinutes(event.startTime, event.rounds * event.roundMinutes) : addMinutes(event.startTime, event.meetingsPerPerson * (event.meetingMinutes + event.breakMinutes));
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue}, Saint-Martin`)}`;
  const phone = client?.contactPhone?.replace(/[^\d+]/g, "");
  const faq: [string, string][] = [
    [t("Comment sont choisis mes profils ?", "How are my profiles picked?"), t("L'algorithme croise ce que tu cherches avec ce que les autres proposent, puis tes réponses au questionnaire. Le score % et les raisons sont affichés sur chaque carte.", "The algorithm matches what you look for with what others offer, then your questionnaire answers. The % score and reasons appear on each card.")],
    [t("Qui voit mes coordonnées ?", "Who sees my contact details?"), t("Seulement tes matchs (like des deux côtés) et les personnes dont tu scannes le badge, et seulement ce que tu as coché dans ton profil.", "Only your matches (mutual like) and people whose badge you scan, and only what you ticked in your profile.")],
    [t("Je ne trouve pas ma table", "I can't find my table"), t("Ouvre « Ma table » depuis l'accueil : numéro, plan de la zone et voisins. Sinon, demande à l'accueil.", "Open 'My table' from home: number, zone map and neighbours. Otherwise, ask at the desk.")],
    [t("Je suis en retard", "I'm running late"), t("Présente ton badge à l'accueil en arrivant : l'algo te place au tour suivant.", "Show your badge at the desk when you arrive: the algorithm seats you in the next round.")],
    [t("Comment installer l'app ?", "How do I install the app?"), t("Sur iPhone : Partager puis « Sur l'écran d'accueil ». Sur Android : menu du navigateur puis « Installer l'application ».", "On iPhone: Share then 'Add to Home Screen'. On Android: browser menu then 'Install app'.")],
  ];
  return (
    <div className="space-y-5">
      <h1>{t("Infos pratiques", "Practical info")}</h1>
      <section className="glass rounded-3xl p-5">
        <ul className="space-y-4 text-sm">
          <li className="flex gap-3">
            <Icon name="calendar" className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <span>
              <span className="block font-semibold first-letter:uppercase">{new Date(event.date + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
              <span className="text-ink-2">
                {event.startTime} → {end} ·{" "}
                {event.format === "tables" ? t(`${event.rounds} tours de ${event.roundMinutes} min`, `${event.rounds} rounds of ${event.roundMinutes} min`) : t(`${event.meetingsPerPerson} RDV de ${event.meetingMinutes} min`, `${event.meetingsPerPerson} meetings of ${event.meetingMinutes} min`)}
              </span>
            </span>
          </li>
          <li className="flex gap-3">
            <Icon name="pin" className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <span>
              <span className="block font-semibold">{event.venue || "—"}</span>
              <a href={maps} target="_blank" rel="noreferrer" className="text-mint underline">
                {t("Itinéraire", "Directions")}
              </a>
            </span>
          </li>
        </ul>
      </section>

      <section className="glass rounded-3xl p-5">
        <h2 className="font-bold">{t("Contacter l'organisateur", "Contact the organiser")}</h2>
        <p className="mt-1 text-sm text-ink-2">{client?.name}</p>
        <div className="mt-3 grid grid-cols-3 gap-2.5 text-sm font-semibold">
          <a className={`glass flex h-12 items-center justify-center gap-1.5 rounded-xl ${phone ? "" : "pointer-events-none opacity-40"}`} href={phone ? `tel:${phone}` : undefined}>
            <Icon name="phone" className="h-4 w-4" /> {t("Appeler", "Call")}
          </a>
          <a className={`glass flex h-12 items-center justify-center rounded-xl ${phone ? "" : "pointer-events-none opacity-40"}`} href={phone ? `https://wa.me/${phone.replace("+", "")}` : undefined} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          <a className={`glass flex h-12 items-center justify-center gap-1.5 rounded-xl ${client?.contactEmail ? "" : "pointer-events-none opacity-40"}`} href={client?.contactEmail ? `mailto:${client.contactEmail}` : undefined}>
            <Icon name="mail" className="h-4 w-4" /> Email
          </a>
        </div>
        {client?.contactEmail?.endsWith(".example") && <p className="mt-2 text-xs text-ink-3">{t("Coordonnées fictives de démonstration.", "Demo contact details.")}</p>}
      </section>

      <section>
        <h2 className="font-bold">{t("Questions fréquentes", "FAQ")}</h2>
        <div className="mt-3 space-y-2">
          {faq.map(([q, a]) => (
            <details key={q} className="glass group rounded-2xl px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
                {q}
                <Icon name="chevron" className="h-4 w-4 shrink-0 text-ink-3 transition-transform group-open:rotate-90" />
              </summary>
              <p className="mt-2 text-sm text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
