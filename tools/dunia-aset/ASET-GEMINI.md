# Paket aset "Kerajaan Shirose" — dunia flat dari atas (untuk dirender di Gemini)

Konsep: kerajaan fantasi kecil, **flat, tampak dari atas** (seperti game RPG 2D klasik/modern flat). Karakter Shirose berjalan di peta kerajaan. Ketuk/masuk pintu bangunan → **pindah dunia**: layar berganti ke ruangan dalam (peta interior terpisah). Keluar lewat pintu → kembali ke peta kerajaan.

Teks (nama toko, tombol) saya tambahkan lewat HTML, jadi **jangan minta Gemini menulis huruf apa pun**.

## Bangunan → fungsi (sebagian memakai fitur yang sudah ada di web)

| Bangunan | Isi ruangan | Terhubung ke |
|---|---|---|
| Istana | aula tahta, raja/ratu | Ujian simulasi + sertifikat |
| Toko Baju | rak pakaian, cermin | Lemari/skin karakter (sistem karakter yang ada) |
| Toko Senjata | rak pedang, tongkat, buku sihir | Senjata karakter (sistem senjata yang ada) |
| Toko Buku | rak buku, meja baca | Cerita & Berita, kosakata |
| Salon Wajah | kursi rias, cermin besar | Edit wajah/penampilan |
| Akademi | kelas dengan papan tulis | Pelajaran & Kaiwa |
| Kedai Permainan | meja makan, papan skor | Ruang Game |
| Kuil Keberuntungan | altar, lingkaran sihir | Gacha |

Catatan jujur: saya belum memastikan rute tiap fitur (lemari, senjata, edit wajah) bisa dipanggil langsung. Itu saya cek saat memasang; fitur yang belum ada (mis. edit wajah) saya buat versi sederhana atau tandai "segera hadir".

## Gaya (tempel di awal SEMUA prompt)

```
STYLE: clean flat 2D game art, top-down view, crisp vector-like shapes, solid flat colors with only very subtle shading, a limited cohesive palette (royal blue, cream, warm gold, soft green, brick red), clear readable silhouettes, like a polished modern flat-design RPG tile map. No painterly noise, no photo-realism, no heavy gradients, no glossy 3D, no text, no letters, no logos, no watermark, no UI.
```

## Ringkasan file (simpan di `assets/dunia/`)

| # | File | Rasio | Referensi |
|---|------|-------|-----------|
| 1 | `peta-kerajaan.png` | 3:2 (min 2048 px lebar) | tidak ada |
| 2–9 | `dalam-istana.png`, `dalam-baju.png`, `dalam-senjata.png`, `dalam-buku.png`, `dalam-salon.png`, `dalam-akademi.png`, `dalam-kedai.png`, `dalam-kuil.png` | 3:2 | tidak ada |
| 10 | `shirose-jalan.png` | 1:1 | `assets/characters/shirose/ref/shirose-idle-master.png` |
| 11–18 | `npc-raja.png`, `npc-penjahit.png`, `npc-pandai-besi.png`, `npc-penjaga-buku.png`, `npc-penata-rias.png`, `npc-guru.png`, `npc-juru-masak.png`, `npc-pendeta.png` | 1:1 | `shirose-idle-master.png` (hanya gaya) |

## 1. `peta-kerajaan.png`

```
[STYLE]

A flat top-down map of a small fantasy kingdom town, like a 2D RPG overworld. A large royal castle sits at the top-center behind a stone wall with one gate opening toward the south. Below the castle, a wide central cobblestone plaza with a round fountain. Around the plaza, seven separate buildings seen from above, each with a distinct roof color and a clearly visible door on its south side:
- left of plaza: a clothing shop (pink-and-white striped awning, a mannequin outside),
- upper left: a weapon shop (grey roof, crossed sword-and-shield emblem shape without any letters, a weapon rack outside),
- right of plaza: a bookshop (green roof, stacked crates of books outside),
- upper right: a beauty salon (lavender roof, a round mirror shape above the door),
- lower left: an academy school building (blue roof, a small bell tower),
- lower right: a tavern-style game hall (red roof, a barrel and a table outside),
- bottom center: a small mystic shrine-temple (purple roof, glowing circle on the ground in front).
Wide, flat, empty cobblestone or dirt paths connect every door to the plaza so a game character can walk freely. Keep paths free of objects. Decorative trees, flower beds and a river with a small stone bridge only along the outer edges. Even lighting, no cast shadows across paths. The map fills the whole canvas edge to edge.
```

## 2–9. Ruangan dalam (satu render per ruangan)

Templat (ganti `[RUANGAN]`):

```
[STYLE]

A flat top-down interior room map for a 2D RPG: [RUANGAN]. The entrance door is at the bottom-center of the image with a doormat. The center of the room is a large open empty floor area for walking; all furniture is placed along the walls and edges. Room walls frame the image on all four sides. No characters, no text.
```

| File | `[RUANGAN]` |
|---|---|
| `dalam-istana.png` | a grand royal throne hall: long red carpet from the door to a golden throne at the top, tall stone pillars on both sides, banners shaped without letters, torches |
| `dalam-baju.png` | a clothing boutique: clothing racks along the walls, a changing booth with curtain in a corner, a large standing mirror, folded clothes on a counter at the right |
| `dalam-senjata.png` | a weapon shop: swords, spears and shields on wall racks, an anvil and small forge in a corner, a wooden counter at the right |
| `dalam-buku.png` | a cozy bookshop: tall bookshelves along three walls, a reading table with candles, a ladder, a counter at the right |
| `dalam-salon.png` | a beauty salon: two styling chairs facing large mirrors along the top wall, a shelf of bottles and brushes, a waiting sofa |
| `dalam-akademi.png` | a classroom: a chalkboard at the top, rows of wooden desks on both sides leaving a clear center aisle, a teacher's desk, a globe |
| `dalam-kedai.png` | a tavern game hall: round tables with stools, a bar counter at the top, a scoreboard on the wall, dartboard and board games on tables |
| `dalam-kuil.png` | a mystic temple room: a glowing magic circle in the center of the floor, an altar at the top with candles, hanging lanterns, stone floor |

## 10. `shirose-jalan.png` (sprite berjalan)

Unggah `shirose-idle-master.png`.

```
[STYLE]

Use the uploaded character as the exact identity reference: chibi proportions, navy hair, round pink glasses, black gakuran-style uniform with gold trim and buttons, purple chest emblem, large golden feathered wings. Redraw the same character in the flat style described above (a flat-vector adaptation, keeping every identity detail).

A 4x4 sprite sheet on a perfectly flat solid pure green (#00ff00) background, no shadows, no ground. All cells are the same size; the character is centered with the same scale and feet at the same height in every cell. Top-down RPG three-quarter walking view.
Row 1: walking down (toward the camera), 4 walk-cycle frames.
Row 2: walking left, 4 frames.
Row 3: walking right, 4 frames.
Row 4: walking up (away from the camera, wings visible), 4 frames.
```

Kalau tidak konsisten, minta satu baris per render. Cadangan: 4 gambar diam (bawah, kiri, kanan, atas); saya animasikan sendiri.

## 11–18. NPC (satu file tiap orang)

Unggah `shirose-idle-master.png` hanya sebagai referensi gaya.

```
[STYLE]

A NEW character (not the reference one, no wings, no glasses): [DESKRIPSI]. Chibi proportions, full body, standing, facing the camera in a top-down RPG three-quarter view, friendly expression, centered, on a perfectly flat solid pure green (#00ff00) background, no shadow, no ground.
```

| File | `[DESKRIPSI]` |
|---|---|
| `npc-raja.png` | a kind elderly king with a short white beard, a gold crown and a red royal cape |
| `npc-penjahit.png` | a cheerful tailor woman with a measuring tape around her neck and a pincushion on her wrist |
| `npc-pandai-besi.png` | a strong blacksmith man with a leather apron and a small hammer |
| `npc-penjaga-buku.png` | a calm bookkeeper with round spectacles, a long green robe and a pile of books |
| `npc-penata-rias.png` | a stylish hairdresser with a comb and scissors and a lavender apron |
| `npc-guru.png` | a strict-but-kind teacher in a blue academic robe holding a wooden pointer |
| `npc-juru-masak.png` | a jolly tavern cook with a white hat and a big ladle |
| `npc-pendeta.png` | a mystic priestess in a purple hooded robe holding a glowing orb |

## Setelah gambar jadi (bagian saya)

1. Potong latar hijau (skrip `cut_bg.py` di skill `shirose-character-art`), kecilkan ke webp.
2. Pasang peta, titik pintu tiap bangunan, area yang tidak bisa dilewati.
3. Buat perpindahan dunia: masuk pintu → peta dalam, keluar → kembali ke posisi di depan pintu.
4. Hubungkan NPC/meja kasir ke fitur di tabel atas. Kontrol: geser jari / tombol panah.

## Catatan

- Karakter Shirose harus tetap identik dengan master (`references/character-bible-shirose.md`). Kalau sayap/kacamata/rambut berubah, buang dan ulangi.
- Hasil Gemini adalah gambar AI; cek syarat pemakaian komersialnya.
- Peta bisa tidak persis sesuai layout. Tidak masalah, asal semua bangunan ada dan jalannya lebar dan kosong; titik pintu saya sesuaikan dari hasil gambarnya.
