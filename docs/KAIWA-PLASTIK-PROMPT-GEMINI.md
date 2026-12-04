# Prompt Gemini — 5 gambar, tiap gambar = grid 2×2 (4 adegan)

1 gambar Gemini = 4 ilustrasi terpisah (2×2), **tiap kotak hanya 1 adegan**. Total 5× generate untuk 20 adegan. Gaya = ilustrasi buku pelajaran (garis bersih, warna lembut).

Minta resolusi setinggi mungkin (Gemini: pilih ukuran/4K kalau ada) supaya tiap kotak tetap tajam. Simpan hasilnya `grid1.png` … `grid5.png` di satu folder, lalu:

```bash
python3 tools/kaiwa-ssw/split_grid.py <folder-grid>
python3 -I tools/kaiwa-ssw/build.py
```

Script memotong tiap grid jadi `jft-i01.webp` … `jft-i20.webp` di `data/jft/gambar/`.

## grid1 — i01, i02, i03, i04

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions, wearing grey-blue work uniforms and caps. Setting: a clean, modern Japanese plastic injection molding factory making plastic spray-bottle parts. No text, no speech bubbles, no captions, no watermark.
top-left: workers entering the factory gate and gathering, a team leader talking to them, factory manager walking past
top-right: worker punching time card, changing into uniform, morning assembly in a circle, one worker listening to a strange noise from a machine
bottom-left: workers washing and sanitizing hands at sink, checking today's schedule board, shift handover between day and night shift
bottom-right: worker writing daily report at desk, handing over notes to next shift person, saying goodbye bowing at the exit
```

## grid2 — i05, i06, i07, i08

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions, wearing grey-blue work uniforms and caps. Setting: a clean, modern Japanese plastic injection molding factory making plastic spray-bottle parts. No text, no speech bubbles, no captions, no watermark.
top-left: worker switching on a large injection molding machine control panel, mounting a steel mold, preparing materials
top-right: worker carrying a bag of white plastic pellets and pouring into machine hopper, drying unit, checking temperature and pressure display
bottom-left: injection molding machine in automatic mode, operator pressing screen to switch manual mode, heating done, product being taken out from open mold
bottom-right: worker cutting runner from molded part with nippers, scraps going into a plastic crusher, robot arm moving, products on conveyor belt, worker counting
```

## grid3 — i09, i10, i11, i12

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions, wearing grey-blue work uniforms and caps. Setting: a clean, modern Japanese plastic injection molding factory making plastic spray-bottle parts. No text, no speech bubbles, no captions, no watermark.
top-left: empty material hopper, worker cleaning machine for color change, machine stopped with red error lamp lit, worker inspecting machine
top-right: worker doing visual inspection of plastic spray bottle parts under light, sorting into good and defective boxes, trimming burr with cutter
bottom-left: worker wiping dirt off a plastic part, examples of deformed, bubbled, uneven color, chipped-edge plastic parts on a tray
bottom-right: worker measuring plastic part with vernier caliper, weighing on scale, parts with burn marks, black spots and sink marks on table
```

## grid4 — i13, i14, i15, i16

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions, wearing grey-blue work uniforms and caps. Setting: a clean, modern Japanese plastic injection molding factory making plastic spray-bottle parts. No text, no speech bubbles, no captions, no watermark.
top-left: defective plastic parts with short shot, weld line, cloudy white, worker putting defectives into a red box and recording count on sheet
top-right: worker comparing a part with a sample, investigating cause, asking re-inspection, signing inspection record sheet
bottom-left: worker assembling cardboard box, putting plastic parts into vinyl bag, counting, taping box closed with packing tape
bottom-right: worker sticking label on box, checking lot number, stacking boxes on pallet, wrapping pallet with stretch film, moving with hand cart to warehouse
```

## grid5 — i17, i18, i19, i20

```
One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.
Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions, wearing grey-blue work uniforms and caps. Setting: a clean, modern Japanese plastic injection molding factory making plastic spray-bottle parts. No text, no speech bubbles, no captions, no watermark.
top-left: worker using hand pallet jack, forklift passing by, counting stock in warehouse, loading boxes onto a truck for shipment
top-right: worker putting on safety shoes, safety glasses, work gloves, earplugs and helmet, PPE checklist
bottom-left: warning signs: hot mold, do not put hands in machine, emergency stop button pressed, wet slippery floor sign, keep walkway clear
bottom-right: worker tidying tools back to rack, sweeping floor with broom, asking supervisor a question, workers discussing report-contact-consult
```
