#!/usr/bin/env python3
"""Masukkan HANYA soal Choukai dari tools/jft-src/standar/ftNN.txt ke tryout.json.
jft_standar.py saja akan menimpa hasil tool lanjutan (lv, penjelasan) di ft01-35; skrip ini mencegahnya.
Pakai: python tools/jft-src/gabung_choukai.py ft01 ft02 ...   lalu python tools/jft_paket_audio.py"""
import json, os, sys, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
P = 'data/jft/tryout.json'; asli = open(P, 'rb').read()
try:
    subprocess.run([sys.executable, 'tools/jft_standar.py'], check=True)
    baru = {p['id']: p for p in json.load(open(P, encoding='utf-8'))['paket']}
except BaseException:
    open(P, 'wb').write(asli); raise
T = json.loads(asli)
for p in T['paket']:
    if p['id'] not in sys.argv[1:]: continue
    L = [q for q in p['soal'] if q['sec'] == 'listening']; B = [q for q in baru[p['id']]['soal'] if q['sec'] == 'listening']
    assert len(L) == len(B) == 12, p['id']
    for x, y in zip(L, B):
        for k in ('q', 'o', 'a', 'n', 'penjelasan', 'say'): x[k] = y[k]
json.dump(T, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('digabung', sys.argv[1:])
