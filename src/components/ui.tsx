"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import type { Client } from "@/lib/types";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** Texte noir ou blanc selon la luminance de la couleur de marque (contraste WCAG). */
export function inkOn(hex: string) {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (1.05) / (L + 0.05) >= (L + 0.05) / 0.05 ? "#ffffff" : "#111111";
}

/** Applique la couleur du client à tout ce qui est dedans (marque blanche). */
export function BrandScope({ client, children, className }: { client?: Client; children: React.ReactNode; className?: string }) {
  const color = client?.color ?? "#0b5cad";
  return (
    <div className={className} style={{ ["--brand" as string]: color, ["--brand-ink" as string]: inkOn(color) }}>
      {children}
    </div>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; size?: "sm" | "md" | "lg" };

const btnBase = "inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
const btnVariants = {
  primary: "bg-brand text-brand-ink hover:opacity-90",
  secondary: "border border-ink text-ink hover:bg-paper-2",
  ghost: "text-ink-2 hover:text-ink hover:bg-paper-2",
  danger: "border border-bad text-bad hover:bg-bad hover:text-white",
};
const btnSizes = { sm: "h-8 px-3 text-sm", md: "h-10 px-4 text-sm", lg: "h-12 px-5 text-base" };

export function Button({ variant = "primary", size = "md", className, ...rest }: BtnProps) {
  return <button className={cx(btnBase, btnVariants[variant], btnSizes[size], className)} {...rest} />;
}

export function ButtonLink({ href, variant = "primary", size = "md", className, children }: { href: string; variant?: BtnProps["variant"]; size?: BtnProps["size"]; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={cx(btnBase, btnVariants[variant], btnSizes[size], className)}>
      {children}
    </Link>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx("min-h-9 border px-3 py-1.5 text-left text-sm transition-colors", active ? "border-brand bg-brand text-brand-ink" : "border-line text-ink hover:border-ink")}
    >
      {children}
    </button>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-3">{hint}</span>}
    </label>
  );
}

export const inputCls = "h-10 w-full border border-line bg-paper px-3 text-sm text-ink outline-none focus:border-ink";

export function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="border-t-2 border-ink pt-3">
      <div className="kicker">{label}</div>
      <div className="num mt-1 text-3xl font-semibold tracking-tight">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-ink-3">{sub}</div>}
    </div>
  );
}

export function ScoreBadge({ score }: { score: number }) {
  return (
    <span className="num inline-flex h-7 items-center bg-brand px-2 text-sm font-semibold text-brand-ink" aria-label={`${score} %`}>
      {score} %
    </span>
  );
}

export function LangSwitch() {
  const { lang, setLang } = useStore();
  return (
    <div className="flex border border-line text-xs font-semibold" role="group" aria-label="Langue / Language">
      {(["fr", "en"] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={cx("h-7 w-9 uppercase", lang === l ? "bg-ink text-white" : "text-ink-2 hover:text-ink")}>
          {l}
        </button>
      ))}
    </div>
  );
}

export function Logo({ client, small }: { client?: Client; small?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cx("inline-flex items-center justify-center bg-brand font-bold text-brand-ink", small ? "h-7 min-w-7 px-1 text-[11px]" : "h-9 min-w-9 px-1.5 text-xs")}>{client?.logoText ?? "K"}</span>
      <span className={cx("font-semibold tracking-tight", small ? "text-sm" : "text-base")}>{client?.shortName ?? "Konekt"}</span>
    </span>
  );
}

export function Loading() {
  return <div className="p-8 text-sm text-ink-3">Chargement…</div>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="border border-dashed border-line p-6 text-center text-sm text-ink-3">{children}</div>;
}

export function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="grid grid-cols-[minmax(0,10rem)_1fr_3rem] items-center gap-3 text-sm">
      <span className="truncate text-ink-2">{label}</span>
      <span className="h-3 bg-paper-2">
        <span className="block h-3 bg-brand" style={{ width: `${pct}%` }} />
      </span>
      <span className="num text-right font-medium">{value}</span>
    </div>
  );
}
