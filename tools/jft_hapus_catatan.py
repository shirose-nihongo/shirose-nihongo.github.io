#!/usr/bin/env python3
"""Hapus catatan pengecoh buatan di dokkai ("前回の実績：X", "「X」は別の部署…") — catatan itu menyebut opsi SALAH,
jadi murid tinggal mencoretnya. Sekalian perbaiki jam yang pas di batas tutup (dua opsi bisa dianggap benar).
Idempoten.  Pakai: python3 -I tools/jft_hapus_catatan.py ; lalu node tools/build-tryout-index.mjs"""
import json, os, re

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
BOCOR = re.compile(r'^※(参考：昨年度は「.*」でした|旧案内には「.*」と記載がありましたが|「.*」は別の部署のご案内です|前回の実績：)')
HARI = '月火水木金土日'


def polos(s):
    return re.sub(r'\[[^\]]*\]|\s', '', s or '')


def angka(s):
    return int(polos(s).translate(str.maketrans('０１２３４５６７８９', '0123456789')))


def bersihkan(o):
    """Telusuri seluruh JSON; buang baris bocoran dari setiap field 'note'. Mengembalikan jumlah baris terbuang."""
    n = 0
    if isinstance(o, dict):
        if isinstance(o.get('note'), str):
            baris = o['note'].split('\n')
            sisa = [b for b in baris if not BOCOR.match(polos(b))]
            n += len(baris) - len(sisa)
            o['note'] = '\n'.join(sisa)
        for v in o.values():
            n += bersihkan(v)
    elif isinstance(o, list):
        for v in o:
            n += bersihkan(v)
    return n


def buka_di(hari, hari_tanya):
    hari = polos(hari)
    if hari == '毎日':
        return True
    a, b = (HARI.index(x) for x in hari.split('〜'))
    return a <= HARI.index(hari_tanya) <= b


def jam_batas(soal, fl):
    """Soal "〜曜日の N時に申し込みたい": kalau ada cara lain yang TUTUP tepat N時, geser jam tutupnya 1 jam lebih awal."""
    if [polos(x) for x in fl.get('th') or []] != ['ほうほう', '曜日', '時間']:
        return 0
    m = re.match(r'(.)曜日の([0-9０-９]+)時に', polos(soal['q']))
    if not m:
        return 0
    hari, jam, n = m.group(1), angka(m.group(2)), 0
    for i, (nama, d, rentang) in enumerate(fl['rows']):
        r = re.match(r'([0-9０-９]+)：００〜([0-9０-９]+)：００', polos(rentang))
        if not r or polos(nama) == polos(soal['o'][soal['a']]) or not buka_di(d, hari) or angka(r.group(2)) != jam:
            continue
        baru = str(jam - 1).translate(str.maketrans('0123456789', '０１２３４５６７８９'))
        awal = str(angka(r.group(1))).translate(str.maketrans('0123456789', '０１２３４５６７８９'))
        fl['rows'][i] = [nama, d, f'{awal}：００〜{baru}：００']
        for o in soal.get('penjelasan', {}).get('opsi', []):   # penjelasan menyebut jam lama
            o['kenapa'] = o['kenapa'].replace(f'{angka(r.group(1))}:00〜{jam}:00', f'{angka(r.group(1))}:00〜{jam - 1}:00')
        n += 1
    return n


for path in ('data/jft/tryout.json', 'data/jft/bank.json'):
    data = json.load(open(path, encoding='utf-8'))
    baris = bersihkan(data)
    jam = 0
    if 'paket' in data:
        for p in data['paket']:
            jam += sum(jam_batas(s, s['fl']) for s in p['soal'] if s['sec'] == 'reading' and s.get('fl'))
    else:
        for item in data['read']:
            if item.get('fl'):
                jam += sum(jam_batas(q, item['fl']) for q in item.get('qs', []))
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{path}: {baris} baris bocoran dihapus, {jam} jam batas diperbaiki')
