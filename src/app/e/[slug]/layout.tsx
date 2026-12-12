"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandScope, LangSwitch, Loading, Logo, cx } from "@/components/ui";
import { useEventCtx } from "@/lib/use-event";
import { useT } from "@/lib/store";

export default function EventLayout({ children }: { children: React.ReactNode }) {
  const { ready, event, client, me, base } = useEventCtx();
  const t = useT();
  const path = usePathname();

  if (!ready) return <Loading />;
  if (!event)
    return (
      <main className="mx-auto max-w-md p-8">
        <p className="kicker">404</p>
        <h1 className="mt-2 text-2xl font-semibold">{t("Événement introuvable", "Event not found")}</h1>
        <Link href="/" className="mt-4 inline-block underline">
          {t("Retour", "Back")}
        </Link>
      </main>
    );

  const onboarded = me?.profileDone && me?.questionnaireDone;
  const nav = [
    { href: `${base}/selection`, label: t("Sélection", "Shortlist") },
    { href: `${base}/matchs`, label: t("Matchs", "Matches") },
    { href: `${base}/programme`, label: t("Programme", "Schedule") },
    { href: `${base}/profil`, label: t("Profil", "Profile") },
  ];

  return (
    <BrandScope client={client} className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-paper">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <Link href={base} aria-label={t("Accueil de l'événement", "Event home")}>
            <Logo client={client} small />
          </Link>
          <LangSwitch />
        </div>
      </header>
      <main className={cx("mx-auto w-full max-w-2xl flex-1 px-4 py-6", onboarded && "pb-24")}>{children}</main>
      {onboarded && (
        <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-paper" aria-label={t("Navigation", "Navigation")}>
          <div className="mx-auto grid max-w-2xl grid-cols-4">
            {nav.map((n) => {
              const active = path.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={cx("flex h-14 items-center justify-center border-t-2 text-sm font-medium", active ? "border-brand text-ink" : "border-transparent text-ink-3 hover:text-ink")}
                >
                  {n.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
      <footer className={cx("mx-auto w-full max-w-2xl px-4 py-4 text-xs text-ink-3", onboarded && "mb-14")}>
        {t("Propulsé par", "Powered by")} Konekt · NexusAI
      </footer>
    </BrandScope>
  );
}
