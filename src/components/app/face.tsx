import { cx } from "@/components/ui";
import type { Participant } from "@/lib/types";

/** Photo du participant si elle existe, sinon ses initiales en or sur vert profond. */
export function Face({ p, size = 44, className }: { p: Pick<Participant, "firstName" | "lastName" | "photo">; size?: number; className?: string }) {
  const initials = `${p.firstName[0] ?? "?"}${p.lastName[0] ?? ""}`.toUpperCase();
  if (p.photo)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={p.photo} alt="" width={size} height={size} className={cx("shrink-0 rounded-full object-cover ring-1 ring-[var(--line)]", className)} style={{ width: size, height: size }} />
    );
  return (
    <span
      aria-hidden
      className={cx("inline-flex shrink-0 items-center justify-center rounded-full font-bold text-gold ring-1 ring-[rgba(217,185,116,0.35)]", className)}
      style={{ width: size, height: size, fontSize: size * 0.36, background: "radial-gradient(circle at 30% 25%, #1c5540, #0a241b)" }}
    >
      {initials}
    </span>
  );
}
