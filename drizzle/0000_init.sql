-- Migration awal serverless Postgres (PRD §7). Jalankan di produksi saat memakai
-- implementasi Drizzle/Postgres. Runtime default memakai FileStore.
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY,
  name varchar(40) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug varchar(60) NOT NULL UNIQUE,
  title varchar(120) NOT NULL,
  description text NOT NULL DEFAULT '',
  category varchar(60) NOT NULL DEFAULT 'Misc',
  difficulty varchar(10) NOT NULL DEFAULT 'easy',
  points integer,
  flag_hash varchar(64) NOT NULL,
  flag_salt varchar(64) NOT NULL,
  flag_type varchar(20) NOT NULL DEFAULT 'case_insensitive',
  is_active boolean NOT NULL DEFAULT true,
  release_at timestamptz,
  created_by varchar(40),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  filename varchar(255) NOT NULL,
  url text NOT NULL,
  size integer NOT NULL DEFAULT 0,
  content_type varchar(100) NOT NULL DEFAULT 'application/octet-stream',
  created_at timestamptz NOT NULL DEFAULT now(),
  storage_key text
);

CREATE TABLE IF NOT EXISTS clues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  content text NOT NULL,
  "order" integer NOT NULL DEFAULT 0,
  release_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS solves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  user_name varchar(40) NOT NULL,
  solved_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS solves_challenge_user_unique ON solves (challenge_id, user_id);

CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seq integer NOT NULL,
  type varchar(30) NOT NULL,
  challenge_id uuid,
  user_id uuid,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS events_seq_idx ON events (seq);
