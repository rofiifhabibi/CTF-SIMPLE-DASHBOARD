
import { useState } from "react";
import { loadIdentity } from "@/lib/identity";
import { Confetti, Wrong } from "@/components/icons";
import { MisteriButton, MisteriInput } from "@/components/misteri";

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
    <form onSubmit={submit} className="border-4 border-pixel-ink bg-clue-butter p-4 shadow-chunky">
      <MisteriInput
        id={`flag-${challengeId}`}
        secret
        label="Submit Flag"
        value={flag}
        onChange={(e) => setFlag(e.target.value)}
        placeholder="firstblood{...}"
        className="w-full flex-1"
      />
      <div className="mt-2">
        <MisteriButton
          type="submit"
          variant="button-primary"
          tone="victory-mint"
          disabled={state === "loading" || !flag.trim()}
        >
          {state === "loading" ? "Mengecek..." : "Submit"}
        </MisteriButton>
      </div>
      <p
        role="status"
        aria-live="polite"
        className={`mt-2 min-h-5 text-sm font-bold ${
          state === "correct" ? "text-arcade-emerald" : state === "wrong" ? "text-arcade-red" : state === "limited" ? "text-arcade-red" : "text-ink-soft"
        }`}
      >
        {state === "correct" ? <Confetti size={16} className="mr-1 inline" /> : state === "wrong" ? <Wrong size={16} className="mr-1 inline" /> : null}
        {msg}
      </p>
    </form>
  );
}
