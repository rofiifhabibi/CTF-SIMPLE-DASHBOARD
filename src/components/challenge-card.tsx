"use client";

import Link from "next/link";
import type { PublicChallenge } from "@/lib/types";
import { FirstBloodBadge } from "@/components/first-blood-badge";
import { CheckCircle, Puzzle, Rocket } from "@/components/icons";

const CATEGORY_COLORS: Record<string, string> = {
  web: "bg-sky",
  crypto: "bg-lavender",
  forensics: "bg-teal",
  reverse: "bg-peach",
  pwn: "bg-pink",
  misc: "bg-butter",
};
function catColor(cat: string) {
  return CATEGORY_COLORS[cat.toLowerCase()] ?? "bg-peach";
}
const DIFF_LABEL: Record<string, string> = { easy: "Gampang", medium: "Sedang", hard: "Sulit" };

/** FR: ChallengeCard kartun. */
export function ChallengeCard({ challenge }: { challenge: PublicChallenge }) {
  const solved = challenge.solvedByMe;
  return (
    <div data-tour="challenge-card" className="animate-pop rounded-3xl border-2 border-ink/10 bg-paper p-4 shadow-chunky transition-transform hover:-translate-y-1">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className={`rounded-full px-3 py-0.5 text-xs font-bold text-ink ${catColor(challenge.category)}`}>
          {challenge.category}
        </span>
        <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-ink-soft">
          {DIFF_LABEL[challenge.difficulty] ?? challenge.difficulty}
        </span>
      </div>
      <h3 className="font-display text-lg font-bold text-ink">{challenge.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{challenge.description || "Tidak ada deskripsi."}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {challenge.points != null && (
          <span className="rounded-full bg-mint px-2 py-0.5 text-xs font-bold text-ink">{challenge.points} poin</span>
        )}
        <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-ink-soft">
          <span className="inline-flex items-center gap-1"><Puzzle size={12} /> {challenge.solverCount} solver</span>
        </span>
        {solved && <span className="rounded-full bg-success px-2 py-0.5 text-xs font-bold text-ink"><span className="inline-flex items-center gap-1"><CheckCircle size={12} /> Kamu solve!</span></span>}
      </div>

      <div className="mt-3">
        <FirstBloodBadge firstBlood={challenge.firstBlood} />
      </div>

      <div className="mt-4">
        <Link
          href={`/challenge/${challenge.id}`}
          className="inline-flex items-center justify-center rounded-2xl border-2 border-ink/20 bg-coral px-4 py-2 font-display font-bold text-white shadow-chunky-sm hover:opacity-90"
        >
          Buka <Rocket size={16} />
        </Link>
      </div>
    </div>
  );
}
