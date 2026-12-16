"use client";

import { useRouteParam } from "@/lib/route-param";
import { QRCodeSVG } from "qrcode.react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { computeStats } from "@/components/admin/stats";
import { BrandScope, Button, Loading, Logo } from "@/components/ui";
import { NEEDS, SECTORS, labelOf } from "@/lib/catalog";
import { buildSchedule } from "@/lib/matching";
import { useStore, useT } from "@/lib/store";
import { BASE } from "@/lib/base";

/*
  Rapport PDF et affiche QR : une page pensée pour l'impression.
  « Imprimer » ouvre la boîte du navigateur, qui propose « Enregistrer en PDF ».
  (Génération PDF côté serveur possible en V1 si la CCI veut un envoi automatique.)
*/
function Report() {
  const id = useRouteParam("id", "evenements");
  const poster = useSearchParams().get("affiche") === "1";
  const { events, clients, participants, surveys, lang } = useStore();
  const t = useT();
  const [origin, setOrigin] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- l'origine n'est connue que dans le navigateur
  useEffect(() => setOrigin(location.origin), []);
  const event = events.find((e) => e.id === id);
  const people = useMemo(() => participants.filter((p) => p.eventId === id), [participants, id]);
  const schedule = useMemo(() => (event && event.format === "one-to-one" ? buildSchedule(event, people) : []), [event, people]);
  if (!event) return <p>{t("Événement introuvable.", "Event not found.")}</p>;
  const client = clients.find((c) => c.id === event.clientId);
  const s = computeStats(event, people, schedule);
  const sv = surveys.filter((x) => x.eventId === event.id);

  const printBtn = (
    <div className="no-print mb-6 flex gap-3">
      <Button onClick={() => window.print()}>{t("Imprimer / Enregistrer en PDF", "Print / Save as PDF")}</Button>
      <Button variant="ghost" onClick={() => history.back()}>
        {t("Retour", "Back")}
      </Button>
    </div>
  );

  if (poster)
    return (
      <BrandScope client={client}>
        {printBtn}
        <div className="mx-auto flex max-w-[180mm] flex-col items-center border-t-8 border-brand px-8 py-12 text-center">
          <Logo client={client} />
          <h1 className="mt-10 text-5xl font-bold leading-tight tracking-tight">{event.title[lang]}</h1>
          <p className="mt-4 text-xl text-ink-2">{t("Scannez pour trouver vos rendez-vous d'affaires", "Scan to find your business meetings")}</p>
          <div className="mt-10 bg-white p-4">{origin && <QRCodeSVG value={`${origin}${BASE}/e/${event.slug}/`} size={320} level="M" />}</div>
          <p className="mt-6 text-lg">{`${origin.replace(/^https?:\/\//, "")}/e/${event.slug}`}</p>
          <ol className="mt-10 grid w-full grid-cols-3 gap-6 border-t border-line pt-6 text-left">
            {[t("Scannez", "Scan"), t("Répondez", "Answer"), t("Rencontrez", "Meet")].map((x, i) => (
              <li key={x}>
                <span className="num text-3xl font-semibold text-brand">{i + 1}</span>
                <p className="text-lg font-semibold">{x}</p>
              </li>
            ))}
          </ol>
        </div>
      </BrandScope>
    );

  return (
    <BrandScope client={client}>
      {printBtn}
      <article className="mx-auto max-w-[190mm] text-sm">
        <header className="flex items-start justify-between border-b border-line pb-4">
          <div>
            <p className="kicker">{t("Bilan d'événement", "Event report")}</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">{event.title[lang]}</h1>
            <p className="mt-1 text-ink-2">
              {new Date(event.date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" })} · {event.venue}
            </p>
          </div>
          <Logo client={client} />
        </header>

        <section className="mt-6 grid grid-cols-3 gap-px bg-line">
          {[
            [t("Inscrits", "Registered"), people.length],
            [t("Présents", "Present"), `${s.present} (${people.length ? Math.round((s.present / people.length) * 100) : 0} %)`],
            [t("Matchs mutuels", "Mutual matches"), s.pairs],
            event.format === "tables" ? [t("Rencontres en table", "Table encounters"), s.encounters] : [t("RDV planifiés", "Meetings booked"), `${s.meetings} (${s.meetingRate} %)`],
            [t("Personnes avec ≥ 1 match", "People with ≥ 1 match"), s.withMatch],
            [t("Satisfaction", "Satisfaction"), sv.length ? `${(sv.reduce((a, b) => a + b.rating, 0) / sv.length).toFixed(1)} / 5 (${sv.length})` : "—"],
          ].map(([k, v]) => (
            <div key={String(k)} className="bg-paper p-3">
              <p className="kicker">{k}</p>
              <p className="num mt-1 text-2xl font-semibold">{v}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 grid grid-cols-3 gap-6">
          {[
            [t("Secteurs", "Sectors"), s.sectors.map(([k, v]) => [labelOf(SECTORS, k, lang), v] as const)],
            [t("Besoins les plus cherchés", "Most sought needs"), s.seeking.slice(0, 8).map(([k, v]) => [labelOf(NEEDS, k, lang), v] as const)],
            [t("Offres les plus proposées", "Most offered"), s.offering.slice(0, 8).map(([k, v]) => [labelOf(NEEDS, k, lang), v] as const)],
          ].map(([title, rows]) => (
            <div key={String(title)}>
              <h2 className="kicker border-b border-line pb-1">{title as string}</h2>
              <table className="mt-1 w-full">
                <tbody>
                  {(rows as readonly (readonly [string, number])[]).map(([k, v]) => (
                    <tr key={k} className="border-b border-line">
                      <td className="py-1 pr-2">{k}</td>
                      <td className="num py-1 text-right">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </section>

        <footer className="mt-10 border-t border-line pt-3 text-xs text-ink-3">
          {t("Généré par Konekt by NexusAI Agency le", "Generated by Konekt by NexusAI Agency on")} {new Date().toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB")}.{" "}
          {t("Données de démonstration fictives.", "Fictitious demo data.")}
        </footer>
      </article>
    </BrandScope>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Report />
    </Suspense>
  );
}
