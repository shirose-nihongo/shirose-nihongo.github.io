# Narasi reel 1: "Daijoubu desu" di kedai ramen

Satu suara cewek, ceria dan ekspresif, bukan nada iklan. Tag `[...]` untuk model eleven v3 ke atas; hapus kalau modelnya tidak mendukung.

## Tempel ke ElevenLabs

```text
[cheerful] 大丈夫です！ [disappointed] Gara-gara satu kata ini, chashu-ku hilang.

[excited] Pertama kali makan ramen di Jepang!

Kokinya nanya: チャーシュー、お付けしますか？ Mau pakai chashu?

[confident] Aku jawab: 大丈夫です！

Maksudku: oke, mau! Yang dia tangkap: nggak usah.

[shocked] Ramennya datang... lho, chashu-ku?!

Ulang, ulang!

[cheerful] Harusnya: はい、お願いします！ Artinya: iya, mau!

[happy] Nah, chashu-nya datang!

[curious] Kamu pernah salah ngomong apa di Jepang? Tulis di komentar!
```

## Waktu di video sekarang

| Detik | Adegan |
|---|---|
| 0,0-4,2 | Hook: 大丈夫です |
| 4,2-7,2 | Masuk kedai |
| 7,2-11,4 | Koki bertanya |
| 11,4-14,2 | Jawab 大丈夫です |
| 14,2-17,8 | Maksudku / yang dia tangkap |
| 17,8-21,0 | Ramen tanpa chashu |
| 21,0-22,0 | Ulang |
| 22,0-25,6 | はい、お願いします |
| 25,6-28,2 | Chashu datang |
| 28,2-31,4 | Pertanyaan ke penonton |

Panjang adegan akan disetel ulang mengikuti rekaman suara (`T` di `adegan.js`), jadi suara tidak perlu dipas-paskan.

## Render ulang

Salin `assets/logo-shirose.png` ke `logo.png`, pasang `npm i three@0.180` dan `@fontsource/m-plus-rounded-1c` (letakkan di `font/package`), lalu `node potret.mjs render 0 1`, lalu gabungkan `f/%05d.jpg` pada 30 fps dengan ffmpeg.

## Musik dan efek suara

`SHIROSE_OUT=/folder/hasil python3 suara.py` membuat `musik.wav`, `sfx.wav`, dan `campur.wav` (butuh `pasang.sh` dari skill `shirose-musik`). Waktunya mengikuti `T`; samakan dengan `adegan.js` kalau adegan disetel ulang. Hapus baris `gumam` setelah narasi masuk. Sampel alat musik: FluidR3 GM oleh Frank Wen (MIT).
