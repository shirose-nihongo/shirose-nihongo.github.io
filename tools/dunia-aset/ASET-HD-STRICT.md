# Prompt HD STRICT: Pelabuhan dan Arena

Pelajaran dari Kerajaan: Gemini menggambar ulang isi tiap kuadran, jadi gambar tumpang tindih tidak identik.
Di prompt ini tiap kuadran ditulis ISI-nya (objek + posisi), dan Gemini dilarang mengarang ulang.

Cara: chat BARU, lampirkan gambar acuan peta lengkap, tempel BLOK ATURAN, lalu BLOK PETA.
Kalau keluar kurang dari 4 gambar, balas: "Lanjut, keluarkan gambar yang belum, tanpa bertanya."

## BLOK ATURAN (tempel dulu, sama untuk semua)

```
Use the attached image as the ONLY source of truth. Render exactly 4 images in this single reply, in this order, with no questions, no confirmation, no explanation text: 1) TOP-LEFT, 2) TOP-RIGHT, 3) BOTTOM-LEFT, 4) BOTTOM-RIGHT.

Each image is a faithful, sharper, higher-detail copy of one region of the attached image. The region is 60% of the width and 60% of the height, measured from the named corner (so neighbouring regions overlap by 20%).

ABSOLUTE RULES:
- COPY, do not re-imagine. Every object in a region must be exactly the object in the attached image: same shape, same colour, same size ratio, same position inside the region. Do not invent, delete, add, replace, mirror or rearrange anything.
- Objects in the overlap zones must look identical in both neighbouring images.
- Keep the same camera angle, flat 2D game art style, palette and line weight. Do not change the zoom: 60% of the original, no more, no less.
- Four different corners. Never output the same region twice.
- Output 16:9. No text, no letters, no UI, no characters, no watermark, no frame.
```

## BLOK PETA: Pelabuhan

```
THE MAP: a harbor, top-down. Region contents (copy these exactly from the attached image):
TOP-LEFT region: cobblestone plaza at far left, red-roof two-storey harbor office, two brown-roof warehouses with crates and barrels, a dirt path entering from the top-left, the stone quay curving down and to the right, the first docks and ships along the curve, open sea inside the curve.
TOP-RIGHT region: the stone quay continuing right with a breakwater corner, a blue sea inlet at the top-right, the docks and ships along the arc (teal, navy, olive, cream, white, red, green sails), open sea inside the curve.
BOTTOM-LEFT region: the left end of the arc with the lowest docks and ships (orange, green, purple, yellow, red sails), the quay edge on the far left, open sea to the right and below.
BOTTOM-RIGHT region: the right end of the arc with its last docks and ships, a lot of open blue sea, a small cluster of rocks in the bottom-right corner.
```

## BLOK PETA: Arena

```
THE MAP: an open-air arena, top-down. Region contents (copy these exactly from the attached image):
TOP-LEFT region: the large sand circle with its stone rim and rune star on the left side, grass at the right, a dirt ramp cut into the grass cliff at the top-right, a broken stone pillar beside the rim, a torch, rocks.
TOP-RIGHT region: the right half of the sand circle with its rune star, the grass cliff with dirt steps at the top-left, a dead tree, a boulder cluster, a bush, a torch, a broken pillar.
BOTTOM-LEFT region: the broken stone arch gate in a low brick wall at the bottom, the dirt path from the gate up to the arena rim, grass, torches, a dead tree and rocks at the left.
BOTTOM-RIGHT region: the rocky cliff at the top with the glowing red cracked hell-gate door and two braziers, the dirt path leading from that door down to the sand circle, the sand circle with rune star at the bottom, a broken pillar, a dead tree and rocks on the left.
```

## Cek hasil sebelum upload
- Rumah, kapal, gerbang, pilar di area tumpang tindih harus sama bentuk dan warnanya di dua gambar. Kalau beda, render ulang kuadran itu saja (jangan semua).
- Upload ke `assets/_mentah/` dengan nama `<dunia>-tl.png`, `-tr.png`, `-bl.png`, `-br.png`.
- Pelabuhan dan Arena kuadrannya sama-sama 60% (bukan 55%) supaya tumpang tindih lebih besar dan gampang dijahit.

## Kalau masih beda juga: cara paling aman
Potong acuan jadi 4 bagian dulu (gw yang potong), lalu tiap bagian dikirim terpisah ke Gemini dengan prompt: "Redraw this exact image at higher resolution and sharpness, do not change anything". Tiap bagian sudah punya isi pasti, jadi tidak bisa meleset. Minta ke gw kalau mau cara ini.
