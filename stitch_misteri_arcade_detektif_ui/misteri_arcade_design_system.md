---
name: "Misteri Arcade Design System"
description: "16-Bit Pixel Arcade meets Neo-Brutalism design system for MISTERI ARCADE, a beginner-friendly detective puzzle game."
---

## Overview

**MISTERI ARCADE** combines the nostalgic, tactile joy of classic 16-bit arcade cabinets with bold, unmistakable Neo-Brutalist clarity. Designed 100% for everyday players with zero technical jargon, every surface looks like a physical board game encased in an indigo arcade frame. Crisp `4px` black borders, hard `6px` drop shadows, and chunky 3D-pressable buttons make every interaction feel playful, immediate, and rewarding.

## Colors

The palette pairs a deep arcade cabinet indigo outer frame (`#1E1B4B`) with a warm game-board cream canvas (`#FEF3C7`), anchored by pitch-black pixel ink (`#090D16`) and high-contrast arcade accents for stages, clues, and victory states.

```yaml
colors:
  deep-indigo: "#1E1B4B"
  on-deep-indigo: "#FFFFFF"
  warm-cream: "#FEF3C7"
  on-warm-cream: "#090D16"
  pixel-ink: "#090D16"
  on-pixel-ink: "#FFFFFF"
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
  surface: "#FFFFFF"
  on-surface: "#090D16"
  surface-muted: "#E5E1E6"
  on-surface-muted: "#313034"
  outline: "#090D16"
```

## Typography

A three-font arcade hierarchy: **Press Start 2P** for game logos, stage labels, scores, and winner stamps; **Plus Jakarta Sans** at generous sizes for approachable case stories and instructions; and **JetBrains Mono** exclusively for secret code inputs and evidence filenames.

```yaml
typography:
  display-lg:
    fontFamily: "Press Start 2P"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 48px
    letterSpacing: 0.5px
  display-lg-mobile:
    fontFamily: "Press Start 2P"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 0.25px
  headline-lg:
    fontFamily: "Press Start 2P"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0.25px
  headline-md:
    fontFamily: "Press Start 2P"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.25px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 28px
    letterSpacing: -0.25px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 800
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Press Start 2P"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Press Start 2P"
    fontSize: 10px
    fontWeight: 400
    lineHeight: 14px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The outer viewport acts as a deep-indigo arcade cabinet frame (`24px`–`32px` padding on desktop) surrounding the centered warm-cream board game arena (`max-w-[1280px]`) patterned with a subtle dot grid. All spacing follows an `8px` base unit (`4px` micro-step).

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

## Elevation & Depth

No soft blurs or ambient drop shadows. Depth is strictly Neo-Brutalist and tactile:
- Every card, modal, dialog box, and input field uses a crisp `4px solid #090D16` border paired with a hard offset shadow (`6px 6px 0px #090D16`).
- Primary 3D arcade buttons feature a thick `border-bottom: 6px solid #090D16` that depresses on `:active` (`translate-y-[2px]`).
- All character portraits, avatars, crowns, and evidence envelopes must be custom inline pixel-art SVGs—never generic icon fonts or emojis.

## Shapes

Strictly sharp `0px` corners across every container, card, button, badge, and input field (`border-radius: 0px` everywhere).

```yaml
rounded:
  none: 0px
  DEFAULT: 0px
  sm: 0px
  md: 0px
  lg: 0px
  full: 0px
```

## Motion & Micro-interaction

Crisp, mechanical arcade feedback. Interactive buttons depress instantly (`80ms`) on click; modals pop in cleanly (`150ms`) without floaty ease-in-out curves.

```yaml
motion:
  button-press:
    duration: 80ms
    delay: 0ms
    timingFunction: linear
  modal-pop:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  live-blink:
    duration: 900ms
    delay: 0ms
    timingFunction: steps(2, end)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, playful, encouraging, and 100% accessible to beginners.
- **Language:** Indonesian only.
- **Terminology (Strict):** Never use technical hacker jargon (*"First Blood"*, *"CRUD"*, *"Server"*, *"Exploit"*, *"Flag"*). Always use: **"JUARA PERTAMA"**, **"ATUR MISI"**, **"AMPLOP BUKTI"**, and **"KODE RAHASIA"**.
- **Do's and Don'ts:**
  - DO use `0px` sharp corners on every element.
  - DO use `4px solid #090D16` borders and `6px 6px 0px #090D16` hard shadows.
  - DO use inline SVG pixel-art for all game characters, avatars, crowns, and evidence envelopes.
  - DON'T use `border-radius > 0`, soft shadows, gradients, or technical CTF terms.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
