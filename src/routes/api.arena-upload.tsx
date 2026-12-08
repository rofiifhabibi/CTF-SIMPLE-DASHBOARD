import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/server/admin-auth";
import { json } from "@/lib/server/http";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const MAX_SIZE = 15 * 1024 * 1024; // 15 MB

export async function action({ request }: { request: Request }) {
  if (request.method.toUpperCase() !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }
  if (!(await requireAdmin(request))) {
    return json({ error: "Akses admin diperlukan" }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return json({ error: "File tidak ditemukan atau kosong" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return json({ error: "Ukuran file maksimal 15 MB" }, { status: 400 });
  }

  const safeBase = path.basename(file.name).replace(/[^a-zA-Z0-9._-]/g, "_") || "bukti.bin";
  const storedName = `${randomUUID().slice(0, 8)}-${safeBase}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const buf = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(UPLOAD_DIR, storedName), buf);

  const ext = path.extname(safeBase).toLowerCase();
  const isImage = [".jpg", ".jpeg", ".png", ".gif", ".webp"].includes(ext);

  return json({
    ok: true,
    filename: safeBase,
    storedName,
    url: `/api/arena-upload/${encodeURIComponent(storedName)}`,
    isImage,
    size: file.size,
  });
}
