#!/usr/bin/env python3
"""Ganti soal 会話 "Arti kalimat ini" / "Pola yang dipakai" di Full Test dengan soal gaya JFT-Basic
(Grammar 4 pilihan, Expression 3 pilihan) dari tools/jft-src/conv_*.txt.
Urutan: build-fulltest.mjs -> jft_kembar_fix.py -> skrip ini. Aman diulang."""
import json, os, random
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
def baca(f, n):
    out = []
    for l in open(f, encoding='utf-8').read().splitlines():
        if not l or l.startswith('#'): continue
        c = l.split('|'); assert len(c) == n + 2 and len(set(c[1:-1])) == n, l
        out.append((c[0], c[1:-1], c[-1]))
    return out
rng = random.Random('conv-ganti')
bank = {'g': baca('tools/jft-src/conv_grammar.txt', 4), 'e': baca('tools/jft-src/conv_ekspresi.txt', 3)}
for b in bank.values(): rng.shuffle(b)
T = json.load(open('data/jft/tryout.json', encoding='utf-8'))
slot = [(p, i) for p in T['paket'] if p['id'].startswith('ft') for i, x in enumerate(p['soal'])
        if x['sec'] == 'conv' and x.get('pre', '').startswith(('Arti kalimat', 'Pola yang'))]
if not slot: print('tidak ada yang perlu diganti'); raise SystemExit
assert len(slot) <= len(bank['g']) + len(bank['e']), len(slot)
ng = min(len(bank['g']), (len(slot) + 1) // 2)
if len(slot) - ng > len(bank['e']): ng = len(slot) - len(bank['e'])
jenis = ['g' if (i * ng) // len(slot) != ((i + 1) * ng) // len(slot) else 'e' for i in range(len(slot))]
pos = {}
for k, m in (('g', 4), ('e', 3)):
    pos[k] = [i % m for i in range(jenis.count(k))]; rng.shuffle(pos[k])
for (p, i), k in zip(slot, jenis):
    q, o, n = bank[k].pop()
    salah = o[1:]; rng.shuffle(salah); a = pos[k].pop(); salah.insert(a, o[0])
    p['soal'][i] = {'sec': 'conv', 'q': q, 'o': salah, 'a': a, 'n': n, 'ref': 'Shirose (orisinal)'}
json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('diganti', len(slot), {k: jenis.count(k) for k in 'ge'})
