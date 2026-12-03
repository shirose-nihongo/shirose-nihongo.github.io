#!/usr/bin/env python3
"""Pasang gambar hasil render (data/jft/gambar/jft-sNNN.webp) ke soal conv yang sesuai (peta.json): isi img, buang SVG `g`/gambar bersama.
Idempoten. Pakai: python3 -I tools/jft-gambar-soal/pasang.py"""
import json, os, re
from PIL import Image, ImageFilter
import numpy as np
def kosong(f):   # panel 'unused' = latar polos tanpa orang → jangan dipasang ke soal
    return float(np.asarray(Image.open(f).convert('L').filter(ImageFilter.FIND_EDGES), dtype=float).mean()) < 8
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
norm = lambda s: re.sub(r'\[[^\]]*\]|\s+', '', str(s))
peta = json.load(open(os.path.join(root, 'tools/jft-gambar-soal/peta.json'), encoding='utf-8'))
path = os.path.join(root, 'data/jft/tryout.json'); T = json.load(open(path, encoding='utf-8')); n = 0
for pk in T['paket']:
    for q in pk['soal']:
        k = peta.get(norm(q['q']))
        fp = os.path.join(root, f'data/jft/gambar/{k}.webp') if k else ''
        if not k or q['sec'] != 'conv' or not os.path.exists(fp) or kosong(fp): continue
        baru = f'data/jft/gambar/{k}.webp'
        if q.get('img') != baru: q['img'] = baru; q.pop('pic', None); q.pop('g', None); q['gs'] = 1; n += 1
json.dump(T, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('gambar soal dipasang:', n)
