"use client";

import { Settings } from "@/components/admin/settings";
import { WhiteLabel } from "@/components/admin/white-label";
import { Button, Card, Empty } from "@/components/ui";
import { useT } from "@/lib/store";
import { useAdmin } from "@/lib/use-admin";

export default function Page() {
  const { event, visibleThemes, role, reset } = useAdmin();
  const t = useT();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t("Réglages", "Settings")}</h1>
        <p className="mt-1 text-sm text-ink-2">{t("Événement courant, format des rencontres, thèmes et marque blanche.", "Current event, meeting format, themes and white label.")}</p>
      </div>
      {event ? <Settings key={event.id} event={event} themes={visibleThemes} /> : <Empty>{t("Aucun événement.", "No events.")}</Empty>}
      {role === "superadmin" && <WhiteLabel />}
      <Card title={t("Données de démonstration", "Demo data")}>
        <p className="text-sm text-ink-2">{t("Remet la démo à zéro : 120 participants, plan de tables préparé, matchs de départ.", "Resets the demo: 120 attendees, prepared table plan, starting matches.")}</p>
        <Button
          variant="danger"
          className="mt-3"
          onClick={() => {
            if (window.confirm(t("Réinitialiser toutes les données de démo ?", "Reset all demo data?"))) reset();
          }}
        >
          {t("Réinitialiser la démo", "Reset demo")}
        </Button>
      </Card>
    </div>
  );
}
