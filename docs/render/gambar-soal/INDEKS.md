# Prompt Gemini · gambar untuk soal conv yang belum punya gambar khusus

277 soal perlu gambar (365 kode, 92 grid, 46 ronde). Tiap ronde = 2 prompt = 2 render = 8 gambar.

Cara: tempel satu prompt ke Gemini → simpan hasilnya `Gxx.png` (sesuai judul) → kumpulkan di satu folder → `python3 tools/jft_potong.py FOLDER_GRID FOLDER_HASIL` → `python3 tools/jft_gambar.py FOLDER_HASIL` → `python3 -I tools/jft-gambar-soal/pasang.py`.
Cek tiap hasil: 4 panel sama besar, tanpa teks/huruf, adegan cocok dengan soal. Kalau tidak, render ulang grid itu.

| Ronde | Grid |
|---|---|
| 1 | G79, G80 |
| 2 | G81, G82 |
| 3 | G83, G84 |
| 4 | G85, G86 |
| 5 | G87, G88 |
| 6 | G89, G90 |
| 7 | G91, G92 |
| 8 | G93, G94 |
| 9 | G95, G96 |
| 10 | G97, G98 |
| 11 | G99, G100 |
| 12 | G101, G102 |
| 13 | G103, G104 |
| 14 | G105, G106 |
| 15 | G107, G108 |
| 16 | G109, G110 |
| 17 | G111, G112 |
| 18 | G113, G114 |
| 19 | G115, G116 |
| 20 | G117, G118 |
| 21 | G119, G120 |
| 22 | G121, G122 |
| 23 | G123, G124 |
| 24 | G125, G126 |
| 25 | G127, G128 |
| 26 | G129, G130 |
| 27 | G131, G132 |
| 28 | G133, G134 |
| 29 | G135, G136 |
| 30 | G137, G138 |
| 31 | G139, G140 |
| 32 | G141, G142 |
| 33 | G143, G144 |
| 34 | G145, G146 |
| 35 | G147, G148 |
| 36 | G149, G150 |
| 37 | G151, G152 |
| 38 | G153, G154 |
| 39 | G155, G156 |
| 40 | G157, G158 |
| 41 | G159, G160 |
| 42 | G161, G162 |
| 43 | G163, G164 |
| 44 | G165, G166 |
| 45 | G167, G168 |
| 46 | G169, G170 |