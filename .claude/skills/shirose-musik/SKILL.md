---
name: shirose-musik
description: Membuat musik latar, efek suara (SFX), dan suara suasana untuk Shirose Nihongo dengan rekaman alat musik gratis (FluidR3, lisensi MIT) yang dirender sendiri, tanpa layanan berbayar. Pakai saat diminta lagu, BGM, musik lobby/belajar/game/maps/bos, SFX flashcard/ujian/dunia, suasana (hujan, jangkrik, ombak), atau saat mengubah lagu yang sudah ada.
---

# shirose-musik: gubah dan render musik Shirose

Lagu ditulis sebagai akor + melodi di Python, dimainkan FluidSynth dengan sampel FluidR3 GM, lalu di-mixing dengan numpy. Hasilnya MP3 yang bisa diulang tanpa putus.

## Aturan

1. **Jangan pakai ElevenLabs atau layanan berbayar lain** kecuali pemilik web menyuruh. Bilang dulu sebelum memakai kredit.
2. **Kirim contoh MP3 dulu**, tunggu dia bilang cocok, baru pasang di web.
3. Melodi **digubah**, bukan nada acak, dan bukan tiruan lagu yang sudah ada.
4. Claude tidak bisa mendengar. Laporkan hasil cek angka apa adanya, dan jangan bilang lagunya enak sebelum pemilik web mendengarnya.

## Selera

| Dipakai untuk | Rasa | Tempo | Alat |
|---|---|---|---|
| Lobby, belajar | mellow, tenang, tidak mengganggu | 64–84 | piano lembut, koto, gitar nilon, shakuhachi, bass kayu, drum pelan atau tanpa drum |
| Game | seru, energi penuh sejak detik pertama | 138–156 | shamisen, suling, slap/synth bass, taiko, drum |
| Bos | gelap, berat, cepat | 165–175 | taiko, shamisen rendah, senar, suling |
| Maps siang / malam | hangat dan ringan / sendu dan jarang | 96 / 68 | koto + suling / shakuhachi + koto |
| Kamar | nyaman | 84 | marimba, gitar nilon |
| Pasar, pulau SSW, shop | riang, cerah, groovy | 108–126 | shamisen, gitar, slap bass, piano |
| Game mikir, jelajah (Cerita, Peta Wisata, Budaya) | penasaran / hangat | 104 / 92 | marimba + pizzicato / gitar + suling |
| Ujian, choukai, kaiwa, mensetsu, game Dengar, guru, landing | tanpa musik | | |

Musik belajar tidak dipasang di maps Shirose; maps punya lagunya sendiri. Suara benar/salah hanya untuk latihan: di ujian, SFX tidak boleh membocorkan jawaban. Musik harus berhenti atau mengecil saat audio choukai atau suara kosakata diputar.

## Cara pakai

```bash
bash .claude/skills/shirose-musik/scripts/pasang.sh
```

Lalu dari folder `scripts/`, dengan `SHIROSE_OUT` menunjuk ke folder hasil di luar repo (scratchpad):

```bash
SHIROSE_OUT=/path/hasil python3 lagu.py belajar1
```

- `lagu.py <nama>`: `belajar1` `belajar2` `belajar3` `game1` `game2` `sendagi_siang` `sendagi_malam` `kamar` `bos_oni` `pasar` `pulau` `duel_npc` `game_mikir` `shop` `jelajah`; tempat di Dunia: `haneda` `asakusa` `asakusa_malam` `tokyotower` `kota_malam` `akihabara` `shibuya` `shinjuku` `taman` `sekolah` `kafe` `konbini`
- `sfx.py <paket>`: `belajar` (flashcard dan ujian), `dunia` (maps, game, bos), `tambahan` (peti hadiah, tulis huruf, buku, achievement, perahu), `suasana` (musim, malam, laut, hujan), `tempat` (bus, kereta, bandara, taksi, omikuji, dll.), `suasana-tempat` (bandara, kota, asakusa, akihabara, ramai, air, shibuya)
- `cek.py <nama...>`: cek sambungan, keseimbangan, dan suara pecah; tanpa nama hanya mengecek nada tiap alat

Satu proses merender satu lagu dalam kurang dari satu menit, jadi jalankan beberapa sekaligus dengan `&` dan `wait`.

## Menulis lagu baru

Salin fungsi yang rasanya paling dekat di `lagu.py`, lalu ganti akor dan melodinya.

- `chords("Cmaj7 D Bm7 Dm7,G7")`: satu kata per birama, koma membagi birama jadi dua. Jenis akor ada di `Q` dalam `mesin.py`.
- `mel("E5:1.5 G5:.5 B5:2 | r:4")`: `nada:ketukan`, `r` = diam, `|` = birama baru. Tiap birama wajib 4 ketukan; kalau tidak, script berhenti dan menyebut biramanya.
- `cek("a", melodi, chords(A))` mencetak nada panjang yang berpotensi sumbang. Perbaiki sampai tidak ada yang tercetak.
- `s.add(ALAT, not, gain_dB, vel=, pan=, rev=, lp=, hp=)`: tiap alat disamakan kerasnya dulu, jadi `gain` langsung menentukan keseimbangan. Melodi sekitar -15 sampai -18, pengiring -20 sampai -25, latar -28 ke bawah.
- `s.mix(target)`: -21 untuk belajar, -19 untuk maps, -16 untuk game.
- Lagu 32 birama A A B A: pakai `susun(bpm, akorA, akorB, melodiA, melodiB)` dengan pembantu `bas`, `genjreng`, `petikan`, `alas`; contoh paling pendek: `konbini`.
- Beri variasi: pola A A B A atau A A C B C, dan ganti alat melodi di bagian B.

Melodi yang mudah diingat memakai motif pendek yang diulang dengan akhir berbeda, dan memberi jeda di akhir frasa.

## Sebelum dikirim

1. Tidak ada keluaran `cek` dari render.
2. `cek.py`: `mentok` 0%, dan `sambungan` jauh di bawah lompatan maksimum lagunya.
3. SFX juga dikirim sebagai satu file berurutan plus daftar namanya, supaya gampang didengar di HP.

## Lisensi

FluidR3 GM oleh Frank Wen, lisensi MIT (`/usr/share/doc/fluid-soundfont-gm/copyright`). Hasil render boleh dipakai komersial. File `.sf2` (148 MB) jangan dimasukkan ke repo. Kredit yang disarankan: "Instrument samples: FluidR3 GM by Frank Wen (MIT)". Suara suasana dan efek derau dibuat dari nol oleh kode.

## Terpasang di web
Lagu ada di `assets/musik/*.mp3`, SFX di `assets/musik/sfx/<nama>.mp3` (jangan di `audio/`: folder itu dialihkan ke R2). Pemutarnya `js/musik.js`:
`LAGU` = daftar lagu, `HALAMAN` = halaman mana memakai lagu apa (null = hening), `window.Musik?.sfx("nama")` = bunyikan SFX.
Setelah menambah file atau panggilan, jalankan `node tools/test-musik.mjs`. Lagu yang diganti isinya harus memakai nama file baru, karena browser menyimpan yang lama.
Peta Dunia: tabel `PETA` di `js/musik.js` = tempat → lagu siang, lagu malam, suasana (`assets/musik/suasana/`), dan bahan lantai untuk langkah kaki. **Tempat baru cukup ditambah satu baris di situ**; tanpa baris, tempat itu dianggap ruangan (lagu `kamar`).
Di `js/dunia.js`: `TIBA` = bunyi khas saat tiba, `BUNYI` = bunyi benda yang dilihat (dicocokkan dengan labelnya), `bunyiPindah` = bus/kereta/perahu/pintu.
Gaya musik lain di menu ☰ Dunia dan mode hemat data tetap memakai musik buatan kode. Belum dipasang: suasana hujan, serta SFX pedang/pukulan/jurus, buka kunci, dan hitung mundur.
