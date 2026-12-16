import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import { SwRegister } from "@/components/sw-register";
import "./globals.css";

// Police auto-hébergée au build par next/font (aucun appel à Google côté visiteur : RGPD).
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

// Serif des titres et grands chiffres de l'appli participant (thème sombre).
const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Konekt, rencontres d'affaires",
  description: "Matchmaking B2B pour événements : questionnaire, sélection compatible, like mutuel, RDV sur place.",
  applicationName: "Konekt",
  appleWebApp: { capable: true, title: "Konekt", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#0f3d2e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${manrope.variable} ${serif.variable} h-full antialiased`}>
      <body className="min-h-full">
        <StoreProvider>{children}</StoreProvider>
        <SwRegister />
      </body>
    </html>
  );
}
