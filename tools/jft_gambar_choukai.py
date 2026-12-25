#!/usr/bin/env python3
"""Pasang gambar adegan ke soal choukai dan percakapan JFT menurut situasinya. Gambar yang berkasnya belum ada dilewati, jadi
jalankan lagi setelah gambar baru dipasang. Pakai: python3 -I tools/jft_gambar_choukai.py ; lalu node tools/build-tryout-index.mjs"""
import collections, json, os, re, subprocess

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
TRY = 'data/jft/tryout.json'
# (pola, kode gambar) dicoba berurutan: pertama pada kalimat situasi, lalu pada isi percakapan. Kode pertama yang ada dipakai.
ATURAN = [
    (r'医者|かんじゃ|かんごし', None, ['c09']), (r'かんこうあんない|観光案内', None, ['c69']), (r'電気屋', None, ['c14']),
    (r'テレビ', None, ['c61']), (r'マンション', None, ['c23']), (r'ゆうえんち|遊園地', None, ['c68']),
    (r'(町|市|まち)の ?(ほうそう|放送|お知らせ)', None, ['c21']),
    (r'アナウンス|お知らせです|おしらせします', r'でんしゃ|電車|ばんせん|番線', ['c67', 'c18']),
    (r'アナウンス|お知らせです|おしらせします', r'じしん|地震|かじ|火事|ひなん|避難', ['c70', 'c02']),
    (r'アナウンス|お知らせです|おしらせします', r'店|レストラン|きゃく|客', ['c68', 'c12']),
    (r'ごみ', None, ['c65', 'c23']), (r'不動産', None, ['c66', 'c25']),
    (r'案内所', None, ['c69', 'c18']), (r'道で|道を|どう 行き|どう いき|いきたい', None, ['c21']),
    (r'料理|りょうり', None, ['c60', 'c24']), (r'そうじ|掃除|せんたく|洗濯', None, ['c63', 'c24']),
    (r'でかける|出かける|天気', None, ['c62', 'c24']), (r'家で|うちで|親子|家族', None, ['c61', 'c24']),
    (r'電話|もしもし', None, ['c03']), (r'やっきょく|薬局', None, ['c11']), (r'びょういん|病院', None, ['c09']),
    (r'ゆうびん|郵便|にもつを 送', None, ['c26']), (r'銀行|ぎんこう', None, ['c27']), (r'市役所|しやくしょ', None, ['c25']),
    (r'図書館|としょかん', None, ['c28']), (r'ホテル', None, ['c37']), (r'バス', None, ['c20']), (r'駅|えき', None, ['c18']),
    (r'学校|先生|せんせい|教室', None, ['c29']), (r'レストラン|食堂|しょくどう', None, ['c16']),
    (r'キッチン|ちゅうぼう', None, ['c07']), (r'建設|工事', None, ['c06']), (r'工場', None, ['c34']),
    (r'コンビニ', None, ['c13']), (r'服|ふく|シャツ|くつ', None, ['c14']), (r'スーパー', None, ['c12']),
    (r'アパート|大家|となりの', None, ['c23']), (r'店', None, ['c14', 'c12']),
    (r'会社|同僚|事務|しごと|仕事|会議', None, ['c71', 'c01', 'c02']),
]


def ada(kode):
    return os.path.exists(f'data/jft/gambar/jft-{kode}.webp')


def pilih(say):
    baris = say.split('\n')
    situasi = '' if re.match(r'[男女]：', baris[0]) else baris[0]
    for teks in (situasi, say):
        for pola, dan, kode in ATURAN:
            if re.search(pola, teks) and (not dan or re.search(dan, say)):
                return next((k for k in kode if ada(k)), 'c17')
    return 'c17'


T = json.load(open(TRY, encoding='utf-8'))
# mulai lagi dari gambar di main, supaya gambar pengganti sementara diganti yang lebih pas
awal = json.loads(subprocess.run(['git', 'show', 'origin/main:' + TRY], capture_output=True, check=True).stdout)
for s, m in zip((s for p in T['paket'] for s in p['soal']), (s for p in awal['paket'] for s in p['soal']), strict=True):
    s.pop('img', None)
    if m.get('img'):
        s['img'] = m['img']
n = collections.Counter()
for s in (s for p in T['paket'] for s in p['soal'] if s['sec'] == 'listening' or s['sec'] == 'conv' and s.get('g') != 'bunpou'):
    n['soal'] += 1
    kode = None if s.get('img') and not s['img'].endswith('jft-c46.webp') else pilih(s.get('say') or s['q'])
    if kode:
        s['img'] = f'data/jft/gambar/jft-{kode}.webp'
        n['dipasang'] += 1
    n['bergambar'] += bool(s.get('img'))
json.dump(T, open(TRY, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(dict(n))
