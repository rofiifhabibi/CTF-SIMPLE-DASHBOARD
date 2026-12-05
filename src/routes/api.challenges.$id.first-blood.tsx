import { getStore } from "@/lib/server/db";
import { error, json } from "@/lib/server/http";

/** Pemenang (first blood) satu challenge. */
export async function loader({ params }: { params: Record<string, string | undefined> }) {
  const id = params.id ?? "";
  const store = await getStore();
  const challenge = await store.getChallenge(id);
  if (!challenge) return error(404, "Challenge tidak ditemukan");
  const firstBlood = await store.firstBlood(challenge.id);
  const solverCount = await store.solverCount(challenge.id);
  return json({ challengeId: challenge.id, firstBlood, solverCount });
}
