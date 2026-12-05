
import type { CTFEvent, SolveEventPayload } from "@/lib/types";
import { BloodDrop, Confetti } from "@/components/icons";

/** SolveFeed realtime (FR-09). */
export function SolveFeed({ events }: { events: CTFEvent[] }) {
  const solves = events.filter((e) => e.type === "solve" || e.type === "first_blood");
  if (!solves.length) return <p className="text-sm text-ink-soft">Belum ada yang menyelesaikan. Jadilah JUARA PERTAMA!</p>;
  return (
    <ul className="space-y-2">
      {solves.map((e) => {
        const p = e.payload as unknown as SolveEventPayload;
        const first = e.type === "first_blood";
        return (
          <li
            key={e.id}
            className={`rounded-2xl border-2 p-3 text-sm ${first ? "border-firstblood bg-butter" : "border-ink/10 bg-paper"}`}
          >
            <p className="font-display font-bold text-ink">
              {first ? <span className="inline-flex items-center gap-1"><BloodDrop size={14} /> JUARA PERTAMA</span> : <span className="inline-flex items-center gap-1"><Confetti size={14} /> Misi selesai</span>} — {p.userName}
            </p>
            <p className="text-ink-soft">{p.challengeTitle}</p>
            <p className="text-xs text-ink-soft/70">{new Date(p.solvedAt ?? e.createdAt).toLocaleTimeString("id-ID")}</p>
          </li>
        );
      })}
    </ul>
  );
}
