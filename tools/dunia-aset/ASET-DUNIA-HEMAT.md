# Aset Kerajaan Shirose — versi hemat (4 render, tanpa karakter Shirose)

Karakter Shirose sudah ada, jadi sprite jalan dibuang. Isinya: 1 peta, 2 grid ruangan, 1 lembar NPC. Tanpa huruf di gambar.

## Render 1 — `peta-kerajaan.png` (3:2, selebar mungkin)

```
Clean flat 2D game art, top-down view, crisp vector-like shapes, solid flat colors with very subtle shading, limited cohesive palette (royal blue, cream, warm gold, soft green, brick red), polished modern flat-design RPG tile map. No painterly noise, no photo-realism, no gradients, no 3D, no text, no letters, no logos, no watermark, no UI, no characters.

A flat top-down map of a small fantasy kingdom, like a 2D RPG overworld. A large royal castle at the top-center behind a stone wall with one gate opening south. Below it a wide cobblestone central plaza with a round fountain. Around the plaza, seven buildings, each with one clearly visible front door facing the plaza:
- left of plaza: clothing shop (pink-and-white striped awning, mannequin outside),
- upper left: weapon shop (grey roof, crossed sword-and-shield shape, weapon rack outside),
- right of plaza: bookshop (green roof, stacked book crates outside),
- upper right: beauty salon (lavender roof, round mirror shape above the door),
- lower left: academy school (blue roof, small bell tower),
- lower right: tavern game hall (red roof, barrel and table outside),
- bottom center: mystic shrine-temple (purple roof, glowing circle on the ground in front).
Wide, flat, empty cobblestone or dirt paths connect every door to the plaza so a character can walk freely; keep paths free of objects. Trees, flower beds and a river with a small stone bridge only along the outer edges. Even lighting, no cast shadows across paths. The map fills the canvas edge to edge.
```

## Render 2 dan 3 — ruangan dalam (2×2, 4 ruangan per gambar)

Grid 1 (`grid-dalam-1.png`): istana, baju, senjata, buku.

```
A 2x2 grid of four separate flat top-down interior room maps for a 2D RPG, separated by thin white borders, each cell the same size (3:2 landscape). Clean flat 2D game art, crisp vector-like shapes, solid flat colors with very subtle shading, limited cohesive palette (royal blue, cream, warm gold, soft green, brick red), same style in all four. In every room the entrance door with a doormat is at the bottom-center, the middle of the floor is a large open empty walking area, all furniture sits along the walls, and walls frame each cell on all four sides. No characters, no text, no letters, no watermark.
Top-left: a grand royal throne hall: long red carpet from the door to a golden throne at the top, tall stone pillars on both sides, blank banners, torches.
Top-right: a clothing boutique: clothing racks along the walls, a changing booth with curtain in a corner, a large standing mirror, folded clothes on a counter at the right.
Bottom-left: a weapon shop: swords, spears and shields on wall racks, an anvil and small forge in a corner, a wooden counter at the right.
Bottom-right: a cozy bookshop: tall bookshelves along three walls, a reading table with candles, a ladder, a counter at the right.
```

Grid 2 (`grid-dalam-2.png`): salon, akademi, kedai, kuil.

```
A 2x2 grid of four separate flat top-down interior room maps for a 2D RPG, separated by thin white borders, each cell the same size (3:2 landscape). Clean flat 2D game art, crisp vector-like shapes, solid flat colors with very subtle shading, limited cohesive palette (royal blue, cream, warm gold, soft green, brick red), same style in all four. In every room the entrance door with a doormat is at the bottom-center, the middle of the floor is a large open empty walking area, all furniture sits along the walls, and walls frame each cell on all four sides. No characters, no text, no letters, no watermark.
Top-left: a beauty salon: two styling chairs facing large mirrors along the top wall, a shelf of bottles and brushes, a waiting sofa.
Top-right: a classroom: a chalkboard at the top, rows of wooden desks on both sides leaving a clear center aisle, a teacher's desk, a globe.
Bottom-left: a tavern game hall: round tables with stools, a bar counter at the top, a blank scoreboard on the wall, dartboard and board games on tables.
Bottom-right: a mystic temple room: a glowing magic circle in the center of the floor, an altar at the top with candles, hanging lanterns, stone floor.
```

## Render 4 — DIBATALKAN: NPC dibuat dari sistem karakter SVG di repo, tidak dirender (prompt di bawah diabaikan)

```
A character sheet of eight different friendly chibi RPG townsfolk in a 4x2 grid, each full body, standing, facing the camera in a top-down RPG three-quarter view, same size and same flat 2D game art style (crisp vector-like shapes, solid flat colors, subtle shading), all on one perfectly flat solid pure green (#00ff00) background with generous green space between them, no shadows, no ground, no text. Top row: (1) a kind elderly king with short white beard, gold crown and red cape; (2) a cheerful tailor woman with a measuring tape around her neck; (3) a strong blacksmith man in a leather apron with a small hammer; (4) a calm bookkeeper with round spectacles and a long green robe holding books. Bottom row: (5) a stylish hairdresser with comb and scissors and a lavender apron; (6) a kind teacher in a blue academic robe with a wooden pointer; (7) a jolly tavern cook with a white hat and a big ladle; (8) a mystic priestess in a purple hooded robe holding a glowing orb.
```

Urutan NPC: raja, penjahit, pandai besi, penjaga buku / penata rias, guru, juru masak, pendeta.

Simpan semua mentah di `assets/_mentah/`; saya yang potong dan buang latar hijau.
