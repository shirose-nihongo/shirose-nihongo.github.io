#!/usr/bin/env python3
"""Pasang ilustrasi Irodori baru (panel 2x2 hasil render + gambar tunggal):
 1) simpan webp 640px ke data/kaiwa/ilustrasi/<nama>.webp
 2) soal conv: salin ke data/jft/gambar/jft-sNNN.webp (kode peta.json) -> jalankan tools/jft-gambar-soal/pasang.py
 3) tulis peta scene Kaiwa -> data/kaiwa/ilustrasi.json
Pakai: python3 -I pasang.py FOLDER_PANEL   (isi: z1_01.png, z1_02_TL.png, z2_01_BL.png ...)"""
import json, os, sys, shutil
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = sys.argv[1]
M = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'peta.json'), encoding='utf-8'))
out = os.path.join(root, 'data/kaiwa/ilustrasi'); os.makedirs(out, exist_ok=True)
kw = {}
for nama, d in M.items():
    f = os.path.join(src, nama + '.png')
    im = Image.open(f).convert('RGB'); im.thumbnail((640, 640))
    p = os.path.join(out, nama.lower() + '.webp'); im.save(p, 'WEBP', quality=78, method=6)
    for k in d.get('soal', []):
        shutil.copy(p, os.path.join(root, f'data/jft/gambar/jft-s{int(k):03d}.webp'))
    for sc in d.get('kaiwa', []): kw.setdefault(sc, []).append(f'./data/kaiwa/ilustrasi/{nama.lower()}.webp')
json.dump(kw, open(os.path.join(root, 'data/kaiwa/ilustrasi.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(M), 'gambar;', len(kw), 'scene kaiwa')
