import { getStore } from "@/lib/server/db";
import { isReleased, publicDetail } from "@/lib/server/challenges";
import { error, json } from "@/lib/server/http";

/** Detail challenge + clue + attachment + first blood. Flag tidak ikut. */
export async function loader({ request, params }: { request: Request; params: Record<string, string | undefined> }) {
  const id = params.id ?? "";
  const store = await getStore();
  const challenge = await store.getChallenge(id);
  if (!challenge) return error(404, "Challenge tidak ditemukan");
  if (!isReleased(challenge)) return error(404, "Challenge tidak ditemukan");
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");
  const detail = await publicDetail(store, challenge, userId);
  return json({ challenge: detail });
}
