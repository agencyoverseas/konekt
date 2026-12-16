"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/store";
import { asset } from "@/lib/base";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const KEY = "konekt:install-hint-dismissed";

/**
 * Aide à l'installation de la PWA (pas de store) :
 * Android / Chrome : bouton qui ouvre la fenêtre d'installation du navigateur.
 * iPhone / iPad (Safari) : rappel du geste Partager > Sur l'écran d'accueil.
 * Rien si l'appli est déjà installée ou si le participant a fermé l'aide.
 */
export function InstallHint() {
  const t = useT();
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(KEY) === "1";
    } catch {}
    if (standalone || dismissed) return;
    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Mac") && navigator.maxTouchPoints > 1);
    if (isIos) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- le système n'est connu que dans le navigateur
      setIos(true);
      setHidden(false);
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as PromptEvent);
      setHidden(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (hidden || (!ios && !prompt)) return null;

  const close = () => {
    setHidden(true);
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
  };

  return (
    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-line bg-card p-4 text-sm" role="note">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/brand/konekt-tile.png")} width={36} height={36} alt="" className="shrink-0 rounded-lg" />
      <div className="min-w-0 flex-1">
        <p className="font-bold">{t("Installez l'appli Konekt", "Install the Konekt app")}</p>
        {ios ? (
          <p className="mt-0.5 text-ink-2">
            {t("Touchez le bouton Partager de Safari, puis « Sur l'écran d'accueil ».", "Tap Safari's Share button, then “Add to Home Screen”.")}
          </p>
        ) : (
          <p className="mt-0.5 text-ink-2">{t("Une icône sur votre écran d'accueil, sans passer par un store.", "An icon on your home screen, no app store needed.")}</p>
        )}
        {prompt && (
          <button
            onClick={async () => {
              await prompt.prompt();
              await prompt.userChoice.catch(() => null);
              close();
            }}
            className="mt-3 inline-flex h-9 items-center rounded-full bg-forest px-4 text-xs font-bold text-white"
          >
            {t("Installer", "Install")}
          </button>
        )}
      </div>
      <button onClick={close} className="-m-1 p-1 text-ink-3 hover:text-ink" aria-label={t("Fermer", "Close")}>
        ✕
      </button>
    </div>
  );
}
