# Prompt Gemini — Kaiwa SSW semua bidang (per SSW: 2 gambar, tiap gambar = grid 2×2 / 4 adegan)

Tiap SSW punya **8 adegan = 2 gambar Gemini** (grid 2×2, tiap kotak 1 adegan). Total 20 SSW × 2 = 40 kali generate. Gaya = ilustrasi buku pelajaran (garis bersih, warna lembut). Pakai resolusi setinggi mungkin (4K bila ada) supaya tiap kotak tetap tajam.

**Pabrik plastik injeksi molding** sudah selesai (20 adegan, `docs/KAIWA-PLASTIK-PROMPT-GEMINI.md`). Kaigo, Pabrik umum, dan Konstruksi sudah punya foto.

## Cara pakai

1. Salin satu blok prompt (`pre-grid1` dst.) ke Gemini → simpan hasil sebagai `<kode>-grid1.png` dan `<kode>-grid2.png` di satu folder (mis. `bc-grid1.png`, `bc-grid2.png`).
2. Potong jadi foto adegan:

```bash
python3 tools/kaiwa-ssw/split_grid.py <folder-grid>
```

3. Gabung ke data aplikasi (adegan tanpa foto otomatis dilewati):

```bash
python3 -I tools/kaiwa-ssw/build.py
```

Urutan sel: kiri-atas → kanan-atas → kiri-bawah → kanan-bawah = id berurutan (grid1 = 01–04, grid2 = 05–08). Dialog + kosakata tiap adegan ada di `tools/kaiwa-ssw/src/<kode>.json`.

| Kode | SSW | Adegan | Berkas grid |
|---|---|---|---|
| `bc` | Kebersihan Gedung (ビルクリーニング) | bc01–bc08 | `bc-grid1`, `bc-grid2` |
| `fm` | Pabrik Makanan (飲食料品製造) | fm01–fm08 | `fm-grid1`, `fm-grid2` |
| `fs` | Restoran (外食) | fs01–fs08 | `fs-grid1`, `fs-grid2` |
| `ag` | Pertanian (農業) | ag01–ag08 | `ag-grid1`, `ag-grid2` |
| `ac` | Penginapan (宿泊) | ac01–ac08 | `ac-grid1`, `ac-grid2` |
| `lv` | Peternakan (畜産) | lv01–lv08 | `lv-grid1`, `lv-grid2` |
| `fi` | Perikanan (漁業) | fi01–fi08 | `fi-grid1`, `fi-grid2` |
| `au` | Otomotif / Perawatan Mobil (自動車整備) | au01–au08 | `au-grid1`, `au-grid2` |
| `el` | Perakitan Elektronik (電気電子機器組立て) | el01–el08 | `el-grid1`, `el-grid2` |
| `ms` | Perlakuan Permukaan Logam (金属表面処理) | ms01–ms08 | `ms-grid1`, `ms-grid2` |
| `mm` | Mesin & Logam (機械金属加工) | mm01–mm08 | `mm-grid1`, `mm-grid2` |
| `wd` | Industri Kayu (木材産業) | wd01–wd08 | `wd-grid1`, `wd-grid2` |
| `tr` | Truk & Bus (自動車運送業) | tr01–tr08 | `tr-grid1`, `tr-grid2` |
| `fo` | Kehutanan (林業) | fo01–fo08 | `fo-grid1`, `fo-grid2` |
| `ln` | Linen Supply (リネンサプライ) | ln01–ln08 | `ln-grid1`, `ln-grid2` |
| `rw` | Kereta Api (鉄道) | rw01–rw08 | `rw-grid1`, `rw-grid2` |
| `sb` | Galangan Kapal (造船) | sb01–sb08 | `sb-grid1`, `sb-grid2` |
| `lg` | Logistik / Gudang (物流倉庫) | lg01–lg08 | `lg-grid1`, `lg-grid2` |
| `rc` | Daur Ulang (資源循環) | rc01–rc08 | `rc-grid1`, `rc-grid2` |
| `av` | Penerbangan / Bandara (航空) | av01–av08 | `av-grid1`, `av-grid2` |

## bc — Kebersihan Gedung (ビルクリーニング)

### bc-grid1 — bc01, bc02, bc03, bc04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a large modern Japanese office building and lobby, cleaners in light-blue uniforms with caps and gloves.
top-left: cleaning staff gathering equipment from a storage room: mop, bucket, detergent bottles, cleaning cart, rubber gloves; supervisor giving instructions
top-right: cleaner pushing a cleaning cart across a bright building lobby while a team leader points at a floor plan on a clipboard
bottom-left: worker sweeping a corridor floor then mopping it, a yellow wet-floor caution sign standing beside
bottom-right: worker cleaning a public restroom: scrubbing toilet with brush, wiping mirror, refilling toilet paper
```

### bc-grid2 — bc05, bc06, bc07, bc08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a large modern Japanese office building and lobby, cleaners in light-blue uniforms with caps and gloves.
top-left: worker on a small step ladder cleaning a large window glass with a squeegee, wiping streak marks
top-right: worker operating a floor polishing machine in a lobby, traffic cones around the area, cable neatly laid
bottom-left: worker separating trash into burnable and non-burnable bins, chemical bottles with labels on a shelf, a hazard symbol
bottom-right: worker reporting to supervisor at the end of the day, handing over a found lost item (a small bag) and a checklist
```

## fm — Pabrik Makanan (飲食料品製造)

### fm-grid1 — fm01, fm02, fm03, fm04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a clean Japanese food factory (bakery and packaged food line) with stainless steel tables, workers in white uniforms, hairnets, masks.
top-left: workers in white uniforms, hairnets and masks passing through an air shower and rolling a lint roller on their clothes
top-right: worker washing hands carefully at a sink, removing a ring, then disinfecting with alcohol spray
bottom-left: worker weighing flour on a digital scale and following a recipe sheet on a wall
bottom-right: worker mixing dough in a large mixer, placing it into baking molds, an oven thermometer being checked
```

### fm-grid2 — fm05, fm06, fm07, fm08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a clean Japanese food factory (bakery and packaged food line) with stainless steel tables, workers in white uniforms, hairnets, masks.
top-left: worker inspecting food items on a conveyor belt, removing a foreign object, a metal detector at the end of the belt
top-right: worker packing sealed food products into cardboard boxes, a label with expiry date and lot number being stuck on
bottom-left: workers washing and sanitizing a machine with water and spray, water draining at the floor drain
bottom-right: worker writing production count on a checklist and handing it to the team leader
```

## fs — Restoran (外食)

### fs-grid1 — fs01, fs02, fs03, fs04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a bright Japanese casual restaurant with open kitchen, staff in aprons and caps.
top-left: staff opening the restaurant in the morning: wiping tables, placing menus, putting out a signboard outside
top-right: waiter greeting a group of three customers at the entrance, bowing and showing them to a non-smoking table
bottom-left: waiter taking an order at a table holding a handheld order device, customers pointing at a menu
bottom-right: waiter placing a hot lunch set on the table, another waiter clearing empty plates from a neighboring table
```

### fs-grid2 — fs05, fs06, fs07, fs08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a bright Japanese casual restaurant with open kitchen, staff in aprons and caps.
top-left: cashier at register handling payment, giving change and a receipt to a customer, bowing
top-right: cook in the kitchen washing vegetables and cutting them on a cutting board with a large knife
bottom-left: customer telling the waiter about an egg allergy, the waiter checking with the chef and using a separate cutting board
bottom-right: staff closing the restaurant: sweeping the floor, taking out trash, locking the door, saying goodbye
```

## ag — Pertanian (農業)

### ag-grid1 — ag01, ag02, ag03, ag04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese vegetable farm with fields, greenhouse and tractors, farm workers in straw hats, boots and work gloves.
top-left: farm workers at a barn putting on boots, work gloves and straw hats, sunscreen, tools like hoes lined on the wall
top-right: worker hoeing soil and making straight ridges in a field, fertilizer bags nearby
bottom-left: worker planting seedlings in rows with measured spacing and watering them from a hose
bottom-right: worker weeding by hand, a sprinkler system watering the field
```

### ag-grid2 — ag05, ag06, ag07, ag08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese vegetable farm with fields, greenhouse and tractors, farm workers in straw hats, boots and work gloves.
top-left: worker in a protective suit, mask and goggles spraying pesticide on crops, checking wind direction with a ribbon
top-right: worker harvesting ripe red tomatoes with scissors and placing them into a crate in a greenhouse
bottom-left: workers sorting harvested vegetables by size in a packing shed, boxing them in cardboard, a scale visible
bottom-right: worker resting in the shade drinking water on a hot day, a team leader checking on them
```

## ac — Penginapan (宿泊)

### ac-grid1 — ac01, ac02, ac03, ac04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a clean Japanese business hotel and ryokan-style lobby, staff in neat hotel uniforms.
top-left: receptionist greeting a foreign guest at the hotel front desk, guest handing over a passport
top-right: bellboy carrying luggage and guiding a guest to an elevator, holding a room key
bottom-left: housekeeper making a bed with fresh sheets, replacing towels and amenities in a guest room, vacuum cleaner nearby
bottom-right: staff serving breakfast buffet in a hotel dining room, refilling bread trays, guests choosing food
```

### ac-grid2 — ac05, ac06, ac07, ac08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a clean Japanese business hotel and ryokan-style lobby, staff in neat hotel uniforms.
top-left: front desk staff showing a tourist a map and recommending a local castle
top-right: front desk staff bowing and apologizing to a guest about a broken air conditioner, calling maintenance
bottom-left: guest checking out at the front desk paying with a credit card, receptionist handing a receipt
bottom-right: staff guiding guests calmly down a staircase during an earthquake evacuation, emergency exit sign in the hall
```

## lv — Peternakan (畜産)

### lv-grid1 — lv01, lv02, lv03, lv04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese dairy farm and poultry farm, workers in coveralls and rubber boots.
top-left: worker disinfecting rubber boots in a foot bath at a cow barn entrance, dairy cows in the background
top-right: worker feeding hay and feed to cows and refilling water troughs
bottom-left: worker attaching a milking machine to a cow, a milk tank with a temperature gauge nearby
bottom-right: worker cleaning the barn floor with a pitchfork and wheelbarrow, spreading fresh straw
```

### lv-grid2 — lv05, lv06, lv07, lv08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese dairy farm and poultry farm, workers in coveralls and rubber boots.
top-left: worker taking a cow temperature with a thermometer, a sick cow separated, a veterinarian arriving
top-right: worker collecting eggs in a poultry house, placing them into trays, a cracked egg in a separate box
bottom-left: workers dipping boots in a disinfectant tank and washing hands at the farm entrance, a sign saying visitors not allowed
bottom-right: worker writing milk volume on a clipboard, a newborn calf nearby, reporting to the farm owner
```

## fi — Perikanan (漁業)

### fi-grid1 — fi01, fi02, fi03, fi04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese fishing port and fishing boats at sea, fishermen in orange waterproof gear and life jackets.
top-left: fishermen preparing a fishing boat at dawn, checking nets, putting on life jackets, boat engine inspection
top-right: fishermen throwing and hauling a fishing net on a boat deck using a winch, rope handling
bottom-left: fishermen sorting fish by size on the boat deck into ice-filled cooler boxes
bottom-right: fisherman on a wet slippery deck holding a rail, life jacket and life ring on the wall, another fisherman pointing at water
```

### fi-grid2 — fi05, fi06, fi07, fi08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese fishing port and fishing boats at sea, fishermen in orange waterproof gear and life jackets.
top-left: worker feeding fish at a sea cage fish farm from a floating platform, checking water temperature
top-right: unloading fish at a harbor, fish boxes carried to a fish market, an auction scene with a scale and slips
bottom-left: fishermen washing the boat deck with water and deck brush, rinsing nets after returning to port
bottom-right: captain and crewman checking a weather forecast on the radio as dark clouds and strong wind approach; boat turning back
```

## au — Otomotif / Perawatan Mobil (自動車整備)

### au-grid1 — au01, au02, au03, au04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a clean Japanese car repair garage with vehicle lifts, mechanics in navy coveralls and caps.
top-left: service staff greeting a customer next to a car, writing down the complaint on a form, hood open
top-right: mechanic positioning a car on a vehicle lift, wheel chocks placed, checking surroundings before lifting
bottom-left: mechanic draining engine oil from under a car into an oil pan, new oil filter in hand
bottom-right: mechanic removing a wheel nut with an impact wrench, checking tire tread depth, using a torque wrench on reinstall
```

### au-grid2 — au05, au06, au07, au08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a clean Japanese car repair garage with vehicle lifts, mechanics in navy coveralls and caps.
top-left: mechanic examining worn brake pads and brake disc, a brake fluid bottle on the bench
top-right: mechanic using a diagnostic scanner connected to a car, dashboard warning light on, battery voltage tester
bottom-left: mechanic wearing safety glasses and safety shoes, a fire extinguisher on the wall, wiping a spilled oil on floor
bottom-right: staff handing back keys to a customer and explaining a repair invoice, completed repair parts displayed
```

## el — Perakitan Elektronik (電気電子機器組立て)

### el-grid1 — el01, el02, el03, el04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a clean Japanese electronics assembly factory, workers in white anti-static smocks, caps, wrist straps.
top-left: worker putting on an anti-static wrist strap at a workbench, electronic circuit boards on the desk, clean room entrance
top-right: worker checking electronic components (resistors, capacitors) against a drawing
bottom-left: worker soldering components on a circuit board with a soldering iron, small fume extractor, a sponge for cleaning the tip
bottom-right: worker assembling a circuit board into a plastic case with a screwdriver, plugging in a connector wire
```

### el-grid2 — el05, el06, el07, el08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a clean Japanese electronics assembly factory, workers in white anti-static smocks, caps, wrist straps.
top-left: worker measuring voltage with a digital multimeter on a circuit board
top-right: worker doing a visual inspection of electronic products under a magnifying lamp, sorting defective into a red tray
bottom-left: worker switching off power before servicing, safety glasses on, a soldering fume extractor running, a warning sign for electric shock
bottom-right: worker reporting to a team leader about defective products, pointing at an inspection sheet
```

## ms — Perlakuan Permukaan Logam (金属表面処理)

### ms-grid1 — ms01, ms02, ms03, ms04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese metal plating and painting factory, workers in protective aprons, goggles, rubber gloves and boots.
top-left: worker putting on goggles, rubber gloves, apron and rubber boots near plating tanks
top-right: worker hanging metal parts on a rack and lowering them into a degreasing tank, timer on the wall
bottom-left: worker at an electroplating tank checking an ammeter display while metal parts are submerged
bottom-right: worker spray painting metal parts in a ventilated booth with a spray gun, parts moving into a drying oven
```

### ms-grid2 — ms05, ms06, ms07, ms08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese metal plating and painting factory, workers in protective aprons, goggles, rubber gloves and boots.
top-left: worker measuring plating thickness with a handheld thickness gauge and inspecting the surface for flaws
top-right: chemical spill on the floor, worker using an emergency eye-wash station, safety data sheet on the wall
bottom-left: worker pouring waste liquid into a labelled tank, a pH meter in hand, drum containers with labels
bottom-right: worker recording lot results in a daily report, separating failed parts, inspector approving
```

## mm — Mesin & Logam (機械金属加工)

### mm-grid1 — mm01, mm02, mm03, mm04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese machining factory with lathes, milling machines and welding stations, workers in blue work uniforms and safety glasses.
top-left: worker reading a blueprint with dimension and tolerance notes at a desk, steel bars stacked beside
top-right: worker operating a lathe: clamping a steel bar in the chuck, cutting oil flowing, safety glasses on
bottom-left: worker operating a milling machine with an end mill, brushing metal chips
bottom-right: worker measuring a machined part with a vernier caliper and a micrometer, a gauge on the table
```

### mm-grid2 — mm05, mm06, mm07, mm08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese machining factory with lathes, milling machines and welding stations, workers in blue work uniforms and safety glasses.
top-left: worker welding two steel plates wearing a welding mask, leather gloves and apron, sparks flying
top-right: worker drilling a hole in a metal part, safety glasses, no gloves, grinder with sparks nearby
bottom-left: worker doing a pre-work check of a machine, oiling it, pointing at an emergency stop button
bottom-right: worker showing a defective part to a team leader, a broken cutting tool on the table
```

## wd — Industri Kayu (木材産業)

### wd-grid1 — wd01, wd02, wd03, wd04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese sawmill and wood furniture workshop, workers in work clothes, dust masks and ear protection.
top-left: worker inspecting stacked logs at a sawmill, measuring moisture with a meter, noting knots
top-right: worker cutting a board on a circular saw table, marking line with a pencil, safe distance of hands
bottom-left: worker sanding a wooden board with an electric sander, checking smoothness with a hand
bottom-right: worker assembling a wooden frame with clamps and glue, driving a nail with a hammer
```

### wd-grid2 — wd05, wd06, wd07, wd08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese sawmill and wood furniture workshop, workers in work clothes, dust masks and ear protection.
top-left: wood stacked with spacer sticks in a drying room, a thermometer and humidity gauge on the wall
top-right: worker wearing a dust mask and earplugs next to a dust collector pipe, sawdust in the air
bottom-left: worker inspecting finished wood products for cracks and rough spots, an inspection checklist
bottom-right: worker packing wood products onto a pallet with straps while a forklift approaches
```

## tr — Truk & Bus (自動車運送業)

### tr-grid1 — tr01, tr02, tr03, tr04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: Japanese truck depot and roads, drivers in company uniforms and caps, large box trucks.
top-left: driver inspecting a truck before departure: checking tires, lights, and writing on a daily driving report
top-right: driver taking an alcohol breath test at a depot desk while a transport manager checks his license
bottom-left: driver loading boxes onto a truck bed, heavy boxes at the bottom, tying them with ropes
bottom-right: truck driving safely on a highway keeping distance from the vehicle ahead, driver focused
```

### tr-grid2 — tr05, tr06, tr07, tr08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: Japanese truck depot and roads, drivers in company uniforms and caps, large box trucks.
top-left: driver delivering boxes to a customer at a doorstep, customer signing a delivery slip
top-right: driver resting at a highway rest area, drinking coffee and napping in the cab with the seat reclined
bottom-left: driver standing by a truck after a minor accident, calling police on a phone, a hazard triangle placed on the road
bottom-right: driver returning to the garage, fueling the truck and handing the daily report to the manager
```

## fo — Kehutanan (林業)

### fo-grid1 — fo01, fo02, fo03, fo04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese cedar forest on a mountain slope, forestry workers in helmets with face shields, chainsaw chaps, orange vests.
top-left: forestry workers gathering at a mountain trail wearing helmets, protective trousers and safety shoes, a first-aid kit
top-right: worker checking a chainsaw blade and fuel, another worker explaining kickback danger
bottom-left: worker making a cutting notch in a cedar tree with a chainsaw while the team stands at a safe distance
bottom-right: worker trimming branches from a felled log with a chainsaw, other workers marking length
```

### fo-grid2 — fo05, fo06, fo07, fo08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese cedar forest on a mountain slope, forestry workers in helmets with face shields, chainsaw chaps, orange vests.
top-left: workers planting young tree seedlings in a mountain field, measuring spacing with a stick
top-right: worker clearing underbrush with a brush cutter in summer, thinning trees nearby
bottom-left: workers watching a bear on a distant slope, ringing a bear bell, dark clouds and lightning in the distance, a radio
bottom-right: worker handing a report sheet to the foreman at the end of the day, a stack of cut logs behind
```

## ln — Linen Supply (リネンサプライ)

### ln-grid1 — ln01, ln02, ln03, ln04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a large industrial laundry plant, workers in light uniforms, caps and masks, big washers and ironing machines.
top-left: worker sorting dirty hotel linen into baskets, separating sheets and towels, heavy-soiled in a separate cart
top-right: worker loading linen into a large industrial washing machine, detergent dispensers on the wall, temperature display
bottom-left: worker moving washed linen from the washer to a large dryer, wheeling a cart
bottom-right: worker feeding a clean sheet into a large roller ironing machine, keeping hands away from the rollers
```

### ln-grid2 — ln05, ln06, ln07, ln08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a large industrial laundry plant, workers in light uniforms, caps and masks, big washers and ironing machines.
top-left: worker inspecting towels for stains and rips, putting rejected items in a separate bin
top-right: worker folding towels in stacks of ten, putting them in plastic bags and sticking delivery labels
bottom-left: delivery driver unloading linen carts at a hotel back entrance, the hotel staff stamping a receipt
bottom-right: worker washing hands at a sink after touching soiled linen, steam rising from a machine, drinking water on a break
```

## rw — Kereta Api (鉄道)

### rw-grid1 — rw01, rw02, rw03, rw04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: Japanese railway: tracks, depot and rolling stock factory, workers in high-visibility orange vests and helmets.
top-left: railway maintenance workers lined up for a morning briefing beside the tracks, pointing at a work plan board
top-right: worker inspecting rail bolts and sleepers along the track with a hammer and flashlight
bottom-left: workers repairing rails with tools and a machine tamping ballast, a worker counting tools on a tray
bottom-right: workers moving off the tracks to a safe place as a train approaches, a lookout holding a flag
```

### rw-grid2 — rw05, rw06, rw07, rw08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: Japanese railway: tracks, depot and rolling stock factory, workers in high-visibility orange vests and helmets.
top-left: worker working on overhead catenary wires from a maintenance vehicle platform wearing insulated gloves
top-right: workers welding a train car body in a factory, another reading a blueprint at a desk
bottom-left: workers inspecting wheels and brakes of a train in a depot, a door being tested
bottom-right: worker reporting a track problem by radio to the control center, a notebook in hand
```

## sb — Galangan Kapal (造船)

### sb-grid1 — sb01, sb02, sb03, sb04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese shipyard with a large ship hull under construction, workers in helmets, safety harnesses and work uniforms.
top-left: workers gathered for a morning meeting at a shipyard, a foreman pointing at a work board, helmets and safety harness
top-right: worker marking and cutting a large steel plate with a gas torch, fire-retardant sheet nearby
bottom-left: worker welding a ship hull block wearing a welding helmet and gloves, sparks flying
bottom-right: worker blasting rust from a hull then painting it with a roller, wet-paint sign
```

### sb-grid2 — sb05, sb06, sb07, sb08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese shipyard with a large ship hull under construction, workers in helmets, safety harnesses and work uniforms.
top-left: worker installing pipes in a ship engine room, bolting a flange, reading a drawing
top-right: worker entering a narrow tank with a harness and a supervisor outside, gas detector and ventilation hose
bottom-left: inspector testing a weld with a water pressure test, a check mark on a clipboard
bottom-right: worker reporting to a foreman about delayed materials, a progress chart on the board
```

## lg — Logistik / Gudang (物流倉庫)

### lg-grid1 — lg01, lg02, lg03, lg04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a large Japanese distribution warehouse with tall racks, workers in safety shoes, vests and caps.
top-left: warehouse workers gathered for a morning meeting near a warehouse door, a manager assigning tasks on a whiteboard
top-right: worker scanning barcodes on boxes unloaded from a truck, a delivery slip being checked
bottom-left: worker moving a pallet with a hand pallet jack to a rack location B-03, rack number labels visible
bottom-right: worker driving a forklift with a pallet, another worker waiting at a safe distance, alarm light on
```

### lg-grid2 — lg05, lg06, lg07, lg08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a large Japanese distribution warehouse with tall racks, workers in safety shoes, vests and caps.
top-left: worker picking items from shelves according to a handheld list, putting them in a basket
top-right: worker wrapping a fragile item with bubble wrap and taping a box, attaching a shipping label
bottom-left: worker lifting a box correctly bending his knees, a clear aisle, a safety poster on the wall
bottom-right: workers counting stock in a warehouse during inventory with a tablet, writing a discrepancy
```

## rc — Daur Ulang (資源循環)

### rc-grid1 — rc01, rc02, rc03, rc04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese recycling plant with sorting conveyor lines, workers in helmets, dust masks, gloves and coveralls.
top-left: workers putting on helmets, dust masks, gloves and safety shoes at a recycling plant entrance
top-right: garbage truck weighed on a truck scale, worker writing on a slip
bottom-left: workers manually sorting PET bottles, cans and bottles at a sorting conveyor belt
bottom-right: worker feeding waste into a shredder, another pressing an emergency stop button, warning sign
```

### rc-grid2 — rc05, rc06, rc07, rc08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese recycling plant with sorting conveyor lines, workers in helmets, dust masks, gloves and coveralls.
top-left: worker dismantling old home appliances with a screwdriver, sorting circuit boards and copper wires into boxes
top-right: worker taking a sample of recycled plastic pellets for a quality check, a scale and tray nearby
bottom-left: worker pulling out a lithium battery from the waste stream, a fire extinguisher on the wall, a small spark warning
bottom-right: worker reporting daily processing weight on a daily report to the supervisor, pointing at a noisy machine
```

## av — Penerbangan / Bandara (航空)

### av-grid1 — av01, av02, av03, av04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese airport apron with passenger planes, ground crew in reflective vests, helmets and ear defenders.
top-left: ground crew gathering for a briefing at an airport apron, a supervisor pointing at a flight schedule board, radios in hand
top-right: ground marshal guiding a passenger plane into a parking spot with wands, cones placed, a worker with wheel chocks
bottom-left: workers unloading baggage from a plane cargo hold onto a belt loader, bag tags checked
bottom-right: ground worker driving a towing tractor with a tow bar next to a plane, a stair car approaching a passenger door
```

### av-grid2 — av05, av06, av07, av08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark. Setting: a Japanese airport apron with passenger planes, ground crew in reflective vests, helmets and ear defenders.
top-left: worker doing a walk-around inspection of a plane, looking at the tires and wings, a mechanic nearby
top-right: aircraft mechanic replacing a part inside an open engine cowling, using a torque wrench, manual on a stand
bottom-left: ground crew with earmuffs staying clear of an operating jet engine, a worker picking up a foreign object on the apron
bottom-right: ground supervisor reporting to the pilot at the aircraft door, a delayed baggage cart, a written report
```
