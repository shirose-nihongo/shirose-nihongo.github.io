"""Urutan kosakata & kanji kata (tidak ikut tema).

Kosakata:
- Diurutkan dari mudah ke sulit, jumlah per bab rata (±58 kata).
- Bab 1–8: kata benda, kata sifat, ungkapan, angka, dan hanya kata kerja yang sangat sederhana (VERB_MUDAH).
- Setelah itu: N5 (termasuk kata kerja) → N4 → N3 → N2/N1/lainnya. Urutan kedua = bab asal (tema), supaya kata yang
  berkaitan tetap berdekatan.

Kanji:
- Bukan kanji satuan, tapi KATA berkanji dari kosakata (新しい, 学生, 電車, …).
- Hanya kata yang semua kanjinya ≤ BATAS (N5+N4). Kata dengan kanji lebih sulit (外国人登録証, 懐中電灯, …) tetap ada di
  kosakata, tapi tidak dijadikan materi kanji.
- Dibagi rata ke 50 bab, dan tidak pernah muncul sebelum katanya muncul di kosakata.
"""
import json, os, re

H = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.abspath(os.path.join(H, '..', '..', '..', 'data'))
N_BAB, BAB_AWAL = 50, 8
BATAS = ('n5', 'n4')   # level kanji yang dijadikan materi kanji
LVN = {'n5': 0, 'n4': 1, 'n3': 2, 'n2': 3, 'n1': 4}

# Kata kerja yang boleh muncul di bab 1–8: kegiatan sehari-hari paling dasar.
VERB_MUDAH = {'食べる', '飲む', '見る', '行く', '来る', '帰る', '寝る', '起きる', '買う', '読む', '書く', '聞く', '勉強する',
              '遊ぶ', '泳ぐ', '歩く', '歌う', '会う', '休む', '話す', 'する', '働く', '待つ', '作る'}

def _norm(s):
    return re.sub(r'[（(][^）)]*[）)]|[～〜]|する$|します$', '', s.split('／')[0]).strip()

KATA_LV, KANJI = {}, {}
for l in ('n5', 'n4', 'n3', 'n2', 'n1'):
    for w in json.load(open(os.path.join(DATA, f'kosakata-{l}.json'))):
        for key in (w['kata'], w['kana']):
            KATA_LV.setdefault(_norm(key), l)
    for k in json.load(open(os.path.join(DATA, f'kanji-{l}.json'))):
        KANJI.setdefault(k['k'], dict(lv=l, on=k.get('on', ''), kun=k.get('kun', ''), a=k.get('a', '')))

isk = lambda c: '一' <= c <= '鿿'
kanji_di = lambda s: [c for c in dict.fromkeys(s) if isk(c)]

def bersih(kata):
    """Bentuk kata untuk kartu kanji: varian pertama, tanpa keterangan dalam kurung."""
    return re.sub(r'[（(][^）)]*[）)]', '', kata.split('／')[0]).strip()

def lv_kanji(kata):
    ks = kanji_di(bersih(kata))
    return max((LVN.get(KANJI.get(c, {}).get('lv'), 5) for c in ks), default=-1)

def lv_kata(w):
    l = KATA_LV.get(_norm(w['kata'])) or KATA_LV.get(_norm(w['kana']))
    return LVN[l] if l else None

def tingkat(w):
    """0 = paling mudah … 3 = paling sulit."""
    l, lk, kk = lv_kata(w), lv_kanji(w['kata']), w['jenis'] == 'KK'
    if l is None:   # tidak ada di daftar JLPT: nilai dari kanji / bentuknya
        if re.match(r'^[\d０-９,〜～]', w['kata']) or w['jenis'] == 'UNG':
            l = 0 if lk <= 0 else lk
        elif re.fullmatch(r'[ァ-ヺー・\s]+', bersih(w['kata'])):
            l = 1
        else:
            l = max(lk, 1)
    l = max(l, lk - 1)   # kanji yang jauh lebih sulit dari katanya (紹介する: 紹 N2) → mundur
    l = min(l, 3)
    if kk and _norm(w['kata']) not in VERB_MUDAH:
        l = max(l, 1)   # kata kerja lain paling cepat setelah bab awal
    return l

ANGKA = lambda w: bool(re.match(r'^(何)?[\d０-９,]', w['kata']))

def _sebar(arr):
    """Deret angka/tanggal (1日, 2日, 300円, …) disebar rata di antara kata lain, tidak menumpuk di satu bab."""
    a, n = [w for w in arr if not ANGKA(w)], [w for w in arr if ANGKA(w)]
    if not n or not a: return arr
    out, step, j = [], len(a) / (len(n) + 1), 0
    for i, w in enumerate(a):
        while j < len(n) and (j + 1) * step <= i: out.append(n[j]); j += 1
        out.append(w)
    return out + n[j:]

def urut_kosakata(kos):
    """Ubah field bab pada kos (list dict dengan bab asal) → bab baru 1..50. Mengembalikan list terurut."""
    for i, w in enumerate(kos):
        w['_t'], w['_i'], w['_asal'] = tingkat(w), i, w['bab']
    q = -(-len(kos) // N_BAB)
    awal = sorted([w for w in kos if w['_t'] == 0], key=lambda w: (w['_asal'], w['_i']))[:q * BAB_AWAL]
    pakai = {id(w) for w in awal}
    sisa = sorted([w for w in kos if id(w) not in pakai], key=lambda w: (max(w['_t'] - 1, 0) if w['_t'] <= 1 else w['_t'] - 1, w['_asal'], w['_i']))
    out = _sebar(awal) + _sebar(sisa)
    for i, w in enumerate(out):
        w['bab'] = i // q + 1
    for w in out:
        for k in ('_t', '_i', '_asal'): w.pop(k)
    return out

# Frasa (ご飯を食べる, 気をつける, 知っている, 日本語で, …) bukan kartu kanji: kata intinya sudah jadi kartu sendiri.
FRASA = re.compile(r'[をが・、\s]|ている$|てみる$|[^\u4e00-\u9fff]で$|.{2,}で$|に(入れる|行く|なる|する|かかる|入る)$|^その')

def kanji_kata(kos, arti_k):
    """Kartu kanji per kata. arti_k: arti kanji satuan versi Shirose (untuk komponen)."""
    calon, seen = [], set()
    for w in kos:
        k = bersih(w['kata'])
        ks = kanji_di(k)
        if not ks or k in seen or re.match(r'^[\d０-９〜～]', k) or w['jenis'] == 'UNG' or re.search(r'[？?。！]|ください$|ます$', k) \
                or FRASA.search(k):
            continue
        if any(KANJI.get(c, {}).get('lv') not in BATAS for c in ks):
            continue
        seen.add(k)
        calon.append(dict(k=k, kana=bersih(w['kana']), a=w['arti'], vbab=w['bab'], lv=('N4' if lv_kanji(k) == 1 else 'N5'),
                          komponen=[dict(k=c, on=KANJI[c]['on'], kun=KANJI[c]['kun'], a=arti_k.get(c) or KANJI[c]['a']) for c in ks]))
    calon.sort(key=lambda x: (x['vbab'], x['lv'], len(x['k'])))
    # rata per bab: bab b diisi sampai jumlah kumulatif ≈ b × rata-rata, hanya dari kata yang sudah muncul di kosakata
    q, i = len(calon) / N_BAB, 0
    tunggu = list(calon)
    for b in range(1, N_BAB + 1):
        target = round(b * q)
        siap = [x for x in tunggu if x['vbab'] <= b]
        for x in siap[:max(0, target - i)] if b < N_BAB else siap:
            x['bab'] = b; tunggu.remove(x); i += 1
    calon.sort(key=lambda x: (x['bab'], x['vbab'], x['lv'], len(x['k'])))
    n = {}
    for x in calon:
        n[x['bab']] = n.get(x['bab'], 0) + 1
        x['n'], x['no'] = n[x['bab']], x['bab'] * 100 + n[x['bab']]
    return calon
