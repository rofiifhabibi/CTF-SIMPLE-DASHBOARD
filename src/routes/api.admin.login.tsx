import { ADMIN_COOKIE, createAdminSession, serializeCookie, verifyAdminSecret } from "@/lib/server/admin-auth";
import { error, isJsonMutation, json, readJson } from "@/lib/server/http";
import { rateLimitLogin } from "@/lib/server/rate-limit";

/** Admin login dengan ADMIN_SECRET (env server). httpOnly Secure SameSite=Strict. */
export async function action({ request }: { request: Request }) {
  if (request.method.toUpperCase() !== "POST") return error(405, "Method tidak diizinkan");
  if (!isJsonMutation(request)) return error(415, "Konten harus JSON");
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = rateLimitLogin(`admin-login:${ip}`, 5, 60_000);
  if (!rl.ok) return error(429, "Terlalu banyak percobaan login. Tunggu sebentar.");

  const body = await readJson<{ secret?: string }>(request);
  const secret = typeof body?.secret === "string" ? body.secret : "";
  if (!verifyAdminSecret(secret)) return error(401, "Secret admin salah");

  const isHttps =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() === "https" ||
    new URL(request.url).protocol === "https:";

  const token = createAdminSession();
  return json(
    { ok: true },
    {
      headers: {
        "Set-Cookie": serializeCookie(ADMIN_COOKIE, token, {
          httpOnly: true,
          secure: isHttps,
          sameSite: "strict",
          path: "/",
          maxAge: 60 * 60 * 8,
        }),
      },
    }
  );
}
