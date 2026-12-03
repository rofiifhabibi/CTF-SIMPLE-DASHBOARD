import { promises as fs } from "node:fs";
import path from "node:path";
import { getStore } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

/** Unduh attachment. Serve dengan Content-Disposition aman; tidak eksekusi. */
export async function GET(_req: Request, { params }: { params: Promise<{ aid: string }> }) {
  const { aid } = await params;
  const store = await getStore();
  const attachment = await store.getAttachment(aid);
  if (!attachment) return new Response("Not found", { status: 404 });

  // Jika URL eksternal (mis. Vercel Blob), redirect.
  if (/^https?:\/\//i.test(attachment.url) && !attachment.storageKey) {
    return Response.redirect(attachment.url, 302);
  }

  if (!attachment.storageKey) return new Response("Not found", { status: 404 });

  // Cegah path traversal: hanya nama file di dalam UPLOAD_DIR.
  const safeName = path.basename(attachment.storageKey);
  const filePath = path.join(UPLOAD_DIR, safeName);

  let data: Buffer;
  try {
    data = await fs.readFile(filePath);
  } catch {
    return new Response("File tidak ditemukan", { status: 404 });
  }

  const safeFilename = attachment.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return new Response(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": attachment.contentType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${safeFilename}"`,
      "Content-Length": String(data.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=60",
    },
  });
}
