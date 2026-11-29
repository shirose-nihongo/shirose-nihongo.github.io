#!/usr/bin/env python3
"""Penjelasan per pilihan Choukai & Dokkai dari tools/jft-src/cd_jelas/*.json.
Mode kompilasi: python3 tools/jft_cd_jelas.py kompil b1.keys.json b1  (sekali per batch).
Tanpa argumen: pasang semua; dicocokkan lewat isi soal, aman diulang."""
import json, os, sys, glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
T = json.load(open('data/jft/tryout.json', encoding='utf-8'))
def kunci(x): return json.dumps([x['sec'], x['q'], x.get('say', ''), x.get('p', ''), x.get('fl'), x['o'][x['a']], sorted(x['o'])], ensure_ascii=False, sort_keys=True)
D = 'tools/jft-src/cd_jelas/'
if sys.argv[1:2] == ['kompil']:
    P = {p['id']: p for p in T['paket']}; K = json.load(open(sys.argv[2])); nama = sys.argv[3]
    R = {int(l.split('|')[0]): l.split('|')[1:] for l in open(D + nama + '.txt', encoding='utf-8').read().splitlines() if l}
    out = {}; salah = []
    for n, (pid, i) in enumerate(K, 1):
        x = P[pid]['soal'][i]; r = R.get(n); lain = [o for j, o in enumerate(x['o']) if j != x['a']]
        if r is None or len(r) != 2 + len(lain): salah.append(n); continue
        ket = {x['o'][x['a']]: [r[0], 'Benar. ' + r[1]]}
        for o, k in zip(lain, r[2:]):
            a, b = k.split(';', 1); ket[o] = [a, 'Salah: ' + b]
        out[kunci(x)] = {'catatan': r[1], 'ket': ket}
    assert not salah and len(R) == len(K), (salah, len(R), len(K))
    json.dump(out, open(D + nama + '.json', 'w', encoding='utf-8'), ensure_ascii=False)
M = {}
for f in sorted(glob.glob(D + '*.json')): M.update(json.load(open(f, encoding='utf-8')))
n = 0
for p in T['paket']:
    for x in p['soal']:
        if x['sec'] in ('listening', 'reading'):
            e = M.get(kunci(x))
            if e:
                x['penjelasan'] = {'benar': e['catatan'], 'opsi': [{'teks': o, 'arti': e['ket'][o][0], 'kenapa': e['ket'][o][1]} for o in x['o']]}; n += 1
json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('dipasang', n)
