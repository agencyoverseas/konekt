"use client";

import { Emails } from "@/components/admin/emails";
import { Card, Empty } from "@/components/ui";
import { useT } from "@/lib/store";
import { useAdmin } from "@/lib/use-admin";

export default function Page() {
  const { event, people, client } = useAdmin();
  const t = useT();
  if (!event) return <Empty>{t("Aucun événement.", "No events.")}</Empty>;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{t("Emails", "Emails")}</h1>
        <p className="mt-1 text-sm text-ink-2">{t("Après l'événement : récap des contacts de chacun + mini-sondage.", "After the event: each attendee's contact recap + short survey.")}</p>
      </div>
      <Card>
        <Emails event={event} client={client} people={people} />
      </Card>
    </div>
  );
}
