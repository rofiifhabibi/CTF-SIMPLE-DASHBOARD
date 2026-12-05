import { useState } from "react";
import { useNavigate } from "react-router";
import { AVATARS, savePlayer } from "./avatars";

/* Layar 2 PERSIS: MISTERI ARCADE — Pilih Detektifmu */
export function PilihDetektifmu() {
  const navigate = useNavigate();
  const [avatarTerpilih, setAvatarTerpilih] = useState(AVATARS[0].name);
  const [nama, setNama] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  function mulaiInvestigasi() {
    const n = nama.trim() || "Detektif_Budi";
    savePlayer({ name: n, avatarName: avatarTerpilih });
    setStatus(`Siap beraksi! ${n} (${avatarTerpilih}) masuk ke Arena Detektif.`);
    window.setTimeout(() => {
      navigate("/arena");
    }, 350);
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
        <main data-component-id="modal-standard" data-component-type="modal" data-component-variant="standard" className="arcade-modal bg-[#FFFDF7] text-on-warm-cream max-w-2xl w-full flex flex-col">
          <header className="bg-pixel-ink text-on-pixel-ink border-b-4 border-pixel-ink px-gutter-lg py-gutter-md flex items-center justify-between">
            <h1 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-arcade-yellow">PILIH DETEKTIFMU</h1>
            <span data-design-text-token="label-sm" className="font-label text-label-sm bg-stage-purple text-on-stage-purple px-gutter-sm py-gutter-xs border-2 border-surface rounded-full">1UP</span>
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
                      "avatar-card arcade-box p-gutter-md flex flex-col items-center gap-gutter-sm cursor-pointer relative hover:-translate-y-1 transition-all",
                      selected ? "bg-clue-butter border-arcade-yellow ring-4 ring-arcade-yellow" : "bg-surface hover:bg-clue-butter",
                    ].join(" ")}
                  >
                    <span className={["check-badge absolute -top-2 -right-2 bg-arcade-yellow text-on-arcade-yellow border-3 border-pixel-ink rounded-full w-8 h-8 flex items-center justify-center font-label text-label-sm shadow-sm", selected ? "" : "hidden"].join(" ").trim()}>✓</span>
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
                onKeyDown={(e) => {
                  if (e.key === "Enter") mulaiInvestigasi();
                }}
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
