# Pekerjaan Dunia yang belum selesai

Gambar perantara tidak disimpan di repo, jadi langkah render di bawah dimulai dari awal. `$K` = folder kerja di luar repo. Jalankan paling banyak 2 render sekaligus (memori).

## 1. Ruangan dalam (selesai)
Kesembilan ruangan (elektronik, manga, maid, depato, bioskop, oleholeh, dek, aulakuil, koban) sudah dirender, asetnya di repo, pintunya terbuka. Render ulang satu ruangan `<r>` dari folder ini:

    BENTUK=1 python3 peta.py $K <r> 8 .8
    MUSIM=semi MALAM=0 python3 peta.py $K <r> 12 .8
    MUSIM=semi MALAM=1 python3 peta.py $K <r> 12 .8
    python3 proses.py $K ../.. <r>
    python3 langkah.py            # sesudah ekspor3d.py: petak jalan mode atas dan 3D (js/dunia-langkah.js)

Panorama dek Tokyo Tower (`js/dunia-pemandangan.js`): `python3 pemandangan.py ../.. [lihat]` membuat `assets/dunia/pemandangan/kota-*.webp` dan mencetak `KOTAK`, `ANGIN`, `ARAH` untuk ditempel ke modul itu. Jalankan lagi bila ada tempat Tokyo baru (tambahkan ke `TEMPAT` dan `NAMA`), lalu `node tools/test-dunia-pemandangan.mjs`.

## 2. Mobil, bus, dan pesawat bergerak (kode sudah ada, dimatikan)
`js/dunia-kendaraan.js`: isi `SIAP` dengan nama map setelah jalannya bersih. Sekarang kosong karena gambar peta masih memuat kendaraan parkir di jalur.

1. Sprite: `MUSIM=semi MALAM=0 python3 kendaraan.py gambar $K/kdr 14`, ulangi `MALAM=1`, lalu `python3 kendaraan.py potong $K/kdr`. Ini juga membuat `jet-naik-e` yang dibutuhkan Haneda.
2. Potongan jalan kosong: `MUSIM=<musim> MALAM=<0|1> python3 kendaraan.py kosong $K/kosong <peta> <8 siang|12 malam>` untuk haneda, tokyotower, asakusa, akihabara (musim `semi` saja) dan shibuya, shinjuku, sendagi (4 musim).
3. Tempel: `KERJA=$K python3 tempel.py <peta> lihat`, periksa `$K/tempel-*.png`, lalu ulangi tanpa `lihat` (satu kali saja).
4. Hapus benda depan (`DEPAN`) dan kisi milik kendaraan yang hilang di `js/dunia-kyoto.js`, serta periksa kartu kosakata yang menunjuk kendaraan parkir.
5. Tambah map ke `SIAP`, lalu `node tools/test-dunia-kendaraan.mjs [folder gambar]` (sekarang gagal karena langkah 1 dan 2 belum ada).

## Alat
- `python3 naik.py <tag>`: menaikkan `?v=` semua modul yang berubah dibanding `origin/main`. `CACHE` di `sw.js` dinaikkan manual.
- Suara: `BENDA=<json kalimat> python3 cakap.py suara` (VOICEVOX di port 50021).
