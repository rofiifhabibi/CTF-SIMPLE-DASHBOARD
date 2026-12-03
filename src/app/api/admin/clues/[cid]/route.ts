import { z } from "zod";
import { getStore } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin-auth";
import { error, isJsonMutation, json, readJson } from "@/lib/server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const patchSchema = z.object({
  content: z.string().trim().min(1).max(2000).optional(),
  order: z.number().int().optional(),
  releaseAt: z.string().datetime().nullable().optional(),
});

/** FR-05: admin edit clue. */
export async function PATCH(req: Request, { params }: { params: Promise<{ cid: string }> }) {
  if (!(await requireAdmin())) return error(401, "Unauthorized");
  if (!isJsonMutation(req)) return error(415, "Konten harus JSON");
  const { cid } = await params;
  const body = await readJson(req);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return error(400, "Input tidak valid", { issues: parsed.error.issues });

  const store = await getStore();
  const clue = await store.updateClue(cid, parsed.data);
  if (!clue) return error(404, "Clue tidak ditemukan");
  await store.addEvent("clue_updated", clue.challengeId, null, { challengeId: clue.challengeId, clueId: clue.id });
  return json({ clue });
}

/** FR-05: admin hapus clue. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ cid: string }> }) {
  if (!(await requireAdmin())) return error(401, "Unauthorized");
  const { cid } = await params;
  const store = await getStore();
  const clue = await store.removeClue(cid);
  if (!clue) return error(404, "Clue tidak ditemukan");
  await store.addEvent("clue_removed", clue.challengeId, null, { challengeId: clue.challengeId, clueId: clue.id });
  return json({ ok: true });
}
