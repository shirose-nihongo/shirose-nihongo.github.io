# Prompt Gemini bagian 3: sisa pulau SSW + interior yang belum diganti

Upload dulu 1 gambar referensi gaya (pakai pulau Konstruksi/Restoran dan interior Onsen yang sudah jadi). Tambahkan di akhir tiap prompt:

```
Same art style as the attached reference. No text, no letters, no characters, no animals, no UI.
```

## A. Pulau SSW yang tersisa (16:9, 1344x756)

Template (sudah terisi per bidang, tinggal copy):

```
2D top-down RPG game map, a small tropical Japanese island themed on [TEMA], 16:9, viewed from above at a slight 3/4 angle, bright cartoon illustration, bold outlines, warm palette. A wooden dock at the BOTTOM center with a blank sign post. A wide stone path from the dock to the CENTER of the island ending at the lobby building: [LOBI]. Around it: [DEKOR]. Palm trees and sea around. All paths wide and continuous. Entire island visible with water around it.
```

| # | TEMA | LOBI | DEKOR |
|---|---|---|---|
| 1 | Building Cleaning (Kebersihan Gedung) | clean modern white office building with a cleaning-supply shed | mops and buckets on racks, window-washing platform, neat lawn, sparkling water fountain |
| 2 | Food Manufacturing (Manufaktur Makanan) | food factory with chimneys and a steaming kitchen wing | conveyor belts outside, crates of bread/noodles/rice balls, packing tables |
| 3 | Accommodation (Akomodasi) | traditional Japanese ryokan inn with a long veranda | hot spring pool with steam, zen garden, lanterns, welcome gate |
| 4 | Livestock (Peternakan) | big red barn | fenced pastures, hay bales, silo, water troughs (no animals) |
| 5 | Auto Maintenance (Perawatan Mobil) | car repair garage with open bay doors | tire stacks, tool racks, oil drums, a car lift, parked cars without people |
| 6 | Industrial Manufacturing | big factory complex with smokestacks | pipes, gears, metal crates, a small crane |
| 7 | Wood Industry (Industri Kayu) | sawmill building | log piles, stacked planks, saws, a log conveyor |
| 8 | Auto Transport (Transportasi Mobil) | logistics depot with loading docks | parked trucks (empty), pallets, forklift, traffic cones |
| 9 | Forestry (Kehutanan) | wooden forest lodge | dense pine forest, cut logs, axes on a stump, a lookout tower |
| 10 | Linen Supply | laundry / linen house with a big chimney | clotheslines with white sheets, laundry baskets, folding tables |

## B. Interior (3:2, 1248x832) yang belum diganti

Template:

```
2D top-down RPG interior, Japanese-style room, 3:2, viewed from above at a slight 3/4 angle, cutaway room with walls only on the TOP and sides, bright cartoon illustration, bold outlines, warm wooden floor, shoji windows, paper lanterns. The entrance is a short corridor at the BOTTOM center, with a clear open floor path from the door up to a counter at the TOP center where one NPC stands (leave the space behind the counter empty). Room: [ISI]. Wide open walkable floor in the middle.
```

| # | Ruangan | ISI |
|---|---|---|
| 1 | Toko Baju | kimono racks, folded cloth shelves, mirror, mannequin in a kimono, fabric rolls |
| 2 | Toko Buku | tall bookshelves along walls, reading table with cushions, scroll rack, brush and ink desk |
| 3 | Salon | two salon chairs with mirrors, hair tools shelf, shampoo basin, flower vases |
| 4 | Akademi | classroom with low desks and cushions, blackboard with blank chalk marks, flag, bookshelves |
| 5 | Kedai Permainan | game tables with go and shogi boards, prize shelf, arcade-style machines, tea corner |
| 6 | Konbini (opsional, kalau mau ada interior) | convenience store shelves, drink fridge, cash register counter, hot snack case |
| 7 | Toko Ramen (opsional) | ramen counter with stools, open kitchen behind with pots, red lanterns, noren curtain |

---

## Setelah lu kirim, gw kerjain
- Pulau: pasang, bikin collision, hubungkan ke modul SSW bidangnya, tambah kapalnya di pelabuhan (masuk pulau, tombol back balik ke kapal yang sama).
- Interior: ganti gambar lama, bikin collision dan titik NPC.
- Konbini dan Toko Ramen sekarang langsung ke fitur dari pintunya; kalau lu kirim interiornya, gw ubah jadi masuk ke dalam.
