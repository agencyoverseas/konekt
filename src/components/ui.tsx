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
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.05 ? "#ffffff" : "#1b1f1c";
}

/** Applique la couleur du client à tout ce qui est dedans (marque blanche : accent seulement). */
export function BrandScope({ client, children, className }: { client?: Client; children: React.ReactNode; className?: string }) {
  const color = client?.color ?? "#0f3d2e";
  return (
    <div className={className} style={{ ["--brand" as string]: color, ["--brand-ink" as string]: inkOn(color) }}>
      {children}
    </div>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" | "forest"; size?: "sm" | "md" | "lg" };

const btnBase = "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
const btnVariants = {
  primary: "bg-brand text-brand-ink hover:opacity-90",
  forest: "bg-forest text-white hover:bg-forest-2",
  secondary: "border border-line bg-card text-ink hover:border-ink-3",
  ghost: "text-ink-2 hover:text-ink hover:bg-paper-2",
  danger: "border border-bad/40 text-bad hover:bg-bad hover:text-white",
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
      className={cx("min-h-9 rounded-full border px-3.5 py-1.5 text-left text-sm transition-colors", active ? "border-brand bg-brand text-brand-ink" : "border-line bg-card text-ink hover:border-ink-3")}
    >
      {children}
    </button>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-3">{hint}</span>}
    </label>
  );
}

export const inputCls = "h-10 w-full rounded-xl border border-line bg-card px-3 text-sm text-ink outline-none focus:border-leaf";

export function Card({ className, children, title, action }: { className?: string; children: React.ReactNode; title?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className={cx("min-w-0 rounded-2xl border border-line bg-card", /\bp-0\b/.test(className ?? "") ? "" : "p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-base font-bold tracking-tight">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <div className="kicker">{label}</div>
      <div className="num mt-1 text-3xl font-extrabold tracking-tight">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-ink-3">{sub}</div>}
    </div>
  );
}

/** Carte KPI façon tableau de bord : icône, valeur, tendance. */
export function Kpi({ label, value, sub, icon, tone = "mint", className }: { className?: string; label: string; value: React.ReactNode; sub?: React.ReactNode; icon?: React.ReactNode; tone?: "mint" | "amber" | "rose" | "gold" }) {
  const bg = { mint: "bg-mint text-forest", amber: "bg-amber text-warn", rose: "bg-rose text-bad", gold: "bg-gold-soft text-forest" }[tone];
  return (
    <div className={cx("pop min-w-0 rounded-2xl border border-line bg-card p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink-2">{label}</span>
        {icon && <span className={cx("inline-flex h-8 w-8 items-center justify-center rounded-lg", bg)}>{icon}</span>}
      </div>
      <div className="num mt-2 text-[1.9rem] leading-none font-extrabold tracking-tight">{value}</div>
      {sub && <div className="mt-2 text-xs text-ink-3">{sub}</div>}
    </div>
  );
}

export type PillTone = "ok" | "warn" | "bad" | "neutral" | "gold" | "forest";
export function Pill({ tone = "neutral", children, className }: { tone?: PillTone; children: React.ReactNode; className?: string }) {
  const t = {
    ok: "bg-mint text-forest",
    warn: "bg-amber text-warn",
    bad: "bg-rose text-bad",
    neutral: "bg-paper-2 text-ink-2",
    gold: "bg-gold-soft text-forest",
    forest: "bg-forest text-white",
  }[tone];
  return <span className={cx("inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-bold whitespace-nowrap", t, className)}>{children}</span>;
}

export function ScoreBadge({ score }: { score: number }) {
  return (
    <span className="num inline-flex h-7 items-center rounded-full bg-brand px-2.5 text-sm font-bold text-brand-ink" aria-label={`${score} %`}>
      {score} %
    </span>
  );
}

export function LangSwitch({ dark }: { dark?: boolean }) {
  const { lang, setLang } = useStore();
  return (
    <div className={cx("flex rounded-full p-0.5 text-xs font-bold", dark ? "bg-white/10" : "border border-line bg-card")} role="group" aria-label="Langue / Language">
      {(["fr", "en"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cx("h-7 w-9 rounded-full uppercase", lang === l ? (dark ? "bg-gold text-forest" : "bg-forest text-white") : dark ? "text-forest-ink/80 hover:text-white" : "text-ink-2 hover:text-ink")}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function Logo({ client, small }: { client?: Client; small?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cx("inline-flex items-center justify-center rounded-lg bg-brand font-extrabold text-brand-ink", small ? "h-7 min-w-7 px-1 text-[11px]" : "h-9 min-w-9 px-1.5 text-xs")}>{client?.logoText ?? "K"}</span>
      <span className={cx("font-bold tracking-tight", small ? "text-sm" : "text-base")}>{client?.shortName ?? "Konekt"}</span>
    </span>
  );
}

/** Marque Konekt (sidebar) : K or sur vert. */
export function KonektMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <rect width="512" height="512" rx="112" fill="#17503d" />
      <rect x="128" y="112" width="64" height="288" rx="12" fill="#c8a96a" />
      <polygon points="220,256 352,112 420,112 288,256 420,400 352,400" fill="#fbf9f3" />
    </svg>
  );
}

export function Loading() {
  return <div className="p-8 text-sm text-ink-3">Chargement…</div>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-ink-3">{children}</div>;
}

export function Bar({ value, max, label, color }: { value: number; max: number; label: string; color?: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="grid grid-cols-[minmax(0,10rem)_1fr_3rem] items-center gap-3 text-sm">
      <span className="truncate text-ink-2">{label}</span>
      <span className="h-2.5 overflow-hidden rounded-full bg-paper-2">
        <span className="grow-x block h-2.5 rounded-full bg-leaf" style={{ width: `${pct}%`, background: color }} />
      </span>
      <span className="num text-right font-semibold">{value}</span>
    </div>
  );
}

export function Avatar({ first, last, size = 36, tone }: { first: string; last: string; size?: number; tone?: string }) {
  const initials = `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold text-forest"
      style={{ width: size, height: size, fontSize: size * 0.36, background: tone ?? "var(--mint)" }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
