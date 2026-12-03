#!/usr/bin/env python3
"""Pasang gambar buatan Gemini. Pakai: python3 tools/jft_gambar.py FOLDER (berisi jft-c01.png dst).
Dikecilkan ke WebP lebar maks 640 px (target < 60 KB) di data/jft/gambar/. Sesudah itu jalankan jft_standar.py."""
import os, re, sys, glob
from PIL import Image
os.makedirs('data/jft/gambar', exist_ok=True); n = 0
for f in sorted(glob.glob(os.path.join(sys.argv[1], '**', '*'), recursive=True)):
    m = re.search(r'(jft-[chkpgbes]\d{2,3})[^/]*\.(png|jpe?g|webp)$', f, re.I)
    if not m: continue
    im = Image.open(f).convert('RGB'); im.thumbnail((640, 640)); out = f'data/jft/gambar/{m[1].lower()}.webp'
    for mutu in (80, 70, 60, 50):
        im.save(out, 'WEBP', quality=mutu, method=6)
        if os.path.getsize(out) <= 60_000: break
    n += 1; print(out, os.path.getsize(out) // 1000, 'KB')
print('terpasang', n)
