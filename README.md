# CTF Dashboard — FIRST BLOOD

Dashboard CTF ringan & serverless sesuai `PRD.md`. **React Router + TSX + Tailwind CSS**, bahasa UI **Bahasa Indonesia**, gaya **kartun pastel**.

Peserta **hanya memasukkan nama**, unduh **attachment**, **submit flag** (verifikasi server-side), dan lihat **first blood** (1 pemenang per challenge). Saat ada yang solve, **semua** pengguna dapat **notifikasi visual + suara keras** (Web Audio API), feed realtime, anti-spam. Admin terpisah di `/admin` dengan **ADMIN_SECRET**, bisa **membuat & memodifikasi** challenge, **attachment**, **clue**, aktifkan/rilis.

## Menjalankan

```bash
npm install
cp .env.example .env        # set ADMIN_SECRET!
npm run dev                 # http://localhost:5173
```

Produksi:

```bash
npm run build && npm run start

```

Cek tipe: `npm run typecheck`. Build: `npm run build`.

## Env

| Var | Wajib | Keterangan |
|-----|-------|-----------|
| `ADMIN_SECRET` | **production** | Secret login `/admin`. Default dev `dev-admin-secret-change-me`. |
| `DATABASE_URL` | opsional | Serverless Postgres. Default runtime memakai **file JSON** `data/db.json`. Lihat §Produksi. |
| `BLOB_READ_WRITE_TOKEN` | opsional | Vercel Blob untuk attachment. Default simpan lokal `data/uploads`. |

**Jangan** kirim secret ke klien (tidak ada env publik; React Router hanya mengekspos `VITE_*`).

## Persona & peran

- **Peserta:** tanpa akun/password. `userId` = **UUID anonim** dibuat klien & disimpan `localStorage`, tidak ditampilkan. Nama hanya untuk tampilan. Nama duplikat diizinkan (keunikan dari `userId`).
- **Admin:** `/admin`, verifikasi **setiap request** server-side. Cookie `httpOnly` `Secure` `SameSite=Strict`, rate-limit login, CSRF ringan (origin check + JSON), `ADMIN_SECRET` env server.

> PRD §9: tanpa auth peserta, first blood bisa dipalsukan. Ini **disengaja** untuk event kecil; sampaikan ke peserta. Flag tetap aman server-side.

## Keamanan (PRD §9)

- **Flag server-side only.** Simpan `flagHash` = SHA-256(`flagSalt` + normalized flag) + `flagSalt` per challenge. Flag **tidak** plaintext, **tidak** di bundle klien, **tidak** di response API, **tidak** dikirim via realtime. Response submit hanya `{ correct }`. Normalisasi `trim` (+ lowercase untuk `case_insensitive`), perbandingan `timingSafeEqual`.
- **Rate limit** submit per user/challenge + global, lockout ringan; rate-limit login admin. (In-memory per instance; untuk multi-instance pakai Upstash Redis/Vercel KV.)
- **Attachment:** batasi tipe & ukuran (10MB), sanitize filename, `Content-Disposition: attachment`, `nosniff`, tidak eksekusi, cegah path traversal. (Vercel Blob/S3 + signed URL sebagai peningkatan.)
- **CSRF** + origin check untuk mutasi; `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`.
- **Audit:** tabel `events` menyimpan siapa/apa/kapan.

## First blood & notifikasi suara (PRD §6)

- **Pemenang = 1 user pertama** (`solvedAt` minimal per challenge). `solves` `UNIQUE(challengeId, userId)`. Badge **🩸 FIRST BLOOD**. Peserta lain tetap bisa solve tapi bukan pemenang. Clue/info update **tidak** mereset pemenang.
- **Broadcast:** event `solve` / `first_blood`, payload `{ type, challengeId, challengeTitle, userId, userName, solvedAt, isFirstBlood }`, **tanpa flag**. Semua klien.
- **Realtime MVP serverless:** **polling** `GET /api/feed?since=cursor` tiap **2.5 detik**. Reconnect + replay sejak kursor. (Peningkatan: SSE/WebSocket via layanan terkelola Ably/Pusher/Supabase; hindari WS long-lived di serverless.)
- **Suara keras:** Web Audio API, suara `solve` + `first_blood` lebih keras/efek ekstra. **Unlock audio** klik pertama, simpan `audioUnlocked`. **Mute + volume** lokal. Default **ON** setelah unlock. **Anti-spam:** dedupe `eventId`, hanya event baru setelah masuk, tidak re-play saat refresh/reconnect. **Fallback visual** toast/overlay + `aria-live`. Semua (admin & user).
- FR-05 event `challenge_updated` / `clue_added` memicu notifikasi visual (suara ringan, beda dari suara solve).

## Arsitektur & data (PRD §7/§8)

Serverless, stateless, DB pooling disarankan. Default **FileStore** (JSON `data/db.json`, atomic write, in-memory + jatuh balik memory-only bila FS read-only). Abstraksi `Store` (`src/lib/server/store.tsx`). Skema produksi **serverless Postgres + Drizzle** disertakan: `src/db/schema.tsx` + `drizzle/0000_init.sql`.

Tabel: `users`, `challenges`, `attachments`, `clues`, `solves`, `events`.

**Challenge:** `id, slug(unique), title, description, category, difficulty, points?, flagHash, flagSalt, flagType, isActive, releaseAt, createdBy, createdAt, updatedAt`.
**Attachment:** `id, challengeId, filename, url, size, contentType, createdAt`. **Clue:** `id, challengeId, content, order, releaseAt, createdAt, updatedAt`. **Solve:** `id, challengeId, userId, userName, solvedAt`. **Event:** `id, seq, type, challengeId, userId, payload, createdAt`.

**Contoh konten §12** di-seed saat DB kosong: 3 challenge (`Web - Robots & Secrets`, `Crypto - Caesar's Revenge`, `Forensics - Hidden in Plain Sight`) + 1 attachment + 1–2 clue + flag unik.

### API

Publik:
- `POST /api/session` — buat/ambil user by name
- `GET  /api/challenges` — daftar aktif & rilis (+first blood, solverCount)
- `GET  /api/challenges/:id` — detail + clue + attachment + first blood (`:id` id atau slug)
- `POST /api/challenges/:id/submit` — cek flag (rate-limited) → `{ correct }`
- `GET  /api/feed?since=cursor` — event baru + `nextCursor`
- `GET  /api/challenges/:id/first-blood`
- `GET  /api/attachments/:aid` — unduh

Admin (`ADMIN_SECRET`, server-verified):
- `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/me`
- `POST /api/admin/challenges`, `GET /api/admin/challenges`, `GET/PATCH/DELETE /api/admin/challenges/:id`
- `POST /api/admin/challenges/:id/attachments`, `DELETE /api/admin/attachments/:aid`
- `POST /api/admin/challenges/:id/clues`, `PATCH/DELETE /api/admin/clues/:cid`
- `GET /api/admin/feed`, `GET /api/admin/solves`

## UI/UX kartun pastel (PRD §10)

Palet `#FFF9F0`, pink `#FFB3C1`, mint `#A8E6CF`, peach `#FFD3B6`, sky `#A0C4FF`, lavender `#C8B6FF`, butter `#FFF3B0`, teal `#B5EAD7`; teks `#2D2D2D`/`#5A5A6E`; success `#8FD9A8`, error `#FF9AA2`, first-blood `#FFD700`+`#FF6F61`. Sudut rounded, bayangan lembut "chunky", kartu kartun, mascot emoji. Font rounded **Fredoka/Nunito**, mono **JetBrains Mono** untuk flag. Kontras AA, fokus terlihat, keyboard, `aria-live`, `prefers-reduced-motion`, responsive mobile-first, tidak mengandalkan warna saja. Komponen: `ChallengeCard`, `FirstBloodBadge`, `FlagInput`, `ClueList`, `AttachmentList`, `NotificationToast`, `SoundToggle`, `SolveFeed`, Admin forms.

## Struktur

```
src/root.tsx        root layout React Router (NotificationProvider)
src/routes.tsx      definisi rute React Router (halaman + API resource route)
src/routes/         halaman (.tsx) + API route (.tsx, lihat §API)
src/entry.server.tsx SSR server + header keamanan
src/globals.css     Tailwind + tema kartun pastel
src/components/     komponen kartun pastel (TSX)
src/lib/            klien (audio, identity, feed) + tipe
src/lib/server/     store, flag, auth, rate-limit, seed, http
src/db/schema.tsx   skema Drizzle Postgres
drizzle/            SQL migration
data/               runtime FileStore (db.json + uploads)
```

## Produksi

1. Set `ADMIN_SECRET`.
2. **Serverless Postgres** (Vercel/Neon/Supabase) + `DATABASE_URL`; pakai `src/db/schema.tsx`, jalankan `drizzle/0000_init.sql`, tukar `getStore()` ke implementasi Drizzle/Postgres.
3. **Vercel Blob** (`BLOB_READ_WRITE_TOKEN`) atau S3 + signed URL untuk attachment; jangan pakai filesystem lokal (read-only di Vercel).
4. Rate limit terdistribusi (**Upstash Redis**/Vercel KV); admin session & realtime opsional di KV / layanan terkeloda.
5. Realtime: SSE/WebSocket via **Ably/Pusher/Supabase/PartyKit**; fallback polling.
6. `ADMIN_SECRET` kuat; `Secure` cookie di production.

### Catatan scope MVP (PRD §2 non-goals)
Tanpa akun penuh, scoring/leaderboard kompleks, anti-cheat ketat, live container, multi-bahasa penuh. Scoring/leaderboard & reset first blood admin = stretch.

### Batas jujur
- Persistensi default file JSON tidak untuk multi-instance serverless tanpa shared storage; gunakan Postgres di produksi.
- Rate limit in-memory per instance; pakai KV untuk multi-instance.
- First blood bisa dipalsukan karena identitas hanya nama (PRD §9 risiko).
- Skema Drizzle & migration disertakan; path runtime Postgres **tidak** diuji di lingkungan ini (tidak ada DB), default memakai FileStore yang teruji.
