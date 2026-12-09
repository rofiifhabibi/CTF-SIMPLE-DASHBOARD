import { useEffect, useRef, useState } from "react";
import { AVATARS } from "./avatars";
import { CASES as DEFAULT_CASES, type CaseAttachment, type CaseItem } from "./cases-data";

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

interface CaseFormState {
  mode: "create" | "edit";
  caseId?: number;
  judul: string;
  kategori: string;
  cerita: string;
  points: number;
  wave: number;
  firstBloodCloses: boolean;
  showStory: boolean;
  showClue: boolean;
  briefingText: string;
  clue: string;
  fileBukti: string;
  isiAmplop: string;
  downloadUrl: string;
  openUrl: string;
  previewImageUrl: string;
  attachments: CaseAttachment[];
  answer: string;
}

const EMPTY_FORM: CaseFormState = {
  mode: "create",
  judul: "",
  kategori: "INVESTIGASI",
  cerita: "",
  points: 150,
  wave: 1,
  firstBloodCloses: false,
  showStory: true,
  showClue: true,
  briefingText: "",
  clue: "",
  fileBukti: "barang_bukti.txt",
  isiAmplop: "",
  downloadUrl: "",
  openUrl: "",
  previewImageUrl: "",
  attachments: [],
  answer: "SIJA{}",
};

function isPreviewableInTab(filename: string): boolean {
  const lower = filename.toLowerCase();
  return [".txt", ".html", ".htm", ".csv", ".json", ".pdf", ".md", ".log"].some((ext) =>
    lower.endsWith(ext)
  );
}

/* Layar Admin: JEJAK DETEKTIF — Ruang Kontrol Admin */
export function RuangKontrolAdmin() {
  const [authChecking, setAuthChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const [sirineAktif, setSirineAktif] = useState(true);
  const [bannerPemenang, setBannerPemenang] = useState(false);
  const [latestWinnerName, setLatestWinnerName] = useState<string | null>(null);
  const [activeWave, setActiveWave] = useState<number>(1);
  const [wavesList, setWavesList] = useState<number[]>([1, 2]);
  const [finalWave, setFinalWave] = useState<number>(2);
  const [casesList, setCasesList] = useState<CaseItem[]>(DEFAULT_CASES);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [solves, setSolves] = useState<SolveRecord[]>([]);
  const [closedCases, setClosedCases] = useState<Record<number, ClosedCaseInfo>>({});
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [blacklistedPlayers, setBlacklistedPlayers] = useState<string[]>([]);
  const [blacklistInput, setBlacklistInput] = useState("");
  const [infoStatus, setInfoStatus] = useState<string | null>(null);
  const prevSolveCountRef = useRef<number | null>(null);

  const [formModal, setFormModal] = useState<CaseFormState | null>(null);
  const [leaderboardModalOpen, setLeaderboardModalOpen] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [savingForm, setSavingForm] = useState(false);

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

  function applyServerState(data: {
    activeWave?: number;
    waves?: number[];
    finalWave?: number;
    cases?: CaseItem[];
    answers?: Record<number, string>;
    solves?: SolveRecord[];
    closedCases?: Record<number, ClosedCaseInfo>;
    leaderboard?: LeaderboardEntry[];
    blacklistedPlayers?: string[];
  }) {
    if (typeof data.activeWave === "number") setActiveWave(data.activeWave);
    if (Array.isArray(data.waves) && data.waves.length > 0) setWavesList(data.waves);
    if (typeof data.finalWave === "number") setFinalWave(data.finalWave);
    if (Array.isArray(data.cases)) setCasesList(data.cases);
    if (data.answers) setAnswers(data.answers);
    if (data.solves) setSolves(data.solves);
    if (data.closedCases) setClosedCases(data.closedCases);
    if (data.leaderboard) setLeaderboard(data.leaderboard);
    if (Array.isArray(data.blacklistedPlayers)) setBlacklistedPlayers(data.blacklistedPlayers);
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
        const res = await fetch("/api/arena-state", {
          cache: "no-store",
          headers: { "X-Arena-Client": "1" },
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          activeWave?: number;
          waves?: number[];
          finalWave?: number;
          cases?: CaseItem[];
          answers?: Record<number, string>;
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
        applyServerState(data);
      } catch {
        /* abaikan error polling sementara */
      }
    }

    void pollState();
    const timer = window.setInterval(() => void pollState(), 2000);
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

  async function postAdminAction(payload: Record<string, unknown>, successMsg?: string) {
    try {
      const res = await fetch("/api/arena-state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        setIsAdmin(false);
        return false;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        state?: Parameters<typeof applyServerState>[0];
      };
      if (data.ok && data.state) {
        applyServerState(data.state);
        if (successMsg) setInfoStatus(successMsg);
        return true;
      }
      setInfoStatus(data.error ?? "Aksi gagal.");
      return false;
    } catch {
      setInfoStatus("Gagal terhubung ke server.");
      return false;
    }
  }

  async function pilihWave(wave: number) {
    const ok = await postAdminAction(
      { action: "set_wave", wave },
      `Wave ${wave} aktif di layar pemain.`
    );
    if (ok) setBannerPemenang(false);
  }

  async function tambahWave() {
    await postAdminAction({ action: "add_wave" }, "Wave baru berhasil ditambahkan!");
  }

  async function hapusWave(wave: number) {
    if (!window.confirm(`Hapus Wave ${wave}?`)) return;
    await postAdminAction({ action: "delete_wave", wave }, `Wave ${wave} berhasil dihapus.`);
  }

  async function jadikanFinalWave(wave: number) {
    await postAdminAction(
      { action: "set_final_wave", wave },
      `Wave ${wave} ditetapkan sebagai Wave Final (maksimal 3 soal).`
    );
  }

  async function resetGame() {
    const ok = await postAdminAction(
      { action: "reset_all" },
      "Semua solve, ranking, dan status First Blood berhasil direset!"
    );
    if (ok) {
      setBannerPemenang(false);
      setLatestWinnerName(null);
      prevSolveCountRef.current = 0;
    }
  }

  async function pindahWaveSoal(c: CaseItem, wave: number) {
    if (c.wave === wave) return;
    await postAdminAction(
      { action: "move_wave", caseId: c.id, wave },
      `${c.stage} (${c.judul}) dipindah ke Wave ${wave}.`
    );
  }

  async function toggleCaseField(
    c: CaseItem,
    field: "showStory" | "showClue" | "firstBloodCloses",
    nextVal: boolean
  ) {
    await postAdminAction(
      { action: "update_case", caseId: c.id, patch: { [field]: nextVal } },
      `Pengaturan ${c.stage} berhasil diperbarui.`
    );
  }

  function openCreateModal() {
    setFormModal({ ...EMPTY_FORM, wave: activeWave });
  }

  function openEditModal(c: CaseItem) {
    const existingAttachments: CaseAttachment[] =
      Array.isArray(c.attachments) && c.attachments.length > 0
        ? c.attachments
        : c.downloadUrl || c.openUrl || c.previewImageUrl
          ? [
              {
                filename: c.fileBukti || "barang_bukti",
                url: c.downloadUrl || c.openUrl || c.previewImageUrl || "",
                openUrl: c.openUrl || undefined,
                isImage: Boolean(c.previewImageUrl),
              },
            ]
          : [];

    setFormModal({
      mode: "edit",
      caseId: c.id,
      judul: c.judul,
      kategori: c.kategori,
      cerita: c.cerita,
      points: c.points,
      wave: c.wave,
      firstBloodCloses: Boolean(c.firstBloodCloses),
      showStory: c.showStory !== false,
      showClue: c.showClue !== false,
      briefingText: c.briefingPiksel.join("\n"),
      clue: c.clue ?? "",
      fileBukti: c.fileBukti,
      isiAmplop: c.isiAmplop,
      downloadUrl: c.downloadUrl ?? "",
      openUrl: c.openUrl ?? "",
      previewImageUrl: c.previewImageUrl ?? "",
      attachments: existingAttachments,
      answer: answers[c.id] ?? "",
    });
  }

  function syncLegacyAttachmentFields(attachments: CaseAttachment[], fallbackName: string) {
    const first = attachments[0];
    const firstImg = attachments.find((a) => a.isImage);
    return {
      fileBukti:
        attachments.length > 1
          ? `${attachments.length} file`
          : first?.filename || fallbackName || "barang_bukti.txt",
      downloadUrl: first?.url || "",
      openUrl: first?.openUrl || "",
      previewImageUrl: firstImg?.url || "",
    };
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0 || !formModal) return;
    setUploadingFile(true);
    const uploaded: CaseAttachment[] = [];
    let lastError = "";
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/arena-upload", { method: "POST", body: fd });
        if (res.status === 401) {
          setIsAdmin(false);
          return;
        }
        const data = (await res.json()) as {
          ok?: boolean;
          filename?: string;
          url?: string;
          isImage?: boolean;
          error?: string;
        };
        if (data.ok && data.url && data.filename) {
          uploaded.push({
            filename: data.filename,
            url: data.url,
            openUrl: !data.isImage && isPreviewableInTab(data.filename) ? data.url : undefined,
            isImage: Boolean(data.isImage),
          });
        } else {
          lastError = data.error ?? `Upload "${file.name}" gagal.`;
        }
      }

      if (uploaded.length > 0) {
        setFormModal((prev) => {
          if (!prev) return prev;
          const nextAttachments = [...prev.attachments, ...uploaded];
          return {
            ...prev,
            attachments: nextAttachments,
            ...syncLegacyAttachmentFields(nextAttachments, prev.fileBukti),
          };
        });
        setInfoStatus(
          uploaded.length === 1
            ? `File "${uploaded[0].filename}" berhasil diupload!`
            : `${uploaded.length} file berhasil diupload!`
        );
      } else if (lastError) {
        setInfoStatus(lastError);
      }
    } catch {
      setInfoStatus("Gagal mengupload file.");
    } finally {
      setUploadingFile(false);
    }
  }

  function removeAttachment(index: number) {
    setFormModal((prev) => {
      if (!prev) return prev;
      const nextAttachments = prev.attachments.filter((_, i) => i !== index);
      return {
        ...prev,
        attachments: nextAttachments,
        ...syncLegacyAttachmentFields(nextAttachments, "barang_bukti.txt"),
      };
    });
  }

  async function saveFormModal(e: React.FormEvent) {
    e.preventDefault();
    if (!formModal || savingForm) return;
    setSavingForm(true);
    try {
      if (formModal.mode === "create") {
        const ok = await postAdminAction(
          {
            action: "create_case",
            input: {
              judul: formModal.judul,
              kategori: formModal.kategori,
              cerita: formModal.cerita,
              points: formModal.points,
              wave: formModal.wave,
              firstBloodCloses: formModal.firstBloodCloses,
              showStory: formModal.showStory,
              showClue: formModal.showClue,
              briefingText: formModal.briefingText,
              clue: formModal.clue,
              fileBukti: formModal.fileBukti,
              isiAmplop: formModal.isiAmplop,
              downloadUrl: formModal.downloadUrl,
              openUrl: formModal.openUrl,
              previewImageUrl: formModal.previewImageUrl,
              attachments: formModal.attachments,
              answer: formModal.answer,
            },
          },
          `Soal baru "${formModal.judul}" ditambahkan ke Wave ${formModal.wave}!`
        );
        if (ok) setFormModal(null);
      } else if (formModal.caseId) {
        const briefingLines = formModal.briefingText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        const ok = await postAdminAction(
          {
            action: "update_case",
            caseId: formModal.caseId,
            patch: {
              judul: formModal.judul.trim(),
              kategori: formModal.kategori.trim().toUpperCase(),
              cerita: formModal.cerita.trim(),
              points: Number(formModal.points) || 100,
              wave: formModal.wave,
              firstBloodCloses: formModal.firstBloodCloses,
              showStory: formModal.showStory,
              showClue: formModal.showClue,
              briefingPiksel: briefingLines,
              clue: formModal.clue.trim() || undefined,
              fileBukti: formModal.fileBukti.trim(),
              isiAmplop: formModal.isiAmplop,
              downloadUrl: formModal.downloadUrl || undefined,
              openUrl: formModal.openUrl || undefined,
              previewImageUrl: formModal.previewImageUrl || undefined,
              attachments: formModal.attachments,
              ...(formModal.answer.trim() ? { answer: formModal.answer.trim() } : {}),
            },
          },
          `Soal "${formModal.judul}" berhasil diperbarui!`
        );
        if (ok) setFormModal(null);
      }
    } finally {
      setSavingForm(false);
    }
  }

  async function hapusSoal(c: CaseItem) {
    if (!window.confirm(`Hapus ${c.stage} (${c.judul})?`)) return;
    await postAdminAction({ action: "delete_case", caseId: c.id }, `${c.stage} dihapus.`);
  }

  async function blacklistPlayer(name: string) {
    const trimmed = name.trim().toUpperCase();
    if (!trimmed) return;
    const ok = await postAdminAction(
      { action: "blacklist_player", playerName: trimmed },
      `Detektif "${trimmed}" dimasukkan ke daftar blacklist.`
    );
    if (ok) setBlacklistInput("");
  }

  async function unblacklistPlayer(name: string) {
    const trimmed = name.trim().toUpperCase();
    if (!trimmed) return;
    await postAdminAction(
      { action: "unblacklist_player", playerName: trimmed },
      `Blacklist untuk "${trimmed}" dicabut.`
    );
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
                Masukkan password admin untuk masuk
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
              onClick={() => setLeaderboardModalOpen(true)}
              className="arcade-btn-3d bg-arcade-yellow text-[#18181B] px-3.5 py-1.5 font-label text-[9px] cursor-pointer"
            >
              PAPAN PERINGKAT ({leaderboard.length})
            </button>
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
                  Kontrol Wave &amp; Soal
                </h2>
                <p className="font-body text-sm font-bold text-[#52525B] mt-1">
                  Atur wave yang sedang tampil di layar pemain, tambah soal, upload bukti, atau pindahkan soal antar wave.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <button
                  type="button"
                  onClick={() => void tambahWave()}
                  className="arcade-btn-3d bg-arcade-yellow text-[#18181B] px-4 py-2 font-label text-[10px] cursor-pointer"
                >
                  + TAMBAH WAVE
                </button>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="arcade-btn-3d bg-stage-purple text-white px-4 py-2 font-label text-[10px] cursor-pointer"
                >
                  + TAMBAH SOAL &amp; UPLOAD
                </button>
                <button
                  type="button"
                  onClick={() => setSirineAktif((v) => !v)}
                  className={[
                    "arcade-btn-3d px-4 py-2 font-label text-[10px] cursor-pointer",
                    sirineAktif ? "bg-arcade-emerald text-[#18181B]" : "bg-surface-muted text-on-surface-muted",
                  ].join(" ")}
                >
                  SIRINE: {sirineAktif ? "ON" : "OFF"}
                </button>
              </div>
            </div>

            {infoStatus && (
              <div className="bg-clue-butter text-[#18181B] border-2 border-[#18181B] rounded-lg px-4 py-2.5 font-body text-sm font-bold flex items-center justify-between gap-3">
                <span>{infoStatus}</span>
                <button type="button" onClick={() => setInfoStatus(null)} className="font-label text-xs cursor-pointer">X</button>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {wavesList.map((w) => {
                const isCurrent = activeWave === w;
                const isFinal = w === finalWave;
                const count = casesList.filter((c) => c.wave === w).length;
                return (
                  <div key={w} className="flex flex-col gap-1.5 min-w-[180px] flex-1">
                    <button
                      type="button"
                      onClick={() => void pilihWave(w)}
                      className={[
                        "arcade-btn-3d px-4 py-3 font-label text-[10px] cursor-pointer flex flex-col items-center gap-1",
                        isCurrent ? "bg-[#18181B] text-arcade-yellow" : "bg-white text-[#18181B]",
                      ].join(" ")}
                    >
                      <span>
                        {isCurrent ? `● WAVE ${w} AKTIF` : `AKTIFKAN WAVE ${w}`}
                      </span>
                      <span className="font-body text-[11px] font-bold opacity-85">
                        {count} Soal{isFinal ? " / Maks 3 (FINAL)" : " (Bebas)"}
                      </span>
                    </button>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => void jadikanFinalWave(w)}
                        disabled={isFinal}
                        className={[
                          "flex-1 px-2 py-1 rounded border border-[#18181B] font-body text-[11px] font-bold",
                          isFinal
                            ? "bg-arcade-red text-white cursor-default"
                            : "bg-white text-[#52525B] hover:bg-[#FAF7F0] cursor-pointer",
                        ].join(" ")}
                      >
                        {isFinal ? "★ WAVE FINAL (MAKS 3)" : "Jadikan Wave Final"}
                      </button>
                      {!isFinal && wavesList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => void hapusWave(w)}
                          className="px-2.5 py-1 rounded border border-[#18181B] bg-white text-arcade-red hover:bg-[#FEE2E2] font-body text-[11px] font-bold cursor-pointer"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => void resetGame()}
                className="arcade-btn-3d bg-arcade-red text-white px-4 py-3 font-label text-[10px] cursor-pointer flex flex-col items-center justify-center gap-1 min-w-[180px]"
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

          {/* 4. KELOLA & PINDAH WAVE SOAL */}
          <section className="arcade-box bg-white p-6 flex flex-col gap-4">
            <h2 className="font-headline text-base text-[#18181B]">
              KELOLA SOAL &amp; PINDAH WAVE ({casesList.length} SOAL)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {casesList.map((c) => {
                const caseSolves = solves.filter((s) => s.caseId === c.id);
                const closed = closedCases[c.id];
                const storyOn = c.showStory !== false;
                const clueOn = c.showClue !== false;
                const fbOn = Boolean(c.firstBloodCloses);

                return (
                  <div key={c.id} className="border-2 border-[#18181B] rounded-xl p-4 bg-[#FAF7F0] flex flex-col gap-3 justify-between">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-[9px] bg-[#18181B] text-arcade-yellow px-2 py-0.5 rounded">
                          {c.stage} • {c.kategori}
                        </span>
                        <span className="font-mono text-xs font-bold">{c.points} PTS</span>
                      </div>
                      <h3 className="font-title font-extrabold text-base">{c.judul}</h3>
                      <div className="text-xs font-body text-[#52525B]">
                        File:{" "}
                        <span className="font-mono font-bold text-[#18181B]">
                          {c.attachments && c.attachments.length > 1
                            ? `${c.attachments.length} file (${c.attachments.map((a) => a.filename).join(", ")})`
                            : c.fileBukti}
                        </span>
                        {" • "}
                        {fbOn ? (
                          closed ? (
                            <span className="font-bold text-arcade-red">
                              DITUTUP ({closed.winnerName})
                            </span>
                          ) : (
                            <span className="font-bold text-[#059669]">First Blood = Close</span>
                          )
                        ) : (
                          <span>Solve: {caseSolves.length}</span>
                        )}
                      </div>
                    </div>

                    {/* Pindah Wave */}
                    <div className="flex items-center flex-wrap gap-1.5 pt-2 border-t border-dashed border-[#D4D4D8]">
                      <span className="font-label text-[8px] text-[#52525B] mr-1">WAVE:</span>
                      {wavesList.map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => void pindahWaveSoal(c, w)}
                          className={[
                            "px-2.5 py-1 rounded border-2 border-[#18181B] font-label text-[9px] cursor-pointer",
                            c.wave === w
                              ? w === finalWave
                                ? "bg-arcade-red text-white"
                                : "bg-arcade-yellow text-[#18181B]"
                              : "bg-white text-[#71717A]",
                          ].join(" ")}
                        >
                          W{w}{w === finalWave ? "★" : ""}
                        </button>
                      ))}
                    </div>

                    {/* Toggle Percakapan / Clue / First Blood */}
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => void toggleCaseField(c, "showStory", !storyOn)}
                        className={[
                          "px-2 py-1 rounded border border-[#18181B] font-body text-[11px] font-bold cursor-pointer",
                          storyOn ? "bg-victory-mint text-[#18181B]" : "bg-[#E4E4E7] text-[#52525B]",
                        ].join(" ")}
                      >
                        Cerita: {storyOn ? "ON" : "OFF"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleCaseField(c, "showClue", !clueOn)}
                        className={[
                          "px-2 py-1 rounded border border-[#18181B] font-body text-[11px] font-bold cursor-pointer",
                          clueOn ? "bg-clue-butter text-[#18181B]" : "bg-[#E4E4E7] text-[#52525B]",
                        ].join(" ")}
                      >
                        Clue: {clueOn ? "ON" : "OFF"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleCaseField(c, "firstBloodCloses", !fbOn)}
                        className={[
                          "px-2 py-1 rounded border border-[#18181B] font-body text-[11px] font-bold cursor-pointer",
                          fbOn ? "bg-[#FEE2E2] text-[#991B1B]" : "bg-[#E4E4E7] text-[#52525B]",
                        ].join(" ")}
                      >
                        FB Close: {fbOn ? "ON" : "OFF"}
                      </button>
                    </div>

                    {/* Aksi Edit/Upload & Hapus */}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(c)}
                        className="arcade-btn-3d flex-1 bg-white text-[#18181B] py-2 font-label text-[9px] cursor-pointer"
                      >
                        EDIT / UPLOAD FILE
                      </button>
                      <button
                        type="button"
                        onClick={() => void hapusSoal(c)}
                        className="arcade-btn-3d bg-arcade-red text-white px-3 py-2 font-label text-[9px] cursor-pointer"
                      >
                        HAPUS
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5. PAPAN RANKING DETEKTIF */}
          <section className="arcade-box bg-white p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2 className="font-headline text-base text-[#18181B]">
                PAPAN RANKING DETEKTIF ({leaderboard.length} PESERTA)
              </h2>
              <button
                type="button"
                onClick={() => setLeaderboardModalOpen(true)}
                className="arcade-btn-3d bg-arcade-yellow text-[#18181B] px-3.5 py-1.5 font-label text-[9px] cursor-pointer"
              >
                LIHAT PERINGKAT LENGKAP →
              </button>
            </div>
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
                      <th className="py-2 px-3">DETAIL SOLVE</th>
                      <th className="py-2 px-3">FB</th>
                      <th className="py-2 px-3">WAKTU</th>
                      <th className="py-2 px-3 text-right">POIN</th>
                      <th className="py-2 px-3 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((row) => {
                      const av = AVATARS.find((a) => a.name === row.avatarName) ?? AVATARS[3];
                      const playerSolves = solves.filter(
                        (s) => s.playerName.trim().toUpperCase() === row.playerName.trim().toUpperCase()
                      );
                      const isBanned = blacklistedPlayers.includes(row.playerName.trim().toUpperCase());
                      return (
                        <tr
                          key={row.playerName}
                          className={[
                            "border-b border-[#E4E4E7] font-body text-sm",
                            isBanned ? "bg-[#FEE2E2]/60" : "",
                          ].join(" ")}
                        >
                          <td className="py-2.5 px-3 font-label text-[10px]">#{row.rank}</td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              <svg
                                className="w-7 h-7 shrink-0 border border-[#18181B] rounded bg-white"
                                viewBox="0 0 16 16"
                                fill="none"
                                aria-hidden="true"
                              >
                                {av.svg}
                              </svg>
                              <span className="font-title font-extrabold">{row.playerName}</span>
                              {isBanned && (
                                <span className="font-label text-[8px] bg-arcade-red text-white px-1.5 py-0.5 rounded border border-[#18181B]">
                                  BLACKLIST
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 font-mono">{row.totalSolved} / {casesList.length}</td>
                          <td className="py-2.5 px-3">
                            <div className="flex flex-wrap gap-1">
                              {playerSolves.map((s) => (
                                <span
                                  key={`${row.playerName}-${s.caseId}`}
                                  className={[
                                    "font-label text-[8px] px-1.5 py-0.5 rounded border border-[#18181B]",
                                    s.isFirstBlood
                                      ? "bg-arcade-red text-white"
                                      : "bg-victory-mint text-[#18181B]",
                                  ].join(" ")}
                                >
                                  K{String(s.caseId).padStart(2, "0")}
                                  {s.isFirstBlood ? "★" : ""}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 font-mono">{row.firstBloods}</td>
                          <td className="py-2.5 px-3 font-mono font-bold text-[#059669]">{row.totalWaktu}</td>
                          <td className="py-2.5 px-3 text-right font-headline text-sm">{row.totalPoints}</td>
                          <td className="py-2.5 px-3 text-right">
                            {isBanned ? (
                              <button
                                type="button"
                                onClick={() => void unblacklistPlayer(row.playerName)}
                                className="px-2.5 py-1 rounded border border-[#18181B] bg-white text-[#18181B] font-label text-[8px] cursor-pointer hover:bg-victory-mint"
                              >
                                UNBAN
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void blacklistPlayer(row.playerName)}
                                className="px-2.5 py-1 rounded border border-[#18181B] bg-arcade-red text-white font-label text-[8px] cursor-pointer hover:opacity-90"
                              >
                                BLACKLIST
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 6. KELOLA BLACKLIST USER */}
          <section className="arcade-box bg-[#FFFBEB] p-6 flex flex-col gap-4 border-l-8 border-l-[#EF4444]">
            <div>
              <h2 className="font-headline text-base text-[#18181B]">
                BLACKLIST USER ({blacklistedPlayers.length})
              </h2>
              <p className="font-body text-sm font-bold text-[#52525B] mt-1">
                User yang masuk blacklist tidak bisa membuka atau mengirim flag pada soal mana pun.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void blacklistPlayer(blacklistInput);
              }}
              className="flex flex-wrap gap-2"
            >
              <input
                type="text"
                value={blacklistInput}
                onChange={(e) => setBlacklistInput(e.target.value)}
                placeholder="Ketik nama detektif yang mau diblacklist..."
                className="flex-1 min-w-[220px] font-mono text-sm bg-white border-2 border-[#18181B] px-3.5 py-2"
              />
              <button
                type="submit"
                className="arcade-btn-3d bg-arcade-red text-white px-4 py-2 font-label text-[10px] cursor-pointer"
              >
                + BLACKLIST USER
              </button>
            </form>
            {blacklistedPlayers.length === 0 ? (
              <p className="font-body text-xs font-bold text-[#71717A]">
                Belum ada user di daftar blacklist.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {blacklistedPlayers.map((name) => (
                  <div
                    key={name}
                    className="flex items-center gap-2 bg-white border-2 border-[#18181B] rounded-lg px-3 py-1.5"
                  >
                    <span className="font-mono text-xs font-bold text-arcade-red">{name}</span>
                    <button
                      type="button"
                      onClick={() => void unblacklistPlayer(name)}
                      className="px-2 py-0.5 rounded border border-[#18181B] bg-victory-mint text-[#18181B] font-label text-[8px] cursor-pointer"
                    >
                      CABUT
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* MODAL TAMBAH / EDIT SOAL + UPLOAD FILE */}
      {formModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFormModal(null);
          }}
        >
          <form
            onSubmit={saveFormModal}
            className="arcade-modal bg-[#FFFDF7] text-[#18181B] max-w-2xl w-full flex flex-col max-h-[90vh]"
          >
            <header className="bg-[#18181B] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#18181B]">
              <h2 className="font-headline text-sm text-arcade-yellow">
                {formModal.mode === "create" ? "TAMBAH SOAL & UPLOAD BUKTI" : `EDIT SOAL #${formModal.caseId}`}
              </h2>
              <button
                type="button"
                onClick={() => setFormModal(null)}
                className="arcade-btn-3d bg-arcade-red text-white px-3 py-1 font-label text-xs cursor-pointer"
              >
                X
              </button>
            </header>

            <div className="p-6 flex flex-col gap-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-title text-xs font-extrabold">Judul Soal</span>
                  <input
                    required
                    type="text"
                    value={formModal.judul}
                    onChange={(e) => setFormModal({ ...formModal, judul: e.target.value })}
                    placeholder="Contoh: Misteri Arsip Lama"
                    className="font-body text-sm bg-white border-2 border-[#18181B] px-3 py-2"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-title text-xs font-extrabold">Kategori</span>
                  <input
                    type="text"
                    value={formModal.kategori}
                    onChange={(e) => setFormModal({ ...formModal, kategori: e.target.value })}
                    placeholder="OSINT / WEB / FORENSIK"
                    className="font-body text-sm bg-white border-2 border-[#18181B] px-3 py-2"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-title text-xs font-extrabold">Flag Jawaban</span>
                  <input
                    required={formModal.mode === "create"}
                    type="text"
                    value={formModal.answer}
                    onChange={(e) => setFormModal({ ...formModal, answer: e.target.value })}
                    placeholder="SIJA{kode_rahasia}"
                    className="font-mono text-sm bg-white border-2 border-[#18181B] px-3 py-2"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-title text-xs font-extrabold">Poin</span>
                  <input
                    type="number"
                    min={10}
                    value={formModal.points}
                    onChange={(e) => setFormModal({ ...formModal, points: Number(e.target.value) })}
                    className="font-mono text-sm bg-white border-2 border-[#18181B] px-3 py-2"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-title text-xs font-extrabold">Masuk ke Wave</span>
                  <select
                    value={formModal.wave}
                    onChange={(e) => setFormModal({ ...formModal, wave: Number(e.target.value) })}
                    className="font-body text-sm font-bold bg-white border-2 border-[#18181B] px-3 py-2"
                  >
                    {wavesList.map((w) => (
                      <option key={w} value={w}>
                        Wave {w}{w === finalWave ? " (Final - Maks 3 Soal)" : " (Biasa - Bebas)"}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Opsi Percakapan, Clue & First Blood */}
              <div className="flex flex-wrap gap-3 bg-[#FAF7F0] border-2 border-[#18181B] rounded-xl p-3">
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formModal.showStory}
                    onChange={(e) => setFormModal({ ...formModal, showStory: e.target.checked })}
                  />
                  Pakai Percakapan Inspektur Piksel
                </label>
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formModal.showClue}
                    onChange={(e) => setFormModal({ ...formModal, showClue: e.target.checked })}
                  />
                  Tampilkan Clue
                </label>
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formModal.firstBloodCloses}
                    onChange={(e) => setFormModal({ ...formModal, firstBloodCloses: e.target.checked })}
                  />
                  First Blood Langsung Close Soal
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-title text-xs font-extrabold">Deskripsi Soal</span>
                <textarea
                  rows={2}
                  value={formModal.cerita}
                  onChange={(e) => setFormModal({ ...formModal, cerita: e.target.value })}
                  placeholder="Deskripsi singkat yang tampil di kartu soal..."
                  className="font-body text-sm bg-white border-2 border-[#18181B] px-3 py-2"
                />
              </label>

              {/* Upload File Barang Bukti */}
              <div className="bg-[#FFFBEB] border-2 border-[#18181B] rounded-xl p-3.5 flex flex-col gap-2.5">
                <span className="font-title text-xs font-extrabold">
                  Upload File Barang Bukti (bisa pilih lebih dari 1 file sekaligus atau tambah bertahap)
                </span>
                <div className="flex items-center gap-3 flex-wrap">
                  <input
                    type="file"
                    multiple
                    onChange={(e) => {
                      void handleFileUpload(e.target.files);
                      e.target.value = "";
                    }}
                    className="text-xs font-body"
                  />
                  {uploadingFile && <span className="font-label text-[9px] text-[#EA580C]">MENGUPLOAD...</span>}
                </div>
                {formModal.attachments.length === 0 ? (
                  <div className="text-xs font-mono text-[#52525B]">
                    Belum ada file dilampirkan.
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-[9px] text-[#52525B]">
                      {formModal.attachments.length} FILE TERLAMPIR:
                    </span>
                    {formModal.attachments.map((att, idx) => (
                      <div
                        key={`${att.url}-${idx}`}
                        className="flex items-center justify-between gap-2 bg-white border border-[#18181B] rounded-lg px-2.5 py-1.5"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-label text-[8px] px-1.5 py-0.5 rounded bg-[#FAF7F0] border border-[#18181B] shrink-0">
                            {att.isImage ? "IMG" : "FILE"}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#18181B] truncate">
                            {att.filename}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          className="px-2 py-0.5 rounded border border-[#18181B] bg-[#FEE2E2] text-arcade-red font-label text-[8px] cursor-pointer shrink-0 hover:bg-arcade-red hover:text-white"
                        >
                          HAPUS
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-title text-xs font-extrabold">Isi Amplop Bukti (teks di dalam modal)</span>
                <textarea
                  rows={3}
                  value={formModal.isiAmplop}
                  onChange={(e) => setFormModal({ ...formModal, isiAmplop: e.target.value })}
                  placeholder="Catatan atau isi teks yang tampil saat pemain buka amplop bukti..."
                  className="font-mono text-xs bg-white border-2 border-[#18181B] px-3 py-2"
                />
              </label>

              {formModal.showStory && (
                <label className="flex flex-col gap-1">
                  <span className="font-title text-xs font-extrabold">Percakapan Inspektur Piksel (1 baris = 1 dialog)</span>
                  <textarea
                    rows={3}
                    value={formModal.briefingText}
                    onChange={(e) => setFormModal({ ...formModal, briefingText: e.target.value })}
                    placeholder={"Baris dialog 1...\nBaris dialog 2..."}
                    className="font-body text-xs bg-white border-2 border-[#18181B] px-3 py-2"
                  />
                </label>
              )}

              {formModal.showClue && (
                <label className="flex flex-col gap-1">
                  <span className="font-title text-xs font-extrabold">Teks Clue</span>
                  <input
                    type="text"
                    value={formModal.clue}
                    onChange={(e) => setFormModal({ ...formModal, clue: e.target.value })}
                    placeholder="Petunjuk samar untuk pemain..."
                    className="font-body text-sm bg-white border-2 border-[#18181B] px-3 py-2"
                  />
                </label>
              )}

              <button
                type="submit"
                disabled={savingForm || uploadingFile}
                className="arcade-btn-3d w-full bg-[#18181B] text-arcade-yellow py-3.5 font-label text-xs cursor-pointer disabled:opacity-60"
              >
                {savingForm ? "MENYIMPAN..." : formModal.mode === "create" ? "SIMPAN & TAMBAH SOAL" : "SIMPAN PERUBAHAN"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL PAPAN PERINGKAT LENGKAP ADMIN */}
      {leaderboardModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLeaderboardModalOpen(false);
          }}
        >
          <div className="arcade-modal bg-[#FFFDF7] text-[#18181B] max-w-4xl w-full flex flex-col max-h-[90vh]">
            <header className="bg-[#18181B] text-white border-b-2 border-[#18181B] px-6 py-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-sm sm:text-base text-arcade-yellow">
                  PAPAN PERINGKAT LENGKAP &amp; RIWAYAT SOLVE
                </h2>
                <p className="font-body text-xs text-[#D4D4D8] mt-0.5">
                  {leaderboard.length} peserta • {solves.length} total solve • update otomatis tiap 2 detik
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLeaderboardModalOpen(false)}
                className="arcade-btn-3d bg-arcade-red text-white px-3 py-1.5 font-label text-xs cursor-pointer shrink-0"
              >
                X
              </button>
            </header>

            <div className="p-6 overflow-y-auto flex flex-col gap-6">
              <div>
                <h3 className="font-title text-sm font-extrabold mb-3">
                  Klasemen Detektif
                </h3>
                {leaderboard.length === 0 ? (
                  <p className="font-body text-sm text-[#71717A]">
                    Belum ada peserta yang menyelesaikan kasus.
                  </p>
                ) : (
                  <div className="overflow-x-auto border-2 border-[#18181B] rounded-xl bg-white">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b-2 border-[#18181B] bg-[#FAF7F0] font-label text-[9px] text-[#52525B]">
                          <th className="py-2.5 px-3">RANK</th>
                          <th className="py-2.5 px-3">DETEKTIF</th>
                          <th className="py-2.5 px-3">SOLVE</th>
                          <th className="py-2.5 px-3">KASUS TERPECAHKAN</th>
                          <th className="py-2.5 px-3">FB</th>
                          <th className="py-2.5 px-3">WAKTU</th>
                          <th className="py-2.5 px-3 text-right">POIN</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leaderboard.map((row) => {
                          const av = AVATARS.find((a) => a.name === row.avatarName) ?? AVATARS[3];
                          const playerSolves = solves.filter(
                            (s) => s.playerName.trim().toUpperCase() === row.playerName.trim().toUpperCase()
                          );
                          return (
                            <tr
                              key={row.playerName}
                              className={[
                                "border-b border-[#E4E4E7] font-body text-sm",
                                row.rank === 1 ? "bg-[#FFFBEB]" : "",
                              ].join(" ")}
                            >
                              <td className="py-2.5 px-3 font-label text-[10px]">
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
                              <td className="py-2.5 px-3">
                                <div className="flex items-center gap-2">
                                  <svg
                                    className="w-7 h-7 shrink-0 border border-[#18181B] rounded bg-white"
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    aria-hidden="true"
                                  >
                                    {av.svg}
                                  </svg>
                                  <div>
                                    <div className="font-title font-extrabold">{row.playerName}</div>
                                    <div className="text-[11px] text-[#71717A]">{row.avatarName}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 font-mono font-bold">
                                {row.totalSolved} / {casesList.length}
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="flex flex-wrap gap-1">
                                  {playerSolves.map((s) => (
                                    <span
                                      key={`${row.playerName}-m-${s.caseId}`}
                                      title={`Waktu: ${s.waktu} (+${s.points} pts)`}
                                      className={[
                                        "font-label text-[8px] px-1.5 py-0.5 rounded border border-[#18181B]",
                                        s.isFirstBlood
                                          ? "bg-arcade-red text-white"
                                          : "bg-victory-mint text-[#18181B]",
                                      ].join(" ")}
                                    >
                                      K{String(s.caseId).padStart(2, "0")}
                                      {s.isFirstBlood ? "★" : ""}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 font-mono font-bold text-arcade-red">
                                {row.firstBloods > 0 ? `★ ${row.firstBloods}` : "-"}
                              </td>
                              <td className="py-2.5 px-3 font-mono font-bold text-[#059669]">
                                {row.totalWaktu}
                              </td>
                              <td className="py-2.5 px-3 text-right font-headline text-sm">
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

              <div>
                <h3 className="font-title text-sm font-extrabold mb-3">
                  Riwayat Solve Terbaru ({solves.length})
                </h3>
                {solves.length === 0 ? (
                  <p className="font-body text-sm text-[#71717A]">Belum ada riwayat solve.</p>
                ) : (
                  <div className="overflow-x-auto border-2 border-[#18181B] rounded-xl bg-white max-h-64 overflow-y-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b-2 border-[#18181B] bg-[#FAF7F0] font-label text-[9px] text-[#52525B]">
                          <th className="py-2 px-3">DETEKTIF</th>
                          <th className="py-2 px-3">KASUS</th>
                          <th className="py-2 px-3">STATUS</th>
                          <th className="py-2 px-3">WAKTU</th>
                          <th className="py-2 px-3 text-right">POIN</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...solves].reverse().map((s, idx) => {
                          const cObj = casesList.find((c) => c.id === s.caseId);
                          return (
                            <tr key={`${s.playerName}-${s.caseId}-${idx}`} className="border-b border-[#E4E4E7] font-body text-xs">
                              <td className="py-2 px-3 font-title font-extrabold">{s.playerName}</td>
                              <td className="py-2 px-3">
                                <span className="font-mono font-bold">
                                  {cObj ? `${cObj.stage} • ${cObj.judul}` : `Kasus #${s.caseId}`}
                                </span>
                              </td>
                              <td className="py-2 px-3">
                                {s.isFirstBlood ? (
                                  <span className="font-label text-[8px] bg-arcade-red text-white px-2 py-0.5 rounded border border-[#18181B]">
                                    FIRST BLOOD
                                  </span>
                                ) : (
                                  <span className="font-label text-[8px] bg-victory-mint text-[#18181B] px-2 py-0.5 rounded border border-[#18181B]">
                                    SOLVED
                                  </span>
                                )}
                              </td>
                              <td className="py-2 px-3 font-mono font-bold text-[#059669]">{s.waktu}</td>
                              <td className="py-2 px-3 text-right font-mono font-bold">+{s.points}</td>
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
        </div>
      )}
    </div>
  );
}
