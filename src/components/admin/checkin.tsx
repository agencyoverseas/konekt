"use client";

import { useEffect, useRef, useState } from "react";
import { Button, cx, inputCls } from "@/components/ui";
import { Initials } from "@/components/initials";
import { useStore, useT } from "@/lib/store";
import type { KEvent, Participant } from "@/lib/types";

type Detector = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };

/*
  Accueil / check-in
  - Scan du QR du badge participant (caméra, via BarcodeDetector quand le navigateur le propose : Chrome Android, Edge…)
  - Recherche manuelle par nom ou entreprise
  - Compteur en direct + liste des arrivées. Les absents sortent du planning quand l'événement est « en cours ».
*/
export function CheckIn({ event, people }: { event: KEvent; people: Participant[] }) {
  const { checkIn, simulateArrival } = useStore();
  const t = useT();
  const [q, setQ] = useState("");
  const [auto, setAuto] = useState(false);
  const [last, setLast] = useState<string>("");
  const [scanning, setScanning] = useState(false);
  const [scanMsg, setScanMsg] = useState("");
  const video = useRef<HTMLVideoElement>(null);

  const present = people.filter((p) => p.checkedIn).sort((a, b) => (b.checkInAt ?? "").localeCompare(a.checkInAt ?? ""));
  const absent = people.filter((p) => !p.checkedIn);
  const pct = people.length ? Math.round((present.length / people.length) * 100) : 0;
  const results = q.length >= 2 ? people.filter((p) => `${p.firstName} ${p.lastName} ${p.company}`.toLowerCase().includes(q.toLowerCase())).slice(0, 8) : [];

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => {
      const p = simulateArrival(event.id);
      if (p) setLast(`${p.firstName} ${p.lastName}`);
      else setAuto(false);
    }, 2500);
    return () => clearInterval(id);
  }, [auto, event.id, simulateArrival]);

  useEffect(() => {
    if (!scanning) return;
    const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    let stream: MediaStream | null = null;
    let stop = false;
    (async () => {
      if (!BD) {
        setScanMsg(t("Ce navigateur ne lit pas les QR codes : utilise la recherche par nom.", "This browser cannot read QR codes: use name search."));
        setScanning(false);
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (!video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        const det = new BD({ formats: ["qr_code"] });
        while (!stop) {
          const codes = await det.detect(video.current).catch(() => []);
          const hit = codes.find((c) => c.rawValue.startsWith("konekt:checkin:"));
          if (hit) {
            const id = hit.rawValue.replace("konekt:checkin:", "");
            const p = people.find((x) => x.id === id);
            if (p) {
              checkIn(p.id);
              setLast(`${p.firstName} ${p.lastName}`);
            } else setScanMsg(t("Badge d'un autre événement.", "Badge from another event."));
            await new Promise((r) => setTimeout(r, 1500));
          }
          await new Promise((r) => setTimeout(r, 300));
        }
      } catch {
        setScanMsg(t("Caméra indisponible.", "Camera unavailable."));
        setScanning(false);
      }
    })();
    return () => {
      stop = true;
      stream?.getTracks().forEach((tr) => tr.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on ne relance la caméra que sur scanning
  }, [scanning]);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <section className="lg:col-span-5">
        <div className="border-2 border-ink p-6" aria-live="polite">
          <div className="flex items-center gap-2">
            <span className={cx("h-2.5 w-2.5", event.status === "live" ? "bg-ok" : "bg-ink-3")} aria-hidden />
            <p className="kicker">{event.status === "live" ? t("En direct", "Live") : t("Avant ouverture", "Before opening")}</p>
          </div>
          <p className="num mt-3 text-7xl font-bold tracking-tight">
            {present.length}
            <span className="text-3xl font-semibold text-ink-3">/{people.length}</span>
          </p>
          <p className="mt-1 text-sm text-ink-2">{t(`présents · ${pct} % des inscrits`, `present · ${pct}% of registered`)}</p>
          <div className="mt-4 h-2 bg-paper-2">
            <div className="h-2 bg-brand" style={{ width: `${pct}%` }} />
          </div>
          {last && (
            <p className="mt-4 border-l-2 border-ok pl-3 text-sm">
              {t("Dernière arrivée", "Latest arrival")} : <strong>{last}</strong>
            </p>
          )}
        </div>

        <div className="mt-6 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => setScanning((s) => !s)}>
              {scanning ? t("Arrêter le scan", "Stop scanning") : t("Scanner un badge", "Scan a badge")}
            </Button>
            <Button variant="secondary" onClick={() => setAuto((a) => !a)} disabled={!absent.length}>
              {auto ? t("Stop simulation", "Stop simulation") : t("Simuler des arrivées", "Simulate arrivals")}
            </Button>
          </div>
          {scanning && <video ref={video} className="aspect-video w-full bg-ink" muted playsInline />}
          {scanMsg && <p className="text-sm text-warn">{scanMsg}</p>}
          <input className={inputCls} placeholder={t("Rechercher un nom ou une entreprise", "Search name or company")} value={q} onChange={(e) => setQ(e.target.value)} />
          {results.length > 0 && (
            <ul className="divide-y divide-line border border-line">
              {results.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 truncate">
                    <strong>
                      {p.firstName} {p.lastName}
                    </strong>{" "}
                    · {p.company}
                  </span>
                  <Button
                    size="sm"
                    variant={p.checkedIn ? "ghost" : "primary"}
                    onClick={() => {
                      checkIn(p.id, !p.checkedIn);
                      if (!p.checkedIn) setLast(`${p.firstName} ${p.lastName}`);
                    }}
                  >
                    {p.checkedIn ? t("Annuler", "Undo") : t("Pointer", "Check in")}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="grid gap-8 sm:grid-cols-2 lg:col-span-7">
        <div>
          <h3 className="kicker">
            {t("Présents", "Present")} <span className="num">({present.length})</span>
          </h3>
          <ul className="mt-2 max-h-[32rem] divide-y divide-line overflow-auto border-t-2 border-ink">
            {present.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2 text-sm">
                <Initials first={p.firstName} last={p.lastName} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {p.firstName} {p.lastName}
                  </span>
                  <span className="block truncate text-xs text-ink-3">{p.company}</span>
                </span>
                <span className="num text-xs text-ink-3">{p.checkInAt}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="kicker">
            {t("Pas encore arrivés", "Not arrived yet")} <span className="num">({absent.length})</span>
          </h3>
          <p className="mt-1 text-xs text-ink-3">
            {event.status === "live" ? t("Retirés du planning tant qu'ils ne sont pas pointés.", "Removed from the schedule until checked in.") : t("Ils restent au planning jusqu'à l'ouverture.", "They stay in the schedule until opening.")}
          </p>
          <ul className="mt-2 max-h-[30rem] divide-y divide-line overflow-auto border-t border-line">
            {absent.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2 text-sm text-ink-2">
                <span className="min-w-0 flex-1 truncate">
                  {p.firstName} {p.lastName} · {p.company}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    checkIn(p.id);
                    setLast(`${p.firstName} ${p.lastName}`);
                  }}
                >
                  {t("Pointer", "Check in")}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
