import { json } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const ok = await requireAdmin();
  return json({ isAdmin: ok });
}
