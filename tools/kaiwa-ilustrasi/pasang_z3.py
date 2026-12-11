#!/usr/bin/env python3
"""Potong grid z3_NN.png (2x2) -> data/kaiwa/ilustrasi/z3_NN_{tl,tr,bl,br}.webp dan GABUNG ke ilustrasi.json (tidak menimpa).
Pakai: python3 -I pasang_z3.py FOLDER_GRID"""
import json, os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here))
src = sys.argv[1]; M = json.load(open(os.path.join(here,'peta-z3.json'),encoding='utf-8'))
out = os.path.join(root,'data/kaiwa/ilustrasi'); jf = os.path.join(root,'data/kaiwa/ilustrasi.json')
kw = json.load(open(jf,encoding='utf-8')); box = {'tl':(0,0),'tr':(1,0),'bl':(0,1),'br':(1,1)}; n = 0
for g in sorted({k[:5] for k in M}):
    f = os.path.join(src, g + '.png')
    if not os.path.exists(f): print('lewati (belum ada):', g); continue
    im = Image.open(f).convert('RGB'); W, H = im.size; m = int(W*0.006)
    for k, d in M.items():
        if not k.startswith(g): continue
        cx, cy = box[k[-2:]]; w, h = W//2, H//2
        t = im.crop((cx*w+m, cy*h+m, cx*w+w-m, cy*h+h-m)); t.thumbnail((640,640))
        p = k + '.webp'; t.save(os.path.join(out,p),'WEBP',quality=78,method=6)
        for sc in d['kaiwa']:
            u = f'./data/kaiwa/ilustrasi/{p}'
            if u not in kw.setdefault(sc,[]): kw[sc].append(u)
        n += 1
json.dump(kw, open(jf,'w',encoding='utf-8'), ensure_ascii=False, indent=0)
print(n,'panel dipasang;', len(kw),'scene berilustrasi')
