# Laporan kerja JLPT — 24 Desember 2026

Semua ada di branch `claude/jolly-johnson-2edxuy`. **Belum ada yang tayang di web**: perlu merge ke `main`.

## Yang sudah beres

| Pekerjaan | Hasil |
|---|---|
| Audit vs ujian asli 2021–2025 | `AUDIT-JLPT-N1-N5-2026-12.md` |
| Paket baru | 25 paket: N1 31–35, N2–N5 21–25, dengan lembar tinjau di `tinjau/` |
| Daftar paket | 25 paket baru sudah masuk `jlpt/index.json` |
| Penjelasan dokkai + choukai | 25/25 paket baru, alasan per pilihan |
| Dialog choukai | Urutan 29 dialog dibetulkan |
| Tampilan | Dokkai bertabel, kata bisa diketuk, tombol Rangkuman, transkrip dan putar ulang di pembahasan |
| Paket lama | 307 pengecoh 漢字読み/冩真 diganti di 144 paket (file versi baru, riwayat siswa tetap memakai file lama) |

## Yang BELUM beres

1. **Target 50 per level.** Sekarang N1 35, N2–N5 masing-masing 25 paket full. Kurang 115 paket untuk total 250.
2. **Paket lama belum sesuai standar**, kecuali dua hal kecil di atas:
   - 文章の文法 tanpa wacana (semua level).
   - 文の組み立て hampir tanpa konteks kalimat; pengecoh 用法 tidak masuk akal.
   - Choukai N1–N4 hanya 30–55% panjang asli.
   - Jumlah soal per bagian tidak sama dengan ujian asli.
   - Dokkai N1 terlalu pendek; kalimat pengisi berulang di N2 dan N3; pengecoh dokkai N2 terlalu mudah.
3. **Penjelasan paket baru masih banyak yang tipis.** Sekitar 600 alasan hanya satu dua kata ("Tidak.", "Tidak disebut."), terutama di N1 dan N2. Ini belum memenuhi permintaan "detail".
4. Sebagian paket baru masih di bawah panjang asli (contoh n1-35 読解 4.805 huruf, acuan ±5.200).

## Yang belum dicek

- Tidak ada tinjauan penutur asli; penjelasan hanya diperiksa otomatis untuk kunci dan jumlah pilihan.
- Audio choukai paket baru memakai suara TTS dan belum didengarkan.
- Paket baru di `index.json` belum dicoba dikerjakan di browser.
- Simpan ke Rangkuman dengan akun login belum dicoba.
- Pengecoh pengganti dibuat otomatis (vokal panjang, dakuten); sebagian terdengar kurang wajar, contoh とくうちょう.
- `tools/jlpt_build.py` membuat ulang `index.json`; kalau dijalankan, daftar paket baru dan versi perbaikan hilang. Setelah itu jalankan `tools/jlpt_v3/perbaiki-lama.mjs` dan `daftarkan.mjs` lagi, dan cek entri v2 lama.
- Skrip pembantu dijalankan tanpa menunggu kamu meninjaunya dulu.

## Urutan lanjut yang disarankan

1. Tebalkan 600 alasan tipis.
2. Coba beberapa paket baru di browser, lalu merge.
3. Wacana 文章の文法 untuk paket lama.
4. 用法 dan 文の組み立て, lalu choukai.
5. Tambah paket menuju 50 per level.
