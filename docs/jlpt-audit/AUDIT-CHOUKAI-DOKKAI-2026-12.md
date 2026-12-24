# Audit Choukai & Dokkai N1–N5 — 24 Des 2026

Hanya audit, **belum ada soal yang diubah**. Bank = semua full exam yang live (`jlpt/index.json`).
Pembanding = soal ujian asli 2022–2025 dari folder referensi pemilik (tidak disimpan di repo, teksnya tidak disalin ke sini).

## Kesimpulan

1. **Choukai N1–N4 terlalu pendek**, kira-kira 30–55% dari asli. N5 課題理解 sudah pas.
2. **Pengecoh choukai terlalu langsung.** Di asli, pembicara memakai parafrase dan berubah pikiran.
3. **Dokkai N1, N3, N4, N5 masih pendek.** N2 sudah panjang, tapi sebagian diisi kalimat ulangan.
4. **Jumlah soal ada yang tidak sama** dengan ujian sekarang (lihat tabel).

## Panjang cerita choukai (median karakter Jepang, tanpa narasi)

Ditulis **asli / bank**. Diukur dengan cara yang sama untuk keduanya.

| Level | 課題理解 | ポイント理解 | 概要理解 | 統合理解 |
|---|---|---|---|---|
| N1 | 305 / 153 | 301 / 113 | 243 / 132 | 545 / 165 |
| N2 | 279 / 114 | 277 / 88 | 221 / 117 | 502 / 148 |
| N3 | 226 / 92 | 195 / 75 | 184 / 87 | — |
| N4 | 141 / 79 | 149 / 62 | — | — |
| N5 | 84 / 73 | 108 / 54 | — | — |

Sesi asli yang terbaca: N1 3, N2 4, N3 2, N4 3, N5 3.

## Jumlah soal per paket (asli → bank)

| Level | Choukai asli | Choukai bank | 読解 asli | 読解 bank |
|---|---|---|---|---|
| N1 | 5·6·5·11·**3** | 統合 **4** | 22 | 21 |
| N2 | 5·6·5·11·**3** | 統合 **4** | **20** | **17** |
| N3 | 6·6·3·4·9 | sama | **16** | **13** |
| N4 | 8·7·5·8 | sama | 8 | 9 |
| N5 | 7·6·5·6 | sama | 5 | 7 |

Susunan 読解 asli: N1 短文4·中文8·長文3·統合2·主張3·情報2; N2 短文5·中文8 (4 bacaan × 2)·統合2·主張3·情報2;
N3 短文4·中文6·長文4·情報2; N4 短文3·中文3·情報2; N5 短文2·中文2·情報1.
Jumlah 読解 diambil dari satu kunci jawaban per level (N2: tiga sesi).

`RUBRIK-QC.md` dan `tools/jlpt_audit/audit.mjs` masih menargetkan 即時 12 dan 統合 4 untuk N2; itu perlu diperbarui.

## Cara asli mengecoh (choukai)

Sesi dan nomor disebut supaya bisa dicek sendiri.

| Pola | Contoh di asli | Di bank kita |
|---|---|---|
| Semua pilihan adalah tugas yang dibahas; harus melacak siapa mengerjakan apa dan kapan | N2 12-2024 問題1-1番 | N3 `full-05`: satu koreksi langsung |
| Angka atau tempat diubah di tengah jalan | N4 7-2025 問題1-2番 (jumlah), N5 7-2025 問題1-4番 (pintu stasiun) | N5 `full-05` 課題 sudah memakai ini |
| Rute dijelaskan lewat patokan bertingkat | N5 7-2025 問題1-6番 | jarang (N2: 4 dari 380 naskah) |
| Tiap pilihan diangkat lalu dibantah; jawaban tidak selalu di akhir | N2 12-2024 問題2-6番 | N2/N3: tebak → "bukan" → jawaban di akhir |
| Soal terakhir: 4 pilihan diperkenalkan, lalu dua orang memilih **tanpa menyebut namanya** (parafrase), minat awal dibatalkan dengan でも, tebakan lawan bicara salah | N1 12-2024 問題5-2番, N2 12-2024 問題5-2番 | kata ciri langsung dicocokkan (N1, N2 `full-05`) |

## Dokkai

Median panjang bacaan unik (bank) dibanding median asli dari audit 20 Nov (`benchmark.json`):

| Level | Bank | Asli |
|---|---|---|
| N1 | 181 | 短文 ±250, 中文 ±700 (`JLPT-STANDAR-BACAAN.md`) |
| N2 | 536 | 432 |
| N3 | 229 | 360 |
| N4 | 143 | 270 |
| N5 | 90 | 158 |

- **Kalimat diulang** untuk menambah panjang: 41 dari 180 bacaan N2 dan 19 dari 140 N3 terdeteksi otomatis
  (ada salah tangkap). Contoh: `n2 full-05` q54–55 dan q56–58.
- **Pengecoh N2 mudah dibuang** (mis. 「公共交通は必要ない」, 「大きな店が増える」). Di asli N2 7-2023 pengecoh memakai
  kata dari teks dengan hubungan yang salah.
- Gaya pengecoh dokkai baru dibaca untuk N2. Untuk level lain baru diukur panjang dan jumlahnya.

## Contoh target 統合理解 (soal terakhir)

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

1. Soal terakhir 統合理解 N1–N2: tulis ulang dengan pola di atas, sekalian jadikan 3 soal.
2. 課題・ポイント N1–N4 dan ポイント N5: panjangkan ke angka tabel, semua pilihan muncul di audio.
3. Dokkai N2 (buang ulangan, tambah 3 soal) dan N3 (panjangkan, tambah 3 soal).
4. Dokkai N1, N4, N5: panjangkan.

Pakai file versi baru dan folder audio baru supaya riwayat siswa tetap cocok (`LAPORAN-AWAL.md` §8).

## Belum dicek

- Audio tidak didengarkan (kecepatan, jeda, suara).
- Contoh soal bank dibaca dari satu paket per level (`full-05`).
- Booklet soal N1, N4, N5 berupa gambar, jadi teks dokkai aslinya belum dibaca.
