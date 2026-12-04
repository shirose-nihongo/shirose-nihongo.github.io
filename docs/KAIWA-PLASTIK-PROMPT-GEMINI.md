# Prompt Gemini — 5 gambar GRID 2×2 (bukan 20 foto satu-satu)

Tiap prompt = 1 gambar berisi 4 foto (kiri-atas, kanan-atas, kiri-bawah, kanan-bawah). Total cuma **5 kali generate**.

Setelah dapat 5 gambar, simpan sebagai `grid1.png` … `grid5.png` di satu folder, lalu:

```bash
python3 tools/kaiwa-ssw/split_grid.py <folder-grid>
python3 -I tools/kaiwa-ssw/build.py
```

Script memotong tiap grid jadi 4 foto dan menyimpannya sebagai `data/jft/gambar/jft-i01.webp` … `jft-i20.webp`.

## grid1 — i01, i02, i03, i04

```
One square image divided into a clean 2x2 grid of FOUR separate realistic photos with thin white borders and no gaps in layout. Each photo is a 4:3 landscape-style frame of a Japanese plastic injection molding factory (bird-repellent spray bottle parts), clean modern factory, workers in light-blue uniforms with caps, natural lighting, no text, no captions, no watermark.
top-left: workers entering the factory gate and gathering, a team leader talking to them, factory manager walking past
top-right: worker punching time card, changing into uniform, morning assembly in a circle, one worker listening to a strange noise from a machine
bottom-left: workers washing and sanitizing hands at sink, checking today's schedule board, shift handover between day and night shift
bottom-right: worker writing daily report at desk, handing over notes to next shift person, saying goodbye bowing at the exit
```

## grid2 — i05, i06, i07, i08

```
One square image divided into a clean 2x2 grid of FOUR separate realistic photos with thin white borders and no gaps in layout. Each photo is a 4:3 landscape-style frame of a Japanese plastic injection molding factory (bird-repellent spray bottle parts), clean modern factory, workers in light-blue uniforms with caps, natural lighting, no text, no captions, no watermark.
top-left: worker switching on a large injection molding machine control panel, mounting a steel mold, preparing materials
top-right: worker carrying a bag of white plastic pellets and pouring into machine hopper, drying unit, checking temperature and pressure display
bottom-left: injection molding machine in automatic mode, operator pressing screen to switch manual mode, heating done, product being taken out from open mold
bottom-right: worker cutting runner from molded part with nippers, scraps going into a plastic crusher, robot arm moving, products on conveyor belt, worker counting
```

## grid3 — i09, i10, i11, i12

```
One square image divided into a clean 2x2 grid of FOUR separate realistic photos with thin white borders and no gaps in layout. Each photo is a 4:3 landscape-style frame of a Japanese plastic injection molding factory (bird-repellent spray bottle parts), clean modern factory, workers in light-blue uniforms with caps, natural lighting, no text, no captions, no watermark.
top-left: empty material hopper, worker cleaning machine for color change, machine stopped with red error lamp lit, worker inspecting machine
top-right: worker doing visual inspection of plastic spray bottle parts under light, sorting into good and defective boxes, trimming burr with cutter
bottom-left: worker wiping dirt off a plastic part, examples of deformed, bubbled, uneven color, chipped-edge plastic parts on a tray
bottom-right: worker measuring plastic part with vernier caliper, weighing on scale, parts with burn marks, black spots and sink marks on table
```

## grid4 — i13, i14, i15, i16

```
One square image divided into a clean 2x2 grid of FOUR separate realistic photos with thin white borders and no gaps in layout. Each photo is a 4:3 landscape-style frame of a Japanese plastic injection molding factory (bird-repellent spray bottle parts), clean modern factory, workers in light-blue uniforms with caps, natural lighting, no text, no captions, no watermark.
top-left: defective plastic parts with short shot, weld line, cloudy white, worker putting defectives into a red box and recording count on sheet
top-right: worker comparing a part with a sample, investigating cause, asking re-inspection, signing inspection record sheet
bottom-left: worker assembling cardboard box, putting plastic parts into vinyl bag, counting, taping box closed with packing tape
bottom-right: worker sticking label on box, checking lot number, stacking boxes on pallet, wrapping pallet with stretch film, moving with hand cart to warehouse
```

## grid5 — i17, i18, i19, i20

```
One square image divided into a clean 2x2 grid of FOUR separate realistic photos with thin white borders and no gaps in layout. Each photo is a 4:3 landscape-style frame of a Japanese plastic injection molding factory (bird-repellent spray bottle parts), clean modern factory, workers in light-blue uniforms with caps, natural lighting, no text, no captions, no watermark.
top-left: worker using hand pallet jack, forklift passing by, counting stock in warehouse, loading boxes onto a truck for shipment
top-right: worker putting on safety shoes, safety glasses, work gloves, earplugs and helmet, PPE checklist
bottom-left: warning signs: hot mold, do not put hands in machine, emergency stop button pressed, wet slippery floor sign, keep walkway clear
bottom-right: worker tidying tools back to rack, sweeping floor with broom, asking supervisor a question, workers discussing report-contact-consult
```
