import type { HTMLAttributes, ReactNode } from "react";

/** Varian kartu MISTERI ARCADE. */
export type MisteriCardVariant = "card-elevated" | "card-action" | "card-interactive" | "card-interactive-2";

const VARIANT: Record<MisteriCardVariant, string> = {
  "card-elevated": "bg-surface shadow-chunky",
  "card-action": "bg-surface shadow-chunky active:translate-y-[2px] active:shadow-chunky-sm",
  "card-interactive": "bg-surface shadow-chunky transition-transform duration-[80ms] hover:-translate-y-1",
  "card-interactive-2": "bg-clue-butter shadow-chunky transition-transform duration-[80ms] hover:-translate-y-1",
};

export interface MisteriCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: MisteriCardVariant;
  children?: ReactNode;
}

/** Kartu Neo-Brutalist: border 4px + hard shadow, sudut 0px. */
export function MisteriCard({ variant = "card-elevated", className = "", children, ...props }: MisteriCardProps) {
  return (
    <div className={`border-4 border-pixel-ink p-4 ${VARIANT[variant]} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
