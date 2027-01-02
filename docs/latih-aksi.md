# Latihan SSW di pulau: kontrak aksi per bidang

Satu hari pelatihan dimainkan **di pulaunya** (3D): pemain berjalan sendiri ke tempat kerja, lalu melakukan aksi. Tiap hari aksinya beda.

## Berkas
- Mesin: `js/main-latih.js`, `js/latih-ssw.js`.
- Aksi khusus bidang: `js/latih-aksi/<slug>.js`, dimuat otomatis oleh mesin (tidak ada = aksi bawaan saja).
- Isi hari: `data/latih-ssw/<slug>.json`.

## Modul bidang
```js
export const TEMPAT = { peta: "pulau-kaigo", x: 50, y: 70, helm: "#fff", baju: "kemeja_putih" };  // opsional, menimpa TEMPAT bawaan
export const AKSI = {
  "3d-makan": async (ctx, a) => { /* selesai saat Promise beres */ },
};
```

## Adegan `3d-*`
```json
{ "t": "3d-makan", "judul": "食事介助[しょくじかいじょ]", "langkah": [["jp[furigana]", "arti"]], "di": [-4, -3] }
```
- `judul` dan `langkah` (urutan benar, minimal 2) **wajib**: tanpa WebGL 2 adegan jadi kartu urutan.
- `di` opsional: titik [x, z] relatif tempat kerja; mesin menyuruh pemain berjalan ke sana sebelum aksi.
- Kolom lain bebas.

## ctx
| nama | guna |
|---|---|
| `S, THREE, G` | panggung `main-mesin.js`, three.js, grup tempat kerja (benda ditaruh di sini) |
| `aku, bos` | karakter pemain dan pelatih (`o.grup, o.R, o.kanan.ke(), o.kiri.ke(), o.duduk(), o.bungkuk()`) |
| `pergi(x, z, jp)` | pemain berjalan sendiri (ketuk tanah / tombol) ke penanda; resolve saat sampai |
| `jalan(o, x, z, v, bawa)` | gerakkan karakter otomatis |
| `shot(nama)` | kamera: `lebar, dua, pelatih, aku, meja, jauh` |
| `dialog(jp, id, nama)`, `ucapBos(jp)` | balon bicara dan suara |
| `tekan([[id, label, ket, utama, fn]])` | tombol besar, resolve id |
| `pilih([[objek3d, id]], tombol)` | ketuk benda atau tombol, resolve id |
| `lanjut(jp)` | tombol lanjut |
| `kartu(ikon, jp)`, `peti(huruf)` | benda bantu |
| `benar()`, `keliru()` | nilai hari |
| `hadap(o, ry)`, `bungkuk(o)`, `sorak(o)`, `geleng()` | gerak |
| `kosongkan()` | buang benda adegan (benda sementara taruh di `ctx.benda`, `THREE.Group`) |
| `data, slug` | isi hari dan slug bidang |

## Mekanik umum (ctx)
Semua Promise. **Mekanik memanggil `benar()` / `keliru()` sendiri**, jangan dipanggil lagi. Mekanik tidak mengatur kamera (kecuali yang berjalan): panggil `shot()` dulu, dan tulis perintahnya dengan `ctx.S.kata()` atau `dialog()` sebelum memanggil. Posisi = koordinat `G`; taruh benda di `ctx.benda` atau `ctx.G` (jangan di grup yang diputar atau diskala).

| tanda tangan | aksi pemain |
|---|---|
| `seret(benda, tujuan, { radius = 1 })` | tarik benda dengan jari ke tujuan (`[x, z]`, `Vector3`, atau objek3d) |
| `usap(area, persen = .8)` | gosok noda sampai bersih. `area` = objek3d (noda di atas, atau di depan bila tegak) atau `[x, z, lebar, dalam]`; `persen` 0..1 |
| `tahanIsi(label, detik = 2)` | tahan tombol sampai penuh |
| `putar(benda, putaran = 2, { sumbu = "y", arah = 0 })` | putar jari melingkari benda; `arah` 1 = searah jarum jam, -1 = kebalikan, 0 = bebas |
| `waktu(label, zona = [.4, .62], { cepat = .8 })` | tekan saat jarum di zona hijau |
| `bawa(benda, x, z)` | pemain berjalan ke benda, mengangkat, lalu berjalan sendiri ke (x, z) |
| `periksa(daftar, cacat)` | ketuk benda yang cacat; `daftar` = objek3d[], `cacat` = indeks[] atau objek[] |
| `jalur(titik, jp?)` | berjalan melewati titik `[[x, z], …]` berurutan |
| `pilah(benda, wadah, { radius = 1.2 })` | tarik tiap benda ke wadahnya; `benda[i].userData.wadah` = indeks di `wadah` (objek3d[]) |

`label` dan `jp` boleh berfurigana. `pilih` dan `tekan` membersihkan tombol sendiri. Sesudah tiap adegan mesin membuang benda sementara (`ctx.benda`) dan mengembalikan karakter; benda yang ditaruh langsung di `ctx.G` harus dibuang modulnya. Data hari ada di `ctx.data`, slug di `ctx.slug`. Bila aksi melempar galat, mesin memakai aksi bawaan.

## Aturan
- Aksi harus fisik dan beda antar hari: posisi tangan, dorong kursi roda, suapi, pasang perancah, nyalakan alat. Bukan cuma ketuk pilihan.
- Bahan dari `data/ssw/<slug>/`. Jangan mengarang aturan keselamatan atau istilah.
- Furigana `漢字[かんじ]` hanya sesudah kanji. UI ikut gaya yang ada (CLAUDE.md).
- Tes: `node tools/test-latih-ssw.mjs` dan cek di browser lebar 390px.
