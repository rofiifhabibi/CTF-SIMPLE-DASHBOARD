import { useEffect, useRef, useState } from "react";
import { CASES } from "./cases-data";

interface SolveRecord {
  caseId: number;
  playerName: string;
  avatarName: string;
  solvedAt: string;
  elapsedSec: number;
  waktu: string;
  points: number;
  isFirstBlood: boolean;
}

interface ClosedCaseInfo {
  winnerName: string;
  waktu: string;
  solvedAt: string;
}

interface LeaderboardEntry {
  rank: number;
  playerName: string;
  avatarName: string;
  totalSolved: number;
  totalPoints: number;
  firstBloods: number;
  totalWaktu: string;
}

/* Layar Admin: JEJAK DETEKTIF — Ruang Kontrol Admin (Dengan Password) */
export function RuangKontrolAdmin() {
  const [authChecking, setAuthChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const [sirineAktif, setSirineAktif] = useState(true);
  const [bannerPemenang, setBannerPemenang] = useState(false);
  const [latestWinnerName, setLatestWinnerName] = useState<string | null>(null);
  const [activeWave, setActiveWave] = useState<1 | 2>(1);
  const [solves, setSolves] = useState<SolveRecord[]>([]);
  const [closedCases, setClosedCases] = useState<Record<number, ClosedCaseInfo>>({});
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [infoStatus, setInfoStatus] = useState<string | null>(null);
  const prevSolveCountRef = useRef<number | null>(null);

  function bunyikanSirine() {
    if (!sirineAktif) return;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
      osc.frequency.setValueAtTime(520, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        if (res.ok && !cancelled) {
          const data = (await res.json()) as { authenticated?: boolean };
          setIsAdmin(Boolean(data.authenticated));
        }
      } catch {
        /* ignore */
      } finally {
        if (!cancelled) setAuthChecking(false);
      }
    }
    void checkAuth();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    async function pollState() {
      try {
        const res = await fetch("/api/arena-state", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          activeWave?: 1 | 2;
          solves?: SolveRecord[];
          closedCases?: Record<number, ClosedCaseInfo>;
          leaderboard?: LeaderboardEntry[];
        };
        const nextSolves = data.solves ?? [];
        if (prevSolveCountRef.current !== null && nextSolves.length > prevSolveCountRef.current) {
          const newest = nextSolves[nextSolves.length - 1];
          if (newest) setLatestWinnerName(`${newest.playerName} (Kasus 0${newest.caseId})`);
          bunyikanSirine();
          setBannerPemenang(true);
        }
        prevSolveCountRef.current = nextSolves.length;
        setActiveWave(data.activeWave === 2 ? 2 : 1);
        setSolves(nextSolves);
        setClosedCases(data.closedCases ?? {});
        setLeaderboard(data.leaderboard ?? []);
      } catch {
        /* abaikan error polling sementara */
      }
    }

    void pollState();
    const timer = window.setInterval(() => void pollState(), 1800);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [isAdmin, sirineAktif]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (loginBusy) return;
    setLoginBusy(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: passwordInput }),
      });
      if (res.ok) {
        setIsAdmin(true);
        setPasswordInput("");
      } else {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setLoginError(err.error ?? "Password admin salah.");
      }
    } catch {
      setLoginError("Gagal terhubung ke server.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    setIsAdmin(false);
  }

  async function pilihWave(wave: 1 | 2) {
    try {
      const res = await fetch("/api/arena-state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set_wave", wave }),
      });
      if (res.status === 401) {
        setIsAdmin(false);
        return;
      }
      if (res.ok) {
        setActiveWave(wave);
        setBannerPemenang(false);
        setInfoStatus(
          wave === 1
            ? "Wave 1 (Pemanasan) aktif! Semua pemain melihat Kasus 01–03."
            : "Wave 2 (Final First Blood) aktif! Kasus 04–06 langsung ditutup begitu ada 1 pemenang."
        );
      }
    } catch {
      setInfoStatus("Gagal mengubah wave. Pastikan server berjalan.");
    }
  }

  async function resetGame() {
    try {
      const res = await fetch("/api/arena-state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_all" }),
      });
      if (res.status === 401) {
        setIsAdmin(false);
        return;
      }
      if (res.ok) {
        setActiveWave(1);
        setSolves([]);
        setClosedCases({});
        setLeaderboard([]);
        setBannerPemenang(false);
        setLatestWinnerName(null);
        prevSolveCountRef.current = 0;
        setInfoStatus("Semua wave, ranking, dan status First Blood berhasil direset!");
      }
    } catch {
      setInfoStatus("Gagal mereset game.");
    }
  }

  if (authChecking) {
    return (
      <div className="min-h-screen w-full bg-[#F4EFE6] flex items-center justify-center p-6 font-body">
        <div className="arcade-box bg-white px-8 py-6 font-label text-xs">
          MEMERIKSA AKSES ADMIN...
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen w-full bg-[#F4EFE6] text-[#18181B] flex items-center justify-center p-4 font-body">
        <form
          onSubmit={handleLogin}
          className="arcade-modal bg-white max-w-md w-full p-6 sm:p-8 flex flex-col gap-5"
        >
          <div className="flex items-center gap-3 border-b-2 border-[#18181B] pb-4">
            <div className="w-10 h-10 bg-[#18181B] rounded-lg flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="5" y="2" width="6" height="4" stroke="#FACC15" strokeWidth="2" />
                <rect x="3" y="6" width="10" height="8" fill="#FACC15" />
                <rect x="7" y="9" width="2" height="3" fill="#18181B" />
              </svg>
            </div>
            <div>
              <h1 className="font-headline text-sm text-[#18181B]">RUANG KONTROL ADMIN</h1>
              <p className="font-body text-xs font-semibold text-[#52525B]">
                Masukkan password admin (`ADMIN_SECRET`) untuk masuk
              </p>
            </div>
          </div>

          {loginError && (
            <div className="bg-arcade-red text-white border-2 border-[#18181B] px-4 py-2.5 rounded-lg font-body text-sm font-bold">
              {loginError}
            </div>
          )}

          <label className="flex flex-col gap-2">
            <span className="font-title text-sm font-extrabold">Password Admin</span>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Masukkan password admin..."
              autoFocus
              className="w-full font-mono text-sm bg-white border-2 border-[#18181B] px-4 py-3 focus:outline-none focus:border-stage-purple"
            />
          </label>

          <button
            type="submit"
            disabled={loginBusy}
            className="arcade-btn-3d w-full bg-[#18181B] text-arcade-yellow py-3.5 font-label text-xs cursor-pointer disabled:opacity-60"
          >
            {loginBusy ? "MEMVERIFIKASI..." : "MASUK KE RUANG KONTROL →"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F4EFE6] text-[#18181B] font-body relative">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-6 sm:gap-8">
        {/* 1. HEADER MARKAS ADMIN */}
        <header className="arcade-box bg-white text-[#18181B] px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="12" height="12" fill="#FACC15" />
              <rect x="4" y="4" width="8" height="8" fill="#090D16" />
              <rect x="6" y="6" width="4" height="4" fill="#EF4444" />
            </svg>
            <h1 className="font-headline text-headline-md text-[#18181B]">
              RUANG KONTROL DETEKTIF (ADMIN)
            </h1>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-label text-[10px] bg-arcade-emerald text-[#18181B] px-3 py-1.5 border-2 border-[#18181B] rounded-full">
              WAVE {activeWave} AKTIF
            </span>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="arcade-btn-3d bg-arcade-red text-white px-3 py-1.5 font-label text-[9px] cursor-pointer"
            >
              LOGOUT
            </button>
          </div>
        </header>

        <main className="flex flex-col gap-6 sm:gap-8">
          {/* 2. KONTROL WAVE LIVE */}
          <section aria-label="Kontrol Wave Live" className="arcade-box bg-[#FFFBEB] text-[#18181B] p-6 flex flex-col gap-4 border-l-8 border-l-[#059669]">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div>
                <h2 className="font-title text-lg font-extrabold text-[#18181B]">
                  Kontrol Wave Live
                </h2>
                <p className="font-body text-sm font-bold text-[#52525B] mt-1">
                  Wave 1 langsung tampil saat awal (mode pemanasan). Pindah ke Wave 2 untuk 3 soal terakhir mode First Blood (langsung tutup setelah 1 pemenang).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSirineAktif((v) => !v)}
                className={[
                  "arcade-btn-3d px-4 py-2 font-label text-[10px] cursor-pointer shrink-0",
                  sirineAktif ? "bg-arcade-emerald text-[#18181B]" : "bg-surface-muted text-on-surface-muted",
                ].join(" ")}
              >
                SIRINE: {sirineAktif ? "ON" : "OFF"}
              </button>
            </div>

            {infoStatus && (
              <div className="bg-clue-butter text-[#18181B] border-2 border-[#18181B] rounded-lg px-4 py-2.5 font-body text-sm font-bold flex items-center justify-between gap-3">
                <span>{infoStatus}</span>
                <button type="button" onClick={() => setInfoStatus(null)} className="font-label text-xs cursor-pointer">X</button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => void pilihWave(1)}
                className={[
                  "arcade-btn-3d px-4 py-3 font-label text-[10px] cursor-pointer flex flex-col items-center gap-1",
                  activeWave === 1 ? "bg-[#18181B] text-arcade-yellow" : "bg-white text-[#18181B]",
                ].join(" ")}
              >
                <span>{activeWave === 1 ? "● WAVE 1 AKTIF" : "AKTIFKAN WAVE 1"}</span>
                <span className="font-body text-[11px] font-bold opacity-85">Kasus 01–03 (Warmup)</span>
              </button>

              <button
                type="button"
                onClick={() => void pilihWave(2)}
                className={[
                  "arcade-btn-3d px-4 py-3 font-label text-[10px] cursor-pointer flex flex-col items-center gap-1",
                  activeWave === 2 ? "bg-[#18181B] text-arcade-yellow" : "bg-white text-[#18181B]",
                ].join(" ")}
              >
                <span>{activeWave === 2 ? "● WAVE 2 AKTIF" : "AKTIFKAN WAVE 2"}</span>
                <span className="font-body text-[11px] font-bold opacity-85">Kasus 04–06 (First Blood = Close)</span>
              </button>

              <button
                type="button"
                onClick={() => void resetGame()}
                className="arcade-btn-3d bg-arcade-red text-white px-4 py-3 font-label text-[10px] cursor-pointer flex flex-col items-center gap-1"
              >
                <span>RESET WAVE &amp; RANKING</span>
                <span className="font-body text-[11px] font-bold opacity-90">Kembali ke Wave 1 kosong</span>
              </button>
            </div>
          </section>

          {/* 3. BANNER NOTIFIKASI SOLVE */}
          {bannerPemenang && (
            <section className="arcade-box bg-slate-900 p-6 flex items-center justify-center">
              <div className="arcade-box bg-arcade-yellow text-[#18181B] max-w-xl w-full p-6 flex flex-col items-center text-center gap-3">
                <div className="bg-[#18181B] text-arcade-yellow px-4 py-1.5 rounded-full font-headline text-sm">
                  {latestWinnerName ? `SOLVE BARU: ${latestWinnerName}` : "SOLVE BARU!"}
                </div>
                <button
                  type="button"
                  onClick={() => setBannerPemenang(false)}
                  className="arcade-btn-3d bg-white text-[#18181B] px-4 py-2 font-label text-[10px] cursor-pointer"
                >
                  TUTUP NOTIFIKASI
                </button>
              </div>
            </section>
          )}

          {/* 4. STATUS KASUS (WAVE 1 & WAVE 2) */}
          <section className="arcade-box bg-white p-6 flex flex-col gap-4">
            <h2 className="font-headline text-base text-[#18181B]">
              STATUS SEMUA KASUS ({CASES.length} SOAL)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {CASES.map((c) => {
                const caseSolves = solves.filter((s) => s.caseId === c.id);
                const closed = closedCases[c.id];
                return (
                  <div key={c.id} className="border-2 border-[#18181B] rounded-xl p-4 bg-[#FAF7F0] flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[9px] bg-[#18181B] text-arcade-yellow px-2 py-0.5 rounded">
                        WAVE {c.wave} • {c.stage}
                      </span>
                      <span className="font-mono text-xs font-bold">{c.points} PTS</span>
                    </div>
                    <h3 className="font-title font-extrabold text-base">{c.judul}</h3>
                    <div className="text-xs font-body text-[#52525B]">
                      {c.firstBloodCloses ? (
                        closed ? (
                          <span className="font-bold text-arcade-red">
                            DITUTUP — First Blood: {closed.winnerName} ({closed.waktu})
                          </span>
                        ) : (
                          <span className="font-bold text-[#059669]">TERBUKA (First Blood = Close)</span>
                        )
                      ) : (
                        <span>Total Solve: {caseSolves.length} detektif</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5. PAPAN RANKING DETEKTIF */}
          <section className="arcade-box bg-white p-6 flex flex-col gap-4">
            <h2 className="font-headline text-base text-[#18181B]">
              PAPAN RANKING DETEKTIF ({leaderboard.length} PESERTA)
            </h2>
            {leaderboard.length === 0 ? (
              <p className="font-body text-sm text-[#71717A]">Belum ada peserta yang menyelesaikan kasus.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-[#18181B] font-label text-[9px] text-[#52525B]">
                      <th className="py-2 px-3">RANK</th>
                      <th className="py-2 px-3">DETEKTIF</th>
                      <th className="py-2 px-3">KASUS</th>
                      <th className="py-2 px-3">FB</th>
                      <th className="py-2 px-3">WAKTU</th>
                      <th className="py-2 px-3 text-right">POIN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((row) => (
                      <tr key={row.playerName} className="border-b border-[#E4E4E7] font-body text-sm">
                        <td className="py-2.5 px-3 font-label text-[10px]">#{row.rank}</td>
                        <td className="py-2.5 px-3 font-title font-extrabold">{row.playerName}</td>
                        <td className="py-2.5 px-3 font-mono">{row.totalSolved} / {CASES.length}</td>
                        <td className="py-2.5 px-3 font-mono">{row.firstBloods}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-[#059669]">{row.totalWaktu}</td>
                        <td className="py-2.5 px-3 text-right font-headline text-sm">{row.totalPoints}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
