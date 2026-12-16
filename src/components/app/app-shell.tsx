"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { KonektMark, LangSwitch, cx } from "@/components/ui";
import { InstallHint } from "@/components/install-hint";
import { Face } from "@/components/app/face";
import { useStore, useT } from "@/lib/store";
import { useAccount } from "@/lib/use-account";

/*
  Coque de l'appli participant (thème sombre, verre, or + menthe).
  En-tête : marque KONEKT (l'organisateur apparaît dans la carte de l'événement).
  Barre du bas : Accueil, Sélection, bouton central QR (badge + scanner), Matchs, Profil.
  Bandeau d'alerte quand un match ou une annonce arrive (pas de notification push).
*/
export function AppShell({ children, eventSlug, nav = true, sub }: { children: React.ReactNode; eventSlug?: string; nav?: boolean; sub?: React.ReactNode }) {
  const t = useT();
  const path = usePathname();
  const { ready } = useStore();
  const { hasAccount, profile, focus, contacts, activity, records } = useAccount();
  const slug = eventSlug ?? focus?.slug;
  const showNav = nav && hasAccount;

  const items: { href: string; label: string; icon: IconName; center?: boolean; match: (p: string) => boolean }[] = [
    { href: "/moi", label: t("Accueil", "Home"), icon: "home", match: (p) => p === "/moi" || p === "/moi/" || p.startsWith("/moi/evenements") || p.startsWith("/moi/contacts") },
    { href: slug ? `/e/${slug}/selection` : "/moi", label: t("Sélection", "Shortlist"), icon: "people", match: (p) => p.includes("/selection") },
    { href: "/moi/scan", label: t("Badge", "Badge"), icon: "qr", center: true, match: (p) => p.startsWith("/moi/scan") },
    { href: slug ? `/e/${slug}/matchs` : "/moi", label: t("Matchs", "Matches"), icon: "matches", match: (p) => p.includes("/matchs") },
    { href: "/moi/profil", label: t("Profil", "Profile"), icon: "user", match: (p) => p.startsWith("/moi/profil") },
  ];

  // Bandeau : nouveau contact ou nouvelle annonce depuis le dernier affichage.
  const [toast, setToast] = useState<string | null>(null);
  const seen = useRef<{ c: number; a: number; r: number } | null>(null);
  const announces = activity.filter((a) => a.kind === "announce" && !a.auto);
  const latest = useRef({ contacts, announces, t });
  useEffect(() => {
    latest.current = { contacts, announces, t };
  });
  const nC = contacts.length;
  const nA = announces.length;
  const nR = records.length;
  useEffect(() => {
    if (!ready) return;
    const prev = seen.current;
    seen.current = { c: nC, a: nA, r: nR };
    // Pas de bandeau au premier affichage ni quand le compte change (création, nouvelle inscription, suppression).
    if (!prev || prev.r !== nR) return;
    const { contacts: cs, announces: an, t: tr } = latest.current;
    let msg: string | null = null;
    if (nA > prev.a) {
      const last = an[0];
      msg = last && last.kind === "announce" ? `${tr("Annonce", "Announcement")} · ${last.text}` : null;
    } else if (nC > prev.c) {
      const c = cs[0];
      msg = c ? (c.via === "scan" ? tr(`Contact échangé avec ${c.person.firstName}`, `Contact exchanged with ${c.person.firstName}`) : tr(`Nouveau match avec ${c.person.firstName}`, `New match with ${c.person.firstName}`)) : null;
    }
    if (!msg) return;
    setToast(msg);
  }, [nC, nA, nR, ready]);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(id);
  }, [toast]);

  return (
    <div className="k-dark flex min-h-dvh flex-col overflow-x-clip" style={{ ["--brand" as string]: "#d9b974", ["--brand-ink" as string]: "#17120a" }}>
      <header className="sticky top-0 z-20 border-b border-line bg-[rgba(4,17,12,0.72)] backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-3 px-4">
          <Link href={hasAccount ? "/moi" : slug ? `/e/${slug}` : "/"} className="flex items-center gap-2.5" aria-label="Konekt">
            <KonektMark size={28} />
            <span className="text-[15px] font-extrabold tracking-[0.28em] text-ink">KONEKT</span>
          </Link>
          <div className="flex items-center gap-2">
            <LangSwitch dark />
            {profile && (
              <Link href="/moi/profil" aria-label={t("Mon profil", "My profile")} className="rounded-full">
                <Face p={profile} size={32} />
              </Link>
            )}
          </div>
        </div>
        {sub && <div className="mx-auto max-w-2xl px-4 pb-2.5">{sub}</div>}
      </header>

      {toast && (
        <div role="status" className="toast-in fixed inset-x-0 top-16 z-30 mx-auto w-[min(92vw,28rem)]">
          <div className="glass glow flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint text-mint">
              <Icon name="bell" className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">{toast}</span>
            <button onClick={() => setToast(null)} aria-label={t("Fermer", "Close")} className="text-ink-3 hover:text-ink">
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className={cx("mx-auto w-full max-w-2xl flex-1 px-4 py-6", showNav && "pb-28")}>
        <InstallHint />
        {children}
      </main>

      {!showNav && (
        <footer className="mx-auto flex w-full max-w-2xl items-center gap-2 px-4 py-4 text-xs text-ink-3">
          <KonektMark size={18} />
          Konekt by NexusAI Agency
        </footer>
      )}

      {showNav && (
        <nav className="fixed inset-x-0 bottom-0 z-20 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]" aria-label={t("Navigation", "Navigation")}>
          <div className="glass mx-auto grid max-w-md grid-cols-5 items-end rounded-[1.75rem] border border-line bg-[rgba(6,24,17,0.78)] px-1">
            {items.map((n) => {
              const active = n.match(path);
              if (n.center)
                return (
                  <Link key={n.label} href={n.href} aria-current={active ? "page" : undefined} className="flex flex-col items-center pb-2" aria-label={t("Mon badge et le scanner", "My badge and scanner")}>
                    <span className="qr-fab -mt-6 inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-b from-[#ecd49a] to-[#b8954f] text-[#17120a]">
                      <Icon name="qr" className="h-6 w-6" />
                    </span>
                    <span className={cx("mt-1 text-[11px] font-bold", active ? "text-gold" : "text-ink-3")}>{n.label}</span>
                  </Link>
                );
              return (
                <Link
                  key={n.label}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={cx("relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors", active ? "text-mint" : "text-ink-3 hover:text-ink")}
                >
                  <span className={cx("inline-flex h-8 w-10 items-center justify-center rounded-full", active && "bg-mint shadow-[0_0_18px_-2px_rgba(79,227,168,0.55)]")}>
                    <Icon name={n.icon} />
                  </span>
                  {n.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
