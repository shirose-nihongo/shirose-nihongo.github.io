#!/usr/bin/env python3
"""Potong grid1..grid5 (2x2, tiap gambar 4 foto) jadi data/jft/gambar/jft-i01..i20.webp.
Pakai: python3 tools/kaiwa-ssw/split_grid.py <folder berisi grid1.png..grid5.png (png/jpg/webp)>"""
import os, sys, glob
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = sys.argv[1] if len(sys.argv) > 1 else '.'
out = os.path.join(root, 'data/jft/gambar')
n = 0
for g in range(1, 6):
    fs = [f for e in ('png', 'jpg', 'jpeg', 'webp') for f in glob.glob(os.path.join(src, f'grid{g}.{e}'))]
    if not fs: print(f'grid{g}: tidak ada, dilewati'); continue
    im = Image.open(fs[0]).convert('RGB'); W, H = im.size; w, h = W // 2, H // 2
    for i, (x, y) in enumerate([(0, 0), (w, 0), (0, h), (w, h)]):
        pid = f'i{(g - 1) * 4 + i + 1:02d}'
        m = int(min(w, h) * 0.012)  # buang garis pembatas
        c = im.crop((x + m, y + m, x + w - m, y + h - m)).resize((586, 437), Image.LANCZOS)
        c.save(os.path.join(out, f'jft-{pid}.webp'), 'WEBP', quality=80); n += 1
print('foto dibuat:', n)
