import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getStore } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin-auth";
import { error, json } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const MAX_BYTES = 10 * 1024 * 1024;

/** FR-05: admin ubah/ganti attachment. JSON rename ATAU multipart ganti file. */
export async function PATCH(req: Request, { params }: { params: Promise<{ aid: string }> }) {
  if (!(await requireAdmin())) return error(401, "Unauthorized");
  const { aid } = await params;
  const store = await getStore();
  const existing = await store.getAttachment(aid);
  if (!existing) return error(404, "Attachment tidak ditemukan");

  const contentType = req.headers.get("content-type") ?? "";
  const patch: { filename?: string; contentType?: string; storageKey?: string; size?: number; url?: string } = {};
  let oldStorageKey: string | null = null;

  if (contentType.includes("multipart/form-data")) {
    let form: FormData;
    try { form = await req.formData(); } catch { return error(400, "Form data tidak valid"); }
    const file = form.get("file");
    const name = form.get("filename");
    if (typeof name === "string" && name.trim()) patch.filename = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
    if (file instanceof File) {
      if (file.size > MAX_BYTES) return error(413, "Ukuran file terlalu besar (maks 10MB)");
      const safeBase = path.basename(file.name).replace(/[^a-zA-Z0-9._-]/g, "_") || existing.filename;
      const storageKey = `${randomUUID()}-${safeBase}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      try {
        await fs.mkdir(UPLOAD_DIR, { recursive: true });
        await fs.writeFile(path.join(UPLOAD_DIR, storageKey), buffer);
      } catch { return error(500, "Gagal menyimpan file"); }
      oldStorageKey = existing.storageKey;
      patch.storageKey = storageKey;
      patch.size = buffer.length;
      patch.contentType = file.type || existing.contentType;
      patch.filename = patch.filename ?? safeBase;
    }
  } else {
    try {
      const body = (await req.json()) as { filename?: string };
      if (typeof body?.filename === "string" && body.filename.trim()) patch.filename = path.basename(body.filename).replace(/[^a-zA-Z0-9._-]/g, "_");
    } catch { return error(400, "Body tidak valid"); }
  }

  if (Object.keys(patch).length === 0) return error(400, "Tidak ada perubahan");
  const updated = await store.updateAttachment(aid, patch);
  if (!updated) return error(404, "Attachment tidak ditemukan");

  // hapus file lama kalau diganti
  if (oldStorageKey && oldStorageKey !== updated.storageKey) {
    try { await fs.unlink(path.join(UPLOAD_DIR, path.basename(oldStorageKey))); } catch { /* abaikan */ }
  }

  await store.addEvent("attachment_added", updated.challengeId, null, { challengeId: updated.challengeId, attachmentId: updated.id, replaced: true });
  return json({ attachment: updated });
}

/** FR-05: admin hapus attachment. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ aid: string }> }) {
  if (!(await requireAdmin())) return error(401, "Unauthorized");
  const { aid } = await params;
  const store = await getStore();
  const removed = await store.removeAttachment(aid);
  if (!removed) return error(404, "Attachment tidak ditemukan");

  if (removed.storageKey) {
    const safeName = path.basename(removed.storageKey);
    try { await fs.unlink(path.join(UPLOAD_DIR, safeName)); } catch { /* abaikan */ }
  }

  await store.addEvent("attachment_removed", removed.challengeId, null, { challengeId: removed.challengeId, attachmentId: removed.id });
  return json({ ok: true });
}
