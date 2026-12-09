export interface CaseAttachment {
  filename: string;
  url: string;
  openUrl?: string;
  isImage?: boolean;
}

export interface CaseItem {
  id: number;
  wave: number;
  firstBloodCloses?: boolean;
  showStory?: boolean;
  showClue?: boolean;
  points: number;
  stage: string;
  kategori: string;
  stars: string;
  headerBg: string;
  headerText: string;
  accentBg: string;
  judul: string;
  cerita: string;
  briefingPiksel: string[];
  fileBukti: string;
  isiAmplop: string;
  downloadUrl?: string;
  openUrl?: string;
  previewImageUrl?: string;
  attachments?: CaseAttachment[];
  clue?: string;
}

export const CASES: CaseItem[] = [
  // ==================== WAVE 1: WARMUP ====================
  {
    id: 1,
    wave: 1,
    points: 100,
    stage: "KASUS 01",
    kategori: "OSINT FOTO",
    stars: "★☆☆",
    headerBg: "bg-[#059669]",
    headerText: "text-white",
    accentBg: "bg-[#D1FAE5]",
    judul: "Jejak Sang Buronan",
    cerita:
      "Pelaku mengunggah satu foto jalanan sebelum menghilang. Amati petunjuk di dalam gambar dan selidiki berkas fotonya lebih dalam. Format flag: SIJA{namajalan_koderahasia} (nama jalan 1 kata huruf kecil).",
    briefingPiksel: [
      "\"Perhatian, Detektif! Buronan yang kita incar sempat mengunggah satu foto jalanan sebelum menghilang tanpa jejak.\"",
      "\"Coba perhatikan baik baik setiap sudut di dalam foto itu. Jalanan kota selalu meninggalkan jejak bagi mata yang jeli.\"",
      "\"Dan ingat satu hal: sebuah foto tidak cuma bisa dilihat sebagai foto. Kadang ada rahasia yang bersembunyi di balik wujudnya. Gabungkan temuanmu menjadi SIJA{namajalan_koderahasia}!\""
    ],
    fileBukti: "jejak_buronan.jpg",
    downloadUrl: "/bukti/jejak-buronan.jpg",
    previewImageUrl: "/bukti/jejak-buronan.jpg",
    isiAmplop:
      "Barang Bukti: jejak_buronan.jpg (2.5 MB)\n\nCatatan Laboratorium:\n\"Sebuah foto tidak cuma bisa dilihat sebagai foto.\"\nPeriksa kembali informasi yang menempel pada berkasnya, atau lihat isinya dengan cara yang tidak biasa.\n\nFormat Flag: SIJA{namajalan_koderahasia} (nama jalan 1 kata huruf kecil)",
    clue: "PETUNJUK INSPEKTUR: Papan nama dan kendaraan di jalanan bisa membawamu ke peta kota. Lalu ingat, foto bukan cuma sekadar gambar yang dipandang mata.",
  },
  {
    id: 2,
    wave: 1,
    points: 100,
    stage: "KASUS 02",
    kategori: "ANALISIS LOG",
    stars: "★☆☆",
    headerBg: "bg-[#7C3AED]",
    headerText: "text-white",
    accentBg: "bg-[#EDE9FE]",
    judul: "Alibi di Tengah Malam",
    cerita:
      "Ruang arsip lantai 3 dibobol dini hari. Empat karyawan memberikan alibi masing masing, namun catatan pintu dan jaringan menyimpan fakta yang berbeda. Format flag: SIJA{namapelaku_jamakses}.",
    briefingPiksel: [
      "\"Selamat datang di kasus kedua, Detektif. Semalam ruang arsip rahasia kita dibobol tepat tengah malam.\"",
      "\"Ada empat karyawan yang sudah dimintai keterangan. Semuanya mengaku punya alibi yang rapi.\"",
      "\"Tapi mesin tidak pernah berbohong. Unduh catatan log keamanan di dalam amplop bukti, cocokkan waktunya, dan temukan siapa yang berdusta!\""
    ],
    fileBukti: "log_keamanan.txt",
    downloadUrl: "/bukti/log_keamanan.txt",
    openUrl: "/bukti/log_keamanan.txt",
    isiAmplop:
      "Barang Bukti: log_keamanan.txt\n\nCatatan Penyidik:\nBandingkan pengakuan keempat karyawan dengan jejak kartu akses pintu dan log jaringan pada malam kejadian.\n\nFormat Flag: SIJA{namapelaku_jamakses}",
    clue: "PETUNJUK INSPEKTUR: Jangan hanya percaya pada kartu pintu. Perangkat yang terhubung ke jaringan sering kali membocorkan siapa yang sebenarnya masih berada di gedung.",
  },
  {
    id: 3,
    wave: 1,
    points: 150,
    stage: "KASUS 03",
    kategori: "JEJAK WEB",
    stars: "★★☆",
    headerBg: "bg-[#0284C7]",
    headerText: "text-white",
    accentBg: "bg-[#E0F2FE]",
    judul: "Halaman yang Disembunyikan",
    cerita:
      "Sebuah portal internal organisasi tiba tiba menampilkan pesan error. Pengembangnya memecah kode rahasia menjadi beberapa bagian di balik struktur halaman web tersebut. Format flag: SIJA{...}.",
    briefingPiksel: [
      "\"Kasus ketiga ini datang dari dunia maya, Detektif. Kita menemukan halaman portal internal milik sindikat.\"",
      "\"Kali ini mereka lebih berhati hati: kodenya tidak ditaruh utuh di satu tempat, melainkan dipecah ke beberapa lapisan halaman web.\"",
      "\"Buka halaman buktinya di browser. Periksa struktur HTML, gaya tampilan, dan skrip di baliknya!\""
    ],
    fileBukti: "portal_rahasia.html",
    downloadUrl: "/bukti/portal_rahasia.html",
    openUrl: "/bukti/portal_rahasia.html",
    isiAmplop:
      "Barang Bukti: portal_rahasia.html\n\nCatatan Laboratorium:\nSebuah halaman web dibangun dari tiga lapisan utama. Periksa seluruh struktur di balik layar browser untuk mengumpulkan potongan kodenya secara berurutan.\n\nFormat Flag: SIJA{...}",
    clue: "PETUNJUK INSPEKTUR: Ada 3 potongan kode yang tersebar di HTML, CSS, dan JavaScript. Bagian terakhir masih terbungkus sandi standar web.",
  },

  // ==================== WAVE 2: FINAL FIRST-BLOOD ====================
  {
    id: 4,
    wave: 2,
    firstBloodCloses: true,
    points: 250,
    stage: "KASUS 04",
    kategori: "KRIPTOGRAFI",
    stars: "★★★",
    headerBg: "bg-[#DC2626]",
    headerText: "text-white",
    accentBg: "bg-[#FEE2E2]",
    judul: "Sandi Berlapis Sang Dalang",
    cerita:
      "Tim intelijen mencegat pesan terenkripsi milik Sang Dalang. Hanya satu detektif tercepat yang bisa membuka kasus ini sebelum berkasnya langsung ditutup! Format flag: SIJA{...}.",
    briefingPiksel: [
      "\"PERHATIAN! Kasus prioritas tinggi! Kasus ini hanya bertahan untuk satu pemenang pertama (First Blood)!\"",
      "\"Begitu satu detektif berhasil memecahkan sandi ini, berkas kasus langsung ditutup permanen untuk semua orang.\"",
      "\"Sang Dalang membungkus pesannya berlapis dua. Buka amplop bukti dan pecahkan secepat mungkin!\""
    ],
    fileBukti: "pesan_dalang.txt",
    downloadUrl: "/bukti/pesan_dalang.txt",
    openUrl: "/bukti/pesan_dalang.txt",
    isiAmplop:
      "Barang Bukti: pesan_dalang.txt\n\nPERINGATAN FIRST BLOOD:\nBegitu ada 1 detektif yang benar, soal ini langsung DITUTUP.\nBuka berkas sadapan dan kupas enkripsinya lapis demi lapis.",
    clue: "PETUNJUK INSPEKTUR: Lapisan luar berbentuk heksadesimal (Hex). Setelah diterjemahkan ke teks, kupas lagi satu lapisan sandi standar web.",
  },
  {
    id: 5,
    wave: 2,
    firstBloodCloses: true,
    points: 300,
    stage: "KASUS 05",
    kategori: "JEJAK WEB PRO",
    stars: "★★★",
    headerBg: "bg-[#B91C1C]",
    headerText: "text-white",
    accentBg: "bg-[#FEE2E2]",
    judul: "Brankas Digital Sindikat",
    cerita:
      "Halaman brankas digital sindikat menyembunyikan tiga kepingan kunci di tempat yang berbeda beda. Siapa cepat menemukan dan menggabungkannya akan langsung menutup kasus ini! Format flag: SIJA{...}.",
    briefingPiksel: [
      "\"Ini dia brankas utama sindikat, Detektif! Ingat aturannya: First Blood langsung menutup soal!\"",
      "\"Mereka menyebar tiga kepingan kunci di elemen tersembunyi, variabel gaya tampilan, dan skrip halaman.\"",
      "\"Buka halaman brankas di browser, kumpulkan ketiga kepingannya, dan kirim kodenya sebelum direbut detektif lain!\""
    ],
    fileBukti: "brankas_sindikat.html",
    downloadUrl: "/bukti/brankas_sindikat.html",
    openUrl: "/bukti/brankas_sindikat.html",
    isiAmplop:
      "Barang Bukti: brankas_sindikat.html\n\nPERINGATAN FIRST BLOOD:\nBegitu ada 1 detektif yang benar, soal ini langsung DITUTUP.\nPeriksa elemen tersembunyi (atribut data), variabel CSS, dan variabel JavaScript di halaman tersebut.",
    clue: "PETUNJUK INSPEKTUR: Cek tag tersembunyi ber-atribut data, variabel di :root CSS, dan nilai Base64 di JavaScript.",
  },
  {
    id: 6,
    wave: 2,
    firstBloodCloses: true,
    points: 300,
    stage: "KASUS 06",
    kategori: "FORENSIK LOG",
    stars: "★★★",
    headerBg: "bg-[#991B1B]",
    headerText: "text-white",
    accentBg: "bg-[#FEE2E2]",
    judul: "Jejak Transaksi Gelap",
    cerita:
      "Daftar mutasi keuangan sindikat berhasil disita. Temukan satu transaksi mencurigakan di tengah malam dan terjemahkan memo rahasianya sebelum didahului detektif lain! Format: SIJA{memo_terjemahan}.",
    briefingPiksel: [
      "\"Berkas terakhir sindikat, Detektif! Kita menyita tabel mutasi rekening mereka.\"",
      "\"Ada satu transaksi janggal di tengah malam yang catatannya ditulis dalam kode heksadesimal.\"",
      "\"Temukan barisnya, terjemahkan catatannya menjadi teks, bungkus dengan SIJA{...}, dan klaim First Blood!\""
    ],
    fileBukti: "transaksi_gelap.csv",
    downloadUrl: "/bukti/transaksi_gelap.csv",
    openUrl: "/bukti/transaksi_gelap.csv",
    isiAmplop:
      "Barang Bukti: transaksi_gelap.csv\n\nPERINGATAN FIRST BLOOD:\nBegitu ada 1 detektif yang benar, soal ini langsung DITUTUP.\nBuka tabel transaksi di browser/Notepad/Excel, cari baris yang mencurigakan, dan terjemahkan kolom catatan_hex ke teks.\n\nFormat Flag: SIJA{hasil_terjemahan}",
    clue: "PETUNJUK INSPEKTUR: Cari transaksi dengan status MENCURIGAKAN di jam larut malam, lalu ubah nilai catatan_hex menjadi huruf ASCII.",
  },
];
