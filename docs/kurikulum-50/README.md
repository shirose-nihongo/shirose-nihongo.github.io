# Kurikulum Shirose 50 Bab

Satu jalur belajar 50 bab (A1 → A2) dengan tema, urutan, dan contoh kalimat sendiri.

| File | Isi |
|---|---|
| `KURIKULUM-50.md` | Ringkasan: tema, tahap, jumlah kosakata per jenis, bunpou, kanji per bab |
| `KOSAKATA-50.md` | Kosakata per bab, dikelompokkan KK grup 1/2/3, KB, KSい, KSな, keterangan, ungkapan |
| `KANJI-50.md` | Daftar 400 kanji per bab + semua kosakata yang memakainya |
| `BUNPOU-50.md` | Bunpou per bab: arti, penjelasan, rumus, contoh kalimat baru |
| `data/kosakata-50.json`, `data/bunpou-50.json`, `data/kanji-50.json` | Data untuk web (format sama dengan data lama, `no` baru per bab) |

## Aturan

- **Kosakata:** tiap kata hanya muncul sekali, di bab pertama yang temanya cocok.
- **Bunpou:**
  - A1 bab 1–17: kalimat benda, kata sifat, あります／います.
  - A1 bab 18–25: kata kerja hanya bentuk ます.
  - A2 bab 26–50: semua bentuk.
- **Kanji:** 400 kanji, 8 per bab, urut dari mudah ke sulit (N5 → N4 → N3, lalu goresan sedikit → banyak). Contoh kosakata tiap kanji = semua kata di kosakata kurikulum yang memakai kanji itu. Jumlah goresan dari `scripts/strokes.json`.

## Membangun ulang

```bash
python3 docs/kurikulum-50/scripts/build50.py
```

Isi skrip:

- `scripts/tema.py`: 50 tema.
- `scripts/plan.py`: pembagian bunpou per bab dan pola yang digabung.
- `scripts/vocab50.py` + `scripts/man.json`: pembagian kosakata dan pindahan manual per kata.
- `scripts/ex_a.py`, `ex_b.py`, `ex_c.py`: contoh kalimat.
- `scripts/tulis_a.py`, `tulis_b.py`, `tulis_c.py`: penjelasan, rumus, catatan, dan tabel bunpou (tulisan Shirose sendiri).
- `scripts/arti_kanji.py`: arti 400 kanji; `scripts/ubah_arti.py`: gaya arti kosakata.
- `scripts/partikel.py`: ringkasan partikel di awal.

## Di web

Skrip yang sama juga menulis data web (satu jalur, kunci level internal `ir0`):

- `data/kosakata-ir0.json`, `data/kanji-ir0.json`, `data/bunpou-ir0.json` (nomor urut 1..N, bab 1–50)
- `data/jft/tema.json` (judul tema per bab, dipakai tab "Bab N" di halaman materi)

Setelah build, jalankan juga `python3 tools/silabus_build.py --lv jft` dan `node tools/landing_stats.cjs`.

Ujian JFT (`js/jft.js`): 10 blok × 5 bab, tes per bab 1–50. Riwayat & nilai memakai kunci baru (`…50`), dan hasil di Firestore diberi `kur: 50`, jadi progres level lama tidak ditampilkan lagi (data lama tetap tersimpan).

Slide & audio buku sumber (`data/jft/ppt/`, `data/jft/slide/`, `js/jft-slide.js`) tetap di repo sebagai arsip, tapi tidak ikut deploy (`never_publish` di `tools/cf-pages/projects.json`).
