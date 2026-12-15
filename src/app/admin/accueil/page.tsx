"use client";

import { CheckIn } from "@/components/admin/checkin";
import { Empty } from "@/components/ui";
import { useT } from "@/lib/store";
import { useAdmin } from "@/lib/use-admin";

export default function Page() {
  const { event, people, plan } = useAdmin();
  const t = useT();
  if (!event) return <Empty>{t("Aucun événement.", "No events.")}</Empty>;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t("Accueil & check-in", "Check-in desk")}</h1>
        <p className="mt-1 text-sm text-ink-2">{t("Scan du badge QR ou recherche par nom. Chaque arrivée met à jour les tables et le dashboard.", "Scan the QR badge or search by name. Each arrival updates tables and the dashboard.")}</p>
      </div>
      <CheckIn event={event} people={people} plan={plan} />
    </div>
  );
}
