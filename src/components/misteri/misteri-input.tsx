import type { InputHTMLAttributes, ReactNode } from "react";

/** Varian input MISTERI ARCADE. */
export type MisteriInputVariant = "input-field-text" | "input-field-icon";

export interface MisteriInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  variant?: MisteriInputVariant;
  label?: string;
  /** ikon kiri (inline SVG pixel-art kamu, bukan emoji/font-ikon) */
  icon?: ReactNode;
  className?: string;
  /** khusus KODE RAHASIA -> font mono */
  secret?: boolean;
}

/** Input field border 4px + hard shadow. `input-field-icon` = ada slot ikon kiri. */
export function MisteriInput({
  variant = "input-field-text",
  label,
  icon,
  className = "",
  secret = false,
  id,
  autoComplete = "off",
  spellCheck = false,
  ...props
}: MisteriInputProps) {
  const inputId = id ?? props.name;
  const field = (
    <input
      id={inputId}
      autoComplete={autoComplete}
      spellCheck={spellCheck}
      className={[
        "border-4 border-pixel-ink bg-surface px-3 py-2 text-on-surface",
        secret ? "font-mono font-bold" : "font-sans",
        "focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-pixel-ink",
        className,
      ].join(" ")}
      {...props}
    />
  );

  return (
    <label className="block text-sm font-bold text-on-surface" htmlFor={inputId}>
      {label && <span className="mb-1 block font-display text-xs">{label}</span>}
      {variant === "input-field-icon" ? (
        <span className="flex items-stretch gap-2">
          <span className="flex items-center border-4 border-r-0 border-pixel-ink bg-surface-muted px-2" aria-hidden="true">
            {icon}
          </span>
          {field}
        </span>
      ) : (
        field
      )}
    </label>
  );
}
