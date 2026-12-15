"use client";

import { Participants } from "@/components/admin/participants";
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
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t("Participants", "Attendees")}</h1>
        <p className="mt-1 text-sm text-ink-2">{t("Clique un participant pour ouvrir sa fiche complète.", "Click an attendee to open their full record.")}</p>
      </div>
      <Participants event={event} people={people} plan={plan} />
    </div>
  );
}
