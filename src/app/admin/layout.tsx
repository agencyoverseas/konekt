"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandScope, LangSwitch, Loading, Logo, cx } from "@/components/ui";
import { useStore, useT } from "@/lib/store";

/*
  Deux rôles :
  - Super-admin (NexusAI) : voit tous les clients, règle la marque blanche, accompagne.
  - Admin client (ex. CCI) : ne voit que ses événements, à ses couleurs.
  Dans le prototype, on bascule de l'un à l'autre pour la démo. En production : rôles Supabase + RLS.
*/
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { ready, role, setRole, clients } = useStore();
  const t = useT();
  const path = usePathname();
  if (!ready) return <Loading />;

  const client = role === "superadmin" ? clients.find((c) => c.id === "nexusai") : clients.find((c) => c.id === "cci-sxm");
  const nav = [
    { href: "/admin", label: t("Événements", "Events"), exact: true },
    ...(role === "superadmin" ? [{ href: "/admin/clients", label: t("Clients & marque blanche", "Clients & white label"), exact: false }] : []),
  ];

  return (
    <BrandScope client={client} className="min-h-dvh">
      <header className="no-print border-b-2 border-ink">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 md:px-8">
          <Link href="/admin">
            <Logo client={client} />
          </Link>
          <nav className="flex gap-1 text-sm">
            {nav.map((n) => {
              const active = n.exact ? path === n.href : path.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href} className={cx("px-3 py-2 font-medium", active ? "bg-ink text-white" : "text-ink-2 hover:text-ink")}>
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-ink-3">
              {t("Vue", "View")}
              <select className="h-8 border border-line px-2 text-sm text-ink" value={role} onChange={(e) => setRole(e.target.value as typeof role)}>
                <option value="superadmin">{t("Super-admin NexusAI", "NexusAI super-admin")}</option>
                <option value="client-admin">{t("Admin CCI", "CCI admin")}</option>
              </select>
            </label>
            <LangSwitch />
            <Link href="/" className="text-xs text-ink-3 underline hover:text-ink">
              {t("Accueil démo", "Demo home")}
            </Link>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">{children}</div>
    </BrandScope>
  );
}
