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
def tiga(s): return s['sec'] in ('vocab', 'reading') or (s['sec'] == 'conv' and s.get('kat') != 'bunpou')
pos = {}
for k in (3, 4):                       # posisi kunci diratakan terpisah untuk soal 3 dan 4 pilihan
    pos[k] = [i % k for i in range(sum((3 if tiga(s) else 4) == k for s in S))]; rng.shuffle(pos[k])
# pengecoh terlemah yang dibuang: contoh resmi Expression & Reading memakai 3 pilihan
BUANG = ['運んでは いけません。', 'を あびたことが ありますか。', 'どういたしまして。', 'それは よかったですね。',
         '時間が 分からない 人', '会費は 水曜日までに はらう。', 'どの 本でも 何回でも', 'どちらも 返せない', '7時ごろ 家に いる',
         '月曜から 金曜の 朝だけ 働ける 人', '6,600円', '運動の ために バスを やめて、一度も 乗らない。',
         'バスの ほうが 安いから', '小学2年生が 一人で 入る', '大人だけ 泳げる', 'まちがえないように 仕事を へらす']
dibuang = []
LVN = {'ir1': 'Shokyuu 1', 'ir2': 'Shokyuu 2'}
soal, pid = [], {}
for s in sorted(S, key=lambda s: ['vocab', 'conv', 'listening', 'reading'].index(s['sec'])):
    n = 3 if tiga(s) else 4     # Grammar 4; Listening dibiarkan 4 (jumlah resminya tidak disebut)
    if n == 3 and s['sec'] != 'vocab':
        buang = [x for x in s['o'][1:] if x[0] in BUANG]
        assert len(buang) == 1, (s['q'], [x[0] for x in s['o']])
        dibuang.append(buang[0][0]); s = dict(s, o=[x for x in s['o'] if x is not buang[0]])
    o = s['o'][1:]; rng.shuffle(o); a = pos[n].pop(); o.insert(a, s['o'][0])
    assert len(o) == n and len({x[0] for x in o}) == n and all(all(x) for x in o), s['q']
    q = {'sec': s['sec'], 'lv': s['lv'], 'q': s['q'], 'o': [x[0] for x in o], 'a': a, 'n': s['benar'],
         'ref': ('Bunpou ' if s.get('kat') == 'bunpou' else '') + LVN[s['lv']],
         'penjelasan': {'benar': s['benar'], 'opsi': [dict(zip(('teks', 'arti', 'pakai', 'kenapa'), x)) for x in o]}}
    if s['tj']: q['penjelasan']['terjemahan'] = s['tj']
    for k in ('say', 'p', 'emo'):
        if k in s: q[k] = s[k]
    soal.append(q)
assert sorted(dibuang) == sorted(BUANG), set(BUANG) ^ set(dibuang)
T = json.load(open('data/jft/tryout.json', encoding='utf-8'))
baru = {'id': 'sulit01', 'judul': 'Paket 24 · Tingkat Sulit 01', 'menit': 60, 'soal': soal}
idx = next((i for i, p in enumerate(T['paket']) if p['id'] == 'sulit01'), None)
if idx is None: T['paket'].append(baru)
else: T['paket'][idx] = baru              # posisi tetap: route try{i} tidak boleh bergeser
json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
longest = sum(len(q['o'][q['a']]) > max(len(x) for i, x in enumerate(q['o']) if i != q['a']) for q in soal)
print('ok', len(soal), 'paket total', len(T['paket']), 'kunci terpanjang', longest, collections.Counter(q['a'] for q in soal))
