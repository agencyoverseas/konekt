"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { CheckIn } from "@/components/admin/checkin";
import { Emails } from "@/components/admin/emails";
import { Overview } from "@/components/admin/overview";
import { Participants } from "@/components/admin/participants";
import { Planning } from "@/components/admin/planning";
import { QuestionsEditor } from "@/components/admin/questions";
import { Settings } from "@/components/admin/settings";
import { Stats } from "@/components/admin/stats";
import { useStatusLabel } from "@/components/admin/status";
import { Loading, cx } from "@/components/ui";
import { buildSchedule } from "@/lib/matching";
import { useStore, useT } from "@/lib/store";

const TABS = ["apercu", "checkin", "planning", "stats", "participants", "questionnaire", "emails", "reglages"] as const;
type Tab = (typeof TABS)[number];

function EventAdmin() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const { events, clients, participants, lang, role } = useStore();
  const t = useT();
  const statusLabel = useStatusLabel();
  const event = events.find((e) => e.id === id);
  const people = useMemo(() => participants.filter((p) => p.eventId === id), [participants, id]);
  const schedule = useMemo(() => (event ? buildSchedule(event, people) : []), [event, people]);

  if (!event || (role === "client-admin" && event.clientId !== "cci-sxm"))
    return (
      <p>
        {t("Événement introuvable.", "Event not found.")}{" "}
        <Link className="underline" href="/admin">
          {t("Retour", "Back")}
        </Link>
      </p>
    );

  const client = clients.find((c) => c.id === event.clientId);
  const tab: Tab = (TABS as readonly string[]).includes(search.get("tab") ?? "") ? (search.get("tab") as Tab) : "apercu";
  const labels: Record<Tab, string> = {
    apercu: t("Aperçu", "Overview"),
    checkin: t("Accueil & check-in", "Check-in"),
    planning: t("Planning", "Schedule"),
    stats: t("Statistiques", "Statistics"),
    participants: t("Participants", "Attendees"),
    questionnaire: t("Questionnaire", "Questionnaire"),
    emails: t("Emails", "Emails"),
    reglages: t("Réglages", "Settings"),
  };

  return (
    <div>
      <Link href="/admin" className="text-sm text-ink-3 hover:text-ink">
        ← {t("Événements", "Events")}
      </Link>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">
            {client?.name} · {statusLabel(event.status)}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{event.title[lang]}</h1>
          <p className="mt-1 text-sm text-ink-2">
            {new Date(event.date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · {event.venue || "—"}
          </p>
        </div>
      </div>

      <nav className="mt-6 flex gap-1 overflow-x-auto border-b-2 border-ink" aria-label={t("Sections", "Sections")}>
        {TABS.map((k) => (
          <button
            key={k}
            onClick={() => router.replace(`/admin/evenements/${id}?tab=${k}`, { scroll: false })}
            aria-current={tab === k ? "page" : undefined}
            className={cx("shrink-0 px-3 py-2 text-sm font-medium", tab === k ? "bg-ink text-white" : "text-ink-2 hover:text-ink")}
          >
            {labels[k]}
          </button>
        ))}
      </nav>

      <div className="mt-8">
        {tab === "apercu" && <Overview event={event} people={people} schedule={schedule} />}
        {tab === "checkin" && <CheckIn event={event} people={people} />}
        {tab === "planning" && <Planning event={event} people={people} schedule={schedule} />}
        {tab === "stats" && <Stats event={event} people={people} schedule={schedule} />}
        {tab === "participants" && <Participants event={event} people={people} />}
        {tab === "questionnaire" && <QuestionsEditor key={event.id} event={event} answered={people.filter((p) => p.questionnaireDone).length} />}
        {tab === "emails" && <Emails event={event} client={client} people={people} />}
        {tab === "reglages" && <Settings key={event.id} event={event} />}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <EventAdmin />
    </Suspense>
  );
}
