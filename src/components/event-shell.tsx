"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app/app-shell";
import { Loading } from "@/components/ui";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";
import { LAST_EVENT_KEY } from "@/lib/demo";

/*
  Écrans d'un événement (/e/[slug]) dans la coque sombre de l'appli participant.
  Sous l'en-tête KONEKT : l'événement et son organisateur (la CCI), qui ramène à la page de l'événement.
  La barre du bas n'apparaît qu'une fois l'inscription terminée (profil + questionnaire).
*/
export function EventShell({ children }: { children: React.ReactNode }) {
  const { ready, event, client, me, base, lang } = useEventCtx();
  const t = useT();
  const slug = event?.slug;
  useEffect(() => {
    if (!slug) return;
    try {
      localStorage.setItem(LAST_EVENT_KEY, slug);
    } catch {}
  }, [slug]);

  if (!ready) return <Loading />;
  if (!event)
    return (
      <AppShell nav={false}>
        <p className="kicker">404</p>
        <h1 className="mt-2">{t("Événement introuvable", "Event not found")}</h1>
        <Link href="/moi" className="mt-4 inline-block text-gold underline">
          {t("Retour", "Back")}
        </Link>
      </AppShell>
    );

  const onboarded = !!(me?.profileDone && me?.questionnaireDone);
  return (
    <AppShell
      eventSlug={event.slug}
      nav={onboarded}
      sub={
        <Link href={base} className="flex min-w-0 items-center gap-2 text-xs text-ink-2 hover:text-ink">
          <span className="inline-flex h-5 shrink-0 items-center rounded-md bg-gold-soft px-1.5 text-[10px] font-extrabold text-gold">{client?.logoText ?? "K"}</span>
          <span className="truncate">
            <span className="font-semibold text-ink">{event.title[lang]}</span> · {t("par", "by")} {client?.name ?? "Konekt"}
          </span>
        </Link>
      }
    >
      {children}
    </AppShell>
  );
}
