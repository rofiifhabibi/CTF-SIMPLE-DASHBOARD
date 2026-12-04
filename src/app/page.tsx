"use client";

import { useCallback, useEffect, useState } from "react";
import type { PublicChallenge } from "@/lib/types";
import { clearIdentity, ensureUserId, loadIdentity, saveIdentity, type Identity } from "@/lib/identity";
import { useNotifications } from "@/components/notifications";
import { SoundToggle } from "@/components/sound-toggle";
import { ChallengeCard } from "@/components/challenge-card";
import { SolveFeed } from "@/components/solve-feed";
import { PodiumSection } from "@/components/podium";
import { Puzzle, Rocket } from "@/components/icons";
import { Tour, TourButton } from "@/components/tour";
import { DASHBOARD_TOUR, TOUR_DONE_KEY } from "@/lib/tour-steps";

export default function Home() {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [ready, setReady] = useState(false);
  const { events, connected } = useNotifications();

  useEffect(() => {
    setIdentity(loadIdentity());
    setReady(true);
  }, []);

  const refresh = useCallback(async (id: Identity) => {
    const res = await fetch(`/api/challenges?userId=${encodeURIComponent(id.userId)}`, { cache: "no-store" });
    if (res.ok) return (await res.json()) as { challenges: PublicChallenge[] };
    return { challenges: [] };
  }, []);

  if (!ready) return <main className="p-8 text-ink-soft">Memuat...</main>;
  if (!identity) return <NameEntry onEnter={(id) => setIdentity(id)} />;
  return <Dashboard identity={identity} onChangeName={(id) => setIdentity(id)} onLogout={() => { clearIdentity(); setIdentity(null); }} refresh={refresh} events={events} connected={connected} />;
}

/* ---------------- FR-01: layar pertama "Masukkan nama" ---------------- */
function NameEntry({ onEnter }: { onEnter: (id: Identity) => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErr("Nama wajib diisi.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const userId = ensureUserId();
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, userId }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { userId: string; name: string };
      const id = { userId: data.userId, name: data.name };
      saveIdentity(id);
      onEnter(id);
    } catch {
      // fallback offline: tetap masuk lokal
      const id = { userId: ensureUserId(), name: trimmed };
      saveIdentity(id);
      onEnter(id);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6">
      <div className="w-full rounded-3xl border-2 border-ink/10 bg-paper p-8 text-center shadow-chunky">
        <h1 className="font-display text-3xl font-bold text-ink">CTF Dashboard</h1>
        <p className="mt-3 text-sm text-ink-soft">Tidak perlu daftar. Cukup ketik nama kamu untuk masuk.</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <label htmlFor="name" className="sr-only">Masukkan nama kamu</label>
          <input
            id="name"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            placeholder="Masukkan nama kamu"
            className="w-full rounded-2xl border-2 border-ink/15 bg-cream px-4 py-3 text-center font-display text-lg text-ink placeholder:text-ink-soft/60"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl border-2 border-ink/20 bg-coral px-4 py-3 font-display text-lg font-bold text-white shadow-chunky hover:opacity-90 disabled:opacity-60"
          >
            {busy ? "Masuk..." : <span className="inline-flex items-center gap-2">Masuk <Rocket size={18} /></span>}
          </button>
          {err && <p role="alert" className="text-sm font-bold text-coral">{err}</p>}
        </form>
      </div>
    </main>
  );
}

/* ---------------- Dashboard ---------------- */
function Dashboard({
  identity,
  onChangeName,
  onLogout,
  refresh,
  events,
  connected,
}: {
  identity: Identity;
  onChangeName: (id: Identity) => void;
  onLogout: () => void;
  refresh: (id: Identity) => Promise<{ challenges: PublicChallenge[] }>;
  events: ReturnType<typeof useNotifications>["events"];
  connected: boolean;
}) {
  const [challenges, setChallenges] = useState<PublicChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [tourOpen, setTourOpen] = useState(false);

  const reload = useCallback(async () => {
    const data = await refresh(identity);
    setChallenges(data.challenges);
    setLoading(false);
  }, [identity, refresh]);

  useEffect(() => { void reload(); }, [reload]);
  // refresh kartu saat ada event baru
  useEffect(() => { void reload(); }, [events.length, reload]);

  const startTour = useCallback(() => setTourOpen(true), []);
  const closeTour = useCallback((_completed: boolean) => {
    setTourOpen(false);
    try { window.localStorage.setItem(TOUR_DONE_KEY, "1"); } catch { /* ignore */ }
  }, []);

  // auto-start sekali untuk pengguna baru setelah data masuk
  useEffect(() => {
    if (loading) return;
    let done = false;
    try { done = window.localStorage.getItem(TOUR_DONE_KEY) === "1"; } catch { /* ignore */ }
    if (!done) { const t = setTimeout(() => setTourOpen(true), 600); return () => clearTimeout(t); }
  }, [loading]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">CTF Dashboard</h1>
          <p className="text-sm text-ink-soft" data-tour="identity">
            Halo, <span className="font-bold text-ink">{identity.name}</span>!{" "}
            <button onClick={onLogout} className="font-bold text-coral underline">ganti nama</button>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${connected ? "bg-success text-ink" : "bg-error text-ink"}`}>
            {connected ? "● Live" : "○ Offline"}
          </span>
          <span data-tour="sound"><SoundToggle /></span>
          <TourButton onClick={startTour} />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <section data-tour="challenges">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">Challenges</h2>
          {loading ? (
            <p className="text-ink-soft">Memuat challenge...</p>
          ) : challenges.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-ink/20 bg-paper p-8 text-center">
              <div className="text-ink-soft"><Puzzle size={42} /></div>
              <p className="mt-2 font-display font-bold text-ink">Belum ada challenge</p>
              <p className="text-sm text-ink-soft">Admin belum membuat soal. Pantau terus!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {challenges.map((c) => <ChallengeCard key={c.id} challenge={c} />)}
            </div>
          )}
        </section>

        <aside data-tour="solve-feed">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">Feed Solve</h2>
          <div className="max-h-[70vh] overflow-y-auto rounded-3xl border-2 border-ink/10 bg-paper p-3 shadow-chunky-sm">
            <SolveFeed events={events} />
          </div>
        </aside>
      </div>

      <div data-tour="podium">
        <PodiumSection challenges={challenges} />
      </div>

      <Tour steps={DASHBOARD_TOUR} open={tourOpen} onClose={closeTour} />
    </main>
  );
}
