#!/usr/bin/env python3
"""Full Test, soal kosakata otomatis: (1) pengecoh baca/tulis kanji dibuat mirip (dulu acak),
(2) penjelasan per pilihan dari data kosakata. Jalankan setelah build-fulltest.mjs; aman diulang."""
import json, os, re, random
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
K = [w for l in ('ir0', 'ir1', 'ir2') for w in json.load(open(f'data/kosakata-{l}.json', encoding='utf-8')) if w.get('kata') and w.get('kana') and w.get('arti')]
G = json.load(open('data/jft/gambar.json', encoding='utf-8'))['w']
def pendek(a):
    t = re.split(r'[;；(（]', re.sub(r'^\d+\.\s*', '', str(a)))[0].strip()
    return t[:40] + '…' if len(t) > 40 else t
polos = lambda s: re.sub(r'\[[^\]]*\]', '', s)
kanji = lambda s: set(re.findall(r'[一-鿿々]', s))
bersih = [w for w in K if len(w['kata']) <= 8 and not re.search(r'[～〜（）()／。、?？0-9０-９]', w['kata'] + w['kana']) and not re.search(r'(です|ます|ました|ません|ですか|ください)$', w['kata'])]
berkanji = [w for w in bersih if kanji(w['kata'])]
def cari(kunci, nilai, utama=None):
    c = [w for w in K if kunci(w) == nilai]
    if utama: c = [w for w in c if utama(w)] or c
    return c[0] if c else None

def mirip_baca(w):          # bacaan yang mirip: akhiran, awalan, panjang, huruf yang sama
    t = w['kana']; sah = {x['kana'] for x in K if x['kata'] == w['kata']}
    def skor(x):
        k = x['kana']
        return (3 * (k[-1] == t[-1]) + 2 * (k[0] == t[0]) + 2 * (k[-2:] == t[-2:]) - abs(len(k) - len(t)) * 1.5
                + len(set(k) & set(t)) + 2 * bool(kanji(x['kata']) & kanji(w['kata'])))
    out, ada = [], set(sah)
    for x in sorted((x for x in berkanji if x['kana'] not in sah and x['kata'] != w['kata']), key=lambda x: (-skor(x), x['kana'])):
        if x['kana'] not in ada: out.append(x['kana']); ada.add(x['kana'])
        if len(out) == 3: return out
def mirip_tulis(w):         # tulisan yang mirip: kanji sama, okurigana sama, panjang sama
    t = w['kata']; okur = lambda s: re.sub(r'.*[一-鿿々]', '', s)
    def skor(x):
        k = x['kata']
        return (5 * len(kanji(k) & kanji(t)) + 3 * (okur(k) == okur(t)) - abs(len(k) - len(t)) * 2
                - 3 * abs(len(kanji(k)) - len(kanji(t))) + (x['kana'][0] == w['kana'][0]))
    out = []
    for x in sorted((x for x in berkanji if x['kana'] != w['kana'] and x['kata'] != t), key=lambda x: (-skor(x), x['kata'])):
        if x['kata'] not in out: out.append(x['kata'])
        if len(out) == 3: return out

T = json.load(open('data/jft/tryout.json', encoding='utf-8')); n = {}; gagal = []
for p in T['paket']:
    if not p['id'].startswith('ft'): continue
    for i, x in enumerate(p['soal']):
        if x['sec'] != 'vocab': continue
        q, rows, benar, jenis = x['q'], None, None, None
        m = re.match(r'「(.+?)」', q)
        if 'cara bacanya' in q or 'ditulis dengan kanji' in q:
            baca = 'cara bacanya' in q; jenis = 'baca' if baca else 'tulis'
            jawab = x['o'][x['a']]
            w = cari(lambda w: (w['kata'], w['kana']), (m[1], jawab) if baca else (jawab, m[1]))
            if not w: gagal.append(q); continue
            salah = (mirip_baca if baca else mirip_tulis)(w)
            opsi = salah[:]; opsi.insert(x['a'], jawab); x['o'] = opsi
            rows = []
            for j, o in enumerate(opsi):
                y = w if j == x['a'] else cari((lambda v: v['kana']) if baca else (lambda v: v['kata']), o, lambda v: bool(kanji(v['kata'])))
                lbl = f"{y['kata']}（{y['kana']}）"
                ket = f"Benar: {w['kata']} dibaca {w['kana']}." if j == x['a'] else (f"Salah: ini bacaan {y['kata']}, bukan {w['kata']}." if baca else f"Salah: ini dibaca {y['kana']}, bukan {w['kana']}.")
                rows.append((o, f"{lbl} = {pendek(y['arti'])}", ket))
            benar = f"{w['kata']}（{w['kana']}）= {pendek(w['arti'])}"
        elif q.endswith('artinya…'):
            jenis = 'arti'; w = cari(lambda w: (w['kata'], pendek(w['arti'])), (m[1], x['o'][x['a']]))
            if not w: gagal.append(q); continue
            rows = []
            for j, o in enumerate(x['o']):
                y = w if j == x['a'] else cari(lambda v: pendek(v['arti']), o)
                if not y: break
                rows.append((o, f"arti dari {y['kata']}（{y['kana']}）", f"Benar: {w['kata']} = {o}." if j == x['a'] else f"Salah: itu arti {y['kata']}, bukan {w['kata']}."))
            benar = f"{w['kata']}（{w['kana']}）= {pendek(w['arti'])}"
        elif q.startswith('Gambar ini') or q.endswith('yang mana?'):
            jenis = 'gambar'; rows = []
            for j, o in enumerate(x['o']):
                if o.startswith('pic:'):
                    e = o[4:]; c = [v for v in K if G.get(v['kata']) == e or G.get(re.sub('^お', '', v['kata'])) == e]
                    if j == x['a']: c = [v for v in c if v['kata'] == m[1]] or c
                else: c = [v for v in K if v['kata'] == o]
                if not c: break
                y = c[0]
                rows.append((o, f"{y['kata']}（{y['kana']}）= {pendek(y['arti'])}", 'Benar: cocok dengan soal.' if j == x['a'] else 'Salah: gambar/kata yang lain.'))
            benar = x.get('n', '')
        if rows is None or len(rows) != len(x['o']): gagal.append(q); continue
        x['penjelasan'] = {'benar': benar, 'opsi': [dict(zip(('teks', 'arti', 'kenapa'), (r[0].replace('pic:', ''), r[1], r[2]))) for r in rows]}
        n[jenis] = n.get(jenis, 0) + 1
json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('dipasang', n, 'gagal', len(gagal), gagal[:8])
