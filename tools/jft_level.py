#!/usr/bin/env python3
"""Tandai lv di soal tryout (dipakai tes per bab). Tryout TIDAK punya tingkat easy/normal/hard:
satu standar JFT-Basic. Soal paket Hyougen tetap memakai lv ir0/ir1/ir2. Aman diulang."""
import json
P = 'data/jft/tryout.json'
d = json.load(open(P, encoding='utf8'))
for p in d['paket']:
    p.pop('level', None)
    if not p['id'].startswith('hyo-'):
        for q in p['soal']:
            q['lv'] = 'A2'
json.dump(d, open(P, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('paket', len(d['paket']))
