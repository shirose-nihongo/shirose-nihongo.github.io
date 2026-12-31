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
- Agent `tim-*` khusus Shirose dan didahulukan.
- Dari Claude Code Game Studios (MIT) hanya dipasang yang perlu. Skill: `balance-check`, `perf-profile`, `playtest-report`, `quick-design`, `ux-review`, `brainstorm`, `bug-report`, `asset-audit`. Agent: `economy-designer`, `level-designer`, `performance-analyst`, `technical-artist`, `ux-designer`, `qa-tester`. Setelannya di `project.yaml`.
- Hemat token: jangan memanggil subagent kecuali diminta. Kalau skill menyebut agent atau skill yang tidak ada di sini, kerjakan bagian itu sendiri.
