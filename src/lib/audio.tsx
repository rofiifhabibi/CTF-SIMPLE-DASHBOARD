// Web Audio API — suara keras "solve"/"first blood" tanpa file audio.
// Unlock audio pada klik pertama (persyaratan browser). Mute + volume lokal.

const MUTE_KEY = "ctf_mute";
const VOL_KEY = "ctf_volume";
const UNLOCKED_KEY = "ctf_audio_unlocked";

let ctx: AudioContext | null = null;
let unlocked = false;
let bgmTimer: number | null = null;
let bgmStep = 0;

const BGM_NOTES = [
  { bass: 110.0, lead: 329.63 }, // A2 + E4
  { bass: 0, lead: 392.0 },      // G4
  { bass: 130.81, lead: 440.0 }, // C3 + A4
  { bass: 0, lead: 392.0 },      // G4
  { bass: 146.83, lead: 493.88 },// D3 + B4
  { bass: 0, lead: 440.0 },      // A4
  { bass: 123.47, lead: 329.63 },// B2 + E4
  { bass: 0, lead: 293.66 },     // D4
];

export function isBrowser() {
  return typeof window !== "undefined";
}

export function getMuted(): boolean {
  if (!isBrowser()) return false;
  return window.localStorage.getItem(MUTE_KEY) === "1";
}
export function setMuted(m: boolean) {
  if (!isBrowser()) return;
  window.localStorage.setItem(MUTE_KEY, m ? "1" : "0");
  if (m) stopBgm();
  else startBgm();
}

export function getVolume(): number {
  if (!isBrowser()) return 0.9;
  const v = Number.parseFloat(window.localStorage.getItem(VOL_KEY) ?? "0.9");
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.9;
}
export function setVolume(v: number) {
  if (!isBrowser()) return;
  window.localStorage.setItem(VOL_KEY, String(Math.min(1, Math.max(0, v))));
}

export function isAudioUnlocked(): boolean {
  if (!isBrowser()) return false;
  return unlocked || window.localStorage.getItem(UNLOCKED_KEY) === "1";
}

function ensureCtx(): AudioContext | null {
  if (!isBrowser()) return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

/** Unlock audio; panggil dari handler klik pertama. */
export async function unlockAudio(): Promise<boolean> {
  const c = ensureCtx();
  if (!c) return false;
  try {
    if (c.state === "suspended") await c.resume();
    // tick sunyi untuk memuaskan autoplay policy
    const osc = c.createOscillator();
    const gain = c.createGain();
    gain.gain.value = 0;
    osc.connect(gain).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.01);
    unlocked = true;
    window.localStorage.setItem(UNLOCKED_KEY, "1");
    if (!getMuted()) startBgm();
    return true;
  } catch {
    return false;
  }
}

interface ToneOpts {
  freq: number;
  start: number; // detik offset
  dur: number;
  type?: OscillatorType;
  gain?: number;
}

function tone(c: AudioContext, master: GainNode, opts: ToneOpts) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.value = opts.freq;
  const t0 = c.currentTime + opts.start;
  const peak = opts.gain ?? 0.8;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + opts.dur + 0.02);
}

/** Suara keras "solve". loud=true untuk first blood (lebih keras + efek ekstra). */
export function playSolve(loud = false) {
  if (!isBrowser() || getMuted()) return;
  const c = ensureCtx();
  if (!c) return;
  if (c.state === "suspended") void c.resume();

  const vol = getVolume();
  const master = c.createGain();
  // keras! (tetap di bawah clipping)
  master.gain.value = loud ? Math.min(1, vol * 1.0) : Math.min(1, vol * 0.85);
  master.connect(c.destination);

  if (loud) {
    // First blood: arpeggio naik + nada rendah + bell
    tone(c, master, { freq: 130, start: 0, dur: 0.25, type: "sawtooth", gain: 0.5 });
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => tone(c, master, { freq: f, start: 0.05 + i * 0.08, dur: 0.35, type: "triangle", gain: 0.85 }));
    tone(c, master, { freq: 1567.98, start: 0.45, dur: 0.5, type: "sine", gain: 0.9 });
    tone(c, master, { freq: 2093, start: 0.5, dur: 0.45, type: "sine", gain: 0.7 });
  } else {
    // Solve: dua nada ceria
    tone(c, master, { freq: 659.25, start: 0, dur: 0.18, type: "square", gain: 0.6 });
    tone(c, master, { freq: 987.77, start: 0.12, dur: 0.3, type: "triangle", gain: 0.8 });
  }
}

/** Suara notifikasi umum (challenge_updated / clue_added). */
export function playNotice() {
  if (!isBrowser() || getMuted()) return;
  const c = ensureCtx();
  if (!c) return;
  if (c.state === "suspended") void c.resume();
  const master = c.createGain();
  master.gain.value = Math.min(1, getVolume() * 0.5);
  master.connect(c.destination);
  tone(c, master, { freq: 880, start: 0, dur: 0.12, type: "sine", gain: 0.5 });
  tone(c, master, { freq: 1174.66, start: 0.1, dur: 0.18, type: "sine", gain: 0.5 });
}

function withMaster(volScale: number, fn: (c: AudioContext, master: GainNode) => void) {
  if (!isBrowser() || getMuted()) return;
  const c = ensureCtx();
  if (!c) return;
  if (c.state === "suspended") void c.resume();
  const master = c.createGain();
  master.gain.value = Math.min(1, getVolume() * volScale);
  master.connect(c.destination);
  fn(c, master);
}

/** Suara klik tombol arcade singkat. */
export function playClick() {
  withMaster(0.4, (c, master) => {
    tone(c, master, { freq: 720, start: 0, dur: 0.05, type: "square", gain: 0.45 });
  });
}

/** Suara blip dialog ala game detektif retro saat Inspektur Piksel bercerita. */
export function playTalkBlip() {
  withMaster(0.45, (c, master) => {
    tone(c, master, { freq: 440, start: 0, dur: 0.045, type: "square", gain: 0.4 });
    tone(c, master, { freq: 587.33, start: 0.04, dur: 0.055, type: "triangle", gain: 0.45 });
  });
}

/** Suara membuka amplop bukti kasus. */
export function playEnvelope() {
  withMaster(0.5, (c, master) => {
    tone(c, master, { freq: 392, start: 0, dur: 0.08, type: "triangle", gain: 0.5 });
    tone(c, master, { freq: 523.25, start: 0.06, dur: 0.09, type: "triangle", gain: 0.55 });
    tone(c, master, { freq: 659.25, start: 0.12, dur: 0.14, type: "sine", gain: 0.6 });
  });
}

/** Suara buzzer saat kode rahasia salah. */
export function playWrong() {
  withMaster(0.55, (c, master) => {
    tone(c, master, { freq: 220, start: 0, dur: 0.14, type: "sawtooth", gain: 0.55 });
    tone(c, master, { freq: 165, start: 0.12, dur: 0.22, type: "sawtooth", gain: 0.6 });
  });
}

/** Mulai backsound misteri detektif pelan di background. */
export function startBgm() {
  if (!isBrowser() || getMuted() || bgmTimer !== null) return;
  const c = ensureCtx();
  if (!c) return;
  if (c.state === "suspended") void c.resume();

  bgmTimer = window.setInterval(() => {
    if (getMuted()) {
      stopBgm();
      return;
    }
    const ctxNow = ensureCtx();
    if (!ctxNow || ctxNow.state !== "running") return;
    const step = BGM_NOTES[bgmStep % BGM_NOTES.length];
    bgmStep += 1;

    const master = ctxNow.createGain();
    master.gain.value = Math.min(0.18, getVolume() * 0.16);
    master.connect(ctxNow.destination);

    if (step.bass > 0) {
      tone(ctxNow, master, { freq: step.bass, start: 0, dur: 0.42, type: "triangle", gain: 0.45 });
    }
    tone(ctxNow, master, { freq: step.lead, start: 0.02, dur: 0.28, type: "sine", gain: 0.3 });
  }, 460);
}

/** Hentikan backsound. */
export function stopBgm() {
  if (bgmTimer !== null && isBrowser()) {
    window.clearInterval(bgmTimer);
    bgmTimer = null;
  }
}
