#!/usr/bin/env python3
"""Bangun tryout sulit dari sumber tulisan tangan dan tulis ke data/jft/tryout.json (posisi paket tetap) (aman diulang)."""
import json, random, collections, re, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ns = {}
for f in ('tools/jft-src/sulit01_a.py', 'tools/jft-src/sulit01_b.py'):
    exec(open(f, encoding='utf-8').read(), ns)
S = ns['S']
c = collections.Counter('bunpou' if s.get('kat') == 'bunpou' else s['lv'] for s in S)
assert len(S) == 50 and c == {'ir1': 30, 'ir2': 10, 'bunpou': 10}, c
assert collections.Counter(s['sec'] for s in S) == {'vocab': 12, 'conv': 14, 'listening': 12, 'reading': 12}
rng = random.Random('sulit01')
pos = [i % 4 for i in range(50)]; rng.shuffle(pos)
LVN = {'ir1': 'Shokyuu 1', 'ir2': 'Shokyuu 2'}
soal, pid = [], {}
for s in sorted(S, key=lambda s: ['vocab', 'conv', 'listening', 'reading'].index(s['sec'])):
    n = 3 if s['sec'] == 'vocab' else 4     # vocab: 3 pilihan seperti contoh resmi JFT-Basic
    o = s['o'][1:]; rng.shuffle(o); a = pos[len(soal)] % n; o.insert(a, s['o'][0])
    assert len(o) == n and len({x[0] for x in o}) == n and all(all(x) for x in o), s['q']
    q = {'sec': s['sec'], 'lv': s['lv'], 'q': s['q'], 'o': [x[0] for x in o], 'a': a, 'n': s['benar'],
         'ref': ('Bunpou ' if s.get('kat') == 'bunpou' else '') + LVN[s['lv']],
         'penjelasan': {'benar': s['benar'], 'opsi': [dict(zip(('teks', 'arti', 'pakai', 'kenapa'), x)) for x in o]}}
    if s['tj']: q['penjelasan']['terjemahan'] = s['tj']
    for k in ('say', 'p', 'emo'):
        if k in s: q[k] = s[k]
    soal.append(q)
T = json.load(open('data/jft/tryout.json', encoding='utf-8'))
baru = {'id': 'sulit01', 'judul': 'Paket 24 · Tingkat Sulit 01', 'menit': 60, 'soal': soal}
idx = next((i for i, p in enumerate(T['paket']) if p['id'] == 'sulit01'), None)
if idx is None: T['paket'].append(baru)
else: T['paket'][idx] = baru              # posisi tetap: route try{i} tidak boleh bergeser
json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
longest = sum(len(q['o'][q['a']]) > max(len(x) for i, x in enumerate(q['o']) if i != q['a']) for q in soal)
print('ok', len(soal), 'paket total', len(T['paket']), 'kunci terpanjang', longest, collections.Counter(q['a'] for q in soal))
