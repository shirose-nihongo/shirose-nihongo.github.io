# Shirose Nihongo

PWA belajar bahasa Jepang + game "Dunia". JavaScript murni (ES module), tanpa build dan tanpa `package.json`. Bahasa antarmuka dan komentar: Indonesia.

## Kode
- `js/dunia*.js` = dunia & peta, `js/main-*.js` = mini game dan mode 3D, `js/karakter-*.js` = karakter 3D. three.js r180 ada di `js/vendor/`.
- Dokumen `docs/engine-reference/web/` membahas Vite, TypeScript, dan three.js r186. Shirose memakai r180 tanpa bundler: cek dulu sebelum menirunya.
- File js/css yang berubah harus dapat tag `?v=` baru: `python3 tools/dunia-kyoto/naik.py <tag>`. Kalau `main` sudah lebih maju, naikkan juga `CACHE` di `sw.js`.
- `data/` berisi materi pelajaran, bukan data balancing game: jangan ganti nama atau struktur filenya.

## Tes
- `python3 -m http.server 8765`, lalu `node tools/test-dunia-*.mjs`. Yang panjang menerima `bagian/jumlah`.
- Di `main` sudah gagal sejak lama: `test-dunia-hidup`, `-layar`, `-kata`, `-bandara`.

## Agent & skill
- Agent `tim-*` khusus Shirose dan didahulukan. 49 agent + 75 skill dari Claude Code Game Studios (MIT) ada di `.claude/`; setelannya di `project.yaml`, panduannya di `docs/WORKFLOW-GUIDE.md`.
- Agent dan skill Godot, Unity, dan Unreal tidak berlaku untuk proyek ini.
- Jangan membuat ulang proyek dengan `/setup-engine` atau `/start`: mesinnya sudah ditentukan.
