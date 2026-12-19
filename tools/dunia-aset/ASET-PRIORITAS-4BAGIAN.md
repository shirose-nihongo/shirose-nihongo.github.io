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

## Tambahan: pelabuhan, pulau SSW, arena, bos

- Pelabuhan dan arena: sama persis, 4 bagian (templat di atas). Referensi arena: `assets/dunia/arena-bos.webp`.
- Pulau SSW: 20 pulau x 4 bagian = 80 render, terlalu boros. Cukup SATU render HD per pulau (20), memakai gambar pulau itu sebagai referensi.
- Bos: satu render HD per bos (6), memakai lembar bos sebagai referensi.

### Pulau (1 render per pulau, 3:2)
Upload gambar pulaunya + tempel:
```
Use the uploaded image as the exact reference. Redraw this single island at much higher resolution and with finer detail (crisper outlines, richer textures, clearer small objects), keeping the exact same layout, positions, shapes, colors, art style and flat top-down view. Do not add, remove or move any building, dock, path or tree. Keep the dock, the path and the main hall door in the same places. No text, no letters, no watermark, no characters. Output only this island, 3:2 landscape.
```

### Bos (1 render per bos, persegi, latar hijau)
Upload lembar bos + tempel (ganti [BOS]: the green slime king with a crown / the mossy stone golem / the red oni with a spiked club / the tengu with black wings and a fan / the blue dragon with a pearl / the shadow samurai with a glowing purple sword):
```
Use the uploaded character sheet as the exact reference. Redraw ONLY [BOS] at much higher resolution and with finer detail (crisp outline, richer shading and texture), keeping the exact same design, pose, proportions, colors and flat 2D game art style. Full body, centered, on a perfectly flat solid pure green (#00ff00) background, no shadow, no ground, no text. For the slime: opaque solid body, thick dark outline, no translucency. Square 1:1.
```

Total render HD: kerajaan 4 + desa 4 + pelabuhan 4 + arena 4 + pulau 20 + bos 6 = 42.
