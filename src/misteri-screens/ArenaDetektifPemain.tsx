import { useEffect, useRef, useState } from "react";
import { AVATARS, loadSavedPlayer, savePlayer } from "./avatars";
import {
  getMuted,
  playClick,
  playEnvelope,
  playNotice,
  playSolve,
  playTalkBlip,
  playWrong,
  setMuted,
  unlockAudio,
} from "@/lib/audio";

interface CaseItem {
  id: number;
  stage: string;
  kategori: string;
  stars: string;
  headerBg: string;
  headerText: string;
  accentBg: string;
  judul: string;
  cerita: string;
  briefingPiksel: string[];
  fileBukti: string;
  isiAmplop: string;
  downloadUrl?: string;
  openUrl?: string;
  previewImageUrl?: string;
  clue?: string;
  jawabanBenar: string;
}

const CASES: CaseItem[] = [
  {
    id: 1,
    stage: "KASUS 01",
    kategori: "OSINT FOTO",
    stars: "★★☆",
    headerBg: "bg-[#059669]",
    headerText: "text-white",
    accentBg: "bg-[#D1FAE5]",
    judul: "Jejak Sang Buronan",
    cerita:
      "Pelaku mengunggah satu foto jalanan sebelum menghilang. Amati petunjuk di dalam gambar dan selidiki berkas fotonya lebih dalam. Format flag: CTF{namajalan_koderahasia} (nama jalan 1 kata huruf kecil).",
    briefingPiksel: [
      "\"Perhatian, Detektif! Buronan yang kita incar sempat mengunggah satu foto jalanan sebelum menghilang tanpa jejak.\"",
      "\"Coba perhatikan baik baik setiap sudut di dalam foto itu. Jalanan kota selalu meninggalkan jejak bagi mata yang jeli.\"",
      "\"Dan ingat satu hal: sebuah foto tidak cuma bisa dilihat sebagai foto. Kadang ada rahasia yang bersembunyi di balik wujudnya. Gabungkan temuanmu menjadi CTF{namajalan_koderahasia}!\""
    ],
    fileBukti: "jejak_buronan.jpg",
    downloadUrl: "/bukti/jejak-buronan.jpg",
    previewImageUrl: "/bukti/jejak-buronan.jpg",
    isiAmplop:
      "Barang Bukti: jejak_buronan.jpg (2.5 MB)\n\nCatatan Laboratorium:\n\"Sebuah foto tidak cuma bisa dilihat sebagai foto.\"\nPeriksa kembali informasi yang menempel pada berkasnya, atau lihat isinya dengan cara yang tidak biasa.\n\nFormat Flag: CTF{namajalan_koderahasia} (nama jalan 1 kata huruf kecil)",
    clue: "PETUNJUK INSPEKTUR: Papan nama dan kendaraan di jalanan bisa membawamu ke peta kota. Lalu ingat, foto bukan cuma sekadar gambar yang dipandang mata.",
    jawabanBenar: "CTF{braga_jam_1603}",
  },
  {
    id: 2,
    stage: "KASUS 02",
    kategori: "ANALISIS LOG",
    stars: "★☆☆",
    headerBg: "bg-[#7C3AED]",
    headerText: "text-white",
    accentBg: "bg-[#EDE9FE]",
    judul: "Alibi di Tengah Malam",
    cerita:
      "Ruang arsip lantai 3 dibobol dini hari. Empat karyawan memberikan alibi masing masing, namun catatan pintu dan jaringan menyimpan fakta yang berbeda. Format flag: CTF{namapelaku_jamakses}.",
    briefingPiksel: [
      "\"Selamat datang di kasus kedua, Detektif. Semalam ruang arsip rahasia kita dibobol tepat tengah malam.\"",
      "\"Ada empat karyawan yang sudah dimintai keterangan. Semuanya mengaku punya alibi yang rapi.\"",
      "\"Tapi mesin tidak pernah berbohong. Unduh catatan log keamanan di dalam amplop bukti, cocokkan waktunya, dan temukan siapa yang berdusta!\""
    ],
    fileBukti: "log_keamanan.txt",
    downloadUrl: "/bukti/log_keamanan.txt",
    openUrl: "/bukti/log_keamanan.txt",
    isiAmplop:
      "Barang Bukti: log_keamanan.txt\n\nCatatan Penyidik:\nBandingkan pengakuan keempat karyawan dengan jejak kartu akses pintu dan log jaringan pada malam kejadian.\n\nFormat Flag: CTF{namapelaku_jamakses}",
    clue: "PETUNJUK INSPEKTUR: Jangan hanya percaya pada kartu pintu. Perangkat yang terhubung ke jaringan sering kali membocorkan siapa yang sebenarnya masih berada di gedung.",
    jawabanBenar: "CTF{dito_0215}",
  },
  {
    id: 3,
    stage: "KASUS 03",
    kategori: "JEJAK WEB",
    stars: "★★★",
    headerBg: "bg-[#0284C7]",
    headerText: "text-white",
    accentBg: "bg-[#E0F2FE]",
    judul: "Halaman yang Disembunyikan",
    cerita:
      "Sebuah portal internal organisasi tiba tiba menampilkan pesan error seolah kosong. Selidiki halaman tersebut karena pengembangnya dikenal ceroboh. Format flag: CTF{...}.",
    briefingPiksel: [
      "\"Kasus ketiga ini datang dari dunia maya, Detektif. Kita menemukan halaman portal internal milik sindikat.\"",
      "\"Sekilas halaman itu terlihat tertutup dan hanya menampilkan pesan perbaikan. Tapi instingku berkata lain.\"",
      "\"Buka halaman buktinya di browser. Ingat, apa yang tampil di layar belum tentu seluruh isi halaman!\""
    ],
    fileBukti: "portal_rahasia.html",
    downloadUrl: "/bukti/portal_rahasia.html",
    openUrl: "/bukti/portal_rahasia.html",
    isiAmplop:
      "Barang Bukti: portal_rahasia.html\n\nCatatan Laboratorium:\nHalaman web selalu memiliki struktur di balik tampilannya. Periksa bagian yang tidak ikut digambar di layar browser.\n\nFormat Flag: CTF{...}",
    clue: "PETUNJUK INSPEKTUR: Terkadang apa yang tampil di layar browser bukanlah seluruh isi halaman. Coba intip di balik tirainya.",
    jawabanBenar: "CTF{kode_web_404}",
  },
];

function CrownIcon({ active }: { active: boolean }) {
  if (!active) {
    return (
      <svg className="w-4 h-4 shrink-0 opacity-45" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2" y="6" width="12" height="6" fill="#71717A" />
        <rect x="7" y="3" width="2" height="3" fill="#71717A" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1" y="5" width="2" height="7" fill="#FACC15" />
      <rect x="7" y="3" width="2" height="9" fill="#FACC15" />
      <rect x="13" y="5" width="2" height="7" fill="#FACC15" />
      <rect x="3" y="8" width="10" height="4" fill="#FACC15" />
      <rect x="1" y="12" width="14" height="2" fill="#18181B" />
      <rect x="7" y="9" width="2" height="2" fill="#EF4444" />
    </svg>
  );
}

/* Layar Utama: JEJAK DETEKTIF — Pilihan Kasus (Full-Width) */
export function ArenaDetektifPemain() {
  const [namaPemain, setNamaPemain] = useState("Detektif_Dina");
  const [avatarName, setAvatarName] = useState("Detektif Rambut Ungu");

  // State sesi & pemenang dari server (/api/arena-state)
  const [activeSession, setActiveSession] = useState<0 | 1 | 2 | 3>(0);
  const [winners, setWinners] = useState<Record<number, { name: string; waktu: string }>>({});
  const prevSessionRef = useRef<number | null>(null);

  // Modal investigasi kasus yang sedang dibuka
  const [activeCaseId, setActiveCaseId] = useState<number | null>(null);
  const [storyStep, setStoryStep] = useState(0);
  const [storyDone, setStoryDone] = useState(false);
  const [typedChars, setTypedChars] = useState(0);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [amplopTerbuka, setAmplopTerbuka] = useState(false);
  const [kodeInput, setKodeInput] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Modal ganti profil detektif
  const [gantiOpen, setGantiOpen] = useState(false);
  const [draftNama, setDraftNama] = useState("");
  const [draftAvatar, setDraftAvatar] = useState(AVATARS[3].name);
  const [soundMuted, setSoundMuted] = useState(false);

  useEffect(() => {
    setSoundMuted(getMuted());
    const saved = loadSavedPlayer();
    if (saved) {
      setNamaPemain(saved.name);
      setAvatarName(saved.avatarName);
      setDraftAvatar(saved.avatarName);
    }

    let cancelled = false;
    async function syncState() {
      try {
        const res = await fetch("/api/arena-state", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          activeSession?: 0 | 1 | 2 | 3;
          winners?: Record<number, { name: string; waktu: string }>;
        };
        const nextSession = data.activeSession ?? 0;
        if (prevSessionRef.current !== null && prevSessionRef.current !== nextSession) {
          setActiveCaseId(null);
          if (nextSession > 0) playNotice();
        }
        prevSessionRef.current = nextSession;
        setActiveSession(nextSession);
        setWinners(data.winners ?? {});
      } catch {
        /* abaikan error polling sementara */
      }
    }

    void syncState();
    const timer = window.setInterval(() => void syncState(), 1500);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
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
    void unlockAudio();
    playTalkBlip();
    setActiveCaseId(c.id);
    setStoryStep(0);
    setStoryDone(false);
    setAmplopTerbuka(false);
    setKodeInput("");
    setFeedback(null);
  }

  async function kirimKode(c: CaseItem) {
    void unlockAudio();
    if (kodeInput.trim().toLowerCase() === c.jawabanBenar.toLowerCase()) {
      playSolve(true);
      try {
        const res = await fetch("/api/arena-state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "solve",
            caseId: c.id,
            playerName: namaPemain,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            firstBlood?: boolean;
            state?: { winners?: Record<number, { name: string; waktu: string }> };
          };
          const serverWinners = data.state?.winners ?? {};
          setWinners(serverWinners);
          const w = serverWinners[c.id];
          setFeedback({
            ok: true,
            text: data.firstBlood
              ? `JUARA PERTAMA: ${w?.name ?? namaPemain.toUpperCase()}! Menunggu Admin memulai sesi berikutnya.`
              : `BENAR! Kasus ini sudah lebih dulu dipecahkan oleh ${w?.name ?? "detektif lain"}. Menunggu Admin ganti sesi.`,
          });
          return;
        }
      } catch {
        /* fallback lokal jika offline */
      }
      setWinners((prev) => ({
        ...prev,
        [c.id]: { name: namaPemain.toUpperCase(), waktu: "01m 28d" },
      }));
      setFeedback({
        ok: true,
        text: `JUARA PERTAMA: ${namaPemain.toUpperCase()}! Menunggu Admin memulai sesi berikutnya.`,
      });
    } else {
      playWrong();
      setFeedback({
        ok: false,
        text: "Kode belum tepat! Coba buka dan periksa amplop bukti lagi.",
      });
    }
  }

  function bukaModalGanti() {
    void unlockAudio();
    playClick();
    setDraftNama(namaPemain);
    setDraftAvatar(avatarName);
    setGantiOpen(true);
  }

  function simpanProfil() {
    const nextName = draftNama.trim() || "Detektif_Dina";
    setNamaPemain(nextName);
    setAvatarName(draftAvatar);
    savePlayer({ name: nextName, avatarName: draftAvatar });
    setGantiOpen(false);
  }

  const activeAvatar = AVATARS.find((a) => a.name === avatarName) ?? AVATARS[3];
  const activeCase = CASES.find((c) => c.id === activeCaseId) ?? null;
  const activeCaseWinner = activeCase ? winners[activeCase.id] : undefined;
  const currentStoryLine = activeCase ? activeCase.briefingPiksel[storyStep] ?? "" : "";
  const isTalking = Boolean(activeCase && !storyDone && typedChars < currentStoryLine.length);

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
        {/* 1. TOP NAVIGATION BAR */}
        <header className="arcade-box bg-white px-5 py-4 flex flex-col xl:flex-row items-center justify-between gap-4">
          {/* Kiri: Identitas Biro Detektif */}
          <div className="flex items-center gap-3.5 flex-wrap justify-center xl:justify-start">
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
              <div className="flex items-center gap-2.5">
                <h1 className="font-headline text-sm sm:text-base text-[#18181B] tracking-wide">
                  JEJAK DETEKTIF
                </h1>
                <span className="live-badge-blink font-label text-[9px] px-2.5 py-0.5 border-2 border-[#18181B] rounded-full">
                  LIVE
                </span>
              </div>
              <p className="font-body text-xs font-semibold text-[#52525B] mt-0.5">
                Biro Investigasi &amp; Teka-Teki Kasus
              </p>
            </div>
          </div>

          {/* Tengah: Papan Mahkota Juara */}
          <div className="grid grid-cols-3 gap-2.5 w-full xl:w-auto" aria-label="Papan Mahkota Juara">
            {CASES.map((c) => {
              const win = winners[c.id];
              const solved = Boolean(win);
              return (
                <div
                  key={c.id}
                  id={`hud-kasus-${c.id}`}
                  className={[
                    "border-2 border-[#18181B] rounded-xl px-3 py-2 flex items-center gap-2 transition-colors",
                    solved ? "bg-victory-mint text-[#18181B]" : "bg-[#FAF7F0] text-[#52525B]",
                  ].join(" ")}
                >
                  <CrownIcon active={solved} />
                  <div className="min-w-0">
                    <div className="font-label text-[8px] text-[#18181B]">KASUS 0{c.id}</div>
                    <div
                      id={`hud-kasus-${c.id}-winner`}
                      className={[
                        "text-xs truncate mt-0.5",
                        solved ? "font-title font-extrabold text-[#18181B]" : "font-body font-semibold text-[#71717A]",
                      ].join(" ")}
                    >
                      {win ? win.name : "Belum Ada Juara"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Kanan: Kontrol Suara + Profil Detektif 1UP */}
          <div className="flex items-center gap-2.5 flex-wrap justify-center shrink-0">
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
              <rect x="10" y="18" width="12" height="2" fill="#374151" />
              <rect x="9" y="19" width="3" height="1" fill="#374151" />
              <rect x="20" y="19" width="3" height="1" fill="#374151" />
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
              {activeSession === 0
                ? "\"Selamat datang, Detektif! Saat ini kita sedang bersiap. Tunggu aba aba dari Admin untuk membuka berkas Kasus 01!\""
                : `"Sesi ${activeSession} sudah dimulai, Detektif! Fokus pecahkan berkas Kasus 0${activeSession} di bawah ini, dengarkan briefingku, dan jadilah juara pertama!"`}
            </p>
          </div>
        </section>

        {/* 3. PILIHAN BERKAS KASUS (PER SESI) */}
        <section aria-label="Pilihan Berkas Kasus">
          <div className="flex items-end justify-between mb-5 flex-wrap gap-3">
            <div>
              <p className="font-label text-[10px] text-[#EA580C] mb-1.5">MEJA INVESTIGASI</p>
              <div className="flex items-center gap-3">
                <h2 className="font-headline text-lg sm:text-xl text-[#18181B]">
                  {activeSession === 0 ? "MENUNGGU SESI DIMULAI" : `SESI ${activeSession} AKTIF`}
                </h2>
                <span className="font-label text-[10px] bg-arcade-yellow text-[#18181B] border-2 border-[#18181B] px-3 py-1 rounded-full">
                  {activeSession === 0 ? "STANDBY" : `KASUS 0${activeSession}`}
                </span>
              </div>
            </div>
            <span className="font-body text-xs sm:text-sm font-bold bg-white px-4 py-2 border-2 border-[#18181B] rounded-full shadow-[2px_2px_0px_#18181B]">
              Aturan: 1 Juara Pertama Tercepat per Sesi
            </span>
          </div>

          {activeSession === 0 ? (
            <div className="arcade-box bg-white p-8 sm:p-10 text-center flex flex-col items-center gap-4">
              <span className="font-label text-[10px] bg-clue-butter text-[#18181B] border-2 border-[#18181B] px-4 py-1.5 rounded-full animate-pulse">
                MENUNGGU ADMIN MEMULAI SESI 1...
              </span>
              <h3 className="font-title text-2xl font-extrabold text-[#18181B]">
                Meja Investigasi Masih Terkunci
              </h3>
              <p className="font-body text-sm sm:text-base text-[#52525B] max-w-xl leading-relaxed">
                Pastikan nama panggilan dan avatarmu sudah siap di pojok kanan atas. Begitu Admin memulai Sesi 1, berkas Kasus 01 akan langsung muncul di layar ini secara otomatis!
              </p>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto">
              {CASES.filter((c) => c.id === activeSession).map((c) => {
              const win = winners[c.id];
              const isSolved = Boolean(win);

              return (
                <article
                  key={c.id}
                  id={`card-stage-${c.id}`}
                  className={[
                    "arcade-box flex flex-col justify-between",
                    isSolved
                      ? "bg-victory-mint text-[#18181B]"
                      : "bg-white text-[#18181B] arcade-card-interactive",
                  ].join(" ")}
                >
                  {/* Header Dossier Berwarna */}
                  <header className={[c.headerBg, c.headerText, "px-5 py-3.5 border-b-2 border-[#18181B] flex items-center justify-between gap-2"].join(" ")}>
                    <span className="font-label text-[10px] tracking-wide">
                      {c.stage} • {c.kategori}
                    </span>
                    <span className="font-label text-[11px]">{c.stars}</span>
                  </header>

                  {/* Isi Kartu Dossier */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col gap-4">
                    {/* Baris Status + File */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={[
                          "font-label text-[9px] px-2.5 py-1 border-2 border-[#18181B] rounded-full",
                          isSolved ? "bg-[#18181B] text-arcade-yellow" : "bg-arcade-emerald text-[#18181B]",
                        ].join(" ")}
                      >
                        {isSolved ? "KASUS SELESAI" : "TERBUKA"}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#27272A] bg-[#FAF7F0] px-2.5 py-1 border-2 border-[#18181B] rounded-lg flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <rect x="1" y="3" width="14" height="10" fill="#FACC15" stroke="#18181B" strokeWidth="1.5" />
                          <path d="M2 4L8 9L14 4" stroke="#18181B" strokeWidth="1.5" />
                        </svg>
                        {c.fileBukti}
                      </span>
                    </div>

                    {/* Judul & Cerita */}
                    <div className="flex flex-col gap-2">
                      <h3 className="font-title text-xl font-extrabold text-[#18181B] leading-snug">
                        {c.judul}
                      </h3>
                      <p className="font-body text-sm sm:text-[15px] text-[#3F3F46] leading-relaxed">
                        {c.cerita}
                      </p>
                    </div>

                    {/* Info Petunjuk / Juara */}
                    {isSolved && win ? (
                      <div className="mt-auto bg-arcade-yellow text-[#18181B] border-2 border-[#18181B] rounded-xl px-4 py-3 text-center shadow-[3px_3px_0px_#18181B]">
                        <div className="font-label text-[10px]">JUARA PERTAMA: {win.name}</div>
                        <div className="font-mono text-xs font-bold mt-1">Waktu: {win.waktu}</div>
                      </div>
                    ) : (
                      <div className="mt-auto pt-2 border-t-2 border-dashed border-[#E4E4E7] flex items-center justify-between gap-2">
                        {c.clue ? (
                          <span className="font-body text-xs font-bold bg-clue-butter text-[#18181B] border-2 border-dashed border-[#18181B] px-3 py-1 rounded-lg">
                            Petunjuk Tersedia
                          </span>
                        ) : (
                          <span className="font-body text-xs font-semibold bg-[#F4F4F5] text-[#52525B] border-2 border-[#D4D4D8] px-3 py-1 rounded-lg">
                            Tanpa Petunjuk
                          </span>
                        )}
                        <span className="font-mono text-[11px] font-bold text-[#71717A]">
                          KODE: CTF&#123;...&#125;
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Tombol Aksi */}
                  <footer className="p-5 sm:p-6 pt-0">
                    {isSolved ? (
                      <button
                        type="button"
                        disabled
                        className="arcade-btn-3d w-full bg-surface-muted text-on-surface-muted py-3 font-label text-xs cursor-not-allowed"
                      >
                        KASUS SELESAI • MENUNGGU ADMIN GANTI SESI
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => bukaKasus(c)}
                        className="arcade-btn-3d w-full bg-[#18181B] text-arcade-yellow py-3.5 font-label text-[11px] cursor-pointer hover:bg-[#27272A]"
                      >
                        BUKA BERKAS KASUS →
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
      {activeCase && (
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
                  {activeCase.stage} • {activeCase.kategori} • {activeCase.stars}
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
                      {amplopTerbuka ? "TUTUP AMPLOP BUKTI" : `BUKA AMPLOP BUKTI (${activeCase.fileBukti})`}
                    </span>
                  </button>

                  {amplopTerbuka && (
                    <div className="bg-clue-butter text-[#18181B] border-2 border-[#18181B] rounded-xl p-4 flex flex-col gap-3">
                      {activeCase.previewImageUrl && (
                        <img
                          src={activeCase.previewImageUrl}
                          alt={`Barang bukti ${activeCase.fileBukti}`}
                          className="w-full max-h-60 object-cover border-2 border-[#18181B] rounded-lg bg-white"
                        />
                      )}
                      <pre className="font-mono text-xs sm:text-sm whitespace-pre-wrap">
                        {activeCase.isiAmplop}
                      </pre>
                      {(activeCase.openUrl || activeCase.downloadUrl) && (
                        <div className="flex flex-wrap gap-2">
                          {activeCase.openUrl && (
                            <a
                              href={activeCase.openUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="arcade-btn-3d flex-1 bg-arcade-emerald text-[#18181B] px-4 py-2.5 font-label text-[10px] text-center cursor-pointer hover:bg-victory-mint"
                            >
                              ↗ BUKA DI TAB BARU ({activeCase.fileBukti})
                            </a>
                          )}
                          {activeCase.downloadUrl && (
                            <a
                              href={activeCase.downloadUrl}
                              download={activeCase.fileBukti}
                              className="arcade-btn-3d flex-1 bg-white text-[#18181B] px-4 py-2.5 font-label text-[10px] text-center cursor-pointer hover:bg-[#FAF7F0]"
                            >
                              ↓ DOWNLOAD ({activeCase.fileBukti})
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {activeCase.clue && (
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
                    if (e.key === "Enter" && !activeCaseWinner) kirimKode(activeCase);
                  }}
                  disabled={Boolean(activeCaseWinner)}
                  placeholder="Ketik kode rahasia, misal: CTF{...}"
                  className="w-full font-mono text-sm bg-white text-[#18181B] border-2 border-[#18181B] px-4 py-3 focus:outline-none focus:border-stage-purple disabled:bg-surface-muted"
                />
                <button
                  type="button"
                  disabled={Boolean(activeCaseWinner)}
                  onClick={() => kirimKode(activeCase)}
                  className="arcade-btn-3d w-full bg-stage-purple text-white py-3.5 font-label text-xs cursor-pointer hover:bg-arcade-violet disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {activeCaseWinner ? "KASUS SELESAI" : "KIRIM KODE RAHASIA"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL GANTI PROFIL DETEKTIF */}
      {gantiOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGantiOpen(false);
          }}
        >
          <div className="arcade-modal bg-[#FFFDF7] text-[#18181B] max-w-xl w-full flex flex-col">
            <header className="bg-[#18181B] text-white border-b-3 border-[#18181B] px-6 py-4 flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-arcade-yellow">PILIH DETEKTIFMU</h2>
              <button
                type="button"
                onClick={() => setGantiOpen(false)}
                className="arcade-btn-3d bg-arcade-red text-white px-3 py-1 font-label text-xs cursor-pointer"
              >
                X
              </button>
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

              <button
                type="button"
                onClick={simpanProfil}
                className="arcade-btn-3d w-full bg-arcade-emerald text-[#18181B] py-3.5 font-label text-xs cursor-pointer hover:bg-victory-mint"
              >
                SIMPAN &amp; LANJUT INVESTIGASI!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
