import { useState } from "react";

/* Layar 3 PERSIS: MISTERI ARCADE — Ruang Kontrol Admin */
export function RuangKontrolAdmin() {
  const [sirineAktif, setSirineAktif] = useState(true);
  const [bannerPemenang, setBannerPemenang] = useState(false);
  const [clue1, setClue1] = useState(false); // Stage 01
  const [clue2, setClue2] = useState(true);  // Stage 02
  const [clue3, setClue3] = useState(false); // Stage 03

  function bunyikanSirine() {
    if (!sirineAktif) return;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
      osc.frequency.setValueAtTime(520, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.45);
    } catch { /* ignore */ }
  }

  function simulasiPemenang() { bunyikanSirine(); setBannerPemenang(true); }
  function toggleSirine() { setSirineAktif((v) => !v); }
  function tutupNotifikasi() { setBannerPemenang(false); }

  const btnSirine = sirineAktif ? "bg-arcade-emerald text-on-arcade-emerald" : "bg-surface-muted text-on-surface-muted";
  const clueCls = (on: boolean) => on ? "bg-arcade-yellow text-on-arcade-yellow" : "bg-surface-muted text-on-surface-muted";
  const clueLabel = (on: boolean) => `Tampilkan Petunjuk (Clue): ${on ? "ON" : "OFF"}`;

  return (
    <div className="min-h-[1024px] bg-deep-indigo p-gutter-md font-body relative md:p-gutter-xl" data-stitch-vh="min-h-[1024px]===min-h-screen">
      <div className="max-w-[1280px] mx-auto board-grid-bg arcade-box flex flex-col">
        {/* 1. HEADER MARKAS ADMIN */}
        <header className="bg-pixel-ink text-on-pixel-ink border-b-4 border-pixel-ink px-gutter-lg py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <svg className="w-8 h-8 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="12" height="12" fill="#FACC15" /><rect x="4" y="4" width="8" height="8" fill="#090D16" /><rect x="6" y="6" width="4" height="4" fill="#EF4444" />
            </svg>
            <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-arcade-yellow">RUANG KONTROL GAME (ADMIN)</h1>
          </div>
          <span id="badge-kasus-aktif" data-design-text-token="label-sm" className="font-label text-label-sm bg-arcade-emerald text-on-arcade-emerald px-gutter-md py-gutter-sm border-2 border-surface">3 KASUS AKTIF</span>
        </header>

        <main className="p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl">
          {/* 2. PANEL SIRINE & KONTROL UTAMA */}
          <section aria-label="Panel Sirine dan Kontrol Utama" className="arcade-box bg-surface text-on-surface p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md border-b-4 border-pixel-ink pb-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <h2 data-design-text-token="title-lg" className="font-title text-title-lg text-pixel-ink">Panel Sirine &amp; Kontrol Utama</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted font-bold">Suara sirine keras hanya berbunyi di layar Admin ini setiap kali ada pemenang baru.</p>
              </div>
              <button id="btn-toggle-sirine" type="button" onClick={toggleSirine} className={["arcade-btn-3d px-gutter-lg py-gutter-md font-label text-label-sm flex items-center gap-gutter-sm cursor-pointer shrink-0", btnSirine].join(" ")}>
                <span className="w-4 h-4 bg-pixel-ink inline-block" />
                <span id="label-sirine" data-design-text-token="label-sm">SIRINE KEMENANGAN: {sirineAktif ? "ON" : "OFF"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              <button type="button" onClick={bunyikanSirine} className="arcade-btn-3d bg-arcade-yellow text-on-arcade-yellow px-gutter-md py-gutter-md font-label text-label-sm cursor-pointer"><span data-design-text-token="label-sm">TES SUARA SIRINE</span></button>
              <button type="button" onClick={simulasiPemenang} className="arcade-btn-3d bg-arcade-blue text-on-arcade-blue px-gutter-md py-gutter-md font-label text-label-sm cursor-pointer"><span data-design-text-token="label-sm">SIMULASI PEMENANG</span></button>
              <button type="button" onClick={() => alert("Form tambah kasus baru siap digunakan!")} className="arcade-btn-3d bg-arcade-violet text-on-arcade-violet px-gutter-md py-gutter-md font-label text-label-sm cursor-pointer"><span data-design-text-token="label-sm">+ BUAT KASUS BARU</span></button>
              <button type="button" onClick={() => alert("Semua kasus dikembalikan ke kondisi awal!")} className="arcade-btn-3d bg-arcade-red text-on-arcade-red px-gutter-md py-gutter-md font-label text-label-sm cursor-pointer"><span data-design-text-token="label-sm">ULANGI GAME (RESET)</span></button>
            </div>
          </section>

          {/* 3. BANNER NOTIFIKASI KEMENANGAN LAYAR PENUH */}
          <section id="banner-pemenang" aria-label="Preview Banner Notifikasi Kemenangan" className={["arcade-box bg-deep-indigo p-gutter-xl flex items-center justify-center", bannerPemenang ? "" : "hidden"].join(" ").trim()}>
            <div role="alertdialog" aria-labelledby="banner-title" className="arcade-box bg-arcade-yellow text-on-arcade-yellow max-w-xl w-full p-gutter-xl flex flex-col items-center text-center gap-gutter-lg">
              <div className="bg-pixel-ink text-arcade-yellow px-gutter-md py-gutter-sm border-2 border-surface">
                <span id="banner-title" data-design-text-token="headline-md" className="font-headline text-headline-md">STAGE CLEAR! JUARA BARU!</span>
              </div>
              <svg className="w-28 h-28" viewBox="0 0 16 16" fill="none" aria-label="Mahkota Emas Juara">
                <rect x="1" y="4" width="2" height="8" fill="#FFFFFF" stroke="#090D16" strokeWidth="1" /><rect x="7" y="2" width="2" height="10" fill="#FFFFFF" stroke="#090D16" strokeWidth="1" />
                <rect x="13" y="4" width="2" height="8" fill="#FFFFFF" stroke="#090D16" strokeWidth="1" /><rect x="2" y="7" width="12" height="5" fill="#FACC15" stroke="#090D16" strokeWidth="1" />
                <rect x="1" y="12" width="14" height="3" fill="#090D16" /><rect x="4" y="9" width="2" height="2" fill="#EF4444" /><rect x="7" y="9" width="2" height="2" fill="#3B82F6" /><rect x="10" y="9" width="2" height="2" fill="#10B981" />
              </svg>
              <div className="bg-surface text-on-surface border-4 border-pixel-ink p-gutter-lg w-full flex flex-col gap-gutter-xs">
                <span data-design-text-token="label-sm" className="font-label text-label-sm text-stage-purple">DETEKTIF_DINA</span>
                <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-pixel-ink">Pesan Rahasia di Kafe</h3>
                <p data-design-text-token="mono-md" className="font-mono text-mono-md text-on-surface-muted">Waktu Penyelesaian: 03m 42d</p>
              </div>
              <button type="button" onClick={tutupNotifikasi} className="arcade-btn-3d bg-pixel-ink text-arcade-yellow px-gutter-xl py-gutter-md font-label text-label-lg cursor-pointer"><span data-design-text-token="label-lg">TUTUP NOTIFIKASI</span></button>
            </div>
          </section>

          {/* 4. DAFTAR PENGATURAN MISI & KASUS */}
          <section aria-label="Daftar Pengaturan Misi dan Kasus" className="flex flex-col gap-gutter-md">
            <h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-pixel-ink">ATUR MISI &amp; KASUS</h2>

            <article className="arcade-box bg-victory-mint text-on-victory-mint p-gutter-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span data-design-text-token="label-sm" className="font-label text-label-sm bg-pixel-ink text-arcade-yellow px-gutter-sm py-gutter-xs">SELESAI</span>
                <div><h3 data-design-text-token="title-md" className="font-title text-title-md text-pixel-ink">Stage 01 — Misteri Brankas Toko Roti</h3>
                  <p data-design-text-token="body-md" className="font-body text-body-md text-on-victory-mint">Juara Pertama: RAKA (02m 14d) • File: catatan_roti.txt</p></div>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button type="button" className="arcade-btn-3d bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer">Edit Cerita &amp; Kode</button>
                <button type="button" className="arcade-btn-3d bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer">Ganti File Bukti</button>
                <button type="button" onClick={() => setClue1((v) => !v)} className={["arcade-btn-3d px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer", clueCls(clue1)].join(" ")}>{clueLabel(clue1)}</button>
              </div>
            </article>

            <article className="arcade-box bg-surface text-on-surface p-gutter-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span data-design-text-token="label-sm" className="font-label text-label-sm bg-arcade-emerald text-on-arcade-emerald border-2 border-pixel-ink px-gutter-sm py-gutter-xs">AKTIF</span>
                <div><h3 data-design-text-token="title-md" className="font-title text-title-md text-pixel-ink">Stage 02 — Pesan Rahasia di Kafe</h3>
                  <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted">Belum ada juara • File: catatan_kafe.zip</p></div>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button type="button" className="arcade-btn-3d bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer">Edit Cerita &amp; Kode</button>
                <button type="button" className="arcade-btn-3d bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer">Ganti File Bukti</button>
                <button type="button" onClick={() => setClue2((v) => !v)} className={["arcade-btn-3d px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer", clueCls(clue2)].join(" ")}>{clueLabel(clue2)}</button>
              </div>
            </article>

            <article className="arcade-box bg-surface text-on-surface p-gutter-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span data-design-text-token="label-sm" className="font-label text-label-sm bg-arcade-emerald text-on-arcade-emerald border-2 border-pixel-ink px-gutter-sm py-gutter-xs">AKTIF</span>
                <div><h3 data-design-text-token="title-md" className="font-title text-title-md text-pixel-ink">Stage 03 — Petunjuk di Balik Foto Dermaga</h3>
                  <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted">Belum ada juara • File: foto_dermaga.jpg</p></div>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button type="button" className="arcade-btn-3d bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer">Edit Cerita &amp; Kode</button>
                <button type="button" className="arcade-btn-3d bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer">Ganti File Bukti</button>
                <button type="button" onClick={() => setClue3((v) => !v)} className={["arcade-btn-3d px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer", clueCls(clue3)].join(" ")}>{clueLabel(clue3)}</button>
              </div>
            </article>
          </section>
        </main>
      </div>
    </div>
  );
}
