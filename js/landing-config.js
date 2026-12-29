/* Konfigurasi landing page Shirose Nihongo (landing.html).
 * Edit file ini saja — tidak perlu menyentuh landing.html.
 */
window.LANDING_CONFIG = {
  /* Grup WhatsApp untuk klaim akun demo 1 hari. Isi link undangan asli,
     contoh: "https://chat.whatsapp.com/XXXXXXXX" atau "https://wa.me/62812xxxxxxx".
     Kosong = semua tombol Join tampil nonaktif "Link grup segera dibuka". */
  whatsapp: { url: "https://chat.whatsapp.com/BzXsGV00RumLlFs1rnpABT" },

  /* Berlangganan lewat WhatsApp (chat pribadi admin). Isi link wa.me, contoh:
     "https://wa.me/62812xxxxxxxx". Kosong = tombol berlangganan memakai link grup di atas. */
  langganan: { url: "https://wa.me/6285173269876", teks: "Halo admin Shirose Nihongo, saya mau tanya harga paket berlangganan. Mohon info pilihan paket dan cara pembayarannya." },

  /* Pilihan paket yang tampil di popup akun demo (js/demo.js). Tiap tombol membuka chat pribadi admin
     dengan pesan sesuai paket yang dipencet. Tambah/ubah/hapus baris sesuai paket yang dijual. */
  paket: [
    { id: "bulanan",  label: "📅 Paket 1 Bulan",  teks: "Halo admin Shirose Nihongo, saya mau membeli Paket 1 BULAN. Mohon info harga dan cara pembayarannya." },
    { id: "tiga",     label: "⭐ Paket 3 Bulan (Rekomendasi)", teks: "Halo admin Shirose Nihongo, saya mau membeli Paket 3 BULAN. Mohon info harga dan cara pembayarannya." },
    { id: "tahun", label: "📆 Paket 1 Tahun", teks: "Halo admin Shirose Nihongo, saya mau membeli Paket 1 TAHUN. Mohon info harga dan cara pembayarannya." }
  ],

  /* Bayar otomatis DOKU: alamat worker cloudflare/doku-worker.js, contoh "https://shirose-bayar.xxx.workers.dev".
     Kosong = tombol harga tetap lewat WhatsApp admin. Setelah harga di bawah diubah, jalankan node tools/bayar-produk.mjs
     lalu tempel ulang worker-nya, karena worker menagih harga dari daftarnya sendiri.
     uji = alamat yang dipakai hanya di browser yang membuka situs dengan ?ujibayar=1 (matikan dengan ?ujibayar=0). */
  bayar: { url: "", uji: "https://shirose-bayar.shirose-nihongo.workers.dev" },

  /* MEMBERSHIP / BERLANGGANAN (halaman daftar harga dari js/membership.js).
     Harga dalam angka rupiah tanpa titik. Hapus bulanan atau tahun (1 tahun) kalau paket
     itu tidak punya opsi tersebut. "grup" dipakai untuk judul bagian di daftar. */
  membership: {
    /* Harga 3 bulan = 2,5 x harga bulanan. Harga coret (harga normal) = 5 x harga yang ditawarkan. */
    tigaBulanKali: 2.5,
    coretKali: 5,
    jlpt: [
      { nama: "JLPT N5", big: "N5", warna: "#f9a8c9", wm: "日", desc: "Kosakata, kanji, bunpou, latihan, dan ujian penuh N5.", grup: "Per level", bulanan: 20000, tahun: 99999, rincian: ["1.077 kosakata · 81 kanji · 109 pola bunpou (lengkap dengan contoh)", "Full Exam: 20 paket (1.680 soal), tiap paket ±84 soal / 70 menit", "Tipe soal Full Exam: 漢字読み, 表記, 文脈規定, 言い換え類義, 文法形式の判断, 文の組み立て, 文章の文法, 読解, 課題理解, ポイント理解, 発話表現, 即時応答", "Latihan per bagian: Kanji 20 paket (160 soal) · Kotoba 20 paket (400 soal) · Bunpou 20 paket (120 soal) · Dokkai 20 paket (140 soal) · Bintang ★ 4 paket (80 soal)", "Choukai: 20 paket audio (466 soal)"] },
      { nama: "JLPT N4", big: "N4", warna: "#22d3ee", wm: "日", desc: "Kosakata, kanji, bunpou, latihan, dan ujian penuh N4.", grup: "Per level", bulanan: 20000, tahun: 99999, rincian: ["914 kosakata · 191 kanji · 175 pola bunpou (lengkap dengan contoh)", "Full Exam: 20 paket (1.760 soal), tiap paket ±88 soal / 70 menit", "Tipe soal Full Exam: 漢字読み, 表記, 文脈規定, 言い換え類義, 用法, 文法形式の判断, 文の組み立て, 文章の文法, 読解, 課題理解, ポイント理解, 発話表現, 即時応答", "Latihan per bagian: Kanji 20 paket (400 soal) · Kotoba 20 paket (400 soal) · Bunpou 20 paket (269 soal) · Dokkai 20 paket (180 soal) · Bintang ★ 4 paket (80 soal)", "Choukai: 20 paket audio (542 soal)"] },
      { nama: "JLPT N3", big: "N3", warna: "#ef6a9a", wm: "日", desc: "Kosakata, kanji, bunpou, latihan, dan ujian penuh N3.", grup: "Per level", bulanan: 30000, tahun: 149999, rincian: ["1.187 kosakata · 367 kanji · 213 pola bunpou (lengkap dengan contoh)", "Full Exam: 20 paket (1.760 soal), tiap paket ±88 soal / 70 menit", "Tipe soal Full Exam: 漢字読み, 表記, 文脈規定, 言い換え類義, 用法, 文法形式の判断, 文の組み立て, 文章の文法, 読解, 課題理解, ポイント理解, 概要理解, 発話表現, 即時応答", "Latihan per bagian: Kanji 20 paket (400 soal) · Kotoba 20 paket (400 soal) · Bunpou 20 paket (120 soal) · Dokkai 20 paket (260 soal) · Bintang ★ 4 paket (80 soal)", "Choukai: 20 paket audio (542 soal)"] },
      { nama: "JLPT N2", big: "N2", warna: "#f59e0b", wm: "日", desc: "Kosakata, kanji, bunpou, latihan, dan ujian penuh N2.", grup: "Per level", bulanan: 75000, tahun: 349999, rincian: ["1.659 kosakata · 373 kanji · 210 pola bunpou (lengkap dengan contoh)", "Full Exam: 20 paket (1.820 soal), tiap paket ±91 soal / 70 menit", "Tipe soal Full Exam: 漢字読み, 表記, 接頭辞・接尾辞, 文脈規定, 言い換え類義, 用法, 文法形式の判断, 文の組み立て, 文章の文法, 読解, 課題理解, ポイント理解, 概要理解, 即時応答, 統合理解", "Latihan per bagian: Kanji 20 paket (400 soal) · Kotoba 20 paket (400 soal) · Bunpou 20 paket (235 soal) · Dokkai 20 paket (340 soal) · Bintang ★ 4 paket (80 soal)", "Choukai: 20 paket audio (580 soal)"] },
      { nama: "JLPT N1", big: "N1", warna: "#10b981", wm: "日", desc: "Kosakata, kanji, bunpou, latihan, dan ujian penuh N1.", grup: "Per level", bulanan: 75000, tahun: 349999, rincian: ["2.023 kosakata · 1.244 kanji · 113 pola bunpou (lengkap dengan contoh)", "Full Exam: 30 paket (2.910 soal), tiap paket ±97 soal / 70 menit", "Tipe soal Full Exam: 漢字読み, 文脈規定, 言い換え類義, 用法, 文法形式の判断, 文の組み立て, 文章の文法, 読解, 課題理解, ポイント理解, 概要理解, 即時応答, 統合理解", "Latihan per bagian: Kanji 20 paket (400 soal) · Kotoba 20 paket (400 soal) · Bunpou 20 paket (229 soal) · Dokkai 30 paket (630 soal) · Bintang ★ 3 paket (60 soal)", "Choukai: 20 paket audio (580 soal)"] },
      { nama: "JLPT N5 + N4", big: "N5 + N4", warna: "#f9a8c9", wm: "日", desc: "Paket gabungan level N5 + N4.", grup: "Paket bundling", bulanan: 30000, tahun: 169999, rincian: ["Gabungan isi lengkap N5 + N4", "1.991 kosakata · 272 kanji · 284 pola bunpou", "40 paket Full Exam (3.440 soal) + 2.229 soal latihan per bagian (Kanji, Kotoba, Bunpou, Dokkai, Bintang ★)", "Choukai: 40 paket audio (1.008 soal)"] },
      { nama: "JLPT N5 + N4 + N3", big: "N5 + N4 + N3", warna: "#f9a8c9", wm: "日", desc: "Paket gabungan level N5 + N4 + N3.", grup: "Paket bundling", bulanan: 50000, tahun: 299999, rincian: ["Gabungan isi lengkap N5 + N4 + N3", "3.178 kosakata · 639 kanji · 497 pola bunpou", "60 paket Full Exam (5.200 soal) + 3.489 soal latihan per bagian (Kanji, Kotoba, Bunpou, Dokkai, Bintang ★)", "Choukai: 60 paket audio (1.550 soal)"] },
      { nama: "JLPT N2 + N1", big: "N2 + N1", warna: "#f59e0b", wm: "日", desc: "Paket gabungan level N2 + N1.", grup: "Paket bundling", bulanan: 100000, tahun: 599999, rincian: ["Gabungan isi lengkap N2 + N1", "3.682 kosakata · 1.617 kanji · 323 pola bunpou", "50 paket Full Exam (4.730 soal) + 3.174 soal latihan per bagian (Kanji, Kotoba, Bunpou, Dokkai, Bintang ★)", "Choukai: 40 paket audio (1.160 soal)"] },
      { nama: "JLPT All Level N5–N1", big: "ALL", warna: "#ffd700", wm: "全", desc: "Semua level N5 sampai N1 dalam satu paket lifetime.", grup: "Paket bundling", tahun: 799999, rincian: ["Gabungan isi lengkap N5 + N4 + N3 + N2 + N1", "6.860 kosakata · 2.256 kanji · 820 pola bunpou", "110 paket Full Exam (9.930 soal) + 6.663 soal latihan per bagian (Kanji, Kotoba, Bunpou, Dokkai, Bintang ★)", "Choukai: 100 paket audio (2.710 soal)"] }
    ],
    jft: [
      { nama: "JFT-Basic Complete Access", big: "JFT", warna: "#22d3ee", wm: "試", desc: "Seluruh materi JFT-Basic dalam satu membership.", ket: "Termasuk seluruh Buku Shirose: 14 bab, 14 pulau belajar, dari dasar sampai dunia kerja.", bulanan: 50000, tahun: 250000, besar: true, rincian: ["Buku Shirose: 14 bab (14 pulau belajar) · 52 subbab materi, disusun dari yang paling dasar", "Total 2.685 kosakata · 444 kanji", "Kosakata dengan bacaan, arti, contoh kalimat, dan suara; kanji dipelajari sebagai kata utuh", "Materi per subbab + flashcard & hafalan", "Simulasi penuh JFT-Basic: 5 paket × 50 soal, 60 menit, 4 bagian (Script & Vocabulary, Conversation & Expression, Listening, Reading)", "Tryout: 113 paket × ±50 soal = 5.362 soal latihan orisinal Shirose (bukan soal resmi JFT-Basic)", "Latihan cepat per bagian: Script & Vocabulary (12 soal), Conversation & Expression (14), Listening (12), Reading (12)"] }
    ],
    ssw: [
      { nama: "Building Cleaning + Mensetsu", tema: "building", jp: "ビルクリーニング", bulanan: 50000, tahun: 250000, rincian: ["3 bab · 40 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "1.158 kosakata + flashcard hafalan", "629 soal latihan dalam 61 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 50 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Kaigo + Mensetsu", tema: "kaigo", jp: "介護", ket: "Mencakup materi Bahasa Indonesia dan Bahasa Jepang.", bulanan: 50000, tahun: 250000, rincian: ["7 bab · 28 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "502 kosakata + flashcard hafalan", "1.484 soal latihan dalam 57 set kuis (per bab)", "Ujian penuh simulasi: 20 paket × 45 soal", "Bonus Mensetsu: 61 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Food Manufacturing + Mensetsu", tema: "factory", jp: "飲食料品製造業", bulanan: 50000, tahun: 250000, rincian: ["3 bab · 15 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "1.463 kosakata + flashcard hafalan", "478 soal latihan dalam 33 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 40 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Food Service + Mensetsu", tema: "restaurant", jp: "外食業", bulanan: 50000, tahun: 250000, rincian: ["6 bab · 44 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "3.097 kosakata + flashcard hafalan", "1.156 soal latihan dalam 96 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 45 soal", "Bonus Mensetsu: 61 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Agriculture + Mensetsu", tema: "farm", jp: "農業", bulanan: 30000, tahun: 150000, rincian: ["7 bab · 33 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "254 kosakata + flashcard hafalan", "843 soal latihan dalam 96 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 70 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Construction – Sipil + Mensetsu", tema: "construction", jp: "建設", bulanan: 75000, tahun: 375000, rincian: ["7 bab · 22 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "4.424 kosakata + flashcard hafalan", "961 soal latihan dalam 61 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 50 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Construction – Bangunan + Mensetsu", tema: "construction", jp: "建設（建築）", bulanan: 75000, tahun: 375000, rincian: ["7 bab · 23 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "4.392 kosakata + flashcard hafalan", "1.127 soal latihan dalam 62 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 50 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Construction – Lifeline + Mensetsu", tema: "construction", jp: "建設（ライフライン・設備）", bulanan: 75000, tahun: 375000, rincian: ["7 bab · 28 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "4.426 kosakata + flashcard hafalan", "1.038 soal latihan dalam 67 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 50 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Accommodation + Mensetsu", tema: "hotel", jp: "宿泊", bulanan: 50000, tahun: 250000, rincian: ["5 bab · 18 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "1.095 kosakata + flashcard hafalan", "546 soal latihan dalam 44 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 36 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Livestock + Mensetsu", tema: "farm", jp: "畜産業", bulanan: 30000, tahun: 150000, rincian: ["3 bab · 18 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "89 kosakata + flashcard hafalan", "267 soal latihan dalam 35 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 70 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Fishery + Mensetsu", tema: "fishery", jp: "漁業", bulanan: 100000, tahun: 500000, rincian: ["12 bab · 33 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "2.888 kosakata + flashcard hafalan", "1.103 soal latihan dalam 122 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 30 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Auto Maintenance + Mensetsu", tema: "automobile", jp: "自動車整備", bulanan: 75000, tahun: 375000, rincian: ["4 bab · 27 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "727 kosakata + flashcard hafalan", "712 soal latihan dalam 93 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 30 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Industrial Manufacturing – Mesin Logam + Mensetsu", tema: "machine", jp: "機械金属加工", bulanan: 100000, tahun: 500000, rincian: ["10 bab · 105 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "2.567 kosakata + flashcard hafalan", "364 soal latihan dalam 63 set kuis (per bab)", "Ujian penuh simulasi: 10 ujian × 40 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Industrial Manufacturing – Elektronik + Mensetsu", tema: "electronic", jp: "電気電子機器組立て", bulanan: 100000, tahun: 500000, rincian: ["12 bab · 125 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "3.090 kosakata + flashcard hafalan", "353 soal latihan dalam 50 set kuis (per bab)", "Ujian penuh simulasi: 10 ujian × 40 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Industrial Manufacturing – Permukaan Logam + Mensetsu", tema: "plating", jp: "金属表面処理", bulanan: 100000, tahun: 500000, rincian: ["13 bab · 148 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "2.702 kosakata + flashcard hafalan", "456 soal latihan dalam 74 set kuis (per bab)", "Ujian penuh simulasi: 10 ujian × 40 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Wood Industry + Mensetsu", tema: "wood", jp: "木材産業", bulanan: 100000, tahun: 500000, rincian: ["4 bab · 24 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "586 kosakata + flashcard hafalan", "355 soal latihan dalam 52 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 35 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Auto Transport + Mensetsu", tema: "truck", jp: "自動車運送業（トラック・バス）", bulanan: 100000, tahun: 500000, rincian: ["5 bab · 24 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "584 kosakata + flashcard hafalan", "379 soal latihan dalam 56 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 30 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Forestry + Mensetsu", tema: "forestry", jp: "林業", bulanan: 100000, tahun: 500000, rincian: ["5 bab · 9 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "103 kosakata + flashcard hafalan", "272 soal latihan dalam 26 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 30 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Linen Supply + Mensetsu", tema: "linen", jp: "リネンサプライ", bulanan: 100000, tahun: 500000, rincian: ["5 bab · 8 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "101 kosakata + flashcard hafalan", "208 soal latihan dalam 23 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 20 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Railway – Jalur + Mensetsu", tema: "railway", jp: "鉄道（軌道整備）", bulanan: 100000, tahun: 500000, rincian: ["4 bab · 6 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "90 kosakata + flashcard hafalan", "188 soal latihan dalam 20 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 50 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Railway – Listrik + Mensetsu", tema: "railway", jp: "鉄道（電気設備整備）", bulanan: 100000, tahun: 500000, rincian: ["5 bab · 6 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "121 kosakata + flashcard hafalan", "189 soal latihan dalam 21 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 50 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Railway – Kereta + Mensetsu", tema: "railway", jp: "鉄道（車両製造）", bulanan: 100000, tahun: 500000, rincian: ["7 bab · 23 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "298 kosakata + flashcard hafalan", "415 soal latihan dalam 33 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 50 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Shipbuilding + Mensetsu", tema: "ship", jp: "造船・舶用工業", bulanan: 100000, tahun: 500000, rincian: ["8 bab · 12 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "179 kosakata + flashcard hafalan", "330 soal latihan dalam 28 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 30 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Logistics Warehouse + Mensetsu", tema: "logistics", jp: "物流倉庫", bulanan: 100000, tahun: 500000, rincian: ["3 bab · 13 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "289 kosakata + flashcard hafalan", "157 soal latihan dalam 18 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 50 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Recycling + Mensetsu", tema: "recycling", jp: "資源循環", bulanan: 100000, tahun: 500000, rincian: ["3 bab · 5 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "131 kosakata + flashcard hafalan", "77 soal latihan dalam 10 set kuis (per bab + tema)", "Ujian penuh simulasi: 10 ujian × 20 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Aviation – Ground Handling + Mensetsu", tema: "aviation", jp: "空港グランドハンドリング", bulanan: 100000, tahun: 500000, rincian: ["8 bab · 29 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "955 kosakata + flashcard hafalan", "411 soal latihan dalam 49 set kuis (per bab)", "Ujian penuh simulasi: 10 ujian × 30 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] },
      { nama: "Aviation – Aircraft Maintenance + Mensetsu", tema: "aviation", jp: "航空機整備", bulanan: 100000, tahun: 500000, rincian: ["5 bab · 21 subbab materi (teks lengkap, ringkas, bahasa Indonesia & Jepang)", "698 kosakata + flashcard hafalan", "309 soal latihan dalam 38 set kuis (per bab)", "Ujian penuh simulasi: 10 ujian × 30 soal", "Bonus Mensetsu: 62 pertanyaan wawancara kerja + format Rirekisho"] }
    ],
    catatan: {
      jlpt: [],
      jft: [],
      ssw: [
        "Setiap bidang atau subbidang dijual secara terpisah. Membeli satu subbidang tidak otomatis membuka subbidang lainnya.",
        "Kaigo mencakup materi Bahasa Indonesia dan Bahasa Jepang.",
        "Setiap pembelian SSW mendapat bonus latihan Mensetsu sesuai bidang yang dibeli.",
        "Akses Mensetsu mengikuti masa membership. Paket 1 Tahun berlaku 12 bulan sejak diaktifkan."
      ]
    }
  },

  /* Isi URL asli akun kamu. Kosong ("") = tombol tampil nonaktif "Segera hadir".
     Contoh: instagram: "https://instagram.com/akunkamu" */
  social: [
    { id: "instagram", label: "Instagram", url: "https://www.instagram.com/shirose.nihongo" },
    { id: "tiktok",    label: "TikTok",    url: "https://www.tiktok.com/@shirose.nihongo" },
    { id: "youtube",   label: "YouTube",   url: "https://www.youtube.com/@shirosenihongo" }
  ],

  /* Pembaruan platform. Array kosong = section "What's New" disembunyikan.
     Tambah entri baru DI ATAS. kategori: "Fitur baru" | "Materi baru" |
     "Pembaruan sistem" | "Perbaikan" | "Program baru".
     tanggal diisi hanya jika benar (format "2026-11-14"), boleh dikosongkan. */
  updates: [
    // { kategori: "Fitur baru", judul: "Judul pembaruan", isi: "Penjelasan singkat.", tanggal: "" }
  ]
};
