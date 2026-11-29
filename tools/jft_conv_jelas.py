#!/usr/bin/env python3
"""Pasang penjelasan per pilihan pada soal Grammar dari conv_grammar.txt. Jalankan setelah jft_conv_ganti.py; aman diulang."""
import json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
rows = lambda f: [l.split('|') for l in open(f, encoding='utf-8').read().splitlines() if l and l[0] != '#']
G, J = rows('tools/jft-src/conv_grammar.txt'), rows('tools/jft-src/conv_grammar_jelas.txt')
assert len(J) == len(G) and [int(j[0]) for j in J] == list(range(1, len(G) + 1))
M = {}
for g, j in zip(G, J):
    assert len(j) == 5, j
    d = {g[1]: (j[1], 'Benar. ' + g[5])}
    for teks, ket in zip(g[2:5], j[2:]):
        arti, kenapa = ket.split(';', 1); d[teks] = (arti, 'Salah: ' + kenapa)
    M[g[0]] = (d, g[5])
T = json.load(open('data/jft/tryout.json', encoding='utf-8')); n = 0
for p in T['paket']:
    for x in p['soal']:
        if x['sec'] == 'conv' and x['q'] in M and x['q'] and p['id'].startswith('ft'):
            d, note = M[x['q']]; assert set(x['o']) == set(d), x['q']
            x['penjelasan'] = {'benar': note, 'opsi': [{'teks': o, 'arti': d[o][0], 'kenapa': d[o][1]} for o in x['o']]}; n += 1
json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('dipasang', n)
