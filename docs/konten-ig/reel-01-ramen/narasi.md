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

## Suara dan waktu

Suara: **Cahaya** (ElevenLabs `iWydkXKoiVtvdn4vLKp9`, eleven_v4, satu take, 236 kredit), dipilih pemilik akun. Durasi 32,4 detik; video 33,2 detik.

| Mulai | Kalimat |
|---|---|
| 0,00 | 大丈夫です！ |
| 1,45 | Gara-gara satu kata ini, chashu-ku hilang. |
| 5,40 | Pertama kali makan ramen di Jepang! |
| 7,60 | Kokinya nanya: チャーシュー、お付けしますか？ |
| 10,80 | Mau pakai chashu? |
| 12,05 | Aku jawab: 大丈夫です！ |
| 14,15 | Maksudku: oke, mau! |
| 16,30 | Yang dia tangkap: nggak usah. |
| 18,85 | Ramennya datang... lho, chashu-ku?! |
| 21,70 | Ulang, ulang! |
| 22,60 | Harusnya: はい、お願いします！ |
| 25,20 | Artinya: iya, mau! |
| 27,40 | Nah, chashu-nya datang! |
| 29,40 | Kamu pernah salah ngomong apa di Jepang? |
| 31,40 | Tulis di komentar! |

Waktu adegan ada di `T` (`adegan.js`), gerak mulut di `mulut.js` (kerasnya suara per frame).

## Render ulang

Salin `assets/logo-shirose.png` ke `logo.png`, pasang `npm i three@0.180` dan `@fontsource/m-plus-rounded-1c` (letakkan di `font/package`), lalu `node potret.mjs render 0 1`, lalu gabungkan `f/%05d.jpg` pada 30 fps dengan ffmpeg.

## Musik dan efek suara

`SHIROSE_OUT=/folder/hasil python3 suara.py narasi.mp3` membuat `musik.wav`, `sfx.wav`, dan `campur.wav` (butuh `pasang.sh` dari skill `shirose-musik`). Waktunya mengikuti `T`; samakan dengan `adegan.js` kalau adegan disetel ulang. Tanpa MP3 narasi, hasilnya musik dan efek saja. Sampel alat musik: FluidR3 GM oleh Frank Wen (MIT).
