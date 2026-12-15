"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";
import { BrandScope, KonektMark, LangSwitch, Loading, cx } from "@/components/ui";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";
import { InstallHint } from "@/components/install-hint";
import { LAST_EVENT_KEY } from "@/lib/demo";

/*
  Appli participant (PWA), même charte que l'admin en version téléphone :
  en-tête vert profond avec la marque du client, contenu crème, barre du bas avec repère or.
*/
export default function EventLayout({ children }: { children: React.ReactNode }) {
  const { ready, event, client, me, base, lang } = useEventCtx();
  const t = useT();
  const path = usePathname();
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
      <main className="mx-auto max-w-md p-8">
        <p className="kicker">404</p>
        <h1 className="mt-2 text-2xl font-extrabold">{t("Événement introuvable", "Event not found")}</h1>
        <Link href="/" className="mt-4 inline-block underline">
          {t("Retour", "Back")}
        </Link>
      </main>
    );

  const onboarded = me?.profileDone && me?.questionnaireDone;
  const nav: { href: string; label: string; icon: IconName }[] = [
    { href: `${base}/selection`, label: t("Sélection", "Shortlist"), icon: "people" },
    { href: `${base}/matchs`, label: t("Matchs", "Matches"), icon: "matches" },
    { href: `${base}/programme`, label: event.format === "tables" ? t("Ma table", "My table") : t("Programme", "Schedule"), icon: event.format === "tables" ? "tables" : "clock" },
    { href: `${base}/profil`, label: t("Profil", "Profile"), icon: "user" },
  ];

  return (
    <BrandScope client={client} className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 bg-forest text-white">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-3 px-4">
          <Link href={base} aria-label={t("Accueil de l'événement", "Event home")} className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg bg-brand px-1 text-[11px] font-extrabold text-brand-ink ring-1 ring-white/20">{client?.logoText ?? "K"}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm leading-tight font-bold">{client?.shortName ?? "Konekt"}</span>
              <span className="block truncate text-[11px] leading-tight text-forest-ink/70">{event.title[lang]}</span>
            </span>
          </Link>
          <LangSwitch dark />
        </div>
      </header>
      <main className={cx("mx-auto w-full max-w-2xl flex-1 px-4 py-6", onboarded && "pb-24")}>
        <InstallHint />
        {children}
      </main>
      {onboarded && (
        <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur" aria-label={t("Navigation", "Navigation")}>
          <div className="mx-auto grid max-w-2xl grid-cols-4">
            {nav.map((n) => {
              const active = path.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={cx("relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold", active ? "text-forest" : "text-ink-3 hover:text-ink")}
                >
                  {active && <span className="absolute top-0 h-1 w-8 rounded-b-full bg-gold" aria-hidden />}
                  <Icon name={n.icon} />
                  {n.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
      <footer className={cx("mx-auto flex w-full max-w-2xl items-center gap-2 px-4 py-4 text-xs text-ink-3", onboarded && "mb-16")}>
        <KonektMark size={18} />
        Konekt by NexusAI Agency
      </footer>
    </BrandScope>
  );
}
