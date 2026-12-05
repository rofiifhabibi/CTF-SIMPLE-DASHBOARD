import { getStore } from "@/lib/server/db";
import { error, json } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/admin-auth";

/** Admin: semua first blood & solve. */
export async function loader({ request }: { request: Request }) {
  if (!(await requireAdmin(request))) return error(401, "Unauthorized");
  const store = await getStore();
  const solves = await store.listSolves();
  const challenges = await store.listChallenges();
  const titleById = new Map(challenges.map((c) => [c.id, c.title]));
  const firstBlood = await Promise.all(
    challenges.map(async (c) => ({ challengeId: c.id, title: c.title, firstBlood: await store.firstBlood(c.id) }))
  );
  return json({
    solves: solves.map((s) => ({ ...s, challengeTitle: titleById.get(s.challengeId) ?? null })),
    firstBlood,
  });
}
