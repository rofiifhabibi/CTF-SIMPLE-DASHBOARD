import { z } from "zod";
import { getStore } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin-auth";
import { error, isJsonMutation, json, readJson } from "@/lib/server/http";

const schema = z.object({
  content: z.string().trim().min(1).max(2000),
  order: z.number().int().optional(),
  releaseAt: z.string().datetime().nullable().optional(),
});

/** FR-05: admin tambah clue. */
export async function action({ request, params }: { request: Request; params: Record<string, string | undefined> }) {
  if (request.method.toUpperCase() !== "POST") return error(405, "Method tidak diizinkan");
  if (!(await requireAdmin(request))) return error(401, "Unauthorized");
  if (!isJsonMutation(request)) return error(415, "Konten harus JSON");
  const id = params.id ?? "";
  const store = await getStore();
  const challenge = await store.getChallenge(id);
  if (!challenge) return error(404, "Challenge tidak ditemukan");

  const body = await readJson(request);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return error(400, "Input tidak valid", { issues: parsed.error.issues });

  const clue = await store.addClue(challenge.id, parsed.data.content, parsed.data.order, parsed.data.releaseAt ?? null);
  await store.addEvent("clue_added", challenge.id, null, { challengeId: challenge.id, clueId: clue.id });
  return json({ clue }, { status: 201 });
}
