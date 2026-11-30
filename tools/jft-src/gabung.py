#!/usr/bin/env python3
"""Masukkan HANYA soal kosakata + Choukai dari naskah ke tryout.json (conv & dokkai tidak disentuh).
Menjalankan builder asli saja akan menimpa hasil tool lanjutan (lv, penjelasan); skrip ini mencegahnya.
ft01-35 = tools/jft-src/standar, ft36-45 = tools/jft-src/baru.
Pakai: python tools/jft-src/gabung.py ft01 ft02 ...   lalu python tools/jft_paket_audio.py"""
import json, os, sys, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
P = 'data/jft/tryout.json'; asli = open(P, 'rb').read(); ids = sys.argv[1:]
def bangun(skrip):
    try:
        subprocess.run([sys.executable, skrip], check=True)
        return {p['id']: p for p in json.load(open(P, encoding='utf-8'))['paket']}
    finally:
        open(P, 'wb').write(asli)
std = [i for i in ids if int(i[2:]) <= 35]; br = [i for i in ids if int(i[2:]) > 35]
sumber = {}
if std: b = bangun('tools/jft_standar.py'); sumber.update({i: b[i] for i in std})
if br: b = bangun('tools/jft_paket_baru.py'); sumber.update({i: b[i] for i in br})
T = json.loads(asli)
for p in T['paket']:
    if p['id'] not in sumber: continue
    for sec in ('vocab', 'listening'):
        L = [q for q in p['soal'] if q['sec'] == sec]; B = [q for q in sumber[p['id']]['soal'] if q['sec'] == sec]
        assert len(L) == len(B) == 12, p['id']
        for x, y in zip(L, B):
            for k in ('q', 'o', 'a', 'n', 'penjelasan', 'say'):
                if k in y: x[k] = y[k]
json.dump(T, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('digabung', ids)
