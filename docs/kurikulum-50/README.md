# Kurikulum Shirose 50 Bab

Satu jalur belajar 50 bab (A1 → A2) dengan tema, urutan, dan contoh kalimat sendiri.

| File | Isi |
|---|---|
| `KURIKULUM-50.md` | Ringkasan: tema, tahap, jumlah kosakata per jenis, bunpou, kanji per bab |
| `KOSAKATA-50.md` | Kosakata per bab, dikelompokkan KK grup 1/2/3, KB, KSい, KSな, keterangan, ungkapan |
| `BUNPOU-50.md` | Bunpou per bab: arti, penjelasan, rumus, contoh kalimat baru |
| `data/kosakata-50.json`, `data/bunpou-50.json`, `data/kanji-50.json` | Data untuk web (format sama dengan data lama, `no` baru per bab) |

## Aturan

- **Kosakata:** tiap kata hanya muncul sekali, di bab pertama yang temanya cocok.
- **Bunpou:**
  - A1 bab 1–17: kalimat benda, kata sifat, あります／います.
  - A1 bab 18–25: kata kerja hanya bentuk ます.
  - A2 bab 26–50: semua bentuk.
- **Kanji:** tiap bab dapat 8 kanji baru (400 kanji / 50 bab). Kanji baru paling cepat masuk di bab tempat kosakatanya pertama muncul. Yang diutamakan: kanji yang dipakai kosakata bab itu, lalu level N5 dulu. Kanji yang tertunda lebih dari 5 bab didahulukan. Batasnya bisa diubah di `PER_BAB` (build50.py).

## Membangun ulang

```bash
python3 docs/kurikulum-50/scripts/build50.py
```

Isi skrip:

- `scripts/tema.py`: 50 tema.
- `scripts/plan.py`: pembagian bunpou per bab dan pola yang digabung.
- `scripts/vocab50.py` + `scripts/man.json`: pembagian kosakata dan pindahan manual per kata.
- `scripts/ex_a.py`, `ex_b.py`, `ex_c.py`: contoh kalimat.

Data ini belum dipasang ke web. Kalau dipasang, progres SRS lama (berdasarkan `no`) perlu di-reset atau dipetakan ulang.
