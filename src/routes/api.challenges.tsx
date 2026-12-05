import { getStore } from "@/lib/server/db";
import { isReleased, publicChallenge } from "@/lib/server/challenges";
import { json } from "@/lib/server/http";

/** Daftar challenge aktif & sudah rilis. Flag tidak pernah ikut. */
export async function loader({ request }: { request: Request }) {
  const store = await getStore();
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");
  const all = await store.listChallenges();
  const visible = all.filter((c) => isReleased(c));
  const challenges = await Promise.all(visible.map((c) => publicChallenge(store, c, userId)));
  return json({ challenges });
}
