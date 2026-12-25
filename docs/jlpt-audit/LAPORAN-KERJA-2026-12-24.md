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
| Paket lama | 307 pengecoh 漢字読み/冩真 diganti di 144 paket (file versi baru; file lama tidak dihapus) |
| 文章の文法 paket lama | 110 paket (N5–N2 masing-masing 20, N1 30) sekarang punya bacaan sendiri dengan 4 rumpang dan alasan per pilihan |
| Alasan tipis | Sudah ditebalkan di 25 paket baru; sisa alasan pendek masih bermakna (contoh "Itu lama waktu.") |
| 用法 paket lama | Pengecoh ditulis ulang: N4 100, N3 100, N2 60 soal (semua), N1 25 soal yang janggal; alasan menyebut kata yang pas |
| 文の組み立て paket lama | 510 soal N5–N1 ditulis ulang dengan konteks kalimat dan terjemahan |
| 統合理解 paket lama N2/N1 | 120 naskah baru (200 soal). Soal itu kini memakai TTS, belum ada rekaman |
| Alat rekam Full Test | `vv_build.py jlpt` + job di voice-pack.yml; 810 rekaman menunggu dibuat (jalan setelah merge ke main) |
| Uji browser | 135 paket (25 baru + 110 lama) dikerjakan sampai keluar nilai dan pembahasan, lebar HP, tanpa error |

## Yang BELUM beres

1. **Target 50 per level.** N1 35, N2–N5 masing-masing 25 paket full. Kurang 115 paket untuk total 250.
2. **Paket lama belum sesuai standar** di bagian ini:
   - Choukai N1–N4 hanya 30–55% panjang asli.
   - Jumlah soal per bagian tidak sama dengan ujian asli.
   - Dokkai N1 terlalu pendek; pengecoh dokkai N2 terlalu mudah.
   - Audit mencatat kalimat pengisi berulang di bacaan N2/N3. Cek kalimat kembar persis di file sekarang tidak menemukan apa-apa; yang mirip tapi tidak persis belum dicek.
3. Sebagian paket baru masih di bawah panjang asli (contoh n1-35 読解 4.805 huruf, acuan ±5.200).

## Yang belum dicek

- Tidak ada tinjauan penutur asli. Ini termasuk 110 bacaan 文章の文法 baru: kuncinya belum diperiksa orang kedua, dan sebagian pengecohnya bentuk yang tidak gramatikal sehingga terlalu mudah dibuang.
- Pengecoh 用法 baru juga belum ditinjau penutur asli; sebagian kalimatnya agak dipaksakan.
- 文の組み立て baru belum ditinjau penutur asli; sebagian mungkin punya urutan lain yang juga wajar.
- Audio choukai memakai TTS dan belum didengarkan.
- 統合理解 paket lama N2/N1: rekaman VOICEVOX lama tidak dipakai lagi (file tetap ada); naskah baru belum ditinjau penutur asli.
- Simpan ke Rangkuman dengan akun login belum dicoba. Uji browser memakai halaman uji dengan CSS JLPT, bukan situs lengkap.
- Pengecoh 漢字読み pengganti dibuat otomatis; sebagian terdengar kurang wajar, contoh とくうちょう.
- `tools/jlpt_build.py` membuat ulang `index.json`; kalau dijalankan, paket baru dan semua versi perbaikan hilang dari daftar. **Jangan dijalankan** tanpa memulihkan `index.json` dari git.

## Urutan lanjut yang disarankan

1. Tinjau beberapa bacaan 文章の文法 dan beberapa paket baru, lalu merge ke `main`.
2. Panjang choukai tipe lain (課題, ポイント, 概要).
3. Tambah paket menuju 50 per level.
