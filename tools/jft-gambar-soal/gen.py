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
# --- sisa soal disusun ulang jadi grid PENUH 4 panel (tanpa panel kosong), nomor grid G300+ dibekukan di grid-sisa.json ---
sisa_p = os.path.join(root, 'tools/jft-gambar-soal/grid-sisa.json')
sisa = json.load(open(sisa_p, encoding='utf-8')) if os.path.exists(sisa_p) else {'grids': []}
sudah = {c for g in sisa['grids'] for c in g['codes']}
todo = [c for c in sorted(kode_q) if c not in sudah]
for i in range(0, len(todo), 4): sisa['grids'].append({'id': f"G{300 + len(sisa['grids'])}", 'codes': todo[i:i + 4]})
json.dump(sisa, open(sisa_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
grid_p = os.path.join(root, 'tools/jft_grid.json'); G = J('tools/jft_grid.json')
for g in sisa['grids']: G[g['id']] = g['codes'] + ['jft-s999'] * (4 - len(g['codes']))
for d in glob.glob(os.path.join(root, 'docs/render/gambar-soal/RONDE-*.md')): os.remove(d)
HEAD = ("One single image: a 2x2 grid of FOUR equal panels (each 4:3), separated by thin white gaps, no outer frame. "
        "Soft watercolor-and-ink Japanese textbook illustration (Irodori style), pastel colors, thin clean outlines, identical art style in all four panels. "
        "Each panel shows the moment of the situation with two adults (the speaker and the person spoken to), natural poses, clear faces. "
        "ABSOLUTELY NO text, letters, numbers, speech bubbles or readable signs anywhere; show signs/menus only as blank shapes. Panels: ")
POS = ['TOP-LEFT', 'TOP-RIGHT', 'BOTTOM-LEFT', 'BOTTOM-RIGHT']
indeks = ['# Prompt Gemini · sisa soal conv yang belum punya gambar (grid penuh 4 panel)', '', f'{len(kode_q)} soal, {sum(1 for g in sisa["grids"] if any(c in kode_q for c in g["codes"]))} grid.', '']
txt = ['PROMPT GEMINI JFT (sisa) — salin satu blok, tempel ke Gemini, simpan hasilnya sesuai nama (G300.png dst)', '']
n = 0
for g in sisa['grids']:
    live = [c for c in g['codes'] if c in kode_q]
    if not live: continue
    n += 1
    parts = []
    for i, c in enumerate(g['codes']):
        if c in kode_q:
            q = kode_q[c]; ans = re.sub(r'\[[^\]]*\]', '', q['o'][q['a']])
            parts.append(f"{POS[i]}: 「{re.sub(chr(10), ' ', re.sub(r'\[[^\]]*\]', '', q['q'])).strip()}」 (the line to be said: 「{ans}」, do not draw it).")
        else: parts.append(f"{POS[i]}: a plain blank pastel background with no people (unused panel).")
    t = HEAD + ' '.join(parts)
    txt += [f"===== {n} · {g['id']} =====", t, '']
    indeks += [f"## {g['id']} · {', '.join(g['codes'])}", '', '```', t, '```', '']
open(os.path.join(root, 'docs/render/gambar-soal/INDEKS.md'), 'w', encoding='utf-8').write('\n'.join(indeks))
open(os.path.join(root, 'docs/render/gambar-soal/PROMPT-GEMINI-SISA.txt'), 'w', encoding='utf-8').write('\n'.join(txt))
json.dump(G, open(grid_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(kode_q), 'soal perlu gambar;', n, 'grid penuh (G300+);', collections.Counter(jenis(q) for _, _, q in perlu))
