#!/usr/bin/env python3
"""Dokkai tryout mengikuti contoh resmi JFT-Basic: tanpa furigana, 3 pilihan, 2 soal per teks (6 teks per paket).
Soal (2) dibuat dari isi teksnya sendiri, jadi kuncinya pasti benar: pernyataan yang cocok dengan tabel, ucapan siapa,
atau kalimat asli lawan kalimat yang angkanya diubah. Idempoten.
Pakai: python3 -I tools/jft_dokkai_standar.py ; lalu node tools/build-tryout-index.mjs"""
import collections, json, os, random, re, zlib

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
TRY = 'data/jft/tryout.json'
ANGKA = '０１２３４５６７８９'


def polos(x):
    """Buang furigana di seluruh struktur."""
    if isinstance(x, str):
        return re.sub(r'\[[^\]]*\]', '', x)
    if isinstance(x, list):
        return [polos(v) for v in x]
    if isinstance(x, dict):
        return {k: polos(v) for k, v in x.items()}
    return x


def rapat(t):
    return re.sub(r'\s', '', t)


def dari_tabel(f, r):
    th, rows = f.get('th') or [], f.get('rows') or []
    if len(rows) < 3 or len(th) != len(rows[0]):
        return None
    for i in r.sample(range(1, len(th)), len(th) - 1):
        kolom = [b[i] for b in rows]
        if len({rapat(v) for v in kolom}) < 3 or not rapat(th[i]) or len({rapat(b[0]) for b in rows}) != len(rows):
            continue
        baris = r.sample(rows, len(rows))
        buat = lambda a, v: f'「{a}」の「{th[i]}」は「{v}」です。'
        benar = buat(baris[0][0], baris[0][i])
        salah = []
        for b in baris[1:]:
            v = next(v for v in r.sample(kolom, len(kolom)) if rapat(v) != rapat(b[i]))
            salah.append(buat(b[0], v))
        return '表と　合って　いるのは　どれですか。', benar, salah[:2]


def dari_ucapan(f, r):
    ucap = [(n, t) for n, t in f.get('lines') or []] or re.findall(r'【([^】]+)】[★☆\s]*([^【]+)', f.get('p', ''))
    ucap = [(n.strip(), t.strip()) for n, t in ucap]
    if len(ucap) and ':' not in ucap[0][0] and '：' in ucap[0][1]:   # 【A】アヤさん：…
        ucap = [tuple(t.split('：', 1)) for _, t in ucap if '：' in t]
    orang = sorted({n for n, _ in ucap})
    if len(orang) < 2:
        return None
    for n, t in r.sample(ucap, len(ucap)):
        kal = [k + '。' for k in re.split(r'。', t) if 6 <= len(rapat(k)) <= 45]
        if not kal:
            continue
        k = r.choice(kal)
        if sum(k[:-1] in x for _, x in ucap) != 1:
            continue
        lain = [m for m in orang if m != n]
        if len(lain) < 2:
            lain_kal = [x + '。' for m, u in ucap if m != n for x in u.split('。') if 6 <= len(rapat(x)) <= 45]
            if len(lain_kal) < 2:
                continue
            return f'{n}が　言った　ことは　どれですか。', k, r.sample(lain_kal, 2)
        return f'「{k}」と　言った　人は　だれですか。', n, r.sample(lain, 2)


def dari_angka(f, r):
    teks = '\n'.join(f.get(k) or '' for k in ('big', 'sub', 'p', 'note'))
    box = f.get('box')
    if box:
        teks += '\n' + '\n'.join(box)
    kal = [k.strip(' ・＊*●（）') for k in re.split(r'[\n。]', teks)]
    kal = [k for k in kal if 8 <= len(rapat(k)) <= 55 and re.search(f'[{ANGKA}]', k) and k.count('（') == k.count('）') and '【' not in k]
    for k in r.sample(kal, len(kal)):
        m = list(re.finditer(f'[{ANGKA}]+(?:[,，][{ANGKA}]{{3}})*', k))[-1]
        v = int(''.join(str(ANGKA.index(c)) for c in m[0] if c in ANGKA))
        satuan = k[m.end():m.end() + 1]
        batas = {'月': 12, '日': 31, '時': 24, '分': 59}.get(satuan, 10 ** 9)
        langkah = max(1, 10 ** (len(str(v)) - 2))
        lain = [x for x in (v - 2 * langkah, v - langkah, v + langkah, v + 2 * langkah) if 0 < x <= batas and x != v]
        salah = []
        for x in r.sample(lain, len(lain)):
            teks_x = f'{x:,}' if ',' in m[0] or '，' in m[0] else str(x)
            s = k[:m.start()] + ''.join(ANGKA[int(c)] if c.isdigit() else c for c in teks_x) + k[m.end():]
            if rapat(s) not in rapat(teks) and s not in salah:
                salah.append(s)
        if len(salah) >= 2:
            return 'お知らせの　内容と　合って　いるのは　どれですか。', k + '。', [s + '。' for s in salah[:2]]


def soal_dua(f, r):
    for g in (dari_tabel, dari_ucapan, dari_angka):
        h = g(f, r)
        if h and len({rapat(x) for x in [h[1], *h[2]]}) == 3:
            return h


def tiga_opsi(s, r):
    s.update(q=polos(s['q']), o=polos(s['o']), fl=polos(s['fl']))
    opsi = (s.get('penjelasan') or {}).get('opsi') or [{'teks': t, 'arti': '', 'kenapa': ''} for t in s['o']]
    buang = set(r.sample([i for i in range(len(s['o'])) if i != s['a']], len(s['o']) - 3))
    sisa = [i for i in range(len(s['o'])) if i not in buang]
    s['o'], opsi, s['a'] = [s['o'][i] for i in sisa], [opsi[i] for i in sisa], sisa.index(s['a'])
    for o, t in zip(opsi, s['o']):
        o['teks'] = t
    s.setdefault('penjelasan', {'benar': s.get('n', '')})['opsi'] = opsi


def paket(p):
    baca = [s for s in p['soal'] if s['sec'] == 'reading']
    if not baca or baca[0]['q'].startswith('（１）'):
        return 0
    r = random.Random(zlib.crc32(p['id'].encode()))
    calon = collections.defaultdict(list)   # jenis dokumen -> [(soal, soal_dua)]
    ada = set()
    for s in baca:
        f = polos(s['fl'])
        kunci = rapat(json.dumps(f, ensure_ascii=False))
        h = soal_dua(f, r)
        if h and kunci not in ada:
            ada.add(kunci)
            calon[f.get('k')].append((s, h))
    pilih = []
    while len(pilih) < len(baca) // 2 and any(calon.values()):
        for k in sorted(calon, key=lambda k: -len(calon[k])):
            if calon[k] and len(pilih) < len(baca) // 2:
                pilih.append(calon[k].pop(0))
    assert len(pilih) == len(baca) // 2, (p['id'], len(pilih), len(baca))
    baru = []
    for s, (q, benar, salah) in pilih:
        tiga_opsi(s, r)
        o = [benar, *salah]
        r.shuffle(o)
        a = o.index(benar)
        cek = 'Benar: sesuai dengan isi teks.'
        dua = {**s, 'q': '（２）' + q, 'o': o, 'a': a, 'n': f'Jawabannya「{benar}」, sesuai isi teks.',
               'penjelasan': {'benar': f'Jawabannya「{benar}」, sesuai isi teks.',
                              'opsi': [{'teks': t, 'arti': '', 'kenapa': cek if t == benar else 'Salah: tidak sesuai dengan teks.'} for t in o]}}
        dua.pop('qja', None)
        s['q'] = '（１）' + s['q']
        baru += [s, dua]
    i = p['soal'].index(baca[0]) if baca[0] in p['soal'] else next(i for i, s in enumerate(p['soal']) if s['sec'] == 'reading')
    lain = [s for s in p['soal'] if s['sec'] != 'reading']
    awal = sum(1 for s in p['soal'][:i] if s['sec'] != 'reading')
    p['soal'] = lain[:awal] + baru + lain[awal:]
    return len(baru)


T = json.load(open(TRY, encoding='utf-8'))
n = 0
for p in T['paket']:
    awal = len(p['soal'])
    n += paket(p)
    assert len(p['soal']) == awal
json.dump(T, open(TRY, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('soal dokkai:', n)
