#!/usr/bin/env python3
"""Prompt Gemini untuk soal conv (dialog/situasi) di ft01–ft45 yang BELUM punya gambar khusus
(tanpa gambar, hanya SVG, atau gambar dipakai bersama soal lain).
Prompt dibuat dari teks soal itu sendiri, jadi gambar yang jadi pasti sesuai dengan soalnya (tanpa menulis ulang soal).
Kode gambar tetap per soal (peta.json: jft-s001, s002, …) → hasil render dipasang otomatis oleh pasang.py.
Keluaran: docs/render/gambar-soal/RONDE-NN.md (2 grid 2x2 = 8 gambar per ronde), tools/jft_grid.json (G79+), docs/render/gambar-soal/INDEKS.md
Pakai: python3 -I tools/jft-gambar-soal/gen.py"""
import collections, glob, json, os, re
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
J = lambda f: json.load(open(os.path.join(root, f), encoding='utf-8'))
norm = lambda s: re.sub(r'\[[^\]]*\]|\s+', '', str(s))
T = J('data/jft/tryout.json')
pakai = collections.defaultdict(set)
for pk in T['paket']:
    for q in pk['soal']:
        v = q.get('img') or q.get('pic')
        m = re.search(r'jft-\w+\d+', v or '')
        if m: pakai[m.group(0)].add(norm(q['q']))
def jenis(q):
    s = q['q']
    if '「' in s and '（' in s: return 'dialog'
    if re.search(r'言いますか|いいますか|どう 言|どう いい|何と 聞|なんと 聞|聞きますか|聞きます', s): return 'situasi'
    if ('（' in s or '___' in s): return 'gram'
    if re.search(r'いみ は|意味|いまの いみ|どういう いみ', s): return 'arti'
    return 'lain'
perlu = []
for pk in T['paket']:
    if not re.fullmatch(r'ft\d\d', pk['id']): continue
    for i, q in enumerate(pk['soal']):
        if q['sec'] != 'conv' or q.get('hg') or q.get('gs') or q.get('kw'): continue
        if jenis(q) in ('gram', 'arti'): continue
        v = q.get('img') or q.get('pic'); m = re.search(r'jft-\w+\d+', v or '')
        if m and len(pakai[m.group(0)]) == 1: continue      # sudah punya gambar khusus
        perlu.append((pk['id'], i, q))
peta_path = os.path.join(root, 'tools/jft-gambar-soal/peta.json')
peta = json.load(open(peta_path, encoding='utf-8')) if os.path.exists(peta_path) else {}
for pid, i, q in perlu:
    k = norm(q['q'])
    if k not in peta: peta[k] = f'jft-s{len(peta) + 1:03d}'
json.dump(peta, open(peta_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
GRID = ("Create ONE single image: a 2x2 grid of FOUR separate soft watercolor-and-ink illustrations in the style of a Japanese language textbook (Irodori). "
        "The whole image is 4:3 landscape; the four panels are exactly the same size (each 4:3), separated only by a thin plain white gap (about 1% of the image width), no outer frame. "
        "Same art style, pastel palette and character-drawing style in all four panels, clean thin outlines. "
        "In every panel show the moment of the situation described, with the speaker and the person being spoken to (two adults, clearly visible, natural poses, readable facial expressions); "
        "add at most one extra background person. "
        "STRICTLY NO text, NO letters, NO numbers, NO speech bubbles, NO captions, NO logos and NO readable signs anywhere in the image; if the situation mentions words or signs, show them only as blank plain shapes. "
        "Each panel illustrates a situation from a Japanese test question; read the Japanese but never draw the quoted words. Panels in reading order: ")
POS = ['TOP-LEFT', 'TOP-RIGHT', 'BOTTOM-LEFT', 'BOTTOM-RIGHT']
def adegan(q):
    s = q['q'].replace('\n', ' ').strip(); s = re.sub(r'\[[^\]]*\]', '', s)
    benar = re.sub(r'\[[^\]]*\]', '', q['o'][q['a']])
    return f'「{s}」 — the speaker is about to say 「{benar}」 (context only, do not draw it)'
kode_q = {peta[norm(q['q'])]: q for _, _, q in perlu}
semua = sorted(peta.values())
grid_p = os.path.join(root, 'tools/jft_grid.json'); G = J('tools/jft_grid.json')
G = {k: v for k, v in G.items() if not v[0].startswith('jft-s')}
awal = max(int(k[1:]) for k in G) + 1
blok = [semua[i:i + 4] for i in range(0, len(semua), 4)]
for d in glob.glob(os.path.join(root, 'docs/render/gambar-soal/RONDE-*.md')): os.remove(d)
indeks = ['# Prompt Gemini · gambar untuk soal conv yang belum punya gambar khusus', '',
          f'{len(kode_q)} soal perlu gambar ({len(semua)} kode, {len(blok)} grid, {-(-len(blok) // 2)} ronde). Tiap ronde = 2 prompt = 2 render = 8 gambar.', '',
          'Cara: tempel satu prompt ke Gemini → simpan hasilnya `Gxx.png` (sesuai judul) → kumpulkan di satu folder → `python3 tools/jft_potong.py FOLDER_GRID FOLDER_HASIL` → `python3 tools/jft_gambar.py FOLDER_HASIL` → `python3 -I tools/jft-gambar-soal/pasang.py`.',
          'Cek tiap hasil: 4 panel sama besar, tanpa teks/huruf, adegan cocok dengan soal. Kalau tidak, render ulang grid itu.', '', '| Ronde | Grid |', '|---|---|']
for r in range(0, len(blok), 2):
    md = [f'# Ronde {r // 2 + 1}', '']
    gids = []
    for b in blok[r:r + 2]:
        gid = f'G{awal + blok.index(b):02d}'; G[gid] = [c for c in b] + [b[-1]] * (4 - len(b)); G[gid] = [c for c in G[gid]]
        gids.append(gid)
        if not any(c in kode_q for c in b): continue
        panels = ' '.join(f'{POS[i]} ({i + 1}): ' + (adegan(kode_q[c]) if c in kode_q else 'A plain blank pastel background (unused panel)') + '.' for i, c in enumerate(b + [None] * (4 - len(b))) if True)
        md += [f'## {gid} · {", ".join(b)}', '', '```', GRID + panels, '```', '']
    open(os.path.join(root, f'docs/render/gambar-soal/RONDE-{r // 2 + 1:02d}.md'), 'w', encoding='utf-8').write('\n'.join(md))
    indeks.append(f'| {r // 2 + 1} | ' + ', '.join(gids) + ' |')
open(os.path.join(root, 'docs/render/gambar-soal/INDEKS.md'), 'w', encoding='utf-8').write('\n'.join(indeks))
json.dump(G, open(grid_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(kode_q), 'soal perlu gambar;', len(blok), 'grid;', -(-len(blok) // 2), 'ronde;', collections.Counter(jenis(q) for _, _, q in perlu))
