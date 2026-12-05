// Rate limit ringan per proses (in-memory). PRD menyarankan Upstash Redis /
// Vercel KV untuk multi-instance; di sini cukup untuk MVP + dokumentasi.
// CATATAN serverless: state tidak dibagikan antar instance.

interface Bucket {
  hits: number[]; // timestamps (ms)
  lockedUntil: number;
  failures: number;
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  ok: boolean;
  retryAfterMs: number;
}

/**
 * @param key kunci unik, mis. `submit:${userId}:${challengeId}`
 * @param limit maks permintaan per window
 * @param windowMs panjang window
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b) {
    b = { hits: [], lockedUntil: 0, failures: 0 };
    buckets.set(key, b);
  }
  if (b.lockedUntil > now) return { ok: false, retryAfterMs: b.lockedUntil - now };
  b.hits = b.hits.filter((t) => now - t < windowMs);
  if (b.hits.length >= limit) {
    b.lockedUntil = now + windowMs;
    return { ok: false, retryAfterMs: windowMs };
  }
  b.hits.push(now);
  return { ok: true, retryAfterMs: 0 };
}

/** Catat kegagalan (flag salah) untuk lockout ringan. */
export function recordFailure(key: string, maxFailures: number, lockMs: number) {
  const now = Date.now();
  const b = buckets.get(key) ?? { hits: [], lockedUntil: 0, failures: 0 };
  b.failures += 1;
  if (b.failures >= maxFailures) {
    b.lockedUntil = now + lockMs;
    b.failures = 0;
  }
  buckets.set(key, b);
}

export function clearFailures(key: string) {
  const b = buckets.get(key);
  if (b) b.failures = 0;
}

export function isLocked(key: string): boolean {
  const b = buckets.get(key);
  return !!b && b.lockedUntil > Date.now();
}

// untuk rate-limit login admin
const loginAttempts = new Map<string, number[]>();
export function rateLimitLogin(key: string, limit = 5, windowMs = 60_000): RateLimitResult {
  const now = Date.now();
  const arr = (loginAttempts.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= limit) return { ok: false, retryAfterMs: windowMs };
  arr.push(now);
  loginAttempts.set(key, arr);
  return { ok: true, retryAfterMs: 0 };
}
