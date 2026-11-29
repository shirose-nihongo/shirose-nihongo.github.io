#!/usr/bin/env python3
"""Penjelasan per pilihan untuk soal 会話 & kosakata tulisan tangan lama (tools/jft-src/lama_jelas.json),
sekaligus membetulkan beberapa soal cacat. Dicocokkan lewat teks soal + pilihan; aman diulang."""
import json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
D = json.load(open('tools/jft-src/lama_jelas.json', encoding='utf-8'))
M = {}
for e in D:
    g = e.get('ganti', {}); q2 = e.get('q_baru') or e['q']
    baru = [g.get(o, o) for o in e['o_lama']]
    for q, o in ((e['q'], e['o_lama']), (q2, baru)):
        M[(q, e['pre'], frozenset(o), g.get(e['benar_lama'], e['benar_lama']) if o == baru else e['benar_lama'])] = (e, q2)
T = json.load(open('data/jft/tryout.json', encoding='utf-8')); n = 0
for p in T['paket']:
    for x in p['soal']:
        if x['sec'] not in ('conv', 'vocab') or not x.get('o'): continue
        hit = M.get((x['q'], x.get('pre', ''), frozenset(x['o']), x['o'][x['a']]))
        if not hit: continue
        e, q2 = hit; g = e.get('ganti', {})
        x['q'] = q2; x['o'] = [g.get(o, o) for o in x['o']]
        x['penjelasan'] = {'benar': e['catatan'], 'opsi': [{'teks': o, 'arti': e['ket'][o][0], 'kenapa': e['ket'][o][1]} for o in x['o']]}
        if g or e.get('q_baru'): x['n'] = e['catatan']
        n += 1
json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('dipasang', n)
