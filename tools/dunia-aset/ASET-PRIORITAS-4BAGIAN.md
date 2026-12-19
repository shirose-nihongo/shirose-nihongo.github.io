# Urutan render dunia HD (peta dibagi 4 bagian)

Prinsip: upload peta yang sudah ada sebagai referensi, minta Gemini menggambar ulang SATU bagian saja dengan detail lebih tinggi. 4 bagian per peta, tiap bagian 55% lebar/tinggi (ada tumpang tindih 10% untuk disambung). Simpan di `assets/_mentah/`.

## Urutan
1. Kerajaan HD — referensi `assets/dunia/peta-kerajaan.webp` → `kerajaan-1..4.png`
2. Desa belajar — render dulu `peta-desa.png` utuh (lihat ASET-RUMAH-DESA.md Render 1), lalu HD 4 bagian → `desa-1..4.png`
3. Pelabuhan SSW — referensi gambar pelabuhan yang sudah dirender → `pelabuhan-1..4.png`
4. Ruangan dalam: satu render per ruangan (JANGAN dibagi 4), lihat ASET-RUMAH-DESA.md Render 2–3
5. 20 pulau SSW: satu render per pulau bila ingin besar (lihat ASET-PULAU-SSW.md)

## Templat bagian (ganti [AREA] dan [KOORDINAT])
```
Use the uploaded image as the exact reference map. Redraw ONLY the [AREA] part of it, covering [KOORDINAT] of the reference image, at much higher resolution and with finer detail (crisper outlines, richer textures, clearer small objects), keeping the exact same layout, positions, shapes, colors, art style and flat top-down view. Do not add, remove or move any building, path, tree or river. Keep every path and river leaving the edges of this crop exactly where it is in the reference so the four parts line up. No text, no letters, no watermark, no characters. Output only this one part, 16:9 landscape.
```

| Bagian | [AREA] | [KOORDINAT] |
|---|---|---|
| 1 | top-left | the region from 0% to 55% horizontally and 0% to 55% vertically |
| 2 | top-right | the region from 45% to 100% horizontally and 0% to 55% vertically |
| 3 | bottom-left | the region from 0% to 55% horizontally and 45% to 100% vertically |
| 4 | bottom-right | the region from 45% to 100% horizontally and 45% to 100% vertically |

Jika sambungan terlihat: ulangi bagian itu dengan tambahan "Match the reference exactly like tracing paper."
Setelah dikirim: saya sambung dengan blend di area tumpang tindih, simpan webp.
