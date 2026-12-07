import { promises as fs } from "node:fs";
import path from "node:path";
import { json } from "@/lib/server/http";

export interface ArenaWinner {
  name: string;
  waktu: string;
  solvedAt: string;
}

export interface ArenaState {
  activeSession: 0 | 1 | 2 | 3;
  sessionStartedAt: string | null;
  winners: Record<number, ArenaWinner>;
}

const STATE_FILE = path.join(process.cwd(), "data", "arena-state.json");

const DEFAULT_STATE: ArenaState = {
  activeSession: 0,
  sessionStartedAt: null,
  winners: {},
};

async function readState(): Promise<ArenaState> {
  try {
    const raw = await fs.readFile(STATE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<ArenaState>;
    const active = parsed.activeSession;
    return {
      activeSession: active === 1 || active === 2 || active === 3 ? active : 0,
      sessionStartedAt: typeof parsed.sessionStartedAt === "string" ? parsed.sessionStartedAt : null,
      winners: parsed.winners && typeof parsed.winners === "object" ? parsed.winners : {},
    };
  } catch {
    return { ...DEFAULT_STATE, winners: {} };
  }
}

async function writeState(state: ArenaState): Promise<void> {
  await fs.mkdir(path.dirname(STATE_FILE), { recursive: true });
  await fs.writeFile(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
}

function formatDuration(startIso: string | null): string {
  if (!startIso) return "00m 15d";
  const diffSec = Math.max(1, Math.floor((Date.now() - Date.parse(startIso)) / 1000));
  const mins = String(Math.floor(diffSec / 60)).padStart(2, "0");
  const secs = String(diffSec % 60).padStart(2, "0");
  return `${mins}m ${secs}d`;
}

export async function loader() {
  const state = await readState();
  return json(state);
}

export async function action({ request }: { request: Request }) {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }
  const body = (await request.json().catch(() => ({}))) as {
    action?: string;
    session?: number;
    caseId?: number;
    playerName?: string;
  };

  const state = await readState();

  if (body.action === "set_session") {
    const s = body.session;
    if (s !== 0 && s !== 1 && s !== 2 && s !== 3) {
      return json({ error: "Sesi tidak valid" }, { status: 400 });
    }
    state.activeSession = s;
    state.sessionStartedAt = s === 0 ? null : new Date().toISOString();
    await writeState(state);
    return json({ ok: true, state });
  }

  if (body.action === "reset_all") {
    const fresh: ArenaState = {
      activeSession: 0,
      sessionStartedAt: null,
      winners: {},
    };
    await writeState(fresh);
    return json({ ok: true, state: fresh });
  }

  if (body.action === "solve") {
    const caseId = body.caseId;
    const playerName = (body.playerName ?? "DETEKTIF").trim() || "DETEKTIF";
    if (caseId !== 1 && caseId !== 2 && caseId !== 3) {
      return json({ error: "Kasus tidak valid" }, { status: 400 });
    }
    if (state.winners[caseId]) {
      return json({ ok: true, firstBlood: false, state });
    }
    state.winners[caseId] = {
      name: playerName.toUpperCase(),
      waktu: formatDuration(state.sessionStartedAt),
      solvedAt: new Date().toISOString(),
    };
    await writeState(state);
    return json({ ok: true, firstBlood: true, state });
  }

  return json({ error: "Aksi tidak dikenali" }, { status: 400 });
}
