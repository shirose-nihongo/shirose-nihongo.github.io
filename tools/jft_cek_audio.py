#!/usr/bin/env python3
"""Penjaga: SETIAP soal choukai harus punya field audio dan mp3-nya terlacak git. Jalankan sebelum commit/bundle."""
import json, os, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
T = json.load(open('data/jft/tryout.json', encoding='utf-8'))
ada = set(subprocess.check_output(['git', 'ls-files', 'audio/choukai'], text=True).split())
L = [(p['id'], q) for p in T['paket'] for q in p['soal'] if q['sec'] == 'listening']
buruk = [(i, q['q']) for i, q in L if not q.get('audio') or (q['audio'] not in ada and not os.path.exists(q['audio']))]
print('choukai', len(L), '| tanpa audio/mp3:', len(buruk))
for x in buruk[:10]: print(' ', *x)
sys.exit(1 if buruk else 0)
