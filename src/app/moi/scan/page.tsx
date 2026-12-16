"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Face } from "@/components/app/face";
import { Button, cx } from "@/components/ui";
import { cardUrl, parseScan } from "@/lib/card-url";
import { useStore, useT } from "@/lib/store";
import { useAccount } from "@/lib/use-account";
import type { Participant } from "@/lib/types";

/*
  Bouton QR central : mon badge (à montrer à l'accueil ou à un participant) et le scanner.
  Scanner : vraie caméra (https, téléphone), lecture par BarcodeDetector si le navigateur l'a, sinon jsQR.
  Badge d'un participant scanné = échange immédiat des coordonnées que chacun a choisi de partager.
  « Simuler un scan » sert à présenter la démo sur ordinateur.
*/
export default function ScanPage() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}

function Inner() {
  const t = useT();
  const params = useSearchParams();
  const router = useRouter();
  const tab = params.get("tab") === "scan" ? "scan" : "badge";
  return (
    <div className="space-y-6">
      <h1>{tab === "badge" ? t("Mon badge", "My badge") : t("Scanner", "Scan")}</h1>
      <div className="glass inline-flex rounded-full p-1 text-sm font-bold" role="tablist">
        {(
          [
            ["badge", t("Mon badge", "My badge")],
            ["scan", t("Scanner", "Scan")],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => router.replace(k === "scan" ? "/moi/scan?tab=scan" : "/moi/scan")}
            className={cx("h-9 rounded-full px-5", tab === k ? "bg-gradient-to-b from-[#ecd49a] to-[#b8954f] text-[#17120a]" : "text-ink-2")}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "badge" ? <Badge /> : <Scanner />}
    </div>
  );
}

function Badge() {
  const t = useT();
  const { lang } = useStore();
  const { profile, focus, records } = useAccount();
  if (!profile) return <Link href="/moi" className="text-gold underline">{t("Crée d'abord ton compte", "Create your account first")}</Link>;
  const rec = records.find((r) => r.eventId === focus?.id) ?? profile;
  return (
    <div className="glass glow mx-auto max-w-sm rounded-3xl p-6 text-center">
      <div className="mx-auto inline-block rounded-2xl bg-[#f6ead0] p-4 shadow-[0_0_40px_-6px_rgba(217,185,116,0.55)]">
        <QRCodeSVG value={cardUrl(rec.id)} size={208} bgColor="#f6ead0" fgColor="#06140e" level="M" />
      </div>
      <div className="mt-5 flex items-center justify-center gap-3">
        <Face p={profile} size={40} />
        <div className="text-left">
          <p className="font-bold">
            {profile.firstName} {profile.lastName}
          </p>
          <p className="text-xs text-ink-3">
            {profile.role} · {profile.company}
          </p>
        </div>
      </div>
      {focus && <p className="mt-4 text-sm text-ink-2">{focus.title[lang]}</p>}
      <p className="mt-1 text-xs text-ink-3">{t("Montre ce code à l'accueil, ou à un participant pour échanger vos contacts.", "Show this code at the desk, or to an attendee to exchange contacts.")}</p>
      {rec.checkedIn && (
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-mint">
          <Icon name="check" className="h-3.5 w-3.5" /> {t(`Présent depuis ${rec.checkInAt}`, `Checked in at ${rec.checkInAt}`)}
        </span>
      )}
    </div>
  );
}

type Detector = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };

function Scanner() {
  const t = useT();
  const router = useRouter();
  const { participants, exchangeWith } = useStore();
  const { focus, contacts } = useAccount();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"idle" | "on" | "denied" | "unsupported">("idle");
  const [result, setResult] = useState<{ person: Participant; status: string } | { error: string } | null>(null);
  const stopRef = useRef<() => void>(() => {});

  const handle = useCallback(
    (text: string) => {
      const r = parseScan(text);
      if (r?.kind === "event") {
        stopRef.current();
        router.push(`/e/${r.slug}`);
        return true;
      }
      if (r?.kind === "card") {
        const person = participants.find((p) => p.id === r.id);
        if (!person) {
          setResult({ error: t("Badge inconnu sur cet appareil (démo : les données restent dans le navigateur).", "Badge unknown on this device (demo: data stays in the browser).") });
          return true;
        }
        setResult({ person, status: exchangeWith(person.id) });
        return true;
      }
      setResult({ error: t("Ce QR code n'est pas un badge Konekt.", "This QR code is not a Konekt badge.") });
      return true;
    },
    [participants, exchangeWith, router, t]
  );

  async function start() {
    setResult(null);
    if (!navigator.mediaDevices?.getUserMedia) return setState("unsupported");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setState("on");
      const W = window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector };
      const detector = W.BarcodeDetector ? new W.BarcodeDetector({ formats: ["qr_code"] }) : null;
      const jsQR = detector ? null : (await import("jsqr")).default;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      let alive = true;
      stopRef.current = () => {
        alive = false;
        stream.getTracks().forEach((tr) => tr.stop());
        setState("idle");
      };
      const tick = async () => {
        if (!alive) return;
        if (video.readyState >= 2) {
          let text: string | null = null;
          if (detector) text = (await detector.detect(video).catch(() => []))[0]?.rawValue ?? null;
          else if (jsQR) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0);
            text = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)?.data ?? null;
          }
          if (text && handle(text)) return stopRef.current();
        }
        window.setTimeout(tick, 250);
      };
      tick();
    } catch {
      setState("denied");
    }
  }

  useEffect(() => () => stopRef.current(), []);

  function simulate() {
    // Un participant présent du même événement, pas encore dans mes contacts.
    const known = new Set(contacts.map((c) => c.person.id));
    const pool = participants.filter((p) => p.eventId === focus?.id && !p.isDemoUser && !known.has(p.id) && (p.checkedIn || focus?.status !== "live"));
    const p = pool[Math.floor(Math.random() * pool.length)];
    if (p) handle(cardUrl(p.id));
  }

  return (
    <div className="space-y-4">
      <div className="glass relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-3xl">
        <video ref={videoRef} playsInline muted className={cx("h-full w-full object-cover", state !== "on" && "hidden")} />
        {state !== "on" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-mint text-mint">
              <Icon name="camera" className="h-7 w-7" />
            </span>
            <p className="text-sm text-ink-2">
              {state === "denied"
                ? t("Caméra refusée ou indisponible. Autorise-la dans ton navigateur, ou simule un scan.", "Camera blocked or unavailable. Allow it in your browser, or simulate a scan.")
                : state === "unsupported"
                  ? t("Ce navigateur n'a pas accès à la caméra.", "This browser has no camera access.")
                  : t("Scanne le badge d'un participant ou le QR code d'un événement.", "Scan an attendee's badge or an event's QR code.")}
            </p>
          </div>
        )}
        {/* Viseur */}
        <span aria-hidden className="pointer-events-none absolute inset-10 rounded-2xl border-2 border-[rgba(79,227,168,0.7)] shadow-[0_0_30px_rgba(79,227,168,0.35)]" />
      </div>
      <div className="mx-auto grid max-w-sm gap-2.5">
        {state === "on" ? (
          <Button variant="secondary" size="lg" onClick={() => stopRef.current()}>
            {t("Arrêter la caméra", "Stop camera")}
          </Button>
        ) : (
          <Button size="lg" onClick={start}>
            <Icon name="camera" className="h-4 w-4" /> {t("Ouvrir la caméra", "Open camera")}
          </Button>
        )}
        <Button variant="secondary" onClick={simulate}>
          {t("Simuler un scan (démo)", "Simulate a scan (demo)")}
        </Button>
      </div>

      {result && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-[rgba(2,10,7,0.75)] p-4 sm:items-center" role="dialog" aria-modal="true">
          <div className="glass glow rise w-full max-w-sm rounded-3xl bg-[#071a13] p-6">
            {"error" in result ? (
              <p className="text-sm">{result.error}</p>
            ) : (
              <>
                <p className="kicker">{result.status === "new" ? t("Contact échangé", "Contact exchanged") : result.status === "self" ? t("Ton badge", "Your badge") : t("Déjà dans tes contacts", "Already in your contacts")}</p>
                <div className="mt-3 flex items-center gap-3">
                  <Face p={result.person} size={52} />
                  <div className="min-w-0">
                    <p className="serif text-2xl leading-tight">
                      {result.person.firstName} {result.person.lastName}
                    </p>
                    <p className="truncate text-sm text-ink-2">
                      {result.person.role} · {result.person.company}
                    </p>
                  </div>
                </div>
                {result.status === "new" && <p className="mt-3 text-sm text-ink-2">{t("Chacun voit maintenant les coordonnées que l'autre a choisi de partager.", "You now both see the details the other chose to share.")}</p>}
              </>
            )}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Button variant="secondary" onClick={() => setResult(null)}>
                {t("Fermer", "Close")}
              </Button>
              <Button onClick={() => router.push("/moi/contacts" + ("person" in result ? `?c=${encodeURIComponent((result.person.email || result.person.id).toLowerCase())}` : ""))}>{t("Mes contacts", "My contacts")}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
