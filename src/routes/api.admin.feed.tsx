import { getStore } from "@/lib/server/db";
import { error, json } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/admin-auth";

/** Admin: feed lengkap (audit events). */
export async function loader({ request }: { request: Request }) {
  if (!(await requireAdmin(request))) return error(401, "Unauthorized");
  const store = await getStore();
  const url = new URL(request.url);
  const limit = Math.min(Number.parseInt(url.searchParams.get("limit") ?? "200", 10) || 200, 1000);
  const events = await store.listAllEvents(limit);
  return json({ events });
}
