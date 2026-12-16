import { DEMO_PARTICIPANTS } from "@/lib/demo-data";

// Pages générées à l'avance pour l'export statique, plus la page joker « _ » (voir src/lib/route-param.ts).
export function generateStaticParams() {
  return [...DEMO_PARTICIPANTS.map((x) => ({ id: x.id })), { id: "_" }];
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
