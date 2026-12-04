"use client";

import { useNotifications } from "@/components/notifications";
import { Speaker, SpeakerMuted } from "@/components/icons";

/** FR-10: toggle mute + volume + unlock audio. disimpan lokal. */
export function SoundToggle() {
  const { muted, volume, audioUnlocked, setMuted, setVolume, unlock } = useNotifications();
  return (
    <div className="flex items-center gap-2 rounded-2xl border-2 border-ink/10 bg-paper px-3 py-2 shadow-chunky-sm">
      <button
        type="button"
        onClick={() => setMuted(!muted)}
        aria-pressed={muted}
        className="rounded-xl px-2 py-1 text-lg hover:bg-black/5"
        title={muted ? "Aktifkan suara" : "Matikan suara"}
      >
        {muted ? <SpeakerMuted size={18} /> : <Speaker size={18} />}
        <span className="sr-only">{muted ? "Aktifkan suara" : "Matikan suara"}</span>
      </button>
      <label className="flex items-center gap-1 text-xs font-bold text-ink-soft">
        <span className="sr-only">Volume</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          disabled={muted}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume suara"
          className="h-2 w-20 accent-coral"
        />
      </label>
      {!audioUnlocked && (
        <button
          type="button"
          onClick={() => void unlock()}
          className="rounded-xl bg-coral px-2 py-1 text-xs font-bold text-white hover:opacity-90"
        >
          Aktifkan suara
        </button>
      )}
    </div>
  );
}
