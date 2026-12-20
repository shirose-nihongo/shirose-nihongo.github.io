# Prompt upscale untuk Gemini (31 gambar Dunia Shirose)

Cara pakai: di Gemini (mode gambar / Nano Banana), upload **satu gambar per chat** dari folder ini, lalu tempel prompt di bawah. Simpan hasilnya dengan **nama file yang sama** (format PNG atau WEBP boleh), taruh di folder `hasil/` lalu kirim ke Claude. Claude yang memasang ke game (`assets/dunia/`).

## Prompt utama (peta luar: `peta-*`, `arena-bos`, `pulau-*`)

```
Upscale gambar ini menjadi resolusi lebih tinggi (minimal 2688 x 1512 px, rasio 16:9 tetap sama persis).
PENTING:
- Pertahankan komposisi, posisi setiap bangunan, pohon, jalan, sungai, jembatan, dermaga, kapal, dan objek PERSIS seperti aslinya. Jangan menggeser, menambah, menghapus, atau mengubah bentuk apa pun.
- Pertahankan palet warna dan gaya ilustrasi kartun top-down yang sama, garis tepi tegas.
- Tajamkan garis tepi, tekstur genteng, batu, kayu, rumput, dan air. Hilangkan blur dan artefak kompresi.
- Jangan menambahkan teks, watermark, karakter, atau bayangan baru.
- Hasil harus terlihat seperti gambar aslinya, hanya lebih tajam dan detail.
```

## Prompt interior (`dalam-*`, rasio 3:2)

```
Upscale gambar ruangan ini menjadi resolusi lebih tinggi (minimal 2496 x 1664 px, rasio 3:2 tetap sama persis).
Pertahankan tata letak, perabot, meja, lantai, pintu, dan semua objek PERSIS seperti aslinya; jangan geser, tambah, atau hapus apa pun.
Pertahankan palet warna dan gaya kartun yang sama. Tajamkan garis tepi dan tekstur kayu, tatami, kain, dan lampion. Hilangkan blur dan artefak kompresi.
Jangan menambahkan teks, watermark, atau karakter.
```

## Daftar file

Peta luar (1344×756): `peta-kerajaan2`, `peta-desa`, `peta-pelabuhan2`, `arena-bos`, dan 16 pulau: `pulau-akomodasi`, `pulau-angkutan`, `pulau-hutan`, `pulau-industri`, `pulau-kaigo`, `pulau-kayu`, `pulau-kebersihan`, `pulau-kereta`, `pulau-konstruksi`, `pulau-linen`, `pulau-makanan`, `pulau-mobil`, `pulau-perikanan`, `pulau-pertanian`, `pulau-peternakan`, `pulau-restoran`.

Interior (1248×832): `dalam-akademi`, `dalam-baju`, `dalam-buku`, `dalam-istana`, `dalam-kedai`, `dalam-kuil`, `dalam-onsen`, `dalam-ramen`, `dalam-rumah`, `dalam-salon`, `dalam-senjata`.

## Catatan

- Posisi objek wajib sama, karena pintu, tabrakan (area merah), dan sprite pohon di game dihitung dari gambar ini. Kalau Gemini menggeser objek, cek hasilnya sebelum dikirim.
- Aspek rasio harus tetap. Kalau hasilnya terpotong atau berubah rasio, ulangi.
- Peta luar sekarang sudah versi 2x lewat FSRCNN (kurang tajam); file di folder ini adalah **aslinya** (1344 px), supaya Gemini mulai dari sumber bersih.
