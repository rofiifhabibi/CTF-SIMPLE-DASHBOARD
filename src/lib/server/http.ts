import { NextResponse } from "next/server";

export function json(data: unknown, init?: { status?: number; headers?: Record<string, string> }) {
  return NextResponse.json(data, { status: init?.status ?? 200, headers: init?.headers });
}

export function error(status: number, message: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

/** CSRF ringan + validasi konten untuk mutasi. SameSite=Strict cookie melengkapi. */
export function isJsonMutation(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;
  const ct = req.headers.get("content-type") ?? "";
  // untuk form-data attachment, biarkan; selain itu wajib JSON
  if (req.headers.get("content-type")?.includes("multipart/form-data")) return true;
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
