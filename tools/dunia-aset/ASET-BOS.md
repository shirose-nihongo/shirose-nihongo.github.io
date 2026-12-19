# Arena Bos — aset Gemini (2 render)

Dari gerbang kerajaan ada jalan keluar ke arena terbuka. Bos tidak ada di kode sekarang; bagian game-nya saya bangun setelah gambar jadi.

## Render 1 — `arena-bos.png` (3:2)

```
Clean flat 2D game art, top-down view, crisp vector-like shapes, solid flat colors with very subtle shading, limited cohesive palette (royal blue, cream, warm gold, soft green, brick red), polished modern flat-design RPG map, same style as a kingdom overworld. No painterly noise, no photo-realism, no gradients, no 3D, no text, no letters, no logos, no watermark, no UI, no characters.

A flat top-down open-air boss arena outside a kingdom. In the center a large circular stone fighting arena with a worn sand floor, carved rune circle in the middle and four broken stone pillars around the edge. Around it a wide grassy field with scattered rocks, dead trees and a few torches. At the bottom-center a dirt road enters from the kingdom gate (a small stone archway at the very bottom edge). At the top-center a dark stone gate to the boss's lair with glowing red cracks. Keep the arena floor and road completely empty and flat so characters can move freely. Even lighting, no cast shadows across the floor. Fills the canvas edge to edge.
```

## Render 2 — 6 bos dalam satu lembar (`bos-sheet.png`, 3:2, latar hijau)

```
A character sheet of six different RPG boss monsters in a 3x2 grid, each large, full body, facing the camera in a top-down RPG three-quarter view, same size and same flat 2D game art style (crisp vector-like shapes, solid flat colors, subtle shading), friendly-menacing and slightly cute, all on one perfectly flat solid pure green (#00ff00) background with generous green space between them, no shadows, no ground, no text. Top row: (1) a small mischievous green slime king with a tiny gold crown; (2) a stone golem covered in moss with glowing blue eyes; (3) a red oni with two horns holding a spiked club. Bottom row: (4) a tengu with a long nose, black wings and a fan; (5) a long blue dragon coiling like a Japanese ryu with a pearl; (6) a giant shadow samurai in dark armor with a glowing purple sword.
```

Urutan bos (N5 → N1 + bos akhir): slime raja, golem, oni, tengu, ryu, samurai bayangan.

## Rancangan game (usulan, belum dibangun)

- Satu bos per level JLPT (N5 → N1) + bos akhir; bos baru terbuka setelah yang sebelumnya kalah.
- Pertarungan adalah kuis: soal kosakata/kanji sesuai level dari bank soal yang sudah ada. Jawaban benar mengurangi HP bos, jawaban salah mengurangi HP pemain.
- Senjata dan aura karakter menambah damage kecil; hadiah XP dan koin lewat `awardXP`.
- Dari peta kerajaan: keluar lewat gerbang → arena terbuka; masuk gerbang bos → layar bertarung.
