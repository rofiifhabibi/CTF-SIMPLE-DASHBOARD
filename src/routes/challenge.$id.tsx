
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { ChallengeDetail } from "@/lib/types";
import { loadIdentity } from "@/lib/identity";
import { useNotifications } from "@/components/notifications";
import { SoundToggle } from "@/components/sound-toggle";
import { FirstBloodBadge } from "@/components/first-blood-badge";
import { FlagInput } from "@/components/flag-input";
import { MisteriCard, MisteriTypography } from "@/components/misteri";
import { ClueList } from "@/components/clue-list";
import { AttachmentList } from "@/components/attachment-list";
import { ArrowLeft, Bulb, CheckCircle, Note, Paperclip, Puzzle, Wrong } from "@/components/icons";

const DIFF_LABEL: Record<string, string> = { easy: "Gampang", medium: "Sedang", hard: "Sulit" };

export default function ChallengePage() {
  const params = useParams<{ id: string }>();
  const id = params.id ?? "";
  const [challenge, setChallenge] = useState<ChallengeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const { events } = useNotifications();

  const reload = useCallback(async () => {
    const identity = loadIdentity();
    const q = identity ? `?userId=${encodeURIComponent(identity.userId)}` : "";
    const res = await fetch(`/api/challenges/${id}${q}`, { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { challenge: ChallengeDetail };
      setChallenge(data.challenge);
      setNotFound(false);
    } else {
      setNotFound(true);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => { void reload(); }, [reload]);
  useEffect(() => { void reload(); }, [events.length, reload]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-1 font-bold text-coral underline"><ArrowLeft size={16} /> Kembali ke arena</Link>
        <SoundToggle />
      </div>

      {loading ? (
        <p className="text-ink-soft">Memuat...</p>
      ) : notFound || !challenge ? (
        <div className="rounded-3xl border-2 border-dashed border-ink/20 bg-paper p-8 text-center">
          <div className="text-ink-soft"><Wrong size={42} /></div>
          <p className="mt-2 font-display font-bold text-ink">Misi tidak ditemukan</p>
        </div>
      ) : (
        <article className="space-y-5">
          <MisteriCard className="p-5" role="banner">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sky px-3 py-0.5 text-xs font-bold text-ink">{challenge.category}</span>
              <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-ink-soft">{DIFF_LABEL[challenge.difficulty]}</span>
              {challenge.points != null && <span className="rounded-full bg-mint px-2 py-0.5 text-xs font-bold text-ink">{challenge.points} poin</span>}
            </div>
            <MisteriTypography variant="typography-display" className="text-2xl">{challenge.title}</MisteriTypography>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <FirstBloodBadge firstBlood={challenge.firstBlood} />
              <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-ink-soft"><span className="inline-flex items-center gap-1"><Puzzle size={12} /> {challenge.solverCount} pemecah</span></span>
              {challenge.solvedByMe && <span className="rounded-full bg-success px-2 py-0.5 text-xs font-bold text-ink"><span className="inline-flex items-center gap-1"><CheckCircle size={12} /> Kamu sudah selesaikan misi</span></span>}
            </div>
          </MisteriCard>

          <section className="rounded-3xl border-2 border-ink/10 bg-paper p-5 shadow-chunky-sm">
            <h2 className="mb-2 flex items-center gap-2 font-display font-bold text-ink"><Note size={18} /> Info misi</h2>
            <p className="whitespace-pre-wrap text-sm text-ink">{challenge.description || "Tidak ada deskripsi."}</p>
          </section>

          <section className="rounded-3xl border-2 border-ink/10 bg-paper p-5 shadow-chunky-sm">
            <h2 className="mb-2 flex items-center gap-2 font-display font-bold text-ink"><Bulb size={18} /> Petunjuk</h2>
            <ClueList clues={challenge.clues} />
          </section>

          <section className="rounded-3xl border-2 border-ink/10 bg-paper p-5 shadow-chunky-sm">
            <h2 className="mb-2 flex items-center gap-2 font-display font-bold text-ink"><Paperclip size={18} /> Amplop Bukti</h2>
            <AttachmentList attachments={challenge.attachments} />
          </section>

          <FlagInput challengeId={challenge.id} onSolved={() => void reload()} />
        </article>
      )}
    </main>
  );
}
