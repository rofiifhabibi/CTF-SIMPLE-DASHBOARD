// Skema produksi untuk serverless Postgres (PRD §7 + §8 rekomendasi Drizzle).
// Runtime default memakai FileStore (src/lib/server/file-store.ts) supaya app
// jalan tanpa DB eksternal. Tukar getStore() di src/lib/server/db.ts dengan
// implementasi Postgres yang memakai skema ini. Migration SQL: drizzle/0000_init.sql
//
// `flagHash` + `flagSalt`, TIDAK ada flag plaintext. Flag tidak pernah ke klien.

import { boolean, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  name: varchar("name", { length: 40 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
});

export const challenges = pgTable("challenges", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 60 }).notNull().unique(),
  title: varchar("title", { length: 120 }).notNull(),
  description: text("description").notNull().default(""),
  category: varchar("category", { length: 60 }).notNull().default("Misc"),
  difficulty: varchar("difficulty", { length: 10 }).notNull().default("easy"),
  points: integer("points"),
  flagHash: varchar("flag_hash", { length: 64 }).notNull(),
  flagSalt: varchar("flag_salt", { length: 64 }).notNull(),
  flagType: varchar("flag_type", { length: 20 }).notNull().default("case_insensitive"),
  isActive: boolean("is_active").notNull().default(true),
  releaseAt: timestamp("release_at", { withTimezone: true }),
  createdBy: varchar("created_by", { length: 40 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const attachments = pgTable("attachments", {
  id: uuid("id").primaryKey().defaultRandom(),
  challengeId: uuid("challenge_id").notNull().references(() => challenges.id, { onDelete: "cascade" }),
  filename: varchar("filename", { length: 255 }).notNull(),
  url: text("url").notNull(),
  size: integer("size").notNull().default(0),
  contentType: varchar("content_type", { length: 100 }).notNull().default("application/octet-stream"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  storageKey: text("storage_key"),
});

export const clues = pgTable("clues", {
  id: uuid("id").primaryKey().defaultRandom(),
  challengeId: uuid("challenge_id").notNull().references(() => challenges.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  order: integer("order").notNull().default(0),
  releaseAt: timestamp("release_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const solves = pgTable(
  "solves",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    challengeId: uuid("challenge_id").notNull().references(() => challenges.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull(),
    userName: varchar("user_name", { length: 40 }).notNull(),
    solvedAt: timestamp("solved_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("solves_challenge_user_unique").on(t.challengeId, t.userId)]
);

export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),
  seq: integer("seq").notNull(), // kursor feed monotonik
  type: varchar("type", { length: 30 }).notNull(),
  challengeId: uuid("challenge_id"),
  userId: uuid("user_id"),
  payload: jsonb("payload").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// first blood per challenge = MIN(solved_at) di `solves`.
