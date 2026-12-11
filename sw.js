/* Service worker: network-first, cache fallback */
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
const CACHE = "shirose-nihongo-v665";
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
  "./teacher.html",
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
  "./js/achievements.js",
  "./js/choukai-jlpt.js",
  "./css/shirose-extra.css",
  "./js/voice.js",
  "./js/demo.js",
  "./js/jlpt-center.js",
  "./css/jlpt-center.css",
  "./js/writer.js",
  "./js/kana-center.js",
  "./css/kana-center.css",
  "./js/kaiwa.js",
  "./css/kaiwa.css",
  "./data/kaiwa/kaiwa.json",
  "./data/kaiwa/kaiwa-ssw.json",
  "./data/kana.json",
  "./data/kana-baca.json",
  "./data/kana-strokes.json",
  "./js/ssw.js",
  "./js/jft.js",
  "./js/jft-adegan.js?v=20261129h",
  "./js/jft-istilah.js?v=20261212a",
  "./js/login-reward.js",
  "./js/character-pet.js", "./js/character-set.js",
  "./cloudflare/gacha-core.js",
  "./cloudflare/gacha-items.js",
  "./css/jft.css",
  "./data/jft/tryout.json",
  "./data/jft/isi.json",
  "./css/themes.css",
  "./js/themes.js",
  "./js/ssw-core.js",
  "./js/siswa-hub.js",
  "./js/ssw-art.js",
  "./css/ssw.css",
  "./js/mensetsu.js",
  "./js/mensetsu-engine.js", "./js/mensetsu-flash.js", "./js/mensetsu-prep.js", "./js/mensetsu-furi-skrip.js",
  "./css/mensetsu.css",
  "./data/mensetsu/index.json",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(()=>{}));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== AUDIO && k !== KVG).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // Fungsi AI Mensetsu: selalu jaringan, jangan pernah di-cache.
  if (u.pathname.startsWith("/.netlify/functions/")) return;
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
  // MP3 voice pack: ambil dari cache offline dulu (file audio tidak pernah berubah isinya)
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
