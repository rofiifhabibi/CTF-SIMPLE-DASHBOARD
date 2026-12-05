# Design System — MISTERI ARCADE

> Sumber: `stitch_misteri_arcade_detektif_ui.zip` → `stitch_misteri_arcade_detektif_ui/`.
> `misteri_arcade_design_system.md` (6,6 KB) + 3 layar `code.html`. Tersalin & diserapikan di sini.
> Untuk panduan **pemakaian** oleh agen, lihat `skill.md`.

## Overview

**MISTERI ARCADE** menggabungkan kenyamanan **16-bit arcade klasik** dengan **Neo-Brutalism** yang tegas.
Dibuat 100% untuk pemain pemula tanpa jargon teknis. Tiap permukaan terasa seperti **papan permainan fisik
di dalam bingkai indigo arcade**. Sudut tajam `0px`, border hitam `4px`, hard shadow `6px`, tombol
3D-pressable, feedback instan & menyenangkan.

**Stack target di proyek ini:** React Router + **TSX** + **Tailwind CSS v4**.

---

## Colors

Pasangan **bingkai indigo arcade** (`#1E1B4B`) di luar + **kanvas cream hangat** (`#FEF3C7`) di tengah,
**tinta pixel hitam** (`#090D16`), dan **aksen arcade kontras tinggi**. Selalu pasang `on-*` (warna teks)
dengan warna latar. Tidak ada gradient.

```yaml
colors:
  # frame & canvas
  deep-indigo: "#1E1B4B"
  on-deep-indigo: "#FFFFFF"
  warm-cream: "#FEF3C7"
  on-warm-cream: "#090D16"
  pixel-ink: "#090D16"
  on-pixel-ink: "#FFFFFF"
  # accents
  arcade-yellow: "#FACC15"
  on-arcade-yellow: "#090D16"
  stage-purple: "#7C3AED"
  on-stage-purple: "#FFFFFF"
  stage-blue: "#0284C7"
  on-stage-blue: "#090D16"
  stage-orange: "#EA580C"
  on-stage-orange: "#090D16"
  victory-mint: "#A7F3D0"
  on-victory-mint: "#090D16"
  clue-butter: "#FEF9C3"
  on-clue-butter: "#090D16"
  arcade-emerald: "#10B981"
  on-arcade-emerald: "#090D16"
  arcade-blue: "#3B82F6"
  on-arcade-blue: "#090D16"
  arcade-violet: "#8B5CF6"
  on-arcade-violet: "#090D16"
  arcade-red: "#EF4444"
  on-arcade-red: "#090D16"
  # surfaces
  surface: "#FFFFFF"
  on-surface: "#090D16"
  surface-muted: "#E5E1E6"
  on-surface-muted: "#313034"
  outline: "#090D16"
```

### Pemetaan Tailwind v4 (`@theme`)
```css
@theme {
  --color-deep-indigo: #1E1B4B;
  --color-warm-cream: #FEF3C7;
  --color-pixel-ink: #090D16;
  --color-arcade-yellow: #FACC15;
  --color-stage-purple: #7C3AED;
  --color-stage-blue: #0284C7;
  --color-stage-orange: #EA580C;
  --color-victory-mint: #A7F3D0;
  --color-clue-butter: #FEF9C3;
  --color-arcade-emerald: #10B981;
  --color-arcade-blue: #3B82F6;
  --color-arcade-violet: #8B5CF6;
  --color-arcade-red: #EF4444;
  --color-surface: #FFFFFF;
  --color-surface-muted: #E5E1E6;
  --color-outline: #090D16;
}
```

---

## Typography

Tiga-font hierarki arcade:
- **Press Start 2P** — judul game, label stage, skor, stamp pemenang (uppercase, `letterSpacing` kecil).
- **Plus Jakarta Sans** — cerita kasus, instruksi, body; ukuran besar & ramah; weight 500/800.
- **JetBrains Mono** — **khusus** input kode rahasia & nama berkas bukti; weight 700.

```yaml
typography:
  display-lg:        { fontFamily: "Press Start 2P", fontSize: 36px, fontWeight: 400, lineHeight: 48px, letterSpacing: 0.5px }
  display-lg-mobile: { fontFamily: "Press Start 2P", fontSize: 24px, fontWeight: 400, lineHeight: 34px, letterSpacing: 0.25px }
  headline-lg:       { fontFamily: "Press Start 2P", fontSize: 20px, fontWeight: 400, lineHeight: 30px, letterSpacing: 0.25px }
  headline-md:       { fontFamily: "Press Start 2P", fontSize: 14px, fontWeight: 400, lineHeight: 22px, letterSpacing: 0.25px }
  title-lg:          { fontFamily: "Plus Jakarta Sans", fontSize: 22px, fontWeight: 800, lineHeight: 28px, letterSpacing: -0.25px }
  title-md:          { fontFamily: "Plus Jakarta Sans", fontSize: 18px, fontWeight: 800, lineHeight: 24px, letterSpacing: 0px }
  body-lg:           { fontFamily: "Plus Jakarta Sans", fontSize: 16px, fontWeight: 500, lineHeight: 26px, letterSpacing: 0px }
  body-md:           { fontFamily: "Plus Jakarta Sans", fontSize: 14px, fontWeight: 500, lineHeight: 22px, letterSpacing: 0px }
  label-lg:          { fontFamily: "Press Start 2P", fontSize: 12px, fontWeight: 400, lineHeight: 18px, letterSpacing: 0.25px }
  label-sm:          { fontFamily: "Press Start 2P", fontSize: 10px, fontWeight: 400, lineHeight: 14px, letterSpacing: 0.25px }
  mono-md:           { fontFamily: "JetBrains Mono", fontSize: 14px, fontWeight: 700, lineHeight: 20px, letterSpacing: 0px }
```

Font CSS:
```css
@theme {
  --font-display: "Press Start 2P", ui-monospace, monospace;
  --font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SFMono-Regular", monospace;
}
```
Muat font via Google Fonts (`Press+Start+2P`, `Plus+Jakarta+Sans`, `JetBrains+Mono`).

---

## Layout & Spacing

Viewport = **bingkai indigo arcade** `#1E1B4B` (`24px`–`32px` padding desktop) di sekeliling **arena cream**
tengah `max-w-[1280px]` dengan **dot-grid** halus. Grid **8px**, micro-step `4px`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

---

## Elevation & Depth

**Tidak ada blur / ambient shadow.** Kedalaman **Neo-Brutalis + taktil**:
- Setiap card, modal, dialog, input: **`4px solid #090D16`** + **hard shadow `6px 6px 0 #090D16`**.
- Tombol 3D arcade utama: **`border-bottom: 6px solid #090D16`** yg turun `translateY(2px)` saat `:active`.
- Portret karakter, avatar, mahkota, amplop bukti: **inline pixel-art SVG** buatan sendiri — **bukan** font ikon/emoji.

```css
/* shadow */
box-shadow: 6px 6px 0 0 #090D16;
/* tombol */
border: 4px solid #090D16;
border-bottom-width: 6px;
```
```css
@theme { --shadow-chunky: 6px 6px 0 0 #090D16; --shadow-chunky-sm: 4px 4px 0 0 #090D16; }
```

---

## Shapes

**Sudut tajam `0px` di mana-mana** (card, tombol, badge, input, container). Tidak ada `border-radius > 0`.

```yaml
rounded: { none: 0px, DEFAULT: 0px, sm: 0px, md: 0px, lg: 0px, full: 0px }
```
```css
@theme { --radius-none:0px; --radius-sm:0px; --radius-md:0px; --radius-lg:0px; --radius-xl:0px; --radius-2xl:0px; --radius-3xl:0px; --radius-full:0px; }
```

---

## Motion & Micro-interaction

Feedback mekanis arcade. Tombol **turun instan 80ms** saat klik; modal **pop 150ms** tanpa ease-in-out "mengambang".

```yaml
motion:
  button-press: { duration: 80ms,  delay: 0ms, timingFunction: linear }
  modal-pop:    { duration: 150ms, delay: 0ms, timingFunction: "cubic-bezier(0.2, 0, 0, 1)" }
  live-blink:   { duration: 900ms, delay: 0ms, timingFunction: "steps(2, end)" }
```
- Hormati `prefers-reduced-motion` (matikan animasi non-esensial).
- Fokus terlihat (outline kontras) untuk keyboard.

---

## Voice & Content Strategy

- **Nada:** hangat, ceria, mengajak, **100% ramah pemula**.
- **Bahasa:** **Bahasa Indonesia saja.**
- **Terminologi KETAT — DILARANG jargon hacker** (`First Blood`, `CRUD`, `Server`, `Exploit`, `Flag`, dll).

| Pakai ini | BUKAN ini |
|-----------|-----------|
| **JUARA PERTAMA** | First Blood |
| **ATUR MISI** | CRUD / Admin CRUD |
| **AMPLOP BUKTI** | Attachment / Evidence file |
| **KODE RAHASIA** | Flag / secret code |
| Petunjuk | Clue (bila perlu, "Petunjuk") |
| Misi | Challenge (konteks detektif) |
| Papan kontrol / Ruang kontrol admin | Admin panel / server |

### Do & Don't
- ✅ `0px` sudut tajam di semua elemen.
- ✅ `4px solid #090D16` + hard `6px 6px 0 #090D16`.
- ✅ inline SVG **pixel-art** untuk karakter, avatar, mahkota, amplop bukti.
- ✅ warna + `on-*`, kontras AA, fokus, `aria-live`, keyboard.
- ❌ `border-radius > 0`, soft shadow, gradient, blur.
- ❌ emoji / font-ikon untuk karakter; ❌ istilah CTF teknis; ❌ bahasa selain Indonesia.

---

## Components

Di zip sumber, komponen dirujuk sebagai sticker-sheet `@components/*.html` di `components/`,
**tapi file-nya TIDAK disertakan** di `stitch_misteri_arcade_detektif_ui.zip`. Tersedia hanya
**3 layar** `code.html`. Implementasi di proyek ini = TSX + Tailwind mengikuti aturan di atas.

Dirujuk (tidak ada filenya di zip):
- **Button** `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

---

## Screens (dari zip)

| Layar | File | Catatan |
|-------|------|---------|
| **Arena Detektif Pemain** | `layar_1_arena_detektif_pemain/code.html` | Layar utama pemain (misi/petunjuk/bukti/kode rahasia) |
| **Pilih Detektifmu** | `layar_2_pilih_detektifmu/code.html` | Pemilih karakter detektif |
| **Ruang Kontrol Admin** | `layar_3_ruang_kontrol_admin/code.html` | ATUR MISI / admin |

---

## Aksesibilitas
Kontras AA; `on-*` eksplisit; fokus terlihat; keyboard; `aria-live` untuk notifikasi; `prefers-reduced-motion`;
mobile-first; tidak mengandalkan warna saja (pakai label + ikon SVG + pola).

## Sumber
- `stitch_misteri_arcade_detektif_ui.zip`
- `stitch_misteri_arcade_detektif_ui/misteri_arcade_design_system.md`
- `stitch_misteri_arcade_detektif_ui/{layar_1_arena_detektif_pemain,layar_2_pilih_detektifmu,layar_3_ruang_kontrol_admin}/code.html`
