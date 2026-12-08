import { promises as fs } from "node:fs";
import path from "node:path";
import { requireAdmin } from "@/lib/server/admin-auth";
import { json } from "@/lib/server/http";

export interface SolveRecord {
  caseId: number;
  playerName: string;
  avatarName: string;
  solvedAt: string;
  elapsedSec: number;
  waktu: string;
  points: number;
  isFirstBlood: boolean;
}

export interface ClosedCaseInfo {
  winnerName: string;
  waktu: string;
  solvedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  playerName: string;
  avatarName: string;
  totalSolved: number;
  totalPoints: number;
  firstBloods: number;
  totalTimeSec: number;
  totalWaktu: string;
  lastSolveAt: string;
}

export interface ArenaState {
  activeWave: 1 | 2;
  waveStartedAt: string;
  solves: SolveRecord[];
  closedCases: Record<number, ClosedCaseInfo>;
}

const CASE_META: Record<
  number,
  { wave: 1 | 2; answer: string; points: number; firstBloodCloses: boolean }
> = {
  1: { wave: 1, answer: "sija{braga_jam_1603}", points: 100, firstBloodCloses: false },
  2: { wave: 1, answer: "sija{dito_0215}", points: 100, firstBloodCloses: false },
  3: { wave: 1, answer: "sija{kode_web_404}", points: 150, firstBloodCloses: false },
  4: { wave: 2, answer: "sija{dalang_lapis_dua}", points: 250, firstBloodCloses: true },
  5: { wave: 2, answer: "sija{brankas_3_lapis}", points: 300, firstBloodCloses: true },
  6: { wave: 2, answer: "sija{rekening_hantu_88}", points: 300, firstBloodCloses: true },
};

const FIRST_BLOOD_BONUS = 50;
const STATE_FILE = path.join(process.cwd(), "data", "arena-state.json");

function formatDuration(sec: number): string {
  const safe = Math.max(1, Math.floor(sec));
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}m ${secs}d`;
}

async function readState(): Promise<ArenaState> {
  try {
    const raw = await fs.readFile(STATE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<ArenaState>;
    return {
      activeWave: parsed.activeWave === 2 ? 2 : 1,
      waveStartedAt:
        typeof parsed.waveStartedAt === "string"
          ? parsed.waveStartedAt
          : new Date().toISOString(),
      solves: Array.isArray(parsed.solves) ? parsed.solves : [],
      closedCases:
        parsed.closedCases && typeof parsed.closedCases === "object"
          ? parsed.closedCases
          : {},
    };
  } catch {
    return {
      activeWave: 1,
      waveStartedAt: new Date().toISOString(),
      solves: [],
      closedCases: {},
    };
  }
}

async function writeState(state: ArenaState): Promise<void> {
  await fs.mkdir(path.dirname(STATE_FILE), { recursive: true });
  await fs.writeFile(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
}

function buildLeaderboard(solves: SolveRecord[]): LeaderboardEntry[] {
  const map = new Map<
    string,
    {
      playerName: string;
      avatarName: string;
      cases: Set<number>;
      totalPoints: number;
      firstBloods: number;
      totalTimeSec: number;
      lastSolveAt: string;
    }
  >();

  for (const s of solves) {
    const key = s.playerName.trim().toUpperCase();
    let row = map.get(key);
    if (!row) {
      row = {
        playerName: key,
        avatarName: s.avatarName,
        cases: new Set(),
        totalPoints: 0,
        firstBloods: 0,
        totalTimeSec: 0,
        lastSolveAt: s.solvedAt,
      };
      map.set(key, row);
    }
    if (row.cases.has(s.caseId)) continue;
    row.cases.add(s.caseId);
    row.totalPoints += s.points;
    if (s.isFirstBlood) row.firstBloods += 1;
    row.totalTimeSec += s.elapsedSec;
    if (s.solvedAt > row.lastSolveAt) row.lastSolveAt = s.solvedAt;
    row.avatarName = s.avatarName || row.avatarName;
  }

  return Array.from(map.values())
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.cases.size !== a.cases.size) return b.cases.size - a.cases.size;
      if (a.totalTimeSec !== b.totalTimeSec) return a.totalTimeSec - b.totalTimeSec;
      return a.lastSolveAt.localeCompare(b.lastSolveAt);
    })
    .map((r, idx) => ({
      rank: idx + 1,
      playerName: r.playerName,
      avatarName: r.avatarName,
      totalSolved: r.cases.size,
      totalPoints: r.totalPoints,
      firstBloods: r.firstBloods,
      totalTimeSec: r.totalTimeSec,
      totalWaktu: formatDuration(r.totalTimeSec),
      lastSolveAt: r.lastSolveAt,
    }));
}

function publicPayload(state: ArenaState, includeLeaderboard = false) {
  return {
    activeWave: state.activeWave,
    waveStartedAt: state.waveStartedAt,
    solves: state.solves,
    closedCases: state.closedCases,
    ...(includeLeaderboard ? { leaderboard: buildLeaderboard(state.solves) } : {}),
  };
}

export async function loader({ request }: { request: Request }) {
  const state = await readState();
  const isAdmin = await requireAdmin(request);
  return json(publicPayload(state, isAdmin));
}

export async function action({ request }: { request: Request }) {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    action?: string;
    wave?: number;
    caseId?: number;
    playerName?: string;
    avatarName?: string;
    flag?: string;
  };

  const state = await readState();

  if (body.action === "set_wave") {
    if (!(await requireAdmin(request))) {
      return json({ error: "Akses admin diperlukan" }, { status: 401 });
    }
    if (body.wave !== 1 && body.wave !== 2) {
      return json({ error: "Wave tidak valid" }, { status: 400 });
    }
    state.activeWave = body.wave;
    state.waveStartedAt = new Date().toISOString();
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "reset_all") {
    if (!(await requireAdmin(request))) {
      return json({ error: "Akses admin diperlukan" }, { status: 401 });
    }
    const fresh: ArenaState = {
      activeWave: 1,
      waveStartedAt: new Date().toISOString(),
      solves: [],
      closedCases: {},
    };
    await writeState(fresh);
    return json({ ok: true, state: publicPayload(fresh, true) });
  }

  if (body.action === "solve") {
    const caseId = body.caseId;
    const meta = typeof caseId === "number" ? CASE_META[caseId] : undefined;
    if (!meta || typeof caseId !== "number") {
      return json({ ok: false, error: "Kasus tidak ditemukan" }, { status: 400 });
    }

    const playerName = (body.playerName ?? "DETEKTIF").trim().toUpperCase() || "DETEKTIF";
    const avatarName = (body.avatarName ?? "Detektif Rambut Ungu").trim();
    const submitted = (body.flag ?? "").trim().toLowerCase();

    if (meta.firstBloodCloses && state.closedCases[caseId]) {
      const closed = state.closedCases[caseId];
      return json({
        ok: false,
        closed: true,
        message: `Terlambat! Kasus ini sudah ditutup (First Blood oleh ${closed.winnerName}).`,
        state: publicPayload(state),
      });
    }

    if (submitted !== meta.answer) {
      return json({
        ok: false,
        message: "Kode belum tepat! Coba periksa kembali barang bukti.",
      });
    }

    const alreadyByPlayer = state.solves.some(
      (s) => s.caseId === caseId && s.playerName.toUpperCase() === playerName
    );
    if (alreadyByPlayer) {
      return json({
        ok: true,
        alreadySolved: true,
        isFirstBlood: false,
        message: "Kamu sudah memecahkan kasus ini sebelumnya.",
        state: publicPayload(state),
      });
    }

    const isFirstBlood = !state.solves.some((s) => s.caseId === caseId);
    const elapsedSec = Math.max(
      1,
      Math.floor((Date.now() - Date.parse(state.waveStartedAt)) / 1000)
    );
    const waktu = formatDuration(elapsedSec);
    const points = meta.points + (isFirstBlood ? FIRST_BLOOD_BONUS : 0);
    const solvedAt = new Date().toISOString();

    state.solves.push({
      caseId,
      playerName,
      avatarName,
      solvedAt,
      elapsedSec,
      waktu,
      points,
      isFirstBlood,
    });

    if (meta.firstBloodCloses) {
      state.closedCases[caseId] = {
        winnerName: playerName,
        waktu,
        solvedAt,
      };
    }

    await writeState(state);
    return json({
      ok: true,
      isFirstBlood,
      points,
      waktu,
      closedNow: meta.firstBloodCloses,
      state: publicPayload(state),
    });
  }

  return json({ error: "Aksi tidak dikenali" }, { status: 400 });
}
