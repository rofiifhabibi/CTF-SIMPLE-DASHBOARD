import { useEffect, useRef, useState } from "react";

interface KasusAdmin {
  id: number;
  stageLabel: string;
  judul: string;
  cerita: string;
  kodeRahasia: string;
  fileBukti: string;
  selesai: boolean;
  pemenang?: string;
  waktu?: string;
  clueOn: boolean;
}

const INITIAL_KASUS: KasusAdmin[] = [
  {
    id: 1,
    stageLabel: "Kasus 01",
    judul: "Jejak Sang Buronan",
    cerita: "Pelaku mengunggah satu foto jalanan sebelum menghilang. Lacak lokasi dan rahasia di dalam berkas fotonya.",
    kodeRahasia: "CTF{braga_jam_1603}",
    fileBukti: "jejak_buronan.jpg",
    selesai: false,
    clueOn: true,
  },
  {
    id: 2,
    stageLabel: "Kasus 02",
    judul: "Alibi di Tengah Malam",
    cerita: "Ruang arsip lantai 3 dibobol dini hari. Cocokkan alibi karyawan dengan catatan akses pintu dan log Wi-Fi.",
    kodeRahasia: "CTF{dito_0215}",
    fileBukti: "log_keamanan.txt",
    selesai: false,
    clueOn: true,
  },
  {
    id: 3,
    stageLabel: "Kasus 03",
    judul: "Halaman yang Disembunyikan",
    cerita: "Portal internal organisasi terlihat error. Periksa bagian di balik tampilan layar browser.",
    kodeRahasia: "CTF{kode_web_404}",
    fileBukti: "portal_rahasia.html",
    selesai: false,
    clueOn: true,
  },
];

/* Layar Admin: JEJAK DETEKTIF — Ruang Kontrol Admin */
export function RuangKontrolAdmin() {
  const [sirineAktif, setSirineAktif] = useState(true);
  const [bannerPemenang, setBannerPemenang] = useState(false);
  const [latestWinnerName, setLatestWinnerName] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<0 | 1 | 2 | 3>(0);
  const [winners, setWinners] = useState<Record<number, { name: string; waktu: string }>>({});
  const [daftarKasus, setDaftarKasus] = useState<KasusAdmin[]>(INITIAL_KASUS);
  const [infoStatus, setInfoStatus] = useState<string | null>(null);
  const prevWinnerCountRef = useRef<number | null>(null);

  // Modal states
  const [editKasus, setEditKasus] = useState<KasusAdmin | null>(null);
  const [fileKasus, setFileKasus] = useState<KasusAdmin | null>(null);
  const [buatBaruOpen, setBuatBaruOpen] = useState(false);

  // Form states
  const [formJudul, setFormJudul] = useState("");
  const [formCerita, setFormCerita] = useState("");
  const [formKode, setFormKode] = useState("");
  const [formFile, setFormFile] = useState("");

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
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      /* ignore */
    }
  }

  function simulasiPemenang() {
    bunyikanSirine();
    setBannerPemenang(true);
  }

  function toggleSirine() {
    setSirineAktif((v) => !v);
  }

  function tutupNotifikasi() {
    setBannerPemenang(false);
  }

  function toggleClue(id: number) {
    setDaftarKasus((prev) =>
      prev.map((k) => (k.id === id ? { ...k, clueOn: !k.clueOn } : k))
    );
  }

  function bukaEditCerita(k: KasusAdmin) {
    setEditKasus(k);
    setFormJudul(k.judul);
    setFormCerita(k.cerita);
    setFormKode(k.kodeRahasia);
  }

  function simpanEditCerita() {
    if (!editKasus) return;
    setDaftarKasus((prev) =>
      prev.map((k) =>
        k.id === editKasus.id
          ? {
              ...k,
              judul: formJudul.trim() || k.judul,
              cerita: formCerita.trim() || k.cerita,
              kodeRahasia: formKode.trim() || k.kodeRahasia,
            }
          : k
      )
    );
    setInfoStatus(`Cerita & kode untuk ${editKasus.stageLabel} berhasil diperbarui.`);
    setEditKasus(null);
  }

  function bukaGantiFile(k: KasusAdmin) {
    setFileKasus(k);
    setFormFile(k.fileBukti);
  }

  function simpanGantiFile() {
    if (!fileKasus) return;
    setDaftarKasus((prev) =>
      prev.map((k) =>
        k.id === fileKasus.id
          ? { ...k, fileBukti: formFile.trim() || k.fileBukti }
          : k
      )
    );
    setInfoStatus(`File amplop bukti untuk ${fileKasus.stageLabel} berhasil diganti.`);
    setFileKasus(null);
  }

  function bukaBuatKasus() {
    setFormJudul("");
    setFormCerita("");
    setFormKode("");
    setFormFile("");
    setBuatBaruOpen(true);
  }

  function simpanKasusBaru() {
    const nextNum = daftarKasus.length + 1;
    const stageStr = `Stage ${String(nextNum).padStart(2, "0")}`;
    const baru: KasusAdmin = {
      id: Date.now(),
      stageLabel: stageStr,
      judul: formJudul.trim() || `Misteri Kasus #${nextNum}`,
      cerita: formCerita.trim() || "Periksa amplop bukti dan temukan kode rahasianya!",
      kodeRahasia: formKode.trim() || `CTF{MISTERI_0${nextNum}}`,
      fileBukti: formFile.trim() || `bukti_stage_${nextNum}.txt`,
      selesai: false,
      clueOn: false,
    };
    setDaftarKasus((prev) => [...prev, baru]);
    setInfoStatus(`${stageStr} berhasil ditambahkan.`);
    setBuatBaruOpen(false);
  }

  useEffect(() => {
    let cancelled = false;
    async function pollState() {
      try {
        const res = await fetch("/api/arena-state", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          activeSession?: 0 | 1 | 2 | 3;
          winners?: Record<number, { name: string; waktu: string }>;
        };
        const nextWinners = data.winners ?? {};
        const count = Object.keys(nextWinners).length;
        if (prevWinnerCountRef.current !== null && count > prevWinnerCountRef.current) {
          const newest = nextWinners[data.activeSession ?? 1] ?? Object.values(nextWinners).at(-1);
          if (newest) setLatestWinnerName(newest.name);
          bunyikanSirine();
          setBannerPemenang(true);
        }
        prevWinnerCountRef.current = count;
        setActiveSession(data.activeSession ?? 0);
        setWinners(nextWinners);
        setDaftarKasus((prev) =>
          prev.map((k) => {
            const w = nextWinners[k.id];
            return w
              ? { ...k, selesai: true, pemenang: w.name, waktu: w.waktu }
              : { ...k, selesai: false, pemenang: undefined, waktu: undefined };
          })
        );
      } catch {
        /* abaikan error polling sementara */
      }
    }

    void pollState();
    const timer = window.setInterval(() => void pollState(), 1500);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [sirineAktif]);

  async function pilihSesi(session: 0 | 1 | 2 | 3) {
    try {
      const res = await fetch("/api/arena-state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set_session", session }),
      });
      if (res.ok) {
        setActiveSession(session);
        setBannerPemenang(false);
        setInfoStatus(
          session === 0
            ? "Sesi ditutup (mode Standby). Pemain menunggu Sesi 1."
            : `Sesi ${session} (Kasus 0${session}) sekarang AKTIF untuk semua pemain!`
        );
      }
    } catch {
      setInfoStatus("Gagal mengubah sesi. Pastikan server berjalan.");
    }
  }

  async function resetGame() {
    try {
      await fetch("/api/arena-state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_all" }),
      });
    } catch {
      /* ignore */
    }
    setActiveSession(0);
    setWinners({});
    setDaftarKasus(INITIAL_KASUS);
    setBannerPemenang(false);
    setLatestWinnerName(null);
    setInfoStatus("Semua sesi & pemenang berhasil direset ke Standby (Sesi 0)!");
  }

  const btnSirine = sirineAktif
    ? "bg-arcade-emerald text-on-arcade-emerald"
    : "bg-surface-muted text-on-surface-muted";
  const clueCls = (on: boolean) =>
    on ? "bg-arcade-yellow text-on-arcade-yellow" : "bg-surface-muted text-on-surface-muted";
  const clueLabel = (on: boolean) => `Tampilkan Petunjuk (Clue): ${on ? "ON" : "OFF"}`;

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
            <h1 data-design-text-token="headline-md" className="font-headline text-headline-md text-[#18181B]">RUANG KONTROL DETEKTIF (ADMIN)</h1>
          </div>
          <span id="badge-kasus-aktif" data-design-text-token="label-sm" className="font-label text-label-sm bg-arcade-emerald text-on-arcade-emerald px-gutter-md py-gutter-sm border-2 border-[#18181B] rounded-full">
            {daftarKasus.length} KASUS AKTIF
          </span>
        </header>

        <main className="flex flex-col gap-6 sm:gap-8">
          {/* 1B. KONTROL SESI LIVE */}
          <section aria-label="Kontrol Sesi Live" className="arcade-box bg-[#FFFBEB] text-[#18181B] p-gutter-lg flex flex-col gap-4 border-l-8 border-l-[#059669]">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div>
                <h2 className="font-title text-title-lg text-[#18181B]">Kontrol Sesi Live (Sinkron ke Layar Pemain)</h2>
                <p className="font-body text-sm font-bold text-[#52525B] mt-1">
                  {activeSession === 0
                    ? "Status saat ini: STANDBY — Semua pemain sedang menunggu Anda memulai Sesi 1."
                    : `Status saat ini: SESI ${activeSession} AKTIF (Kasus 0${activeSession})${
                        winners[activeSession]
                          ? ` • SUDAH DIPECAHKAN OLEH ${winners[activeSession].name} (${winners[activeSession].waktu})!`
                          : " • Menunggu pemenang pertama..."
                      }`}
                </p>
              </div>
              <span
                className={[
                  "font-label text-[10px] px-3 py-1.5 border-2 border-[#18181B] rounded-full shrink-0",
                  activeSession === 0 ? "bg-clue-butter text-[#18181B]" : "bg-arcade-emerald text-[#18181B]",
                ].join(" ")}
              >
                {activeSession === 0 ? "STANDBY (SESI 0)" : `SESI ${activeSession} LIVE`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {([1, 2, 3] as const).map((s) => {
                const isCurrent = activeSession === s;
                const solved = Boolean(winners[s]);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void pilihSesi(s)}
                    className={[
                      "arcade-btn-3d px-4 py-3 font-label text-[10px] cursor-pointer flex flex-col items-center gap-1",
                      isCurrent
                        ? "bg-[#18181B] text-arcade-yellow"
                        : solved
                          ? "bg-victory-mint text-[#18181B]"
                          : "bg-white text-[#18181B] hover:bg-[#FAF7F0]",
                    ].join(" ")}
                  >
                    <span>{isCurrent ? `● SESI ${s} AKTIF` : `MULAI SESI ${s}`}</span>
                    <span className="font-body text-[11px] font-bold opacity-85">
                      Kasus 0{s}{solved ? ` (${winners[s].name})` : ""}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => void pilihSesi(0)}
                className={[
                  "arcade-btn-3d px-4 py-3 font-label text-[10px] cursor-pointer flex flex-col items-center gap-1",
                  activeSession === 0 ? "bg-[#18181B] text-arcade-yellow" : "bg-surface-muted text-[#18181B]",
                ].join(" ")}
              >
                <span>TUTUP SESI (STANDBY)</span>
                <span className="font-body text-[11px] font-bold opacity-85">Kunci layar pemain</span>
              </button>
            </div>
          </section>

          {/* 2. PANEL SIRINE & KONTROL UTAMA */}
          <section aria-label="Panel Sirine dan Kontrol Utama" className="arcade-box bg-surface text-on-surface p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md border-b-4 border-pixel-ink pb-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <h2 data-design-text-token="title-lg" className="font-title text-title-lg text-pixel-ink">Panel Sirine &amp; Kontrol Utama</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-muted font-bold">
                  Suara sirine keras hanya berbunyi di layar Admin ini setiap kali ada pemenang baru.
                </p>
              </div>
              <button id="btn-toggle-sirine" type="button" onClick={toggleSirine} className={["arcade-btn-3d px-gutter-lg py-gutter-md font-label text-label-sm flex items-center gap-gutter-sm cursor-pointer shrink-0", btnSirine].join(" ")}>
                <span className="w-4 h-4 bg-pixel-ink inline-block" />
                <span id="label-sirine" data-design-text-token="label-sm">SIRINE KEMENANGAN: {sirineAktif ? "ON" : "OFF"}</span>
              </button>
            </div>

            {infoStatus && (
              <div className="bg-clue-butter text-on-clue-butter border-4 border-pixel-ink px-gutter-md py-gutter-sm font-body text-body-md font-bold flex items-center justify-between gap-gutter-md">
                <span>{infoStatus}</span>
                <button type="button" onClick={() => setInfoStatus(null)} className="font-label text-label-sm px-gutter-xs cursor-pointer">X</button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              <button type="button" onClick={bunyikanSirine} className="arcade-btn-3d bg-arcade-yellow text-on-arcade-yellow px-gutter-md py-gutter-md font-label text-label-sm cursor-pointer">
                <span data-design-text-token="label-sm">TES SUARA SIRINE</span>
              </button>
              <button type="button" onClick={simulasiPemenang} className="arcade-btn-3d bg-arcade-blue text-on-arcade-blue px-gutter-md py-gutter-md font-label text-label-sm cursor-pointer">
                <span data-design-text-token="label-sm">SIMULASI PEMENANG</span>
              </button>
              <button type="button" onClick={bukaBuatKasus} className="arcade-btn-3d bg-arcade-violet text-on-arcade-violet px-gutter-md py-gutter-md font-label text-label-sm cursor-pointer">
                <span data-design-text-token="label-sm">+ BUAT KASUS BARU</span>
              </button>
              <button type="button" onClick={resetGame} className="arcade-btn-3d bg-arcade-red text-on-arcade-red px-gutter-md py-gutter-md font-label text-label-sm cursor-pointer">
                <span data-design-text-token="label-sm">ULANGI GAME (RESET)</span>
              </button>
            </div>
          </section>

          {/* 3. BANNER NOTIFIKASI KEMENANGAN LAYAR PENUH */}
          <section id="banner-pemenang" aria-label="Preview Banner Notifikasi Kemenangan" className={["arcade-box bg-slate-900 p-gutter-xl flex items-center justify-center", bannerPemenang ? "" : "hidden"].join(" ").trim()}>
            <div role="alertdialog" aria-labelledby="banner-title" className="arcade-box bg-arcade-yellow text-on-arcade-yellow max-w-xl w-full p-gutter-xl flex flex-col items-center text-center gap-gutter-lg">
              <div className="bg-pixel-ink text-arcade-yellow px-gutter-md py-gutter-sm border-2 border-surface rounded-full">
                <span id="banner-title" data-design-text-token="headline-md" className="font-headline text-headline-md">
                  {latestWinnerName ? `JUARA BARU: ${latestWinnerName}!` : "STAGE CLEAR! JUARA BARU!"}
                </span>
              </div>
              <svg className="w-28 h-28" viewBox="0 0 16 16" fill="none" aria-label="Mahkota Emas Juara">
                <rect x="1" y="4" width="2" height="8" fill="#FFFFFF" stroke="#090D16" strokeWidth="1" />
                <rect x="7" y="2" width="2" height="10" fill="#FFFFFF" stroke="#090D16" strokeWidth="1" />
                <rect x="13" y="4" width="2" height="8" fill="#FFFFFF" stroke="#090D16" strokeWidth="1" />
                <rect x="2" y="7" width="12" height="5" fill="#FACC15" stroke="#090D16" strokeWidth="1" />
                <rect x="1" y="12" width="14" height="3" fill="#090D16" />
                <rect x="4" y="9" width="2" height="2" fill="#EF4444" />
                <rect x="7" y="9" width="2" height="2" fill="#3B82F6" />
                <rect x="10" y="9" width="2" height="2" fill="#10B981" />
              </svg>
              <div className="bg-surface text-on-surface border-4 border-pixel-ink p-gutter-lg w-full flex flex-col gap-gutter-xs">
                <span data-design-text-token="label-sm" className="font-label text-label-sm text-stage-purple">DETEKTIF_DINA</span>
                <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-pixel-ink">Pesan Rahasia di Kafe</h3>
                <p data-design-text-token="mono-md" className="font-mono text-mono-md text-on-surface-muted">Waktu Penyelesaian: 03m 42d</p>
              </div>
              <button type="button" onClick={tutupNotifikasi} className="arcade-btn-3d bg-pixel-ink text-arcade-yellow px-gutter-xl py-gutter-md font-label text-label-lg cursor-pointer">
                <span data-design-text-token="label-lg">TUTUP NOTIFIKASI</span>
              </button>
            </div>
          </section>

          {/* 4. DAFTAR PENGATURAN MISI & KASUS */}
          <section aria-label="Daftar Pengaturan Misi dan Kasus" className="flex flex-col gap-gutter-md">
            <h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-pixel-ink">ATUR MISI &amp; KASUS</h2>

            {daftarKasus.map((k) => (
              <article
                key={k.id}
                className={[
                  "arcade-box p-gutter-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-md",
                  k.selesai ? "bg-victory-mint text-on-victory-mint" : "bg-surface text-on-surface",
                ].join(" ")}
              >
                <div className="flex items-center gap-gutter-md">
                  {k.selesai ? (
                    <span data-design-text-token="label-sm" className="font-label text-label-sm bg-pixel-ink text-arcade-yellow px-gutter-sm py-gutter-xs rounded-full">SELESAI</span>
                  ) : (
                    <span data-design-text-token="label-sm" className="font-label text-label-sm bg-arcade-emerald text-on-arcade-emerald border-2 border-pixel-ink px-gutter-sm py-gutter-xs rounded-full">AKTIF</span>
                  )}
                  <div>
                    <h3 data-design-text-token="title-md" className="font-title text-title-md text-pixel-ink">
                      {k.stageLabel} — {k.judul}
                    </h3>
                    <p data-design-text-token="body-md" className={["font-body text-body-md", k.selesai ? "text-on-victory-mint" : "text-on-surface-muted"].join(" ")}>
                      {k.selesai && k.pemenang
                        ? `Juara Pertama: ${k.pemenang} (${k.waktu ?? "00m 00d"}) • File: ${k.fileBukti}`
                        : `Belum ada juara • File: ${k.fileBukti}`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button type="button" onClick={() => bukaEditCerita(k)} className="arcade-btn-3d bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer">
                    Edit Cerita &amp; Kode
                  </button>
                  <button type="button" onClick={() => bukaGantiFile(k)} className="arcade-btn-3d bg-surface text-on-surface px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer">
                    Ganti File Bukti
                  </button>
                  <button type="button" onClick={() => toggleClue(k.id)} className={["arcade-btn-3d px-gutter-md py-gutter-sm font-body text-body-md cursor-pointer", clueCls(k.clueOn)].join(" ")}>
                    {clueLabel(k.clueOn)}
                  </button>
                </div>
              </article>
            ))}
          </section>
        </main>
      </div>

      {/* Modal Edit Cerita & Kode */}
      {editKasus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-pixel-ink/70 p-4" onClick={(e) => { if (e.target === e.currentTarget) setEditKasus(null); }}>
          <div className="arcade-box bg-warm-cream text-on-warm-cream max-w-lg w-full">
            <header className="bg-pixel-ink text-arcade-yellow border-b-4 border-pixel-ink px-gutter-lg py-gutter-md flex items-center justify-between">
              <h2 className="font-headline text-headline-md">EDIT CERITA &amp; KODE ({editKasus.stageLabel.toUpperCase()})</h2>
              <button type="button" onClick={() => setEditKasus(null)} className="arcade-btn-3d bg-arcade-red text-on-arcade-red px-gutter-sm py-gutter-xs font-label text-label-sm cursor-pointer">X</button>
            </header>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-title text-body-md font-extrabold">Judul Kasus</span>
                <input type="text" value={formJudul} onChange={(e) => setFormJudul(e.target.value)} className="w-full font-body text-body-md bg-surface border-4 border-pixel-ink px-gutter-md py-gutter-sm" />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-title text-body-md font-extrabold">Cerita Kasus</span>
                <textarea rows={3} value={formCerita} onChange={(e) => setFormCerita(e.target.value)} className="w-full font-body text-body-md bg-surface border-4 border-pixel-ink px-gutter-md py-gutter-sm" />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-title text-body-md font-extrabold">Kode Rahasia</span>
                <input type="text" value={formKode} onChange={(e) => setFormKode(e.target.value)} className="w-full font-mono text-mono-md bg-surface border-4 border-pixel-ink px-gutter-md py-gutter-sm" />
              </label>
              <button type="button" onClick={simpanEditCerita} className="arcade-btn-3d bg-arcade-emerald text-on-arcade-emerald py-gutter-md font-label text-label-lg cursor-pointer">SIMPAN PERUBAHAN</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ganti File Bukti */}
      {fileKasus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-pixel-ink/70 p-4" onClick={(e) => { if (e.target === e.currentTarget) setFileKasus(null); }}>
          <div className="arcade-box bg-warm-cream text-on-warm-cream max-w-md w-full">
            <header className="bg-pixel-ink text-arcade-yellow border-b-4 border-pixel-ink px-gutter-lg py-gutter-md flex items-center justify-between">
              <h2 className="font-headline text-headline-md">GANTI FILE BUKTI</h2>
              <button type="button" onClick={() => setFileKasus(null)} className="arcade-btn-3d bg-arcade-red text-on-arcade-red px-gutter-sm py-gutter-xs font-label text-label-sm cursor-pointer">X</button>
            </header>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-title text-body-md font-extrabold">Nama File Amplop Bukti</span>
                <input type="text" value={formFile} onChange={(e) => setFormFile(e.target.value)} placeholder="Contoh: bukti_baru.zip" className="w-full font-mono text-mono-md bg-surface border-4 border-pixel-ink px-gutter-md py-gutter-sm" />
              </label>
              <button type="button" onClick={simpanGantiFile} className="arcade-btn-3d bg-arcade-yellow text-on-arcade-yellow py-gutter-md font-label text-label-lg cursor-pointer">SIMPAN FILE BUKTI</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal + Buat Kasus Baru */}
      {buatBaruOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-pixel-ink/70 p-4" onClick={(e) => { if (e.target === e.currentTarget) setBuatBaruOpen(false); }}>
          <div className="arcade-box bg-warm-cream text-on-warm-cream max-w-lg w-full">
            <header className="bg-pixel-ink text-arcade-yellow border-b-4 border-pixel-ink px-gutter-lg py-gutter-md flex items-center justify-between">
              <h2 className="font-headline text-headline-md">+ BUAT KASUS BARU</h2>
              <button type="button" onClick={() => setBuatBaruOpen(false)} className="arcade-btn-3d bg-arcade-red text-on-arcade-red px-gutter-sm py-gutter-xs font-label text-label-sm cursor-pointer">X</button>
            </header>
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-title text-body-md font-extrabold">Judul Kasus</span>
                <input type="text" value={formJudul} onChange={(e) => setFormJudul(e.target.value)} placeholder="Contoh: Misteri Jam Stasiun" className="w-full font-body text-body-md bg-surface border-4 border-pixel-ink px-gutter-md py-gutter-sm" />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-title text-body-md font-extrabold">Cerita Kasus</span>
                <textarea rows={3} value={formCerita} onChange={(e) => setFormCerita(e.target.value)} placeholder="Ceritakan misteri dengan bahasa santai..." className="w-full font-body text-body-md bg-surface border-4 border-pixel-ink px-gutter-md py-gutter-sm" />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-title text-body-md font-extrabold">Kode Rahasia</span>
                <input type="text" value={formKode} onChange={(e) => setFormKode(e.target.value)} placeholder="Contoh: CTF{STASIUN_PAGI}" className="w-full font-mono text-mono-md bg-surface border-4 border-pixel-ink px-gutter-md py-gutter-sm" />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-title text-body-md font-extrabold">Nama File Amplop Bukti</span>
                <input type="text" value={formFile} onChange={(e) => setFormFile(e.target.value)} placeholder="Contoh: tiket_kereta.txt" className="w-full font-mono text-mono-md bg-surface border-4 border-pixel-ink px-gutter-md py-gutter-sm" />
              </label>
              <button type="button" onClick={simpanKasusBaru} className="arcade-btn-3d bg-arcade-violet text-on-arcade-violet py-gutter-md font-label text-label-lg cursor-pointer">TAMBAH KASUS</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
