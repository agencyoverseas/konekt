"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { KonektCard } from "@/components/app/konekt-card";
import { Icon } from "@/components/icons";
import { Button, Loading } from "@/components/ui";
import { useStore, useT } from "@/lib/store";
import { useAccount } from "@/lib/use-account";

/*
  Carte publique d'un participant (ce qu'ouvre son badge QR ou son lien).
  Avec un compte Konekt sur l'appareil : bouton « Échanger nos contacts » (échange immédiat).
  Dans la démo, les données vivent dans ce navigateur : la carte d'un autre appareil n'est pas connue ici.
*/
export default function CartePublique() {
  return (
    <Suspense fallback={<Loading />}>
      <Inner />
    </Suspense>
  );
}

function Inner() {
  const { ready, participants, events, lang, exchangeWith } = useStore();
  const t = useT();
  const id = useSearchParams().get("id") ?? "";
  const { hasAccount } = useAccount();
  const [done, setDone] = useState<string | null>(null);
  if (!ready) return <Loading />;
  const p = participants.find((x) => x.id === id);
  const ev = p && events.find((e) => e.id === p.eventId);

  return (
    <AppShell>
      {!p ? (
        <div>
          <h1>{t("Carte introuvable", "Card not found")}</h1>
          <p className="mt-2 text-sm text-ink-2">{t("Cette carte n'existe pas sur cet appareil (démo : les données restent dans le navigateur).", "This card doesn't exist on this device (demo: data stays in the browser).")}</p>
          <Link href="/moi" className="mt-4 inline-block text-gold underline">
            {t("Retour", "Back")}
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <p className="kicker">{ev?.title[lang]}</p>
          <KonektCard p={p} />
          <div className="glass rounded-2xl p-4 text-sm">
            <p className="kicker">{t("Coordonnées partagées", "Shared details")}</p>
            <ul className="mt-1 space-y-1 break-all">
              {p.share.email && <li>{p.email}</li>}
              {p.share.phone && p.phone && <li className="num">{p.phone}</li>}
              {p.share.linkedin && p.linkedin && <li>{p.linkedin}</li>}
            </ul>
          </div>
          {hasAccount ? (
            done ? (
              <p className="glass glow rounded-2xl p-4 text-sm font-semibold text-mint">
                {done === "self" ? t("C'est ta propre carte.", "This is your own card.") : t("Contact ajouté à ton carnet.", "Contact added to your address book.")}{" "}
                <Link href="/moi/contacts" className="text-gold underline">
                  {t("Mes contacts", "My contacts")}
                </Link>
              </p>
            ) : (
              <Button size="lg" className="w-full" onClick={() => setDone(exchangeWith(p.id))}>
                <Icon name="check" className="h-4 w-4" /> {t("Échanger nos contacts", "Exchange contacts")}
              </Button>
            )
          ) : (
            <Link href="/moi" className="text-sm text-gold underline">
              {t("Crée ton compte Konekt pour échanger vos contacts", "Create your Konekt account to exchange contacts")}
            </Link>
          )}
        </div>
      )}
    </AppShell>
  );
}
