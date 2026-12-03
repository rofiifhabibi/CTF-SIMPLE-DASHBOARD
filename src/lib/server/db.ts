import path from "node:path";
import { FileStore } from "./file-store";
import { seedIfEmpty } from "./seed";
import type { Store } from "./store";

let singleton: Promise<Store> | null = null;

/**
 * Store singleton. Serverless-safe: dibuat sekali per instance; state tidak
 * diasumsikan persisten antar instance (PRD §11). Bila `DATABASE_URL` diset,
 * titik ekstensi ada di sini untuk mengembalikan implementasi Postgres/Drizzle
 * (skema: src/db/schema.ts). Saat ini memakai FileStore (JSON) default.
 */
export function getStore(): Promise<Store> {
  if (!singleton) {
    const file = path.join(process.cwd(), "data", "db.json");
    const store = new FileStore(file);
    singleton = seedIfEmpty(store).then(() => store as Store);
  }
  return singleton;
}
