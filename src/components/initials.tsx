import { cx } from "./ui";

/** Monogramme à la place d'une photo : en B2B on juge l'entreprise, pas le visage. */
export function Initials({ first, last, size = "md", muted }: { first: string; last: string; size?: "sm" | "md" | "lg"; muted?: boolean }) {
  const s = { sm: "h-9 w-9 text-xs", md: "h-12 w-12 text-sm", lg: "h-20 w-20 text-2xl" }[size];
  return (
    <span className={cx("inline-flex shrink-0 items-center justify-center rounded-full font-bold", s, muted ? "bg-paper-2 text-ink" : "bg-forest text-gold")} aria-hidden>
      {(first[0] ?? "?").toUpperCase()}
      {(last[0] ?? "").toUpperCase()}
    </span>
  );
}
