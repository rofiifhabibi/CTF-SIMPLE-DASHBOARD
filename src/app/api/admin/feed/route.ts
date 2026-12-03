import { getStore } from "@/lib/server/db";
import { error, json } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Admin: feed lengkap (audit events). */
export async function GET(req: Request) {
  if (!(await requireAdmin())) return error(401, "Unauthorized");
  const store = await getStore();
  const url = new URL(req.url);
  const limit = Math.min(Number.parseInt(url.searchParams.get("limit") ?? "200", 10) || 200, 1000);
  const events = await store.listAllEvents(limit);
  return json({ events });
}
