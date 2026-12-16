import type { Metadata } from "next";
import { Geist, Kaushan_Script } from "next/font/google";
import { Landing } from "@/components/landing/landing";
import "./landing.css";

/*
  Landing publique de Konekt (route /).
  Famille visuelle : glass-nuit (NexusAI Design Library, n° 11), calée sur la référence d'Obrayan :
  fond vert presque noir, un seul néon vert citron (celui du logo), halos maîtrisés, vrais écrans de l'app.
  Polices auto-hébergées au build par next/font (aucun appel à Google côté visiteur : RGPD).
*/
const geist = Geist({ variable: "--font-geist", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const script = Kaushan_Script({ variable: "--font-script", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Konekt, rencontres d'affaires pour vos événements",
  description:
    "Konekt met en relation les bonnes entreprises avant et pendant vos événements : questionnaire par thème, sélection compatible, like mutuel, rendez-vous à la bonne table.",
};

export default function Home() {
  return (
    <div className={`${geist.variable} ${script.variable}`}>
      <Landing />
    </div>
  );
}
