#!/usr/bin/env python3
"""Potong grid Gemini (2x2, tiap gambar 4 foto) jadi data/jft/gambar/jft-<id>.webp.
Nama berkas di folder: <kode>-grid1.png, <kode>-grid2.png (kode = awalan id adegan, mis. bc, fm, fs, ag ... lihat docs/KAIWA-SSW-PROMPT-GEMINI.md);
grid n = adegan (n-1)*4+1 .. n*4. Gaya lama grid1..grid5 (plastik, id i01..i20) tetap didukung.
Pakai: python3 tools/kaiwa-ssw/split_grid.py <folder> [kode ...]   (tanpa kode = semua yang ditemukan)"""
import os, sys, re, glob
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = sys.argv[1] if len(sys.argv) > 1 else '.'
only = set(sys.argv[2:])
out = os.path.join(root, 'data/jft/gambar')
n = 0
for f in sorted(os.path.join(src, x) for x in os.listdir(src)):
    m = re.fullmatch(r'(?:([a-z]{2})-)?grid(\d+)\.(png|jpe?g|webp)', os.path.basename(f), re.I)
    if not m: continue
    pre, g = (m.group(1) or 'i').lower(), int(m.group(2))
    if only and pre not in only: continue
    im = Image.open(f).convert('RGB'); W, H = im.size; w, h = W // 2, H // 2
    for i, (x, y) in enumerate([(0, 0), (w, 0), (0, h), (w, h)]):
        pid = f'{pre}{(g - 1) * 4 + i + 1:02d}'
        mg = int(min(w, h) * 0.012)  # buang garis pembatas
        c = im.crop((x + mg, y + mg, x + w - mg, y + h - mg)).resize((586, 437), Image.LANCZOS)
        c.save(os.path.join(out, f'jft-{pid}.webp'), 'WEBP', quality=80); n += 1
    print(os.path.basename(f), '->', pre, g)
print('foto dibuat:', n)
