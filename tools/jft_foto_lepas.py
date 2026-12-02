#!/usr/bin/env python3
"""Lepas foto/gambar dari soal yang tidak membutuhkannya: (1) vocab yang hanya menanyakan BACAAN/TULISAN kanji (【…】の 読み方 / 漢字で 書くと),
(2) conv isian tata bahasa (kalimat berlubang tanpa dialog/situasi). Foto dekoratif itu tidak menolong dan sering tidak nyambung. Idempoten. Pakai: python3 -I tools/jft_foto_lepas.py"""
import json, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(root, 'data/jft/tryout.json'); T = json.load(open(p, encoding='utf-8'))
pat = re.compile(r'の 読み方は|を 漢字で 書くと|読み方は どれ')
n = 0; n2 = 0
for pk in T['paket']:
    for q in pk['soal']:
        if q['sec'] == 'vocab' and pat.search(q['q']) and any(q.get(k) for k in ('img', 'pic', 'g')):
            for k in ('img', 'pic', 'g'): q.pop(k, None)
            n += 1
for pk in T['paket']:
    for q in pk['soal']:
        t = q['q']
        if q['sec'] == 'conv' and not q.get('hg') and ('（' in t or '___' in t) and '「' not in t and not re.search(r'言い|いい ?ます|どう |何と|なんと', t) and any(q.get(k) for k in ('img', 'pic', 'g')):
            for k in ('img', 'pic', 'g'): q.pop(k, None)
            n2 += 1
print('foto dilepas dari', n2, 'soal tata bahasa')
json.dump(T, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('foto dilepas dari', n, 'soal baca/tulis kanji')
