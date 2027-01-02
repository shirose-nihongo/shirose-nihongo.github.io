# Prompt Agen 1: kedatangan di Jepang

## Baca dulu
`git fetch origin claude/fervent-tesla-acsjzm && git merge --no-edit FETCH_HEAD`, lalu `docs/KOORDINASI-DUNIA.md`, `js/dunia-bandara.js`, `js/dunia-komik.js`, `js/dunia-awal.js`.

## Tujuan
Satu cerita nyambung dari dalam pesawat sampai kamar di Sendagi. Tidak ada lompat ke menu di tengah jalan. Bentuk: 3D, atau 2D tampak atas / ilustrasi. Ini game sekaligus pelajaran: tiap adegan punya dialog Jepang (furigana + arti), 3–6 kosakata, dan aturan bila ada. Kosakata yang sudah ditemui bisa dibuka lagi. Suara ikut cara yang sudah ada (`dunia-suara.js`).

## Adegan (urutan wajib)

### 1. Dalam pesawat (interior baru)
Karakter duduk di kursi dekat jendela. Pramugari mengumumkan pendaratan.
- Dialog: 「まもなく羽田空港[はねだくうこう]に着陸[ちゃくりく]します。」 = Sebentar lagi mendarat di Haneda.
- Kosakata: 飛行機（ひこうき）= pesawat; 座席（ざせき）= kursi; 窓（まど）= jendela; 着陸（ちゃくりく）= mendarat; シートベルト = sabuk pengaman
- Aturan: pakai sabuk sampai lampu tanda padam; jangan berdiri saat pesawat masih bergerak.
- Aksi: ketuk sabuk, lihat jendela, ambil tas.

### 2. Keluar pesawat dan lorong
Jalan lewat garbarata lalu lorong panjang bandara, ikuti papan petunjuk.
- Dialog: 「足元[あしもと]にご注意[ちゅうい]ください。」 = Perhatikan langkah Anda.
- Kosakata: 出口（でぐち）= pintu keluar; 到着（とうちゃく）= kedatangan; 通路（つうろ）= lorong; 案内（あんない）= petunjuk

### 3. Imigrasi (bandara luas)
Antre, paspor, sidik jari dan foto, tanya jawab. Mini game yang ada sekarang (QR, jari) boleh dipakai ulang di ruang yang baru.
- Dialog: 「パスポートをお願[ねが]いします。」「日本[にほん]に来[き]た目的[もくてき]は何[なん]ですか。」
- Kosakata: 入国審査（にゅうこくしんさ）= pemeriksaan imigrasi; 旅券（りょけん）= paspor; 指紋（しもん）= sidik jari; 目的（もくてき）= tujuan

### 4. Loket cetak Zairyu Card
Petugas mencetak kartu (animasi mesin), lalu kartu diperlihatkan besar: nama, kewarganegaraan, status 特定技能1号. Tiap kolom bisa diketuk untuk arti. Beri tanda みほん (contoh).
- Dialog: 「在留[ざいりゅう]カードです。いつも持[も]っていてください。」 = Ini kartu izin tinggal. Selalu bawa.
- Kosakata: 氏名（しめい）= nama; 国籍（こくせき）= kewarganegaraan; 在留資格（ざいりゅうしかく）= status tinggal; 在留期間（ざいりゅうきかん）= masa tinggal
- Aturan: kartu wajib selalu dibawa; jangan dipinjamkan.

### 5. Ambil bagasi (BUAT ULANG, yang lama dihapus)
Ban berjalan sungguhan dengan koper bergerak. Cari koper lewat deskripsi Jepang (warna + ukuran + tanda), angkat ke troli.
- Kosakata: 手荷物（てにもつ）= bagasi; 青い（あおい）= biru; 赤い（あかい）= merah; 大きい（おおきい）= besar; 小さい（ちいさい）= kecil

### 6. Bea cukai
- Dialog: 「申告[しんこく]するものはありますか。」
- Aturan: daging dan olahannya tidak boleh dibawa masuk tanpa sertifikat karantina.

### 7. Dijemput TSK
Kak Nisa memegang papan nama. Perkenalan.
- Dialog: 「登録支援機関[とうろくしえんきかん]の者[もの]です。お待[ま]ちしていました。」
- Kosakata: 出迎え（でむかえ）= penjemputan; 荷物（にもつ）= barang; 車（くるま）= mobil

### 8. LANGSUNG cutscene di dalam mobil
Sudut pandang penumpang: dasbor, Kak Nisa menyetir, pemandangan bergerak di jendela. Bukan peta dengan pin. Minimal 5 panel: sabuk → jalur kiri → Tokyo Tower → konbini dan stasiun → sampai Sendagi. Di tiap panel Kak Nisa mengenalkan satu hal hidup di Jepang.
- Aturan: kendaraan di jalur kiri; sabuk juga di kursi belakang; pilah sampah sesuai hari.

### 9. Sampai Sendagi
Turun dari mobil, karakter **berjalan sendiri** ke depan Shirose House. Keliling kamar (`TUR` yang ada).

### 10. Tur tombol
Sorot satu per satu, pemain harus mencobanya: jalan, tombol aksi, 📖 Kata, 🎧 Immerse, 🎬 Mode, 📱 HP, 📸 Selfie, peta kecil.

### 11. Tur tempat
Tampilan gaya Immerse: kamera menjauh, menyorot satu per satu dengan label Jepang + arti: Shirose House, Shirose Mart, Klinik, Akademi, Perpustakaan, Kuil, Kafe, Bar Shirose, Halte Bus.

### 12. Cara pindah tempat
Ke atas = Sudou Kouen (須藤公園), ke samping = Nezu (根津), atau naik bus. Pemain mencoba salah satu.

### 13. BARU SEKARANG 4 pilihan tujuan
Kerja SSW, belajar bahasa, JFT, hidup sehari-hari (`TUJUAN`). Hapus pertanyaan di awal untuk pemain baru (`dunia-awal.js`).

## Tambahan
- Lobi SSW Penerbangan jangan di bandara Haneda. Bikin `pulau-penerbangan` dari Pelabuhan SSW (pakai `pulau()` di `js/dunia.js`).
- Tiap cutscene ada tombol Lewati; kemajuan tersimpan, bisa diulang.

## Selesai bila
- Dimainkan dari awal sampai pilihan tujuan di browser 390px tanpa error.
- `tools/test-dunia-bandara.mjs` diperbarui untuk alur baru (catatan: sudah gagal di `main` sebelum perubahan ini).
