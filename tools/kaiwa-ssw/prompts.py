#!/usr/bin/env python3
"""Buat prompt Gemini per bidang dari field `gambar` tiap adegan di tools/kaiwa-ssw/src/*.json
-> docs/kaiwa-ssw-prompt/<kode>.md (+ index.md). Kode & latar bidang: tools/kaiwa-ssw/bidang.json.
Satu gambar Gemini = grid 2x2 = 4 adegan berurutan (grid n = id n*4-3 .. n*4). Grid yang keempat fotonya sudah ada ditandai selesai.
Pakai: python3 -I tools/kaiwa-ssw/prompts.py"""
import glob, json, os, re
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
cfg = json.load(open(os.path.join(root, 'tools/kaiwa-ssw/bidang.json'), encoding='utf-8'))
sc = {}
for f in sorted(glob.glob(os.path.join(root, 'tools/kaiwa-ssw/src/*.json'))):
    for s in json.load(open(f, encoding='utf-8')):
        m = re.fullmatch(r'([a-z]{2})(\d+)', s['id'])
        if m and m.group(1) in cfg and s.get('gambar'): sc.setdefault(m.group(1), {})[int(m.group(2))] = s
HEAD = 'One high-resolution 4:3 landscape image divided into an exact 2x2 grid of FOUR separate illustrations of equal size, separated by thin white lines. Each cell contains exactly ONE scene, a full 4:3 composition, nothing overlapping between cells.'
RICH = 'IMPORTANT: every cell must be rich and fully populated, never sparse: the key action clearly in the foreground, at least 2 people interacting where natural (colleague, supervisor, customer or resident), at least 6 relevant props/equipment, and a detailed, recognizable background with depth. Never a lone person against an empty wall.'
STYLE = 'Soft semi-realistic digital illustration, like a Japanese language-textbook scene: clean fine line art, gentle watercolor-like shading, warm natural colors, light cream/white backgrounds, friendly Japanese/Asian workers with natural proportions and calm expressions. No text, no speech bubbles, no captions, no watermark.'
POS = ['top-left', 'top-right', 'bottom-left', 'bottom-right']
def cell(sc):
    g = sc['gambar'].rstrip('.')
    hint = ', '.join(re.sub(r'\s*\(.*?\)', '', v[1]) for v in sc['vocab'][:6])
    return f"{g}. Situation: \"{sc['judul']}\". Also draw these related items or actions clearly visible (as objects only, no text labels): {hint}."
ada = lambda i: os.path.exists(os.path.join(root, f'data/jft/gambar/jft-{i}.webp'))
od = os.path.join(root, 'docs/kaiwa-ssw-prompt'); os.makedirs(od, exist_ok=True)
idx = ['# Prompt Gemini Kaiwa SSW (per bidang)\n', 'Standar: **60 adegan = 15 gambar grid 2×2 per bidang**. Simpan hasil Gemini sebagai `<kode>-grid1.png` … `<kode>-grid15.png` di satu folder, lalu:\n',
       '```bash\npython3 tools/kaiwa-ssw/split_grid.py <folder>\npython3 -I tools/kaiwa-ssw/build.py\n```\n', 'Resolusi setinggi mungkin (4K bila ada). Plastik injeksi molding (i01–i20): `docs/KAIWA-PLASTIK-PROMPT-GEMINI.md`.\n',
       '| Kode | Bidang | Adegan teks | Grid siap | Foto jadi |', '|---|---|---:|---:|---:|']
for k, c in cfg.items():
    d = sc.get(k, {}); n = max(d) if d else 0
    out = [f'# {k} — {c["nama"]}\n', f'Adegan {k}01–{k}{n:02d} (tema & dialog: `tools/kaiwa-ssw/src/`). Berkas grid: `{k}-grid1` … `{k}-grid{(n + 3) // 4}`.\n']
    done = 0
    for g in range(1, (n + 3) // 4 + 1):
        ids = [f'{k}{(g - 1) * 4 + j + 1:02d}' for j in range(4)]
        if not all(int(i[2:]) in d for i in ids): continue
        fin = all(ada(i) for i in ids); done += fin
        out.append(f'## {k}-grid{g} — {", ".join(ids)}' + ('  ✅ foto sudah ada' if fin else '') + '\n')
        out += ['```', HEAD, STYLE + ' Setting: ' + c['setting'] + '. ' + RICH] + [f'{POS[j]}: {cell(d[int(ids[j][2:])])}' for j in range(4)] + ['```\n']
    open(os.path.join(od, f'{k}.md'), 'w', encoding='utf-8').write('\n'.join(out))
    idx.append(f'| [`{k}`]({k}.md) | {c["nama"]} | {len(d)} | {len(d) // 4} | {done} |')
open(os.path.join(od, 'index.md'), 'w', encoding='utf-8').write('\n'.join(idx) + '\n')
print('bidang', len(cfg), 'adegan', sum(len(v) for v in sc.values()))
