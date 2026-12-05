import type { ElementType, ReactNode } from "react";

/** Varian tipografi MISTERI ARCADE. */
export type MisteriTypographyVariant =
  | "typography-display"
  | "typography-body"
  | "typography-label";

const MAP: Record<MisteriTypographyVariant, { as: ElementType; cls: string }> = {
  "typography-display": { as: "h1", cls: "font-display text-2xl md:text-4xl" },
  "typography-body": { as: "p", cls: "font-sans text-sm" },
  "typography-label": { as: "span", cls: "font-display text-xs uppercase" },
};

export interface MisteriTypographyProps {
  variant?: MisteriTypographyVariant;
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}

/** Wrapper tipografi: display (Press Start 2P), body (Jakarta), label. */
export function MisteriTypography({
  variant = "typography-body",
  as,
  className = "",
  children,
}: MisteriTypographyProps) {
  const cfg = MAP[variant];
  const Tag = (as ?? cfg.as) as ElementType;
  return <Tag className={`${cfg.cls} ${className}`.trim()}>{children}</Tag>;
}
