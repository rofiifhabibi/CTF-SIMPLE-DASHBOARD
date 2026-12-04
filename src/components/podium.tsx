import type { PublicChallenge } from "@/lib/types";
import { Medal, Target, Trophy } from "@/components/icons";

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/**
 * Podium pemenang. Karena tiap challenge CTF hanya punya **1 pemenang**
 * (first blood), podium-nya satu langkah (juara 1). PRD + permintaan user:
 * di akhir, setiap pemenang 1 challenge diberi podium.
 */
export function Podium({ title, winnerName, solvedAt }: { title: string; winnerName: string | null; solvedAt: string | null }) {
  const hasWinner = !!winnerName;
  return (
    <figure className="flex w-44 flex-col items-center">
      <div className="mb-2 text-center">
        <div className="text-coral">{hasWinner ? <Trophy size={34} /> : <Target size={34} />}</div>
        <figcaption className="max-w-[10rem] truncate font-display font-bold text-ink" title={winnerName ?? undefined}>
          {hasWinner ? winnerName : "Belum ada pemenang"}
        </figcaption>
        <p className="max-w-[10rem] truncate text-xs text-ink-soft" title={title}>{title}</p>
        {solvedAt && <p className="text-[10px] text-ink-soft/70">{formatTime(solvedAt)}</p>}
      </div>

      {/* tangga podium juara 1 */}
      <div
        className={[
          "relative flex h-16 w-32 items-center justify-center rounded-t-2xl border-2 border-ink/10 shadow-chunky-sm",
          hasWinner ? "bg-gradient-to-t from-firstblood to-butter" : "bg-gradient-to-t from-ink/10 to-ink/5",
        ].join(" ")}
      >
        <span className="font-display text-xl font-bold text-ink/70">1</span>
        {hasWinner && <span className="absolute -top-3 right-2 text-firstblood"><Medal size={22} /></span>}
      </div>
      <div className="h-2 w-36 rounded-b-md bg-ink/10" />
    </figure>
  );
}

/** Bagian akhir: podium per challenge untuk setiap pemenang (1 per challenge). */
export function PodiumSection({ challenges }: { challenges: PublicChallenge[] }) {
  if (!challenges.length) return null;
  return (
    <section className="mt-10 rounded-3xl border-2 border-ink/10 bg-paper p-5 shadow-chunky-sm">
      <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-ink"><Trophy size={22} /> Podium Pemenang</h2>
      <p className="mb-4 text-sm text-ink-soft">Tiap challenge CTF punya 1 pemenang (first blood). Di akhir, pemenang ditampilkan di podium.</p>
      <div className="flex flex-wrap justify-center gap-6">
        {challenges.map((c) => (
          <Podium
            key={c.id}
            title={c.title}
            winnerName={c.firstBlood?.userName ?? null}
            solvedAt={c.firstBlood?.solvedAt ?? null}
          />
        ))}
      </div>
    </section>
  );
}
