import { useEffect, useRef, useState } from "react";
import { AVATARS, loadSavedPlayer, savePlayer } from "./avatars";
import { CASES, type CaseAttachment, type CaseItem } from "./cases-data";
import {
  getMuted,
  playClick,
  playEnvelope,
  playFirstBlood,
  playNotice,
  playSolve,
  playTalkBlip,
  playWrong,
  setMuted,
  unlockAudio,
} from "@/lib/audio";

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

function getCaseAttachments(c: CaseItem): CaseAttachment[] {
  if (Array.isArray(c.attachments) && c.attachments.length > 0) {
    return c.attachments;
  }
  const fallbackUrl = c.downloadUrl || c.openUrl || c.previewImageUrl;
  if (!fallbackUrl) return [];
  return [
    {
      filename: c.fileBukti || "barang_bukti",
      url: fallbackUrl,
      openUrl: c.openUrl,
      isImage: Boolean(c.previewImageUrl),
    },
  ];
}

/* Layar Utama: JEJAK DETEKTIF — Wave */
export function ArenaDetektifPemain() {
  const [namaPemain, setNamaPemain] = useState("Detektif_Dina");
  const [avatarName, setAvatarName] = useState("Detektif Rambut Ungu");

  // State wave, cases, solves & closedCases dari server
  const [activeWave, setActiveWave] = useState<number>(1);
  const [finalWave, setFinalWave] = useState<number>(2);
  const [casesList, setCasesList] = useState<CaseItem[]>(CASES);
  const [solves, setSolves] = useState<SolveRecord[]>([]);
  const [closedCases, setClosedCases] = useState<Record<number, ClosedCaseInfo>>({});
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [blacklistedPlayers, setBlacklistedPlayers] = useState<string[]>([]);
  const [rankingOpen, setRankingOpen] = useState(false);
  const [firstBloodPopup, setFirstBloodPopup] = useState<{
    stage: string;
    judul: string;
    winnerName: string;
    waktu: string;
  } | null>(null);
  const prevWaveRef = useRef<number | null>(null);
  const prevClosedIdsRef = useRef<Set<number> | null>(null);

  // Modal investigasi kasus yang sedang dibuka
  const [activeCaseId, setActiveCaseId] = useState<number | null>(null);
  const [storyStep, setStoryStep] = useState(0);
  const [storyDone, setStoryDone] = useState(false);
  const [typedChars, setTypedChars] = useState(0);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [amplopTerbuka, setAmplopTerbuka] = useState(false);
  const [kodeInput, setKodeInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Modal ganti profil detektif
  const [hasProfile, setHasProfile] = useState(true);
  const [gantiOpen, setGantiOpen] = useState(false);
  const [draftNama, setDraftNama] = useState("");
  const [draftAvatar, setDraftAvatar] = useState(AVATARS[3].name);
  const [profileError, setProfileError] = useState("");
  const [soundMuted, setSoundMuted] = useState(false);

  useEffect(() => {
    setSoundMuted(getMuted());
    const saved = loadSavedPlayer();
    if (saved) {
      setNamaPemain(saved.name);
      setAvatarName(saved.avatarName);
      setDraftAvatar(saved.avatarName);
      setHasProfile(true);
    } else {
      setHasProfile(false);
      setDraftNama("");
      setDraftAvatar(AVATARS[3].name);
      setGantiOpen(true);
    }

    let cancelled = false;
    async function syncState() {
      try {
        const res = await fetch("/api/arena-state", {
          cache: "no-store",
          headers: { "X-Arena-Client": "1" },
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          activeWave?: number;
          finalWave?: number;
          cases?: CaseItem[];
          solves?: SolveRecord[];
          closedCases?: Record<number, ClosedCaseInfo>;
          leaderboard?: LeaderboardEntry[];
          blacklistedPlayers?: string[];
        };
        const nextWave = typeof data.activeWave === "number" ? data.activeWave : 1;
        if (prevWaveRef.current !== null && prevWaveRef.current !== nextWave) {
          setActiveCaseId(null);
          playNotice();
        }
        prevWaveRef.current = nextWave;
        setActiveWave(nextWave);
        if (typeof data.finalWave === "number") setFinalWave(data.finalWave);
        const nextCases =
          Array.isArray(data.cases) && data.cases.length > 0 ? data.cases : casesList;
        if (Array.isArray(data.cases) && data.cases.length > 0) {
          setCasesList(data.cases);
        }
        setSolves(data.solves ?? []);
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
        if (Array.isArray(data.blacklistedPlayers)) setBlacklistedPlayers(data.blacklistedPlayers);

        const nextClosed = data.closedCases ?? {};
        const nextClosedIds = new Set(Object.keys(nextClosed).map(Number));
        if (prevClosedIdsRef.current !== null) {
          for (const cid of nextClosedIds) {
            if (!prevClosedIdsRef.current.has(cid)) {
              const info = nextClosed[cid];
              const cObj = nextCases.find((item) => item.id === cid);
              if (info && cObj) {
                playFirstBlood();
                setFirstBloodPopup({
                  stage: cObj.stage,
                  judul: cObj.judul,
                  winnerName: info.winnerName,
                  waktu: info.waktu,
                });
              }
            }
          }
        }
        prevClosedIdsRef.current = nextClosedIds;
        setClosedCases(nextClosed);
      } catch {
        /* abaikan error polling sementara */
      }
    }

    const handleFirstClick = () => {
      if (!getMuted()) void unlockAudio();
    };
    window.addEventListener("pointerdown", handleFirstClick, { once: true });

    void syncState();
    const timer = window.setInterval(() => void syncState(), 1800);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("pointerdown", handleFirstClick);
    };
  }, []);

  function toggleSound() {
    const next = !soundMuted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) {
      void unlockAudio();
      playClick();
    }
  }

  function bukaKasus(c: CaseItem) {
    if (blacklistedPlayers.includes(namaPemain.trim().toUpperCase())) {
      playWrong();
      return;
    }
    void unlockAudio();
    const useStory = c.showStory !== false && c.briefingPiksel.length > 0;
    if (useStory) playTalkBlip();
    else playClick();
    setActiveCaseId(c.id);
    setStoryStep(0);
    setStoryDone(!useStory);
    setAmplopTerbuka(false);
    setKodeInput("");
    setFeedback(null);
  }

  async function kirimKode(c: CaseItem) {
    if (submitting) return;
    void unlockAudio();
    setSubmitting(true);
    try {
      const res = await fetch("/api/arena-state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "solve",
          caseId: c.id,
          playerName: namaPemain,
          avatarName,
          flag: kodeInput,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        closed?: boolean;
        closedNow?: boolean;
        alreadySolved?: boolean;
        isFirstBlood?: boolean;
        points?: number;
        waktu?: string;
        message?: string;
        state?: {
          activeWave: 1 | 2;
          solves: SolveRecord[];
          closedCases: Record<number, ClosedCaseInfo>;
          leaderboard?: LeaderboardEntry[];
          blacklistedPlayers?: string[];
        };
      };

      if (data.state) {
        setSolves(data.state.solves);
        setClosedCases(data.state.closedCases);
        if (Array.isArray(data.state.leaderboard)) setLeaderboard(data.state.leaderboard);
        if (Array.isArray(data.state.blacklistedPlayers)) {
          setBlacklistedPlayers(data.state.blacklistedPlayers);
        }
      }

      if (data.ok) {
        if (data.isFirstBlood) playFirstBlood();
        else playSolve(false);
        if (data.alreadySolved) {
          setFeedback({
            ok: true,
            text: data.message ?? "Kamu sudah memecahkan kasus ini sebelumnya.",
          });
        } else if (data.closedNow) {
          setFeedback({
            ok: true,
            text: `FIRST BLOOD! +${data.points} poin (${data.waktu}). Kasus ini sekarang langsung DITUTUP!`,
          });
        } else if (data.isFirstBlood) {
          setFeedback({
            ok: true,
            text: `FIRST BLOOD! +${data.points} poin (${data.waktu}). Peringkatmu naik di Papan Ranking!`,
          });
        } else {
          setFeedback({
            ok: true,
            text: `KASUS TERPECAHKAN! +${data.points} poin (${data.waktu}).`,
          });
        }
      } else {
        playWrong();
        setFeedback({
          ok: false,
          text: data.message ?? "Kode belum tepat! Coba periksa kembali barang bukti.",
        });
      }
    } catch {
      playWrong();
      setFeedback({
        ok: false,
        text: "Gagal terhubung ke server. Coba kirim ulang.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function bukaModalGanti() {
    void unlockAudio();
    playClick();
    setDraftNama(namaPemain);
    setDraftAvatar(avatarName);
    setProfileError("");
    setGantiOpen(true);
  }

  function simpanProfil() {
    void unlockAudio();
    const trimmed = draftNama.trim();
    if (!trimmed) {
      playWrong();
      setProfileError("Nama panggilan wajib diisi dulu ya!");
      return;
    }
    playClick();
    setNamaPemain(trimmed);
    setAvatarName(draftAvatar);
    savePlayer({ name: trimmed, avatarName: draftAvatar });
    setHasProfile(true);
    setProfileError("");
    setGantiOpen(false);
  }

  const activeAvatar = AVATARS.find((a) => a.name === avatarName) ?? AVATARS[3];
  const activeCase = casesList.find((c) => c.id === activeCaseId) ?? null;
  const activeAttachments = activeCase ? getCaseAttachments(activeCase) : [];
  const activeCaseClosed = activeCase ? closedCases[activeCase.id] : undefined;
  const normalizedPlayer = namaPemain.trim().toUpperCase();
  const isBlacklisted = blacklistedPlayers.includes(normalizedPlayer);
  const activeCaseSolvedByMe = activeCase
    ? solves.some((s) => s.caseId === activeCase.id && s.playerName.toUpperCase() === normalizedPlayer)
    : false;
  const currentStoryLine = activeCase ? activeCase.briefingPiksel[storyStep] ?? "" : "";
  const isTalking = Boolean(activeCase && !storyDone && typedChars < currentStoryLine.length);

  const visibleCases = casesList.filter((c) => c.wave === activeWave);

  useEffect(() => {
    if (!activeCase || storyDone) {
      setTypedChars(0);
      setMouthOpen(false);
      return;
    }
    const targetLen = (activeCase.briefingPiksel[storyStep] ?? "").length;
    setTypedChars(0);
    const typeTimer = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= targetLen) {
          window.clearInterval(typeTimer);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(typeTimer);
  }, [activeCaseId, storyStep, storyDone]);

  useEffect(() => {
    if (!isTalking) {
      setMouthOpen(false);
      return;
    }
    const mouthTimer = window.setInterval(() => {
      setMouthOpen((m) => !m);
    }, 130);
    return () => window.clearInterval(mouthTimer);
  }, [isTalking]);

  return (
    <div className="min-h-screen w-full bg-[#F4EFE6] text-[#18181B] font-body">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-7">
        {/* 1. NAVBAR SIMPEL */}
        <header className="arcade-box bg-white px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 bg-[#18181B] rounded-xl flex items-center justify-center shrink-0">
              <svg className="w-7 h-7" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="3" y="2" width="6" height="2" fill="#FACC15" />
                <rect x="2" y="4" width="2" height="4" fill="#FACC15" />
                <rect x="8" y="4" width="2" height="4" fill="#FACC15" />
                <rect x="3" y="8" width="6" height="2" fill="#FACC15" />
                <rect x="4" y="4" width="4" height="4" fill="#A7F3D0" />
                <rect x="9" y="9" width="2" height="2" fill="#FFFFFF" />
                <rect x="11" y="11" width="3" height="3" fill="#EA580C" />
              </svg>
            </div>
            <div>
              <h1 className="font-headline text-sm sm:text-base text-[#18181B] tracking-wide">
                BIRO INVESTIGASI
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap justify-center shrink-0">
            <button
              type="button"
              onClick={() => {
                void unlockAudio();
                playClick();
                setRankingOpen(true);
              }}
              className="arcade-btn-3d bg-arcade-yellow text-[#18181B] px-3.5 py-2 font-label text-[9px] cursor-pointer flex items-center gap-2"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="2" y="3" width="12" height="5" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
                <rect x="5" y="8" width="6" height="3" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
                <rect x="3" y="11" width="10" height="3" fill="#18181B" />
              </svg>
              <span>PAPAN PERINGKAT</span>
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundMuted ? "Nyalakan efek suara" : "Matikan efek suara"}
              className={[
                "arcade-btn-3d px-3 py-2 font-label text-[9px] cursor-pointer",
                soundMuted ? "bg-[#E4E4E7] text-[#52525B]" : "bg-victory-mint text-[#18181B]",
              ].join(" ")}
            >
              {soundMuted ? "SFX OFF" : "SFX ON"}
            </button>
            <div className="bg-[#FFFBEB] border-2 border-[#18181B] rounded-xl px-3.5 py-2 flex items-center gap-3 shrink-0">
              <span className="font-label text-[9px] bg-arcade-yellow text-[#18181B] px-2 py-1 border-2 border-[#18181B] rounded-md">
                1UP
              </span>
              <svg id="active-player-avatar" className="w-8 h-8 shrink-0 border-2 border-[#18181B] rounded-lg bg-white" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                {activeAvatar.svg}
              </svg>
              <span id="active-player-name" className="font-title text-sm font-extrabold text-[#18181B]">
                {namaPemain}
              </span>
              <button
                id="btn-ganti-profil"
                type="button"
                onClick={bukaModalGanti}
                className="arcade-btn-3d bg-arcade-yellow text-[#18181B] px-3 py-1 font-label text-[9px] cursor-pointer"
              >
                Ganti
              </button>
            </div>
          </div>
        </header>

        {/* 2. BRIEFING INSPEKTUR PIKSEL */}
        <section
          aria-label="Briefing Inspektur Piksel"
          className="arcade-box bg-white p-5 sm:p-6 grid grid-cols-1 md:grid-cols-[104px_1fr] gap-5 items-center border-l-8 border-l-[#FACC15]"
        >
          <div className="bg-[#1E293B] border-3 border-[#18181B] rounded-2xl p-2 flex items-center justify-center w-[104px] h-[104px] mx-auto md:mx-0 shrink-0 shadow-[3px_3px_0px_#18181B]">
            <svg className="w-20 h-20" viewBox="0 0 32 32" fill="none" aria-label="Potret Inspektur Piksel">
              <rect x="8" y="3" width="16" height="3" fill="#78350F" />
              <rect x="6" y="6" width="20" height="3" fill="#92400E" />
              <rect x="6" y="8" width="20" height="2" fill="#FACC15" />
              <rect x="3" y="10" width="26" height="2" fill="#78350F" />
              <rect x="8" y="12" width="16" height="10" fill="#FDE68A" />
              <rect x="7" y="12" width="2" height="5" fill="#4B5563" />
              <rect x="23" y="12" width="2" height="5" fill="#4B5563" />
              <rect x="11" y="14" width="2" height="3" fill="#090D16" />
              <rect x="19" y="14" width="2" height="3" fill="#090D16" />
              <rect x="12" y="19" width="8" height="1.5" fill="#78350F" />
              <rect x="6" y="22" width="20" height="10" fill="#B45309" />
              <rect x="13" y="22" width="6" height="10" fill="#FFFFFF" />
              <rect x="15" y="23" width="2" height="7" fill="#EF4444" />
              <rect x="23" y="17" width="6" height="2" fill="#090D16" />
              <rect x="22" y="19" width="2" height="4" fill="#090D16" />
              <rect x="28" y="19" width="2" height="4" fill="#090D16" />
              <rect x="23" y="23" width="6" height="2" fill="#090D16" />
              <rect x="24" y="19" width="4" height="4" fill="#A7F3D0" />
              <rect x="25" y="25" width="2" height="5" fill="#78350F" />
            </svg>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-label text-[10px] bg-[#18181B] text-arcade-yellow px-3 py-1 rounded-full">
                INSPEKTUR PIKSEL
              </span>
              <span className="font-body text-xs sm:text-sm text-[#52525B] font-bold">
                Kepala Biro Investigasi
              </span>
            </div>
            <p className="font-body text-base sm:text-lg text-[#18181B] leading-relaxed">
              "Selamat datang, Detektif! Pilih salah satu berkas kasus di bawah, buka amplop barang buktinya, telusuri setiap petunjuk, lalu kirimkan kode rahasia dengan format SIJA&#123;...&#125;!"
            </p>
          </div>
        </section>

        {/* 3. PILIHAN BERKAS KASUS */}
        <section aria-label="Pilihan Berkas Kasus">
          <div className="flex items-end justify-between mb-5 flex-wrap gap-3">
            <div>
              <p className="font-label text-[10px] text-[#EA580C] mb-1.5">MEJA INVESTIGASI</p>
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="font-headline text-lg sm:text-xl text-[#18181B]">
                  BERKAS KASUS AKTIF
                </h2>
                <span
                  className={[
                    "font-label text-[10px] border-2 border-[#18181B] px-3 py-1 rounded-full",
                    activeWave === finalWave ? "bg-arcade-red text-white" : "bg-arcade-yellow text-[#18181B]",
                  ].join(" ")}
                >
                  {visibleCases.length} BERKAS
                </span>
              </div>
            </div>
            <span className="font-body text-xs sm:text-sm font-bold bg-white px-4 py-2 border-2 border-[#18181B] rounded-full shadow-[2px_2px_0px_#18181B]">
              {activeWave === finalWave
                ? "First Blood: 1 pemenang tercepat langsung menutup kasus!"
                : "Teliti barang bukti & kirim kode SIJA{...}"}
            </span>
          </div>

          {isBlacklisted ? (
            <div className="arcade-box bg-[#FEE2E2] text-[#18181B] p-8 flex flex-col items-center text-center gap-3 border-4 border-[#18181B]">
              <span className="font-label text-xs bg-arcade-red text-white px-4 py-1.5 border-2 border-[#18181B] rounded-full">
                AKSES INVESTIGASI DIBLOKIR
              </span>
              <h3 className="font-headline text-lg text-[#991B1B]">
                DETEKTIF {namaPemain.toUpperCase()} MASUK DAFTAR BLACKLIST
              </h3>
              <p className="font-body text-sm font-bold text-[#27272A] max-w-lg">
                Akun detektif ini sedang diblacklist oleh Admin sehingga tidak dapat membuka berkas atau mengerjakan soal. Hubungi panitia/admin jika ini kekeliruan.
              </p>
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {visibleCases.map((c) => {
              const closedInfo = closedCases[c.id];
              const solvedByMe = solves.some(
                (s) => s.caseId === c.id && s.playerName.toUpperCase() === normalizedPlayer
              );
              const firstSolver = solves.find((s) => s.caseId === c.id && s.isFirstBlood);
              const isFinalRule = Boolean(c.firstBloodCloses || c.wave === finalWave);
              const isLocked = Boolean(isFinalRule && closedInfo);
              const cardAttachments = getCaseAttachments(c);

              return (
                <article
                  key={c.id}
                  id={`card-stage-${c.id}`}
                  className={[
                    "arcade-box flex flex-col justify-between transition-colors",
                    isLocked
                      ? "bg-[#CBD5E1] text-[#334155] border-[#475569]"
                      : solvedByMe
                        ? "bg-victory-mint text-[#18181B]"
                        : "bg-white text-[#18181B] arcade-card-interactive",
                  ].join(" ")}
                >
                  <header
                    className={[
                      isLocked ? "bg-[#475569] text-white" : `${c.headerBg} ${c.headerText}`,
                      "px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2",
                    ].join(" ")}
                  >
                    <span className="font-label text-[10px] tracking-wide">
                      {c.stage} • {c.kategori}
                    </span>
                    <span className="font-label text-[10px]">{c.points} PTS</span>
                  </header>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={[
                          "font-label text-[9px] px-2.5 py-1 border-2 border-[#18181B] rounded-full",
                          isLocked
                            ? "bg-[#18181B] text-arcade-red"
                            : solvedByMe
                              ? "bg-[#18181B] text-arcade-yellow"
                              : isFinalRule
                                ? "bg-arcade-red text-white"
                                : "bg-arcade-emerald text-[#18181B]",
                        ].join(" ")}
                      >
                        {isLocked
                          ? "DITUTUP (FIRST BLOOD)"
                          : solvedByMe
                            ? "SUDAH DIPECAHKAN"
                            : isFinalRule
                              ? "FIRST BLOOD = CLOSE"
                              : "TERBUKA"}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#27272A] bg-[#FAF7F0] px-2.5 py-1 border-2 border-[#18181B] rounded-lg flex items-center gap-1.5">
                        {cardAttachments.length > 1 ? `${cardAttachments.length} FILE BUKTI` : c.fileBukti}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2">
                      <h3 className="font-title text-xl font-extrabold text-[#18181B] leading-snug">
                        {c.judul}
                      </h3>
                      <p className="font-body text-sm sm:text-[15px] text-[#3F3F46] leading-relaxed">
                        {c.cerita}
                      </p>
                    </div>

                    {isLocked && closedInfo ? (
                      <div className="mt-auto bg-arcade-yellow text-[#18181B] border-2 border-[#18181B] rounded-xl px-4 py-3 text-center shadow-[3px_3px_0px_#18181B]">
                        <div className="font-label text-[10px]">FIRST BLOOD: {closedInfo.winnerName}</div>
                        <div className="font-mono text-xs font-bold mt-1">Waktu: {closedInfo.waktu}</div>
                      </div>
                    ) : (
                      <div className="mt-auto pt-2 border-t-2 border-dashed border-[#E4E4E7] flex items-center justify-between gap-2">
                        <span className="font-body text-xs font-bold bg-clue-butter text-[#18181B] border-2 border-dashed border-[#18181B] px-3 py-1 rounded-lg">
                          {firstSolver ? `FB: ${firstSolver.playerName}` : c.stars}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#71717A]">
                          KODE: SIJA&#123;...&#125;
                        </span>
                      </div>
                    )}
                  </div>

                  <footer className="p-5 sm:p-6 pt-0">
                    {isLocked ? (
                      <button
                        type="button"
                        disabled
                        className="arcade-btn-3d w-full bg-surface-muted text-on-surface-muted py-3 font-label text-xs cursor-not-allowed"
                      >
                        KASUS DITUTUP
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => bukaKasus(c)}
                        className="arcade-btn-3d w-full bg-[#18181B] text-arcade-yellow py-3.5 font-label text-[11px] cursor-pointer hover:bg-[#27272A]"
                      >
                        {solvedByMe ? "LIHAT ULANG BERKAS →" : "BUKA BERKAS KASUS →"}
                      </button>
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
          )}
        </section>
      </div>

      {/* MODAL INVESTIGASI KASUS */}
      {activeCase && !isBlacklisted && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveCaseId(null);
          }}
        >
          <div className="arcade-modal bg-[#FFFDF7] text-[#18181B] max-w-xl w-full flex flex-col">
            <header className={[activeCase.headerBg, activeCase.headerText, "border-b-3 border-[#18181B] px-6 py-4 flex items-center justify-between gap-3"].join(" ")}>
              <div>
                <div className="font-label text-[10px] opacity-90">
                  {activeCase.stage} • {activeCase.kategori} • {activeCase.points} PTS
                </div>
                <h2 className="font-title text-lg sm:text-xl font-extrabold mt-1">
                  {activeCase.judul}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveCaseId(null)}
                className="arcade-btn-3d bg-arcade-red text-white px-3 py-1.5 font-label text-xs cursor-pointer shrink-0"
              >
                X
              </button>
            </header>

            <div className="p-6 flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
              {/* ALUR CERITA INSPEKTUR PIKSEL */}
              {!storyDone ? (
                <div className="bg-[#FFFBEB] border-3 border-[#18181B] rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-[4px_4px_0px_#18181B]">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={[
                        "bg-[#1E293B] border-2 border-[#18181B] rounded-xl p-1.5 w-16 h-16 shrink-0 flex items-center justify-center transition-transform duration-100",
                        mouthOpen ? "-translate-y-0.5" : "translate-y-0",
                      ].join(" ")}
                    >
                      <svg className="w-12 h-12" viewBox="0 0 32 32" fill="none" aria-label="Inspektur Piksel">
                        <rect x="8" y="3" width="16" height="3" fill="#78350F" />
                        <rect x="6" y="6" width="20" height="3" fill="#92400E" />
                        <rect x="6" y="8" width="20" height="2" fill="#FACC15" />
                        <rect x="3" y="10" width="26" height="2" fill="#78350F" />
                        <rect x="8" y="12" width="16" height="10" fill="#FDE68A" />
                        <rect x="11" y="14" width="2" height="3" fill="#090D16" />
                        <rect x="19" y="14" width="2" height="3" fill="#090D16" />
                        {mouthOpen ? (
                          <>
                            <rect x="13" y="18" width="6" height="3" fill="#7F1D1D" />
                            <rect x="14" y="19" width="4" height="2" fill="#FCA5A5" />
                          </>
                        ) : (
                          <rect x="12" y="19" width="8" height="1.5" fill="#78350F" />
                        )}
                        <rect x="6" y="22" width="20" height="10" fill="#B45309" />
                        <rect x="13" y="22" width="6" height="10" fill="#FFFFFF" />
                        <rect x="15" y="23" width="2" height="7" fill="#EF4444" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
                        <span className="font-label text-[9px] bg-[#18181B] text-arcade-yellow px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                          <span>INSPEKTUR PIKSEL BERCERITA</span>
                          {isTalking && <span className="inline-block w-1.5 h-1.5 rounded-full bg-arcade-emerald animate-ping" />}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#71717A]">
                          Bagian {storyStep + 1} / {activeCase.briefingPiksel.length}
                        </span>
                      </div>
                      <p className="font-body text-sm sm:text-base font-semibold text-[#18181B] leading-relaxed min-h-[3.5rem]">
                        {currentStoryLine.slice(0, typedChars)}
                        {isTalking && <span className="inline-block ml-0.5 text-[#EA580C] animate-pulse">▍</span>}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setStoryDone(true);
                      }}
                      className="font-body text-xs font-bold text-[#71717A] hover:text-[#18181B] underline cursor-pointer"
                    >
                      Lewati cerita
                    </button>
                    <div className="flex items-center gap-2">
                      {storyStep > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            playTalkBlip();
                            setStoryStep((s) => Math.max(0, s - 1));
                          }}
                          className="arcade-btn-3d bg-white text-[#18181B] px-3 py-2 font-label text-[10px] cursor-pointer"
                        >
                          ← Kembali
                        </button>
                      )}
                      {storyStep < activeCase.briefingPiksel.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            playTalkBlip();
                            setStoryStep((s) => s + 1);
                          }}
                          className="arcade-btn-3d bg-arcade-yellow text-[#18181B] px-4 py-2 font-label text-[10px] cursor-pointer"
                        >
                          Lanjut Cerita →
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            playClick();
                            setStoryDone(true);
                          }}
                          className="arcade-btn-3d bg-arcade-emerald text-[#18181B] px-4 py-2 font-label text-[10px] cursor-pointer"
                        >
                          Mulai Investigasi! →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3 bg-[#FAF7F0] border-2 border-[#18181B] rounded-xl p-3.5">
                    <p className="font-body text-sm text-[#27272A] leading-relaxed">
                      {activeCase.cerita}
                    </p>
                    {activeCase.showStory !== false && activeCase.briefingPiksel.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          playTalkBlip();
                          setStoryStep(0);
                          setStoryDone(false);
                        }}
                        className="shrink-0 font-label text-[9px] bg-[#18181B] text-arcade-yellow px-2.5 py-1.5 rounded-lg cursor-pointer hover:opacity-90"
                      >
                        Dengar Cerita Piksel
                      </button>
                    )}
                  </div>

                  {/* Tombol Buka Amplop Bukti */}
                  <button
                    type="button"
                    onClick={() => {
                      playEnvelope();
                      setAmplopTerbuka((v) => !v);
                    }}
                    className="arcade-btn-3d bg-arcade-yellow text-[#18181B] px-4 py-3 font-body text-sm font-extrabold flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect x="1" y="3" width="14" height="10" fill="#FFFFFF" stroke="#090D16" strokeWidth="2" />
                      <path d="M2 4L8 9L14 4" stroke="#090D16" strokeWidth="2" />
                    </svg>
                    <span>
                      {amplopTerbuka
                        ? "TUTUP AMPLOP BUKTI"
                        : activeAttachments.length > 1
                          ? `BUKA AMPLOP BUKTI (${activeAttachments.length} FILE)`
                          : `BUKA AMPLOP BUKTI (${activeCase.fileBukti})`}
                    </span>
                  </button>

                  {amplopTerbuka && (
                    <div className="bg-clue-butter text-[#18181B] border-2 border-[#18181B] rounded-xl p-4 flex flex-col gap-3">
                      {activeAttachments
                        .filter((att) => att.isImage)
                        .map((att, idx) => (
                          <img
                            key={`${att.url}-img-${idx}`}
                            src={att.url}
                            alt={`Barang bukti ${att.filename}`}
                            className="w-full max-h-60 object-cover border-2 border-[#18181B] rounded-lg bg-white"
                          />
                        ))}
                      <pre className="font-mono text-xs sm:text-sm whitespace-pre-wrap">
                        {activeCase.isiAmplop}
                      </pre>
                      {activeAttachments.length > 0 && (
                        <div className="flex flex-col gap-2">
                          {activeAttachments.map((att, idx) => (
                            <div key={`${att.url}-btn-${idx}`} className="flex flex-wrap gap-2">
                              {att.openUrl && (
                                <a
                                  href={att.openUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="arcade-btn-3d flex-1 bg-arcade-emerald text-[#18181B] px-4 py-2.5 font-label text-[10px] text-center cursor-pointer hover:bg-victory-mint"
                                >
                                  ↗ BUKA DI TAB BARU ({att.filename})
                                </a>
                              )}
                              <a
                                href={att.url}
                                download={att.filename}
                                className="arcade-btn-3d flex-1 bg-white text-[#18181B] px-4 py-2.5 font-label text-[10px] text-center cursor-pointer hover:bg-[#FAF7F0]"
                              >
                                ↓ DOWNLOAD ({att.filename})
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {activeCase.showClue !== false && activeCase.clue && (
                <div className="bg-clue-butter text-[#18181B] border-2 border-dashed border-[#18181B] rounded-xl p-4 flex items-start gap-3">
                  <svg className="w-6 h-6 shrink-0 mt-0.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <rect x="5" y="1" width="6" height="2" fill="#FACC15" />
                    <rect x="3" y="3" width="10" height="6" fill="#FACC15" />
                    <rect x="5" y="9" width="6" height="2" fill="#FACC15" />
                    <rect x="6" y="11" width="4" height="2" fill="#313034" />
                    <rect x="7" y="13" width="2" height="2" fill="#090D16" />
                  </svg>
                  <p className="font-body text-sm font-semibold">{activeCase.clue}</p>
                </div>
              )}

              {feedback && (
                <div
                  className={[
                    "font-body text-sm font-bold px-4 py-2.5 border-2 border-[#18181B] rounded-lg",
                    feedback.ok ? "bg-victory-mint text-[#18181B]" : "bg-arcade-red text-white",
                  ].join(" ")}
                >
                  {feedback.text}
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-1">
                <input
                  type="text"
                  value={kodeInput}
                  onChange={(e) => setKodeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !activeCaseClosed && !activeCaseSolvedByMe) {
                      void kirimKode(activeCase);
                    }
                  }}
                  disabled={Boolean(activeCaseClosed) || activeCaseSolvedByMe || submitting}
                  placeholder="Ketik kode rahasia, misal: SIJA{...}"
                  className="w-full font-mono text-sm bg-white text-[#18181B] border-2 border-[#18181B] px-4 py-3 focus:outline-none focus:border-stage-purple disabled:bg-surface-muted"
                />
                <button
                  type="button"
                  disabled={Boolean(activeCaseClosed) || activeCaseSolvedByMe || submitting}
                  onClick={() => void kirimKode(activeCase)}
                  className="arcade-btn-3d w-full bg-stage-purple text-white py-3.5 font-label text-xs cursor-pointer hover:bg-arcade-violet disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {activeCaseClosed
                    ? `DITUTUP (FIRST BLOOD: ${activeCaseClosed.winnerName})`
                    : activeCaseSolvedByMe
                      ? "SUDAH KAMU PECAHKAN"
                      : submitting
                        ? "MEMERIKSA..."
                        : "KIRIM KODE RAHASIA"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP FIRST BLOOD GLOBAL */}
      {firstBloodPopup && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFirstBloodPopup(null);
          }}
        >
          <div className="arcade-modal bg-arcade-yellow text-[#18181B] max-w-md w-full p-6 sm:p-7 flex flex-col items-center text-center gap-4 border-4 border-[#18181B]">
            <span className="font-label text-[10px] bg-arcade-red text-white px-4 py-1.5 border-2 border-[#18181B] rounded-full animate-bounce">
              FIRST BLOOD! KASUS DITUTUP!
            </span>
            <svg className="w-16 h-16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="1" y="5" width="2" height="7" fill="#FFFFFF" />
              <rect x="7" y="3" width="2" height="9" fill="#FFFFFF" />
              <rect x="13" y="5" width="2" height="7" fill="#FFFFFF" />
              <rect x="3" y="8" width="10" height="4" fill="#FFFFFF" />
              <rect x="1" y="12" width="14" height="2" fill="#18181B" />
              <rect x="7" y="9" width="2" height="2" fill="#EF4444" />
            </svg>
            <div>
              <p className="font-label text-[10px] text-[#52525B]">
                {firstBloodPopup.stage} • {firstBloodPopup.judul}
              </p>
              <h2 className="font-headline text-lg text-[#18181B] mt-2">
                {firstBloodPopup.winnerName}
              </h2>
              <p className="font-body text-sm font-bold text-[#27272A] mt-1">
                Berhasil memecahkan kasus lebih dulu ({firstBloodPopup.waktu}). Soal ini sekarang ditutup dan tidak bisa dikirim flag lagi!
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playClick();
                setFirstBloodPopup(null);
              }}
              className="arcade-btn-3d w-full bg-[#18181B] text-arcade-yellow py-3 font-label text-xs cursor-pointer"
            >
              OKE, LANJUT!
            </button>
          </div>
        </div>
      )}

      {/* MODAL PAPAN PERINGKAT */}
      {rankingOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRankingOpen(false);
          }}
        >
          <div className="arcade-modal bg-[#FFFDF7] text-[#18181B] max-w-2xl w-full flex flex-col max-h-[85vh]">
            <header className="bg-[#18181B] text-white border-b-3 border-[#18181B] px-6 py-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-sm sm:text-base text-arcade-yellow">
                  PAPAN PERINGKAT DETEKTIF
                </h2>
                <p className="font-body text-xs text-[#D4D4D8] mt-0.5">
                  Update otomatis • {leaderboard.length} peserta
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setRankingOpen(false);
                }}
                className="arcade-btn-3d bg-arcade-red text-white px-3 py-1.5 font-label text-xs cursor-pointer shrink-0"
              >
                X
              </button>
            </header>

            <div className="p-5 sm:p-6 overflow-y-auto flex flex-col gap-3">
              {leaderboard.length === 0 ? (
                <div className="bg-[#FAF7F0] border-2 border-dashed border-[#18181B] rounded-xl p-6 text-center">
                  <p className="font-body text-sm font-bold text-[#52525B]">
                    Belum ada detektif yang memecahkan kasus. Jadilah yang pertama!
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b-2 border-[#18181B] font-label text-[9px] text-[#52525B]">
                        <th className="py-2 px-2.5">RANK</th>
                        <th className="py-2 px-2.5">DETEKTIF</th>
                        <th className="py-2 px-2.5">KASUS</th>
                        <th className="py-2 px-2.5">FB</th>
                        <th className="py-2 px-2.5">WAKTU</th>
                        <th className="py-2 px-2.5 text-right">POIN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.map((row) => {
                        const isMe = row.playerName.toUpperCase() === normalizedPlayer;
                        const av = AVATARS.find((a) => a.name === row.avatarName) ?? AVATARS[3];
                        return (
                          <tr
                            key={row.playerName}
                            className={[
                              "border-b border-[#E4E4E7] font-body text-sm",
                              isMe ? "bg-victory-mint font-bold" : row.rank === 1 ? "bg-[#FFFBEB]" : "",
                            ].join(" ")}
                          >
                            <td className="py-2.5 px-2.5 font-label text-[10px]">
                              <span
                                className={[
                                  "inline-block px-2 py-0.5 rounded border border-[#18181B]",
                                  row.rank === 1
                                    ? "bg-arcade-yellow text-[#18181B]"
                                    : row.rank === 2
                                      ? "bg-[#E2E8F0] text-[#18181B]"
                                      : row.rank === 3
                                        ? "bg-[#FED7AA] text-[#18181B]"
                                        : "bg-white text-[#52525B]",
                                ].join(" ")}
                              >
                                #{row.rank}
                              </span>
                            </td>
                            <td className="py-2.5 px-2.5">
                              <div className="flex items-center gap-2">
                                <svg
                                  className="w-7 h-7 shrink-0 border border-[#18181B] rounded bg-white"
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  aria-hidden="true"
                                >
                                  {av.svg}
                                </svg>
                                <span className="font-title font-extrabold text-[#18181B]">
                                  {row.playerName}
                                  {isMe ? " (KAMU)" : ""}
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 px-2.5 font-mono text-xs font-bold">
                              {row.totalSolved} / {casesList.length}
                            </td>
                            <td className="py-2.5 px-2.5 font-mono text-xs font-bold text-arcade-red">
                              {row.firstBloods > 0 ? `★ ${row.firstBloods}` : "-"}
                            </td>
                            <td className="py-2.5 px-2.5 font-mono text-xs font-bold text-[#059669]">
                              {row.totalWaktu}
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-headline text-sm">
                              {row.totalPoints}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL GANTI PROFIL DETEKTIF */}
      {gantiOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (hasProfile && e.target === e.currentTarget) setGantiOpen(false);
          }}
        >
          <div className="arcade-modal bg-[#FFFDF7] text-[#18181B] max-w-xl w-full flex flex-col">
            <header className="bg-[#18181B] text-white border-b-3 border-[#18181B] px-6 py-4 flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-arcade-yellow">PILIH DETEKTIFMU</h2>
              {hasProfile && (
                <button
                  type="button"
                  onClick={() => setGantiOpen(false)}
                  className="arcade-btn-3d bg-arcade-red text-white px-3 py-1 font-label text-xs cursor-pointer"
                >
                  X
                </button>
              )}
            </header>
            <div className="p-6 flex flex-col gap-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {AVATARS.map((a) => {
                  const selected = draftAvatar === a.name;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setDraftAvatar(a.name)}
                      className={[
                        "arcade-box p-3 flex flex-col items-center gap-2 cursor-pointer relative hover:-translate-y-0.5",
                        selected ? "bg-clue-butter ring-4 ring-arcade-yellow" : "bg-white",
                      ].join(" ")}
                    >
                      {selected && (
                        <span className="absolute -top-2 -right-2 bg-arcade-yellow text-[#18181B] border-2 border-[#18181B] rounded-full w-6 h-6 flex items-center justify-center font-label text-[9px]">
                          ✓
                        </span>
                      )}
                      <svg className="w-14 h-14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        {a.svg}
                      </svg>
                      <span className="font-title text-xs font-extrabold">{a.label}</span>
                    </button>
                  );
                })}
              </div>

              <label className="flex flex-col gap-2">
                <span className="font-title text-sm font-extrabold">Ketik Nama Panggilanmu</span>
                <input
                  type="text"
                  value={draftNama}
                  onChange={(e) => setDraftNama(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") simpanProfil();
                  }}
                  placeholder="Contoh: Detektif_Budi"
                  className="w-full font-mono text-sm bg-white border-2 border-[#18181B] px-4 py-3"
                />
              </label>

              {profileError && (
                <div className="bg-arcade-red text-white border-2 border-[#18181B] px-4 py-2 rounded-lg font-body text-sm font-bold">
                  {profileError}
                </div>
              )}

              <button
                type="button"
                onClick={simpanProfil}
                className="arcade-btn-3d w-full bg-arcade-emerald text-[#18181B] py-3.5 font-label text-xs cursor-pointer hover:bg-victory-mint"
              >
                {hasProfile ? "SIMPAN & LANJUT INVESTIGASI!" : "MULAI INVESTIGASI!"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
