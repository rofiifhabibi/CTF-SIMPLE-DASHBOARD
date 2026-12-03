import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { FlagType } from "@/lib/types";

/** Normalisasi flag sebelum hashing/perbandingan. */
export function normalizeFlag(flag: string, flagType: FlagType): string {
  const trimmed = flag.trim();
  return flagType === "case_insensitive" ? trimmed.toLowerCase() : trimmed;
}

export function hashFlag(flag: string, flagType: FlagType, salt: string): string {
  const normalized = normalizeFlag(flag, flagType);
  return createHash("sha256").update(`${salt}:${normalized}`, "utf8").digest("hex");
}

export function generateSalt(): string {
  return randomBytes(16).toString("hex");
}

export function checkFlag(
  submitted: string,
  storedHash: string,
  flagType: FlagType,
  salt: string
): boolean {
  const candidate = hashFlag(submitted, flagType, salt);
  const a = Buffer.from(candidate, "utf8");
  const b = Buffer.from(storedHash, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
