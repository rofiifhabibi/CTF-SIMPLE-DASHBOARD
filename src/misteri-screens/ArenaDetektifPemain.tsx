import { useEffect, useState } from "react";
import { AVATARS, loadSavedPlayer, savePlayer } from "./avatars";

/* Layar 1 PERSIS: MISTERI ARCADE — Arena Detektif (pemain) */
const DAFTAR_NAMA = ["Detektif_Dina", "Detektif_Budi", "Detektif_Sari"];

function CrownIcon({ active }: { active: boolean }) {
  if (!active) {
    return (
      <svg className="w-5 h-5 shrink-0 opacity-60" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2" y="6" width="12" height="6" fill="#7471A7" />
        <rect x="7" y="3" width="2" height="3" fill="#7471A7" />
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

export function ArenaDetektifPemain() {
  const [namaPemain, setNamaPemain] = useState("Detektif_Dina");
  const [avatarName, setAvatarName] = useState("Detektif Rambut Ungu");
  const [winner2, setWinner2] = useState<string | null>(null);
  const [winner3, setWinner3] = useState<string | null>(null);
  const [solved2, setSolved2] = useState(false);
  const [solved3, setSolved3] = useState(false);
  const [amplop, setAmplop] = useState<{ judul: string; isi: string } | null>(null);

  const [kode2, setKode2] = useState("");
  const [kode3, setKode3] = useState("");
  const [feedback2, setFeedback2] = useState<{ ok: boolean; text: string } | null>(null);
  const [feedback3, setFeedback3] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const saved = loadSavedPlayer();
    if (saved) {
      setNamaPemain(saved.name);
      setAvatarName(saved.avatarName);
    }
  }, []);

  function bukaAmplop(namaFile: string, isi: string) {
    setAmplop({ judul: namaFile, isi });
  }

  function kirimKode(stage: 2 | 3, jawabanBenar: string) {
    const val = (stage === 2 ? kode2 : kode3).trim();
    if (val === jawabanBenar) {
      const nama = namaPemain;
      if (stage === 2) {
        setSolved2(true);
        setKode2("KASUS SELESAI");
        setWinner2(nama);
        setFeedback2({ ok: true, text: `JUARA PERTAMA: ${nama.toUpperCase()}!` });
      } else {
        setSolved3(true);
        setKode3("KASUS SELESAI");
        setWinner3(nama);
        setFeedback3({ ok: true, text: `JUARA PERTAMA: ${nama.toUpperCase()}!` });
      }
    } else {
      const fb = { ok: false, text: "Kode belum tepat! Coba periksa amplop bukti lagi." };
      if (stage === 2) setFeedback2(fb);
      else setFeedback3(fb);
    }
  }

  function gantiProfil() {
    const idx = (DAFTAR_NAMA.indexOf(namaPemain) + 1) % DAFTAR_NAMA.length;
    const nextName = DAFTAR_NAMA[idx];
    setNamaPemain(nextName);
    savePlayer({ name: nextName, avatarName });
  }

  const activeAvatar = AVATARS.find((a) => a.name === avatarName) ?? AVATARS[3];
  const kasus2On = winner2 != null;
  const kasus3On = winner3 != null;

  return (
    <div className="min-h-[1024px] bg-deep-indigo text-on-warm-cream p-gutter-md font-body md:p-gutter-xl" data-stitch-vh="min-h-[1024px]===min-h-screen">
      {/* Kabinet Arcade Utama */}
      <div className="max-w-[1280px] mx-auto board-grid-bg arcade-box flex flex-col">
        {/* 1. ARCADE TOP HUD BAR */}
        <header className="bg-pixel-ink text-on-pixel-ink border-b-4 border-pixel-ink px-gutter-lg py-gutter-md flex flex-col lg:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md flex-wrap justify-center lg:justify-start">
            <div className="flex items-center gap-gutter-sm">
              <svg className="w-8 h-8 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="3" y="2" width="6" height="2" fill="#FACC15" />
                <rect x="2" y="4" width="2" height="4" fill="#FACC15" />
                <rect x="8" y="4" width="2" height="4" fill="#FACC15" />
                <rect x="3" y="8" width="6" height="2" fill="#FACC15" />
                <rect x="4" y="4" width="4" height="4" fill="#A7F3D0" />
                <rect x="9" y="9" width="2" height="2" fill="#FFFFFF" />
                <rect x="11" y="11" width="3" height="3" fill="#EA580C" />
              </svg>
              <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-arcade-yellow tracking-wide">MISTERI ARCADE</h1>
            </div>
            <span data-design-text-token="label-sm" className="live-badge-blink font-label text-label-sm px-gutter-sm py-gutter-xs border-2 border-surface rounded-full">LIVE GAME</span>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm w-full lg:w-auto" aria-label="Papan Mahkota Juara">
            <div className="bg-victory-mint text-on-victory-mint border-2 border-surface rounded-xl px-gutter-sm py-gutter-xs flex items-center gap-gutter-sm">
              <CrownIcon active={true} />
              <div className="min-w-0">
                <div data-design-text-token="label-sm" className="font-label text-label-sm text-pixel-ink">KASUS 1</div>
                <div data-design-text-token="body-md" className="font-title text-body-md font-extrabold text-pixel-ink leading-tight">RAKA</div>
              </div>
            </div>
            <div id="hud-kasus-2" className={["border-2 rounded-xl px-gutter-sm py-gutter-xs flex items-center gap-gutter-sm transition-colors", kasus2On ? "bg-victory-mint text-on-victory-mint border-surface" : "bg-slate-800/80 text-on-deep-indigo border-arcade-yellow"].join(" ")}>
              <CrownIcon active={kasus2On} />
              <div className="min-w-0">
                <div data-design-text-token="label-sm" className={["font-label text-label-sm", kasus2On ? "text-pixel-ink" : "text-arcade-yellow"].join(" ")}>KASUS 2</div>
                <div id="hud-kasus-2-winner" data-design-text-token="body-md" className={["font-body text-body-md leading-tight", kasus2On ? "font-title font-extrabold text-pixel-ink" : "text-on-deep-indigo"].join(" ")}>{winner2 ?? "BELUM ADA JUARA"}</div>
              </div>
            </div>
            <div id="hud-kasus-3" className={["border-2 rounded-xl px-gutter-sm py-gutter-xs flex items-center gap-gutter-sm transition-colors", kasus3On ? "bg-victory-mint text-on-victory-mint border-surface" : "bg-slate-800/80 text-on-deep-indigo border-arcade-yellow"].join(" ")}>
              <CrownIcon active={kasus3On} />
              <div className="min-w-0">
                <div data-design-text-token="label-sm" className={["font-label text-label-sm", kasus3On ? "text-pixel-ink" : "text-arcade-yellow"].join(" ")}>KASUS 3</div>
                <div id="hud-kasus-3-winner" data-design-text-token="body-md" className={["font-body text-body-md leading-tight", kasus3On ? "font-title font-extrabold text-pixel-ink" : "text-on-deep-indigo"].join(" ")}>{winner3 ?? "BELUM ADA JUARA"}</div>
              </div>
            </div>
          </div>

          <div className="bg-surface text-on-surface border-2 border-arcade-yellow rounded-xl px-gutter-md py-gutter-xs flex items-center gap-gutter-sm shrink-0">
            <span data-design-text-token="label-sm" className="font-label text-label-sm bg-arcade-yellow text-on-arcade-yellow px-gutter-xs py-gutter-xs border-2 border-pixel-ink rounded-md">1UP</span>
            <svg id="active-player-avatar" className="w-8 h-8 shrink-0 border-2 border-pixel-ink rounded-lg bg-clue-butter" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              {activeAvatar.svg}
            </svg>
            <span id="active-player-name" data-design-text-token="title-md" className="font-title text-title-md text-on-surface">{namaPemain}</span>
            <button id="btn-ganti-profil" type="button" onClick={gantiProfil} className="arcade-btn-3d bg-arcade-yellow text-on-arcade-yellow px-gutter-sm py-gutter-xs font-label text-label-sm cursor-pointer">
              <span data-design-text-token="label-sm">Ganti</span>
            </button>
          </div>
        </header>

        {/* KONTEN UTAMA */}
        <main className="p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl">
          {/* 2. KOTAK DIALOG INSPEKTUR */}
          <section aria-label="Dialog Inspektur Piksel" className="arcade-box bg-surface text-on-surface p-gutter-md md:p-gutter-lg grid grid-cols-1 md:grid-cols-[140px_1fr] gap-gutter-lg items-center">
            <div className="bg-slate-800 border-4 border-pixel-ink rounded-2xl p-gutter-sm flex items-center justify-center w-[140px] h-[140px] mx-auto md:mx-0 shrink-0">
              <svg className="w-28 h-28" viewBox="0 0 32 32" fill="none" aria-label="Potret Inspektur Piksel">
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
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span data-design-text-token="label-sm" className="font-label text-label-sm bg-slate-800 text-arcade-yellow px-gutter-sm py-gutter-xs border-2 border-pixel-ink rounded-full">INSPEKTUR PIKSEL</span>
                <span data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted font-bold">Kepala Detektif Arcade</span>
              </div>
              <p data-design-text-token="body-lg" className="font-body text-body-lg text-on-surface leading-relaxed">
                "Halo Detektif! Ada 3 misteri yang harus dipecahkan. Unduh amplop bukti, temukan kode rahasianya, dan jadilah pemenang pertama di tiap kasus!"
              </p>
            </div>
          </section>

          {/* 3. MEJA PILIH KASUS (STAGE SELECT) */}
          <section aria-label="Meja Pilih Kasus">
            <div className="flex items-center justify-between mb-gutter-md flex-wrap gap-gutter-sm">
              <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-pixel-ink">STAGE SELECT</h2>
              <span data-design-text-token="body-md" className="font-body text-body-md font-bold bg-surface px-gutter-md py-gutter-xs border-2 border-pixel-ink rounded-full">Aturan: 1 Juara Pertama Tercepat per Kasus</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {/* KARTU 1: SUDAH TERPECAHKAN / LOCKED */}
              <article data-component-id="card-action-solved" data-component-type="card" data-component-variant="solved" className="arcade-box bg-victory-mint text-on-victory-mint flex flex-col relative overflow-hidden">
                <header className="bg-stage-purple text-on-stage-purple px-gutter-md py-gutter-md border-b-4 border-pixel-ink flex items-center justify-between gap-gutter-sm">
                  <span data-design-text-token="label-sm" className="font-label text-label-sm">STAGE 01 • SANDI KUNO</span>
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-on-stage-purple">★☆☆</span>
                </header>
                <div className="p-gutter-lg flex-1 flex flex-col gap-gutter-md">
                  <div className="bg-arcade-yellow text-on-arcade-yellow border-4 border-pixel-ink px-gutter-sm py-gutter-sm -rotate-1 self-stretch text-center shadow-[4px_4px_0px_#090D16] flex flex-col gap-gutter-xs">
                    <span data-design-text-token="label-sm" className="font-label text-label-sm block">JUARA PERTAMA: RAKA</span>
                    <span data-design-text-token="label-sm" className="font-label text-label-sm block">(02m 14d)</span>
                  </div>
                  <h3 data-design-text-token="title-md" className="font-title text-title-md text-on-victory-mint">Misteri Brankas Toko Roti</h3>
                  <p data-design-text-token="body-lg" className="font-body text-body-lg text-on-victory-mint">
                    Pemilik toko lupa kombinasi brankas resep rahasianya dan hanya meninggalkan secarik kertas catatan aneh di meja kasir.
                  </p>
                  <button type="button" disabled className="arcade-btn-3d bg-surface-muted text-on-surface-muted px-gutter-sm py-gutter-sm font-body text-body-md flex items-center justify-center gap-gutter-sm cursor-not-allowed mt-auto">
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect x="1" y="3" width="14" height="10" fill="#E5E1E6" stroke="#313034" strokeWidth="2" />
                      <path d="M2 4L8 9L14 4" stroke="#313034" strokeWidth="2" />
                    </svg>
                    <span data-design-text-token="body-md">AMPLOP BUKTI (catatan_roti.txt)</span>
                  </button>
                </div>
                <footer className="p-gutter-lg pt-0 flex flex-col gap-gutter-sm">
                  <input type="text" value="KASUS SELESAI" disabled aria-label="Status Kasus 1" className="w-full font-label text-label-lg text-center bg-surface-muted text-on-surface-muted border-4 border-pixel-ink px-gutter-md py-gutter-sm cursor-not-allowed" readOnly />
                </footer>
              </article>

              {/* KARTU 2: TERBUKA + PETUNJUK/CLUE AKTIF */}
              <article id="card-stage-2" data-component-id="card-action" data-component-type="card" data-component-variant="action" className={["arcade-box flex flex-col", solved2 ? "bg-victory-mint text-on-victory-mint" : "bg-surface text-on-surface"].join(" ")}>
                <header className="bg-stage-blue text-on-stage-blue px-gutter-md py-gutter-md border-b-4 border-pixel-ink flex items-center justify-between gap-gutter-sm">
                  <span data-design-text-token="label-sm" className="font-label text-label-sm">STAGE 02 • JEJAK PESAN</span>
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-on-stage-blue">★★☆</span>
                </header>
                <div className="p-gutter-lg flex-1 flex flex-col gap-gutter-md">
                  {solved2 && winner2 && (
                    <div className="bg-arcade-yellow text-on-arcade-yellow border-4 border-pixel-ink px-gutter-sm py-gutter-sm -rotate-1 self-stretch text-center shadow-[4px_4px_0px_#090D16] flex flex-col gap-gutter-xs">
                      <span data-design-text-token="label-sm" className="font-label text-label-sm block">JUARA PERTAMA: {winner2.toUpperCase()}</span>
                    </div>
                  )}
                  <h3 data-design-text-token="title-md" className="font-title text-title-md">Pesan Rahasia di Kafe</h3>
                  <p data-design-text-token="body-lg" className="font-body text-body-lg">Seseorang meninggalkan catatan rahasia sebelum pergi terburu-buru. Periksa isi catatan tersebut untuk menemukan kode kuncinya!</p>
                  <button
                    type="button"
                    disabled={solved2}
                    onClick={() => bukaAmplop("catatan_kafe.zip", "Isi Amplop catatan_kafe.zip:\n\nPesanan meja 4: 2x Kopi Susu Gula Aren.\nCatatan tersembunyi di baris bawah:\nKODE RAHASIA = CTF{KOPI_SUSU_77}")}
                    className={["arcade-btn-3d px-gutter-sm py-gutter-sm font-body text-body-md flex items-center justify-center gap-gutter-sm", solved2 ? "bg-surface-muted text-on-surface-muted cursor-not-allowed" : "bg-arcade-yellow text-on-arcade-yellow cursor-pointer hover:bg-clue-butter"].join(" ")}
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect x="1" y="3" width="14" height="10" fill={solved2 ? "#E5E1E6" : "#FFFFFF"} stroke={solved2 ? "#313034" : "#090D16"} strokeWidth="2" />
                      <path d="M2 4L8 9L14 4" stroke={solved2 ? "#313034" : "#090D16"} strokeWidth="2" />
                    </svg>
                    <span data-design-text-token="body-md">UNDUH AMPLOP BUKTI (catatan_kafe.zip)</span>
                  </button>
                  <div className="bg-clue-butter text-on-clue-butter border-3 border-dashed border-pixel-ink rounded-xl p-gutter-md flex items-start gap-gutter-sm">
                    <svg className="w-6 h-6 shrink-0 mt-1" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect x="5" y="1" width="6" height="2" fill="#FACC15" />
                      <rect x="3" y="3" width="10" height="6" fill="#FACC15" />
                      <rect x="5" y="9" width="6" height="2" fill="#FACC15" />
                      <rect x="6" y="11" width="4" height="2" fill="#313034" />
                      <rect x="7" y="13" width="2" height="2" fill="#090D16" />
                    </svg>
                    <p data-design-text-token="body-md" className="font-body text-body-md text-on-clue-butter">PETUNJUK INSPEKTUR: Coba buka file tersembunyi atau baca baris paling bawah!</p>
                  </div>
                </div>
                <footer className="p-gutter-lg pt-0 flex flex-col gap-gutter-sm">
                  <div id="stage-2-feedback" className={["font-body text-body-md px-gutter-sm py-gutter-xs border-2 border-pixel-ink", feedback2 ? "" : "hidden", feedback2 ? (feedback2.ok ? "bg-arcade-yellow text-on-arcade-yellow" : "bg-arcade-red text-on-arcade-red") : ""].join(" ").trim()}>{feedback2?.text}</div>
                  <input
                    id="input-stage-2"
                    type="text"
                    value={kode2}
                    onChange={(e) => setKode2(e.target.value)}
                    placeholder="Ketik kode rahasia, misal: CTF{...}"
                    aria-label="Kode rahasia Kasus 2"
                    disabled={solved2}
                    className={["w-full font-mono text-mono-md border-4 border-pixel-ink px-gutter-md py-gutter-sm focus:ring-0 focus:border-stage-purple", solved2 ? "bg-surface-muted text-on-surface-muted font-label text-label-lg text-center cursor-not-allowed" : "bg-surface text-on-surface"].join(" ")}
                  />
                  <button id="btn-submit-2" type="button" onClick={() => kirimKode(2, "CTF{KOPI_SUSU_77}")} disabled={solved2} className={["arcade-btn-3d w-full bg-stage-purple text-on-stage-purple py-gutter-md font-label text-label-lg cursor-pointer hover:bg-arcade-violet", solved2 ? "opacity-60 cursor-not-allowed" : ""].join(" ")}>
                    <span data-design-text-token="label-lg">KIRIM KODE RAHASIA</span>
                  </button>
                </footer>
              </article>

              {/* KARTU 3: TERBUKA TANPA PETUNJUK */}
              <article id="card-stage-3" data-component-id="card-action" data-component-type="card" data-component-variant="action" className={["arcade-box flex flex-col", solved3 ? "bg-victory-mint text-on-victory-mint" : "bg-surface text-on-surface"].join(" ")}>
                <header className="bg-stage-orange text-on-stage-orange px-gutter-md py-gutter-md border-b-4 border-pixel-ink flex items-center justify-between gap-gutter-sm">
                  <span data-design-text-token="label-sm" className="font-label text-label-sm">STAGE 03 • FOTO MISTERIUS</span>
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-on-stage-orange">★★★</span>
                </header>
                <div className="p-gutter-lg flex-1 flex flex-col gap-gutter-md">
                  {solved3 && winner3 && (
                    <div className="bg-arcade-yellow text-on-arcade-yellow border-4 border-pixel-ink px-gutter-sm py-gutter-sm -rotate-1 self-stretch text-center shadow-[4px_4px_0px_#090D16] flex flex-col gap-gutter-xs">
                      <span data-design-text-token="label-sm" className="font-label text-label-sm block">JUARA PERTAMA: {winner3.toUpperCase()}</span>
                    </div>
                  )}
                  <h3 data-design-text-token="title-md" className="font-title text-title-md">Petunjuk di Balik Foto Dermaga</h3>
                  <p data-design-text-token="body-lg" className="font-body text-body-lg">Sebuah foto dikirim secara anonim ke kantor polisi. Konon lokasi rahasia tersembunyi di dalam informasi detail file foto ini.</p>
                  <button
                    type="button"
                    disabled={solved3}
                    onClick={() => bukaAmplop("foto_dermaga.jpg", "Informasi Detail Foto (foto_dermaga.jpg):\n\nLokasi: Dermaga Utara No. 8\nKamera: PixelCam 16\nCatatan Pemilik: CTF{DERMAGA_SENJA_08}")}
                    className={["arcade-btn-3d px-gutter-sm py-gutter-sm font-body text-body-md flex items-center justify-center gap-gutter-sm mt-auto", solved3 ? "bg-surface-muted text-on-surface-muted cursor-not-allowed" : "bg-arcade-yellow text-on-arcade-yellow cursor-pointer hover:bg-clue-butter"].join(" ")}
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect x="1" y="3" width="14" height="10" fill={solved3 ? "#E5E1E6" : "#FFFFFF"} stroke={solved3 ? "#313034" : "#090D16"} strokeWidth="2" />
                      <path d="M2 4L8 9L14 4" stroke={solved3 ? "#313034" : "#090D16"} strokeWidth="2" />
                    </svg>
                    <span data-design-text-token="body-md">UNDUH AMPLOP BUKTI (foto_dermaga.jpg)</span>
                  </button>
                </div>
                <footer className="p-gutter-lg pt-0 flex flex-col gap-gutter-sm">
                  <div id="stage-3-feedback" className={["font-body text-body-md px-gutter-sm py-gutter-xs border-2 border-pixel-ink", feedback3 ? "" : "hidden", feedback3 ? (feedback3.ok ? "bg-arcade-yellow text-on-arcade-yellow" : "bg-arcade-red text-on-arcade-red") : ""].join(" ").trim()}>{feedback3?.text}</div>
                  <input
                    id="input-stage-3"
                    type="text"
                    value={kode3}
                    onChange={(e) => setKode3(e.target.value)}
                    placeholder="Ketik kode rahasia, misal: CTF{...}"
                    aria-label="Kode rahasia Kasus 3"
                    disabled={solved3}
                    className={["w-full font-mono text-mono-md border-4 border-pixel-ink px-gutter-md py-gutter-sm focus:ring-0 focus:border-stage-purple", solved3 ? "bg-surface-muted text-on-surface-muted font-label text-label-lg text-center cursor-not-allowed" : "bg-surface text-on-surface"].join(" ")}
                  />
                  <button id="btn-submit-3" type="button" onClick={() => kirimKode(3, "CTF{DERMAGA_SENJA_08}")} disabled={solved3} className={["arcade-btn-3d w-full bg-stage-purple text-on-stage-purple py-gutter-md font-label text-label-lg cursor-pointer hover:bg-arcade-violet", solved3 ? "opacity-60 cursor-not-allowed" : ""].join(" ")}>
                    <span data-design-text-token="label-lg">KIRIM KODE RAHASIA</span>
                  </button>
                </footer>
              </article>
            </div>
          </section>
        </main>
      </div>

      {/* Modal Pratinjau Amplop Bukti */}
      {amplop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-pixel-ink/70 p-4" onClick={(e) => { if (e.target === e.currentTarget) setAmplop(null); }}>
          <div id="modal-amplop" className="arcade-box bg-surface text-on-surface p-0 max-w-lg w-full m-auto">
            <header className="bg-arcade-yellow text-on-arcade-yellow border-b-4 border-pixel-ink px-gutter-lg py-gutter-md flex items-center justify-between">
              <h2 id="amplop-judul" data-design-text-token="headline-md" className="font-headline text-headline-md">{amplop.judul}</h2>
              <button type="button" onClick={() => setAmplop(null)} className="arcade-btn-3d bg-arcade-red text-on-arcade-red px-gutter-sm py-gutter-xs font-label text-label-sm cursor-pointer">X</button>
            </header>
            <div className="p-gutter-lg">
              <pre id="amplop-isi" className="font-mono text-mono-md bg-clue-butter text-on-clue-butter border-4 border-pixel-ink p-gutter-md whitespace-pre-wrap">{amplop.isi}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
