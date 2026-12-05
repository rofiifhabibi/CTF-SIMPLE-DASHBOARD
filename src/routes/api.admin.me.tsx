import { json } from "@/lib/server/http";
import { requireAdmin } from "@/lib/server/admin-auth";

export async function loader({ request }: { request: Request }) {
  const ok = await requireAdmin(request);
  return json({ isAdmin: ok });
}
