# Foto tempat wisata (opsional) — render di Gemini

Peta Jepang memakai data peta nyata, jadi Gemini hanya dipakai untuk **foto tiap tempat** yang tampil di kartu info.

Cara pakai: tempel prompt per tempat ke Gemini (rasio **3:2**), simpan hasilnya sebagai `assets/wisata/<id>.webp` (lebar 1200 px cukup), lalu push atau kirim ke saya. Kalau file belum ada, kartu tetap jalan tanpa foto.

Catatan: Gemini bisa salah detail bentuk tempat nyata (jumlah gerbang, bentuk atap). Cek hasilnya; untuk akurasi terbaik pakai foto sendiri atau foto berlisensi bebas. Render 3–4 varian dan pilih yang paling mirip aslinya.

## Templat umum

```
Photorealistic travel photograph of {en}, Japan ({jp}). {cue} Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

## Petunjuk per kategori (`{cue}`)

- **kuil**: Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky.
- **alam**: Show the natural landscape as the main subject, wide scenic view, rich natural colors.
- **kota**: Show the streets and buildings of the area, lively but not crowded, clear sense of place.
- **kastel**: Show the whole castle, its stone walls and tiered roofs, framed by trees or moat, clear sky.
- **onsen**: Show the hot-spring town or bath area, soft rising steam, warm lantern light, traditional wooden buildings.
- **kuliner**: Show the signature local food or the food street, appetizing close-medium shot, warm light, steam.
- **festival**: Show the festival atmosphere: lanterns, floats or dancers, evening glow, joyful mood.
- **budaya**: Show the cultural or historic site, respectful composition, soft natural light.
- **hiburan**: Show the attraction's recognizable main feature, bright cheerful daylight.

## Prompt siap tempel (62 tempat)

### Hokkaido (北海道)

**`sapporo-odori.webp`** — Taman Odori, Sapporo
```
Photorealistic travel photograph of Odori Park Sapporo, Japan (大通公園). Show the streets and buildings of the area, lively but not crowded, clear sense of place. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`otaru.webp`** — Kanal Otaru
```
Photorealistic travel photograph of Otaru Canal, Japan (小樽運河). Show the streets and buildings of the area, lively but not crowded, clear sense of place. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`hakodate.webp`** — Pemandangan malam Gunung Hakodate
```
Photorealistic travel photograph of Mount Hakodate Observation Deck, Japan (函館山夜景). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`furano.webp`** — Ladang lavender Furano/Biei
```
Photorealistic travel photograph of Farm Tomita Furano, Japan (富良野・美瑛). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`noboribetsu.webp`** — Onsen Noboribetsu
```
Photorealistic travel photograph of Noboribetsu Jigokudani, Japan (登別温泉). Show the hot-spring town or bath area, soft rising steam, warm lantern light, traditional wooden buildings. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`shiretoko.webp`** — Taman Nasional Shiretoko
```
Photorealistic travel photograph of Shiretoko National Park, Japan (知床). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

### Tohoku (東北)

**`matsushima.webp`** — Teluk Matsushima
```
Photorealistic travel photograph of Matsushima Bay, Japan (松島). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`chusonji.webp`** — Kuil Chusonji, Hiraizumi
```
Photorealistic travel photograph of Chusonji Hiraizumi, Japan (中尊寺). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`hirosaki.webp`** — Kastel Hirosaki
```
Photorealistic travel photograph of Hirosaki Castle, Japan (弘前城). Show the whole castle, its stone walls and tiered roofs, framed by trees or moat, clear sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`nebuta.webp`** — Festival Nebuta, Aomori
```
Photorealistic travel photograph of Aomori Nebuta Museum Warasse, Japan (ねぶた祭). Show the festival atmosphere: lanterns, floats or dancers, evening glow, joyful mood. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`ginzan.webp`** — Ginzan Onsen
```
Photorealistic travel photograph of Ginzan Onsen, Japan (銀山温泉). Show the hot-spring town or bath area, soft rising steam, warm lantern light, traditional wooden buildings. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`kakunodate.webp`** — Distrik samurai Kakunodate
```
Photorealistic travel photograph of Kakunodate Samurai District, Japan (角館). Show the streets and buildings of the area, lively but not crowded, clear sense of place. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

### Kanto (関東)

**`sensoji.webp`** — Kuil Sensoji, Asakusa
```
Photorealistic travel photograph of Senso-ji Temple Asakusa, Japan (浅草寺). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`shibuya.webp`** — Perempatan Shibuya
```
Photorealistic travel photograph of Shibuya Crossing, Japan (渋谷スクランブル交差点). Show the streets and buildings of the area, lively but not crowded, clear sense of place. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`meiji.webp`** — Kuil Meiji Jingu
```
Photorealistic travel photograph of Meiji Jingu, Japan (明治神宮). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`skytree.webp`** — Tokyo Skytree
```
Photorealistic travel photograph of Tokyo Skytree, Japan (東京スカイツリー). Show the streets and buildings of the area, lively but not crowded, clear sense of place. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`disney.webp`** — Tokyo Disney Resort
```
Photorealistic travel photograph of Tokyo Disney Resort, Japan (東京ディズニーリゾート). Show the attraction's recognizable main feature, bright cheerful daylight. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`kamakura-daibutsu.webp`** — Patung Buddha Besar, Kamakura
```
Photorealistic travel photograph of Kotoku-in Great Buddha Kamakura, Japan (鎌倉大仏(高徳院)). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`tsurugaoka.webp`** — Tsurugaoka Hachimangu
```
Photorealistic travel photograph of Tsurugaoka Hachimangu, Japan (鶴岡八幡宮). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`enoshima.webp`** — Pulau Enoshima
```
Photorealistic travel photograph of Enoshima Island, Japan (江の島). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`yokohama.webp`** — Minato Mirai & Chinatown Yokohama
```
Photorealistic travel photograph of Yokohama Chinatown, Japan (横浜みなとみらい・中華街). Show the streets and buildings of the area, lively but not crowded, clear sense of place. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`hakone.webp`** — Hakone
```
Photorealistic travel photograph of Hakone Owakudani, Japan (箱根). Show the hot-spring town or bath area, soft rising steam, warm lantern light, traditional wooden buildings. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`nikko.webp`** — Nikko Toshogu
```
Photorealistic travel photograph of Nikko Toshogu, Japan (日光東照宮). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

### Chubu (中部)

**`fuji.webp`** — Gunung Fuji & Danau Kawaguchiko
```
Photorealistic travel photograph of Lake Kawaguchiko, Japan (富士山・河口湖). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`takayama.webp`** — Kota tua Takayama
```
Photorealistic travel photograph of Takayama Old Town Sanmachi Suji, Japan (高山). Show the streets and buildings of the area, lively but not crowded, clear sense of place. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`shirakawago.webp`** — Shirakawa-go
```
Photorealistic travel photograph of Shirakawa-go, Japan (白川郷). Show the cultural or historic site, respectful composition, soft natural light. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`kenrokuen.webp`** — Taman Kenrokuen, Kanazawa
```
Photorealistic travel photograph of Kenrokuen Garden, Japan (兼六園). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`matsumoto.webp`** — Kastel Matsumoto
```
Photorealistic travel photograph of Matsumoto Castle, Japan (松本城). Show the whole castle, its stone walls and tiered roofs, framed by trees or moat, clear sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`nagoya-castle.webp`** — Kastel Nagoya
```
Photorealistic travel photograph of Nagoya Castle, Japan (名古屋城). Show the whole castle, its stone walls and tiered roofs, framed by trees or moat, clear sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`kamikochi.webp`** — Kamikochi
```
Photorealistic travel photograph of Kamikochi, Japan (上高地). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

### Kansai (関西)

**`fushimi.webp`** — Fushimi Inari Taisha
```
Photorealistic travel photograph of Fushimi Inari Taisha, Japan (伏見稲荷大社). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`kinkakuji.webp`** — Kinkakuji (Paviliun Emas)
```
Photorealistic travel photograph of Kinkaku-ji, Japan (金閣寺). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`kiyomizu.webp`** — Kiyomizudera
```
Photorealistic travel photograph of Kiyomizu-dera, Japan (清水寺). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`arashiyama.webp`** — Hutan bambu Arashiyama
```
Photorealistic travel photograph of Arashiyama Bamboo Grove, Japan (嵐山竹林). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`osaka-castle.webp`** — Kastel Osaka
```
Photorealistic travel photograph of Osaka Castle, Japan (大阪城). Show the whole castle, its stone walls and tiered roofs, framed by trees or moat, clear sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`dotonbori.webp`** — Dotonbori
```
Photorealistic travel photograph of Dotonbori, Japan (道頓堀). Show the signature local food or the food street, appetizing close-medium shot, warm light, steam. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`usj.webp`** — Universal Studios Japan
```
Photorealistic travel photograph of Universal Studios Japan, Japan (ユニバーサル・スタジオ・ジャパン). Show the attraction's recognizable main feature, bright cheerful daylight. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`nara.webp`** — Todaiji & rusa Nara
```
Photorealistic travel photograph of Todai-ji Nara, Japan (東大寺・奈良公園). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`himeji.webp`** — Kastel Himeji
```
Photorealistic travel photograph of Himeji Castle, Japan (姫路城). Show the whole castle, its stone walls and tiered roofs, framed by trees or moat, clear sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`koyasan.webp`** — Koyasan
```
Photorealistic travel photograph of Koyasan Okunoin, Japan (高野山). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

### Chugoku & Shikoku (中国・四国)

**`hiroshima-peace.webp`** — Taman Peringatan Perdamaian, Hiroshima
```
Photorealistic travel photograph of Hiroshima Peace Memorial Park, Japan (平和記念公園). Show the cultural or historic site, respectful composition, soft natural light. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`miyajima.webp`** — Itsukushima & torii terapung, Miyajima
```
Photorealistic travel photograph of Itsukushima Shrine, Japan (厳島神社). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`izumo.webp`** — Izumo Taisha
```
Photorealistic travel photograph of Izumo Taisha, Japan (出雲大社). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`tottori.webp`** — Bukit pasir Tottori
```
Photorealistic travel photograph of Tottori Sand Dunes, Japan (鳥取砂丘). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`kurashiki.webp`** — Kurashiki Bikan
```
Photorealistic travel photograph of Kurashiki Bikan Historical Quarter, Japan (倉敷美観地区). Show the streets and buildings of the area, lively but not crowded, clear sense of place. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`dogo.webp`** — Dogo Onsen, Matsuyama
```
Photorealistic travel photograph of Dogo Onsen Honkan, Japan (道後温泉). Show the hot-spring town or bath area, soft rising steam, warm lantern light, traditional wooden buildings. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`naoshima.webp`** — Pulau seni Naoshima
```
Photorealistic travel photograph of Naoshima Benesse House, Japan (直島). Show the cultural or historic site, respectful composition, soft natural light. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`awaodori.webp`** — Awa Odori, Tokushima
```
Photorealistic travel photograph of Awa Odori Kaikan Tokushima, Japan (阿波おどり). Show the festival atmosphere: lanterns, floats or dancers, evening glow, joyful mood. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

### Kyushu (九州)

**`hakata.webp`** — Ramen Hakata & Yatai Fukuoka
```
Photorealistic travel photograph of Nakasu Yatai Fukuoka, Japan (博多ラーメン・屋台). Show the signature local food or the food street, appetizing close-medium shot, warm light, steam. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`dazaifu.webp`** — Dazaifu Tenmangu
```
Photorealistic travel photograph of Dazaifu Tenmangu, Japan (太宰府天満宮). Show the temple or shrine architecture clearly (roofs, gates, lanterns), serene atmosphere, clean sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`nagasaki.webp`** — Nagasaki Peace Park & Glover Garden
```
Photorealistic travel photograph of Nagasaki Peace Park, Japan (長崎平和公園). Show the cultural or historic site, respectful composition, soft natural light. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`kumamoto.webp`** — Kastel Kumamoto
```
Photorealistic travel photograph of Kumamoto Castle, Japan (熊本城). Show the whole castle, its stone walls and tiered roofs, framed by trees or moat, clear sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`aso.webp`** — Gunung Aso
```
Photorealistic travel photograph of Mount Aso, Japan (阿蘇山). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`beppu.webp`** — Beppu & Yufuin
```
Photorealistic travel photograph of Beppu Jigoku Meguri, Japan (別府・湯布院). Show the hot-spring town or bath area, soft rising steam, warm lantern light, traditional wooden buildings. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`sakurajima.webp`** — Sakurajima, Kagoshima
```
Photorealistic travel photograph of Sakurajima, Japan (桜島). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`yakushima.webp`** — Yakushima
```
Photorealistic travel photograph of Yakushima Jomon Sugi, Japan (屋久島). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

### Okinawa (沖縄)

**`churaumi.webp`** — Akuarium Churaumi
```
Photorealistic travel photograph of Okinawa Churaumi Aquarium, Japan (美ら海水族館). Show the attraction's recognizable main feature, bright cheerful daylight. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`shuri.webp`** — Kastel Shuri
```
Photorealistic travel photograph of Shuri Castle, Japan (首里城). Show the whole castle, its stone walls and tiered roofs, framed by trees or moat, clear sky. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`kokusai.webp`** — Jalan Kokusai-dori, Naha
```
Photorealistic travel photograph of Kokusai Street Naha, Japan (国際通り). Show the signature local food or the food street, appetizing close-medium shot, warm light, steam. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`kerama.webp`** — Kepulauan Kerama
```
Photorealistic travel photograph of Kerama Islands, Japan (慶良間諸島). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`taketomi.webp`** — Pulau Taketomi
```
Photorealistic travel photograph of Taketomi Island, Japan (竹富島). Show the cultural or historic site, respectful composition, soft natural light. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

**`manza.webp`** — Tanjung Manzamo
```
Photorealistic travel photograph of Cape Manzamo, Japan (万座毛). Show the natural landscape as the main subject, wide scenic view, rich natural colors. Natural daylight, wide 3:2 landscape composition, vivid but realistic colors, sharp detail, shot like a professional travel magazine photo. No text, no watermark, no logos, no signboards with readable writing, no close-ups of people.
```

