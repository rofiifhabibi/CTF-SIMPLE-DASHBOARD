/**
 * HTTP helpers berbasis Web `Response` (React Router / Fetch API).
 * Tidak ada lagi `next/server`.
 */

/** Header keamanan dasar untuk setiap respons. */
export const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

export function json(data: unknown, init?: { status?: number; headers?: Record<string, string> }) {
  return new Response(JSON.stringify(data), {
    status: init?.status ?? 200,
    headers: {
      "Content-Type": "application/json",
      ...SECURITY_HEADERS,
      ...init?.headers,
    },
  });
}

export function error(status: number, message: string, extra?: Record<string, unknown>) {
  return json({ error: message, ...extra }, { status });
}

/** CSRF ringan + validasi konten untuk mutasi. SameSite=Strict cookie melengkapi. */
export function isJsonMutation(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;
  const ct = req.headers.get("content-type") ?? "";
  // untuk form-data attachment, biarkan; selain itu wajib JSON
  if (ct.includes("multipart/form-data")) return true;
  if (!ct.includes("application/json")) return false;
  // Origin check bila ada
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return false;
    } catch {
      return false;
    }
  }
  return true;
}

export async function readJson<T = unknown>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}
