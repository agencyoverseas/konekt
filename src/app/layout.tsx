import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import { SwRegister } from "@/components/sw-register";
import "./globals.css";

// Police auto-hébergée au build par next/font (aucun appel à Google côté visiteur : RGPD).
const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Konekt, rencontres d'affaires",
  description: "Matchmaking B2B pour événements : questionnaire, sélection compatible, like mutuel, RDV sur place.",
  applicationName: "Konekt",
  appleWebApp: { capable: true, title: "Konekt", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${schibsted.variable} h-full antialiased`}>
      <body className="min-h-full">
        <StoreProvider>{children}</StoreProvider>
        <SwRegister />
      </body>
    </html>
  );
}
