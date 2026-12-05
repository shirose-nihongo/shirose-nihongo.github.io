#!/usr/bin/env python3
"""Gabung tools/kaiwa-ssw/src/*.json -> data/kaiwa/kaiwa-ssw.json (Kaiwa bertema SSW, dipisah dari Kaiwa umum).
Foto = data/jft/gambar/jft-<id>.webp (g=kaigo, p=pabrik, b=konstruksi, plus beberapa c/h bertema kerja). Pakai: python3 -I tools/kaiwa-ssw/build.py"""
import glob, json, os, sys
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
URUT = ['kaigo', 'pabrik', 'mesin', 'elektronik', 'logam-permukaan', 'makanan', 'konstruksi', 'gedung', 'restoran', 'penginapan', 'pertanian', 'peternakan', 'perikanan', 'kehutanan', 'kayu', 'otomotif', 'truk', 'kereta', 'kapal', 'penerbangan', 'logistik', 'daurulang', 'linen']
BIDANG = set(URUT)
sc = []
for f in sorted(glob.glob(os.path.join(root, 'tools/kaiwa-ssw/src/*.json'))):
    sc += json.load(open(f, encoding='utf-8'))
ids = [s['id'] for s in sc]
dup = {i for i in ids if ids.count(i) > 1}
if dup: sys.exit(f'id ganda: {sorted(dup)}')
umum = {s['id'] for f in glob.glob(os.path.join(root, 'tools/kaiwa/src/s*.json')) for s in json.load(open(f, encoding='utf-8'))}
if umum & set(ids): sys.exit(f'id dipakai juga di Kaiwa umum: {sorted(umum & set(ids))}')
for s in sc:
    if s.get('bidang') not in BIDANG: sys.exit(f"{s['id']}: bidang tidak dikenal {s.get('bidang')}")
    for k in ('tema', 'judul', 'vocab', 'dialog'):
        if not s.get(k): sys.exit(f"{s['id']}: {k} kosong")
    if not 5 <= len(s['vocab']) <= 8: sys.exit(f"{s['id']}: kosakata harus 5-8")
    if len(s['dialog']) < 3: sys.exit(f"{s['id']}: dialog minimal 3 baris")
    for v in s['vocab']:
        if len(v) != 2 or not all(v): sys.exit(f"{s['id']}: vocab rusak {v}")
    for d in s['dialog']:
        if len(d) != 3 or not all(d): sys.exit(f"{s['id']}: dialog rusak {d}")
    for t in [v[0] for v in s['vocab']] + [d[1] for d in s['dialog']]:
        if t.count('[') != t.count(']'): sys.exit(f"{s['id']}: kurung furigana tidak seimbang: {t}")
# adegan tanpa foto dilewati (belum tampil di app) sampai jft-<id>.webp ditaruh di data/jft/gambar/
tanpa = [s['id'] for s in sc if not os.path.exists(os.path.join(root, f"data/jft/gambar/jft-{s['id']}.webp"))]
if tanpa: print('DILEWATI (foto belum ada):', ' '.join(tanpa))
sc = [s for s in sc if s['id'] not in tanpa]
order = {b: i for i, b in enumerate(URUT)}
sc.sort(key=lambda s: (order[s['bidang']], s['id'][0] in 'ch' and len(s['id']) == 3, s['id']))   # foto khusus bidang dulu, baru c/h bertema kerja
out = {'versi': 1, 'scenes': [{k: s[k] for k in ('id', 'bidang', 'tema', 'judul', 'vocab', 'dialog')} for s in sc]}
os.makedirs(os.path.join(root, 'data/kaiwa'), exist_ok=True)
p = os.path.join(root, 'data/kaiwa/kaiwa-ssw.json')
json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('adegan', len(sc), 'ukuran', os.path.getsize(p) // 1000, 'KB')
