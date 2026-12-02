#!/usr/bin/env python3
"""Pasang soal ekspresi bergambar (data/jft/hyougen-gambar.json) ke paket ft01–ft45 di tryout.json:
soal ke-k masuk paket ft((k mod 45)+1), menggantikan satu soal dialog (utamanya yang bergambar SVG) di paket itu. Idempoten (kunci: ref + teks soal).
Pakai: python3 -I tools/jft-hyougen/pasang.py   (jalankan lagi setiap foto baru dipasang & build.py dijalankan)"""
import json, os, re
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
H = json.load(open(os.path.join(root, 'data/jft/hyougen-gambar.json'), encoding='utf-8'))['soal']
path = os.path.join(root, 'data/jft/tryout.json'); T = json.load(open(path, encoding='utf-8')); P = {p['id']: p for p in T['paket']}
ada = {(q['ref'], q['q']) for p in T['paket'] for q in p['soal'] if q.get('hg')}
dipasang = 0
for k, q in enumerate(H):
    if (q['ref'], q['q']) in ada: continue
    pk = P.get(f'ft{(k % 45) + 1:02d}')
    dlg = [i for i, x in enumerate(pk['soal']) if x['sec'] == 'conv' and not x.get('hg') and '「' in x['q'] and '（' in x['q']]
    cand = [i for i in dlg if pk['soal'][i].get('g')] or [i for i in dlg if pk['soal'][i].get('img')] or dlg   # utamakan soal ber-SVG, lalu ber-foto, lalu dialog biasa
    if not cand:   # paket tanpa dialog: ganti conv ber-SVG/gambar, lalu conv apa pun
        sem = [i for i, x in enumerate(pk['soal']) if x['sec'] == 'conv' and not x.get('hg')]
        cand = [i for i in sem if pk['soal'][i].get('g')] or [i for i in sem if pk['soal'][i].get('img')] or sem
    if not cand: print('tak ada kandidat di', pk['id']); continue
    new = dict(q); new['hg'] = 1; new.pop('g', None); pk['soal'][cand[0]] = new; dipasang += 1
for p in T['paket']:
    for x in p['soal']: assert 0 <= x['a'] < len(x['o']) and len(set(x['o'])) == len(x['o']), (p['id'], x['q'])
json.dump(T, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'{dipasang} soal ekspresi bergambar dipasang (total {len(ada) + dipasang} dari {len(H)})')
