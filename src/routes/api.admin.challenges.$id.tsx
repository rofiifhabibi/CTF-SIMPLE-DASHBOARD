import { z } from "zod";
import { getStore } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin-auth";
import { error, isJsonMutation, json, readJson } from "@/lib/server/http";
import { toAdminChallenge } from "@/lib/types";

const patchSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  description: z.string().max(5000).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  points: z.number().int().min(0).nullable().optional(),
  flag: z.string().min(1).max(500).optional(), // kosongkan untuk tidak mengubah flag
  flagType: z.enum(["exact", "case_insensitive"]).optional(),
  isActive: z.boolean().optional(),
  releaseAt: z.string().datetime().nullable().optional(),
  slug: z.string().trim().min(1).max(60).optional(),
});

/** Detail admin (tanpa flag plaintext). */
export async function loader({ request, params }: { request: Request; params: Record<string, string | undefined> }) {
  if (!(await requireAdmin(request))) return error(401, "Unauthorized");
  const id = params.id ?? "";
  const store = await getStore();
  const challenge = await store.getChallenge(id);
  if (!challenge) return error(404, "Challenge tidak ditemukan");
  const [clues, attachments] = await Promise.all([store.listClues(challenge.id), store.listAttachments(challenge.id)]);
  return json({ challenge: toAdminChallenge(challenge), clues, attachments });
}

/** FR-05: admin modifikasi info/flag/aktif/rilis. Perubahan langsung terlihat user. PATCH/DELETE. */
export async function action({ request, params }: { request: Request; params: Record<string, string | undefined> }) {
  const method = request.method.toUpperCase();
  if (!(await requireAdmin(request))) return error(401, "Unauthorized");
  const id = params.id ?? "";
  const store = await getStore();

  if (method === "DELETE") {
    const challenge = await store.getChallenge(id);
    if (!challenge) return error(404, "Challenge tidak ditemukan");
    await store.deleteChallenge(challenge.id);
    await store.addEvent("challenge_removed", challenge.id, null, { challengeId: challenge.id, challengeTitle: challenge.title });
    return json({ ok: true });
  }

  if (method !== "PATCH") return error(405, "Method tidak diizinkan");

  // PATCH
  if (!isJsonMutation(request)) return error(415, "Konten harus JSON");
  const body = await readJson(request);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return error(400, "Input tidak valid", { issues: parsed.error.issues });

  const updated = await store.updateChallenge(id, parsed.data);
  if (!updated) return error(404, "Challenge tidak ditemukan");

  await store.addEvent("challenge_updated", updated.id, null, {
    challengeId: updated.id,
    challengeTitle: updated.title,
  });

  return json({ challenge: toAdminChallenge(updated) });
}
