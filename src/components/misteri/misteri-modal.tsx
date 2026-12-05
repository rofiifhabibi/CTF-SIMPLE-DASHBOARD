import { useEffect, type ReactNode } from "react";

/** Varian modal MISTERI ARCADE. */
export type MisteriModalVariant = "modal-standard" | "modal-alert" | "modal-drawer";

export interface MisteriModalProps {
  open: boolean;
  onClose: () => void;
  variant?: MisteriModalVariant;
  title?: string;
  children?: ReactNode;
  /** label tombol tutup; default "Tutup" */
  closeLabel?: string;
}

const BOX: Record<MisteriModalVariant, string> = {
  "modal-standard": "border-4 border-pixel-ink bg-surface p-6 shadow-chunky",
  "modal-alert": "border-4 border-pixel-ink bg-arcade-yellow p-6 shadow-chunky",
  "modal-drawer": "border-4 border-pixel-ink bg-surface p-6 shadow-chunky h-full w-80",
};

/** Modal pop 150ms. modal-alert = peringatan; modal-drawer = panel samping. */
export function MisteriModal({
  open,
  onClose,
  variant = "modal-standard",
  title,
  children,
  closeLabel = "Tutup",
}: MisteriModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const drawer = variant === "modal-drawer";
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={
        drawer
          ? "fixed inset-0 z-50 flex justify-end bg-pixel-ink/50"
          : "fixed inset-0 z-50 flex items-center justify-center bg-pixel-ink/50 p-4"
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`${BOX[variant]} animate-modal-pop`.trim()}>
        {title && <h2 className="mb-4 font-display text-base">{title}</h2>}
        <div className="font-sans text-sm text-on-surface">{children}</div>
        <div className="mt-6">
          <button
            type="button"
            onClick={onClose}
            className="arcade-btn-3d border-4 border-pixel-ink bg-surface px-4 py-2 font-display text-xs active:translate-y-[2px]"
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
