import { getStore } from "@/lib/server/db";
import { json } from "@/lib/server/http";

/**
 * MVP realtime: polling. GET /api/feed?since=cursor&limit=
 * Mengembalikan event solve/first_blood/challenge_updated/clue_added baru.
 * Kursor `nextCursor` untuk request berikutnya. Event replay sejak kursor.
 */
export async function loader({ request }: { request: Request }) {
  const store = await getStore();
  const url = new URL(request.url);
  const sinceParam = url.searchParams.get("since");
  const since = sinceParam ? Number.parseInt(sinceParam, 10) : 0;
  const limit = Math.min(Number.parseInt(url.searchParams.get("limit") ?? "100", 10) || 100, 500);
  const safeSince = Number.isFinite(since) && since >= 0 ? since : 0;

  const events = await store.listEvents(safeSince, limit);
  const nextCursor = events.length ? events[events.length - 1].seq : safeSince;
  return json({ events, nextCursor });
}
