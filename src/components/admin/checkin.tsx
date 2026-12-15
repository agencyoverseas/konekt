"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Card, Pill, cx, inputCls } from "@/components/ui";
import { Initials } from "@/components/initials";
import { useStore, useT } from "@/lib/store";
import { roundIndex } from "@/lib/metrics";
import type { KEvent, Participant, TablePlan } from "@/lib/types";

type Detector = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };

/*
  Accueil / check-in
  - Scan du QR du badge participant (caméra, via BarcodeDetector quand le navigateur le propose : Chrome Android, Edge…)
  - Recherche manuelle par nom ou entreprise
  - Compteur en direct + liste des arrivées. Les absents sortent du planning quand l'événement est « en cours ».
*/
export function CheckIn({ event, people, plan }: { event: KEvent; people: Participant[]; plan: TablePlan }) {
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
  // À l'accueil, on annonce sa table à la personne qui arrive.
  const lastP = present[0];
  const seat = event.format === "tables" && lastP ? plan[roundIndex(event)]?.find((x) => x.members.includes(lastP.id))?.table : undefined;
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
    <div className="grid gap-4 lg:grid-cols-12">
      <section className="lg:col-span-5">
        <div className="rounded-2xl bg-forest p-6 text-white" aria-live="polite">
          <div className="flex items-center gap-2">
            <span className={cx("h-2.5 w-2.5 rounded-full", event.status === "live" ? "animate-pulse bg-gold" : "bg-white/40")} aria-hidden />
            <p className="text-xs font-bold tracking-wider text-forest-ink/80 uppercase">{event.status === "live" ? t("En direct", "Live") : t("Avant ouverture", "Before opening")}</p>
          </div>
          <p className="num mt-3 text-7xl font-bold tracking-tight">
            {present.length}
            <span className="text-3xl font-semibold text-forest-ink/60">/{people.length}</span>
          </p>
          <p className="mt-1 text-sm text-forest-ink/80">{t(`présents · ${pct} % des inscrits`, `present · ${pct}% of registered`)}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15">
            <div className="h-2 rounded-full bg-gold transition-all" style={{ width: `${pct}%` }} />
          </div>
          {(last || lastP) && (
            <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm">
              {t("Dernière arrivée", "Latest arrival")} : <strong>{last || `${lastP?.firstName} ${lastP?.lastName}`}</strong>
              {seat && <span className="ml-auto rounded-full bg-gold px-2.5 py-0.5 text-xs font-extrabold text-forest">{t(`Table ${seat}`, `Table ${seat}`)}</span>}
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
          {scanning && <video ref={video} className="aspect-video w-full rounded-2xl bg-ink" muted playsInline />}
          {scanMsg && <p className="text-sm text-warn">{scanMsg}</p>}
          <input className={inputCls} placeholder={t("Rechercher un nom ou une entreprise", "Search name or company")} value={q} onChange={(e) => setQ(e.target.value)} />
          {results.length > 0 && (
            <ul className="divide-y divide-line rounded-2xl border border-line bg-card">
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

      <section className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
        <Card title={<>{t("Présents", "Present")} <span className="num text-ink-3">({present.length})</span></>}>
          <ul className="-mt-1 max-h-[32rem] divide-y divide-line overflow-auto">
            {present.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2 text-sm">
                <Initials first={p.firstName} last={p.lastName} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {p.firstName} {p.lastName}
                  </span>
                  <span className="block truncate text-xs text-ink-3">{p.company}</span>
                </span>
                <Pill tone="ok" className="num">{p.checkInAt}</Pill>
              </li>
            ))}
          </ul>
        </Card>
        <Card title={<>{t("Pas encore arrivés", "Not arrived yet")} <span className="num text-ink-3">({absent.length})</span></>}>
          <p className="-mt-2 text-xs text-ink-3">
            {event.status !== "live" ? t("Ils restent au planning jusqu'à l'ouverture.", "They stay in the schedule until opening.") : event.format === "tables" ? t("Leur chaise reste vide : l'algo propose de rééquilibrer les tables.", "Their seat stays empty: the algorithm proposes rebalancing.") : t("Retirés du planning tant qu'ils ne sont pas pointés.", "Removed from the schedule until checked in.")}
          </p>
          <ul className="mt-2 max-h-[30rem] divide-y divide-line overflow-auto">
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
        </Card>
      </section>
    </div>
  );
}
