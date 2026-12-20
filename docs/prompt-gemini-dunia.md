# Prompt Gemini: Dunia Shirose (tema kerajaan Jepang)

Cara pakai: di Gemini app, **upload gambar referensi (peta kerajaan lama yang lu suka)** lalu tempel prompt. Minta rasio **16:9**, resolusi tertinggi. Generate 3-4 variasi, pilih yang terbaik, kirim ke gw (PNG).

Aturan gaya (dipakai di dua prompt): top-down 3/4 view seperti game RPG 2D, ilustrasi kartun cerah, garis tegas, palet hangat, tanpa teks/huruf Latin di gambar, tanpa karakter/orang/hewan (NPC gw tempel dari kode), tanpa UI, tanpa bayangan jatuh dramatis, jalan setapak jelas dan lebar.

## PROMPT 1 — Kerajaan Shirose (Kota Istana)

```
2D top-down RPG game map, Japanese castle town, bright cartoon illustration, bold clean outlines, warm cheerful palette, 16:9, no characters, no text, no UI.
Layout (viewed from above, slight 3/4 angle):
- TOP CENTER: a grand Japanese castle (tenshu, white walls, multi-tier dark-blue tiled roofs, golden shachihoko on the roof, stone base, big wooden gate facing south).
- From the castle gate, a wide cobblestone road runs south into a round central plaza with a stone lantern (toro) in the middle, cherry blossom (sakura) trees around it.
- LEFT of plaza: three Japanese-style shops with wooden fronts, tile roofs, noren curtains (blank, no text): a clothing shop, a weapon/sword smithy, a beauty salon.
- RIGHT of plaza: a bookshop, a Japanese academy (school building with a big roof), and a small inn/kedai.
- BOTTOM CENTER: a small Shinto shrine with a red torii gate and stone steps.
- A wide dirt road leaves the plaza to the EAST edge of the map (it continues off-map to a village), with a wooden signpost at the edge.
- Edges framed by cherry blossom trees, pines, and stone lanterns. A stream crosses the bottom-left; a wooden bridge crosses it, and a clear road from the plaza leads to the bridge and continues off the bottom edge of the map (the way to the harbor), with a wooden signpost.
- All building doors face the plaza/road and are clearly visible. All roads are wide and continuous, nothing blocks a road.
Style: Japanese Edo-period fantasy town, kawaii, clean vector-like painting, crisp edges, very high detail, sharp.
```

## PROMPT 2 — Desa Warga (Desa + Pelabuhan Mancing + Jalan Arena Bos)

```
2D top-down RPG game map, peaceful Japanese countryside village, bright cartoon illustration, bold clean outlines, warm palette, 16:9, no characters, no text, no UI.
Layout (viewed from above, slight 3/4 angle):
- WEST edge: a wide dirt road enters from the left (coming from the castle town), with a wooden gate/signpost.
- CENTER: a village square with a stone well and a market (pasar): several open-air stalls with colorful canopies, crates of vegetables and fruit, blank signs.
- NORTH-WEST: a cozy traditional house with a thatched/tile roof and a small garden (the player's home).
- NORTH-CENTER: an onsen (hot spring) with steam, rock pools, a wooden bathhouse building with a bamboo fence.
- SOUTH-WEST: a modern-looking convenience store (konbini) in a small Japanese building with a bright awning, blank sign.
- SOUTH-CENTER: a ramen shop (small wooden shop with red lanterns and noren curtain, blank).
- WEST of center, next to the road: a bookstore with a wide wooden front.
- SOUTH-EAST: a fishing pond with a wooden dock/pier, reeds, lily pads, and a small fishing hut; the pond is clearly walkable around.
- EAST: a clear wide stone-paved road runs from the square to the NORTH-EAST, passing through red torii gates, and ends at a dark menacing castle gate (the Oni boss arena entrance) at the top-right corner with red torii, purple mist, lava glow. The road must be obvious and continuous.
- Rice fields and a few vegetable plots on the edges, bamboo groves, sakura and maple trees, stone lanterns.
- All building doors face the roads and are clearly visible. All roads are wide, continuous, never blocked by objects.
Style: Japanese countryside fantasy, kawaii, clean vector-like painting, crisp edges, very high detail, sharp.
```

## Sketsa tata letak (upload bareng prompt)
File: `docs/sketsa-kerajaan.png` dan `docs/sketsa-desa.png`. Tambahkan ke prompt:

```
Use the attached sketch ONLY as a composition guide: keep the same positions of buildings, roads, pond and gate. Do NOT draw any text, labels, or flat colored boxes; replace each box with the real building described. Keep roads wide and continuous.
```

## Setelah lu kirim gambarnya, ini yang gw kerjain
1. Pasang sebagai latar `kerajaan` dan `desa` (gambar HD, tajam).
2. Gambar collision: bangunan, pohon, kolam, air tidak bisa ditembus; jalan bebas.
3. Titik pintu: rumah lu, onsen, konbini, toko buku, ramen, pasar, kolam mancing, arena bos, jalan Kerajaan↔Desa.
4. Hubungkan ke belajar (kaiwa, game, duel, kosakata) dan pasang NPC yang jalan-jalan.
5. Pelabuhan/pulau SSW + lobby per bidang di tahap berikutnya.
