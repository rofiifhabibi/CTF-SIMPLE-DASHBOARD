# Contoh Soal CTF Detektif (Tanpa Install Tool Tambahan)

## Judul Soal
**Jejak Sang Buronan**

## Kategori
OSINT & Forensics (Beginner Friendly)

## Deskripsi Soal (Siap Pakai untuk Peserta)
> Seorang pelaku kejahatan siber mengunggah satu foto (`jejak-buronan.jpg`) sebelum menghilang. Tim penyidik menduga foto ini menyimpan **2 petunjuk penting**:
> 1. **Nama jalan** tempat foto ini diambil (dalam huruf kecil, cukup 1 kata nama jalannya saja, contoh: `malioboro`).
> 2. **Kode rahasia** yang ditinggalkan pelaku di dalam file foto tersebut.
>
> **Format Flag:** `CTF{namajalan_koderahasia}`  
> *(Tidak perlu menginstall aplikasi apa pun — cukup gunakan Browser, Google/Maps, dan Notepad/Text Editor bawaan!)*

---

## Panduan Penyelesaian (100% Tanpa Install Tool)

1. **Cari Lokasi di Foto (Browser / Google Maps):**
   - Buka `jejak-buronan.jpg`.
   - Perhatikan papan nama toko **"CONCURRENT Jewellery"** dan bus merah **"Bandung Tour On Bus"**.
   - Cari `"CONCURRENT Jewellery Bandung"` di Google / Google Maps → lokasinya berada di **Jalan Braga, Bandung**.
   - Bagian 1 flag: **`braga`**.

2. **Cek Detail / Metadata Foto (Properties atau Web EXIF Viewer):**
   - Di Windows: Klik kanan `jejak-buronan.jpg` → **Properties** → tab **Details** (bagian *Title / Subject / Description*), atau upload ke situs EXIF viewer gratis di browser (seperti `jimpl.com` / `metadata2go.com`).
   - Terbaca petunjuk pada `Image Description`:
     > *"Tersangka meninggalkan catatan di baris paling bawah file ini. Buka foto ini pakai Notepad/Text Editor!"*

3. **Buka File dengan Notepad & Decode Base64 (Browser):**
   - Klik kanan `jejak-buronan.jpg` → **Open with** → **Notepad** (atau Text Editor bawaan OS).
   - Scroll ke baris paling bawah, akan terlihat teks:
     ```text
     === CATATAN PENYIDIK ===
     Bagian kedua kode (Base64): amFtXzE2MDM=
     ```
   - Buka situs decoder Base64 di browser (misalnya CyberChef atau `base64decode.org`) dan decode `amFtXzE2MDM=`.
   - Hasil decode: **`jam_1603`** (sesuai dengan waktu pengambilan foto `16:03` di metadata).

4. **Gabungkan Flag:**
   - **`CTF{braga_jam_1603}`**
