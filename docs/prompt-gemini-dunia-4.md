# Prompt Gemini bagian 4: 4 bidang SSW yang belum punya pulau

Di app ada **20 bidang SSW**. Pelabuhan baru punya 16 kapal + 16 pulau. Yang belum punya kapal dan pulau:

| # | Bidang | Slug app | Isi pulau (usulan) |
|---|--------|----------|--------------------|
| 17 | Perkapalan (造船) | `shipbuilding` | galangan kapal kayu, kapal setengah jadi di rangka, derek, tumpukan papan |
| 18 | Logistik / Pergudangan (物流倉庫) | `logistics` | gudang besar, forklift, tumpukan peti dan pallet, gerobak |
| 19 | Daur Ulang (資源循環) | `recycling` | pusat daur ulang, bak pemilahan botol/kaleng/kertas berwarna, timbangan |
| 20 | Penerbangan (航空) | `aviation` | landasan kecil + hangar + pesawat baling-baling kartun, menara kontrol mungil |

## A. Pelabuhan baru (20 kapal, dirender ulang lebih bagus)

Pelabuhan yang sekarang dinilai jelek: dermaga datar, kapal mirip semua, plaza kosong. Upload `docs/upscale-gemini/peta-pelabuhan2.png` HANYA sebagai acuan gaya (jangan ditiru tata letaknya), lalu:

```
Gambar pelabuhan kerajaan Jepang bergaya kartun top-down 3/4 (garis tegas, palet hangat, sama dengan gambar acuan), tapi lebih indah dan lebih detail:
- Satu dermaga kayu lurus panjang di tengah gambar, mendatar dari kiri ke kanan, lebar dan rapi (BUKAN miring/melengkung), dengan tiang kayu dan tali.
- Tepat 20 kapal kayu bersandar di sisi atas dermaga, berjejer rata dengan jarak sama, semuanya menghadap ke atas. Tiap kapal punya layar dan bendera WARNA BERBEDA (20 warna/motif berbeda) supaya mudah dibedakan.
- Laut biru jernih berombak di atas dan di bawah dermaga, beberapa pulau kecil di cakrawala.
- Di bawah dermaga: plaza batu luas dengan gerbang torii/gerbang kayu di tengah bawah, lentera batu, peti, tong, gerobak, kios nelayan, dan beberapa pohon sakura di sudut. Jalan batu lebar dari gerbang bawah ke dermaga, bersih tanpa penghalang.
- Plaza di tengah harus lapang (tempat karakter berjalan), objek hanya di tepi.
Tanpa teks, tanpa karakter, tanpa UI. Rasio 16:9, resolusi 2688 x 1512.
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
