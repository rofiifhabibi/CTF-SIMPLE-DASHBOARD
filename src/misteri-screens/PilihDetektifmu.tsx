import { useState } from "react";

/* Layar 2 PERSIS: MISTERI ARCADE — Pilih Detektifmu */
interface AvatarDef { id: string; name: string; label: string; svg: React.ReactNode }

const AVATARS: AvatarDef[] = [
  {
    id: "topi-cokelat", name: "Detektif Topi Cokelat", label: "Topi Cokelat",
    svg: (<>
      <rect x="4" y="1" width="8" height="2" fill="#92400E" />
      <rect x="2" y="3" width="12" height="2" fill="#78350F" />
      <rect x="4" y="5" width="8" height="6" fill="#FDE68A" />
      <rect x="5" y="7" width="2" height="2" fill="#090D16" />
      <rect x="9" y="7" width="2" height="2" fill="#090D16" />
      <rect x="6" y="10" width="4" height="1" fill="#9A3412" />
      <rect x="3" y="11" width="10" height="5" fill="#B45309" />
      <rect x="7" y="11" width="2" height="4" fill="#FFFFFF" />
    </>),
  },
  {
    id: "kacamata-biru", name: "Detektif Kacamata", label: "Kacamata Biru",
    svg: (<>
      <rect x="4" y="2" width="8" height="3" fill="#0284C7" />
      <rect x="3" y="4" width="10" height="1" fill="#090D16" />
      <rect x="4" y="5" width="8" height="6" fill="#FED7AA" />
      <rect x="4" y="7" width="3" height="2" fill="#FFFFFF" stroke="#090D16" strokeWidth="1" />
      <rect x="9" y="7" width="3" height="2" fill="#FFFFFF" stroke="#090D16" strokeWidth="1" />
      <rect x="7" y="7" width="2" height="1" fill="#090D16" />
      <rect x="6" y="10" width="4" height="1" fill="#090D16" />
      <rect x="3" y="11" width="10" height="5" fill="#1E1B4B" />
      <rect x="6" y="11" width="4" height="3" fill="#FACC15" />
    </>),
  },
  {
    id: "topi-merah", name: "Detektif Topi Merah", label: "Topi Merah",
    svg: (<>
      <rect x="4" y="2" width="8" height="2" fill="#EF4444" />
      <rect x="3" y="4" width="12" height="1" fill="#090D16" />
      <rect x="4" y="5" width="8" height="6" fill="#FDE68A" />
      <rect x="5" y="7" width="2" height="2" fill="#090D16" />
      <rect x="9" y="7" width="2" height="2" fill="#090D16" />
      <rect x="6" y="10" width="4" height="1" fill="#EA580C" />
      <rect x="3" y="11" width="10" height="5" fill="#10B981" />
      <rect x="6" y="11" width="4" height="5" fill="#FFFFFF" />
    </>),
  },
  {
    id: "rambut-ungu", name: "Detektif Rambut Ungu", label: "Rambut Ungu",
    svg: (<>
      <rect x="3" y="2" width="10" height="3" fill="#7C3AED" />
      <rect x="3" y="5" width="2" height="4" fill="#7C3AED" />
      <rect x="11" y="5" width="2" height="4" fill="#7C3AED" />
      <rect x="5" y="5" width="6" height="6" fill="#FED7AA" />
      <rect x="5" y="7" width="2" height="2" fill="#090D16" />
      <rect x="9" y="7" width="2" height="2" fill="#090D16" />
      <rect x="6" y="10" width="4" height="1" fill="#9A3412" />
      <rect x="3" y="11" width="10" height="5" fill="#EA580C" />
      <rect x="6" y="11" width="4" height="4" fill="#FACC15" />
    </>),
  },
];

export function PilihDetektifmu() {
  const [avatarTerpilih, setAvatarTerpilih] = useState(AVATARS[0].name);
  const [nama, setNama] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  function mulaiInvestigasi() {
    const n = nama.trim() || "Detektif_Budi";
    setStatus(`Siap beraksi! ${n} (${avatarTerpilih}) masuk ke Arena Detektif.`);
  }

  return (
    <div className="min-h-[1024px] bg-deep-indigo p-gutter-md font-body relative overflow-x-hidden md:p-gutter-xl" data-stitch-vh="min-h-[1024px]===min-h-screen">
      {/* Latar Belakang Arena Detektif yang Ter-blur */}
      <div aria-hidden="true" className="max-w-[1280px] mx-auto board-grid-bg arcade-box opacity-45 blur-sm pointer-events-none select-none">
        <div className="bg-pixel-ink px-gutter-lg py-gutter-md flex items-center justify-between">
          <div className="h-6 w-44 bg-arcade-yellow" />
          <div className="h-6 w-64 bg-stage-purple" />
        </div>
        <div className="p-gutter-xl grid grid-cols-3 gap-gutter-lg">
          <div className="h-64 bg-victory-mint border-4 border-pixel-ink" />
          <div className="h-64 bg-surface border-4 border-pixel-ink" />
          <div className="h-64 bg-surface border-4 border-pixel-ink" />
        </div>
      </div>

      {/* Overlay Gelap + Modal Pilih Karakter di Tengah Layar */}
      <div className="fixed inset-0 bg-deep-indigo/70 backdrop-blur-sm flex items-center justify-center p-gutter-md z-50">
        <main data-component-id="modal-standard" data-component-type="modal" data-component-variant="standard" className="arcade-modal bg-warm-cream text-on-warm-cream max-w-2xl w-full flex flex-col">
          <header className="bg-pixel-ink text-on-pixel-ink border-b-4 border-pixel-ink px-gutter-lg py-gutter-md flex items-center justify-between">
            <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-arcade-yellow">PILIH DETEKTIFMU</h1>
            <span data-design-text-token="label-sm" className="font-label text-label-sm bg-stage-purple text-on-stage-purple px-gutter-sm py-gutter-xs border-2 border-surface">1UP</span>
          </header>

          <div className="p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
            <p data-design-text-token="body-lg" className="font-body text-body-lg text-on-warm-cream">
              Pilih karakter detektif favoritmu dan masukkan nama panggilan sebelum mulai memecahkan 3 misteri!
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md" role="radiogroup" aria-label="Pilih Avatar Detektif">
              {AVATARS.map((a) => {
                const selected = avatarTerpilih === a.name;
                return (
                  <button
                    key={a.id}
                    type="button"
                    data-avatar={a.name}
                    onClick={() => setAvatarTerpilih(a.name)}
                    className={[
                      "avatar-card arcade-box p-gutter-md flex flex-col items-center gap-gutter-sm cursor-pointer relative",
                      selected ? "bg-clue-butter border-arcade-yellow ring-4 ring-arcade-yellow" : "bg-surface hover:bg-clue-butter",
                    ].join(" ")}
                  >
                    <span className={["check-badge absolute -top-3 -right-3 bg-arcade-yellow text-on-arcade-yellow border-4 border-pixel-ink w-8 h-8 flex items-center justify-center font-label text-label-sm", selected ? "" : "hidden"].join(" ").trim()}>✓</span>
                    <svg className="w-20 h-20" viewBox="0 0 16 16" fill="none" aria-hidden="true">{a.svg}</svg>
                    <span data-design-text-token="body-md" className="font-title text-body-md font-extrabold text-pixel-ink">{a.label}</span>
                  </button>
                );
              })}
            </div>

            <label className="flex flex-col gap-gutter-sm">
              <span data-design-text-token="title-md" className="font-title text-title-md text-pixel-ink">Ketik Nama Panggilanmu</span>
              <input
                id="input-nama-detektif"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Detektif_Budi"
                className="w-full font-mono text-mono-md bg-surface text-on-surface border-4 border-pixel-ink px-gutter-md py-gutter-md focus:ring-0 focus:border-stage-purple"
              />
            </label>

            <div id="modal-status" className={["bg-victory-mint text-on-victory-mint border-4 border-pixel-ink px-gutter-md py-gutter-sm font-body text-body-md font-bold", status ? "" : "hidden"].join(" ").trim()}>{status}</div>

            <button type="button" onClick={mulaiInvestigasi} className="arcade-btn-3d w-full bg-arcade-emerald text-on-arcade-emerald py-gutter-md font-label text-label-lg cursor-pointer hover:bg-victory-mint">
              <span data-design-text-token="label-lg">MULAI INVESTIGASI!</span>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
