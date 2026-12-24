# Audit ulang Choukai & Dokkai (N2 utama, N3 pembanding) — 24 Des 2026

Hanya audit, **belum ada soal yang diubah**. Diukur dari 20 full exam yang live (`jlpt/index.json`).
Angka "asli" diambil dari `benchmark.json` (audit 20 Nov: N2 dari 30 paket, N3 29 paket, hasil ekspor workbook
soal asli yang tidak disimpan di repo). Workbook itu tidak saya buka hari ini.

## Kesimpulan

- **Choukai belum berubah sejak audit 20 Nov.** Ini sumber utama rasa "bukan soal ujian".
- **Dokkai N2 sudah cukup panjang** (median 536 karakter, asli 432), tapi sebagian dipanjangkan dengan kalimat
  ulangan, soalnya kurang, dan pengecohnya mudah dibuang. **N3 masih pendek** (229, asli 360).

## Choukai: panjang dialog (median karakter)

| Tipe | N2 kita | N2 asli | N3 kita | N3 asli |
|---|---|---|---|---|
| 課題理解 | 114 | 266 | 92 | 213 |
| ポイント理解 | 88 | 264 | 75 | 213 |
| 概要理解 | 117 | 229 | 87 | 189 |
| 統合理解 | 149 | 407 | — | — |

## Choukai N2: masalah isi (contoh dari `full-05.v2`)

| Tipe | Masalah | Contoh |
|---|---|---|
| 課題理解 | Sebagian pilihan tidak pernah disebut di audio | q62: "latihan presentasi" tidak pernah dibahas |
| ポイント理解 | Pola tetap: tebak → "bukan" → jawaban di kalimat terakhir | q66, q68, q70, q71 |
| 概要理解 | Pengecoh tidak dibangun dari detail ceramah | q75: "perlunya belajar bahasa Jepang" tidak disinggung |
| 即時応答 | Pengecoh mengulang kata kunci dan jelas ngawur; 11 soal, asli 12 | q84 "名前はありません", q86 "駅に引っ越すよ" |
| 統合理解 1–2番 | Ada pilihan yang tidak pernah dibahas | q88 "tetap di tempat sekarang", q89 "masakan China" |
| 統合理解 3番 | 1 ciri per pilihan + 1 kebutuhan per orang = tinggal cocokkan kata | q90: "baterai" → model baterai, "foto" → model kamera |

Tipe yang kamu sebut, dari 380 naskah N2 unik (tanpa 即時応答, pencarian kata kunci):
rute/perjalanan **4**, kelas/kursus **16**, hobi/klub **10**.

Format layar sudah benar: pilihan 概要・即時・統合1–2 tidak dicetak.
Pendapat, belum diuji dengar: suara VOICEVOX terdengar seperti karakter, beda dengan narator ujian.

## Dokkai N2

1. **Kalimat diulang untuk menambah panjang.** 41 dari 180 bacaan punya pasangan kalimat yang sangat mirip
   (N3: 19 dari 140). Deteksinya otomatis dan ada salah tangkap (mis. daftar ・), tapi banyak yang nyata:
   - 「期間を延ばせば…待ち時間はさらに長くなってしまう。」 lalu 「貸出期間を長くすれば…待ち時間がさらに長くなってしまう。」
   - `full-05` q56–58: dua contoh 「ある会社では…」 berurutan; q54–55: keuntungan "bisa pilih waktu belanja" ditulis dua kali.
2. **Soal kurang: 17 per paket, asli ±20–21.** Kurang 1 短文 (4, asli 5) dan 1 中文 (2, asli 3).
3. **Pengecoh bisa dibuang tanpa membaca.** 「公共交通は必要ない」, 「大きな店が増える」, 「リーダーがいないから」.
4. **情報検索** harusnya kedua soal menggabungkan beberapa syarat; q60 hanya "mana yang benar".

## Jenis pengecoh untuk penulisan ulang

Dari riset web agent `tim-riset`. **Sebagian besar opini situs persiapan, bukan data ujian** (keyakinan rendah–sedang);
halamannya dibaca lewat ringkasan alat, belum saya cek sendiri.

| Mondai | Pengecoh yang dipakai | Sumber |
|---|---|---|
| 課題理解 | sudah dikerjakan; bukan langkah pertama (その前に); dibatalkan (〜じゃなくて) | [a][b][c] |
| ポイント理解 | koreksi (やっぱり); fakta benar tapi bukan sebabnya | [b][c] |
| 概要理解 | contoh dianggap inti; hanya satu sisi | [b][c] |
| 即時応答 | mengulang kata; peran terbalik; kala atau positif/negatif salah | [d][b][a] |
| 統合理解 | hanya memenuhi sebagian syarat; penolakan terlewat | [c][a] |
| 読解 | contoh disamarkan jadi alasan; salah paragraf; pendapat A ditempel ke B; pendapat orang lain dijadikan pendapat penulis | [e][f][g] |

Tidak ketemu: data topik yang sering keluar dan pola khusus soal rute. Isi video YouTube tidak bisa dibuka;
kanal yang bisa kamu cek sendiri: [Midori Nakata](https://www.youtube.com/playlist?list=PLPPhAQRBmqPUQrmFLAwp5Uypqq27C_m9d),
[JLPT ListenUp](https://www.youtube.com/watch?v=DhGmOcj8VJo).

[a]: https://www.jlptpracticetest.com/n2/listening
[b]: https://jpnotes.dev/n2-listening/
[c]: https://kanjijo.com/blog/jlpt-listening-section.html
[d]: https://nihongojouzu.jp/guide/n2-listening
[e]: https://rakuyomi.net/en/reading/n2
[f]: https://panduan-jepang.com/ja/blog/strategi-dokkai-jlpt-n2-n1
[g]: https://yomimaru.app/learn/jlpt-n2-reading-strategies

## Contoh target 統合理解 3番

Contoh buatan sendiri, bukan soal asli. Perlu ditinjau penutur asli.

> 市の文化センターの人が、春の講座を説明しています。
>
> **F2:** 春の講座は四つあります。一番の料理は土曜の午前で全八回。材料費がかかりますが、作ったものは持ち帰れます。二番の写真は日曜の午後、月二回で、外へ撮影に行くこともあります。カメラはご自分のものをお持ちください。三番のヨガは平日の夜と土曜の午前があり、休んだ分は別の日に振り替えられます。四番の陶芸は日曜の午前で全四回。道具はすべてお貸ししますが、作品が焼き上がるまで一か月かかります。
>
> **M:** 運動不足だから、ヨガがいいかな。
> **F:** いいんじゃない？残業があっても土曜に行けるし。
> **M:** それが、土曜の午前は子どものサッカーに付き合うことになったんだ。平日も今月から残業が多くて。
> **F:** じゃあ日曜ね。写真なら歩くから運動になるよ。
> **M:** でもカメラを買うところから始めるのはなあ。道具を買わないで、何か形に残ることがしたい。
> **F:** 私は土日ならいつでもいい。ただ、長く続ける自信がないから、短いのがいいな。
> **M:** じゃあ、僕と同じのにする？
> **F:** うーん、すぐ持って帰れないのはつまらないな。食べるのも好きだし、八回ならなんとか。やっぱりこっちにする。
>
> 質問1　男の人はどの講座を選びますか。→ **4（陶芸）**
> 質問2　女の人はどの講座を選びますか。→ **1（料理）**

Bedanya: tiap pilihan punya 3–4 ciri, syaratnya lebih dari satu, ada jawaban umpan yang dibatalkan.

## Urutan perbaikan yang disarankan

1. 統合理解 (paling sedikit, dampak paling terasa).
2. 課題・ポイント: panjang ±250, keempat pilihan muncul di audio, tambah situasi rute, kelas, dan hobi.
3. 即時応答: pengecoh halus (waktu, pelaku, keigo) dan soal ke-12.
4. Dokkai: buang kalimat ulangan, tambah 4 soal per paket, ganti pengecoh.

Pakai file versi baru (mis. `.v3.json`) dan folder audio baru supaya riwayat siswa tetap cocok
(lihat `LAPORAN-AWAL.md` §8).

## Belum bisa dicek

- Teks soal asli tidak dibuka kali ini: jlpt.jp sedang maintenance, dan folder Downloads di laptop
  tidak bisa diakses dari sesi cloud.
- Audio tidak didengarkan.
- Contoh soal dibaca dari `full-05` (naskah 3番: 4 dari 20). Di paket lain hanya angka panjang dan
  pengulangan yang diukur.
