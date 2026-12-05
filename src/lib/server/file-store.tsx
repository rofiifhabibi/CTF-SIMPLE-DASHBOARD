import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type {
  Attachment,
  Challenge,
  Clue,
  CTFEvent,
  FirstBlood,
  Solve,
  User,
} from "@/lib/types";
import { generateSalt, hashFlag } from "./flag";
import type { AddSolveResult, ChallengePatch, CreateChallengeInput, Store } from "./store";

interface DBShape {
  users: User[];
  challenges: Challenge[];
  attachments: Attachment[];
  clues: Clue[];
  solves: Solve[];
  events: CTFEvent[];
  seq: number;
}

const EMPTY: DBShape = { users: [], challenges: [], attachments: [], clues: [], solves: [], events: [], seq: 0 };

/**
 * File-backed store. In-memory adalah sumber kebenaran; disimpan ke JSON
 * (atomic write) supaya state persisten antar restart. Serial per-proses.
 *
 * Catatan serverless: filesystem Vercel read-only. Untuk produksi gunakan
 * serverless Postgres (lihat src/db/schema.ts). Bila tidak bisa menulis disk,
 * store jatuh balik ke memory-only tanpa melempar error.
 */
export class FileStore implements Store {
  private data: DBShape = structuredClone(EMPTY);
  private loaded = false;
  private persistable = true;
  private writeChain: Promise<void> = Promise.resolve();

  constructor(private file: string) {}

  private async ensureLoaded() {
    if (this.loaded) return;
    this.loaded = true;
    try {
      const raw = await fs.readFile(this.file, "utf8");
      const parsed = JSON.parse(raw) as Partial<DBShape>;
      this.data = { ...structuredClone(EMPTY), ...parsed };
    } catch {
      // file belum ada / rusak -> mulai kosong
      this.data = structuredClone(EMPTY);
    }
    await this.seedIfEmpty();
  }

  private async seedIfEmpty() {
    if (this.data.challenges.length > 0) return;
    // Butuh flag hashing; lakukan seeding di luar (lihat seed.ts) supaya tidak
    // menggandakan logika. Di sini tidak melakukan apa-apa.
  }

  private persist() {
    if (!this.persistable) return;
    const snapshot = JSON.stringify(this.data, null, 2);
    this.writeChain = this.writeChain.then(async () => {
      try {
        await fs.mkdir(path.dirname(this.file), { recursive: true });
        const tmp = `${this.file}.${process.pid}.tmp`;
        await fs.writeFile(tmp, snapshot, "utf8");
        await fs.rename(tmp, this.file);
      } catch {
        this.persistable = false; // read-only FS (mis. Vercel) -> memory only
      }
    });
  }

  // ---------- users ----------
  async getUser(id: string) {
    await this.ensureLoaded();
    return this.data.users.find((u) => u.id === id);
  }

  async upsertUser(name: string, id?: string): Promise<User> {
    await this.ensureLoaded();
    const cleanName = name.trim().slice(0, 40) || "Anonim";
    const now = new Date().toISOString();
    if (id) {
      const existing = this.data.users.find((u) => u.id === id);
      if (existing) {
        existing.name = cleanName;
        existing.lastSeenAt = now;
        this.persist();
        return existing;
      }
    }
    const user: User = { id: id ?? randomUUID(), name: cleanName, createdAt: now, lastSeenAt: now };
    this.data.users.push(user);
    this.persist();
    return user;
  }

  // ---------- challenges ----------
  async listChallenges() {
    await this.ensureLoaded();
    return [...this.data.challenges].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async getChallenge(idOrSlug: string) {
    await this.ensureLoaded();
    return this.data.challenges.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
  }

  async createChallenge(input: CreateChallengeInput): Promise<Challenge> {
    await this.ensureLoaded();
    const now = new Date().toISOString();
    const salt = generateSalt();
    const challenge: Challenge = {
      id: randomUUID(),
      slug: input.slug,
      title: input.title,
      description: input.description,
      category: input.category,
      difficulty: input.difficulty,
      points: input.points,
      flagHash: hashFlag(input.flag, input.flagType, salt),
      flagSalt: salt,
      flagType: input.flagType,
      isActive: input.isActive,
      releaseAt: input.releaseAt,
      createdBy: input.createdBy,
      createdAt: now,
      updatedAt: now,
    };
    this.data.challenges.push(challenge);
    this.persist();
    return challenge;
  }

  async updateChallenge(id: string, patch: ChallengePatch): Promise<Challenge | undefined> {
    await this.ensureLoaded();
    const c = this.data.challenges.find((x) => x.id === id || x.slug === id);
    if (!c) return undefined;
    if (patch.slug !== undefined) c.slug = patch.slug;
    if (patch.title !== undefined) c.title = patch.title;
    if (patch.description !== undefined) c.description = patch.description;
    if (patch.category !== undefined) c.category = patch.category;
    if (patch.difficulty !== undefined) c.difficulty = patch.difficulty;
    if (patch.points !== undefined) c.points = patch.points;
    if (patch.isActive !== undefined) c.isActive = patch.isActive;
    if (patch.releaseAt !== undefined) c.releaseAt = patch.releaseAt;
    // flagType bisa berubah; flag baru (kalau ada) di-hash ulang dengan salt baru
    const nextFlagType = patch.flagType ?? c.flagType;
    if (patch.flag !== undefined && patch.flag.trim() !== "") {
      const salt = generateSalt();
      c.flagSalt = salt;
      c.flagHash = hashFlag(patch.flag, nextFlagType, salt);
    } else if (patch.flagType !== undefined && patch.flagType !== c.flagType) {
      // Ubah normalisasi tanpa flag baru tidak bisa re-hash flag lama (plaintext
      // tidak tersimpan). Biarkan flagHash apa adanya; admin sebaiknya isi flag.
    }
    c.flagType = nextFlagType;
    c.updatedAt = new Date().toISOString();
    this.persist();
    return c;
  }

  async deleteChallenge(id: string): Promise<boolean> {
    await this.ensureLoaded();
    const c = this.data.challenges.find((x) => x.id === id || x.slug === id);
    if (!c) return false;
    const cid = c.id;
    this.data.challenges = this.data.challenges.filter((x) => x.id !== cid);
    this.data.attachments = this.data.attachments.filter((a) => a.challengeId !== cid);
    this.data.clues = this.data.clues.filter((cl) => cl.challengeId !== cid);
    this.data.solves = this.data.solves.filter((s) => s.challengeId !== cid);
    this.persist();
    return true;
  }

  // ---------- attachments ----------
  async listAttachments(challengeId: string) {
    await this.ensureLoaded();
    return this.data.attachments
      .filter((a) => a.challengeId === challengeId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async getAttachment(id: string) {
    await this.ensureLoaded();
    return this.data.attachments.find((a) => a.id === id);
  }

  async addAttachment(
    challengeId: string,
    file: { id?: string; filename: string; url: string; size: number; contentType: string; storageKey: string | null }
  ): Promise<Attachment> {
    await this.ensureLoaded();
    const attachment: Attachment = {
      id: file.id ?? randomUUID(),
      challengeId,
      filename: file.filename,
      url: file.url,
      size: file.size,
      contentType: file.contentType,
      createdAt: new Date().toISOString(),
      storageKey: file.storageKey,
    };
    this.data.attachments.push(attachment);
    this.persist();
    return attachment;
  }

  async updateAttachment(
    id: string,
    patch: Partial<{ filename: string; contentType: string; storageKey: string; url: string; size: number }>
  ) {
    await this.ensureLoaded();
    const a = this.data.attachments.find((x) => x.id === id);
    if (!a) return undefined;
    if (patch.filename !== undefined) a.filename = patch.filename;
    if (patch.contentType !== undefined) a.contentType = patch.contentType;
    if (patch.storageKey !== undefined) a.storageKey = patch.storageKey;
    if (patch.url !== undefined) a.url = patch.url;
    if (patch.size !== undefined) a.size = patch.size;
    this.persist();
    return a;
  }

  async removeAttachment(id: string) {
    await this.ensureLoaded();
    const a = this.data.attachments.find((x) => x.id === id);
    if (!a) return undefined;
    this.data.attachments = this.data.attachments.filter((x) => x.id !== id);
    this.persist();
    return a;
  }

  // ---------- clues ----------
  async listClues(challengeId: string) {
    await this.ensureLoaded();
    return this.data.clues
      .filter((c) => c.challengeId === challengeId)
      .sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt));
  }

  async getClue(id: string) {
    await this.ensureLoaded();
    return this.data.clues.find((c) => c.id === id);
  }

  async addClue(challengeId: string, content: string, order?: number, releaseAt?: string | null): Promise<Clue> {
    await this.ensureLoaded();
    const now = new Date().toISOString();
    const existing = this.data.clues.filter((c) => c.challengeId === challengeId);
    const clue: Clue = {
      id: randomUUID(),
      challengeId,
      content,
      order: order ?? (existing.length ? Math.max(...existing.map((c) => c.order)) + 1 : 0),
      releaseAt: releaseAt ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.data.clues.push(clue);
    this.persist();
    return clue;
  }

  async updateClue(id: string, patch: Partial<{ content: string; order: number; releaseAt: string | null }>) {
    await this.ensureLoaded();
    const c = this.data.clues.find((x) => x.id === id);
    if (!c) return undefined;
    if (patch.content !== undefined) c.content = patch.content;
    if (patch.order !== undefined) c.order = patch.order;
    if (patch.releaseAt !== undefined) c.releaseAt = patch.releaseAt;
    c.updatedAt = new Date().toISOString();
    this.persist();
    return c;
  }

  async removeClue(id: string) {
    await this.ensureLoaded();
    const c = this.data.clues.find((x) => x.id === id);
    if (!c) return undefined;
    this.data.clues = this.data.clues.filter((x) => x.id !== id);
    this.persist();
    return c;
  }

  // ---------- solves ----------
  async addSolve(challengeId: string, userId: string, userName: string): Promise<AddSolveResult> {
    await this.ensureLoaded();
    // UNIQUE(challengeId, userId)
    if (this.data.solves.some((s) => s.challengeId === challengeId && s.userId === userId)) {
      return { alreadySolved: true, solve: null, isFirstBlood: false };
    }
    const hadAny = this.data.solves.some((s) => s.challengeId === challengeId);
    const solve: Solve = { id: randomUUID(), challengeId, userId, userName, solvedAt: new Date().toISOString() };
    this.data.solves.push(solve);
    this.persist();
    return { alreadySolved: false, solve, isFirstBlood: !hadAny };
  }

  async hasSolved(challengeId: string, userId: string) {
    await this.ensureLoaded();
    return this.data.solves.some((s) => s.challengeId === challengeId && s.userId === userId);
  }

  async listSolves(challengeId?: string) {
    await this.ensureLoaded();
    const list = challengeId ? this.data.solves.filter((s) => s.challengeId === challengeId) : this.data.solves;
    return [...list].sort((a, b) => a.solvedAt.localeCompare(b.solvedAt));
  }

  async firstBlood(challengeId: string): Promise<FirstBlood | null> {
    await this.ensureLoaded();
    const solves = this.data.solves
      .filter((s) => s.challengeId === challengeId)
      .sort((a, b) => a.solvedAt.localeCompare(b.solvedAt) || a.id.localeCompare(b.id));
    const first = solves[0];
    return first ? { userId: first.userId, userName: first.userName, solvedAt: first.solvedAt } : null;
  }

  async solverCount(challengeId: string) {
    await this.ensureLoaded();
    return this.data.solves.filter((s) => s.challengeId === challengeId).length;
  }

  // ---------- events ----------
  async addEvent(
    type: CTFEvent["type"],
    challengeId: string | null,
    userId: string | null,
    payload: Record<string, unknown>
  ): Promise<CTFEvent> {
    await this.ensureLoaded();
    const event: CTFEvent = {
      id: randomUUID(),
      seq: ++this.data.seq,
      type,
      challengeId,
      userId,
      payload,
      createdAt: new Date().toISOString(),
    };
    this.data.events.push(event);
    // jaga ukuran: simpan 5000 terbaru
    if (this.data.events.length > 5000) this.data.events = this.data.events.slice(-5000);
    this.persist();
    return event;
  }

  async listEvents(sinceSeq: number, limit = 100) {
    await this.ensureLoaded();
    return this.data.events.filter((e) => e.seq > sinceSeq).sort((a, b) => a.seq - b.seq).slice(0, limit);
  }

  async latestSeq() {
    await this.ensureLoaded();
    return this.data.seq;
  }

  async listAllEvents(limit = 200) {
    await this.ensureLoaded();
    return [...this.data.events].sort((a, b) => b.seq - a.seq).slice(0, limit);
  }

  // expose untuk seeding
  async _raw(): Promise<DBShape> {
    await this.ensureLoaded();
    return this.data;
  }
  async _save() {
    this.persist();
    await this.writeChain;
  }
}
