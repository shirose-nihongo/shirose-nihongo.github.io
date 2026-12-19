# Desa Belajar + Rumah Level (4 render)

Hasil audit orbit (beranda) + header. Semua yang bukan pelajaran inti (SSW/JFT/JLPT/Kana) dipindah jadi tempat di dunia:

| Fitur di repo (rute) | Tempat di dunia |
|---|---|
| Profil + level (`profile`) | Papan profil di dalam rumah |
| Kalender + Sylabus (`kalender`, `sylabus`) | Kalender dinding di rumah (buka jadwal sylabus) |
| Lemari baju milik sendiri (`profile`) | Lemari di rumah |
| Choukai (`choukai`) | Headset di meja samping tempat tidur |
| Hafalan, Ujian, Rangkuman (`hafalan`, `ujian`, `rangkuman`) | Meja belajar: 3 tumpukan (kartu, kertas ujian, buku catatan) |
| Peringkat (`leaderboard`) | Balai Peringkat (podium piala) di desa |
| Shop (`shop`) | Toko Baju/Senjata di kerajaan (sudah ada) |
| Peta Wisata, Info Jepang, Dialek (`peta`, `info-jepang`, `dialek`) | Kantor Perjalanan di desa |
| Berlangganan (`membership`) | Loket Langganan di desa |
| Saran, Teman | Kotak Pos / Kotak Saran di desa |
| Cerita & Berita | Toko Buku (kerajaan, sudah ada) |
| Misi | Kuil (kerajaan, sudah ada) |

Dipisah dari dunia (tetap menu biasa): pelajaran inti SSW, JFT, JLPT, Hiragana-Katakana.

## Gaya (tempel di awal tiap prompt)
```
Clean flat 2D game art, top-down view, crisp vector-like shapes, solid flat colors with very subtle shading, limited cohesive palette (royal blue, cream, warm gold, soft green, brick red), same style as the kingdom overworld. No painterly noise, no photo-realism, no gradients, no 3D, no text, no letters, no logos, no watermark, no UI, no characters.
```

## Render 1 — `peta-desa.png` (16:9, selebar mungkin)
```
[GAYA DI ATAS]
A flat top-down map of a cozy learning village, same art style as a fantasy kingdom overworld. In the center a round cobblestone plaza with a small tree. Along the top edge, five different small houses in a row, each with a clearly visible front door facing the plaza, each a different roof color and slightly larger and fancier from left to right (the first a tiny cottage, the last a grand tall house), with a small garden fence in front of each. On the right side: a Ranking Hall building with a golden trophy statue on its roof and a podium in front; below it a Travel Office building with a globe and a rolled map in the window; on the left side: a Subscription Office building with a gold coin sign shape (no letters) and a mailbox post with a red flag. At the bottom center a stone road that leaves the village toward a kingdom gate. Wide, flat, empty cobblestone and dirt paths connect every door to the plaza; keep them free of objects. Trees, flower beds and a small stream only along the outer edges. Even lighting, no cast shadows across paths. Fills the canvas edge to edge.
```

## Render 2 — rumah level (grid 3×2, 6 ruangan)
Lima rumah N5–N1 (makin mewah) + Balai Peringkat. Urutan kotak: N5, N4, N3 / N2, N1, Balai Peringkat.
```
[GAYA DI ATAS]
A 3x2 grid of six separate flat top-down interior room maps for a 2D RPG, separated by thin white borders, each cell the same size (3:2 landscape), same art style in all six. In every room the entrance door with a doormat is at the bottom-center and the middle of the floor is a large open empty walking area; walls frame each cell on all four sides. The first five are the same bedroom-study layout, becoming more luxurious from cell 1 to cell 5 (cell 1 simple and tiny, cell 5 grand with rich rug and chandelier); each contains, along the walls: a bed at the top-left with a small nightstand beside it holding a pair of headphones, a tall wardrobe at the top-right, a wall calendar on the top wall in the middle, a framed profile board with a round badge on the left wall, and a study desk on the right side with three clearly separate piles: a stack of flashcards, a stack of exam papers, and a notebook. The sixth cell (bottom-right) is a ranking hall: a three-step golden podium with a big trophy at the top, rows of banners on the walls, and a long board for names (blank, no text). Cells: top-left N5 room (simple), top-middle N4 room, top-right N3 room, bottom-left N2 room, bottom-middle N1 room (grandest), bottom-right the ranking hall. No characters, no text, no letters, no watermark.
```

## Render 3 — `kantor-dalam.png` (grid 2×2: Kantor Perjalanan, Loket Langganan, Kotak Saran/Pos, cadangan)
```
[GAYA DI ATAS]
A 2x2 grid of four separate flat top-down interior room maps for a 2D RPG, separated by thin white borders, each cell the same size (3:2 landscape), same art style. In every room the entrance door with a doormat is at the bottom-center and the middle of the floor is a large open empty walking area. Top-left: a travel agency office with a big wall map of an archipelago, a brochure rack, a counter with a globe and a passport. Top-right: a subscription office like a small bank hall with a counter behind glass, gold coin stacks, a waiting bench and a safe. Bottom-left: a post office with a sorting wall of pigeonholes, a counter, parcels and a red mailbox. Bottom-right: a cozy village hall with a long table and chairs, a noticeboard and a fireplace. No characters, no text, no letters, no watermark.
```

## Render 4 — (opsional) ikon penanda 5 level: lencana bulat N5–N1 di papan kayu, latar hijau
```
Five round wooden signboard badges in a row, each with a simple emblem, same flat 2D game style (crisp vector shapes, solid colors), on a perfectly flat solid pure green (#00ff00) background with green space between them, no shadows, no text, no letters. Badge 1 a single green sprout, badge 2 a small blue flower, badge 3 a golden star, badge 4 a purple crystal, badge 5 a red crown.
```

Setelah gambar jadi, saya pasang: rumah N5–N1 di desa → masuk → stasiun: Papan profil (profil + level), Kalender (kalender + sylabus), Lemari (profil), Headset (choukai), Meja belajar (hafalan / ujian / rangkuman), dan Balai Peringkat (leaderboard).
