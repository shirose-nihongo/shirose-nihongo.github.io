# Aset Gemini untuk Peta Wisata Jepang

Peta interaktif di web memakai **data peta nyata** (bentuk akurat), jadi gambar Gemini dipakai sebagai **ilustrasi tambahan** yang muncul saat daerah/tempat diketuk — bukan sebagai peta yang bisa diketuk (Gemini sering menggeser garis pantai, sehingga pin jadi meleset).

File tampil otomatis kalau ada, dan disembunyikan kalau belum ada. Simpan di:
- `assets/peta/jepang.webp` dan `assets/peta/<daerah>.webp` (ilustrasi peta, bagian A)
- `assets/wisata/<id>.webp` (foto tempat, bagian B)

---

# A. Ilustrasi peta (mulai dari sini) — 9 gambar

Untuk tiap gambar: **unggah file referensinya ke Gemini** (ada di folder `tools/dunia-aset/ref/`), lalu tempel prompt. Referensi ini membuat bentuk pulau, pantai, dan batas prefektur ikut persis.

## A1. Seluruh Jepang — referensi `ref-jepang.png`, rasio 9:10 (portrait)

```
Redraw the uploaded map as a beautiful, highly detailed realistic cartographic map in the style of a modern online map (Google Maps terrain look). KEEP the exact coastline, island shapes, positions and prefecture borders from the uploaded image; do not move, rotate, crop or redraw the geography. Land: natural greens with subtle terrain shading showing mountain ranges (Japanese Alps, Hokkaido highlands), rivers and lakes (Lake Biwa) in blue, thin roads and railway lines between major cities, sea with soft depth shading and fine wave texture. Add small, tasteful illustrated landmark icons at their real locations: Sapporo TV tower, lavender field in Hokkaido, Matsushima islands, Tokyo Skytree, Kamakura Great Buddha, Mount Fuji, Shirakawa-go farmhouse, Fushimi Inari torii, Osaka Castle, Itsukushima floating torii, Sakurajima volcano, Okinawa shisa lion. Keep icons small so the map stays the hero. No text, no letters, no numbers, no watermark.
```

## A2–A9. Peta per daerah — referensi `ref-<daerah>.png`, rasio 9:10

Templat (ganti `[DAERAH]` dan `[IKON]`; unggah `ref-<daerah>.png`):

```
Redraw the uploaded map of the [DAERAH] region of Japan as a highly detailed realistic cartographic map in the style of a modern online terrain map. KEEP the exact coastline, island shapes and prefecture borders of the uploaded image; do not move, crop or redraw the geography. Land in natural greens with terrain shading (mountains, valleys, forests), rivers and lakes in blue, roads and railway lines connecting the main cities, sea with soft depth shading. Add small illustrated landmark icons at their real locations: [IKON]. No text, no letters, no numbers, no watermark.
```

| Referensi → simpan sebagai | `[DAERAH]` | `[IKON]` |
|---|---|---|
| `ref-hokkaido.png` → `hokkaido.webp` | Hokkaido | Odori Park Sapporo, Otaru Canal, Mount Hakodate Observation Deck, Farm Tomita Furano, Noboribetsu Jigokudani, Shiretoko National Park |
| `ref-tohoku.png` → `tohoku.webp` | Tohoku | Matsushima Bay, Chusonji Hiraizumi, Hirosaki Castle, Aomori Nebuta Museum Warasse, Ginzan Onsen, Kakunodate Samurai District |
| `ref-kanto.png` → `kanto.webp` | Kanto | Senso-ji Temple Asakusa, Shibuya Crossing, Meiji Jingu, Tokyo Skytree, Tokyo Disney Resort, Kotoku-in Great Buddha Kamakura, Tsurugaoka Hachimangu, Enoshima Island, Yokohama Chinatown, Hakone Owakudani, Nikko Toshogu |
| `ref-chubu.png` → `chubu.webp` | Chubu | Lake Kawaguchiko, Takayama Old Town Sanmachi Suji, Shirakawa-go, Kenrokuen Garden, Matsumoto Castle, Nagoya Castle, Kamikochi |
| `ref-kansai.png` → `kansai.webp` | Kansai | Fushimi Inari Taisha, Kinkaku-ji, Kiyomizu-dera, Arashiyama Bamboo Grove, Osaka Castle, Dotonbori, Universal Studios Japan, Todai-ji Nara, Himeji Castle, Koyasan Okunoin |
| `ref-chugoku-shikoku.png` → `chugoku-shikoku.webp` | Chugoku & Shikoku | Hiroshima Peace Memorial Park, Itsukushima Shrine, Izumo Taisha, Tottori Sand Dunes, Kurashiki Bikan Historical Quarter, Dogo Onsen Honkan, Naoshima Benesse House, Awa Odori Kaikan Tokushima |
| `ref-kyushu.png` → `kyushu.webp` | Kyushu | Nakasu Yatai Fukuoka, Dazaifu Tenmangu, Nagasaki Peace Park, Kumamoto Castle, Mount Aso, Beppu Jigoku Meguri, Sakurajima, Yakushima Jomon Sugi |
| `ref-okinawa.png` → `okinawa.webp` | Okinawa | Okinawa Churaumi Aquarium, Shuri Castle, Kokusai Street Naha, Kerama Islands, Taketomi Island, Cape Manzamo |

Cek hasil: bentuk pulau harus sama dengan referensi. Kalau Gemini mengubah bentuknya, ulangi dengan menambahkan `Match the uploaded image's geography exactly, like tracing paper.` di awal.

---

# B. Foto tempat — grid 2×2 (4 tempat per gambar)

Satu render menghasilkan 4 foto sekaligus. Setelah jadi, kirim gambarnya ke saya: saya potong jadi 4 file `assets/wisata/<id>.webp`. **Urutan kotak: kiri-atas, kanan-atas, kiri-bawah, kanan-bawah** sesuai daftar di tiap prompt.

Templat:

```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: [1]. Top-right: [2]. Bottom-left: [3]. Bottom-right: [4]. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

Prompt siap tempel:

### Hokkaido (北海道)

**Grid 1** — urutan: `sapporo-odori`, `otaru`, `hakodate`, `furano`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Odori Park Sapporo in Japan (大通公園), the streets and buildings of the area, lively but not crowded. Top-right: Otaru Canal in Japan (小樽運河), the streets and buildings of the area, lively but not crowded. Bottom-left: Mount Hakodate Observation Deck in Japan (函館山夜景), the natural landscape as the main subject, wide scenic view. Bottom-right: Farm Tomita Furano in Japan (富良野・美瑛), the natural landscape as the main subject, wide scenic view. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

**Grid 2** — urutan: `noboribetsu`, `shiretoko`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Noboribetsu Jigokudani in Japan (登別温泉), the hot-spring town or bath, soft rising steam, warm lantern light, traditional wooden buildings. Top-right: Shiretoko National Park in Japan (知床), the natural landscape as the main subject, wide scenic view. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

### Tohoku (東北)

**Grid 3** — urutan: `matsushima`, `chusonji`, `hirosaki`, `nebuta`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Matsushima Bay in Japan (松島), the natural landscape as the main subject, wide scenic view. Top-right: Chusonji Hiraizumi in Japan (中尊寺), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Bottom-left: Hirosaki Castle in Japan (弘前城), the whole castle with stone walls and tiered roofs, framed by trees or a moat. Bottom-right: Aomori Nebuta Museum Warasse in Japan (ねぶた祭), festival atmosphere with lanterns, floats or dancers, evening glow. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

**Grid 4** — urutan: `ginzan`, `kakunodate`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Ginzan Onsen in Japan (銀山温泉), the hot-spring town or bath, soft rising steam, warm lantern light, traditional wooden buildings. Top-right: Kakunodate Samurai District in Japan (角館), the streets and buildings of the area, lively but not crowded. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

### Kanto (関東)

**Grid 5** — urutan: `sensoji`, `shibuya`, `meiji`, `skytree`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Senso-ji Temple Asakusa in Japan (浅草寺), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Top-right: Shibuya Crossing in Japan (渋谷スクランブル交差点), the streets and buildings of the area, lively but not crowded. Bottom-left: Meiji Jingu in Japan (明治神宮), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Bottom-right: Tokyo Skytree in Japan (東京スカイツリー), the streets and buildings of the area, lively but not crowded. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

**Grid 6** — urutan: `disney`, `kamakura-daibutsu`, `tsurugaoka`, `enoshima`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Tokyo Disney Resort in Japan (東京ディズニーリゾート), the attraction's recognizable main feature, bright cheerful daylight. Top-right: Kotoku-in Great Buddha Kamakura in Japan (鎌倉大仏(高徳院)), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Bottom-left: Tsurugaoka Hachimangu in Japan (鶴岡八幡宮), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Bottom-right: Enoshima Island in Japan (江の島), the natural landscape as the main subject, wide scenic view. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

**Grid 7** — urutan: `yokohama`, `hakone`, `nikko`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Yokohama Chinatown in Japan (横浜みなとみらい・中華街), the streets and buildings of the area, lively but not crowded. Top-right: Hakone Owakudani in Japan (箱根), the hot-spring town or bath, soft rising steam, warm lantern light, traditional wooden buildings. Bottom-left: Nikko Toshogu in Japan (日光東照宮), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

### Chubu (中部)

**Grid 8** — urutan: `fuji`, `takayama`, `shirakawago`, `kenrokuen`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Lake Kawaguchiko in Japan (富士山・河口湖), the natural landscape as the main subject, wide scenic view. Top-right: Takayama Old Town Sanmachi Suji in Japan (高山), the streets and buildings of the area, lively but not crowded. Bottom-left: Shirakawa-go in Japan (白川郷), the cultural or historic site, respectful composition. Bottom-right: Kenrokuen Garden in Japan (兼六園), the natural landscape as the main subject, wide scenic view. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

**Grid 9** — urutan: `matsumoto`, `nagoya-castle`, `kamikochi`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Matsumoto Castle in Japan (松本城), the whole castle with stone walls and tiered roofs, framed by trees or a moat. Top-right: Nagoya Castle in Japan (名古屋城), the whole castle with stone walls and tiered roofs, framed by trees or a moat. Bottom-left: Kamikochi in Japan (上高地), the natural landscape as the main subject, wide scenic view. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

### Kansai (関西)

**Grid 10** — urutan: `fushimi`, `kinkakuji`, `kiyomizu`, `arashiyama`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Fushimi Inari Taisha in Japan (伏見稲荷大社), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Top-right: Kinkaku-ji in Japan (金閣寺), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Bottom-left: Kiyomizu-dera in Japan (清水寺), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Bottom-right: Arashiyama Bamboo Grove in Japan (嵐山竹林), the natural landscape as the main subject, wide scenic view. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

**Grid 11** — urutan: `osaka-castle`, `dotonbori`, `usj`, `nara`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Osaka Castle in Japan (大阪城), the whole castle with stone walls and tiered roofs, framed by trees or a moat. Top-right: Dotonbori in Japan (道頓堀), the signature local food or food street, appetizing, warm light. Bottom-left: Universal Studios Japan in Japan (ユニバーサル・スタジオ・ジャパン), the attraction's recognizable main feature, bright cheerful daylight. Bottom-right: Todai-ji Nara in Japan (東大寺・奈良公園), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

**Grid 12** — urutan: `himeji`, `koyasan`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Himeji Castle in Japan (姫路城), the whole castle with stone walls and tiered roofs, framed by trees or a moat. Top-right: Koyasan Okunoin in Japan (高野山), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

### Chugoku & Shikoku (中国・四国)

**Grid 13** — urutan: `hiroshima-peace`, `miyajima`, `izumo`, `tottori`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Hiroshima Peace Memorial Park in Japan (平和記念公園), the cultural or historic site, respectful composition. Top-right: Itsukushima Shrine in Japan (厳島神社), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Bottom-left: Izumo Taisha in Japan (出雲大社), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Bottom-right: Tottori Sand Dunes in Japan (鳥取砂丘), the natural landscape as the main subject, wide scenic view. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

**Grid 14** — urutan: `kurashiki`, `dogo`, `naoshima`, `awaodori`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Kurashiki Bikan Historical Quarter in Japan (倉敷美観地区), the streets and buildings of the area, lively but not crowded. Top-right: Dogo Onsen Honkan in Japan (道後温泉), the hot-spring town or bath, soft rising steam, warm lantern light, traditional wooden buildings. Bottom-left: Naoshima Benesse House in Japan (直島), the cultural or historic site, respectful composition. Bottom-right: Awa Odori Kaikan Tokushima in Japan (阿波おどり), festival atmosphere with lanterns, floats or dancers, evening glow. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

### Kyushu (九州)

**Grid 15** — urutan: `hakata`, `dazaifu`, `nagasaki`, `kumamoto`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Nakasu Yatai Fukuoka in Japan (博多ラーメン・屋台), the signature local food or food street, appetizing, warm light. Top-right: Dazaifu Tenmangu in Japan (太宰府天満宮), temple/shrine architecture clearly visible (roofs, gates, lanterns), serene. Bottom-left: Nagasaki Peace Park in Japan (長崎平和公園), the cultural or historic site, respectful composition. Bottom-right: Kumamoto Castle in Japan (熊本城), the whole castle with stone walls and tiered roofs, framed by trees or a moat. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

**Grid 16** — urutan: `aso`, `beppu`, `sakurajima`, `yakushima`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Mount Aso in Japan (阿蘇山), the natural landscape as the main subject, wide scenic view. Top-right: Beppu Jigoku Meguri in Japan (別府・湯布院), the hot-spring town or bath, soft rising steam, warm lantern light, traditional wooden buildings. Bottom-left: Sakurajima in Japan (桜島), the natural landscape as the main subject, wide scenic view. Bottom-right: Yakushima Jomon Sugi in Japan (屋久島), the natural landscape as the main subject, wide scenic view. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

### Okinawa (沖縄)

**Grid 17** — urutan: `churaumi`, `shuri`, `kokusai`, `kerama`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Okinawa Churaumi Aquarium in Japan (美ら海水族館), the attraction's recognizable main feature, bright cheerful daylight. Top-right: Shuri Castle in Japan (首里城), the whole castle with stone walls and tiered roofs, framed by trees or a moat. Bottom-left: Kokusai Street Naha in Japan (国際通り), the signature local food or food street, appetizing, warm light. Bottom-right: Kerama Islands in Japan (慶良間諸島), the natural landscape as the main subject, wide scenic view. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

**Grid 18** — urutan: `taketomi`, `manza`
```
A 2x2 grid of four separate photorealistic travel photographs, separated by thin white borders, each cell exactly the same size (3:2 landscape), natural daylight, vivid but realistic colors, sharp detail, professional travel-magazine style. Top-left: Taketomi Island in Japan (竹富島), the cultural or historic site, respectful composition. Top-right: Cape Manzamo in Japan (万座毛), the natural landscape as the main subject, wide scenic view. No text, no watermark, no logos, no readable signboards, no close-ups of people.
```

