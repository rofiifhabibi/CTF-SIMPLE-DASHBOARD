import { promises as fs } from "node:fs";
import path from "node:path";
import { getStore } from "@/lib/server/db";
import { SECURITY_HEADERS } from "@/lib/server/http";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

/** Unduh attachment. Serve dengan Content-Disposition aman; tidak eksekusi. */
export async function loader({ params }: { params: Record<string, string | undefined> }) {
  const aid = params.aid ?? "";
  const store = await getStore();
  const attachment = await store.getAttachment(aid);
  if (!attachment) return new Response("Not found", { status: 404, headers: SECURITY_HEADERS });

  // Jika URL eksternal (mis. object storage), redirect.
  if (/^https?:\/\//i.test(attachment.url) && !attachment.storageKey) {
    return Response.redirect(attachment.url, 302);
  }

  if (!attachment.storageKey) return new Response("Not found", { status: 404, headers: SECURITY_HEADERS });

  // Cegah path traversal: hanya nama file di dalam UPLOAD_DIR.
  const safeName = path.basename(attachment.storageKey);
  const filePath = path.join(UPLOAD_DIR, safeName);

  let data: Buffer;
  try {
    data = await fs.readFile(filePath);
  } catch {
    return new Response("File tidak ditemukan", { status: 404, headers: SECURITY_HEADERS });
  }

  const safeFilename = attachment.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return new Response(new Uint8Array(data), {
    status: 200,
    headers: {
      ...SECURITY_HEADERS,
      "Content-Type": attachment.contentType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${safeFilename}"`,
      "Content-Length": String(data.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=60",
    },
  });
}
