# Prompt Agen 2: kerja sambilan di Sendagi + misi harian bercerita

## Baca dulu
`git fetch origin claude/fervent-tesla-acsjzm && git merge --no-edit FETCH_HEAD`, lalu `docs/KOORDINASI-DUNIA.md`, `js/main-maid.js`, `js/dunia-hati.js` (shift konbini `SHIFT`, gaji), `js/dunia-belanja.js` (`RAK`: menu dan harga, pakai ini).

## Aturan semua pekerjaan
- Tiap pekerjaan **3 hari kerja** lalu tamat (dapat sertifikat dan gaji). Hari 2 terbuka setelah hari 1.
- Game DAN pelajaran. Tiap hari: briefing atasan → kartu kosakata (Jepang + baca + arti) → aturan (Jepang + arti) → kerja dengan animasi tiap aksi → kuis 3 soal → rapor dan gaji.
- Tiap aksi (ambil, tuang, masak, antar, bayar) harus terlihat gerakannya. Jalan di 2D dan 3D; perangkat tanpa WebGL tetap bisa tamat.
- Pelanggan bicara Jepang dengan suara; salah jawab boleh ulang.
- Salam dasar semua tempat: いらっしゃいませ = selamat datang; かしこまりました = baik, dimengerti; 少々お待ちください（しょうしょうおまちください）= mohon tunggu; お待たせしました（おまたせしました）= maaf menunggu; ありがとうございました = terima kasih; お疲れ様でした（おつかれさまでした）= terima kasih atas kerjanya.

## 1. Maid café (HANYA karakter cewek; karakter cowok diberi tahu dengan sopan)
Seragam maid dipakai saat kerja. Alur pelayanan sudah ada di `main-maid.js` (di sana pemain jadi tamu): sekarang pemain jadi pelayan.
- Kosakata: ご主人様（ごしゅじんさま）= tuan; お嬢様（おじょうさま）= nona; 注文（ちゅうもん）= pesanan; 席（せき）= kursi; 会計（かいけい）= pembayaran; 写真（しゃしん）= foto; 盆（ぼん）= nampan
- Aturan: salam お帰りなさいませ; tamu tidak boleh menyentuh pelayan; foto hanya sesuai aturan toko; jangan memberi kontak pribadi; cuci tangan sebelum menyentuh makanan.
- **Hari 1** Sambut dan antar: ganti seragam, latih お帰りなさいませ, antar ke meja, terima pesanan dari menu `RAK.maid`, ulangi pesanan.
- **Hari 2** Dapur: masak omurice (pecah telur, kocok, goreng, bungkus nasi), gambar saus tomat sesuai permintaan, bikin kopi dan melon soda, antar dengan nampan.
- **Hari 3** Shift penuh: 3 meja sekaligus, mantra, foto bareng, kasir (hitung yen), antar tamu pulang 行ってらっしゃいませ.

## 2. Barista kafe
- Kosakata: 豆（まめ）= biji kopi; 牛乳（ぎゅうにゅう）= susu; 氷（こおり）= es; 砂糖（さとう）= gula; 持ち帰り（もちかえり）= dibawa pulang; 店内（てんない）= makan di sini
- Aturan: tanya 店内でお召し上がりですか; bersihkan ujung uap setelah dipakai; cangkir panas dipegang gagangnya.
- **Hari 1** Terima pesanan (`RAK.kafe`), ukuran S/M, panas atau dingin.
- **Hari 2** Giling, ekstrak, panaskan susu, tuang sesuai resep.
- **Hari 3** Antrean jam sibuk, takeaway dan makan di tempat, kasir.

## 3. Konbini (Shirose Mart)
- Kosakata: 温める（あたためる）= menghangatkan; 袋（ふくろ）= kantong; お箸（おはし）= sumpit; お釣り（おつり）= kembalian; 賞味期限（しょうみきげん）= batas enak dikonsumsi; 品出し（しなだし）= isi rak; 年齢確認（ねんれいかくにん）= cek umur
- Aturan: alkohol dan rokok wajib cek umur (20 tahun); barang lama diletakkan di depan; hitung kembalian di depan pelanggan.
- **Hari 1** Salam dan kasir: pindai, sebut total, kembalian.
- **Hari 2** Isi rak (yang lama di depan), cek tanggal, hangatkan bento, bersihkan lantai.
- **Hari 3** Shift penuh: antrean, fotokopi, toilet di mana, cek umur, pembayaran paket. Pakai dan kembangkan `SHIFT`.

## 4. Ramen
- Kosakata: 麺（めん）= mi; 湯切り（ゆぎり）= meniriskan mi; 具（ぐ）= isian; 大盛り（おおもり）= porsi besar; 食券（しょっけん）= tiket makan; 皿洗い（さらあらい）= cuci piring
- Aturan: rambut ditutup, cuci tangan; air mendidih: umumkan 熱いので気をつけて; alat mentah dan matang dipisah.
- **Hari 1** Terima tiket, sajikan air, cuci piring.
- **Hari 2** Rebus mi (waktu tepat), tiriskan, susun isian sesuai `RAK.ramen`.
- **Hari 3** Jam makan siang: 5 pesanan berurutan.

## 5. Antar koran (pagi buta, naik sepeda)
- Kosakata: 新聞（しんぶん）= koran; 朝刊（ちょうかん）= edisi pagi; 配達（はいたつ）= pengantaran; 郵便受け（ゆうびんうけ）= kotak surat; 番地（ばんち）= nomor rumah; 右（みぎ）= kanan; 左（ひだり）= kiri
- Aturan: sepeda di sisi kiri jalan; nyalakan lampu saat gelap; berhenti di 止まれ; jangan berisik pagi hari; koran jangan basah.
- **Hari 1** Lipat dan muat koran, antar 5 rumah mengikuti peta.
- **Hari 2** Baca alamat dan nama Jepang, ada rumah yang minta koran berbeda.
- **Hari 3** Hujan/salju: bungkus plastik, 12 rumah berwaktu.

## 6. Toko manga
- Kosakata: 棚（たな）= rak; 新刊（しんかん）= terbitan baru; 作者（さくしゃ）= pengarang; 在庫（ざいこ）= stok; カバー = sampul
- Aturan: tanya カバーをおかけしますか; jangan membocorkan isi cerita.
- **Hari 1** Susun rak. **Hari 2** Carikan buku pesanan. **Hari 3** Kasir dan bungkus.

## 7. Department store (baju)
- Kosakata: 試着（しちゃく）= mencoba baju; 試着室（しちゃくしつ）= kamar pas; サイズ = ukuran; 色（いろ）= warna; 包装（ほうそう）= bungkus
- Aturan: tanya sebelum membantu; lepas sepatu di kamar pas.
- **Hari 1** Lipat dan gantung. **Hari 2** Bantu pilih ukuran dan warna. **Hari 3** Bungkus kado dan kasir.

## 8. Toko oleh-oleh
- Kosakata: お土産（おみやげ）= oleh-oleh; 箱（はこ）= kotak; 味見（あじみ）= mencicipi; 割れ物（われもの）= barang pecah belah; 免税（めんぜい）= bebas pajak
- Aturan: barang pecah belah dibungkus; bebas pajak perlu paspor turis.
- **Hari 1** Tawarkan dan jelaskan. **Hari 2** Bungkus. **Hari 3** Rombongan turis.

## Misi harian di HP (rombak)
Cari misi yang sekarang (rute `misi` dan aplikasi HP di `dunia-hati.js`). Ganti jadi bab cerita: tiap misi = cutscene pembuka (siapa, di mana, kenapa) → tugas di dunia → cutscene penutup + hadiah. Tokoh tetap (Kak Nisa TSK, manajer tiap toko, tetangga) yang mengingat kejadian sebelumnya. Minimal 14 misi, contoh: dijemput TSK, lapor pindah alamat di 区役所, buka rekening, beli kartu telepon, ke klinik, kenalan tetangga, hari pertama kerja, gaji pertama, kirim uang ke rumah.
- Aturan nyata yang disebut harus benar; kalau ragu, jangan disebut.

## Selesai bila
Semua pekerjaan bisa dimainkan 3 hari sampai tamat di browser 390px, 2D dan 3D, tanpa error. Kerjakan berurutan 1 → 8, commit tiap pekerjaan.
