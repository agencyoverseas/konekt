"use client";

import { Avatar, cx } from "@/components/ui";
import { tableStatus, type TableStatus } from "@/lib/tables";
import type { KEvent, Participant, SeatTable } from "@/lib/types";

export const STATUS_STYLE: Record<TableStatus, { ring: string; fill: string; text: string }> = {
  full: { ring: "#2e6b4f", fill: "#cfe3c8", text: "#0f3d2e" },
  ok: { ring: "#9cc49a", fill: "#e4efdf", text: "#0f3d2e" },
  incomplete: { ring: "#e0a448", fill: "#f2d7a6", text: "#8a5a12" },
  empty: { ring: "#d9b7ab", fill: "#f1c9bd", text: "#a63a2a" },
};

/*
  Une table ronde vue de dessus : la table au centre (numéro + remplissage),
  les chaises autour. Chaise pleine = présent (initiales), pointillée = inscrit absent, vide = place libre.
  On peut glisser une personne d'une table à l'autre (ordinateur) ; sur téléphone on passe par le panneau.
*/
export function RoundTable({
  event,
  table,
  byId,
  present,
  selected,
  onSelect,
  onDrop,
  zoneColor,
  highlight,
}: {
  event: KEvent;
  table: SeatTable;
  byId: Map<string, Participant>;
  present: (id: string) => boolean;
  selected?: boolean;
  onSelect?: () => void;
  onDrop?: (personId: string) => void;
  zoneColor: string;
  highlight?: string;
}) {
  const { status, seated } = tableStatus(event, table, present);
  const st = STATUS_STYLE[status];
  const seats = Math.max(event.tableSize, table.members.length);
  const R = 46;
  const live = event.status === "live" || event.status === "closed";
  return (
    <button
      type="button"
      onClick={onSelect}
      onDragOver={(e) => onDrop && e.preventDefault()}
      onDrop={(e) => {
        const id = e.dataTransfer.getData("text/konekt-person");
        if (id && onDrop) onDrop(id);
      }}
      className={cx("group relative flex flex-col items-center rounded-2xl p-1.5 transition-colors", selected ? "bg-gold-soft" : "hover:bg-paper-2")}
      aria-label={`Table ${table.table} : ${seated}/${event.tableSize}`}
      aria-pressed={selected}
    >
      <svg viewBox="0 0 140 140" className="h-[124px] w-[124px]">
        <circle cx="70" cy="70" r="30" fill={st.fill} stroke={st.ring} strokeWidth="3" />
        <text x="70" y="68" textAnchor="middle" fontSize="18" fontWeight="800" fill={st.text}>
          {table.table}
        </text>
        <text x="70" y="84" textAnchor="middle" fontSize="11" fontWeight="700" fill={st.text}>
          {seated}/{event.tableSize}
        </text>
        {Array.from({ length: seats }).map((_, i) => {
          const a = (i / seats) * Math.PI * 2 - Math.PI / 2;
          const x = 70 + R * Math.cos(a);
          const y = 70 + R * Math.sin(a);
          const id = table.members[i];
          const p = id ? byId.get(id) : undefined;
          const here = id ? (live ? present(id) : true) : false;
          const isHl = !!highlight && id === highlight;
          return (
            <g key={i}>
              <circle
                cx={x}
                cy={y}
                r="13"
                fill={!id ? "#fbf9f3" : here ? (isHl ? "#c8a96a" : zoneColor) : "#fbf9f3"}
                stroke={!id ? "#e3dccb" : here ? "#fbf9f3" : "#b9aa8c"}
                strokeWidth="2"
                strokeDasharray={id && !here ? "3 3" : undefined}
              />
              {p && (
                <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill={here ? "#fff" : "#8a7d63"}>
                  {(p.firstName[0] ?? "") + (p.lastName[0] ?? "")}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </button>
  );
}

/** Petite fiche glissable d'un membre de table. */
export function MemberChip({ p, here, onMove, tables, current, label }: { p: Participant; here: boolean; onMove: (to: number) => void; tables: SeatTable[]; current: number; label: string }) {
  return (
    <li
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/konekt-person", p.id)}
      className={cx("flex cursor-grab items-center gap-3 rounded-xl border border-line bg-card px-3 py-2 active:cursor-grabbing", !here && "opacity-60")}
    >
      <Avatar first={p.firstName} last={p.lastName} size={32} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">
          {p.firstName} {p.lastName}
        </span>
        <span className="block truncate text-xs text-ink-3">{p.company}</span>
      </span>
      <select
        aria-label={label}
        className="h-8 rounded-lg border border-line bg-paper px-1 text-xs font-semibold"
        value={current}
        onChange={(e) => onMove(Number(e.target.value))}
        onClick={(e) => e.stopPropagation()}
      >
        {tables.map((t) => (
          <option key={t.table} value={t.table}>
            T{t.table}
          </option>
        ))}
      </select>
    </li>
  );
}
