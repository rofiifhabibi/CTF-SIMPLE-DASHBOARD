import { getStore } from "@/lib/server/db";
import { error, json } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Pemenang (first blood) satu challenge. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = await getStore();
  const challenge = await store.getChallenge(id);
  if (!challenge) return error(404, "Challenge tidak ditemukan");
  const firstBlood = await store.firstBlood(challenge.id);
  const solverCount = await store.solverCount(challenge.id);
  return json({ challengeId: challenge.id, firstBlood, solverCount });
}
