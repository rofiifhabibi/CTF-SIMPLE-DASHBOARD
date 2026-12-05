import type { Clue } from "@/lib/types";

/** ClueList kartun. */
export function ClueList({ clues }: { clues: Clue[] }) {
  if (!clues.length) return <p className="text-sm text-ink-soft">Belum ada petunjuk. Coba lihat amplop bukti.</p>;
  return (
    <ol className="space-y-2">
      {clues.map((c, i) => (
        <li key={c.id} className="flex gap-3 rounded-2xl border-2 border-ink/10 bg-butter/60 p-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-coral font-display text-sm font-bold text-white">
            {i + 1}
          </span>
          <span className="text-sm text-ink">{c.content}</span>
        </li>
      ))}
    </ol>
  );
}
