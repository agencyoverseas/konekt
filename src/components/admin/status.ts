"use client";

import { useT } from "@/lib/store";
import type { EventStatus } from "@/lib/types";

export function useStatusLabel() {
  const t = useT();
  return (s: EventStatus) =>
    ({ draft: t("Brouillon", "Draft"), open: t("Inscriptions ouvertes", "Registration open"), live: t("En cours", "Live"), closed: t("Terminé", "Closed") })[s];
}
