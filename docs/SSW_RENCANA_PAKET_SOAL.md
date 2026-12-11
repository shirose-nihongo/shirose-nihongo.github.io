# Rencana besar SSW: soal per subbab, ujian 20 soal, buku Jepang, gambar (disusun 2026-12-11)

Acuan kualitas = **building-cleaning** (BC): tiap subbab punya 2 paket (`<sub>-q`, `<sub>-q2`), 30 ujian penuh (`full-q1..`), soal sulit berbasis skenario (bukan hafalan/tebakan gampang), furigana, penjelasan ID+JP.

## 1. Audit (dihitung dari data/ssw, 2026-12-11)

Kolom: subbab | subbab tanpa paket | subbab dengan 1 paket | subbab dengan ≥2 paket | ujian penuh | buku JP (halaman) | soal bergambar

| Bidang | Sub | 0 pkt | 1 pkt | ≥2 pkt | Ujian | Buku JP | Soal bergambar |
|---|--:|--:|--:|--:|--:|--:|--:|
| building-cleaning (acuan) | 40 | 0 | 0 | 40 | 30×50 | 86 | 44 |
| accommodation | 18 | 0 | 18 | 0 | 0 | **0 (tidak ada)** | 5 |
| agriculture | 33 | 33* | 0 | 0 | 0 | 0 | 0 |
| auto-maintenance | 27 | 0 | 27 | 0 | 0 | 67 | 117 |
| auto-transport | 24 | 0 | 24 | 0 | 0 | 301 | 0 |
| aviation-am | 21 | 5 | 16 | 0 | 0 | 70 | 0 |
| aviation-gh | 29 | 14 | 15 | 0 | 0 | 78 | 2 |
| construction (3 buku) | 22/23/28 | 0 | semua | 0 | 0 | 121 | 38/47/46 |
| fishery | 33 | 0 | 33 | 0 | 0 | 146 | 0 |
| food-manufacturing | 15 | 15* | 0 | 0 | 0 | 83 | 31 |
| food-service / -jp | 24 / 20 | 24* / 16 | 0 / 4 | 0 | 0 | 145 | 26 / 0 |
| forestry | 9 | 8 | 1 | 0 | 0 | 8 | 0 |
| jaim (3 bidang) | 125/105/148 | 101/64/104 | 24/41/44 | 0 | 0 | 198/169/207 | 36/27/28 |
| kaigo / kaigo-jp | 14 / 15 | 14* / 8 | 0 / 7 | 0 | 0 | 275 | 116 / 24 |
| linen, livestock, logistics, railway×3, recycling, shipbuilding, wood | kecil | banyak | | | 0 | sebagian 0 | 0 |

\* kemungkinan paket memakai id berbeda (mis. `bab1-q1`); verifikasi saat eksekusi, bukan temuan final.

Temuan inti: **hanya BC yang punya 2 paket/subbab dan ujian penuh**. Bidang lain: 0–1 paket/subbab, tidak ada ujian 20 soal, hampir tanpa soal bergambar.

## 2. Pekerjaan

### A. Buku Jepang Accommodation (hotel)
- Sumber: 全旅連 (全国旅館ホテル生活衛生同業組合連合会) 特定技能「宿泊」学習用テキスト (versi 2024, 52 hal.), plus soal contoh resmi (試験問題例) bila ada.
- Repo hanya punya PDF Indonesia; halaman Jepang "tidak bisa dirender" (catatan di `docs/SSW-POLA-DAN-PETA-MODUL.md`).
- Langkah: unduh PDF → `tools/ssw/render_pages.py <pdf> accommodation jp` → isi `assets/ssw/accommodation/jp/` → `pages.jp` di `index.json` → hapus `book:"id"` bila perlu → tombol 日本語 aktif; teks JP subbab diberi furigana (`furigana_auto.py`).
- **Terblokir saat ini**: jaringan sesi ini menolak hampir semua situs Jepang & Google (lihat bagian 4).

### B. Standar paket soal (semua bidang, bergelombang)
Gelombang 1 (bidang inti, urutan prioritas): accommodation → aviation-gh → kaigo → food-service → food-manufacturing → agriculture → auto-transport → fishery → livestock → construction(3).
Gelombang 2: aviation-am, auto-maintenance, wood, forestry, railway×3, shipbuilding, linen, logistics, recycling, jaim×3.

Per bidang:
1. Tiap subbab: 2 paket (`-q`, `-q2`) min. 10 soal, **sulit** (skenario, kasus mirip-mirip, "yang TIDAK termasuk", angka/urutan, ○× dengan jebakan berbasis teks; bukan jawaban yang ketahuan dari panjang opsi). Sumber isi hanya dari teks buku bidang itu (tidak mengarang aturan); tiap soal punya `ref` halaman.
2. Ujian akhir: **20 ujian penuh × 20 soal**? — dikonfirmasi dulu (lihat Pertanyaan); BC saat ini 30 ujian × 50 soal.
3. Kontrol kualitas otomatis (`tools/ssw/qa/`): kunci jawaban tersebar rata (A–D), panjang opsi tidak bocor, tidak ada duplikat, furigana ada, referensi halaman valid, % soal kasus ≥ 60%.

### C. Ground Handling (aviation-gh): format resmi
- Saat ini soal contoh resmi JAEA masih ○× (`mb:true`) + beberapa bergambar. Ujian resmi GH memakai pilihan 3 (bukan marubatsu).
- Pelajari dulu semua soal contoh resmi JAEA (jumlah soal, tipe, ada gambar/tidak, tag bagasi, ramp, dst.), lalu ubah soal latihan ke **pilihan 3 (A/B/C)** dan tempel gambar yang relevan (`img.src`) seperti soal asli.

### D. Gambar di soal
- Audit tiap sampel soal asli per bidang: apakah ada gambar (hampir semua ada). Kumpulkan gambar dari PDF contoh soal resmi / halaman buku (webp) → `assets/ssw/<slug>/soal/` → field `img.src` di soal. Sasaran: ≥ 25% soal bergambar di bidang yang aslinya bergambar.

### E. Tautan gambar ↔ penjelasan di materi
- BC: tidak ada `figs.json` (pop-up gambar di samping paragraf, `js/ssw.js:280`); construction & accommodation sudah punya.
- Buat `data/ssw/building-cleaning/figs.json` dari gambar halaman `assets/ssw/building-cleaning/{jp,id}/` + `alat/`: pasangkan gambar ke paragraf terkait per subbab, daftarkan `figs` di `index.json`. Lalu audit bidang lain yang belum punya `figs` (agriculture, kaigo, fishery, dll.).

### F. Audit silang dengan situs lain
- Bandingkan cakupan topik dengan contoh soal resmi per bidang (JAEA, 全旅連, JBMA, OTIT/MHLW, 外食 OSIPPA, JAIM, dsb.) dan situs belajar SSW lain; daftar topik yang belum ada → tambahkan ke rencana subbab/soal. Hasil ke `SSW_SOURCE_REGISTRY.md`.

## 3. Urutan eksekusi
1. Buka akses jaringan (bagian 4) → unduh buku JP hotel + contoh soal GH & lainnya.
2. Aviation-GH (format pilihan 3 + gambar) dan Accommodation (buku JP + 2 paket/subbab) sebagai pilot kualitas.
3. Skrip QA & generator kerangka paket; jalankan gelombang 1 per bidang (1 PR per bidang).
4. figs.json BC + bidang lain.
5. Ujian akhir semua bidang.
6. Gelombang 2.

## 4. Kendala
- Jaringan sesi: hanya github, registri paket, googleapis, amazonaws, dll. Situs 全旅連, MHLW, Google, JAEA dll. ditolak proxy. Perlu allowlist host (daftar di pesan balasan) atau user unggah PDF-nya ke repo.
- Volume: ±400+ subbab × 2 paket × 10 soal sulit ≈ 8.000+ soal; dikerjakan bertahap per bidang dengan QA, bukan sekali jalan.
