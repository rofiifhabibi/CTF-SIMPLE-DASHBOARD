
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { CTFEvent, SolveEventPayload } from "@/lib/types";
import {
  getMuted,
  getVolume,
  isAudioUnlocked,
  playNotice,
  playSolve,
  setMuted as persistMuted,
  setVolume as persistVolume,
  unlockAudio,
} from "@/lib/audio";
import { useFeed } from "@/lib/use-feed";
import { BloodDrop, Bulb, Confetti, X } from "@/components/icons";

export interface Toast {
  id: string;
  kind: "solve" | "first_blood" | "notice";
  title: string;
  message: string;
  at: string;
}

interface NotificationsCtx {
  events: CTFEvent[];
  toasts: Toast[];
  connected: boolean;
  muted: boolean;
  volume: number;
  audioUnlocked: boolean;
  setMuted: (m: boolean) => void;
  setVolume: (v: number) => void;
  unlock: () => Promise<void>;
  dismiss: (id: string) => void;
}

const Ctx = createContext<NotificationsCtx | null>(null);

export function useNotifications() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useNotifications harus di dalam NotificationProvider");
  return ctx;
}

function describe(e: CTFEvent): { kind: Toast["kind"]; title: string; message: string } | null {
  const p = e.payload as Partial<SolveEventPayload> & { challengeTitle?: string; filename?: string };
  const title = p.challengeTitle ?? "Challenge";
  switch (e.type) {
    case "first_blood":
      return { kind: "first_blood", title: `JUARA PERTAMA — ${p.userName ?? "?"}`, message: `${p.userName} pertama menyelesaikan misi "${title}"!` };
    case "solve":
      return { kind: "solve", title: `Ada yang menyelesaikan!`, message: `${p.userName ?? "Seseorang"} menyelesaikan misi "${title}".` };
    case "challenge_created":
      return { kind: "notice", title: "Misi baru!", message: `"${title}" baru saja ditambahkan.` };
    case "challenge_updated":
      return { kind: "notice", title: "Misi diperbarui", message: `"${title}" diperbarui admin.` };
    case "clue_added":
      return { kind: "notice", title: "Petunjuk baru", message: `Ada petunjuk baru di "${title}".` };
    case "attachment_added":
      return { kind: "notice", title: "Amplop bukti baru", message: `Amplop bukti ditambahkan di "${title}".` };
    default:
      return null;
  }
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [muted, setMutedState] = useState(false);
  const [volume, setVolumeState] = useState(0.9);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const seenRef = useRef<Set<string>>(new Set());
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    setMutedState(getMuted());
    setVolumeState(getVolume());
    setAudioUnlocked(isAudioUnlocked());
  }, []);

  const dismiss = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const pushToast = useCallback((toast: Toast) => {
    setToasts((t) => [toast, ...t].slice(0, 5));
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== toast.id)), 6000);
  }, []);

  const handleEvent = useCallback(
    (e: CTFEvent) => {
      // anti-spam dedupe by eventId
      if (seenRef.current.has(e.id)) return;
      seenRef.current.add(e.id);
      const d = describe(e);
      if (!d) return;
      pushToast({ id: e.id, kind: d.kind, title: d.title, message: d.message, at: e.createdAt });
      if (!mutedRef.current) {
        if (e.type === "first_blood") playSolve(true);
        else if (e.type === "solve") playSolve(false);
        else playNotice();
      }
    },
    [pushToast]
  );

  const { events, connected } = useFeed({ onEvent: handleEvent });

  const setMuted = useCallback((m: boolean) => {
    persistMuted(m);
    setMutedState(m);
  }, []);
  const setVolume = useCallback((v: number) => {
    persistVolume(v);
    setVolumeState(v);
  }, []);
  const unlock = useCallback(async () => {
    const ok = await unlockAudio();
    setAudioUnlocked(ok || isAudioUnlocked());
  }, []);

  // Unlock audio pada interaksi pertama pengguna (persyaratan browser).
  useEffect(() => {
    function once() {
      void unlock();
      window.removeEventListener("pointerdown", once);
      window.removeEventListener("keydown", once);
    }
    window.addEventListener("pointerdown", once);
    window.addEventListener("keydown", once);
    return () => {
      window.removeEventListener("pointerdown", once);
      window.removeEventListener("keydown", once);
    };
  }, [unlock]);

  return (
    <Ctx.Provider value={{ events, toasts, connected, muted, volume, audioUnlocked, setMuted, setVolume, unlock, dismiss }}>
      {children}
      <NotificationViewport toasts={toasts} onDismiss={dismiss} />
    </Ctx.Provider>
  );
}

function NotificationViewport({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  return (
    <>
      {/* aria-live untuk screen reader */}
      <div className="sr-only" aria-live="assertive" aria-atomic="true">
        {toasts.map((t) => `${t.title}. ${t.message}`).join(" ")}
      </div>
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={[
              "pointer-events-auto w-full max-w-sm rounded-2xl border-2 px-4 py-3 shadow-chunky",
              t.kind === "first_blood" ? "border-firstblood bg-butter" : t.kind === "solve" ? "border-mint bg-mint/40" : "border-sky bg-sky/30",
            ].join(" ")}
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 shrink-0 text-ink-soft">
                {t.kind === "first_blood" ? <BloodDrop size={18} /> : t.kind === "solve" ? <Confetti size={18} /> : <Bulb size={18} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-bold text-ink">{t.title}</p>
                <p className="text-sm text-ink-soft">{t.message}</p>
              </div>
              <button
                onClick={() => onDismiss(t.id)}
                className="rounded-full px-2 text-ink-soft hover:bg-black/5"
                aria-label="Tutup notifikasi"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
