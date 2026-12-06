# Kurikulum Shirose 50 Bab

Satu jalur belajar 50 bab (A1 → A2) dengan tema, urutan, dan contoh kalimat sendiri.

| File | Isi |
|---|---|
| `KURIKULUM-50.md` | Ringkasan: tema, tahap, jumlah kosakata per jenis, bunpou, kanji per bab |
| `KOSAKATA-50.md` | Kosakata per bab, dikelompokkan KK grup 1/2/3, KB, KSい, KSな, keterangan, ungkapan |
| `KANJI-50.md` | Daftar 576 kata berkanji per bab (bacaan, arti, kanji penyusunnya) |
| `BUNPOU-50.md` | Bunpou per bab: arti, penjelasan, rumus, contoh kalimat baru |
| `data/kosakata-50.json`, `data/bunpou-50.json`, `data/kanji-50.json` | Data untuk web (format sama dengan data lama, `no` baru per bab) |

## Aturan

- **Kosakata:** tiap kata hanya muncul sekali, di bab pertama yang temanya cocok.
- **Bunpou:**
  - A1 bab 1–17: kalimat benda, kata sifat, あります／います.
  - A1 bab 18–25: kata kerja hanya bentuk ます.
  - A2 bab 26–50: semua bentuk.
- **Kosakata:** tidak lagi per tema. Diurutkan dari mudah ke sulit dan dibagi rata ±58 kata per bab (`scripts/urut.py`). Bab 1–8 hanya kata benda, kata sifat, ungkapan, angka, dan kata kerja paling sederhana (食べる, 飲む, 勉強する, 遊ぶ, …). Kata kerja lain mulai bab 9. Kata yang kanjinya jauh lebih sulit dari katanya (紹介する) dimundurkan.
- **Kanji:** bukan kanji satuan, tetapi **kata berkanji** dari kosakata (新しい, 学生, 電車, …). Yang dipelajari adalah bacaan dan arti katanya. On/kun tiap kanji penyusun hanya muncul kalau diketuk. Batasnya kanji N5+N4: 576 kata, 250 kanji, 9–14 kata per bab, dan tidak pernah muncul sebelum katanya ada di kosakata. Kata dengan kanji N3 ke atas (外国人登録証, 懐中電灯, …) tetap ada di kosakata, tapi tidak dijadikan materi kanji.
  - Audit: ≤N4 = 864 kata / 276 kanji (576 setelah frasa, angka, dan duplikat dibuang); ≤N3 = 1339 kata / 525 kanji; seluruh kosakata = 919 kanji. Ubah `BATAS` di `scripts/urut.py` untuk memakai batas lain.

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
