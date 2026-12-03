import { getStore } from "@/lib/server/db";
import { isReleased, publicDetail } from "@/lib/server/challenges";
import { error, json } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Detail challenge + clue + attachment + first blood. Flag tidak ikut. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = await getStore();
  const challenge = await store.getChallenge(id);
  if (!challenge) return error(404, "Challenge tidak ditemukan");
  if (!isReleased(challenge)) return error(404, "Challenge tidak ditemukan");
  const url = new URL(req.url);
  const userId = url.searchParams.get("userId");
  const detail = await publicDetail(store, challenge, userId);
  return json({ challenge: detail });
}
