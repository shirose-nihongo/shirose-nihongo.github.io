#!/usr/bin/env python3
"""Pasang gambar hasil render (data/jft/gambar/jft-sNNN.webp) ke soal conv yang sesuai (peta.json): isi img, buang SVG `g`/gambar bersama.
Idempoten. Pakai: python3 -I tools/jft-gambar-soal/pasang.py"""
import json, os, re
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
norm = lambda s: re.sub(r'\[[^\]]*\]|\s+', '', str(s))
peta = json.load(open(os.path.join(root, 'tools/jft-gambar-soal/peta.json'), encoding='utf-8'))
path = os.path.join(root, 'data/jft/tryout.json'); T = json.load(open(path, encoding='utf-8')); n = 0
for pk in T['paket']:
    for q in pk['soal']:
        k = peta.get(norm(q['q']))
        if not k or q['sec'] != 'conv' or not os.path.exists(os.path.join(root, f'data/jft/gambar/{k}.webp')): continue
        baru = f'data/jft/gambar/{k}.webp'
        if q.get('img') != baru: q['img'] = baru; q.pop('pic', None); q.pop('g', None); q['gs'] = 1; n += 1
json.dump(T, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('gambar soal dipasang:', n)
