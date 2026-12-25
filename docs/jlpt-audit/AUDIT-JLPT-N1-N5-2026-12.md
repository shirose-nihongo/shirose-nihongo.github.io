# Audit JLPT N1–N5: kotoba, bunpou, dokkai, choukai — 24 Des 2026

Hanya audit, **belum ada soal yang diubah**.
Bank = semua full exam yang live (`jlpt/index.json`).
Pembanding = ujian asli **2021–2025** dari folder referensi pemilik. Teks soal asli tidak disalin ke repo.

## Kesimpulan (dari yang paling parah)

1. **文章の文法 tidak memakai bacaan**, di semua level. N1 hanya punya 8 soal unik.
2. **文の組み立て nyaris tanpa kalimat**, terutama N4 dan N5.
3. **Pengecoh 用法 tidak masuk akal**, bisa dijawab tanpa tahu katanya.
4. **Choukai N1–N4 terlalu pendek**, kira-kira 30–55% dari asli.
5. **Jumlah soal per bagian beda** di semua level.
6. **漢字読み punya pengecoh janggal** seperti しゆうへん.
7. **Kalimat 文法 dan 文脈規定 kependekan**, dialog hampir tidak ada.
8. **Dokkai N1 kurang panjang.** N2 diisi kalimat ulangan.

## Jumlah soal per paket (asli / bank)

| Bagian | N1 | N2 | N3 | N4 | N5 |
|---|---|---|---|---|---|
| 漢字読み | 6/6 | 5/5 | **8/7** | 7/7 | **7/8** |
| 表記 | — | 5/5 | 6/6 | **5/6** | **5/7** |
| 語形成 | — | **3/4** | — | — | — |
| 文脈規定 | 7/7 | **7/4** | **11/6** | **8/6** | **6/8** |
| 言い換え類義 | 6/6 | **5/4** | 5/5 | **4/5** | **3/6** |
| 用法 | 6/6 | **5/3** | 5/5 | **4/5** | — |
| 文法形式の判断 | 10/10 | 12/12 | **13/12** | **13/14** | **9/16** |
| 文の組み立て | 5/5 | **5/4** | **5/4** | **4/5** | **4/5** |
| 文章の文法 | **4/5** | **4/2** | **4/2** | **4/3** | **4/3** |
| 読解 | **22/21** | **20/17** | **16/13** | **8/9** | **5/7** |
| 聴解 | **30/31** | **30/31** | 28/28 | 28/28 | 24/24 |
| **Total** | 96/97 | **101/91** | **101/88** | 85/88 | **67/84** |

- Selisih 聴解 N1–N2 ada di 統合理解: asli 3 soal, bank 4.
- `RUBRIK-QC.md` dan `tools/jlpt_audit/audit.mjs` masih memakai angka lama untuk N2; perlu diperbarui.

## Kotoba (文字・語彙)

**漢字読み.** Banyak pengecoh berupa jawaban benar dengan ゃゅょ dibesarkan (しゅうへん → しゆうへん).
Jumlahnya: N1 35 soal, N2 17, N3 31, N4 32, N5 11. Di booklet asli yang dibaca (satu per level) tidak ada satu pun;
pengecoh asli bermain di vokal panjang, dakuten, atau kata lain yang memang ada.

**表記.** Umumnya baik. `n4 full-05` memakai 冩真 sebagai pengecoh 写真, padahal itu varian kanji yang sama.

**用法 (paling lemah).** Contoh pengecoh di bank:
「つかれた 犬が 電車を 食べました」(N4), 「雨を しゅうりして 外に 出ました」(N3), 「先生は雨をうながした」(N2).
Di asli, kalimat salahnya tetap wajar; yang keliru hanya pilihan katanya.

**Panjang kalimat** (median huruf Jepang, asli / bank):

| | 文脈規定 | 用法 | 言い換え | 文法形式 |
|---|---|---|---|---|
| N1 | 27 / 15 | 22 / 17 | 21 / 14 | 33 / 15 |
| N2 | 26 / 17 | 25 / 14 | 12 / 12 | — |
| N4 | — | — | — | 32 / 13 |

Angka asli dari satu booklet per level dengan sampel kecil (6–24 kalimat), jadi anggap perkiraan.

## Bunpou (文法)

**文法形式の判断.** Asli sering berupa percakapan atau situasi seperti （図書館で） atau （病院の受付で）.

| | N1 | N2 | N3 | N4 | N5 |
|---|---|---|---|---|---|
| Asli (satu sesi) | 2/10 | 2/12 | 5/13 | 5/13 | 4/9 |
| Bank (semua paket) | 27/300 | 0/240 | 1/240 | 8/280 | 9/320 |

**文の組み立て.** Asli selalu punya kalimat di sekitar kotak kosong.
Di bank, contoh N4: 「＿＿＿ ＿＿＿ ★＿＿＿ ＿＿＿。」 dengan potongan とても / ペンは / 書きやすいです / この.

| | N1 | N2 | N3 | N4 | N5 |
|---|---|---|---|---|---|
| Konteks < 10 huruf | 117/150 | 58/80 | 58/80 | 99/100 | 98/100 |
| Tanpa konteks sama sekali | 0 | 0 | 0 | 91/100 | 75/100 |

**文章の文法.** Asli: karangan (N5: dua karangan pendek) dengan 4 rumpang yang menguji kata sambung dan bentuk akhir kalimat.
Bank: kalimat lepas, mis. 「彼は子どもに甘い。（　）、妻はとてもきびしい。」 (N2).
Soal unik: N1 **8 dari 150** (tiap soal muncul 15–23 kali); N2–N5 tidak ada yang berulang.

## Dokkai (読解)

Total huruf bacaan dalam satu paket:

| Level | Asli | Bank | Booklet asli |
|---|---|---|---|
| N1 | ±5.700 | ±3.100 | 1 |
| N2 | 3.800–4.700 | ±4.200 | 3 |
| N3 | 1.500–2.350 | ±2.400 | 4 |
| N4 | ±800 | ±1.300 | 1 |
| N5 | ±650 | ±600 | 1 (dihitung manual dari gambar) |

- **Hanya N1 yang jelas kurang**, terutama di bacaan menengah dan panjang.
- **Koreksi:** versi sebelumnya menyebut N3, N4, N5 juga masih pendek. Itu keliru; angkanya berasal dari
  `benchmark.json` yang tahun sumbernya tidak tercatat.
- Angka N2–N4 diekstrak otomatis, jadi bisa meleset beberapa ratus huruf.
- **Kalimat diulang** untuk menambah panjang: 41 dari 180 bacaan N2 dan 19 dari 140 N3 terdeteksi otomatis
  (ada salah tangkap). Contoh: `n2 full-05` q54–55 dan q56–58.
- **Pengecoh N2 mudah dibuang** (mis. 「公共交通は必要ない」). Di asli pengecoh memakai kata dari teks dengan hubungan yang salah.
  Gaya pengecoh dokkai level lain belum dibandingkan.

## Choukai (聴解)

Panjang cerita, median huruf Jepang tanpa narasi (**asli / bank**, 3–7 sesi per level):

| Level | 課題理解 | ポイント理解 | 概要理解 | 統合理解 |
|---|---|---|---|---|
| N1 | 304 / 153 | 301 / 113 | 240 / 132 | 545 / 165 |
| N2 | 277 / 114 | 277 / 88 | 221 / 117 | 502 / 148 |
| N3 | 226 / 92 | 208 / 75 | 177 / 87 | — |
| N4 | 141 / 79 | 148 / 62 | — | — |
| N5 | 84 / 73 | 108 / 54 | — | — |

Cara asli mengecoh:

| Pola | Contoh di asli | Di bank kita |
|---|---|---|
| Semua pilihan adalah tugas yang dibahas; harus melacak siapa mengerjakan apa dan kapan | N2 12-2024 問題1-1番 | N3 `full-05`: satu koreksi langsung |
| Angka atau tempat diubah di tengah jalan | N4 7-2025 問題1-2番, N5 7-2025 問題1-4番 | N5 `full-05` 課題 sudah memakai ini |
| Rute dijelaskan lewat patokan bertingkat | N5 7-2025 問題1-6番 | jarang (N2: 4 dari 380 naskah) |
| Tiap pilihan diangkat lalu dibantah; jawaban tidak selalu di akhir | N2 12-2024 問題2-6番 | N2/N3: tebak → "bukan" → jawaban di akhir |
| Soal terakhir: 4 pilihan diperkenalkan, dua orang memilih **tanpa menyebut namanya**, minat awal dibatalkan dengan でも | N1 12-2024 問題5-2番, N2 12-2024 問題5-2番 | kata ciri langsung dicocokkan (N1, N2 `full-05`) |

### Contoh target 統合理解

Contoh buatan sendiri, bukan soal asli. Perlu ditinjau penutur asli.

> 市の文化センターの人が、春の講座を説明しています。
>
> **F2:** 春の講座は四つあります。一番の料理は土曜の午前で全八回。材料費がかかりますが、作ったものは持ち帰れます。二番の写真は日曜の午後、月二回で、外へ撮影に行くこともあります。カメラはご自分のものをお持ちください。三番のヨガは平日の夜と土曜の午前があり、休んだ分は別の日に振り替えられます。四番の陶芸は日曜の午前で全四回。道具はすべてお貸ししますが、作品が焼き上がるまで一か月かかります。
>
> **M:** 運動不足だから、体を動かすのがいいかな。
> **F:** いいんじゃない？残業があっても土曜に行けるし。
> **M:** それが、土曜の午前は子どものサッカーに付き合うことになったんだ。平日も今月から残業が多くて。
> **F:** じゃあ日曜ね。外を歩くやつなら運動になるよ。
> **M:** でも道具を買うところから始めるのはなあ。手ぶらで行けて、何か形に残ることがしたい。
> **F:** 私は土日ならいつでもいい。ただ、長く続ける自信がないから、早く終わるのがいいな。
> **M:** じゃあ、僕と同じのにする？
> **F:** うーん、すぐ持って帰れないのはつまらないな。食べるのも好きだし、八回ならなんとか。やっぱりこっちにする。
>
> 質問1　男の人はどの講座を選びますか。→ **4（陶芸）**
> 質問2　女の人はどの講座を選びますか。→ **1（料理）**

## Urutan perbaikan yang disarankan

1. **Perbaikan kecil, bisa sekaligus:** ganti 漢字読み しゆう dan kawan-kawan, ganti 冩真.
2. **文章の文法 semua level:** tulis bacaan baru dengan 4 rumpang.
3. **文の組み立て** (N4, N5 dulu) dan **用法** (semua level): tulis ulang.
4. **Choukai:** 統合理解 N1–N2 dulu, lalu 課題・ポイント.
5. **Samakan jumlah soal per bagian**, terutama N2, N3, N5.
6. **Dokkai:** panjangkan N1, bersihkan ulangan N2–N3.

Pakai file versi baru dan folder audio baru supaya riwayat siswa tetap cocok (`LAPORAN-AWAL.md` §8).

## Belum dicek

- Kebenaran kunci jawaban satu per satu dan kealamian bahasanya.
- Audio tidak didengarkan (kecepatan, jeda, suara).
- Kesesuaian kosakata dan kanji dengan level. Tool repo memberi banyak tanda, tapi daftar kanjinya terlalu ketat
  (mis. 駅 dan 花 ditandai di atas N5), jadi tidak dipakai di sini.
- Contoh soal bank kebanyakan dari `full-05`; hitungan angka memakai semua paket.
- Tidak semua 40 sesi asli dibaca: banyak booklet berupa gambar.
