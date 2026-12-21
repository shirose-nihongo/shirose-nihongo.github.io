# Prompt Gemini bagian 4: 4 bidang SSW yang belum punya pulau

Di app ada **20 bidang SSW**. Pelabuhan baru punya 16 kapal + 16 pulau. Yang belum punya kapal dan pulau:

| # | Bidang | Slug app | Isi pulau (usulan) |
|---|--------|----------|--------------------|
| 17 | Perkapalan (造船) | `shipbuilding` | galangan kapal kayu, kapal setengah jadi di rangka, derek, tumpukan papan |
| 18 | Logistik / Pergudangan (物流倉庫) | `logistics` | gudang besar, forklift, tumpukan peti dan pallet, gerobak |
| 19 | Daur Ulang (資源循環) | `recycling` | pusat daur ulang, bak pemilahan botol/kaleng/kertas berwarna, timbangan |
| 20 | Penerbangan (航空) | `aviation` | landasan kecil + hangar + pesawat baling-baling kartun, menara kontrol mungil |

## A. Pelabuhan baru (20 kapal)

Upload `docs/upscale-gemini/peta-pelabuhan2.png` sebagai acuan, lalu:

```
Gambar ulang pelabuhan ini dengan gaya, warna, dan sudut pandang yang PERSIS sama (kartun top-down 3/4, garis tegas, palet hangat).
Bedanya hanya satu: jumlah kapal di dermaga menjadi 20 (sekarang 16). Tambahkan 4 kapal baru di deretan dermaga, tiap kapal dengan layar warna berbeda (hijau muda, jingga, ungu muda, abu-biru), jarak antar kapal rata.
Dermaga boleh dipanjangkan sedikit supaya 20 kapal muat. Plaza, gerbang, pohon sakura, dan semua objek lain tetap sama dan di posisi yang sama.
Tanpa teks, tanpa karakter, rasio 16:9, resolusi 2688 x 1512.
```

Kirim ke Claude hasilnya. Posisi kapal dan area merah dermaga akan dihitung ulang dari gambar baru.

## B. 4 pulau (rasio 16:9, 2688 x 1512, tanpa teks)

Upload salah satu pulau yang sudah ada (misal `pulau-restoran.png`) sebagai acuan gaya, lalu pakai prompt ini satu per satu. Ganti bagian [ISI]:

```
Gambar pulau kecil gaya kartun top-down 3/4, sama persis dengan gambar acuan: garis tegas, palet hangat, laut biru di sekeliling pulau, dermaga kayu di tengah bawah (tempat kapal bersandar), jalan setapak dari dermaga ke tengah pulau.
Di tengah pulau ada satu bangunan utama (lobi bidang) dengan pintu jelas, ukuran besar dan mudah dikenali.
Tema pulau: [ISI]
Tanpa teks, tanpa karakter, tanpa UI. Rasio 16:9.
```

- Perkapalan: galangan kapal kayu dengan satu kapal setengah jadi di rangka, derek kayu, tumpukan papan dan tali. Lobi: bengkel besar di tengah.
- Logistik: gudang besar dengan pintu rolling door terbuka, forklift mainan, tumpukan peti dan pallet, gerobak. Lobi: pintu gudang di tengah.
- Daur Ulang: pusat daur ulang dengan bak pemilahan berwarna (biru, hijau, kuning, merah), tumpukan kardus, timbangan besar. Lobi: bangunan pusat di tengah.
- Penerbangan: landasan pendek di sisi, hangar kartun, pesawat baling-baling kecil, menara kontrol mungil. Lobi: terminal kecil di tengah.

Nama file hasil: `pulau-perkapalan`, `pulau-logistik`, `pulau-daurulang`, `pulau-penerbangan` (png/webp).

## Catatan

- Penerbangan punya 2 buku (Ground Handling dan Aircraft Maintenance), jadi lobi-nya nanti menampilkan pilihan buku, sama seperti Kereta dan Manufaktur Industri.
