import { EventShell } from "@/components/event-shell";
import { DEMO_EVENTS } from "@/lib/demo-data";

// Pages générées à l'avance pour l'export statique : les événements de démo, plus la page joker « _ »
// (voir src/lib/route-param.ts) pour les événements créés pendant la démo.
export function generateStaticParams() {
  return [...DEMO_EVENTS.map((e) => ({ slug: e.slug })), { slug: "_" }];
}

export default function EventLayout({ children }: { children: React.ReactNode }) {
  return <EventShell>{children}</EventShell>;
}
