"use client";

// Fitur Tour: panduan interaktif (onboarding) kartun pastel, IKON BUATAN
// SENDIRI (tanpa emoticon/emoji, tanpa library eksternal). Spotlight target
// via `data-tour="id"`, tooltip, keyboard, aria, prefers-reduced-motion.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle, X } from "@/components/icons";

export interface TourStep {
  id: string;
  target: string; // selector, mis. `[data-tour="challenges"]` atau "#id"; kosong = tengah
  title: string;
  content: string;
  placement?: "top" | "bottom" | "left" | "right" | "center";
}

interface Rect { top: number; left: number; width: number; height: number; }

export function Tour({ steps, open, onClose }: { steps: TourStep[]; open: boolean; onClose: (completed: boolean) => void }) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const step = steps[index];
  const total = steps.length;

  const recompute = useCallback(() => {
    if (!step || !step.target) { setRect(null); return; }
    const el = document.querySelector(step.target);
    if (!el) { setRect(null); return; }
    const r = el.getBoundingClientRect();
    setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
  }, [step]);

  // reset saat buka
  useEffect(() => { if (open) setIndex(0); }, [open]);

  // scroll target ke tengah + recompute
  useLayoutEffect(() => {
    if (!open || !step) return;
    if (step.target) {
      const el = document.querySelector(step.target);
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    recompute();
    const t = setTimeout(recompute, 250);
    return () => clearTimeout(t);
  }, [open, step, recompute]);

  useEffect(() => {
    if (!open) return;
    const onResize = () => recompute();
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
    };
  }, [open, recompute]);

  const next = useCallback(() => {
    setIndex((i) => {
      if (i + 1 >= total) { onClose(true); return i; }
      return i + 1;
    });
  }, [total, onClose]);
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const skip = useCallback(() => onClose(false), [onClose]);

  // keyboard
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { e.preventDefault(); skip(); }
      else if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, next, prev, skip]);

  // fokus tooltip
  useEffect(() => { if (open) tooltipRef.current?.focus(); }, [open, index]);

  if (!open || !step) return null;

  const pad = 8;
  const spot = rect
    ? { top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }
    : null;

  // posisi tooltip
  const tt = computeTooltip(spot, step.placement ?? "bottom");

  return (
    <div className="fixed inset-0 z-[100]" role="presentation">
      {/* overlay + spotlight */}
      {spot ? (
        <>
          <div className="absolute inset-0" onClick={skip} style={{ background: "transparent" }} />
          <div
            className="pointer-events-none absolute rounded-2xl transition-all duration-200"
            style={{
              top: spot.top, left: spot.left, width: spot.width, height: spot.height,
              boxShadow: "0 0 0 9999px rgba(45,45,45,0.55)",
              outline: "3px solid var(--color-coral)",
              outlineOffset: 0,
            }}
          />
        </>
      ) : (
        <div className="absolute inset-0" onClick={skip} style={{ background: "rgba(45,45,45,0.55)" }} />
      )}

      {/* tooltip */}
      <div
        ref={tooltipRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`tour-title-${step.id}`}
        aria-describedby={`tour-body-${step.id}`}
        tabIndex={-1}
        className="absolute w-[min(20rem,calc(100vw-2rem))] rounded-3xl border-2 border-ink/10 bg-paper p-4 shadow-chunky animate-pop"
        style={{ top: tt.top, left: tt.left }}
      >
        <button
          onClick={skip}
          aria-label="Tutup tour"
          className="absolute right-3 top-3 rounded-full p-1 text-ink-soft hover:bg-black/5"
        >
          <X size={16} />
        </button>

        <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">Langkah {index + 1} / {total}</p>
        <h3 id={`tour-title-${step.id}`} className="mt-1 pr-6 font-display text-lg font-bold text-ink">{step.title}</h3>
        <p id={`tour-body-${step.id}`} className="mt-1 text-sm text-ink-soft">{step.content}</p>

        {/* progress dots */}
        <div className="mt-3 flex items-center gap-1.5" aria-hidden>
          {steps.map((_, i) => (
            <span key={i} className={`h-2 w-2 rounded-full ${i === index ? "bg-coral" : "bg-ink/15"}`} />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button onClick={skip} className="rounded-xl px-3 py-1.5 text-sm font-bold text-ink-soft hover:bg-black/5">Lewati</button>
          <div className="flex items-center gap-2">
            <button
              onClick={prev}
              disabled={index === 0}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-ink/15 bg-paper px-3 py-1.5 text-sm font-bold text-ink shadow-chunky-sm hover:opacity-90 disabled:opacity-40"
            >
              <ArrowLeft size={15} /> Kembali
            </button>
            {index + 1 >= total ? (
              <button onClick={next} className="inline-flex items-center gap-1 rounded-xl border-2 border-ink/20 bg-mint px-3 py-1.5 text-sm font-bold text-ink shadow-chunky-sm hover:opacity-90">
                <CheckCircle size={15} /> Selesai
              </button>
            ) : (
              <button onClick={next} className="inline-flex items-center gap-1 rounded-xl border-2 border-ink/20 bg-coral px-3 py-1.5 text-sm font-bold text-white shadow-chunky-sm hover:opacity-90">
                Lanjut <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function computeTooltip(spot: Rect | null, placement: string) {
  const margin = 12;
  const ttW = 320, ttH = 220;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1024;
  const vh = typeof window !== "undefined" ? window.innerHeight : 768;
  if (!spot || placement === "center") {
    return { top: Math.max(margin, vh / 2 - ttH / 2), left: Math.max(margin, vw / 2 - ttW / 2) };
  }
  let top = spot.top + spot.height + margin;
  let left = spot.left;
  if (placement === "top") top = spot.top - ttH - margin;
  if (placement === "left") { top = spot.top; left = spot.left - ttW - margin; }
  if (placement === "right") { top = spot.top; left = spot.left + spot.width + margin; }
  // clamp ke viewport
  left = Math.min(Math.max(margin, left), vw - ttW - margin);
  top = Math.min(Math.max(margin, top), vh - ttH - margin);
  return { top, left };
}

/** Tombol restart tour. */
export function TourButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-2xl border-2 border-ink/10 bg-paper px-3 py-2 text-sm font-bold text-ink shadow-chunky-sm hover:opacity-90"
      title="Putar ulang tour"
    >
      <ArrowRight size={16} /> Tur
    </button>
  );
}
