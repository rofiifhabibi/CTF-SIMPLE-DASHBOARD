import { z } from "zod";
import { getStore } from "@/lib/server/db";
import { isReleased } from "@/lib/server/challenges";
import { checkFlag } from "@/lib/server/flag";
import { error, isJsonMutation, json, readJson } from "@/lib/server/http";
import { clearFailures, isLocked, rateLimit, recordFailure } from "@/lib/server/rate-limit";
import type { SolveEventPayload } from "@/lib/types";

const schema = z.object({
  flag: z.string().min(1, "Flag kosong").max(500),
  userId: z.string().uuid(),
  userName: z.string().trim().min(1).max(40),
});

/**
 * FR-03: verifikasi flag SERVER-SIDE. Response hanya { correct } (+meta).
 * Flag TIDAK pernah dikirim ke klien. Rate limit + lockout ringan.
 */
export async function action({ request, params }: { request: Request; params: Record<string, string | undefined> }) {
  if (request.method.toUpperCase() !== "POST") return error(405, "Method tidak diizinkan");
  if (!isJsonMutation(request)) return error(415, "Konten harus JSON");
  const id = params.id ?? "";
  const body = await readJson(request);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return error(400, "Input tidak valid", { issues: parsed.error.issues });

  const { flag, userId, userName } = parsed.data;
  const store = await getStore();
  const challenge = await store.getChallenge(id);
  if (!challenge || !isReleased(challenge)) return error(404, "Challenge tidak ditemukan");

  const rlKey = `submit:${userId}:${challenge.id}`;
  // Rate limit per user/challenge + global per user.
  const perPair = rateLimit(rlKey, 8, 10_000);
  const perUser = rateLimit(`submit-user:${userId}`, 30, 10_000);
  if (isLocked(rlKey) || !perPair.ok || !perUser.ok) {
    return error(429, "Terlalu banyak percobaan. Tunggu sebentar.", {
      retryAfterMs: Math.max(perPair.retryAfterMs, perUser.retryAfterMs),
    });
  }

  const correct = checkFlag(flag, challenge.flagHash, challenge.flagType, challenge.flagSalt);
  if (!correct) {
    recordFailure(rlKey, 20, 30_000); // lockout ringan setelah banyak gagal
    // Response hanya correct:false. Tidak membocorkan apa pun.
    return json({ correct: false });
  }

  clearFailures(rlKey);

  const { alreadySolved, solve, isFirstBlood } = await store.addSolve(challenge.id, userId, userName);

  // FR-08: broadcast event solve/first_blood ke semua klien. Flag tidak ikut.
  if (!alreadySolved && solve) {
    const base: SolveEventPayload = {
      type: isFirstBlood ? "first_blood" : "solve",
      challengeId: challenge.id,
      challengeTitle: challenge.title,
      userId,
      userName,
      solvedAt: solve.solvedAt,
      isFirstBlood,
    };
    // Satu event; type 'first_blood' untuk pemenang. Frontend memainkan suara.
    await store.addEvent(isFirstBlood ? "first_blood" : "solve", challenge.id, userId, base as unknown as Record<string, unknown>);
  }

  const firstBlood = await store.firstBlood(challenge.id);
  return json({
    correct: true,
    alreadySolved,
    isFirstBlood,
    firstBlood,
  });
}
