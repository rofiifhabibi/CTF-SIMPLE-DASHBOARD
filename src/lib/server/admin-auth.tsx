import { randomBytes, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "ctf_admin_session";

// Session token admin in-memory per instance. Serverless: pindahkan ke KV/DB.
const adminSessions = new Set<string>();

export function getAdminSecret(): string {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) {
    // Default dev-only. WAJIB di-set di production. Lihat .env.example.
    return "dev-admin-secret-change-me";
  }
  return secret;
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

export function verifyAdminSecret(provided: string): boolean {
  return safeEqual(provided, getAdminSecret());
}

export function createAdminSession(): string {
  const token = randomBytes(32).toString("hex");
  adminSessions.add(token);
  return token;
}

export function destroyAdminSession(token: string | undefined) {
  if (token) adminSessions.delete(token);
}

export function isValidAdminSession(token: string | undefined): boolean {
  return !!token && adminSessions.has(token);
}

/** Ambil nilai cookie dari header `Cookie` request. */
export function getCookie(req: Request, name: string): string | undefined {
  const header = req.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key !== name) continue;
    const value = part.slice(idx + 1).trim();
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  return undefined;
}

/** Serialisasi `Set-Cookie`. */
export function serializeCookie(
  name: string,
  value: string,
  opts: { maxAge?: number; httpOnly?: boolean; secure?: boolean; sameSite?: "strict" | "lax" | "none"; path?: string } = {}
): string {
  const segments = [`${name}=${encodeURIComponent(value)}`];
  segments.push(`Path=${opts.path ?? "/"}`);
  if (opts.maxAge != null) segments.push(`Max-Age=${Math.max(0, Math.floor(opts.maxAge))}`);
  if (opts.httpOnly ?? true) segments.push("HttpOnly");
  if (opts.secure ?? process.env.NODE_ENV === "production") segments.push("Secure");
  segments.push(`SameSite=${opts.sameSite ?? "Strict"}`);
  return segments.join("; ");
}

/** Verifikasi admin untuk SETIAP request admin server-side. */
export async function requireAdmin(req: Request): Promise<boolean> {
  const token = getCookie(req, ADMIN_COOKIE);
  return isValidAdminSession(token);
}
