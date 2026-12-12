"use client";

import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { ButtonLink, Stat } from "@/components/ui";
import { useStore, useT } from "@/lib/store";
import type { KEvent, Meeting, Participant } from "@/lib/types";
import { mutualPairs, schedulePool } from "@/lib/matching";

export function Overview({ event, people, schedule }: { event: KEvent; people: Participant[]; schedule: Meeting[] }) {
  const { lang } = useStore();
  const t = useT();
  const [origin, setOrigin] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- l'origine n'est connue que dans le navigateur
  useEffect(() => setOrigin(location.origin), []);
  const url = `${origin}/e/${event.slug}`;
  const present = people.filter((p) => p.checkedIn).length;
  const pairs = mutualPairs(people).length;
  const schedulable = mutualPairs(schedulePool(event, people)).length;

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          <Stat label={t("Inscrits", "Registered")} value={people.length} />
          <Stat label={t("Présents", "Present")} value={present} sub={people.length ? `${Math.round((present / people.length) * 100)} %` : undefined} />
          <Stat label={t("Matchs", "Matches")} value={pairs} sub={t("likes mutuels", "mutual likes")} />
          <Stat label={t("RDV planifiés", "Meetings booked")} value={schedule.length} sub={schedulable ? t(`${Math.round((schedule.length / schedulable) * 100)} % des matchs planifiables`, `${Math.round((schedule.length / schedulable) * 100)}% of schedulable matches`) : undefined} />
        </div>

        <div className="mt-10">
          <p className="kicker">{t("Déroulé", "Flow")}</p>
          <ol className="mt-3 grid gap-px bg-line sm:grid-cols-3">
            {[
              [t("Avant", "Before"), t("Lien et QR code diffusés. Les inscrits remplissent profil et questionnaire, swipent leur sélection.", "Link and QR code shared. Attendees fill in profile and questionnaire, swipe their shortlist.")],
              [t("Accueil", "Arrival"), t("Check-in au QR du badge. Le compteur monte, les absents sortent du planning.", "Check-in with the badge QR. Counter rises, no-shows leave the schedule.")],
              [t("Après", "After"), t("Email récap des contacts et mini-sondage. Stats et exports pour le bilan.", "Recap email of contacts and short survey. Stats and exports for the report.")],
            ].map(([h, d]) => (
              <li key={h} className="bg-paper p-4">
                <p className="font-semibold">{h}</p>
                <p className="mt-1 text-sm text-ink-2">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <aside className="lg:col-span-4">
        <div className="border border-ink p-5">
          <p className="kicker">{t("QR code de l'événement", "Event QR code")}</p>
          <p className="mt-1 text-sm text-ink-2">{t("À afficher à l'entrée et sur les invitations : il ouvre le questionnaire.", "Display at the entrance and on invitations: it opens the questionnaire.")}</p>
          <div className="mt-4 flex justify-center bg-white p-3">{origin && <QRCodeSVG value={url} size={180} level="M" />}</div>
          <p className="mt-3 break-all text-center text-xs text-ink-3">{url}</p>
          <div className="mt-4 grid gap-2">
            <ButtonLink href={`/e/${event.slug}`} variant="secondary">
              {t("Voir comme un participant", "View as attendee")}
            </ButtonLink>
            <ButtonLink href={`/admin/evenements/${event.id}/rapport?affiche=1`} variant="ghost">
              {t("Imprimer l'affiche QR", "Print QR poster")}
            </ButtonLink>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-3">{event.title[lang]}</p>
      </aside>
    </div>
  );
}
