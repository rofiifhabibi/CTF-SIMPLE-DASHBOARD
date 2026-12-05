// Core domain types. NOTE: `flagHash`/`flagSalt` are server-only and must
// never be included in any client-facing DTO. See `toPublicChallenge`.

export type FlagType = "exact" | "case_insensitive";
export type Difficulty = "easy" | "medium" | "hard";

export type EventType =
  | "solve"
  | "first_blood"
  | "challenge_created"
  | "challenge_updated"
  | "challenge_removed"
  | "clue_added"
  | "clue_updated"
  | "clue_removed"
  | "attachment_added"
  | "attachment_removed";

export interface User {
  id: string; // uuid anonim, di buat klien (localStorage), tidak ditampilkan
  name: string; // hanya untuk ditampilkan
  createdAt: string;
  lastSeenAt: string;
}

export interface Challenge {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  points: number | null; // opsional
  flagHash: string; // SHA-256(salt + normalized flag) — server only
  flagSalt: string; // server only
  flagType: FlagType;
  isActive: boolean;
  releaseAt: string | null; // ISO; rilis terjadwal
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  id: string;
  challengeId: string;
  filename: string;
  url: string;
  size: number;
  contentType: string;
  createdAt: string;
  storageKey: string | null; // path on disk / object key
}

export interface Clue {
  id: string;
  challengeId: string;
  content: string;
  order: number;
  releaseAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Solve {
  id: string;
  challengeId: string;
  userId: string;
  userName: string;
  solvedAt: string;
}

export interface FirstBlood {
  userId: string;
  userName: string;
  solvedAt: string;
}

export interface CTFEvent {
  id: string;
  seq: number; // kursor feed monotonik
  type: EventType;
  challengeId: string | null;
  userId: string | null;
  payload: Record<string, unknown>;
  createdAt: string;
}

/** Solve event payload broadcast to everyone. Flag TIDAK ikut. */
export interface SolveEventPayload {
  type: "solve" | "first_blood";
  challengeId: string;
  challengeTitle: string;
  userId: string;
  userName: string;
  solvedAt: string;
  isFirstBlood: boolean;
}

// ---------- Public DTOs (no secrets) ----------

export interface PublicChallenge {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  points: number | null;
  flagType: FlagType;
  isActive: boolean;
  releaseAt: string | null;
  createdAt: string;
  updatedAt: string;
  firstBlood: FirstBlood | null;
  solverCount: number;
  solvedByMe: boolean;
}

export interface ChallengeDetail extends PublicChallenge {
  clues: Clue[];
  attachments: Attachment[];
}

export function toPublicChallenge(c: Challenge, extra: Partial<PublicChallenge> = {}): PublicChallenge {
  // Explicitly strip flagHash / flagSalt / createdBy.
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    category: c.category,
    difficulty: c.difficulty,
    points: c.points,
    flagType: c.flagType,
    isActive: c.isActive,
    releaseAt: c.releaseAt,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    firstBlood: extra.firstBlood ?? null,
    solverCount: extra.solverCount ?? 0,
    solvedByMe: extra.solvedByMe ?? false,
  };
}

// ---------- Admin DTO ----------
// Admin melihat segalanya KECUALI flag plaintext (flag tidak pernah disimpan).
export type AdminChallenge = Omit<Challenge, "flagHash" | "flagSalt"> & {
  hasFlag: boolean;
};

/** Sanitize challenge untuk admin (tetap tanpa flag plaintext). */
export function toAdminChallenge(c: Challenge): AdminChallenge {
  const { flagHash, flagSalt, ...rest } = c;
  return { ...rest, hasFlag: Boolean(flagHash) };
}
