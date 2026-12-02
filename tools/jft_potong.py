#!/usr/bin/env python3
"""Potong gambar 2x2 dari Gemini jadi 4 berkas. Pakai: python3 tools/jft_potong.py FOLDER_GRID FOLDER_HASIL
Nama berkas masukan harus memuat ID grid (G01.png). Kode tiap panel ada di tools/jft_grid.json
(urutan: kiri atas, kanan atas, kiri bawah, kanan bawah). Sesudah itu: tools/jft_gambar.py FOLDER_HASIL."""
import os, re, sys, glob, json
from PIL import Image
peta = json.load(open(os.path.join(os.path.dirname(__file__), 'jft_grid.json')))
masuk, hasil = sys.argv[1], sys.argv[2]
os.makedirs(hasil, exist_ok=True); n = 0
for f in sorted(glob.glob(os.path.join(masuk, '*'))):
    m = re.search(r'(G\d{2,3})[^/]*\.(png|jpe?g|webp)$', f, re.I)
    if not m or m[1].upper() not in peta: continue
    im = Image.open(f).convert('RGB'); w, h = im.size
    gx, gy = round(w * .012), round(h * .012)  # buang garis pemisah
    kotak = [(0, 0, w//2-gx, h//2-gy), (w//2+gx, 0, w, h//2-gy), (0, h//2+gy, w//2-gx, h), (w//2+gx, h//2+gy, w, h)]
    for kode, k in zip(peta[m[1].upper()], kotak):
        im.crop(k).save(os.path.join(hasil, kode + '.png')); n += 1
print('panel', n)
