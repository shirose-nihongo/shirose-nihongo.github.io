# Antrian render Gemini — Kaiwa SSW

Target: **60 adegan/bidang = 15 grid 2×2**. 1 file `.txt` = 1 render = 1 gambar berisi 4 adegan. Simpan hasil sebagai `<kode>-gridN.png` (nama sama dengan file prompt) lalu jalankan `split_grid.py` + `build.py` (lihat `docs/kaiwa-ssw-prompt/index.md`).

| Kode | Bidang | Adegan teks | Kurang adegan teks (ke 60) | Render siap (file) |
|---|---|---:|---:|---:|
| bc | Kebersihan Gedung (ビルクリーニング) | 60 | 0 | 0 |
| fm | Pabrik Makanan (飲食料品製造) | 60 | 0 | 0 |
| fs | Restoran (外食) | 60 | 0 | 0 |
| ag | Pertanian (農業) | 60 | 0 | 15 |
| ac | Penginapan (宿泊) | 60 | 0 | 0 |
| lv | Peternakan (畜産) | 60 | 0 | 4 |
| fi | Perikanan (漁業) | 60 | 0 | 15 |
| au | Otomotif / Perawatan Mobil (自動車整備) | 8 | 52 | 2 |
| el | Perakitan Elektronik (電気電子機器組立て) | 8 | 52 | 2 |
| ms | Perlakuan Permukaan Logam (金属表面処理) | 8 | 52 | 2 |
| mm | Mesin & Logam (機械金属加工) | 8 | 52 | 2 |
| wd | Industri Kayu (木材産業) | 8 | 52 | 2 |
| tr | Truk & Bus (自動車運送業) | 60 | 0 | 15 |
| fo | Kehutanan (林業) | 8 | 52 | 2 |
| ln | Linen Supply (リネンサプライ) | 8 | 52 | 2 |
| rw | Kereta Api (鉄道) | 8 | 52 | 2 |
| sb | Galangan Kapal (造船) | 8 | 52 | 2 |
| lg | Logistik / Gudang (物流倉庫) | 60 | 0 | 15 |
| rc | Daur Ulang (資源循環) | 8 | 52 | 2 |
| av | Penerbangan / Bandara (航空) | 60 | 0 | 15 |
| kg | Kaigo (介護) | 0 | 60 | 0 |
| kn | Konstruksi (建設) | 0 | 60 | 0 |

**Total file render siap: 99**
