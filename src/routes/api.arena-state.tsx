import { promises as fs } from "node:fs";
import path from "node:path";
import { requireAdmin } from "@/lib/server/admin-auth";
import { json } from "@/lib/server/http";
import { CASES as DEFAULT_CASES, type CaseAttachment, type CaseItem } from "@/misteri-screens/cases-data";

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
  activeWave: number;
  waves: number[];
  finalWave: number;
  waveStartedAt: string;
  solves: SolveRecord[];
  closedCases: Record<number, ClosedCaseInfo>;
  blacklistedPlayers: string[];
  cases: CaseItem[];
  answers: Record<number, string>;
}

const DEFAULT_ANSWERS: Record<number, string> = {
  1: "sija{braga_jam_1603}",
  2: "sija{dito_0215}",
  3: "sija{kode_web_404}",
  4: "sija{dalang_lapis_dua}",
  5: "sija{brankas_3_lapis}",
  6: "sija{rekening_hantu_88}",
};

const FIRST_BLOOD_BONUS = 50;
const FINAL_WAVE_MAX_CASES = 3;
const STATE_FILE = path.join(process.cwd(), "data", "arena-state.json");

function formatDuration(sec: number): string {
  const safe = Math.max(1, Math.floor(sec));
  const mins = String(Math.floor(safe / 60)).padStart(2, "0");
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}m ${secs}d`;
}

function normalizeAttachments(raw?: unknown): CaseAttachment[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned: CaseAttachment[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Partial<CaseAttachment>;
    if (typeof obj.filename === "string" && obj.filename.trim() && typeof obj.url === "string" && obj.url.trim()) {
      cleaned.push({
        filename: obj.filename.trim(),
        url: obj.url.trim(),
        openUrl: typeof obj.openUrl === "string" && obj.openUrl.trim() ? obj.openUrl.trim() : undefined,
        isImage: Boolean(obj.isImage),
      });
    }
  }
  return cleaned;
}

function cloneDefaultCases(): CaseItem[] {
  return DEFAULT_CASES.map((c) => ({
    ...c,
    showStory: c.showStory !== false,
    showClue: c.showClue !== false,
    briefingPiksel: [...c.briefingPiksel],
  }));
}

async function readState(): Promise<ArenaState> {
  try {
    const raw = await fs.readFile(STATE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<ArenaState>;
    const hasCases = Array.isArray(parsed.cases) && parsed.cases.length > 0;
    const waves =
      Array.isArray(parsed.waves) && parsed.waves.length > 0
        ? Array.from(new Set(parsed.waves.filter((n) => Number.isInteger(n) && n >= 1))).sort((a, b) => a - b)
        : [1, 2];
    const activeWave =
      typeof parsed.activeWave === "number" && waves.includes(parsed.activeWave)
        ? parsed.activeWave
        : waves[0];
    const finalWave =
      typeof parsed.finalWave === "number" && waves.includes(parsed.finalWave)
        ? parsed.finalWave
        : waves[waves.length - 1];

    return {
      activeWave,
      waves,
      finalWave,
      waveStartedAt:
        typeof parsed.waveStartedAt === "string"
          ? parsed.waveStartedAt
          : new Date().toISOString(),
      solves: Array.isArray(parsed.solves) ? parsed.solves : [],
      closedCases:
        parsed.closedCases && typeof parsed.closedCases === "object"
          ? parsed.closedCases
          : {},
      blacklistedPlayers: Array.isArray(parsed.blacklistedPlayers)
        ? Array.from(
            new Set(
              parsed.blacklistedPlayers
                .map((n) => String(n).trim().toUpperCase())
                .filter(Boolean)
            )
          )
        : [],
      cases: hasCases ? (parsed.cases as CaseItem[]) : cloneDefaultCases(),
      answers:
        parsed.answers && typeof parsed.answers === "object" && Object.keys(parsed.answers).length > 0
          ? (parsed.answers as Record<number, string>)
          : { ...DEFAULT_ANSWERS },
    };
  } catch {
    return {
      activeWave: 1,
      waves: [1, 2],
      finalWave: 2,
      waveStartedAt: new Date().toISOString(),
      solves: [],
      closedCases: {},
      blacklistedPlayers: [],
      cases: cloneDefaultCases(),
      answers: { ...DEFAULT_ANSWERS },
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

function publicPayload(state: ArenaState, isAdmin = false) {
  const visibleCases = isAdmin
    ? state.cases
    : state.cases
        .filter((c) => c.wave === state.activeWave)
        .map((c) => ({
          ...c,
          clue: c.showClue === false ? undefined : c.clue,
          briefingPiksel: c.showStory === false ? [] : c.briefingPiksel,
        }));

  return {
    activeWave: state.activeWave,
    ...(isAdmin ? { waves: state.waves } : {}),
    finalWave: state.finalWave,
    waveStartedAt: state.waveStartedAt,
    solves: state.solves,
    closedCases: state.closedCases,
    blacklistedPlayers: state.blacklistedPlayers,
    cases: visibleCases,
    leaderboard: buildLeaderboard(state.solves),
    ...(isAdmin
      ? {
          answers: state.answers,
        }
      : {}),
  };
}

export async function loader({ request }: { request: Request }) {
  const secFetchDest = request.headers.get("sec-fetch-dest");
  const accept = request.headers.get("accept") ?? "";
  const hasClientHeader = request.headers.get("x-arena-client") === "1";

  if (secFetchDest === "document" || accept.includes("text/html") || !hasClientHeader) {
    return new Response("Not found", { status: 404 });
  }

  const isAdmin = await requireAdmin(request);
  const state = await readState();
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
    patch?: Partial<CaseItem> & { answer?: string };
    input?: {
      judul?: string;
      kategori?: string;
      cerita?: string;
      points?: number;
      wave?: number;
      firstBloodCloses?: boolean;
      showStory?: boolean;
      showClue?: boolean;
      briefingText?: string;
      clue?: string;
      fileBukti?: string;
      isiAmplop?: string;
      downloadUrl?: string;
      openUrl?: string;
      previewImageUrl?: string;
      attachments?: CaseAttachment[];
      answer?: string;
    };
  };

  const state = await readState();
  const adminActions = new Set([
    "set_wave",
    "add_wave",
    "delete_wave",
    "set_final_wave",
    "reset_all",
    "move_wave",
    "update_case",
    "create_case",
    "delete_case",
    "blacklist_player",
    "unblacklist_player",
  ]);

  if (body.action && adminActions.has(body.action)) {
    if (!(await requireAdmin(request))) {
      return json({ error: "Akses admin diperlukan" }, { status: 401 });
    }
  }

  if (body.action === "set_wave") {
    if (typeof body.wave !== "number" || !state.waves.includes(body.wave)) {
      return json({ error: "Wave tidak valid" }, { status: 400 });
    }
    state.activeWave = body.wave;
    state.waveStartedAt = new Date().toISOString();
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "add_wave") {
    const nextWave = Math.max(...state.waves) + 1;
    state.waves.push(nextWave);
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "delete_wave") {
    if (typeof body.wave !== "number" || !state.waves.includes(body.wave)) {
      return json({ error: "Wave tidak ditemukan" }, { status: 400 });
    }
    if (state.waves.length <= 1) {
      return json({ error: "Minimal harus ada 1 wave!" }, { status: 400 });
    }
    if (body.wave === state.finalWave) {
      return json(
        { error: "Wave Final tidak bisa dihapus. Jadikan wave lain sebagai Final dulu." },
        { status: 400 }
      );
    }
    const casesInWave = state.cases.filter((c) => c.wave === body.wave).length;
    if (casesInWave > 0) {
      return json(
        { error: `Wave ${body.wave} masih berisi ${casesInWave} soal. Pindahkan atau hapus soalnya dulu.` },
        { status: 400 }
      );
    }
    state.waves = state.waves.filter((w) => w !== body.wave);
    if (state.activeWave === body.wave) {
      state.activeWave = state.waves[0];
    }
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "set_final_wave") {
    if (typeof body.wave !== "number" || !state.waves.includes(body.wave)) {
      return json({ error: "Wave tidak ditemukan" }, { status: 400 });
    }
    const countInWave = state.cases.filter((c) => c.wave === body.wave).length;
    if (countInWave > FINAL_WAVE_MAX_CASES) {
      return json(
        {
          error: `Wave ${body.wave} saat ini punya ${countInWave} soal. Wave Final maksimal ${FINAL_WAVE_MAX_CASES} soal—pindahkan kelebihannya dulu.`,
        },
        { status: 400 }
      );
    }
    state.finalWave = body.wave;
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "reset_all") {
    state.activeWave = state.waves[0] ?? 1;
    state.waveStartedAt = new Date().toISOString();
    state.solves = [];
    state.closedCases = {};
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "move_wave") {
    const targetCase = state.cases.find((c) => c.id === body.caseId);
    if (!targetCase || typeof body.wave !== "number" || !state.waves.includes(body.wave)) {
      return json({ error: "Kasus atau wave tidak valid" }, { status: 400 });
    }
    if (body.wave === state.finalWave && targetCase.wave !== state.finalWave) {
      const countInFinal = state.cases.filter((c) => c.wave === state.finalWave).length;
      if (countInFinal >= FINAL_WAVE_MAX_CASES) {
        return json(
          { error: `Wave Final (Wave ${state.finalWave}) maksimal hanya ${FINAL_WAVE_MAX_CASES} soal!` },
          { status: 400 }
        );
      }
    }
    targetCase.wave = body.wave;
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "update_case") {
    const idx = state.cases.findIndex((c) => c.id === body.caseId);
    if (idx === -1 || !body.patch) {
      return json({ error: "Kasus tidak ditemukan" }, { status: 404 });
    }
    const { answer, attachments: rawAttachments, ...casePatch } = body.patch;
    const nextWave = casePatch.wave ?? state.cases[idx].wave;
    if (
      nextWave === state.finalWave &&
      state.cases[idx].wave !== state.finalWave &&
      state.cases.filter((c) => c.wave === state.finalWave).length >= FINAL_WAVE_MAX_CASES
    ) {
      return json(
        { error: `Wave Final (Wave ${state.finalWave}) maksimal hanya ${FINAL_WAVE_MAX_CASES} soal!` },
        { status: 400 }
      );
    }
    const updatedCase: CaseItem = { ...state.cases[idx], ...casePatch };
    if (rawAttachments !== undefined) {
      const normalized = normalizeAttachments(rawAttachments) ?? [];
      updatedCase.attachments = normalized;
      if (normalized.length > 0) {
        updatedCase.fileBukti =
          normalized.length > 1 ? `${normalized.length} file` : normalized[0].filename;
        updatedCase.downloadUrl = normalized[0].url;
        updatedCase.openUrl = normalized[0].openUrl || undefined;
        updatedCase.previewImageUrl = normalized.find((a) => a.isImage)?.url || undefined;
      } else {
        updatedCase.fileBukti = casePatch.fileBukti?.trim() || "barang_bukti.txt";
        updatedCase.downloadUrl = undefined;
        updatedCase.openUrl = undefined;
        updatedCase.previewImageUrl = undefined;
      }
    }
    state.cases[idx] = updatedCase;
    if (typeof answer === "string" && answer.trim()) {
      state.answers[state.cases[idx].id] = answer.trim().toLowerCase();
    }
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "create_case") {
    const inp = body.input;
    if (!inp?.judul?.trim() || !inp?.answer?.trim()) {
      return json({ error: "Judul dan Flag wajib diisi" }, { status: 400 });
    }
    const wave =
      typeof inp.wave === "number" && state.waves.includes(inp.wave) ? inp.wave : state.waves[0];
    if (wave === state.finalWave) {
      const countInFinal = state.cases.filter((c) => c.wave === state.finalWave).length;
      if (countInFinal >= FINAL_WAVE_MAX_CASES) {
        return json(
          { error: `Wave Final (Wave ${state.finalWave}) maksimal hanya ${FINAL_WAVE_MAX_CASES} soal!` },
          { status: 400 }
        );
      }
    }

    const nextId = state.cases.reduce((m, c) => Math.max(m, c.id), 0) + 1;
    const showStory = inp.showStory !== false;
    const showClue = inp.showClue !== false;
    const isFinal = wave === state.finalWave;
    const briefingLines = inp.briefingText?.trim()
      ? inp.briefingText.split("\n").map((l) => l.trim()).filter(Boolean)
      : [
          `"Perhatian, Detektif! Ada kasus baru: ${inp.judul.trim()}."`,
          `"Periksa barang bukti dengan teliti dan temukan kode rahasianya!"`,
        ];

    const attachments = normalizeAttachments(inp.attachments);
    const firstAtt = attachments?.[0];
    const firstImg = attachments?.find((a) => a.isImage);

    const newCase: CaseItem = {
      id: nextId,
      wave,
      firstBloodCloses: inp.firstBloodCloses !== undefined ? Boolean(inp.firstBloodCloses) : isFinal,
      showStory,
      showClue,
      points: Number.isFinite(inp.points) && (inp.points ?? 0) > 0 ? Number(inp.points) : 150,
      stage: `KASUS ${String(nextId).padStart(2, "0")}`,
      kategori: (inp.kategori ?? "INVESTIGASI").trim().toUpperCase(),
      stars: isFinal ? "★★★" : "★★☆",
      headerBg: isFinal ? "bg-[#DC2626]" : "bg-[#059669]",
      headerText: "text-white",
      accentBg: isFinal ? "bg-[#FEE2E2]" : "bg-[#D1FAE5]",
      judul: inp.judul.trim(),
      cerita: inp.cerita?.trim() || "Periksa barang bukti dan temukan kode rahasia SIJA{...}.",
      briefingPiksel: briefingLines,
      fileBukti:
        attachments && attachments.length > 1
          ? `${attachments.length} file`
          : firstAtt?.filename || inp.fileBukti?.trim() || "barang_bukti.txt",
      isiAmplop: inp.isiAmplop?.trim() || "Periksa berkas barang bukti yang dilampirkan.",
      downloadUrl: firstAtt?.url || inp.downloadUrl || undefined,
      openUrl: firstAtt?.openUrl || inp.openUrl || undefined,
      previewImageUrl: firstImg?.url || inp.previewImageUrl || undefined,
      attachments: attachments && attachments.length > 0 ? attachments : undefined,
      clue: inp.clue?.trim() || undefined,
    };

    state.cases.push(newCase);
    state.answers[nextId] = inp.answer.trim().toLowerCase();
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "delete_case") {
    state.cases = state.cases.filter((c) => c.id !== body.caseId);
    if (typeof body.caseId === "number") {
      delete state.answers[body.caseId];
      delete state.closedCases[body.caseId];
    }
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "blacklist_player") {
    const target = (body.playerName ?? "").trim().toUpperCase();
    if (!target) {
      return json({ error: "Nama detektif wajib diisi" }, { status: 400 });
    }
    if (!state.blacklistedPlayers.includes(target)) {
      state.blacklistedPlayers.push(target);
      await writeState(state);
    }
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "unblacklist_player") {
    const target = (body.playerName ?? "").trim().toUpperCase();
    if (!target) {
      return json({ error: "Nama detektif wajib diisi" }, { status: 400 });
    }
    state.blacklistedPlayers = state.blacklistedPlayers.filter((n) => n !== target);
    await writeState(state);
    return json({ ok: true, state: publicPayload(state, true) });
  }

  if (body.action === "solve") {
    const caseId = body.caseId;
    const caseItem = state.cases.find((c) => c.id === caseId);
    const expectedAnswer = typeof caseId === "number" ? state.answers[caseId] : undefined;
    if (!caseItem || !expectedAnswer || typeof caseId !== "number") {
      return json({ ok: false, error: "Kasus tidak ditemukan" }, { status: 400 });
    }

    const playerName = (body.playerName ?? "DETEKTIF").trim().toUpperCase() || "DETEKTIF";
    if (state.blacklistedPlayers.includes(playerName)) {
      return json(
        {
          ok: false,
          blacklisted: true,
          message: "Akunmu masuk daftar blacklist oleh Admin dan tidak dapat mengerjakan soal.",
          state: publicPayload(state, false),
        },
        { status: 403 }
      );
    }
    const avatarName = (body.avatarName ?? "Detektif Rambut Ungu").trim();
    const submitted = (body.flag ?? "").trim().toLowerCase();

    const isFinalClose = Boolean(caseItem.firstBloodCloses || caseItem.wave === state.finalWave);

    if (isFinalClose && state.closedCases[caseId]) {
      const closed = state.closedCases[caseId];
      return json({
        ok: false,
        closed: true,
        message: `Terlambat! Kasus ini sudah ditutup (First Blood oleh ${closed.winnerName}).`,
        state: publicPayload(state, false),
      });
    }

    if (submitted !== expectedAnswer) {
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
        state: publicPayload(state, false),
      });
    }

    const isFirstBlood = !state.solves.some((s) => s.caseId === caseId);
    const elapsedSec = Math.max(
      1,
      Math.floor((Date.now() - Date.parse(state.waveStartedAt)) / 1000)
    );
    const waktu = formatDuration(elapsedSec);
    const points = caseItem.points + (isFirstBlood ? FIRST_BLOOD_BONUS : 0);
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

    if (isFinalClose) {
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
      closedNow: isFinalClose,
      state: publicPayload(state, false),
    });
  }

  return json({ error: "Aksi tidak dikenali" }, { status: 400 });
}
