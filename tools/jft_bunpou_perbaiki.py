#!/usr/bin/env python3
"""Perbaiki soal bunpou JFT: dua jawaban benar, kata dobel, dan kalimat yang tidak masuk akal.
Data perbaikan ada di tools/jft-bunpou-perbaikan.json, kuncinya kalimat asli tanpa furigana. Idempoten.
Pakai: python3 -I tools/jft_bunpou_perbaiki.py ; lalu node tools/build-tryout-index.mjs"""
import collections, json, os, re

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
D = json.load(open('tools/jft-bunpou-perbaikan.json', encoding='utf-8'))
NGAWUR = 'Salah: bentuk ini tidak ada dalam bahasa Jepang.'
JENIS = {'kamus': 'bentuk kamus', 'ta': 'bentuk た', 'te': 'bentuk て', 'nai': 'bentuk ない',
         'nakute': 'bentuk なくて', 'masu': 'bentuk ます'}
BUTUH = {'te': 'て', 'naide': 'ないで', 'ta': 'た', 'stem': 'stem (ます-形 tanpa ます)'}


def polos(s):
    return re.sub(r'\[[^\]]*\]', '', s or '')


def ganti_opsi(s, i, teks, kenapa):
    for o in s['penjelasan']['opsi']:
        if o['teks'] == s['o'][i]:
            o.update(teks=teks, arti='', kenapa=kenapa)
    s['o'][i] = teks


def soal_baru(s, b):
    """Verba lama tidak cocok dengan polanya, jadi seluruh butir diganti."""
    pola = s['n'].split(' → ', 1)[1].strip()
    benar = b['benar']
    dari = f"{b['kamus']} ({b['arti']})"
    lain = []
    for teks, jenis in b['salah']:
        if jenis:
            lain.append({'teks': teks, 'arti': f'{JENIS[jenis]} dari {dari}',
                         'kenapa': f"Salah: Ini {JENIS[jenis]}. Pola ini membutuhkan bentuk {BUTUH[b['butuh']]}, jadi tidak cocok."})
        else:
            lain.append({'teks': teks, 'arti': f'bentuk yang salah (bukan konjugasi benar dari {polos(b["kamus"])})', 'kenapa': NGAWUR})
    opsi = lain[:]
    opsi.insert(s['a'], {'teks': benar, 'arti': f'{dari}, bentuk yang benar', 'kenapa': f'Benar. {pola}'})
    s.update(q=b['q'], o=[x['teks'] for x in opsi], n=f'{benar} → {pola}')
    s['penjelasan'] = {'benar': s['n'], 'opsi': opsi}


def perbaiki(s):
    awal = json.dumps(s, sort_keys=True)
    k = polos(s['q'])
    if k in D['soal_baru']:
        soal_baru(s, D['soal_baru'][k])
        return True
    # kata sebelum titik-titik terulang di semua opsi: 荷物を持って（持ってあげました）
    m = re.search(r'(\S+?)\s*（　）', s['q'])
    if m:
        kata = m.group(1)
        awalan = kata[:-1] if polos(kata) in ('甘い', '辛い') else kata
        if polos(kata) in ('持って', '手伝って', '甘い', '辛い') and all(o.startswith(awalan) for o in s['o']):
            s['q'] = s['q'][:m.start(1)] + s['q'][m.end(1):].lstrip()
    benar = polos(s['o'][s['a']]).replace(' ', '')
    for i in range(len(s['o'])):
        if i == s['a']:
            continue
        o = s['o'][i]
        # "高いそうです" / "静かだそうです" (katanya) sama sahnya dengan jawaban "tampaknya"
        if benar.endswith(('そう', 'そうです')) and re.search(r'(い|だ)そう(です)?$', o):
            ganti_opsi(s, i, re.sub(r'いそう(です)?$', r'くてそう\1', re.sub(r'だそう(です)?$', r'でそう\1', o)), NGAWUR)
        elif benar.endswith('すぎます') and o.endswith('すぎです'):   # "小さすぎです" diterima dalam percakapan
            ganti_opsi(s, i, o[:-2] + 'いです', NGAWUR)
        elif polos(o) in D['pengecoh'].get(k, {}):
            ganti_opsi(s, i, *D['pengecoh'][k][polos(o)])
    if k in D['kalimat']:
        s['q'] = D['kalimat'][k]
        s['penjelasan'].pop('terjemahan', None)
    return json.dumps(s, sort_keys=True) != awal


def jalan(x):
    if isinstance(x, dict):
        if x.get('g') == 'bunpou' and 'o' in x and 'penjelasan' in x:
            yield x
        for v in x.values():
            yield from jalan(v)
    elif isinstance(x, list):
        for v in x:
            yield from jalan(v)


for berkas in ('data/jft/tryout.json', 'data/jft/bank.json'):
    data = json.load(open(berkas, encoding='utf-8'))
    hitung = collections.Counter()
    for s in jalan(data):
        hitung['soal'] += 1
        hitung['diubah'] += perbaiki(s)
        assert len({o.replace(' ', '') for o in s['o']}) == len(s['o']), (s['q'], s['o'])
        assert [o['teks'] for o in s['penjelasan']['opsi']] == s['o'], (s['q'], s['o'])
    if hitung['diubah']:
        json.dump(data, open(berkas, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(berkas, dict(hitung))
