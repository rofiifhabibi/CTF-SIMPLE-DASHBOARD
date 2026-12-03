import { cookies } from "next/headers";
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

/** Verifikasi admin untuk SETIAP request admin server-side. */
export async function requireAdmin(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  return isValidAdminSession(token);
}
