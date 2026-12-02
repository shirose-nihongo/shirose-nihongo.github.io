#!/usr/bin/env python3
"""Hyougen bergambar (gaya Irodori): 1 gambar = 1 percakapan 2 orang + 2 soal ekspresi (kosong di dua giliran berbeda).
Sumber : tools/jft-hyougen/src/set*.json (10 adegan per set)
Keluaran:
  docs/render/jft-hyougen-setNN.md   prompt render Gemini per set (salin satu per satu, simpan sebagai jft-eNN.png)
  data/jft/hyougen-gambar.json       soal siap pakai — HANYA untuk adegan yang fotonya sudah ada di data/jft/gambar/jft-eNN.webp
Pakai: python3 -I tools/jft-hyougen/build.py   (foto dipasang dengan python3 tools/jft_gambar.py FOLDER)"""
import glob, json, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STYLE = ("Soft watercolor-and-ink illustration in the style of a Japanese language textbook (Irodori), 4:3 landscape, clean thin outlines, gentle pastel colors, "
         "two adult characters clearly visible with natural poses and readable facial expressions, consistent realistic proportions. "
         "STRICTLY NO text, NO letters, NO numbers, NO speech bubbles, NO captions and NO signs with readable writing anywhere in the image. Scene: ")
BLANK = "（　）"
sets = sorted(glob.glob(os.path.join(root, 'tools/jft-hyougen/src/set*.json')))
semua, ids = [], set()
for f in sets:
    n = int(re.search(r'set(\d+)', f).group(1)); sc = json.load(open(f, encoding='utf-8'))
    if len(sc) != 10: sys.exit(f'{f}: satu set harus 10 adegan, ada {len(sc)}')
    for s in sc:
        if s['id'] in ids: sys.exit('id ganda ' + s['id'])
        ids.add(s['id']); s['set'] = n
        if not re.fullmatch(r'e\d{2,3}', s['id']): sys.exit('id harus eNN: ' + s['id'])
        if len(s['dialog']) < 4 or any(len(d) != 3 or not all(d) for d in s['dialog']): sys.exit(s['id'] + ': dialog minimal 4 baris [pembicara, jp, id]')
        if len(s['soal']) != 2 or s['soal'][0]['blank'] == s['soal'][1]['blank']: sys.exit(s['id'] + ': harus 2 soal dengan kosong di baris berbeda')
        for q in s['soal']:
            if not 0 <= q['blank'] < len(s['dialog']): sys.exit(s['id'] + ': blank di luar dialog')
            if len(q['o']) != 3 or not 0 <= q['a'] < 3: sys.exit(s['id'] + ': harus 3 opsi dan jawaban 0-2')
            if q['o'][q['a']][0] not in s['dialog'][q['blank']][1]: sys.exit(f"{s['id']}: jawaban benar harus persis bagian dari kalimat dialog: {q['o'][q['a']][0]}")
            for o in q['o']:
                if len(o) != 3 or not all(o): sys.exit(s['id'] + ': opsi rusak')
        for t in [d[1] for d in s['dialog']] + [o[0] for q in s['soal'] for o in q['o']]:
            if t.count('[') != t.count(']'): sys.exit(s['id'] + ': kurung furigana ' + t)
        semua.append(s)
# --- prompt render per set ---
os.makedirs(os.path.join(root, 'docs/render'), exist_ok=True)
for f in sets:
    n = int(re.search(r'set(\d+)', f).group(1)); L = [s for s in semua if s['set'] == n]
    md = [f'# Hyougen bergambar · Set {n:02d} ({L[0]["id"]}–{L[-1]["id"]})', '',
          'Render **satu per satu** di Gemini (rasio 4:3). Simpan sebagai `jft-eXX.png`, kumpulkan satu folder, lalu `python3 tools/jft_gambar.py FOLDER`.',
          'Periksa tiap gambar: dua orang jelas, tindakan sesuai dialog, **tanpa teks/huruf/balon kata**. Kalau ada teks di gambar, render ulang.', '']
    for s in L:
        md += [f'## {s["id"]} · {s["tema"]} · {s["lv"]}', f'**Adegan:** {s["adegan"]}', '', '**Prompt:**', '```', STYLE + s['prompt'], '```', '**Dialog (untuk dicek kecocokannya dengan gambar):**']
        md += [f'- {d[0]}「{d[1]}」 — {d[2]}' for d in s['dialog']]
        md += ['']
    open(os.path.join(root, f'docs/render/jft-hyougen-set{n:02d}.md'), 'w', encoding='utf-8').write('\n'.join(md))
# --- soal siap pakai (hanya yang fotonya ada) ---
soal = []
for s in semua:
    img = f"data/jft/gambar/jft-{s['id']}.webp"
    if not os.path.exists(os.path.join(root, img)): continue
    terj = ' / '.join(f'{d[0]}: {d[2]}' for d in s['dialog'])
    for q in s['soal']:
        baris = [f'{d[0]}「{d[1].replace(q["o"][q["a"]][0], BLANK, 1) if i == q["blank"] else d[1]}」' for i, d in enumerate(s['dialog'])]
        soal.append({'sec': 'conv', 'lv': s['lv'], 'pre': q['pre'], 'q': '\n'.join(baris), 'o': [o[0] for o in q['o']], 'a': q['a'], 'n': q['n'], 'img': img,
                     'ref': f"表現 Gambar · Set {s['set']:02d} · {s['id']}",
                     'penjelasan': {'benar': q['o'][q['a']][2].replace('Benar: ', ''), 'terjemahan': terj,
                                    'opsi': [{'teks': o[0], 'arti': o[1], 'kenapa': o[2]} for o in q['o']]}})
json.dump({'versi': 1, 'soal': soal}, open(os.path.join(root, 'data/jft/hyougen-gambar.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'{len(semua)} adegan ({len(sets)} set), {len(soal)} soal siap (foto sudah ada), {len(semua)*2 - len(soal)} soal menunggu foto')
