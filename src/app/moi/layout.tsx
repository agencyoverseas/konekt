"use client";

import { AppShell } from "@/components/app/app-shell";
import { Loading } from "@/components/ui";
import { useStore } from "@/lib/store";

/** Espace perso du participant (tous ses événements) : même coque sombre que les écrans d'événement. */
export default function MoiLayout({ children }: { children: React.ReactNode }) {
  const { ready } = useStore();
  if (!ready) return <Loading />;
  return <AppShell>{children}</AppShell>;
}
