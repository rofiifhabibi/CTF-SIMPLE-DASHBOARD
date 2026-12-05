import { type RouteConfig, index, route } from "@react-router/dev/routes";

/**
 * Semua rute eksplisit. Halaman + API "resource routes" (tanpa komponen).
 * Path API identik dengan versi sebelumnya.
 */
export default [
  // ---------- Halaman ----------
  // Layar MISTERI ARCADE PERSIS (3 layar contoh design)
  route("pilih-detektifmu", "routes/pilih-detektifmu.tsx"),
  route("arena", "routes/arena.tsx"),
  route("ruang-kontrol-admin", "routes/ruang-kontrol-admin.tsx"),
  index("routes/home.tsx"),
  route("admin", "routes/admin.tsx"),
  route("challenge/:id", "routes/challenge.$id.tsx"),

  // ---------- API publik ----------
  route("api/session", "routes/api.session.tsx"),
  route("api/feed", "routes/api.feed.tsx"),
  route("api/challenges", "routes/api.challenges.tsx"),
  route("api/challenges/:id", "routes/api.challenges.$id.tsx"),
  route("api/challenges/:id/submit", "routes/api.challenges.$id.submit.tsx"),
  route("api/challenges/:id/first-blood", "routes/api.challenges.$id.first-blood.tsx"),
  route("api/attachments/:aid", "routes/api.attachments.$aid.tsx"),

  // ---------- API admin ----------
  route("api/admin/login", "routes/api.admin.login.tsx"),
  route("api/admin/logout", "routes/api.admin.logout.tsx"),
  route("api/admin/me", "routes/api.admin.me.tsx"),
  route("api/admin/feed", "routes/api.admin.feed.tsx"),
  route("api/admin/solves", "routes/api.admin.solves.tsx"),
  route("api/admin/challenges", "routes/api.admin.challenges.tsx"),
  route("api/admin/challenges/:id", "routes/api.admin.challenges.$id.tsx"),
  route("api/admin/challenges/:id/clues", "routes/api.admin.challenges.$id.clues.tsx"),
  route("api/admin/clues/:cid", "routes/api.admin.clues.$cid.tsx"),
  route("api/admin/challenges/:id/attachments", "routes/api.admin.challenges.$id.attachments.tsx"),
  route("api/admin/attachments/:aid", "routes/api.admin.attachments.$aid.tsx"),
] satisfies RouteConfig;
