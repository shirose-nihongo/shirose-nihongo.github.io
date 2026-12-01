#!/usr/bin/env python3
"""Gabung tools/kaiwa/src/s*.json -> data/kaiwa/kaiwa.json (Kaiwa umum, di luar tema SSW).
Foto = data/jft/gambar/jft-<id>.webp (set c & h buatan Gemini). Pakai: python3 -I tools/kaiwa/build.py"""
import glob, json, os, sys
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sc = []
for f in sorted(glob.glob(os.path.join(root, 'tools/kaiwa/src/s*.json'))):
    sc += json.load(open(f, encoding='utf-8'))
ids = [s['id'] for s in sc]
dup = {i for i in ids if ids.count(i) > 1}
if dup: sys.exit(f'id ganda: {sorted(dup)}')
for s in sc:
    if not os.path.exists(os.path.join(root, f"data/jft/gambar/jft-{s['id']}.webp")): sys.exit(f"foto tidak ada: {s['id']}")
    for k in ('tema', 'judul', 'vocab', 'dialog'):
        if not s.get(k): sys.exit(f"{s['id']}: {k} kosong")
    if not 5 <= len(s['vocab']) <= 8: sys.exit(f"{s['id']}: kosakata harus 5-8")
    for v in s['vocab']:
        if len(v) != 2 or not all(v): sys.exit(f"{s['id']}: vocab rusak {v}")
    for d in s['dialog']:
        if len(d) != 3 or not all(d): sys.exit(f"{s['id']}: dialog rusak {d}")
    for t in [v[0] for v in s['vocab']] + [d[1] for d in s['dialog']]:
        if t.count('[') != t.count(']'): sys.exit(f"{s['id']}: kurung furigana tidak seimbang: {t}")
out = {'versi': 1, 'scenes': [{'id': s['id'], 'tema': s['tema'], 'judul': s['judul'], 'vocab': s['vocab'], 'dialog': s['dialog']} for s in sc]}
os.makedirs(os.path.join(root, 'data/kaiwa'), exist_ok=True)
json.dump(out, open(os.path.join(root, 'data/kaiwa/kaiwa.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('adegan', len(sc), 'ukuran', os.path.getsize(os.path.join(root, 'data/kaiwa/kaiwa.json')) // 1000, 'KB')
