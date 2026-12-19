# 20 Pulau Bidang SSW + Ruang Utama SSW (6 render)

20 bidang induk (sub-bidang seperti Kaigo-JP, Konstruksi Sipil/Bangunan/Lifeline, JAIM, Rel, Aviation GH/AM masuk ke pulau induknya). Kapal dari pelabuhan menuju pulau; ketuk pulau → masuk ruang utama SSW bidang itu.

## Gaya (sama dengan peta kerajaan), tempel di awal tiap prompt
```
Clean flat 2D game art, top-down view, crisp vector-like shapes, solid flat colors with very subtle shading, limited cohesive palette (royal blue, cream, warm gold, soft green, brick red), polished modern flat-design RPG map, same style as a kingdom overworld. No painterly noise, no photo-realism, no gradients, no 3D, no text, no letters, no logos, no watermark, no UI, no characters.
```

## Render 1–5: pulau, 4 per gambar (2×2)

Templat (ganti 4 deskripsi):
```
[GAYA DI ATAS]
A 2x2 grid of four separate small tropical-style islands seen from above, each in its own cell on calm blue sea, separated by thin white borders, each cell the same size (3:2 landscape). Every island has: a small wooden dock on the south side, two or three cozy houses with a few trees, a clearly visible larger "main hall" building with a wide front door facing the dock, and a wide empty dirt path from the dock to the main hall door. Each island is themed by its industry.
Top-left: [1]. Top-right: [2]. Bottom-left: [3]. Bottom-right: [4].
```

| Render | Kotak 1 | Kotak 2 | Kotak 3 | Kotak 4 |
|---|---|---|---|---|
| 1 | Building Cleaning: a tidy city-block island with a tall glass office tower, window-washing gondola, buckets and mops | Kaigo (nursing care): a gentle island with a care-home building, a garden with benches and ramps, a heart-shaped pond | Food Manufacturing: a factory island with a food plant, conveyor-belt shed, silos and crates of bread and rice | Food Service: a restaurant island with a ramen shop, sushi bar, outdoor tables and lanterns |
| 2 | Agriculture: a farm island with green fields, a red barn, a tractor, greenhouses | Construction: a building-site island with a tower crane, scaffolding, a half-built house, a bridge section | Accommodation: a resort island with a big hotel, a hot-spring bath and a garden | Livestock: a ranch island with a barn, cows and pigs in fenced pastures, hay bales |
| 3 | Fishery: a fishing-village island with fishing boats, drying nets, a fish market | Auto Maintenance: a garage island with a car workshop, a lift, tires, a small test road | Industrial Manufacturing: a factory island with machine shops, gears, a metal workshop with sparks, an electronics lab | Wood Industry: a sawmill island with stacked timber, a log pond, a lumber yard |
| 4 | Auto Transportation: a transport island with a truck depot, a bus stop, loops of road | Forestry: a forest island with dense pines, a logging cabin, a lookout tower | Linen Supply: a laundry island with big washing sheds, clotheslines of white sheets, carts | Railway: a station island with a small train station, rails in a loop, a train |

## Render 6: 20 pulau diganti → sisa 4 (render 5)

| Render | Kotak 1 | Kotak 2 | Kotak 3 | Kotak 4 |
|---|---|---|---|---|
| 5 | Shipbuilding: a shipyard island with a dry dock, a ship hull under construction, cranes | Logistics: a warehouse island with big warehouses, forklifts, stacked containers | Recycling: a recycling island with sorting sheds, colored bins, bales of material, a green recycling plant | Aviation: an airport island with a runway, a small terminal, a plane and a control tower |

## Render 6: ruang utama SSW (dalam gedung utama, 3:2, satu ruangan umum untuk semua pulau)

```
[GAYA DI ATAS]
A flat top-down interior of a vocational training hall for a 2D RPG. The entrance door with a doormat is at the bottom-center; the center of the floor is a large open empty walking area. Along the walls, six clearly separate learning stations, each with its own furniture: (1) a wall of shelves with flashcards and word cards, (2) a classroom corner with a blackboard and desks for lessons, (3) two chairs facing each other with a small table for conversation practice, (4) an interview desk with a panel table and three chairs, (5) a computer desk with an exam paper stack for practice tests, (6) a notice board with a world map. Warm wooden floor, cream walls, blue accents. Walls frame the image on all four sides.
```

Setelah gambar jadi, kirim ke saya: grid dipotong per pulau; ruang utama dipakai untuk semua bidang (tema warna bisa saya ganti lewat CSS).
