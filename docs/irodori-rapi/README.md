# Irodori — Kosakata, Kanji & Bunpou yang sudah dirapikan (paket serah-terima)

Folder ini **belum diterapkan ke web**. Isinya data yang sudah dibersihkan dan rangkuman per bab, siap dipasang ke `data/` oleh sesi Claude berikutnya.

## Isi folder

| File | Isi |
|---|---|
| `KOSAKATA-IR0.md` / `IR1` / `IR2` | Kosakata 入門 / 初級1 / 初級2, **per bab**, tiap bab dipisah: Kata Kerja Grup 1 → Grup 2 → Grup 3 → Kata Benda → Kata Sifat い → Kata Sifat な → Keterangan → Ungkapan |
| `KANJI-IR0.md` / `IR1` / `IR2` | Kanji per bab + contoh kata dikelompokkan KK (G1/G2/G3) / KB / KS |
| `BUNPOU-IR0.md` | Bunpou 入門 per bab, dirangkum satu-satu dari slide 文法ノート PPT resmi (menu Slide PPT) |
| `BUNPOU-IR1.md` / `IR2` | Bunpou 初級1 & 初級2 per bab (dirapikan dari catatan pribadi) |
| `KURIKULUM-50.md` | **Kurikulum Shirose 50 bab**: tema & urutan bunpou disusun sendiri (bukan urutan buku), kosakata dikumpulkan per tema, kanji ikut bab kemunculan pertama. Tiap bab: target, bunpou, kanji, kosakata per jenis |
| `data/kurikulum-50.json` | Peta 50 bab → bunpou/kosakata/kanji. Field `lv`+`no` hanya rujukan internal ke file data sumber; tidak perlu ditampilkan ke siswa |
| `data/*.json` | Versi JSON format repo, siap menggantikan `data/kosakata-ir*.json`, `data/kanji-ir*.json`, `data/bunpou-ir0.json`, `data/bunpou-ir1.json`, `data/bunpou-ir2.json` |
| `scripts/` | Skrip ekstraksi PDF & generator (untuk diulang kalau perlu) |

Bunpou 入門 (`bunpou-ir0`): dirangkum satu-satu dari slide **文法ノート** di PPT resmi Irodori 入門 (`data/jft/ppt/ir0-03` s/d `ir0-18`, menu Slide PPT). Bab 3–18 = 71 pola resmi (penjelasan, contoh, dan tabel rangkuman mengikuti slide). Bab 1–2 tidak punya 文法ノート, jadi diisi ungkapan dasar (salam, ungkapan kelas). 文法ノート Bab 13 ⑤ (乗ります／降ります／乗り換えます) tidak ada di PPT, jadi disusun dari latihan 形に注目 bab itu. Isi & urutan beda dari `data/bunpou-ir0.json` lama, jadi progres bunpou 入門 lama juga perlu dipetakan ulang.

## Angka ringkas

| Buku | Kosakata | KK G1 | KK G2 | KK G3 | KB | KSい | KSな | Ket. | Ungk. | Kanji |
|---|---|---|---|---|---|---|---|---|---|---|
| 入門 (ir0) | 997 | 23 | 15 | 13 | 715 | 26 | 16 | 71 | 118 | 191 (N5 75, N4 116) |
| 初級1 (ir1) | 952 | 109 | 45 | 50 | 566 | 56 | 24 | 66 | 36 | 114 (N5 5, N4 58, N3 51) |
| 初級2 (ir2) | 1336 | 155 | 72 | 79 | 851 | 39 | 30 | 87 | 23 | 96 (N5 2, N4 13, N3 81) |

Bunpou: 入門 = 73 poin, 初級1 = 84 poin, 初級2 = 72 poin (18 bab masing-masing).

## Cara data dibuat

**Kosakata** (dari PDF `00_言葉いろどり.pdf`, Daftar Kosakata 入門/初級1/初級2):
- Teks diekstrak langsung dari PDF. Bab diambil dari footer halaman (`L1 - 3` = bab 1).
- **Kosakata abu-abu (kosakata referensi) dibuang**, dideteksi dari warna font (abu-abu 45% di 入門, 60% di 初級). Yang dibuang: 入門 227, 初級1 192, 初級2 410 kata.
- Kata yang muncul dua kali di buku yang sama (kata & arti sama) hanya disimpan sekali, di bab pertama.
- Grup kata kerja diambil dari tanda ［1］［2］［3］ di PDF. Kalau tidak ada tanda, grup ditentukan dari konjugasi kamus morfologi (janome), lalu dicek manual.
- Kelas kata otomatis + koreksi manual. Ungkapan (あいさつ, ～てください, ～ます sebagai kalimat utuh) dimasukkan ke **Ungkapan**, bukan Kata Kerja.
- 入門: kata kerja bentuk ます disimpan di field `masu` (mis. `着替える` + `masu: 着替えます`), romaji di field `romaji`.

**Kanji** (patokan "JFT A2 dasar"):
- Kanji JLPT **N5 + N4** yang muncul di kosakata buku itu. Untuk 初級1/2 ditambah kanji **N3** yang muncul di ≥2 kosakata buku tersebut (kanji kehidupan sehari-hari: 活, 変, 届, 禁 dll).
- Tiap kanji masuk ke bab tempat pertama kali muncul. Kanji yang sudah ada di buku sebelumnya tidak diulang (入門 → 初級1 → 初級2).
- Angka 三五六七八九十百千 ditambahkan manual di 入門 Bab 4 (di PDF angka ditulis dengan digit).
- On/kun/arti diambil dari data kanji repo yang sudah ada (`kanji-n5/n4/n3`, `kanji-ir*`).

**Bunpou**: ditulis ulang dari catatan pribadi (`BUNPOU_SHOKYUU_1`, `BUNPOU_IRODORI_SHOKYUU_2`). Kanji yang hilang saat ekspor dari Word dilengkapi, salah ketik dibetulkan (mis. `にぎやかのが` → `にぎやかなのが`, `Vた＋で` → `Vた＋あとで`), contoh kalimat yang kasar atau menyinggung agama diganti contoh netral. Data pribadi siswa di bagian akhir file asli **tidak** ikut.

## Format JSON

**kosakata-ir*.json** (format lama tetap, ada field tambahan):
```json
{"kata":"働く","kana":"はたらく","arti":"Bekerja","contoh":"","arti_contoh":"","pos":["KK"],
 "jenis":"KK","grup":1,"bab":1,"no":2}
```
- `pos`: sama seperti repo (`KK`/`KB`/`KSい`/`KSな`; kosong untuk keterangan & ungkapan). Filter 動詞/名詞/形容詞 di `index.html` langsung jalan.
- `jenis` (baru): `KK` `KB` `KSい` `KSな` `KET` (keterangan/penghubung) `UNG` (ungkapan).
- `grup` (baru, hanya KK): 1, 2, atau 3.
- Urutan: bab → KK G1 → KK G2 → KK G3 → KB → KSい → KSな → KET → UNG. `no` berurutan 1..N.

**kanji-ir*.json**: format lama (`bab n k on kun a c`) + `lv` (N5/N4/N3) + `no`. Tiap contoh di `c` punya `j` (`KK1`/`KK2`/`KK3`/`KB`/`KS`/`LAIN`) dan `bab`.

**bunpou-ir0/ir1/ir2.json**: format lama (`no pola kata kana arti asal penjelasan rumus note contoh arti_contoh bab kk tabel`). `no` = bab×100 + urutan. Tambahan `contoh_lain: [{j, a}]` untuk contoh ke-2 dst (belum ditampilkan UI).

## Langkah menerapkan ke web (untuk sesi Claude berikutnya)

1. **Peringatan progres siswa:** kunci SRS/progres kosakata memakai `no`. Karena isi & urutan berubah total, progres lama untuk level `ir0/ir1/ir2` tidak akan cocok lagi. Putuskan dulu dengan pemilik: reset progres level Irodori, atau buat pemetaan `no` lama → baru (cocokkan lewat `kata`+`kana`). Cek juga `js/kanji-vocab.js` (kunci `k:<no>`) dan `js/silabus-harian.js`.
2. Salin `docs/irodori-rapi/data/*.json` ke `data/` (timpa file lama).
3. Tampilkan pengelompokan per bab: daftar kosakata sekarang hanya difilter per kelas kata. Tambahkan pilihan **Bab** + sub-kelompok **Grup 1/2/3** untuk kata kerja (pakai field `bab`, `jenis`, `grup`).
4. Kanji: tampilkan contoh dikelompokkan berdasarkan `c[].j`.
5. Bunpou: opsional tampilkan `contoh_lain`.
6. Cek di browser: menu Kosakata/Kanji/Bunpou level Irodori 入門/初級1/初級2, Silabus Harian, dan JFT (`js/jft.js` membaca `kosakata-ir*`).

## Yang masih perlu dicek manual

- Klasifikasi kelas kata ±97% benar. Kasus yang ambigu: kata する-verb yang di buku ditulis tanpa する (掃除, 担当) disimpan sebagai **Kata Benda**, sesuai buku. Frasa seperti 髪が長い masuk **KSい**.
- Arti dalam bahasa Indonesia diambil apa adanya dari PDF. Beberapa arti panjang mungkin masih ada spasi aneh.
- Kanji N3 di 初級1/2 cukup banyak (51 dan 81). Kalau mau lebih ketat (N5+N4 saja), jalankan ulang `scripts/kanji.py` tanpa blok N3.
