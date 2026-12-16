import { QRCodeSVG } from "qrcode.react";
import { asset } from "@/lib/base";
import { cx } from "@/components/ui";
import type { Participant } from "@/lib/types";

/*
  Carte KONEKT noire et or (carte de visite digitale), inspirée d'une carte bancaire premium.
  Posée sur l'image 3D de cristaux émeraude quand `scene` est vrai.
*/
export function KonektCard({ p, qr, className, tilt = true }: { p?: Pick<Participant, "firstName" | "lastName" | "role" | "company">; qr?: string; className?: string; tilt?: boolean }) {
  return (
    <div
      className={cx("relative aspect-[1.586] w-full overflow-hidden rounded-[1.35rem] p-5 text-[#f3e6c4]", tilt && "float", className)}
      style={{
        background: "linear-gradient(135deg, #16221d 0%, #070b09 45%, #0d1712 100%)",
        boxShadow: "0 0 0 1px rgba(217,185,116,0.55), inset 0 1px 0 rgba(255,255,255,0.12), 0 30px 60px -20px rgba(0,0,0,0.8), 0 0 50px -10px rgba(79,227,168,0.35)",
      }}
    >
      {/* Reflets : veine émeraude et liseré or. */}
      <span aria-hidden className="pointer-events-none absolute -top-1/3 -right-1/4 h-[150%] w-2/3 rotate-12 bg-[linear-gradient(100deg,transparent,rgba(79,227,168,0.16),transparent)]" />
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_80%_0%,rgba(217,185,116,0.18),transparent)]" />
      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between">
          <span className="text-[13px] font-extrabold tracking-[0.38em]">KONEKT</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/brand/konekt-kx.png")} alt="" className="h-7 w-7 opacity-90" />
        </div>
        <span aria-hidden className="mt-4 h-8 w-11 rounded-md bg-[linear-gradient(135deg,#f2dca0,#b08a45_60%,#e8cf8e)] shadow-inner" />
        <div className="mt-auto flex items-end justify-between gap-3">
          <div className="min-w-0">
            {p ? (
              <>
                <p className="serif truncate text-2xl leading-none text-[#f6ead0]">
                  {p.firstName} {p.lastName}
                </p>
                <p className="mt-1.5 truncate text-[11px] tracking-[0.16em] text-[#d9b974] uppercase">{p.role}</p>
                <p className="truncate text-xs text-[#cbbf9f]">{p.company}</p>
              </>
            ) : (
              <p className="serif text-2xl leading-none">Konekt</p>
            )}
          </div>
          {qr && (
            <span className="shrink-0 rounded-lg bg-[#f6ead0] p-1.5">
              <QRCodeSVG value={qr} size={58} bgColor="#f6ead0" fgColor="#0a120e" level="M" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
