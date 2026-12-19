# Peta Jepang bergambar + ikon tempat terkenal (untuk dirender di Gemini)

Alurnya: peta Jepang utuh → ketuk daerah → peta daerah (zoom) dengan ikon tempat wisata → ketuk ikon → penjelasan + tombol "Buka di Google Maps".
Data tempat (62 spot, 8 daerah) sudah ada di `data/wisata.json`. Titik ketuk (x,y) saya isi setelah melihat gambar hasil render.

Soal "seperti Google Maps": ulasan Google tidak bisa dimuat langsung (butuh API berbayar dan ada aturan penggunaannya). Jadi tiap tempat punya penjelasan singkat dari kami + tombol yang membuka pencarian Google Maps, tempat foto, jam buka, dan ulasan dibaca di sana.

Semua gambar: **tanpa teks/huruf apa pun** (nama tempat saya tulis lewat HTML). Simpan di `assets/peta/`.

## Gaya (tempel di awal semua prompt)

```
STYLE: clean flat 2D illustrated travel map, crisp vector-like shapes, solid flat colors with very subtle shading, soft cohesive palette, charming small landmark icons, thin outlines, like a polished modern tourist-map illustration. No text, no letters, no numbers, no logos, no watermark, no UI, no photo-realism, no heavy gradients.
```

## 1. `jepang.png` — peta utuh (rasio 4:5 portrait)

```
[STYLE]

An illustrated map of Japan showing all the main islands (Hokkaido, Honshu, Shikoku, Kyushu) and Okinawa in an inset box at the bottom-left, surrounded by light blue sea with subtle wave lines. The land is divided into 8 regions, each a different soft pastel color with thin white borders: Hokkaido, Tohoku, Kanto, Chubu, Kansai, Chugoku-Shikoku, Kyushu, Okinawa. Put 2 or 3 recognizable landmark icons inside each region, drawn as small cute illustrated icons clearly separated from each other: Hokkaido (lavender field, clock tower), Tohoku (Matsushima pine islands, a festival lantern), Kanto (Tokyo Skytree, the Great Buddha statue of Kamakura, a red torii gate), Chubu (snow-capped Mount Fuji, a thatched gassho-zukuri farmhouse), Kansai (Fushimi Inari red torii path, Osaka Castle, a deer), Chugoku-Shikoku (floating torii gate in the sea, sand dunes), Kyushu (smoking volcano Sakurajima, hot spring steam), Okinawa (a shisa lion guardian statue, a whale shark). A small decorative compass rose in a corner. Each region must be clearly distinguishable so that a viewer can tap on it.
```

## 2–9. Peta daerah (rasio 3:2) — satu render per daerah

Templat (ganti `[DAERAH]` dan `[IKON]` dari tabel):

```
[STYLE]

A detailed illustrated map of the [DAERAH] region of Japan, seen from above, showing the coastline, mountains, rivers and main roads/railway lines in soft colors, with sea in light blue. Place these landmark icons on the map, each one a clearly separated cute illustrated icon of a similar size, at their approximate real geographic positions: [IKON]. Leave empty space around each icon so it can be tapped. Do not draw any text or labels.
```

| File | `[DAERAH]` | `[IKON]` |
|---|---|---|
| `hokkaido.png` | Hokkaido | Odori Park with TV tower (Sapporo), Otaru canal with old warehouses, Hakodate night view from the mountain, lavender fields (Furano/Biei), hot spring steam valley (Noboribetsu), wild peninsula with a brown bear (Shiretoko) |
| `tohoku.png` | Tohoku | pine-covered small islands (Matsushima), golden temple hall (Chusonji), Hirosaki castle with cherry trees, giant festival lantern (Nebuta, Aomori), snowy wooden onsen street (Ginzan Onsen), samurai street with weeping cherry trees (Kakunodate) |
| `kanto.png` | Kanto (Tokyo, Kanagawa, Chiba, Tochigi) | Senso-ji temple with red lantern gate (Asakusa), pedestrian scramble crossing (Shibuya), forest shrine (Meiji Jingu), Tokyo Skytree, a fairy-tale castle theme park (Tokyo Disney Resort), the Great Buddha statue (Kamakura), hilltop shrine (Tsurugaoka Hachimangu), small island with a lighthouse (Enoshima), harbor Ferris wheel and Chinatown gate (Yokohama), volcanic valley and lake (Hakone), ornate shrine (Nikko Toshogu) |
| `chubu.png` | Chubu | Mount Fuji with a lake (Kawaguchiko), old town wooden street (Takayama), thatched gassho-zukuri village (Shirakawa-go), traditional garden with rope-supported pines (Kenrokuen, Kanazawa), black castle (Matsumoto), castle with golden fish roof ornaments (Nagoya), alpine valley with river (Kamikochi) |
| `kansai.png` | Kansai (Kyoto, Osaka, Nara, Hyogo, Wakayama) | red torii gate path (Fushimi Inari), golden pavilion (Kinkakuji), wooden stage temple (Kiyomizudera), bamboo grove (Arashiyama), Osaka Castle, neon canal street with a big crab sign shape (Dotonbori), theme park globe (Universal Studios), great temple hall with deer (Nara), white castle (Himeji), mountain temple cemetery (Koyasan) |
| `chugoku-shikoku.png` | Chugoku and Shikoku | peace dome ruin (Hiroshima), floating red torii in the sea (Miyajima), shrine with a huge straw rope (Izumo), sand dunes (Tottori), canal old town with white-walled houses (Kurashiki), historic bathhouse (Dogo Onsen), art island with a modern museum (Naoshima), dancing festival (Awa Odori, Tokushima) |
| `kyushu.png` | Kyushu | ramen bowl and street food stalls (Fukuoka), shrine with plum trees (Dazaifu), peace statue (Nagasaki), castle with stone walls (Kumamoto), huge caldera volcano (Aso), steaming hot spring "hells" (Beppu), erupting volcano island (Sakurajima), ancient cedar forest island (Yakushima) |
| `okinawa.png` | Okinawa (a chain of tropical islands, sea in turquoise) | huge aquarium with a whale shark (Churaumi), red Ryukyu castle (Shuri), shopping street (Kokusai-dori, Naha), crystal-clear small islands (Kerama), village with red-tile roofs (Taketomi), seaside cliff (Manzamo) |

## Setelah gambar jadi (bagian saya)

1. Lihat tiap gambar, tentukan koordinat tiap ikon (x,y dalam persen) dan titik ketuk daerah di peta utuh.
2. Bangun tampilannya: peta utuh → daerah → kartu tempat (penjelasan, kategori, tips, tombol "Buka di Google Maps").
3. Sambungkan dengan rencana perjalanan yang sudah ada (tambah tempat ke rencana).

## Catatan

- Jika Gemini menggambar teks/huruf, ulangi dengan menambahkan "absolutely no text" di akhir prompt.
- Tidak perlu persis di posisi geografis; yang penting setiap ikon terpisah jelas dan terlihat.
- Bagian "Kota Shirose / Kerajaan" (dunia jalan-jalan) tetap di file `ASET-GEMINI.md`.
