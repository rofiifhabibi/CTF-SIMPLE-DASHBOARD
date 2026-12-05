import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getStore } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin-auth";
import { error, json } from "@/lib/server/http";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const MAX_BYTES = 10 * 1024 * 1024; // 10MB

// Batasi tipe file; jangan eksekusi upload.
const ALLOWED_TYPES = new Set([
  "text/plain",
  "text/csv",
  "text/markdown",
  "application/pdf",
  "application/zip",
  "application/gzip",
  "application/x-tar",
  "application/json",
  "application/octet-stream",
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "audio/wav",
  "audio/mpeg",
]);
const ALLOWED_EXT = new Set([
  ".txt", ".csv", ".md", ".pdf", ".zip", ".gz", ".tar", ".json", ".bin",
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".wav", ".mp3",
]);

/** FR-05: admin tambah attachment. multipart form-data, field `file`. */
export async function action({ request, params }: { request: Request; params: Record<string, string | undefined> }) {
  if (request.method.toUpperCase() !== "POST") return error(405, "Method tidak diizinkan");
  if (!(await requireAdmin(request))) return error(401, "Unauthorized");
  const id = params.id ?? "";
  const store = await getStore();
  const challenge = await store.getChallenge(id);
  if (!challenge) return error(404, "Challenge tidak ditemukan");

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return error(400, "Form data tidak valid");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return error(400, "File wajib diisi");

  if (file.size > MAX_BYTES) return error(413, "Ukuran file terlalu besar (maks 10MB)");
  const ext = path.extname(file.name).toLowerCase();
  const typeOk = ALLOWED_TYPES.has(file.type) || file.type === "";
  const extOk = ALLOWED_EXT.has(ext);
  if (!typeOk && !extOk) return error(415, "Tipe file tidak diizinkan");

  const safeBase = path.basename(file.name).replace(/[^a-zA-Z0-9._-]/g, "_") || "file";
  const storageKey = `${randomUUID()}-${safeBase}`;

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, storageKey), buffer);
  } catch {
    return error(500, "Gagal menyimpan file");
  }

  const attachmentId = randomUUID();
  const created = await store.addAttachment(challenge.id, {
    id: attachmentId,
    filename: safeBase,
    url: `/api/attachments/${attachmentId}`,
    size: buffer.length,
    contentType: file.type || "application/octet-stream",
    storageKey,
  });

  await store.addEvent("attachment_added", challenge.id, null, {
    challengeId: challenge.id,
    attachmentId: created.id,
    filename: created.filename,
  });

  return json({ attachment: created }, { status: 201 });
}
