// Ikon kartun pastel BUATAN SENDIRI (inline SVG, tanpa library eksternal,
// tanpa emoticon/emoji). Menggantikan emoticon. `currentColor`, `aria-hidden`
// (atau `title` untuk ikon bermakna). Gaya line + sedikit fill, sudut halus.

import type { ReactNode } from "react";

export interface IconProps {
  size?: number;
  className?: string;
  title?: string; // kalau diisi, ikon bermakna (bukan aria-hidden)
  strokeWidth?: number;
}

function Svg({
  size = 20,
  className,
  title,
  strokeWidth = 1.8,
  children,
  fill = "none",
}: IconProps & { children: ReactNode; fill?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/** tetes darah first blood (buatan sendiri). */
export function BloodDrop(p: IconProps) {
  return (
    <Svg {...p} fill="currentColor" strokeWidth={1.4}>
      <path d="M12 3.2C12 3.2 6 9.4 6 14a6 6 0 0 0 12 0c0-4.6-6-10.8-6-10.8Z" />
      <path d="M9.2 14.4a2.8 2.8 0 0 0 2.6 2.6" stroke="rgba(255,255,255,0.65)" fill="none" />
    </Svg>
  );
}

/** confetti rayakan. */
export function Confetti(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 16l3-3 4 4-3 3a2.1 2.1 0 0 1-4-4Z" />
      <path d="M11 5l8 8" />
      <path d="M14 4l1.5-1.5M18 8l1.5-1.5M9 9l-1.5-1.5" />
      <rect x="15.5" y="3.5" width="2" height="2" rx="0.4" fill="currentColor" stroke="none" />
      <rect x="19" y="11" width="2" height="2" rx="0.4" fill="currentColor" stroke="none" />
      <rect x="6" y="6" width="2" height="2" rx="0.4" fill="currentColor" stroke="none" />
    </Svg>
  );
}

/** salah -> silang dalam lingkaran. */
export function Wrong(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </Svg>
  );
}

/** centang dalam lingkaran. */
export function CheckCircle(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.2 12.4l2.6 2.6 5-5.4" />
    </Svg>
  );
}

/** paperclip. */
export function Paperclip(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9 12.5l5-5a3 3 0 1 1 4.2 4.2l-6.4 6.4a4.5 4.5 0 0 1-6.4-6.4l6.6-6.6" />
    </Svg>
  );
}

/** roket. */
export function Rocket(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 15c-1 1.5-1.5 3.5-2 5 1.5-.5 3.5-1 5-2" />
      <path d="M14.5 4.5c2.5-1 5-1 5-1s0 2.5-1 5l-4.5 4.5-4-4 4.5-4.5Z" />
      <path d="M9.5 14.5l-3 3M11 9.5l3 3" />
      <circle cx="15.5" cy="8.5" r="1.3" />
    </Svg>
  );
}

/** bohlam. */
export function Bulb(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" />
    </Svg>
  );
}

/** trofi. */
export function Trophy(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" />
      <path d="M7 5H4v1a3 3 0 0 0 3 3M17 5h3v1a3 3 0 0 1-3 3" />
      <path d="M12 13v3M9 20h6M10 16h4v4h-4z" />
    </Svg>
  );
}

/** medali juara. */
export function Medal(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="15" r="5" />
      <path d="M9 10L7 3h10l-2 7" />
      <path d="M12 13.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3.9-1.8Z" fill="currentColor" stroke="none" />
    </Svg>
  );
}

/** target. */
export function Target(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

/** potongan puzzle. */
export function Puzzle(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9 4h6v2a2 2 0 1 0 4 0V4h1a1 1 0 0 1 1 1v5h-2a2 2 0 1 0 0 4h2v5a1 1 0 0 1-1 1h-5v-2a2 2 0 1 0-4 0v2H5a1 1 0 0 1-1-1v-5h2a2 2 0 1 0 0-4H4V5a1 1 0 0 1 1-1h4Z" transform="scale(0.92) translate(1,1)" />
    </Svg>
  );
}

/** gembok. */
export function Lock(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Svg>
  );
}

/** kunci inggris + obeng. */
export function Wrench(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M14.5 6.5a4 4 0 0 0 5 5L11 20a2.1 2.1 0 0 1-3-3l8.5-8.5a4 4 0 0 0-5 5l-7 7" />
      <path d="M5 19l2-2" />
    </Svg>
  );
}

/** attachment. */
export function AttachmentIcon(p: IconProps) { return <Paperclip {...p} />; }

/** dokumen. */
export function Note(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6 3h8l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
      <path d="M14 3v4h4M8 12h8M8 16h6" />
    </Svg>
  );
}

/** siaran/feed. */
export function Signal(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 18v-3M10 18v-7M15 18v-5M20 18V6" />
      <circle cx="20" cy="4" r="1.4" fill="currentColor" stroke="none" />
    </Svg>
  );
}

/** speaker nyala. */
export function Speaker(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 9v6h3l5 4V5L7 9H4Z" />
      <path d="M16 8.5a4 4 0 0 1 0 7M18.5 6a7 7 0 0 1 0 12" />
    </Svg>
  );
}

/** speaker mati. */
export function SpeakerMuted(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 9v6h3l5 4V5L7 9H4Z" />
      <path d="M16 9l5 6M21 9l-5 6" />
    </Svg>
  );
}

/** unduh. */
export function ArrowDown(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
    </Svg>
  );
}

/** tambah. */
export function Plus(p: IconProps) {
  return (
    <Svg {...p} strokeWidth={2}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

/** tutup. */
export function X(p: IconProps) {
  return (
    <Svg {...p} strokeWidth={2}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  );
}

/** kembali. */
export function ArrowLeft(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Svg>
  );
}

/** -> masuk. */
export function ArrowRight(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}
