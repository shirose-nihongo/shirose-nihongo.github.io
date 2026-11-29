#!/usr/bin/env python3
"""Pasang penjelasan per pilihan pada soal Grammar & Expression (conv_*_jelas.txt). Jalankan setelah jft_conv_ganti.py; aman diulang."""
import json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
rows = lambda f: [l.split('|') for l in open(f, encoding='utf-8').read().splitlines() if l and l[0] != '#']
M = {}
for jenis, m in (('grammar', 4), ('ekspresi', 3)):
    G, J = rows(f'tools/jft-src/conv_{jenis}.txt'), rows(f'tools/jft-src/conv_{jenis}_jelas.txt')
    assert len(J) == len(G) and [int(j[0]) for j in J] == list(range(1, len(G) + 1)), jenis
    for g, j in zip(G, J):
        assert len(g) == m + 2 and len(j) == m + 1, j
        d = {g[1]: (j[1], 'Benar. ' + g[-1])}
        for teks, ket in zip(g[2:m + 1], j[2:]):
            arti, kenapa = ket.split(';', 1); d[teks] = (arti, 'Salah: ' + kenapa)
        M[g[0]] = (d, g[-1])
T = json.load(open('data/jft/tryout.json', encoding='utf-8')); n = 0
for p in T['paket']:
    for x in p['soal']:
        if x['sec'] == 'conv' and x['q'] in M and x['q'] and p['id'].startswith('ft'):
            d, note = M[x['q']]; assert set(x['o']) == set(d), x['q']
            x['penjelasan'] = {'benar': note, 'opsi': [{'teks': o, 'arti': d[o][0], 'kenapa': d[o][1]} for o in x['o']]}; n += 1
json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('dipasang', n)
