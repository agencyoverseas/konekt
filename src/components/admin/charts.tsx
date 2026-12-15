"use client";

import { useId } from "react";

/*
  Graphiques en SVG pur (pas de librairie) : courbe douce avec dégradé et anneau de statuts.
  Couleurs de la famille vert-crème-or ; chiffres lisibles sans survol (valeurs écrites).
*/

export function AreaChart({ labels, values, height = 220, unit = "" }: { labels: string[]; values: number[]; height?: number; unit?: string }) {
  const gid = useId();
  const W = 640;
  const H = height;
  const pad = { l: 34, r: 12, t: 16, b: 28 };
  const max = Math.max(1, ...values);
  const nice = max <= 5 ? 5 : Math.ceil(max / 5) * 5;
  const x = (i: number) => pad.l + (values.length <= 1 ? 0 : (i / (values.length - 1)) * (W - pad.l - pad.r));
  const y = (v: number) => pad.t + (1 - v / nice) * (H - pad.t - pad.b);
  const pts = values.map((v, i) => [x(i), y(v)] as const);
  // Courbe lissée (Catmull-Rom -> Bézier), sans dépasser sous zéro.
  const path = pts.reduce((d, [px, py], i) => {
    if (i === 0) return `M${px},${py}`;
    const [x0, y0] = pts[i - 2] ?? pts[i - 1];
    const [x1, y1] = pts[i - 1];
    const [x3, y3] = pts[i + 1] ?? [px, py];
    const c1x = x1 + (px - x0) / 6;
    const c1y = Math.min(y(0), y1 + (py - y0) / 6);
    const c2x = px - (x3 - x1) / 6;
    const c2y = Math.min(y(0), py - (y3 - y1) / 6);
    return `${d} C${c1x},${c1y} ${c2x},${c2y} ${px},${py}`;
  }, "");
  const area = pts.length ? `${path} L${pts[pts.length - 1][0]},${y(0)} L${pts[0][0]},${y(0)} Z` : "";
  const step = Math.max(1, Math.ceil(labels.length / 7));
  const lastI = values.length - 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={labels.map((l, i) => `${l} : ${values[i]}${unit}`).join(", ")}>
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#2e6b4f" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#2e6b4f" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={pad.l} x2={W - pad.r} y1={y(nice * f)} y2={y(nice * f)} stroke="#e3dccb" strokeDasharray={f ? "3 4" : undefined} />
          <text x={pad.l - 8} y={y(nice * f) + 4} textAnchor="end" fontSize="11" fill="#5f675f">
            {Math.round(nice * f)}
          </text>
        </g>
      ))}
      <path d={area} fill={`url(#${gid})`} />
      <path d={path} fill="none" stroke="#2e6b4f" strokeWidth="2.5" strokeLinecap="round" />
      {labels.map((l, i) =>
        i % step === 0 || i === lastI ? (
          <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === lastI ? "end" : "middle"} fontSize="11" fill="#5f675f">
            {l}
          </text>
        ) : null
      )}
      {lastI >= 0 && (
        <g>
          <circle cx={pts[lastI][0]} cy={pts[lastI][1]} r="5" fill="#c8a96a" stroke="#fbf9f3" strokeWidth="2" />
          <text x={pts[lastI][0] - 8} y={pts[lastI][1] - 10} textAnchor="end" fontSize="12" fontWeight="700" fill="#1b1f1c">
            {values[lastI]}
            {unit}
          </text>
        </g>
      )}
    </svg>
  );
}

export type Segment = { label: string; value: number; color: string };

export function Donut({ segments, center, sub, size = 168 }: { segments: Segment[]; center: string; sub: string; size?: number }) {
  const total = segments.reduce((t, s) => t + s.value, 0) || 1;
  const r = 60;
  const c = 2 * Math.PI * r;
  // Début de chaque segment (somme des précédents), calculé avant le rendu.
  const lens = segments.map((s) => (s.value / total) * c);
  const starts = lens.map((_, i) => lens.slice(0, i).reduce((x, y) => x + y, 0));
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={segments.map((s) => `${s.label} : ${s.value}`).join(", ")}>
        <circle cx="80" cy="80" r={r} fill="none" stroke="#ece6d8" strokeWidth="18" />
        {segments.map((s, i) => {
          const len = lens[i];
          return (
            <circle
              key={s.label}
              cx="80"
              cy="80"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="18"
              strokeDasharray={`${Math.max(0, len - 2)} ${c}`}
              strokeDashoffset={-starts[i]}
              transform="rotate(-90 80 80)"
            />
          );
        })}
        <text x="80" y="78" textAnchor="middle" fontSize="28" fontWeight="800" fill="#1b1f1c">
          {center}
        </text>
        <text x="80" y="98" textAnchor="middle" fontSize="11" fill="#5f675f">
          {sub}
        </text>
      </svg>
      <ul className="min-w-36 flex-1 space-y-2 text-sm">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
            <span className="flex-1 text-ink-2">{s.label}</span>
            <span className="num font-bold">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Onglets compacts (7J / 30J style de la référence). */
export function Tabs<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="flex rounded-full border border-line bg-paper p-0.5 text-xs font-bold" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} role="tab" aria-selected={value === o.id} onClick={() => onChange(o.id)} className={value === o.id ? "h-7 rounded-full bg-forest px-3 text-white" : "h-7 rounded-full px-3 text-ink-2 hover:text-ink"}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
