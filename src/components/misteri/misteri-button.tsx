import type { ButtonHTMLAttributes, ReactNode } from "react";

/** Varian tombol sesuai design system MISTERI ARCADE. */
export type MisteriButtonVariant = "button-primary" | "button-icon" | "button-with-icon";

const BASE =
  "arcade-btn-3d inline-flex items-center justify-center gap-2 border-4 border-pixel-ink px-4 py-2 font-display " +
  "text-xs transition-transform duration-[80ms] ease-linear active:translate-y-[2px] active:border-b-4 " +
  "focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-pixel-ink disabled:cursor-not-allowed";

const VARIANT: Record<MisteriButtonVariant, string> = {
  // tombol 3D utama
  "button-primary": "bg-arcade-yellow text-on-arcade-yellow px-4 py-2 text-sm",
  // tombol ikon kotak
  "button-icon": "bg-arcade-yellow text-on-arcade-yellow p-2",
  // tombol dengan ikon + teks
  "button-with-icon": "bg-arcade-yellow text-on-arcade-yellow px-2 py-2",
};

export interface MisteriButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: MisteriButtonVariant;
  /** warna latar; default arcade-yellow. Pasang `text-on-*` otomatis tidak, set `tone`. */
  tone?: "arcade-yellow" | "stage-purple" | "arcade-red" | "surface" | "surface-muted" | "victory-mint" | "stage-blue";
  children?: ReactNode;
}

const TONE: Record<NonNullable<MisteriButtonProps["tone"]>, string> = {
  "arcade-yellow": "bg-arcade-yellow text-on-arcade-yellow",
  "stage-purple": "bg-stage-purple text-on-stage-purple",
  "arcade-red": "bg-arcade-red text-on-arcade-red",
  surface: "bg-surface text-on-surface",
  "surface-muted": "bg-surface-muted text-on-surface-muted",
  "victory-mint": "bg-victory-mint text-on-victory-mint",
  "stage-blue": "bg-stage-blue text-on-stage-blue",
};

/** Tombol 3D arcade. */
export function MisteriButton({
  variant = "button-primary",
  tone,
  className = "",
  type = "button",
  children,
  ...props
}: MisteriButtonProps) {
  const toneCls = tone ? TONE[tone] : "";
  // kalau tone diset, buang warna default dari VARIANT agar tidak bentrok
  const variantCls = tone
    ? VARIANT[variant].replace(/bg-[a-z-]+ text-on-[a-z-]+/, "").trim()
    : VARIANT[variant];
  return (
    <button type={type} className={`${BASE} ${variantCls} ${toneCls} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
