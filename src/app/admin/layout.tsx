"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { BrandScope, KonektMark, LangSwitch, Loading, cx } from "@/components/ui";
import { useStatusLabel } from "@/components/admin/status";
import { useAdmin } from "@/lib/use-admin";
import { useT } from "@/lib/store";

/*
  Coquille de l'admin (famille vert-crème-or)
  - Ordinateur : barre latérale vert profond, 10 entrées, entrée active en or.
  - Téléphone : barre du bas (Dashboard, Accueil, Tables, Participants) + « Plus » pour le reste.
  - En haut : événement courant, vue (super-admin NexusAI ou admin CCI), scénario automatique, langue.
*/
type NavItem = { href: string; label: string; icon: IconName; exact?: boolean };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { ready, role, setRole, client, event, visibleEvents, setCurrentEvent, lang, scenario, startScenario, stopScenario, tabId, clients } = useAdmin();
  const t = useT();
  const path = usePathname();
  const statusLabel = useStatusLabel();
  const [more, setMore] = useState(false);
  if (!ready) return <Loading />;

  const nav: NavItem[] = [
    { href: "/admin", label: t("Dashboard", "Dashboard"), icon: "dashboard", exact: true },
    { href: "/admin/evenements", label: t("Événements", "Events"), icon: "events" },
    { href: "/admin/accueil", label: t("Accueil", "Check-in"), icon: "checkin" },
    { href: "/admin/tables", label: t("Tables & planning", "Tables & schedule"), icon: "tables" },
    { href: "/admin/participants", label: t("Participants", "Attendees"), icon: "people" },
    { href: "/admin/matchs", label: t("Matchs", "Matches"), icon: "matches" },
    { href: "/admin/questionnaires", label: t("Questionnaires", "Questionnaires"), icon: "forms" },
    { href: "/admin/emails", label: t("Emails", "Emails"), icon: "mail" },
    { href: "/admin/rapports", label: t("Rapports", "Reports"), icon: "reports" },
    { href: "/admin/reglages", label: t("Réglages", "Settings"), icon: "settings" },
  ];
  const isActive = (n: NavItem) => (n.exact ? path === n.href : path === n.href || path.startsWith(n.href + "/"));
  const bottom = [nav[0], nav[2], nav[3], nav[4]];
  const current = nav.find(isActive);
  const brandClient = role === "superadmin" ? clients.find((c) => c.id === "nexusai") : client;
  const scenarioHere = scenario.running && scenario.owner === tabId;

  return (
    <BrandScope client={client} className="min-h-dvh">
      {/* Barre latérale (ordinateur) */}
      <aside className="no-print fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-forest text-forest-ink lg:flex">
        <Link href="/admin" className="flex items-center gap-3 px-6 pt-6 pb-8">
          <KonektMark size={34} />
          <span>
            <span className="block text-lg leading-tight font-extrabold tracking-tight text-white">Konekt</span>
            <span className="block text-xs text-forest-ink/70">{role === "superadmin" ? "by NexusAI Agency · super-admin" : (brandClient?.name ?? "")}</span>
          </span>
        </Link>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label={t("Navigation admin", "Admin navigation")}>
          {nav.map((n) => {
            const active = isActive(n);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cx("flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors", active ? "bg-gold text-forest" : "text-forest-ink/85 hover:bg-white/8 hover:text-white")}
              >
                <Icon name={n.icon} className="h-[18px] w-[18px]" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="m-3 rounded-2xl bg-forest-2 p-4 text-xs">
          <p className="font-bold text-white">{t("Démo connectée", "Connected demo")}</p>
          <p className="mt-1 text-forest-ink/75">{t("Ouvre l'appli participant dans un autre onglet : tout se met à jour en direct.", "Open the attendee app in another tab: everything updates live.")}</p>
          {event && (
            <a href={`/e/${event.slug}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 font-bold text-gold hover:underline">
              {t("Ouvrir l'appli participant", "Open attendee app")} <Icon name="external" className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </aside>

      <div className="lg:pl-64">
        {/* Barre du haut */}
        <header className="no-print sticky top-0 z-10 border-b border-line bg-paper/95 backdrop-blur">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:px-8">
            <Link href="/admin" className="lg:hidden" aria-label="Konekt">
              <KonektMark size={30} />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="hidden text-xs text-ink-3 sm:block">{current?.label}</p>
              {event ? (
                <label className="flex min-w-0 items-center gap-2">
                  <span className="sr-only">{t("Événement", "Event")}</span>
                  <select
                    className="max-w-full min-w-0 truncate rounded-lg bg-transparent py-0.5 pr-1 text-base font-extrabold tracking-tight text-ink outline-none hover:bg-paper-2 md:text-lg"
                    value={event.id}
                    onChange={(e) => setCurrentEvent(e.target.value)}
                  >
                    {visibleEvents.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.title[lang]}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <p className="font-bold">{t("Aucun événement", "No events")}</p>
              )}
            </div>
            {event && <StatusDot status={event.status} label={statusLabel(event.status)} />}
            <button
              onClick={scenarioHere ? stopScenario : startScenario}
              disabled={scenario.running && !scenarioHere}
              className={cx("inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-bold transition-colors disabled:opacity-50", scenarioHere ? "bg-rose text-bad" : "bg-forest text-white hover:bg-forest-2")}
              title={t("Joue la soirée en accéléré : arrivées, matchs, tours de tables, sondage.", "Plays the evening fast: arrivals, matches, table rounds, survey.")}
            >
              <Icon name={scenarioHere ? "stop" : "play"} className="h-4 w-4" />
              <span className="hidden sm:inline">{scenarioHere ? t("Arrêter le scénario", "Stop scenario") : scenario.running ? t("Scénario en cours…", "Scenario running…") : t("Lancer le scénario", "Run scenario")}</span>
            </button>
            <label className="hidden items-center gap-2 text-xs text-ink-3 md:flex">
              <span className="hidden xl:inline">{t("Vue", "View")}</span>
              <select className="h-9 rounded-full border border-line bg-card px-3 text-sm font-semibold text-ink" value={role} onChange={(e) => setRole(e.target.value as typeof role)} aria-label={t("Vue", "View")}>
                <option value="superadmin">{t("NexusAI (tous clients)", "NexusAI (all clients)")}</option>
                <option value="client-admin">{t("Admin CCI", "CCI admin")}</option>
              </select>
            </label>
            <span className="hidden md:block">
              <LangSwitch />
            </span>
          </div>
        </header>

        <main className="px-4 py-6 pb-28 md:px-8 lg:pb-10">{children}</main>
      </div>

      {/* Barre du bas (téléphone) */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-forest pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label={t("Navigation", "Navigation")}>
        <div className="grid grid-cols-5">
          {bottom.map((n) => {
            const active = isActive(n);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={cx("flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold", active ? "text-gold" : "text-forest-ink/75")}>
                <Icon name={n.icon} />
                <span className="max-w-full truncate px-1">{n.icon === "tables" ? t("Tables", "Tables") : n.label}</span>
              </Link>
            );
          })}
          <button onClick={() => setMore(true)} className={cx("flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold", !bottom.some(isActive) ? "text-gold" : "text-forest-ink/75")} aria-expanded={more}>
            <Icon name="more" />
            {t("Plus", "More")}
          </button>
        </div>
      </nav>
      {more && (
        <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label={t("Plus", "More")}>
          <button className="absolute inset-0 bg-forest/40" onClick={() => setMore(false)} aria-label={t("Fermer", "Close")} />
          <div className="pop absolute inset-x-0 bottom-0 rounded-t-3xl bg-card p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
            <div className="grid grid-cols-3 gap-2">
              {nav
                .filter((n) => !bottom.includes(n))
                .map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={() => setMore(false)}
                    className={cx("flex flex-col items-center gap-2 rounded-2xl p-3 text-center text-xs font-bold", isActive(n) ? "bg-gold text-forest" : "bg-paper text-ink-2")}
                  >
                    <Icon name={n.icon} />
                    {n.label}
                  </Link>
                ))}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <select className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 text-sm font-semibold" value={role} onChange={(e) => setRole(e.target.value as typeof role)} aria-label={t("Vue", "View")}>
                <option value="superadmin">{t("Vue NexusAI (tous clients)", "NexusAI view (all clients)")}</option>
                <option value="client-admin">{t("Vue admin CCI", "CCI admin view")}</option>
              </select>
              <LangSwitch />
            </div>
            {event && (
              <a href={`/e/${event.slug}`} target="_blank" rel="noreferrer" className="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-forest text-sm font-bold text-white">
                {t("Ouvrir l'appli participant", "Open attendee app")} <Icon name="external" className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      )}
    </BrandScope>
  );
}

function StatusDot({ status, label }: { status: string; label: string }) {
  const tone = { live: "bg-mint text-forest", open: "bg-gold-soft text-forest", draft: "bg-paper-2 text-ink-2", closed: "bg-paper-2 text-ink-2" }[status] ?? "";
  return (
    <span className={cx("hidden h-7 items-center gap-1.5 rounded-full px-3 text-xs font-bold sm:inline-flex", tone)}>
      {status === "live" && <span className="h-2 w-2 animate-pulse rounded-full bg-leaf" aria-hidden />}
      {label}
    </span>
  );
}
