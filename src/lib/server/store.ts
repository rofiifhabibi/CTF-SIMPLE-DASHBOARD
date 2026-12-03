import type {
  Attachment,
  Challenge,
  Clue,
  CTFEvent,
  Difficulty,
  EventType,
  FirstBlood,
  FlagType,
  Solve,
  User,
} from "@/lib/types";

export interface CreateChallengeInput {
  slug: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  points: number | null;
  flag: string; // plaintext flag — di-hash di sini, TIDAK disimpan
  flagType: FlagType;
  isActive: boolean;
  releaseAt: string | null;
  createdBy: string | null;
}

export type ChallengePatch = Partial<{
  slug: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  points: number | null;
  flag: string; // kalau diisi, re-hash
  flagType: FlagType;
  isActive: boolean;
  releaseAt: string | null;
}>;

export interface AddSolveResult {
  alreadySolved: boolean;
  solve: Solve | null;
  isFirstBlood: boolean;
}

/**
 * Abstraksi penyimpanan. Implementasi default = file-backed (lihat file-store.ts).
 * Karena bentuknya async + serial per-proses, bisa ditukar dengan
 * implementasi serverless Postgres (Drizzle) tanpa mengubah route API.
 * Lihat src/db/schema.ts + drizzle/ untuk skema produksi.
 */
export interface Store {
  // users
  getUser(id: string): Promise<User | undefined>;
  upsertUser(name: string, id?: string): Promise<User>;

  // challenges
  listChallenges(): Promise<Challenge[]>;
  getChallenge(idOrSlug: string): Promise<Challenge | undefined>;
  createChallenge(input: CreateChallengeInput): Promise<Challenge>;
  updateChallenge(id: string, patch: ChallengePatch): Promise<Challenge | undefined>;
  deleteChallenge(id: string): Promise<boolean>;

  // attachments
  listAttachments(challengeId: string): Promise<Attachment[]>;
  getAttachment(id: string): Promise<Attachment | undefined>;
  addAttachment(
    challengeId: string,
    file: { id?: string; filename: string; url: string; size: number; contentType: string; storageKey: string | null }
  ): Promise<Attachment>;
  updateAttachment(
    id: string,
    patch: Partial<{ filename: string; contentType: string; storageKey: string; url: string; size: number }>
  ): Promise<Attachment | undefined>;
  removeAttachment(id: string): Promise<Attachment | undefined>;

  // clues
  listClues(challengeId: string): Promise<Clue[]>;
  getClue(id: string): Promise<Clue | undefined>;
  addClue(challengeId: string, content: string, order?: number, releaseAt?: string | null): Promise<Clue>;
  updateClue(id: string, patch: Partial<{ content: string; order: number; releaseAt: string | null }>): Promise<Clue | undefined>;
  removeClue(id: string): Promise<Clue | undefined>;

  // solves
  addSolve(challengeId: string, userId: string, userName: string): Promise<AddSolveResult>;
  hasSolved(challengeId: string, userId: string): Promise<boolean>;
  listSolves(challengeId?: string): Promise<Solve[]>;
  firstBlood(challengeId: string): Promise<FirstBlood | null>;
  solverCount(challengeId: string): Promise<number>;

  // events (feed + notifikasi + replay)
  addEvent(
    type: EventType,
    challengeId: string | null,
    userId: string | null,
    payload: Record<string, unknown>
  ): Promise<CTFEvent>;
  listEvents(sinceSeq: number, limit?: number): Promise<CTFEvent[]>;
  latestSeq(): Promise<number>;
  listAllEvents(limit?: number): Promise<CTFEvent[]>;
}
