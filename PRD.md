# PRD — CTF Dashboard (FIRST BLOOD)

**Nama proyek:** CTF Dashboard
**Versi:** 0.1 (draft)
**Status:** Draft untuk direview
**Target deploy:** Vercel (serverless)
**Bahasa UI default:** Bahasa Indonesia
**Gaya visual:** Kartun + pastel

---

## 1. Ringkasan

Sebuah website dashboard Capture The Flag (CTF) yang ringan dan serverless. Peserta **hanya perlu memasukkan nama**, bisa **mengunduh attachment** soal, dan **mengirim flag**. Admin bisa **membuat soal** serta **mengubah informasi, attachment, atau clue** kapan saja. Tiap challenge hanya punya **1 pemenang: peserta yang pertama menyelesaikan (first blood)**. **Semua** pengguna (admin & peserta) menerima **notifikasi visual + suara keras** saat ada yang solve, dan bisa melihat siapa pemenang/first blood tiap challenge.

Kasus utama: event CTF kecil dengan **~3 challenge**, tapi arsitektur mendukung lebih banyak.

---

## 2. Latar Belakang & Tujuan

### Tujuan
- Menyediakan dashboard CTF yang **gampang dipakai**: peserta cukup ketik nama.
- Mengurangi hambatan admin: buat & ubah soal, lampiran, clue tanpa redeploy.
- Memberi feedback cepat saat flag benar.
- Menonjolkan **first blood / pemenang** tiap challenge.
- Memberi sensasi event dengan **notifikasi suara keras real-time** ke semua orang.
- **Serverless** agar deploy & scale di Vercel murah dan simpel.
- Gaya **kartun pastel** agar ramah, menyenangkan, tetap kekinian.

### Non-goals (di luar cakupan MVP)
- Sistem akun penuh (email/password/OAuth) untuk peserta. *(peserta hanya nama)*
- Scoring/leaderboard kompleks. *(di luar requirement; pemenang = first blood; bisa ditambah nanti)*
- Anti-cheat mendalam / verifikasi identitas ketat.
- Live container/instance per tim untuk challenge dinamis. *(attachment statis cukup)*
- Multi-bahasa penuh. *(default ID; struktur siap i18n)*

---

## 3. Persona & Peran

### User / Peserta
- Tidak perlu daftar; **cukup input nama**.
- Tidak ada password. Identitas = nama tampil + `userId` anonim internal.
- Bisa melihat daftar challenge, detail, clue, mengunduh attachment, submit flag, melihat first blood, mendengar notifikasi.

### Admin / Penyelenggara
- Terpisah dari peserta. Akses area `/admin` lewat **secret/token admin** (env server), **bukan** hanya nama.
- Bisa **membuat** challenge, **mengubah** info, **mengganti/menambah/menghapus attachment**, **menambah/mengubah/menghapus clue**, mengaktifkan/nonaktifkan, mengatur waktu rilis, melihat semua first blood & feed, menerima notifikasi suara.

### Identitas (penting)
Karena user hanya input nama:
- Sistem membuat **`userId` = UUID anonim** di sisi klien (localStorage), **tidak ditampilkan**. Ini menjaga first-blood tetap adil walau ada nama kembar.
- **Nama** hanya untuk ditampilkan.
- Pertimbangan produk: izinkan nama duplikat (karena `userId` unik) atau paksa nama unik. *(lihat Pertanyaan Terbuka)*

---

## 4. Kebutuhan Fungsional

| ID | Kebutuhan | Terkait kriteria | Prioritas |
|----|-----------|------------------|-----------|
| FR-01 | Peserta **hanya memasukkan nama** untuk masuk; disimpan & dipakai lintas sesi. | Kriteria 1 | Must |
| FR-02 | Peserta dapat **mengambil/unduh attachment** soal. | Kriteria 2 | Must |
| FR-03 | Peserta dapat **memasukkan flag**; verifikasi **server-side**; feedback benar/salah. | Kriteria 3 | Must |
| FR-04 | Admin dapat **membuat soal** (info, kategori, poin opsional, flag, attachment, clue, difficulty, rilis). | Kriteria 4 | Must |
| FR-05 | Admin dapat **memodifikasi** informasi, attachment, atau clue. | Kriteria 5 | Must |
| FR-06 | **First blood**: admin & user melihat **user pertama** yang menyelesaikan tiap challenge. | Kriteria 6 | Must |
| FR-07 | **1 pemenang per challenge** = first blood; pemenang ditandai jelas. | Kriteria 6 | Must |
| FR-08 | Saat **ada yang solve**, **semua** pengguna dapat **notifikasi + suara keras**. | Kriteria 6 | Must |
| FR-09 | Feed/riwayat solve real-time & bisa di-replay. | Kriteria 6 | Should |
| FR-10 | Tombol mute/volume & unlock audio. | Kriteria 6 | Should |
| FR-11 | **Loud notification** tidak membanjiri (dedupe, hanya event baru). | Kriteria 6 | Should |

### Detail utama

**FR-01 Nama saja.** Layar pertama: satu field "Masukkan nama kamu". Tidak ada email/password. Nama tersimpan lokal & bisa diubah. Pembuatan `userId` anonim otomatis.

**FR-02 Attachment.** Tiap challenge bisa punya 0..n file. Unduh langsung. File disimpan di object storage (Vercel Blob/S3). Admin unggah/mengganti. URL aman (signed bila perlu). Tipe & ukuran dibatasi.

**FR-03 Submit flag.** Field input + tombol. Server membandingkan flag (ternormalisasi) dengan flag tersimpan **di server**. Response hanya `{ correct: true/false }`. Flag **tidak pernah** dikirim ke klien. *Rate limit* per user/challenge. Mencegah brute-force. Solve pertama tercatat.

**FR-04 Admin buat soal.** Form admin: `title`, `description/info`, `category`, `difficulty`, `points` (opsional), `flag`, `flagType`, `isActive`, `releaseAt`, attachment(s), clue(s), `slug`. Disimpan di DB. Admin-only (server-verified).

**FR-05 Admin modifikasi.** Edit field apa pun; tambah/ganti/hapus attachment; tambah/edit/hapus clue. Perubahan langsung terlihat pengguna; event `challenge_updated` / `clue_added` bisa memicu notifikasi (visual; suara opsional, beda dari suara solve).

**FR-06/FR-07 First blood.** Per challenge, peserta dengan `solvedAt` terkecil = **pemenang**. Badge "FIRST BLOOD". Hanya **1** pemenang per challenge. Tampil di kartu challenge, halaman detail, dan feed. Admin & user sama-sama bisa melihat. Peserta lain tetap bisa solve tapi **bukan** pemenang.

**FR-08 Notifikasi suara keras.** Saat event `solve`/`first_blood` dibroadcast, **semua klien** yang terhubung memutar **suara keras** + tampilkan **toast/overlay**. First blood dapat efek ekstra. Detail di §6.

---

## 5. Alur Pengguna (User Flow)

1. Buka situs → layar **"Masukkan nama"**.
2. Ketik nama → masuk ke **Dashboard**.
3. Dashboard menampilkan **daftar challenge** (kartu kartun): judul, kategori, poin, status, **first blood**, jumlah solver.
4. **Unlock audio** saat klik pertama (persyaratan browser) + toggle mute.
5. Buka **detail challenge**: info, clue, attachment, tombol unduh, **field flag**.
6. **Unduh attachment** bila ada.
7. **Submit flag** → feedback **benar/salah**.
8. Jika benar & kamu **pertama** → kamu dicatat **first blood / pemenang**; kamu dan semua orang dapat **notifikasi suara keras**.
9. Semua orang melihat update **first blood** & **feed solve** real-time.
10. Peserta lain tetap bisa solve setelah sudah ada pemenang, tapi pemenang tetap yang pertama.

### Alur admin
Login `/admin` (secret) → lihat daftar → **buat/edit challenge** → kelola **attachment** → kelola **clue** → aktifkan/nonaktifkan → lihat **first blood** & **feed** → notifikasi suara sama seperti user.

---

## 6. First Blood, Pemenang & Notifikasi Suara

### Definisi pemenang
- Per challenge, **pemenang = 1 user pertama** yang submit flag benar (`solvedAt` minimal).
- Disimpan di tabel `solves` + `events` (`type='first_blood'`).
- **Hanya 1 pemenang** per challenge; perubahan clue/info **tidak** mereset pemenang (kecuali admin memilih reset, opsional).

### Broadcast real-time
Event `solve` / `first_blood` didorong ke **semua klien** yang terhubung. Payload: `{ type, challengeId, challengeTitle, userId, userName, solvedAt, isFirstBlood }`. Flag **tidak** ikut.

### Suara keras (audio)
- **Web Audio API** untuk suara "solve"/"first blood" (loud, singkat, jelas).
- **Unlock audio**: pada klik pertama pengguna (persyaratan browser), simpan `audioUnlocked`. Bila belum, tampilkan prompt "aktifkan suara".
- **Toggle mute** + **volume**, disimpan lokal.
- **Semua orang** mendengar (admin & user). Boleh mengecualikan diri sendiri (opsional setting), default: **semua dapat**.
- **Anti-spam**: dedupe by `eventId`, hanya putar untuk event baru setelah masuk, jangan re-play saat refresh/reconnect.
- **First blood** dapat suara/efek berbeda & lebih keras.
- Selalu pasang **fallback visual** (toast/overlay) untuk kasus mute/audio gagal + **aria-live**.

### Realtime vs serverless
- **MVP (serverless sederhana):** polling `GET /api/feed?since=cursor` tiap **2–3 detik** (SWR/React Query). Cukup untuk ~3 challenge.
- **Opsi lebih baik:** **SSE** atau **WebSocket** lewat layanan realtime serverless (**Ably / Pusher / PartyKit / Supabase Realtime**) atau Vercel Functions streaming. Latency lebih rendah. Fallback ke polling.
- Karena target serverless Vercel, **hindari WebSocket long-lived di fungsi serverless**; pakai layanan realtime terkelola.

---

## 7. Model Data (Database)

Saran DB **serverless Postgres** (Vercel Postgres/Neon atau Supabase). ORM **Drizzle** atau **Prisma**.

- **users**: `id (uuid PK)`, `name`, `createdAt`, `lastSeenAt`. *(tidak ada password)*
- **challenges**: `id (uuid PK)`, `slug unique`, `title`, `description`, `category`, `difficulty`, `points`, `flagHash`, `flagSalt`, `flagType`, `isActive`, `releaseAt`, `createdBy`, `createdAt`, `updatedAt`.
- **attachments**: `id`, `challengeId FK`, `filename`, `url`, `size`, `contentType`, `createdAt`.
- **clues**: `id`, `challengeId FK`, `content`, `order`, `releaseAt`, `createdAt`, `updatedAt`.
- **solves**: `id`, `challengeId FK`, `userId FK`, `userName`, `solvedAt`. **UNIQUE(challengeId, userId)**.
  - **first blood** = `MIN(solvedAt)` per `challengeId`.
- **events**: `id`, `type`, `challengeId`, `userId`, `payload`, `createdAt`. *(feed + notifikasi + replay)*

**Flag:** simpan **hash** (mis. SHA-256 dengan `flagSalt` per challenge) di `flagHash`; flag **tidak** disimpan plaintext & **tidak** pernah dikirim ke klien. Normalisasi (trim; opsional case-insensitive).

---

## 8. Arsitektur Teknis & Tech Stack

### Pilihan stack (serverless + Vercel)

Kamu menyebut **React Router + TS / Next.js / Vue.js**. Rekomendasi saya:

**🏆 Rekomendasi utama: Next.js (App Router) + TypeScript**, deploy Vercel.
- Full-stack: halaman + **serverless API routes** + server actions dalam satu proyek.
- Vercel-native; `vercel build` & functions otomatis.
- Bisa pakai **Server Components** + streaming; aman menyembunyikan secret server.

Perbandingan singkat:

| Opsi | Serverless di Vercel | Full-stack API | Kematangan | Catatan |
|------|----------------------|----------------|------------|---------|
| **Next.js + TS** | ✅ Native | ✅ API routes / actions | Tinggi | **Direkomendasikan**; paling simpel di Vercel |
| **React Router v7 + TS** (framework mode) | ✅ | ✅ loaders/actions | Tinggi | Sangat baik; Vercel preset; lebih "router-first" |
| **Vue 3 + Nitro/Vercel adapter** | ✅ | ✅ Nitro server | Tinggi | Bagus, tapi ekosistem React/Vercel lebih kaya |

Kalau kamu sudah nyaman **React Router**, **React Router v7 (framework mode) + TypeScript** juga sah. **Vue** juga jalan. Namun untuk **serverless Vercel + kebutuhan admin API + realtime**, **Next.js** paling pragmatis.

### Stack lengkap (rekomendasi)
- **Framework:** Next.js App Router + TypeScript
- **Styling:** Tailwind CSS + komponen kartun pastel (shadcn/ui style, diubah tema pastel) — opsional Framer Motion (hormati reduced-motion)
- **DB:** serverless Postgres (Vercel Postgres/Neon) + **Drizzle ORM**
- **Storage attachment:** **Vercel Blob** (atau S3 + signed URLs)
- **Realtime notifikasi:** MVP polling; stretch **Ably/Pusher/Supabase Realtime/SSE**
- **Sound:** **Web Audio API**
- **Validasi:** Zod
- **Rate limit:** Upstash Redis / Vercel KV
- **Admin auth:** secret env + httpOnly cookie/bearer; `ADMIN_SECRET`
- **Hosting:** Vercel (preview + production)

### API serverless (contoh)

**Publik:**
- `POST /api/session` — buat/ambil user by name
- `GET  /api/challenges` — daftar challenge aktif
- `GET  /api/challenges/:id` — detail + clue + attachment + first blood
- `POST /api/challenges/:id/submit` — cek flag (rate-limited)
- `GET  /api/feed?since=cursor` — event solve/first-blood baru
- `GET  /api/challenges/:id/first-blood` — pemenang

**Admin (server-verified `ADMIN_SECRET`):**
- `POST   /api/admin/challenges`
- `PATCH  /api/admin/challenges/:id`
- `DELETE /api/admin/challenges/:id`
- `POST   /api/admin/challenges/:id/attachments` / `DELETE .../attachments/:aid`
- `POST   /api/admin/challenges/:id/clues` / `PATCH .../clues/:cid` / `DELETE .../clues/:cid`
- `GET    /api/admin/feed`, `GET /api/admin/solves`

---

## 9. Keamanan

- **Flag server-side only.** Flag **tidak** di bundle klien, **tidak** di response API, **tidak** di source. Simpan hash + salt. Bandingkan di server.
- **Tidak ada auth peserta** (nama saja) → **tidak untuk keperluan keamanan tinggi**; first blood bisa dipalsukan oleh siapa pun. Terima & sampaikan sebagai desain event kecil. *(lihat Risiko)*
- **Admin terpisah.** `/admin` + API admin hanya bisa diakses dengan `ADMIN_SECRET` (env server), verifikasi **setiap** request server-side; cookie httpOnly `Secure` `SameSite=Strict`; rate limit login admin.
- **Secrets** hanya di environment server Vercel; `NEXT_PUBLIC_*` hanya untuk nilai non-rahasia.
- **Input validation** (Zod) untuk semua input; **output encoding**; **CSRF** protection untuk mutasi; **Content-Security-Policy**.
- **Rate limit** submit flag per user/challenge & global untuk cegah brute-force flag; **lockout** ringan.
- **Attachment:** batasi tipe & ukuran; **scan** opsional; URL signed; **jangan** eksekusi file yang diunggah; serve dengan `Content-Disposition` aman.
- **Realtime:** tidak kirim flag via channel; hanya metadata event.
- **Audit:** simpan `events` (siapa/apa/kapan) untuk admin.

---

## 10. Desain UI/UX — Kartun Pastel

### Konsep
Gaya **kartun** yang hangat & ramah: sudut **rounded**, **bayangan lembut**, elemen "chunky", ikon gemas, **mascot** sederhana. Palet **pastel** dengan kontras teks yang **tetap terbaca** (WCAG AA).

### Palet (contoh)
- Latar: `#FFF9F0` (krem) / putih hangat
- Pastel pink `#FFB3C1`, mint `#A8E6CF`, peach `#FFD3B6`, sky `#A0C4FF`, lavender `#C8B6FF`, butter `#FFF3B0`, soft teal `#B5EAD7`
- Teks utama `#2D2D2D`, sekunder `#5A5A6E`
- Aksen per kategori challenge (warna pastel berbeda)
- Status: success `#8FD9A8`, error `#FF9AA2`, first-blood `#FFD700` + `#FF6F61`

### Tipografi
Font **rounded sans**: **Nunito / Fredoka / Quicksand**; heading tebal; monospace untuk flag (`JetBrains Mono`).

### Komponen
- **ChallengeCard** kartun: judul, kategori, poin, difficulty, first-blood, tombol "Buka"/"Unduh".
- **FirstBloodBadge** "🩸 FIRST BLOOD — {nama}".
- **FlagInput** + tombol **Submit**; feedback kartun (benar 🎉 / salah 🙈) tanpa membocorkan flag.
- **ClueList**; **AttachmentList**; **NotificationToast** + **overlay** solve; **SoundToggle**; **Admin forms**.
- **SolveFeed** realtime.

### Aksesibilitas & UX
- Kontras AA; fokus terlihat; navigasi keyboard; `aria-live` untuk notifikasi; `prefers-reduced-motion`; responsive mobile-first; bahasa ID; tidak mengandalkan warna saja.
- Suara keras **bisa dimatikan** (mute) & volume diatur; ada fallback visual. *(kriteria 6 tetap default ON setelah unlock audio)*

---

## 11. Kebutuhan Non-Fungsional

- **Performance:** first contentful paint cepat; kartu challenge ringan; polling/realtime efisien.
- **Serverless:** cold-start ringan; **stateless** fungsi; DB pooling; tidak menyimpan state di memori instance.
- **Skala:** ~3 challenge MVP; peserta puluhan/ratusan; rate limit; cursor pagination feed.
- **Reliability:** event terjamin ke feed; reconnect; replay sejak cursor.
- **Realtime latency:** target ≤ ~2–3 dtk (polling) / <1 dtk (realtime layanan).
- **Privacy:** tidak ada data sensitif; hanya nama; **tidak** simpan flag ke klien; hormati preferensi suara.
- **Observability:** log terstruktur; tabel `events`; error tracking.

---

## 12. Skala & Contoh Konten

- **Jumlah challenge:** ~3 (contoh), **tapi** admin bisa membuat lebih.
- **Pemenang:** **1 per challenge** (first blood).
- Contoh 3 challenge: `Web - Robots & Secrets`, `Crypto - Caesar's Revenge`, `Forensics - Hidden in Plain Sight`.
- Tiap challenge: 1 attachment contoh, 1–2 clue, flag unik.

---

## 13. Roadmap / Milestone

- **M0 – Setup:** scaffolding Next.js + TS + Tailwind; Vercel project; DB + ORM; env admin secret; folder structure.
- **M1 – MVP user:** nama saja; daftar/detail challenge; unduh attachment; submit flag server-side; first-blood tampil.
- **M2 – MVP admin:** login admin; buat/edit challenge; kelola attachment; kelola clue; aktifkan/rilis.
- **M3 – Notifikasi:** event feed; **suara keras**; toast; unlock audio; mute/volume; first-blood event.
- **M4 – Realtime & keandalan:** polling → SSE/realtime layanan; dedupe; reconnect; rate limit; audit `events`.
- **M5 – Polish:** kartun pastel penuh; aksesibilitas; animasi (reduced-motion); responsive; empty/loading/error states; README + `.env.example`.
- **Stretch:** scoring/leaderboard; first-blood-only winner badge; notifikasi browser; export hasil; reset event; i18n; hint cost; admin activity log.

---

## 14. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| Flag bocor ke klien | Peserta bisa curang | Simpan server-only + hash; tidak di API/bundle; CSP |
| Brute-force flag | Pemenang palsu | Rate limit per user/challenge; logging |
| **Nama saja tanpa auth** | First blood bisa dipalsukan | Terima desain event kecil; atau tambah admin-verify / signed session; sampaikan ke peserta |
| Nama duplikat | Kebingungan siapa pemenang | `userId` anonim unik; opsi paksa nama unik |
| Audio autoplay diblokir | Tidak ada suara | Unlock audio via klik; fallback visual; mute toggle |
| Spam notifikasi suara | Ganggu peserta | Dedupe; hanya event baru; mute; volume |
| Realtime di serverless | Koneksi putus | Polling fallback; layanan realtime terkelola; reconnect + cursor |
| Koneksi DB di serverless | Habis koneksi | Pooling (Neon/PgBouncer); DB serverless |
| Attachment berbahaya | Keamanan | Batasi tipe/ukuran; scan; signed URL; no-exec; CSP |
| Cold start | Latency | Fungsi ringan; caching; `revalidate` |
| Perubahan admin saat event jalan | Kebingungan | Event `challenge_updated`; pertahankan first blood; opsional reset |

---

## 15. Asumsi

1. "User hanya input nama" berarti **tidak ada password/email**; admin tetap terpisah via secret.
2. "Pemenang hanya 1 orang per challenge" = **first blood**; scoring lain opsional.
3. Notifikasi suara keras **default ON** untuk semua setelah unlock audio; bisa dimute.
4. ~3 challenge di MVP; arsitektur skalabel.
5. Bahasa Indonesia default; struktur siap i18n.
6. Serverless Vercel; **tidak** butuh server long-lived; realtime via layanan terkelola/polling.

---

## 16. Pertanyaan Terbuka (untuk dikonfirmasi)

1. **Scoring?** Cukup first blood, atau butuh **leaderboard/skor** total? Berapa poin per challenge?
2. **Nama duplikat?** Boleh sama, atau **paksa unik**?
3. **Admin identity?** Satu `ADMIN_SECRET` bersama, atau **multi-admin** dengan akun? *(kriteria tidak mewajibkan auth admin ketat)*
4. **Realtime:** MVP **polling** cukup, atau langsung **realtime layanan** (Ably/Pusher/Supabase)?
5. **Notifikasi suara keras:** apakah **termasuk** peserta yang baru saja solve sendiri? Default: **semua dapat**; bisa opsional.
6. **Attachment:** harus **download**, atau juga **preview** (gambar/pdf)? Batasi tipe/ukuran apa?
7. **Clue (hint):** gratis, atau ada **cost/unlock**? Admin bisa rilis clue bertahap?
8. **Reset first blood?** Admin boleh mereset pemenang kalau ada kecurangan/teknis?
9. **Waktu event:** butuh **start/end time** CTF & "freeze scoreboard"? *(di luar requirement)*
10. **Selanjutnya:** kamu mau saya **implementasikan** proyeknya juga, atau cuma dokumen PRD?

---

## Lampiran A — Traceability (kriteria → fitur)

| Kriteria kamu | Fitur PRD |
|---------------|-----------|
| 1. User hanya input nama | FR-01; Persona; `users` tanpa password |
| 2. User dapat mengambil attachment | FR-02; `attachments`; Vercel Blob; API unduh |
| 3. User dapat memasukan flag | FR-03; `POST .../submit`; flag server-side + hash |
| 4. Admin dapat membuat soal | FR-04; `/admin`; `POST /api/admin/challenges`; `ADMIN_SECRET` |
| 5. Admin dapat memodifikasi informasi, attachment, atau clue | FR-05; `PATCH` challenge; attachment add/replace/delete; clue CRUD |
| 6. Admin & user melihat first blood; 1 pemenang per challenge; notifikasi suara keras ke semua | FR-06/07/08/09/10/11; `solves`; `events`; realtime; Web Audio; `FirstBloodBadge`; `SolveFeed` |
| Tech stack serverless Vercel | §8; Next.js + TS; serverless Postgres; Vercel Blob |
| React Router + TS / Next.js / Vue | §8; **Next.js + TS direkomendasikan**; alternatif dijelaskan |
| Gaya kartun pastel | §10; palet, tipografi, komponen kartun |
