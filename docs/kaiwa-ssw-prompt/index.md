# Prompt Gemini Kaiwa SSW (per bidang)

Standar: **60 adegan = 15 gambar grid 2×2 per bidang**. Simpan hasil Gemini sebagai `<kode>-grid1.png` … `<kode>-grid15.png` di satu folder, lalu:

```bash
python3 tools/kaiwa-ssw/split_grid.py <folder>
python3 -I tools/kaiwa-ssw/build.py
```

Resolusi setinggi mungkin (4K bila ada). Plastik injeksi molding (i01–i20): `docs/KAIWA-PLASTIK-PROMPT-GEMINI.md`.

| Kode | Bidang | Adegan teks | Grid siap | Foto jadi |
|---|---|---:|---:|---:|
| [`bc`](bc.md) | Kebersihan Gedung (ビルクリーニング) | 60 | 15 | 15 |
| [`fm`](fm.md) | Pabrik Makanan (飲食料品製造) | 60 | 15 | 15 |
| [`fs`](fs.md) | Restoran (外食) | 60 | 15 | 15 |
| [`ag`](ag.md) | Pertanian (農業) | 60 | 15 | 0 |
| [`ac`](ac.md) | Penginapan (宿泊) | 60 | 15 | 15 |
| [`lv`](lv.md) | Peternakan (畜産) | 60 | 15 | 11 |
| [`fi`](fi.md) | Perikanan (漁業) | 60 | 15 | 0 |
| [`au`](au.md) | Otomotif / Perawatan Mobil (自動車整備) | 8 | 2 | 0 |
| [`el`](el.md) | Perakitan Elektronik (電気電子機器組立て) | 8 | 2 | 0 |
| [`ms`](ms.md) | Perlakuan Permukaan Logam (金属表面処理) | 8 | 2 | 0 |
| [`mm`](mm.md) | Mesin & Logam (機械金属加工) | 8 | 2 | 0 |
| [`wd`](wd.md) | Industri Kayu (木材産業) | 8 | 2 | 0 |
| [`tr`](tr.md) | Truk & Bus (自動車運送業) | 60 | 15 | 0 |
| [`fo`](fo.md) | Kehutanan (林業) | 8 | 2 | 0 |
| [`ln`](ln.md) | Linen Supply (リネンサプライ) | 8 | 2 | 0 |
| [`rw`](rw.md) | Kereta Api (鉄道) | 8 | 2 | 0 |
| [`sb`](sb.md) | Galangan Kapal (造船) | 8 | 2 | 0 |
| [`lg`](lg.md) | Logistik / Gudang (物流倉庫) | 60 | 15 | 0 |
| [`rc`](rc.md) | Daur Ulang (資源循環) | 8 | 2 | 0 |
| [`av`](av.md) | Penerbangan / Bandara (航空) | 60 | 15 | 0 |
| [`kg`](kg.md) | Kaigo (介護) | 20 | 5 | 0 |
| [`kn`](kn.md) | Konstruksi (建設) | 20 | 5 | 0 |
