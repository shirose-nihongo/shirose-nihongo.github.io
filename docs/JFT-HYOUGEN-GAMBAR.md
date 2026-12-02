# JFT 表現 bergambar: audit & rencana gambar (Des 2026)

## Format baru (gaya Irodori)
Satu gambar = **percakapan 2 orang** (4 baris) + **2 soal ekspresi** (kosong di dua giliran berbeda, tiap soal 3 pilihan, jawaban + alasan tiap opsi + terjemahan penuh). Jawaban benar harus cocok dengan isi gambar dan dialognya. Gambar **tanpa teks/huruf/balon kata** (gambar lama c43–c46 rusak karena itu).

- Sumber: `tools/jft-hyougen/src/setNN.json` (10 adegan per set). Validasi + keluaran: `python3 -I tools/jft-hyougen/build.py`
- Prompt render per set: `docs/render/jft-hyougen-setNN.md` (salin satu per satu ke Gemini, simpan `jft-eXX.png`, lalu `python3 tools/jft_gambar.py FOLDER`).
- `data/jft/hyougen-gambar.json` hanya berisi soal yang fotonya **sudah ada**, jadi aman: tidak ada soal tanpa gambar.

## Audit kondisi sekarang (data/jft/tryout.json, 58 paket)
| Temuan | Jumlah |
|---|---:|
| Soal percakapan/ekspresi unik (conv + hyo-*) | 848 |
| ... berupa kalimat isian tata bahasa (tak butuh gambar) | 299 |
| ... berupa dialog/situasi yang butuh gambar adegan | ±549 |
| Soal adegan yang kini pakai foto asli | ±61 |
| Soal adegan yang kini pakai gambar SVG buatan (`g`) | ±434 |
| Soal berfoto (conv + vocab) | 556 |
| Sampel 16 soal berfoto → foto kurang nyambung | 5 (±30%) |

Penyebab foto tidak nyambung: (1) 108 soal membaca/menulis kanji (`【…】の読み方`) ikut diberi foto dekoratif; (2) satu foto dipakai banyak soal berbeda (mis. jft-h12 dipakai 10 paket); (3) adegan SVG `g` hanya "tempat + 2 orang" generik.

## Kebutuhan gambar baru
Foto adegan aman yang sudah ada: `jft-c*`/`jft-h*` non-tema-SSW ≈ **118** (Kaiwa sudah punya dialog yang cocok dengan tiap foto). Dengan **2 soal per gambar**:

| Skenario | Gambar baru | Set (×10) |
|---|---:|---:|
| **Penuh, 2 soal/gambar (disarankan)**: 118 foto lama × 2 = 236 soal, sisa ≈ 313 soal | **±157 → 160** | **16** |
| Penuh, 1 soal/gambar | ±431 | 44 |
| Tanpa gambar baru: hanya 118 foto lama (≈236 soal), sisanya jadi soal teks | 0 | 0 |

Tanpa gambar baru yang bisa langsung dikerjakan: lepas foto dari 108 soal baca/tulis kanji, dan tulis ulang soal untuk 118 foto lama (jawaban cocok dengan adegan).

## Rencana 16 set (e01–e160)
1. **Set 01 (ditulis)**: belanja, kantor, wisata, transportasi, bandara, rumah sewa, sosial, tetangga, makan, kereta.
2–3. Kantor (rapat, telepon, izin, lembur, tamu)
4–5. Belanja & makan (kasir, pesan, komplain, bayar, bungkus)
6–7. Transportasi (stasiun, bus, taksi, tersesat, kehilangan)
8–9. Kesehatan & darurat (klinik, apotek, gempa, kebakaran, kecelakaan)
10–11. Rumah & tetangga (sampah, kebisingan, paket, perbaikan, pindahan)
12. Urusan resmi (balai kota, bank, pos, imigrasi)
13–14. Pergaulan (ajakan, menolak, hadiah, pesta, telepon teman)
15. Sekolah & belajar
16. Cuaca, musim, acara
