"use client";

import { Stats } from "@/components/admin/stats";
import { ButtonLink, Card, Empty } from "@/components/ui";
import { useT } from "@/lib/store";
import { useAdmin } from "@/lib/use-admin";

export default function Page() {
  const { event, people, schedule } = useAdmin();
  const t = useT();
  if (!event) return <Empty>{t("Aucun événement.", "No events.")}</Empty>;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t("Rapports", "Reports")}</h1>
          <p className="mt-1 text-sm text-ink-2">{t("Bilan chiffré pour la CCI et ses partenaires, exportable en PDF.", "Figures for the CCI and its partners, exportable as PDF.")}</p>
        </div>
        <div className="flex gap-2">
          <ButtonLink variant="forest" href={`/admin/evenements/${event.id}/rapport`}>
            {t("Rapport imprimable (PDF)", "Printable report (PDF)")}
          </ButtonLink>
          <ButtonLink variant="secondary" href={`/admin/evenements/${event.id}/rapport?affiche=1`}>
            {t("Affiche QR", "QR poster")}
          </ButtonLink>
        </div>
      </div>
      <Card>
        <Stats event={event} people={people} schedule={schedule} />
      </Card>
    </div>
  );
}
