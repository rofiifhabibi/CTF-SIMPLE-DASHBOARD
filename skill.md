---
name: "misteri-arcade-style"
description: "Terapkan desain MISTERI ARCADE (16-bit pixel + Neo-Brutalism) ke UI React Router + TSX + Tailwind. Dipakai saat membuat/mengubah komponen, layar, tema, atau copy agar konsisten. Sumber: design.md + zip stitch_misteri_arcade_detektif_ui."
---

# Skill: MISTERI ARCADE UI

Pakai skill ini untuk **membuat / mengubah style** apa pun di proyek. **Baca `design.md` dulu** sebagai sumber
kebenaran lengkap. Tumpuan cepat di bawah.

## Kapan dipakai
- Membuat komponen TSX baru atau merestyle yang ada.
- Mengubah tema `globals.css` / `@theme`.
- Menulis copy/label UI.
- Mengubah layar (mis. arena pemain, pilih karakter, admin).

## Stack
**React Router + TSX + Tailwind CSS v4.** Komponen fungsional `.tsx`, tanpa `"use client"` (tidak perlu di React
Router), `import type`. Tailwind utility + `@theme`. Server data via React Router `loader`/`action`; secret tidak
ke klien.

## Aturan KETAT (jangan langgar)
1. **Sudut `0px`.** Tidak ada `rounded-*` yang >0. Semua elemen sharp.
2. **Border `4px solid #090D16`.** Card/modal/input minimal `border-4 border-pixel-ink`.
3. **Hard shadow.** `shadow-chunky` (`6px 6px 0 #090D16`) / `shadow-chunky-sm`. Tidak ada `shadow-lg`, blur, soft.
4. **Tidak ada gradient.** Latar `#1E1B4B` di luar, `#FEF3C7` di tengah, `#FFFFFF` surface.
5. **Tombol 3D.** `border-4`, `border-bottom-[6px]`, `active:translate-y-[2px]`, `active:shadow-none`, `80ms linear`.
6. **Warna berpasangan `on-*`.** Tidak ada teks kontras rendah. Tidak mengandalkan warna saja.
7. **Font.** `font-display`=Press Start 2P (judul/label/skor/stamp), `font-sans`=Plus Jakarta Sans (body/cerita,
   500/800), `font-mono`=JetBrains Mono **hanya** kode rahasia & nama berkas. Bahasa **Indonesia**.
8. **Motion.** `button-press 80ms linear`, `modal-pop 150ms cubic-bezier(.2,0,0,1)`, `live-blink 900ms steps(2)`.
   Hormati `prefers-reduced-motion`. Fokus terlihat.
9. **Aset.** Karakter/avatar/mahkota/amplop = **inline SVG pixel-art** buatan sendiri. **Dilarang emoji & font-ikon.**
10. **Terminologi.** DILARANG jargon hacker. **JUARA PERTAMA** (≠First Blood), **ATUR MISI**, **AMPLOP BUKTI**
    (≠attachment), **KODE RAHASIA** (≠flag), **Petunjuk**, **Misi**, **Ruang kontrol admin**. Tidak ada
    `CRUD`, `Server`, `Exploit`, `Flag`, `First Blood`, `Clue`, `Challenge` di UI.

## Warna (token)
`deep-indigo #1E1B4B` · `warm-cream #FEF3C7` · `pixel-ink #090D16` · `arcade-yellow #FACC15` ·
`stage-purple #7C3AED` · `stage-blue #0284C7` · `stage-orange #EA580C` · `victory-mint #A7F3D0` ·
`clue-butter #FEF9C3` · `arcade-emerald #10B981` · `arcade-blue #3B82F6` · `arcade-violet #8B5CF6` ·
`arcade-red #EF4444` · `surface #FFF` · `surface-muted #E5E1E6` · `outline #090D16`.
Setiap `X` punya `on-X`. Pakai nama utility Tailwind sesuai `@theme` (mis. `bg-arcade-yellow text-on-arcade-yellow`).

## Spacing
Grid 8px + micro 4px. `gutter-xs4 sm8 md16 lg24 xl32 section40 page-margin24`. Frame luar 24–32px; arena `max-w-[1280px]`; dot-grid.

## Tipografi ringkas
`display-lg 36/48`, `display-lg-mobile 24/34`, `headline-lg 20/30`, `headline-md 14/22`, `title-lg 22/28 800`,
`title-md 18/24 800`, `body-lg 16/26`, `body-md 14/22`, `label-lg 12/18`, `label-sm 10/14`, `mono-md 14/20 700`.
(Hanya `mono-md` pakai JetBrains Mono.)

## Pola komponen TSX + Tailwind

**Card**
```tsx
export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`border-4 border-pixel-ink bg-surface shadow-chunky ${className}`}>
      {children}
    </div>
  );
}
```

**Button 3D (primary)**
```tsx
export function Button({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="border-4 border-pixel-ink border-b-[6px] bg-arcade-yellow px-4 py-2 font-display text-on-arcade-yellow
                 transition-transform duration-[80ms] ease-linear active:translate-y-[2px] active:border-b-4 active:shadow-none
                 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-pixel-ink"
    >
      {children}
    </button>
  );
}
```

**Input kode rahasia**
```tsx
<input
  type="text"
  autoComplete="off"
  spellCheck={false}
  aria-label="KODE RAHASIA"
  className="border-4 border-pixel-ink bg-surface px-3 py-2 font-mono font-bold text-pixel-ink
             focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-pixel-ink"
  placeholder="KODE RAHASIA"
/>
```

**Modal pop**
```tsx
<div role="dialog" aria-modal="true" className="border-4 border-pixel-ink bg-surface p-6 shadow-chunky animate-modal-pop">
  {/* ... */}
</div>
```
`@keyframes modal-pop { from { transform: scale(.92); opacity: 0 } to { transform: scale(1); opacity: 1 } }`

**Live blink**
```tsx
<span className="animate-live-blink" aria-hidden="true">●</span>
```
`@keyframes live-blink { 50% { opacity: 0 } }` `animation: live-blink 900ms steps(2,end) infinite;`

**Pixel-art SVG (inline, bukan emoji)** — susun `<svg viewBox="0 0 16 16" shapeRendering="crispEdges">` dengan
`<rect>` blok; `aria-hidden` bila dekoratif, `role="img"` + `<title>` bila bermakna.

## `@theme` minimal (`globals.css`)
```css
@import "tailwindcss";
@theme {
  --color-deep-indigo:#1E1B4B; --color-warm-cream:#FEF3C7; --color-pixel-ink:#090D16;
  --color-arcade-yellow:#FACC15; --color-stage-purple:#7C3AED; --color-stage-blue:#0284C7;
  --color-stage-orange:#EA580C; --color-victory-mint:#A7F3D0; --color-clue-butter:#FEF9C3;
  --color-arcade-emerald:#10B981; --color-arcade-blue:#3B82F6; --color-arcade-violet:#8B5CF6;
  --color-arcade-red:#EF4444; --color-surface:#FFFFFF; --color-surface-muted:#E5E1E6; --color-outline:#090D16;
  --font-display:"Press Start 2P",ui-monospace,monospace;
  --font-sans:"Plus Jakarta Sans",ui-sans-serif,system-ui,sans-serif;
  --font-mono:"JetBrains Mono",ui-monospace,monospace;
  --shadow-chunky:6px 6px 0 0 #090D16; --shadow-chunky-sm:4px 4px 0 0 #090D16;
  --radius-none:0px; --radius-sm:0px; --radius-md:0px; --radius-lg:0px;
  --radius-xl:0px; --radius-2xl:0px; --radius-3xl:0px; --radius-full:0px;
}
@media (prefers-reduced-motion: reduce){ *,*::before,*::after{ animation-duration:.001ms!important; transition-duration:.001ms!important } }
```
Font: `Press+Start+2P`, `Plus+Jakarta+Sans`, `JetBrains+Mono`.

## Catatan sumber
- `design.md` (proyek ini).
- `stitch_misteri_arcade_detektif_ui.zip` → `misteri_arcade_design_system.md` + 3 layar `code.html`.
- Komponen `@components/*.html` dirujuk sistem sumber tapi **tidak ada** di zip; bangun sendiri per pola di atas.

## Verifikasi
`npm run typecheck` & `npm run build`. Cek: tidak ada `rounded-*>0`, tidak ada shadow blur, tidak ada emoji/ikon-font,
border 4px + hard shadow, font benar, copy Indonesia + terminologi wajib, kontras & fokus.
