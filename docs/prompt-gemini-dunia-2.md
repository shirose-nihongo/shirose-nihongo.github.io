# Prompt Gemini bagian 2: Pelabuhan, Pulau SSW, Interior, Arena

Aturan sama kayak bagian 1: upload referensi gaya (peta Kerajaan lama yang lu suka), rasio dan ukuran sesuai tiap bagian, tanpa teks/huruf di gambar, tanpa karakter/hewan (NPC gw tempel dari kode), tanpa UI, jalan/lantai lebar dan jelas. Kirim PNG terbaik per gambar, nama file bebas tapi sebut ini gambar apa.

Kalimat penutup untuk SEMUA prompt (taruh di akhir):

```
Style: bright cartoon illustration, bold clean outlines, warm palette, kawaii Japanese fantasy, crisp sharp edges, very high detail. No text, no letters, no characters, no UI.
```

---

## A. PELABUHAN (16:9)

```
2D top-down RPG game map, a lively Japanese harbor town at the edge of the sea, 16:9, viewed from above at a slight 3/4 angle.
- BOTTOM third: a stone-paved harbor plaza with a wooden gate (entrance from the castle town) at the bottom center, lanterns, crates, barrels, rope coils, a small harbor office building.
- Plaza connects to a long curved wooden pier/boardwalk that arcs from bottom-left up to the right, with 16 evenly spaced berths along the pier.
- At each of the 16 berths, ONE small distinct sailing ship (different colored sails) is moored; leave clear walkable space in front of every ship.
- TOP two-thirds: open blue sea with gentle foam, and 4 small distant islands on the horizon.
- Sakura trees and stone lanterns on the plaza edges. All paths wide, continuous, never blocked.
```

## B. PULAU SSW (16 gambar, satu per bidang) — 16:9

Template (ganti bagian `[BIDANG]`, `[BANGUNAN LOBBY]`, `[DEKOR]` sesuai tabel):

```
2D top-down RPG game map, a small tropical Japanese island themed on [BIDANG], 16:9, viewed from above at a slight 3/4 angle.
- A wooden dock on the BOTTOM edge where the player arrives, with a short sign post (blank).
- A clear wide path from the dock to the CENTER of the island, ending in a large lobby building: [BANGUNAN LOBBY]. Its door faces the path.
- Around the lobby: [DEKOR].
- Trees, bushes, stone lanterns, and sea around the island edges. Paths wide and continuous, nothing blocks them.
```

| Bidang | BANGUNAN LOBBY | DEKOR |
|---|---|---|
| Kebersihan Gedung | clean modern office building with a cleaning-equipment shed | mops, buckets, window-cleaning platform, tidy lawn |
| Perawatan (Kaigo) | warm care home with wheelchair ramp | garden benches, flowers, small walking paths |
| Manufaktur Makanan | food factory with chimneys | conveyor belts outside, bread/noodle crates |
| Restoran | big ramen/izakaya restaurant with red lanterns | outdoor tables, steaming pots |
| Pertanian | farmhouse with barn | rice fields, vegetable plots, tractor |
| Konstruksi | construction office and site | cranes, scaffolding, bricks, cement mixer |
| Akomodasi | traditional ryokan inn | hot spring pool, zen garden |
| Peternakan | big barn | fenced pastures, hay bales (no animals) |
| Perikanan | fish market hall | fishing boats on shore, nets, fish crates |
| Perawatan Mobil | car repair garage | tires, lift, tool racks |
| Manufaktur Industri | factory complex | pipes, gears, metal crates |
| Industri Kayu | sawmill | log piles, planks, saws |
| Transportasi Mobil | logistics depot | parked trucks (empty), pallets |
| Kehutanan | forest lodge | dense pine forest, cut logs, axes |
| Linen | laundry / linen house | clotheslines with white sheets, baskets |
| Kereta | small railway station | tracks, platform, signal lights |

## C. INTERIOR (3:2) — satu gambar per ruangan

Template:

```
2D top-down RPG interior, Japanese-style room, 3:2, viewed from above at a slight 3/4 angle, cutaway room with walls only on the TOP and sides.
- The entrance door is at the BOTTOM center, with a clear open floor path from the door up to the counter/desk.
- TOP center: a counter/desk where one NPC will stand (leave the space behind it empty).
- Room contents: [ISI]. Leave a wide open walkable floor in the middle.
- Warm wooden floor (tatami or wood), shoji windows, paper lanterns.
```

| Ruangan | ISI |
|---|---|
| Istana | throne room, red carpet, golden throne, banners, pillars |
| Toko Baju | kimono racks, folded cloth shelves, mirror, mannequin |
| Toko Senjata | katana racks, armor stands, anvil |
| Toko Buku | tall bookshelves, reading table, scrolls |
| Salon | mirrors, salon chair, hair tools |
| Akademi | classroom with desks, blackboard, flag |
| Kedai Permainan | game tables, go/shogi boards, prize shelf |
| Kuil | shrine hall, altar, incense, offering box |
| Rumah Pak Haru (rumah lu) | cozy living room, low table, futon, bookshelf, small garden view |
| Onsen | bathhouse lobby with changing area and steam, wooden buckets, noren |
| Konbini | convenience store shelves, fridge, cash register |
| Toko Ramen | ramen counter with stools, kitchen behind, lanterns |
| Dojo | training hall, wooden floor, weapon rack, mats |
| Pasar (opsional, kalau mau masuk) | covered market hall with stalls |

## D. ARENA BOS (16:9)

```
2D top-down RPG boss arena inside a dark demon castle courtyard, 16:9, viewed from above.
- A large circular stone arena in the center with glowing red runes, surrounded by pillars with fire braziers.
- BOTTOM center: a wide entrance path with a red torii gate (where the player enters).
- TOP: a throne with a huge oni mask carved into the wall, purple mist, lava cracks around the edges.
- Floor wide, flat and open, no obstacles inside the circle.
```

---

## Setelah lu kirim, gw kerjain
Pasang sebagai latar, bikin collision dan titik pintu per gambar, sambungin:
- Kapal pelabuhan → pulau tiap bidang → lobby → modul SSW asli (balik lewat tombol ← ke pulau/pelabuhan).
- Interior → fitur belajar masing-masing (kaiwa, game, duel, shop, dll).
- Arena → duel bos.
Urutan kirim bebas, gw pasang satu-satu.
