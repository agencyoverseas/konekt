"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { KonektCard } from "@/components/app/konekt-card";
import { Button } from "@/components/ui";
import { asset } from "@/lib/base";
import { cardUrl } from "@/lib/card-url";
import { useT } from "@/lib/store";
import { useAccount } from "@/lib/use-account";

/** Carte de visite digitale : à montrer (QR) ou à envoyer (lien, WhatsApp, email). */
export default function MaCarte() {
  const t = useT();
  const { profile, focus, records } = useAccount();
  const [copied, setCopied] = useState(false);
  if (!profile) return <Link href="/moi" className="text-gold underline">{t("Retour", "Back")}</Link>;
  // Le lien pointe vers l'inscription de l'événement mis en avant (sinon la plus récente).
  const rec = records.find((r) => r.eventId === focus?.id) ?? profile;
  const url = cardUrl(rec.id);
  const text = t(`${profile.firstName} ${profile.lastName}, ${profile.role} chez ${profile.company}. Ma carte Konekt :`, `${profile.firstName} ${profile.lastName}, ${profile.role} at ${profile.company}. My Konekt card:`);
  const canShare = typeof navigator !== "undefined" && "share" in navigator;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/moi" className="inline-flex items-center gap-1 text-sm text-ink-3 hover:text-ink">
          <Icon name="back" className="h-4 w-4" /> {t("Accueil", "Home")}
        </Link>
        <h1 className="mt-2">{t("Ma carte de visite", "My business card")}</h1>
        <p className="mt-1 text-sm text-ink-2">{t("Fais-la scanner ou envoie le lien : la personne voit ce que tu as choisi de partager.", "Let people scan it or send the link: they see what you chose to share.")}</p>
      </div>
      <div className="relative mx-auto max-w-sm pt-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/app/crystals.webp")} alt="" aria-hidden className="pointer-events-none absolute -inset-x-10 -top-10 -bottom-12 h-[calc(100%+5.5rem)] w-[calc(100%+5rem)] object-cover opacity-75 [mask-image:radial-gradient(closest-side,black,transparent)]" />
        <KonektCard p={profile} qr={url} className="relative" />
      </div>
      <div className="grid gap-2.5">
        {canShare && (
          <Button size="lg" onClick={() => navigator.share({ title: "Konekt", text, url }).catch(() => {})}>
            <Icon name="share" className="h-4 w-4" /> {t("Partager", "Share")}
          </Button>
        )}
        <div className="grid grid-cols-3 gap-2.5">
          <a className="glass flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-semibold" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
          <a className="glass flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-semibold" href={`mailto:?subject=${encodeURIComponent(t("Ma carte Konekt", "My Konekt card"))}&body=${encodeURIComponent(`${text}\n${url}`)}`}>
            Email
          </a>
          <button
            className="glass flex h-12 items-center justify-center gap-2 rounded-xl text-sm font-semibold"
            onClick={() => {
              navigator.clipboard?.writeText(url).then(() => setCopied(true), () => setCopied(false));
            }}
          >
            {copied ? t("Copié", "Copied") : t("Copier", "Copy")}
          </button>
        </div>
      </div>
      <p className="text-center text-xs text-ink-3">{t("Modifie ce que tu partages dans ton profil.", "Change what you share in your profile.")}</p>
    </div>
  );
}
