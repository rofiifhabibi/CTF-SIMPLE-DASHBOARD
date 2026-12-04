import type { TourStep } from "@/components/tour";

/** Tour peserta di dashboard (Bahasa Indonesia). */
export const DASHBOARD_TOUR: TourStep[] = [
  {
    id: "welcome",
    target: "",
    title: "Selamat datang!",
    content: "Ini tur singkat. Kamu akan belajar cara kerja CTF Dashboard: challenge, attachment, flag, first blood, notifikasi, dan podium.",
    placement: "center",
  },
  {
    id: "identity",
    target: '[data-tour="identity"]',
    title: "Nama kamu",
    content: "Kamu masuk hanya dengan nama. Tidak ada password. Nama ini yang tampil kalau kamu menjadi pemenang. Klik 'ganti nama' untuk mengubah.",
    placement: "bottom",
  },
  {
    id: "challenges",
    target: '[data-tour="challenges"]',
    title: "Daftar Challenge",
    content: "Setiap kartu adalah satu challenge CTF. Ada judul, kategori, poin, tingkat kesulitan, jumlah solver, dan pemenang.",
    placement: "top",
  },
  {
    id: "open",
    target: '[data-tour="challenge-card"]',
    title: "Buka Challenge",
    content: "Klik 'Buka' untuk melihat detail: info, clue, attachment untuk diunduh, dan kolom submit flag.",
    placement: "bottom",
  },
  {
    id: "first-blood",
    target: '[data-tour="first-blood"]',
    title: "First Blood",
    content: "Tiap challenge hanya punya 1 pemenang: yang pertama kali submit flag benar. Badge menampilkan namanya. Kalau belum ada, bisa jadi kamu!",
    placement: "bottom",
  },
  {
    id: "solve-feed",
    target: '[data-tour="solve-feed"]',
    title: "Feed Solve",
    content: "Riwayat solve realtime. Begitu ada yang solve, feed terisi dan kamu dapat notifikasi.",
    placement: "left",
  },
  {
    id: "sound",
    target: '[data-tour="sound"]',
    title: "Suara Keras",
    content: "Saat ada yang solve, semua orang dapat notifikasi + suara keras. Aktifkan suara sekali, atur volume, atau mute di sini. First blood suaranya lebih keras.",
    placement: "bottom",
  },
  {
    id: "podium",
    target: '[data-tour="podium"]',
    title: "Podium Pemenang",
    content: "Di akhir, setiap pemenang 1 challenge ditampilkan di podium juara 1.",
    placement: "top",
  },
  {
    id: "done",
    target: "",
    title: "Siap berburu flag!",
    content: "Buka challenge, unduh attachment, cari clue, lalu submit flag. Semangat raih first blood!",
    placement: "center",
  },
];

export const TOUR_DONE_KEY = "ctf_tour_done";
