#!/usr/bin/env python3
"""Soal ekspresi (percakapan) dari dialog Kaiwa umum + Kaiwa SSW yang SUDAH cocok dengan foto Gemini (jft-c*/jft-h*): satu kalimat dialog dikosongkan,
pengecoh = kalimat dari adegan lain (jelas tidak cocok untuk konteks ini; penjelasannya menyebut adegan asal). 3 opsi.
Menggantikan SEMUA soal isian TATA BAHASA di paket ft01–ft45 → bagian conv 100% percakapan/ekspresi.
Foto adegan dibuat eksklusif: soal lain yang memakai foto yang sama dilepas fotonya (nanti dapat gambar khusus lewat jft-gambar-soal).
Idempoten (penanda 'kw'). Pakai: python3 -I tools/jft-hyougen/kaiwa_q.py"""
import hashlib, json, os, random, re
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
J = lambda f: json.load(open(os.path.join(root, f), encoding='utf-8'))
st = lambda s: re.sub(r'\[[^\]]*\]', '', s)
BUANG = {'c43', 'c44', 'c45', 'c46'}   # foto dengan teks rusak
ada_foto = lambda s: os.path.exists(os.path.join(root, f"data/jft/gambar/jft-{s['id']}.webp"))
SUMBER = [('Kaiwa', 'ir1', [s for s in J('data/kaiwa/kaiwa.json')['scenes'] if s['id'] not in BUANG and ada_foto(s)]),
          ('Kaiwa SSW', 'ir2', [s for s in J('data/kaiwa/kaiwa-ssw.json')['scenes'] if ada_foto(s)])]
def umum(jp): return len(re.sub(r'[、。？！…「」 　]', '', st(jp))) < 9
def tanya(jp): return bool(re.search(r'か。$|か？|？$|ですか', st(jp)))
POOL = {}   # (scene_id, judul, idx, jp, arti) per sumber
for lab, lv, sc in SUMBER:
    POOL[lab] = [(s['id'], s['judul'], i, jp, ar) for s in sc for i, (w, jp, ar) in enumerate(s['dialog']) if not umum(jp)]
def bikin(s, i, lab, lv):
    pool = POOL[lab]
    rng = random.Random(int(hashlib.md5(f"{s['id']}{i}".encode()).hexdigest()[:8], 16))
    w, jp, ar = s['dialog'][i]; L = len(st(jp))
    cand = [p for p in pool if p[0] != s['id'] and tanya(p[3]) == tanya(jp) and 0.6 * L <= len(st(p[3])) <= 1.6 * L]
    rng.shuffle(cand)
    akhir = lambda t: re.sub(r'[。？！ ]', '', st(t))[-2:]
    cand.sort(key=lambda p: (akhir(p[3]) != akhir(jp), abs(len(st(p[3])) - L)))   # utamakan akhiran kalimat sama & panjang mirip (lebih mengecoh)
    pil, tema, vistos = [], set(), {st(jp)}
    for p in cand:
        if p[0] in tema or st(p[3]) in vistos: continue
        pil.append(p); tema.add(p[0]); vistos.add(st(p[3]))
        if len(pil) == 2: break
    if len(pil) < 2: return None
    opsi = [(jp, ar, None)] + [(p[3], p[4], p[1]) for p in pil]
    pos = rng.randrange(3); opsi.insert(pos, opsi.pop(0))
    baris = [f'{d[0]}「{d[1] if k != i else "（　）"}」' for k, d in enumerate(s['dialog'])]
    return {'sec': 'conv', 'lv': lv, 'pre': s['judul'] + '.', 'q': '\n'.join(baris), 'o': [o[0] for o in opsi], 'a': pos, 'n': 'Sesuai konteks percakapan.',
            'img': f"data/jft/gambar/jft-{s['id']}.webp", 'ref': f"表現 {lab} · {s['id']}", 'kw': 1,
            'penjelasan': {'benar': 'Sesuai konteks percakapan.', 'terjemahan': ' / '.join(f'{d[0]}: {d[2]}' for d in s['dialog']),
                           'opsi': [{'teks': o[0], 'arti': o[1], 'kenapa': 'Benar. Cocok dengan kalimat sebelum dan sesudahnya.' if o[2] is None else f'Salah: kalimat ini dipakai pada situasi lain ({o[2]}).'} for o in opsi]}}
def pilih_baris(s):
    c = [i for i, d in enumerate(s['dialog']) if not umum(d[1]) and 0 < i < len(s['dialog'])]
    c = c or [i for i, d in enumerate(s['dialog']) if not umum(d[1])]
    return c
daftar = []
for lab, lv, sc in SUMBER:
  for urut in (0, 1):   # Q pertama semua adegan dulu, lalu Q kedua → tersebar antar paket
    for s in sc:
        c = pilih_baris(s)
        if len(c) <= urut: continue
        rng = random.Random(int(hashlib.md5(s['id'].encode()).hexdigest()[:8], 16)); c = c[:]; rng.shuffle(c)
        q = bikin(s, c[urut], lab, lv)
        if q: daftar.append(q)
path = os.path.join(root, 'data/jft/tryout.json'); T = json.load(open(path, encoding='utf-8'))
def gram(q):   # isian tata bahasa = kalimat berlubang tanpa dialog dan tanpa pertanyaan "bilang apa"
    s = q['q']; return q['sec'] == 'conv' and ('（' in s or '___' in s) and not ('「' in s and '（' in s) and not re.search(r'言いますか|いいますか|どう 言|どう いい|何と 聞|なんと 聞|聞きます', s) and not q.get('kw') and not q.get('hg')
ada = {(q['ref'], q['q']) for p in T['paket'] for q in p['soal'] if q.get('kw')}
paket = [p for p in T['paket'] if re.fullmatch(r'ft\d\d', p['id'])]
dipasang = 0; k = 0
for q in daftar:
    if (q['ref'], q['q']) in ada: continue
    # cari paket berikutnya yang masih punya > 3 soal tata bahasa
    for _ in range(len(paket)):
        pk = paket[k % len(paket)]; k += 1
        g = [i for i, x in enumerate(pk['soal']) if gram(x)]
        if len(g) > 0 and not any(x.get('ref') == q['ref'] for x in pk['soal']):
            pk['soal'][g[0]] = q; dipasang += 1; break
    else: break
# foto eksklusif: lepas foto yang sama dari soal lain
foto = {q['img'] for p in T['paket'] for q in p['soal'] if q.get('kw')}
lepas = 0
for p in T['paket']:
    for q in p['soal']:
        v = q.get('img')
        if v and not q.get('kw') and any(v.endswith(f.split('/')[-1]) or f.endswith(v.split('/')[-1]) for f in foto) and not q.get('hg'):
            q.pop('img', None); q.pop('pic', None); lepas += 1
        elif q.get('pic') and not q.get('kw') and any(q['pic'].split('/')[-1].replace('.webp', '') == f.split('/')[-1].replace('.webp', '') for f in foto): q.pop('pic', None); lepas += 1
for p in T['paket']:
    for x in p['soal']: assert 0 <= x['a'] < len(x['o']) and len(set(x['o'])) == len(x['o']), (p['id'], x['q'])
json.dump(T, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
tot = sum(1 for p in paket for x in p['soal'] if x['sec'] == 'conv'); g = sum(1 for p in paket for x in p['soal'] if gram(x))
print(f'dipasang {dipasang} soal dari {len(daftar)} yang tersedia · foto dilepas dari {lepas} soal lain · tata bahasa kini {g}/{tot} = {100 * g / tot:.0f}%')
