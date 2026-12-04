"use client";

import { useState } from "react";
import { loadIdentity } from "@/lib/identity";
import { BloodDrop, Confetti, Wrong } from "@/components/icons";

/** FR-03 FlagInput + tombol Submit; feedback benar / salah tanpa bocorkan flag. */
export function FlagInput({ challengeId, onSolved }: { challengeId: string; onSolved?: () => void }) {
  const [flag, setFlag] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "correct" | "wrong" | "limited">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const id = loadIdentity();
    if (!id) {
      setState("wrong");
      setMsg("Masuk dulu dengan nama kamu.");
      return;
    }
    if (!flag.trim()) return;
    setState("loading");
    try {
      const res = await fetch(`/api/challenges/${challengeId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flag, userId: id.userId, userName: id.name }),
      });
      if (res.status === 429) {
        setState("limited");
        setMsg("Terlalu banyak percobaan. Tunggu sebentar ya.");
        return;
      }
      const data = (await res.json()) as { correct: boolean; isFirstBlood?: boolean; alreadySolved?: boolean };
      if (data.correct) {
        setState("correct");
        setMsg(
          data.alreadySolved
            ? "Flag benar! Kamu sudah pernah solve."
            : data.isFirstBlood
              ? "FIRST BLOOD! Kamu yang pertama!"
              : "Flag benar!"
        );
        setFlag("");
        onSolved?.();
      } else {
        setState("wrong");
        setMsg("Flag salah. Coba lagi");
      }
    } catch {
      setState("wrong");
      setMsg("Gagal mengirim. Coba lagi.");
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border-2 border-ink/10 bg-cream p-4">
      <label htmlFor={`flag-${challengeId}`} className="mb-1 block font-display font-bold text-ink">
        Submit Flag
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={`flag-${challengeId}`}
          type="text"
          value={flag}
          onChange={(e) => setFlag(e.target.value)}
          placeholder="firstblood{...}"
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-xl border-2 border-ink/15 bg-paper px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-soft/60"
        />
        <button
          type="submit"
          disabled={state === "loading" || !flag.trim()}
          className="rounded-xl border-2 border-ink/20 bg-mint px-4 py-2 font-display font-bold text-ink shadow-chunky-sm hover:opacity-90 disabled:opacity-50"
        >
          {state === "loading" ? "Mengecek..." : "Submit"}
        </button>
      </div>
      <p
        role="status"
        aria-live="polite"
        className={`mt-2 min-h-5 text-sm font-bold ${
          state === "correct" ? "text-success" : state === "wrong" ? "text-coral" : state === "limited" ? "text-coral" : "text-ink-soft"
        }`}
      >
        {state === "correct" ? <Confetti size={16} className="mr-1 inline" /> : state === "wrong" ? <Wrong size={16} className="mr-1 inline" /> : null}
        {msg}
      </p>
    </form>
  );
}
