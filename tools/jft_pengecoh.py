#!/usr/bin/env python3
"""Ganti pengecoh soal percakapan yang ngawur (kalimat comotan dari dialog lain) dengan jawaban benar soal lain yang
settingnya mirip, dipilih manual di tools/jft-pengecoh.json: [[pertanyaan, kunci, pengecoh1, pengecoh2], ...].
Pengecoh yang ditulis khusus untuk soalnya (tidak ada di dialog mana pun) dibiarkan. Teks Jepang dan artinya diambil
dari soal asal, jadi tidak ada kalimat baru. Idempoten.
Pakai: python3 -I tools/jft_pengecoh.py ; lalu node tools/build-tryout-index.mjs"""
import json, os, re

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
TRY = 'data/jft/tryout.json'


def polos(s):
    return re.sub(r'\[[^\]]*\]', '', s or '')


def rapat(s):
    return polos(s).replace(' ', '')


T = json.load(open(TRY, encoding='utf-8'))
soal = [s for p in T['paket'] for s in p['soal'] if s['sec'] == 'conv' and s.get('g') != 'bunpou' and len(s['o']) == 3]
asal = {}   # jawaban (polos) -> (teks asli, arti, situasi)
for s in soal:
    opsi = (s.get('penjelasan') or {}).get('opsi') or []
    benar = next((o for o in opsi if o['teks'] == s['o'][s['a']]), None)
    if benar:
        asal.setdefault(polos(benar['teks']), (benar['teks'], benar.get('arti', ''), s.get('pre', '')))
semua = ' '.join(rapat(s['q']) + ' ' + rapat(s['o'][s['a']]) for s in soal)   # semua baris dialog
pilih = {(q, k): (d1, d2) for q, k, d1, d2 in json.load(open('tools/jft-pengecoh.json', encoding='utf-8'))}
ganti = opsi_ganti = 0
for s in soal:
    k = (polos(s['q']), polos(s['o'][s['a']]))
    if k not in pilih:
        continue
    comot = [i for i, t in enumerate(s['o']) if i != s['a'] and rapat(t) in semua]
    if not comot:
        continue
    tetap = {rapat(t) for i, t in enumerate(s['o']) if i not in comot}
    calon = iter(asal[x] for x in pilih[k] if rapat(x) not in tetap)
    lama = {o['teks']: o for o in s['penjelasan']['opsi']}
    for i in comot:
        teks, arti, situasi = next(calon)
        s['o'][i] = teks
        lama[teks] = {'teks': teks, 'arti': arti,
                      'kenapa': f"Salah: ini jawaban untuk situasi lain ({situasi.rstrip('.')})."}
    assert len({rapat(t) for t in s['o']}) == 3 and not any(rapat(s['o'][i]) in rapat(k[0]) for i in comot), k
    s['penjelasan']['opsi'] = [lama[t] for t in s['o']]
    ganti += 1
    opsi_ganti += len(comot)
json.dump(T, open(TRY, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'soal diubah: {ganti} dari {len(soal)}; pengecoh diganti: {opsi_ganti}')
