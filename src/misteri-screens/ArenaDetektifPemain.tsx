import { useEffect, useState } from "react";
import { AVATARS, loadSavedPlayer, savePlayer } from "./avatars";

interface CaseItem {
  id: 1 | 2 | 3;
  stage: string;
  kategori: string;
  stars: string;
  headerBg: string;
  headerText: string;
  judul: string;
  cerita: string;
  fileBukti: string;
  isiAmplop: string;
  clue?: string;
  jawabanBenar: string;
  defaultWinner?: string;
  defaultWaktu?: string;
}

const CASES: CaseItem[] = [
  {
    id: 1,
    stage: "STAGE 01",
    kategori: "SANDI KUNO",
    stars: "★☆☆",
    headerBg: "bg-stage-purple",
    headerText: "text-on-stage-purple",
    judul: "Misteri Brankas Toko Roti",
    cerita:
      "Pemilik toko lupa kombinasi brankas resep rahasianya dan hanya meninggalkan secarik kertas catatan aneh di meja kasir.",
    fileBukti: "catatan_roti.txt",
    isiAmplop:
      "Isi Amplop catatan_roti.txt:\n\nResep rahasia tersimpan di balik sandi sederhana.\nKODE RAHASIA = CTF{ROTI_MANIS_01}",
    jawabanBenar: "CTF{ROTI_MANIS_01}",
    defaultWinner: "RAKA",
    defaultWaktu: "02m 14d",
  },
  {
    id: 2,
    stage: "STAGE 02",
    kategori: "JEJAK PESAN",
    stars: "★★☆",
    headerBg: "bg-stage-blue",
    headerText: "text-white",
    judul: "Pesan Rahasia di Kafe",
    cerita:
      "Seseorang meninggalkan catatan rahasia sebelum pergi terburu-buru. Periksa isi catatan tersebut untuk menemukan kode kuncinya!",
    fileBukti: "catatan_kafe.zip",
    isiAmplop:
      "Isi Amplop catatan_kafe.zip:\n\nPesanan meja 4: 2x Kopi Susu Gula Aren.\nCatatan tersembunyi di baris bawah:\nKODE RAHASIA = CTF{KOPI_SUSU_77}",
    clue: "PETUNJUK INSPEKTUR: Coba buka file tersembunyi atau baca baris paling bawah!",
    jawabanBenar: "CTF{KOPI_SUSU_77}",
  },
  {
    id: 3,
    stage: "STAGE 03",
    kategori: "FOTO MISTERIUS",
    stars: "★★★",
    headerBg: "bg-stage-orange",
    headerText: "text-white",
    judul: "Petunjuk di Balik Foto Dermaga",
    cerita:
      "Sebuah foto dikirim secara anonim ke kantor polisi. Konon lokasi rahasia tersembunyi di dalam informasi detail file foto ini.",
    fileBukti: "foto_dermaga.jpg",
    isiAmplop:
      "Informasi Detail Foto (foto_dermaga.jpg):\n\nLokasi: Dermaga Utara No. 8\nKamera: PixelCam 16\nCatatan Pemilik: CTF{DERMAGA_SENJA_08}",
    jawabanBenar: "CTF{DERMAGA_SENJA_08}",
  },
];

function CrownIcon({ active }: { active: boolean }) {
  if (!active) {
    return (
      <svg className="w-5 h-5 shrink-0 opacity-50" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2" y="6" width="12" height="6" fill="#94A3B8" />
        <rect x="7" y="3" width="2" height="3" fill="#94A3B8" />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1" y="5" width="2" height="7" fill="#FACC15" />
      <rect x="7" y="3" width="2" height="9" fill="#FACC15" />
      <rect x="13" y="5" width="2" height="7" fill="#FACC15" />
      <rect x="3" y="8" width="10" height="4" fill="#FACC15" />
      <rect x="1" y="12" width="14" height="2" fill="#090D16" />
      <rect x="7" y="9" width="2" height="2" fill="#EF4444" />
    </svg>
  );
}

/* Layar Utama: MISTERI ARCADE — Pilihan Kasus (Full-Width) */
export function ArenaDetektifPemain() {
  const [namaPemain, setNamaPemain] = useState("Detektif_Dina");
  const [avatarName, setAvatarName] = useState("Detektif Rambut Ungu");

  const [winners, setWinners] = useState<Record<number, { name: string; waktu: string }>>({
    1: { name: "RAKA", waktu: "02m 14d" },
  });

  // Modal investigasi kasus yang sedang dibuka
  const [activeCaseId, setActiveCaseId] = useState<1 | 2 | 3 | null>(null);
  const [amplopTerbuka, setAmplopTerbuka] = useState(false);
  const [kodeInput, setKodeInput] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Modal ganti profil detektif
  const [gantiOpen, setGantiOpen] = useState(false);
  const [draftNama, setDraftNama] = useState("");
  const [draftAvatar, setDraftAvatar] = useState(AVATARS[3].name);

  useEffect(() => {
    const saved = loadSavedPlayer();
    if (saved) {
      setNamaPemain(saved.name);
      setAvatarName(saved.avatarName);
      setDraftAvatar(saved.avatarName);
    }
  }, []);

  function bukaKasus(c: CaseItem) {
    setActiveCaseId(c.id);
    setAmplopTerbuka(false);
    setKodeInput("");
    setFeedback(null);
  }

  function kirimKode(c: CaseItem) {
    if (kodeInput.trim() === c.jawabanBenar) {
      setWinners((prev) => ({
        ...prev,
        [c.id]: { name: namaPemain.toUpperCase(), waktu: "01m 28d" },
      }));
      setFeedback({
        ok: true,
        text: `JUARA PERTAMA: ${namaPemain.toUpperCase()}! Kasus berhasil dipecahkan.`,
      });
    } else {
      setFeedback({
        ok: false,
        text: "Kode belum tepat! Coba buka dan periksa amplop bukti lagi.",
      });
    }
  }

  function bukaModalGanti() {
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

  return (
    <div className="min-h-screen w-full bg-[#F4EFE6] text-[#18181B] font-body">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-6 sm:gap-8">
        {/* 1. TOP NAVIGATION / ARCADE HUD BAR */}
        <header className="arcade-box bg-white px-5 py-4 flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Kiri: Logo + LIVE GAME */}
          <div className="flex items-center gap-3 flex-wrap justify-center lg:justify-start">
            <div className="flex items-center gap-2.5">
              <svg className="w-8 h-8 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="3" y="2" width="6" height="2" fill="#FACC15" />
                <rect x="2" y="4" width="2" height="4" fill="#FACC15" />
                <rect x="8" y="4" width="2" height="4" fill="#FACC15" />
                <rect x="3" y="8" width="6" height="2" fill="#FACC15" />
                <rect x="4" y="4" width="4" height="4" fill="#A7F3D0" />
                <rect x="9" y="9" width="2" height="2" fill="#18181B" />
                <rect x="11" y="11" width="3" height="3" fill="#EA580C" />
              </svg>
              <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-[#18181B] tracking-wide">
                MISTERI ARCADE
              </h1>
            </div>
            <span data-design-text-token="label-sm" className="live-badge-blink font-label text-label-sm px-2.5 py-1 border-2 border-[#18181B] rounded-full">
              LIVE GAME
            </span>
          </div>

          {/* Tengah: Papan Mahkota Juara */}
          <div className="grid grid-cols-3 gap-2.5 w-full lg:w-auto" aria-label="Papan Mahkota Juara">
            {CASES.map((c) => {
              const win = winners[c.id];
              const solved = Boolean(win);
              return (
                <div
                  key={c.id}
                  id={`hud-kasus-${c.id}`}
                  className={[
                    "border-2 border-[#18181B] rounded-lg px-3 py-1.5 flex items-center gap-2 transition-colors",
                    solved ? "bg-victory-mint text-[#18181B]" : "bg-[#F4EFE6] text-[#52525B]",
                  ].join(" ")}
                >
                  <CrownIcon active={solved} />
                  <div className="min-w-0">
                    <div className="font-label text-[9px] text-[#18181B]">KASUS {c.id}</div>
                    <div
                      id={`hud-kasus-${c.id}-winner`}
                      className={[
                        "text-xs truncate",
                        solved ? "font-title font-extrabold text-[#18181B]" : "font-body font-semibold text-[#71717A]",
                      ].join(" ")}
                    >
                      {win ? win.name : "BELUM ADA JUARA"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Kanan: Profil Pemain 1UP */}
          <div className="bg-[#FFFBEB] border-2 border-[#18181B] rounded-xl px-3 py-1.5 flex items-center gap-2.5 shrink-0">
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
              className="arcade-btn-3d bg-arcade-yellow text-[#18181B] px-2.5 py-1 font-label text-[10px] cursor-pointer"
            >
              Ganti
            </button>
          </div>
        </header>

        {/* 2. DIALOG INSPEKTUR PIKSEL */}
        <section aria-label="Dialog Inspektur Piksel" className="arcade-box bg-white p-5 sm:p-6 grid grid-cols-1 md:grid-cols-[112px_1fr] gap-5 items-center">
          <div className="bg-[#1E293B] border-3 border-[#18181B] rounded-xl p-2 flex items-center justify-center w-[112px] h-[112px] mx-auto md:mx-0 shrink-0">
            <svg className="w-24 h-24" viewBox="0 0 32 32" fill="none" aria-label="Potret Inspektur Piksel">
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
              <span className="font-label text-[10px] bg-[#1E293B] text-arcade-yellow px-3 py-1 rounded-full">
                INSPEKTUR PIKSEL
              </span>
              <span className="font-body text-sm text-[#52525B] font-bold">
                Kepala Detektif Arcade
              </span>
            </div>
            <p className="font-body text-base sm:text-lg text-[#18181B] leading-relaxed">
              "Halo Detektif! Pilih salah satu kasus di bawah ini, buka amplop buktinya, temukan kode rahasianya, dan jadilah pemenang pertama!"
            </p>
          </div>
        </section>

        {/* 3. PILIHAN KASUS (CASE SELECTION CARDS) */}
        <section aria-label="Pilihan Kasus Misteri">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <h2 className="font-headline text-headline-lg text-[#18181B]">PILIH KASUS</h2>
              <span className="font-label text-[10px] bg-arcade-yellow text-[#18181B] border-2 border-[#18181B] px-3 py-1 rounded-full">
                3 MISI
              </span>
            </div>
            <span className="font-body text-sm font-bold bg-white px-4 py-1.5 border-2 border-[#18181B] rounded-full">
              Aturan: 1 Juara Pertama Tercepat per Kasus
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {CASES.map((c) => {
              const win = winners[c.id];
              const isSolved = Boolean(win);

              return (
                <article
                  key={c.id}
                  id={`card-stage-${c.id}`}
                  className={[
                    "arcade-box flex flex-col justify-between transition-transform duration-150",
                    isSolved ? "bg-victory-mint text-[#18181B]" : "bg-white text-[#18181B] hover:-translate-y-1",
                  ].join(" ")}
                >
                  {/* Header Strip */}
                  <header className={[c.headerBg, c.headerText, "px-5 py-3.5 border-b-3 border-[#18181B] flex items-center justify-between gap-2"].join(" ")}>
                    <span className="font-label text-[10px]">
                      {c.stage} • {c.kategori}
                    </span>
                    <span className="font-label text-[11px]">{c.stars}</span>
                  </header>

                  {/* Body Card */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={[
                          "font-label text-[9px] px-2.5 py-1 border-2 border-[#18181B] rounded-full",
                          isSolved ? "bg-[#18181B] text-arcade-yellow" : "bg-arcade-emerald text-[#18181B]",
                        ].join(" ")}
                      >
                        {isSolved ? "KASUS SELESAI" : "TERBUKA"}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#52525B] bg-[#F4EFE6] px-2.5 py-1 border-2 border-[#18181B] rounded-md">
                        {c.fileBukti}
                      </span>
                    </div>

                    <h3 className="font-title text-xl font-extrabold text-[#18181B] leading-snug">
                      {c.judul}
                    </h3>

                    <p className="font-body text-sm sm:text-base text-[#3F3F46] leading-relaxed">
                      {c.cerita}
                    </p>

                    {isSolved && win ? (
                      <div className="mt-auto bg-arcade-yellow text-[#18181B] border-3 border-[#18181B] rounded-xl px-4 py-3 text-center shadow-[3px_3px_0px_#18181B]">
                        <div className="font-label text-[10px]">JUARA PERTAMA: {win.name}</div>
                        <div className="font-mono text-xs font-bold mt-1">Waktu: {win.waktu}</div>
                      </div>
                    ) : (
                      <div className="mt-auto flex items-center gap-2 flex-wrap pt-2">
                        {c.clue ? (
                          <span className="font-body text-xs font-bold bg-clue-butter text-[#18181B] border-2 border-dashed border-[#18181B] px-3 py-1 rounded-lg">
                            Petunjuk Tersedia
                          </span>
                        ) : (
                          <span className="font-body text-xs font-semibold bg-[#F4F4F5] text-[#52525B] border-2 border-[#18181B] px-3 py-1 rounded-lg">
                            Tanpa Petunjuk
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Footer Action */}
                  <footer className="p-5 sm:p-6 pt-0">
                    {isSolved ? (
                      <button
                        type="button"
                        disabled
                        className="arcade-btn-3d w-full bg-surface-muted text-on-surface-muted py-3 font-label text-xs cursor-not-allowed"
                      >
                        KASUS TERKUNCI
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => bukaKasus(c)}
                        className="arcade-btn-3d w-full bg-stage-purple text-white py-3.5 font-label text-xs cursor-pointer hover:bg-arcade-violet"
                      >
                        BUKA KASUS &amp; INVESTIGASI →
                      </button>
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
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
              <p className="font-body text-base text-[#27272A] leading-relaxed">
                {activeCase.cerita}
              </p>

              {/* Tombol Buka Amplop Bukti */}
              <button
                type="button"
                onClick={() => setAmplopTerbuka((v) => !v)}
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
                <pre className="font-mono text-xs sm:text-sm bg-clue-butter text-[#18181B] border-3 border-[#18181B] rounded-xl p-4 whitespace-pre-wrap">
                  {activeCase.isiAmplop}
                </pre>
              )}

              {activeCase.clue && (
                <div className="bg-clue-butter text-[#18181B] border-3 border-dashed border-[#18181B] rounded-xl p-4 flex items-start gap-3">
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
                  className="w-full font-mono text-sm bg-white text-[#18181B] border-3 border-[#18181B] px-4 py-3 focus:outline-none focus:border-stage-purple disabled:bg-surface-muted"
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
                  className="w-full font-mono text-sm bg-white border-3 border-[#18181B] px-4 py-3"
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
