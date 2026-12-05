import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Attachment, Challenge } from "@/lib/types";
import { generateSalt, hashFlag } from "./flag";
import type { FileStore } from "./file-store";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

interface SeedChallenge {
  slug: string;
  title: string;
  description: string;
  category: string;
  difficulty: Challenge["difficulty"];
  points: number | null;
  flag: string;
  clue1: string;
  clue2?: string;
  attachmentName: string;
  attachmentContent: string;
  attachmentType: string;
}

const SEEDS: SeedChallenge[] = [
  {
    slug: "web-robots-and-secrets",
    title: "Web - Robots & Secrets",
    description:
      "Sebuah situs kecil lupa menyembunyikan sesuatu. Cari file yang menyuruh robot untuk tidak masuk, lalu temukan rahasianya.",
    category: "Web",
    difficulty: "easy",
    points: 100,
    flag: "firstblood{robots_dot_txt}",
    clue1: "Apa yang dibaca crawler sebelum menjelajah? /robots.txt",
    clue2: "Path yang 'Disallow' sering menyimpan rahasia.",
    attachmentName: "robots.txt",
    attachmentContent:
      "User-agent: *\nDisallow: /admin\nDisallow: /secret-backup\n\n# flag rahasia disimpan di path yang tidak boleh di-crawl\n",
    attachmentType: "text/plain",
  },
  {
    slug: "crypto-caesars-revenge",
    title: "Crypto - Caesar's Revenge",
    description:
      "Caesar balas dendam. Sebuah pesan tersandi dengan pergeseran klasik. Putar lagi sampai menjadi kalimat yang bisa dibaca.",
    category: "Crypto",
    difficulty: "easy",
    points: 100,
    flag: "firstblood{caesar_13_shift}",
    clue1: "Pergeseran klasik... coba ROT13.",
    clue2: "Format flag diawali 'firstblood{'.",
    attachmentName: "caesar.txt",
    attachmentContent:
      "Cifratext: svefgooyb{pnrfne_13_fuvsg}\n\nPetunjuk: geser setiap huruf 13 posisi ke belakang (ROT13).\n",
    attachmentType: "text/plain",
  },
  {
    slug: "forensics-hidden-in-plain-sight",
    title: "Forensics - Hidden in Plain Sight",
    description:
      "Semua terlihat normal, tapi ada yang diselipkan. Periksa byte di akhir file, komentar, atau metadata.",
    category: "Forensics",
    difficulty: "medium",
    points: 150,
    flag: "firstblood{hidden_in_plain_sight}",
    clue1: "Kadang rahasia ada di akhir file, setelah konten utama.",
    clue2: "Coba buka file sebagai teks, bukan sebagai gambar.",
    attachmentName: "note.txt",
    attachmentContent:
      "Ini hanya catatan biasa.\nTidak ada apa-apa di sini.\nJangan lupa scroll sampai akhir.\n\n<!-- firstblood{hidden_in_plain_sight} -->\n",
    attachmentType: "text/plain",
  },
];

/** Isi data awal (~3 challenge contoh §12) bila DB kosong. */
export async function seedIfEmpty(store: FileStore) {
  const raw = await store._raw();
  if (raw.challenges.length > 0) return;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const now = new Date().toISOString();

  for (const s of SEEDS) {
    const salt = generateSalt();
    const id = randomUUID();
    const challenge: Challenge = {
      id,
      slug: s.slug,
      title: s.title,
      description: s.description,
      category: s.category,
      difficulty: s.difficulty,
      points: s.points,
      flagHash: hashFlag(s.flag, "case_insensitive", salt),
      flagSalt: salt,
      flagType: "case_insensitive",
      isActive: true,
      releaseAt: null,
      createdBy: null,
      createdAt: now,
      updatedAt: now,
    };
    raw.challenges.push(challenge);

    raw.clues.push({
      id: randomUUID(),
      challengeId: id,
      content: s.clue1,
      order: 0,
      releaseAt: null,
      createdAt: now,
      updatedAt: now,
    });
    if (s.clue2) {
      raw.clues.push({
        id: randomUUID(),
        challengeId: id,
        content: s.clue2,
        order: 1,
        releaseAt: null,
        createdAt: now,
        updatedAt: now,
      });
    }

    const storageKey = `${id}-${s.attachmentName}`;
    await fs.writeFile(path.join(UPLOAD_DIR, storageKey), s.attachmentContent, "utf8");
    const attachmentId = randomUUID();
    const attachment: Attachment = {
      id: attachmentId,
      challengeId: id,
      filename: s.attachmentName,
      url: `/api/attachments/${attachmentId}`,
      size: Buffer.byteLength(s.attachmentContent),
      contentType: s.attachmentType,
      createdAt: now,
      storageKey,
    };
    raw.attachments.push(attachment);
  }

  await store._save();
}
