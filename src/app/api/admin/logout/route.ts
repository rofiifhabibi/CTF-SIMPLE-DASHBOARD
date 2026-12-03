import { cookies } from "next/headers";
import { ADMIN_COOKIE, destroyAdminSession } from "@/lib/server/admin-auth";
import { json } from "@/lib/server/http";

export const runtime = "nodejs";

export async function POST() {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  destroyAdminSession(token);
  jar.set(ADMIN_COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
  return json({ ok: true });
}
