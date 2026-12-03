import { cookies } from "next/headers";
import { ADMIN_COOKIE, createAdminSession, verifyAdminSecret } from "@/lib/server/admin-auth";
import { error, isJsonMutation, json, readJson } from "@/lib/server/http";
import { rateLimitLogin } from "@/lib/server/rate-limit";

export const runtime = "nodejs";

/** Admin login dengan ADMIN_SECRET (env server). httpOnly Secure SameSite=Strict. */
export async function POST(req: Request) {
  if (!isJsonMutation(req)) return error(415, "Konten harus JSON");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = rateLimitLogin(`admin-login:${ip}`, 5, 60_000);
  if (!rl.ok) return error(429, "Terlalu banyak percobaan login. Tunggu sebentar.");

  const body = await readJson<{ secret?: string }>(req);
  const secret = typeof body?.secret === "string" ? body.secret : "";
  if (!verifyAdminSecret(secret)) return error(401, "Secret admin salah");

  const token = createAdminSession();
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return json({ ok: true });
}
