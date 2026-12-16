"use client";

import { useRouteParam } from "@/lib/route-param";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loading } from "@/components/ui";
import { useStore } from "@/lib/store";

/** Ancienne adresse d'un événement : on le sélectionne et on ouvre ses réglages. */
export default function Page() {
  const id = useRouteParam("id", "evenements");
  const { setCurrentEvent, ready } = useStore();
  const router = useRouter();
  useEffect(() => {
    if (!ready) return;
    setCurrentEvent(id);
    router.replace("/admin/reglages");
  }, [id, ready, router, setCurrentEvent]);
  return <Loading />;
}
