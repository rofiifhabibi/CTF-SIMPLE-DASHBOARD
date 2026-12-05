import { z } from "zod";
import { getStore } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin-auth";
import { error, isJsonMutation, json, readJson } from "@/lib/server/http";

const patchSchema = z.object({
  content: z.string().trim().min(1).max(2000).optional(),
  order: z.number().int().optional(),
  releaseAt: z.string().datetime().nullable().optional(),
});

/** FR-05: admin edit/hapus clue. PATCH/DELETE. */
export async function action({ request, params }: { request: Request; params: Record<string, string | undefined> }) {
  const method = request.method.toUpperCase();
  if (!(await requireAdmin(request))) return error(401, "Unauthorized");
  const cid = params.cid ?? "";
  const store = await getStore();

  if (method === "DELETE") {
    const clue = await store.removeClue(cid);
    if (!clue) return error(404, "Clue tidak ditemukan");
    await store.addEvent("clue_removed", clue.challengeId, null, { challengeId: clue.challengeId, clueId: clue.id });
    return json({ ok: true });
  }

  if (method !== "PATCH") return error(405, "Method tidak diizinkan");

  if (!isJsonMutation(request)) return error(415, "Konten harus JSON");
  const body = await readJson(request);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return error(400, "Input tidak valid", { issues: parsed.error.issues });

  const clue = await store.updateClue(cid, parsed.data);
  if (!clue) return error(404, "Clue tidak ditemukan");
  await store.addEvent("clue_updated", clue.challengeId, null, { challengeId: clue.challengeId, clueId: clue.id });
  return json({ clue });
}
