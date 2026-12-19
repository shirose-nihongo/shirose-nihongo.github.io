# Render HD 4 kuadran, 1 balasan = 4 gambar

Cara pakai: di chat Gemini BARU, lampirkan gambar acuan (peta lama), tempel PROMPT UMUM + baris "PETA INI" dari dunia yang dipilih.
Kalau Gemini cuma keluarin 1 gambar, balas: "Lanjut, keluarkan 3 gambar sisanya sekarang, tanpa bertanya."

## PROMPT UMUM (tempel dulu)

```
Use the attached image as the exact reference. Render ALL 4 images NOW in this single reply, one after another, without asking questions, without confirming, without any explanation text: 1) TOP-LEFT, 2) TOP-RIGHT, 3) BOTTOM-LEFT, 4) BOTTOM-RIGHT.

Each image is the reference redrawn at higher detail and sharpness, showing ONLY one region of it: exactly 55% of the width and 55% of the height (so neighbouring images overlap by 10% in the middle). 16:9, same flat 2D game art style, same palette, same line weight as the reference.

STRICT RULES: do not add, remove, move, resize or redesign anything. Every object (buildings, props, pillars, ships, lava, rivers, paths, doors) stays at the same relative position and the same shape as in the reference. Do not zoom in more than the 55% region. Do not repeat the same region twice: the four images must show four DIFFERENT corners. No text, no letters, no UI, no characters, no watermark.
```

## PETA INI (tempel setelahnya, pilih satu)

**Ruang bos neraka** (acuan: `assets/dunia/dalam-ruang-bos.webp`)
```
THIS MAP: hell boss hall, top-down. Anchors that must stay in place: skull gate at top-center, big rune circle below it, six round pedestals (two columns of three), empty dark road from the bottom entrance up to the rune circle, lava rivers with stone bridges on both sides, entrance door at bottom-center.
```

**Latar duel neraka** (acuan: `assets/dunia/latar-duel-neraka.webp`)
```
THIS MAP: side-view hell duel backdrop. Anchors: big glowing red rune circle top-center, two tall stone pillars with gold bands on far left and right, lava waterfalls, braziers at the bottom corners, flat stone floor with gold lines across the bottom third.
```

**Kerajaan Shirose** (acuan: `assets/dunia/peta-kerajaan.webp`)
```
THIS MAP: flat top-down kingdom. Anchors: castle at top-center, round fountain plaza below it in the middle, river on the left and bottom, 8 buildings around the plaza (tailor shop with pink awning, blacksmith with crossed swords, library with green roof, purple-roof salon, blue-roof academy, red-roof inn, purple dome shrine), dirt paths, trees.
```

**Pelabuhan** (acuan: peta pelabuhan)
```
THIS MAP: harbor. Anchors: stone quay curving along the top and left, red-roof harbor office plus two warehouses at top-left, 20 wooden docks each with one sailing ship of a different sail colour arranged in a curve, open sea at the bottom and right, small rocks in the bottom-right corner.
```

**Arena** (acuan: peta arena)
```
THIS MAP: open-air arena. Anchors: large sand circle with stone rim and rune star in the middle, broken stone arch gate at bottom-center, hell boss gate (rocky cliff with glowing red cracked door and two braziers) at top-center, dirt path from the gate to the arena, grass, rocks, a dead tree, torches, a broken pillar.
```

## Setelah dapat 4 gambar
Upload ke `assets/_mentah/` dengan nama `<dunia>-tl.png`, `-tr.png`, `-bl.png`, `-br.png`. Gw jahit (cocokkan fitur + blend halus). Kalau sambungan geser, peta lama dipakai tanpa HD.
