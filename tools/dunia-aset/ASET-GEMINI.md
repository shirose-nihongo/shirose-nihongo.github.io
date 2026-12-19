# Paket aset "Kota Shirose" (dunia yang bisa dijalani) — untuk dirender di Gemini

Konsep: kota kecil Jepang, tampak dari atas miring. Karakter Shirose berjalan, ketuk bangunan → membuka latihan **Kaiwa** dengan foto adegan yang sudah ada (tidak perlu gambar interior baru).
Tanpa multiplayer/chat/duel. Semua teks di peta (stasiun, konbini, dll.) saya tambahkan lewat HTML, jadi **jangan minta Gemini menulis teks apa pun** (hasilnya suka salah).

## Aturan umum (berlaku untuk semua prompt)

- **Gaya** (samakan dengan foto Kaiwa/JFT yang sudah ada): `soft ink-and-watercolor storybook illustration, thin clean outlines, warm pastel colors, gentle lighting, Japanese slice-of-life`.
- **Tanpa teks, huruf, logo, watermark, atau UI** di semua gambar.
- Hasilkan beberapa varian per aset (4–6), pilih yang paling bersih. Simpan PNG.
- Simpan semua di folder `assets/dunia/` dengan **nama persis** seperti di tabel, lalu beri saya (push ke repo atau kirim). Saya yang memotong background, mengecilkan ukuran (webp), dan memasang titik ketuk.

## Ringkasan (8 aset wajib, 2 opsional)

| # | File | Rasio / ukuran | Referensi yang diunggah ke Gemini |
|---|------|----------------|------------------------------------|
| 1 | `peta-kota.png` | 3:2, minimal 2048×1365 | tidak ada |
| 2 | `shirose-jalan.png` | 1:1, minimal 2048×2048 | `assets/characters/shirose/ref/shirose-idle-master.png` |
| 3–8 | `npc-penjaga-konbini.png`, `npc-petugas-stasiun.png`, `npc-dokter.png`, `npc-pustakawan.png`, `npc-nenek.png`, `npc-anak.png` | 1:1, 1024×1024 per file | `shirose-idle-master.png` (hanya untuk **gaya** chibi, bukan wajah) |
| opsional | `peta-kota-malam.png` | sama dengan #1 | `peta-kota.png` |
| opsional | `awan-dan-daun.png` | 3:2 | tidak ada |

---

## 1. `peta-kota.png` — peta kota (aset terpenting)

Unggah tanpa referensi. Prompt:

```
A single illustrated map of a small, cozy Japanese town seen from above at a slight angle (about 60 degrees, bird's-eye view), soft ink-and-watercolor storybook illustration, thin clean outlines, warm pastel colors, gentle morning light. No text, no letters, no signs with writing, no people, no vehicles on the roads, no UI.

Layout (this is important, keep every building clearly separated by wide, flat, empty streets so a game character can walk between them):
- Top-left: a small train station building with a platform and two railway tracks running along the very top edge of the image.
- Top-center: a public library, a two-story brick building with big windows.
- Top-right: a small clinic, white building with a green cross-free neutral entrance and a bicycle rack.
- Center: an open plaza with one large blooming cherry blossom tree and a small stone fountain. Plaza floor is plain paving stones.
- Middle-left: a convenience store with a bright awning and a vending machine beside it.
- Middle-right: a supermarket with a wide entrance and shopping carts outside.
- Bottom-left: a small apartment building (3 floors) with a bicycle parking area.
- Bottom-right: a little park with a bench, a pond, and a tiny Shinto shrine with a red torii gate.

Streets: wide flat grey-beige streets forming a plus shape through the center, connecting all buildings, uniform and uncluttered. Keep the streets and plaza free of objects. Edges of the image: gentle greenery and hedges as a natural border. Even lighting, no strong shadows crossing the streets. The image must be a flat, complete map filling the whole canvas.
```

Cek setelah jadi: (a) 8 bangunan terlihat jelas, (b) jalan lebar & kosong, (c) tidak ada teks. Kalau Gemini memindahkan bangunan, tidak masalah — saya yang menyesuaikan titik ketuknya, asal semua 8 ada dan jalannya jelas.

## 2. `shirose-jalan.png` — sprite berjalan Shirose

Unggah **`shirose-idle-master.png`** sebagai referensi, lalu prompt:

```
Use the uploaded character as the exact reference: same chibi proportions, same navy hair, pink round glasses, black gakuran-style uniform with gold trim and buttons, purple chest emblem, and the large golden feathered wings. Do not change any design detail.

Create a 4x4 sprite sheet on a perfectly flat solid pure green (#00ff00) background, no shadows, no ground, no text. Each cell is the same size, the character is centered in the cell with the same scale and the feet at the same height in every cell.
Row 1: walking toward the camera (front view), 4 frames of a walk cycle.
Row 2: walking to the left (side view facing left), 4 frames.
Row 3: walking to the right (side view facing right), 4 frames.
Row 4: walking away from the camera (back view, wings clearly visible), 4 frames.
Frames in each row are in order: contact, passing, contact (other foot), passing. Soft ink-and-watercolor storybook style with thin clean outlines, matching the reference.
```

Kalau hasil tidak konsisten (Gemini sering begitu): minta **per baris** (4 frame satu arah) lalu gabungkan. Cadangan jika tetap jelek: cukup 4 gambar diam (depan, kiri, kanan, belakang); saya animasikan dengan goyangan naik-turun.

## 3–8. NPC (satu file per orang)

Unggah `shirose-idle-master.png` sebagai referensi **gaya**. Templat prompt (ganti bagian `[...]`):

```
Using the uploaded image only as a style reference (same chibi proportions, thin clean outlines, soft ink-and-watercolor storybook look), draw a NEW different character: [DESKRIPSI]. Full body, standing, front view, friendly expression, centered, on a perfectly flat solid pure green (#00ff00) background, no shadow, no ground, no text. Do NOT give this character wings, glasses, or the navy hair of the reference.
```

| File | `[DESKRIPSI]` |
|------|----------------|
| `npc-penjaga-konbini.png` | a young Japanese convenience-store clerk in a striped uniform shirt and cap with a name tag (blank), holding a basket |
| `npc-petugas-stasiun.png` | a Japanese station attendant in a navy uniform, white gloves and a peaked cap, holding a small flag |
| `npc-dokter.png` | a kind Japanese doctor in a white coat with a stethoscope, short black hair |
| `npc-pustakawan.png` | a gentle Japanese librarian woman with round glasses and a cardigan, holding a few books |
| `npc-nenek.png` | a smiling elderly Japanese neighbor grandmother with gray hair in a bun, wearing a light apron and holding a small paper bag |
| `npc-anak.png` | a cheerful Japanese elementary-school child with a yellow safety hat and a red school backpack |

## Opsional

- `peta-kota-malam.png`: unggah `peta-kota.png`, prompt: `Redraw this exact same map layout and composition at night: dark blue sky tones, warm glowing windows and street lamps, same buildings in the same positions, same wide empty streets, no text.`
- `awan-dan-daun.png`: `Soft watercolor clouds and drifting cherry blossom petals on a transparent-looking pale blue background, wide 3:2, no text.` (hanya hiasan)

## Setelah gambar jadi, saya yang mengerjakan

1. Potong background hijau (skrip `cut_bg.py` yang sudah ada di skill `shirose-character-art`), rapikan sprite, ubah ke webp ringan.
2. Pasang peta, tentukan titik ketuk bangunan dan area yang tidak bisa dilewati.
3. Hubungkan tiap bangunan ke adegan Kaiwa yang pas (konbini → c13, stasiun → c18, klinik → c09, perpustakaan → c28, supermarket → c12, taman → c22, apartemen → c23, kuil → h37, dst.).
4. Kontrol: geser jari / tombol panah, jalan di peta, ketuk bangunan untuk masuk.

## Catatan

- Kamu yang merender; semua hasil Gemini adalah gambar bikinan AI. Pastikan syarat penggunaan Gemini untuk pemakaian komersial sudah kamu cek.
- Karakter Shirose harus tetap identik dengan master (aturan di `references/character-bible-shirose.md`). Kalau sayap/kacamata berubah di hasil render, buang dan ulangi.
