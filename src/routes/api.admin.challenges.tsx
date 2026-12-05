import { z } from "zod";
import { getStore } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/admin-auth";
import { slugify } from "@/lib/server/challenges";
import { error, isJsonMutation, json, readJson } from "@/lib/server/http";
import { toAdminChallenge } from "@/lib/types";

const createSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().max(5000).default(""),
  category: z.string().trim().min(1).max(60).default("Misc"),
  difficulty: z.enum(["easy", "medium", "hard"]).default("easy"),
  points: z.number().int().min(0).nullable().optional(),
  flag: z.string().min(1).max(500),
  flagType: z.enum(["exact", "case_insensitive"]).default("case_insensitive"),
  isActive: z.boolean().default(true),
  releaseAt: z.string().datetime().nullable().optional(),
  slug: z.string().trim().max(60).optional(),
  createdBy: z.string().max(40).nullable().optional(),
});

/** GET semua challenge (admin lihat nonaktif & belum rilis). Tanpa flag. */
export async function loader({ request }: { request: Request }) {
  if (!(await requireAdmin(request))) return error(401, "Unauthorized");
  const store = await getStore();
  const all = await store.listChallenges();
  return json({ challenges: all.map(toAdminChallenge) });
}

/** FR-04: admin buat soal. Server-verified ADMIN_SECRET. */
export async function action({ request }: { request: Request }) {
  if (request.method.toUpperCase() !== "POST") return error(405, "Method tidak diizinkan");
  if (!(await requireAdmin(request))) return error(401, "Unauthorized");
  if (!isJsonMutation(request)) return error(415, "Konten harus JSON");
  const body = await readJson(request);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return error(400, "Input tidak valid", { issues: parsed.error.issues });

  const store = await getStore();
  const d = parsed.data;

  // slug unik
  let slug = slugify(d.slug && d.slug.length ? d.slug : d.title) || `challenge-${Date.now()}`;
  const existing = await store.listChallenges();
  if (existing.some((c) => c.slug === slug)) {
    let i = 2;
    while (existing.some((c) => c.slug === `${slug}-${i}`)) i++;
    slug = `${slug}-${i}`;
  }

  const challenge = await store.createChallenge({
    slug,
    title: d.title,
    description: d.description ?? "",
    category: d.category ?? "Misc",
    difficulty: d.difficulty ?? "easy",
    points: d.points ?? null,
    flag: d.flag,
    flagType: d.flagType ?? "case_insensitive",
    isActive: d.isActive ?? true,
    releaseAt: d.releaseAt ?? null,
    createdBy: d.createdBy ?? null,
  });

  await store.addEvent("challenge_created", challenge.id, null, {
    challengeId: challenge.id,
    challengeTitle: challenge.title,
  });

  return json({ challenge: toAdminChallenge(challenge) }, { status: 201 });
}
