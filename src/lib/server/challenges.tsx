import type { Challenge, ChallengeDetail, PublicChallenge } from "@/lib/types";
import { toPublicChallenge } from "@/lib/types";
import type { Store } from "./store";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function isReleased(c: Challenge, now = Date.now()): boolean {
  if (!c.isActive) return false;
  if (c.releaseAt && Date.parse(c.releaseAt) > now) return false;
  return true;
}

export function clueReleased(releaseAt: string | null, now = Date.now()): boolean {
  if (!releaseAt) return true;
  return Date.parse(releaseAt) <= now;
}

async function decorate(store: Store, c: Challenge, userId?: string | null): Promise<PublicChallenge> {
  const [firstBlood, solverCount, solvedByMe] = await Promise.all([
    store.firstBlood(c.id),
    store.solverCount(c.id),
    userId ? store.hasSolved(c.id, userId) : Promise.resolve(false),
  ]);
  return toPublicChallenge(c, { firstBlood, solverCount, solvedByMe });
}

export async function publicChallenge(store: Store, c: Challenge, userId?: string | null) {
  return decorate(store, c, userId);
}

export async function publicDetail(store: Store, c: Challenge, userId?: string | null): Promise<ChallengeDetail> {
  const base = await decorate(store, c, userId);
  const [clues, attachments] = await Promise.all([store.listClues(c.id), store.listAttachments(c.id)]);
  return {
    ...base,
    clues: clues.filter((cl) => clueReleased(cl.releaseAt)),
    attachments,
  };
}
