/* Service worker: network-first, cache fallback */
// v769 — perf: halaman tidak dirender 2x per klik menu, timer tidak membangunkan MutationObserver, listener kartu tidak menumpuk.
// v669 — JS & data program lazy (Kana, Kaiwa, SSW, JFT, Mensetsu, Profil) TIDAK di-precache lagi: diunduh saat programnya dibuka
//        (lalu otomatis masuk cache lewat handler fetch). Sebelumnya ±1 MB ikut terunduh di latar belakang saat pertama buka web.
// v629 — JFT-Basic satu jalur kurikulum 50 bab (data/*-ir0.json, data/jft/tema.json); slide & audio buku sumber tidak ditayangkan.
// v596 — Kaiwa 会話 (js/kaiwa.js, css/kaiwa.css, data/kaiwa/kaiwa.json + kaiwa-ssw.json): percakapan bergambar, umum dan SSW (terpisah).
// v620 — merge main + Kaiwa SSW 60 adegan (teks) untuk penginapan, peternakan, perikanan, truk, logistik, penerbangan.
// v613 — Kaiwa SSW: 180 foto baru (Gedung, Pabrik Makanan, Restoran; 60 adegan tiap bidang).
// v612 — Kaiwa SSW: 160 adegan baru untuk 20 bidang SSW (teks + prompt Gemini; adegan muncul di app setelah foto dipasang).
// v611 — Kaiwa SSW: 20 adegan pabrik plastik (injeksi molding).
// v610 — lightbox SSW ringan: animasi latar dipause, layer minimal, zoom maks 3x.
// v609 — zoom gambar halaman SSW: <img> + rAF + translate3d (tidak lag/berkedip putih di iOS & Android).
// v513 — landing: bagian Fitur jadi gambar besar + teks singkat, tanpa demo interaktif.
// v512 — Berlangganan: harga 1 bulan / 3 bulan (2,5x) / lifetime + harga coret 5x, section Harga di landing.
// v471 — Silabus Harian (js/silabus-harian.js, css/silabus.css, data/silabus/*): target per hari + ujian bertingkat.
// v417 — Mensetsu: bidang Welding (溶接), cache JS dibuang.
// v416 — Bunpou: geser kiri/kanan, tabel Perubahan Kata Kerja (data/kk-forms.json).
// v414 — hub siswa 3 tab (js/siswa-hub.js): Profil / Akses / Nilai.
// v412 — landing: tema interaktif, pulau 20 bidang, buku scan multi-bidang, latihan menulis kanji.
// v409 — landing baru (orbit karakter, statistik nyata, demo, pulau SSW, CTA WhatsApp).
// v408 — logo native juga di landing, teacher & kartu login; css/logo.css dibagi bersama.
// v407 — logo header native (SVG + teks, ikut warna tema), tanpa file gambar.
// v226 — Kosakata Kanji N3 (js/kanji-vocab.js): kartu hafalan = kosakata contoh, Kanji satuan = indeks.
// v149 — MENSETSU 面接 (js/mensetsu*.js, css/mensetsu.css, data/mensetsu/index.json); fungsi Netlify tidak pernah dicache.
// v26 — SSW 特定技能 (ssw.js, ssw-core.js, ssw-art.js, css/ssw.css; data & gambar halaman buku dicache saat dibuka).
// v25 — Hiragana & Katakana (kana-center, writer, data kana + goresan), cache goresan KanjiVG.
// v23 — JLPT Center (Full Exam + Practice N5–N1, timer, pembahasan, riwayat).
// v12 — halaman hasil ujian rombak total: skor besar dengan %, breakdown
// benar/salah/kosong, navigasi pembahasan per-soal dengan grid jump dan
// tombol prev/next, tombol "Ulangi Ujian".
// v405 — Konfirmasi keluar sesi hafalan (JLPT/JFT/SSW, Kana, Mensetsu flashcard).
const CACHE = "shirose-nihongo-v954";   // v954: gabung latihan SSW di pulau   // v953: catat lama pemakaian untuk dashboard owner // v952: akses role admin dicabut   // v951: pelatihan SSW 3D + cutscene, kerja sambilan & misi, cerita kedatangan, tombol Grafik 3D   // v950: cutscene 3D pelatihan SSW di pulau   // v949: profil siswa langsung ikut tanggal paket terbaru   // v948: durasi sendiri per paket di form Ubah paket guru   // v947: tanggal per paket untuk tombol cepat guru   // v946: LOD bangunan 3D   // v945: dashboard guru atur paket + durasi akun siswa   // v944: grup bunpou dibuka sendirian;   // v943: Dotonbori mirip aslinya, foto & selfie langsung di peta 3D;   // v942: kamus Jepang–Indonesia, koreksi arti & furigana, halaman lebih ringan;   // v941: bunpou & kosakata soal rumpang, semua tema untuk pelanggan;   // v940: karaoke 8 lagu, pelayanan maid café;   // v939: kanji di Silabus bisa diketuk + contoh kalimat;   // v938: mode 3D lebih adem di HP (batas fps, Low/Medium, blob);   // v937: pilihan bayar lewat Admin WhatsApp di samping Bayar Sekarang;   // v936: peta resolusi penuh di layar lebar, mode 3D dipotong per petak;   // v935: masa aktif per paket, tombol Bayar tidak macet, efek tema di Berlangganan;   // v934: Dunia tinggal Peta dan 3D Belakang, sepeda dari tempat sepeda, peta Tokyo awal tanpa jalan-jalan, panel kios tidak berkedip;   // v932: Asakusa tata letak asli, Shinjuku lebih padat;   // v930: peta Tokyo mirip aslinya;   // v929: Langganan saya + langganan ditambah;   // v928: izinkan server bayar DOKU di CSP;   // v926: halte & stasiun memakai peta awal, kartu loading kembali, mode 3D Sendagi   // v925: semua gedung Dunia bisa dimasuki, ruangan lama jadi 3D, game kerja di pulau SSW, aksi di semua peta   // v924: SSW Food Manufacturing: flashcard penjelasan, koreksi kosakata/kuis/materi/gambar   // v923: SSW Food Manufacturing: hafalan per nomor + link buku resmi Indonesia; Dunia dibuka dari peta, muat lebih cepat, jalan lebih cepat, gang ke halte di Sendagi   // v922: semua aksi Dunia jadi mini game 3D close-up, 12 wahana & kendaraan bisa dimainkan   // v921: peta Tokyo nyambung, adegan naik kereta & bus   // v920: peta Kerajaan dirender ulang, kendaraan bergerak   // v919: mobil, bus, pesawat bergerak di 6 peta   // v918: animasi makan & minum pakai tangan   // v917: Shiro Land & Harajuku musim dingin Natal, animasi rokok & mesin minuman   // v916: Dunia: pilih tujuan di awal + peta Tokyo 3D   // v915: tombol Bayar DOKU (tersembunyi, hanya ?ujibayar=1)   // v912 — Dunia: peta rute bergambar (Tokyo + Jepang segera hadir), titik merah hanya di Immerse;   // v911 — Dunia: peta rute jadi peta Jepang besar yang digeser, pemain baru mulai di Bandara Haneda;   // v910 — Dunia: halte, stasiun, dermaga selalu membuka peta rute;   // v909 — Dunia: bus kota ke semua tempat, kosakata hanya di Immerse, lepas pemain terjebak, pengumuman 次は ElevenLabs;   // v908 — /dunia: tema salju, logo biru, galeri semua peta, login berlatar peta bergeser;   // v907 — /dunia: tema salju, logo biru, galeri semua peta, login berlatar peta bergeser;   // v906 — /dunia: tema salju, logo biru, galeri semua peta, login berlatar peta bergeser;   // v905 — /dunia: tema salju, logo biru, galeri semua peta, login berlatar peta bergeser, bagian game Shirose Tokyo di landing;   // v904 — Dunia Shirose Tokyo: 15 peta wisata, taman hiburan 4 peta, sento/sushi/bank/supermarket, peta rute kereta;   // v903 — halaman depan /dunia (Shirose Tokyo), langsung masuk Dunia sesudah login, nomor WA akun baru (tab Kontak WA);   // v902 — Dunia: Immerse = lihat-lihat dari jauh, peta besar lega, tempat tanpa isi hanya titik merah;   // v901 — Dunia: Nezu 4 musim, Yushima, Ochanomizu, Otemachi (jalur Chiyoda), HP rata, bar suara disembunyikan;   // v900 — Dunia: suara NPC seragam, baju warga siang (kantor) dan malam (dandan + aura);   // v898 — Dunia: DN.pergi tidak tertimpa lagi, lapak yatai bisa didatangi, kartu kota bawah;   // v897 — Dunia: isi 21 ruangan, jalan Nezu dan Sudou pindah, cutscene ramen lama dicabut;   // v896 — Dunia: cutscene 3D makan ramen;   // v895 — Dunia: HP, keluarga, kerja, bab cerita, tetangga ingat, ngobrol zoom, tema musim;   // v894 — BJT Business Japanese Center (10 paket 251 soal, 1052 flashcard, silabus, bedah script Whisper & kontrol akses siswa);   // v787 — rute fitur baru terdaftar, pilihan tujuan, tur dihapus;   // v786 — kartu Lainnya;   // v785 — Dunia Kerajaan Shirose;   // v784 — Arena Duel + aset dunia;   // v782 — Peta Jepang nyata (47 prefektur, pin, Google Maps); v781 — Peta Wisata; v780 — Cerita jadi Cerita & Berita (N5-N1, kata bisa diketuk); v779 — tombol Google login kembali; v778 — Cerita, Sertifikat simulasi; v777 — Dialek, Info Jepang (kalkulator), Tur awal (js lazy + css/pintu.css); v776 — Ruang Game
const FBC = "shirose-firebase-sdk-v1";   // SDK Firebase (URL bernomor versi, tidak berubah) — cache-first
const AUDIO = "shirose-audio-v2";   // voice pack offline (tidak dihapus saat update)
const KVG = "shirose-kvg-v1";       // goresan KanjiVG yang pernah dibuka (offline; tidak dihapus saat update)
const CORE = [
  "./",
  "./index.html",
  "./landing.html",
  "./bio.html",
  "./js/landing-config.js",
  "./js/panduan.js",
  "./js/membership.js",
  "./js/mobile-bar.js",
  "./js/perf.js",
  "./js/landing-stats.js",
  "./manifest.webmanifest",
  "./css/logo.css",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./js/character.js",
  "./js/character-more.js",
  "./js/character-more2.js",
  "./js/character-female.js",
  "./js/weapon-anim.js", "./js/shirose-set.js", "./js/chibi.js", "./js/deck-siswa.js", "./js/soal-siswa.js",
  "./js/firebase-sync.js",
  "./js/shop-seed.js",
  "./js/kanji-vocab.js",
  "./js/bunpou-latih.js",
  "./js/achievements.js",
  "./js/choukai-jlpt.js",
  "./css/shirose-extra.css",
  "./js/voice.js",
  "./js/demo.js",
  "./js/jlpt-center.js",
  "./css/jlpt-center.css",
  "./css/kana-center.css",
  "./css/kaiwa.css",
  "./css/game-center.css",
  "./css/pintu.css",
  "./css/duel.css",
  "./css/dunia.css",
  "./js/login-reward.js",
  "./js/character-pet.js", "./js/character-set.js",
  "./cloudflare/gacha-core.js",
  "./cloudflare/gacha-items.js",
  "./css/jft.css",
  "./css/themes.css",
  "./js/themes.js", "./js/fab-geser.js",
  "./js/ssw-core.js",
  "./css/ssw.css",
  "./css/mensetsu.css",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(()=>{}));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== AUDIO && k !== KVG && k !== FBC).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // Fungsi AI Mensetsu: selalu jaringan, jangan pernah di-cache.
  if (u.pathname.startsWith("/.netlify/functions/")) return;
  // SDK Firebase (gstatic, URL ber-versi 10.x.x): cache-first → kunjungan berikutnya tidak mengunduh ±500 KB lagi
  if (u.hostname === "www.gstatic.com" && /\/firebasejs\/\d+\.\d+\.\d+\//.test(u.pathname) && e.request.method === "GET") {
    e.respondWith(caches.open(FBC).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()).catch(()=>{}); return r; }))));
    return;
  }
  // JS/CSS lokal ber-versi (?v=...): isi tidak berubah untuk URL yang sama → cache-first (instan), simpan bila belum ada
  if (u.origin === location.origin && e.request.method === "GET" && /[?&]v=/.test(u.search) && /\.(js|css)$/i.test(u.pathname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()).catch(()=>{}); return r; }))));
    return;
  }
  // Don't cache firebase or external APIs
  if (u.hostname.includes("firebase") || u.hostname.includes("googleapis") || u.hostname.includes("gstatic")) return;
  // Goresan KanjiVG (CDN): cache-first — file SVG ini tidak pernah berubah untuk commit yang sama.
  if (/KanjiVG\/kanjivg/i.test(u.pathname) && /\.svg$/i.test(u.pathname)) {
    e.respondWith(caches.open(KVG).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok) c.put(e.request, r.clone()).catch(()=>{});
      return r;
    }))));
    return;
  }
  // video (adegan naik kereta/bus) memakai request Range: biarkan browser mengambil langsung
  if (u.origin === location.origin && /\.mp4$/i.test(u.pathname)) return;
  // MP3 voice pack: ambil dari cache offline dulu (file audio tidak pernah berubah isinya)
  // Audio yang dialihkan (302) ke R2 (media.shirosenihongo.com) TIDAK boleh lewat SW: respons lintas-origin dari fetch() SW
  // menjadi "opaque" dan elemen <audio> menolaknya (request Range) -> semua audio gagal diputar. Biarkan browser mengambil langsung.
  if (u.origin === location.origin && /^\/(audio\/(choukai|vv)\/|data\/jft\/ppt\/)/.test(u.pathname) && /\.mp3$/i.test(u.pathname)) return;
  if (u.origin === location.origin && /\.mp3$/i.test(u.pathname)) {
    e.respondWith(caches.match(e.request.url, { ignoreMethod: true, ignoreVary: true }).then(hit => {
      if (hit && !e.request.headers.has("range")) return hit;
      return fetch(e.request).catch(() => hit || new Response("Offline", { status: 503 }));
    }));
    return;
  }
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && e.request.method === "GET" && u.origin === location.origin) {
        const clone = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone).catch(()=>{}));
      }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || new Response("Offline", {status:503})))
  );
});
