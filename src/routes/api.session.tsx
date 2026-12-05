import { z } from "zod";
import { getStore } from "@/lib/server/db";
import { error, isJsonMutation, json, readJson } from "@/lib/server/http";

const schema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(40),
  userId: z.string().uuid().optional(),
});

/** FR-01: peserta hanya perlu memasukkan nama. userId anonim dari klien. */
export async function action({ request }: { request: Request }) {
  if (request.method.toUpperCase() !== "POST") return error(405, "Method tidak diizinkan");
  if (!isJsonMutation(request)) return error(415, "Konten harus JSON");
  const body = await readJson(request);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return error(400, "Nama tidak valid", { issues: parsed.error.issues });
  const store = await getStore();
  const user = await store.upsertUser(parsed.data.name, parsed.data.userId);
  // userId tidak dikirim balik ke orang lain; klien menyimpan di localStorage.
  return json({ userId: user.id, name: user.name, createdAt: user.createdAt });
}
