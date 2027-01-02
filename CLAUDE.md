# Shirose Nihongo

PWA belajar bahasa Jepang + game "Dunia". JavaScript murni (ES module), tanpa build dan tanpa `package.json`. Bahasa antarmuka dan komentar: Indonesia.

## Kode
- UI baru yang memuat teks (kotak, tabel, tombol, dialog) wajib pakai gaya yang sudah ada (`.dn-dlg`, `.dn-jp`, `.dn-spk`, `.btn` di `css/dunia.css` dan `index.html`). Jangan buat kotak, tabel, atau gaya teks sendiri. Untuk dialog di dalam Dunia pakai balon ngobrol NPC (`.dn-dlg.dn-ngobrol`, biru).
- Jangan membuat game atau layar baru kalau sudah ada yang bisa disambung (mis. pelatihan SSW memakai game シゴト `js/main-kerja.js` lewat `DN.kerjaLatih`).
- `js/dunia*.js` = dunia & peta, `js/main-*.js` = mini game dan mode 3D, `js/karakter-*.js` = karakter 3D. three.js r180 ada di `js/vendor/`.
- File js/css yang berubah harus dapat tag `?v=` baru: `python3 tools/dunia-kyoto/naik.py <tag>`. Kalau `main` sudah lebih maju, naikkan juga `CACHE` di `sw.js`.
- `js/main-tokyo*.js` = game Tokyo di layar awal, `js/main-musim.js` = musim 3D. Berkas di `assets/dunia/3d/` dibuat Blender lewat `tools/dunia-kyoto/ekspor3d.py`, jangan disunting tangan.
- `js/dunia-langkah.js` (petak yang menghalangi jalan) dibuat `tools/dunia-kyoto/langkah.py` dari model 3D: hanya bangunan besar, pagar, dan air. `assets/pratinjau/mode-*.webp` dibuat `tools/potret-mode.mjs` lalu `potret-mode.py`.
- `js/lagu-karaoke.js` dan `assets/dunia/karaoke/` dibuat `tools/karaoke/buat.py` (VOICEVOX + FluidSynth) dari `tools/karaoke/lagu/*.abc`. Hanya lagu bebas hak cipta (not CC0 dari c1t0d0s0/music-abc). Suara pelayan maid: `tools/karaoke/maid.py`. Tes: `tools/test-karaoke.mjs`.
- Mutu grafik hanya satu tombol (`js/dunia-grafik.js`); angka untuk mode 3D ada di `KUALITAS` (`js/main-hemat.js`). Tanpa kabut. Di peta 2D, yang bergerak tiap bingkai harus punya lapisan GPU sendiri (`will-change`), dan gambar petanya kanvas `.dn-lukis`.
- `data/bunpou-latih-*.json` (soal rumpang, kosakata, kalimat tanya tiap bunpou) dibuat `tools/bunpou-latih/build.py`; kuncinya posisi pola di `data/bunpou-*.json`. Koreksi lewat `manual.json`, lalu `node tools/test-bunpou-latih.mjs`.
- `data/` berisi materi pelajaran, bukan data balancing game: jangan ganti nama atau struktur filenya.

## Tes
- `python3 -m http.server 8765`, lalu `node tools/test-dunia-*.mjs`. Yang panjang menerima `bagian/jumlah`.
- Di `main` sudah gagal sejak lama: `test-dunia-hidup`, `-layar`, `-kata`, `-bandara`.

## Agent & skill
- Agent `tim-*` khusus Shirose dan didahulukan. Jangan memanggil subagent kecuali diminta (boros token).
- Claude Code Game Studios ada di `tools/game-studio/`, sengaja di luar daftar skill supaya hemat token. Baca satu berkas yang perlu saja, misalnya `tools/game-studio/.claude/skills/balance-check/SKILL.md`. Jangan menyalinnya ke `.claude/`.
- Skill yang tidak sesuai stack (React, PHP, Docker, dan sejenisnya) sudah dibuang; `audit` masih menyebut beberapa di antaranya, lewati saja.
