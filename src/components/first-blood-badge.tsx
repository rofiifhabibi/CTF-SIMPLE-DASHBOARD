import type { FirstBlood } from "@/lib/types";

/** FR-06/07: badge pemenang first blood. */
export function FirstBloodBadge({ firstBlood, className = "" }: { firstBlood: FirstBlood | null; className?: string }) {
  if (!firstBlood) {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full border-2 border-ink/10 bg-paper px-2 py-0.5 text-xs font-bold text-ink-soft ${className}`}>
        🩸 Belum ada pemenang
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border-2 border-firstblood bg-butter px-2 py-0.5 text-xs font-bold text-ink ${className}`}
      title={`First blood oleh ${firstBlood.userName}`}
    >
      🩸 FIRST BLOOD — {firstBlood.userName}
    </span>
  );
}
