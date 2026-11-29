#!/usr/bin/env python3
"""Bangun data/bunpou-ir{0,1,2}.json dari tools/jft-src/bunpou_ir*.txt.
Urutan pola per bab mengikuti catatan bunpou (文法ノート) di slide PPT bab tersebut; teks & contoh ditulis sendiri."""
import json, re
RB = re.compile(r'([㐀-鿿々]+)\[([^\]]+)\]')
plain = lambda t: RB.sub(r'\1', t)
kana = lambda t: RB.sub(r'\2', t)
KK = [('jisho', 'bentuk kamus'), ('masu', 'bentuk ます'), ('te', 'bentuk て'), ('ta', 'bentuk た'), ('nai', 'bentuk ない'),
      ('kanou', 'potensial'), ('ukemi', 'pasif'), ('ba', 'ば（'), ('ikou', 'volisional'), ('meirei', '命令形'), ('kinshi', '禁止'),
      ('chadame', 'ちゃだめ'), ('chatta', 'てしまいました')]
# bentuk kata kerja yang tidak tertulis eksplisit di rumus (kunci = potongan nama pola)
TAMBAH = {'ir0': {'V-ません／V-ないです': 'masu', 'あまり V-ません': 'masu', 'ごろV-ます': 'masu', '/ごろV-ます': 'masu', 'で／V-ます': 'masu', '】でV-ます': 'masu',
                  'V-ました／V-ませんでした': 'masu', '何も／どこにも': 'masu', 'どこかV-ます': 'masu'},
          'ir1': {'】でV-ます': 'masu', 'もうV-ました': 'masu', 'V-ましょうか': 'masu', '＋N①': 'jisho nai', '＋N②': 'jisho ta', 'と言っていました': 'jisho ta nai', 'と思います': 'jisho ta nai'},
          'ir2': {'可能形①': 'kanou', '可能形③': 'kanou', '受身①': 'ukemi', 'って聞きました': 'jisho ta nai', '～たら、～': 'ta', 'まだV-ます': 'masu', 'もうV-ました': 'masu te',
                  'うと思います': 'ikou', 'かどうか': 'jisho ta nai'}}
URUT_KK = [k for k, _ in KK]
# no mulai 101 supaya kartu hafalan/komentar lama tidak menempel ke pola yang salah
for lv in ('ir0', 'ir1', 'ir2'):
    out, bab, cur = [], None, None
    for n, line in enumerate(open(f'tools/jft-src/bunpou_{lv}.txt', encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if line.startswith('## '): bab = int(line[3:]); continue
        if not line.strip() or line.startswith('# '): continue
        k, v = line[0], line[1:].strip()
        assert line[1] == ' ' or (k == 'R' and line[1] == '（'), (lv, n, line)
        if k == '@': cur = {'bab': bab, '@': v}; out.append(cur)
        else: assert k not in cur, (lv, n); cur[k] = v
    data = []
    for i, e in enumerate(out):
        miss = [k for k in 'AOFRC' if k not in e]
        assert not miss, (lv, e['@'], miss)
        jp, idn = [x.strip() for x in e['C'].split(';;')]
        rumus = [x.strip() for x in e['R'].split(';;')]
        hay = ' '.join(rumus + [e['@']])
        d = {'no': 101 + i, 'pola': e['@'], 'kata': plain(e['@']), 'kana': kana(e['@']), 'arti': e['A'], 'asal': e['O'],
             'penjelasan': e['F'], 'rumus': rumus, 'note': '', 'contoh': jp, 'arti_contoh': idn, 'bab': e['bab'],
             'kk': [key for key, w in KK if w in hay]}
        for kunci, bentuk in TAMBAH[lv].items():
            if kunci in d['kata']: d['kk'] = sorted(set(d['kk']) | set(bentuk.split()), key=URUT_KK.index)
        if 'H' in e: d['nanti'] = e['H']
        data.append(d)
    assert [d['bab'] for d in data] == sorted(d['bab'] for d in data)
    assert set(d['bab'] for d in data) == set(range(1, 19)), lv
    TABEL = json.load(open('tools/jft-src/tabel_catatan.json', encoding='utf-8'))
    for e in data:
        t = TABEL.get(f"{lv}:{e['no']}")
        if t: e['tabel'] = t
    json.dump(data, open(f'data/bunpou-{lv}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    kanji_polos = [d['no'] for d in data if re.search(r'[㐀-鿿]', re.sub(r'[㐀-鿿々]+\[[^\]]+\]', '', d['contoh']))]
    per = [sum(d['bab'] == b for d in data) for b in range(1, 19)]
    print(lv, len(data), 'pola | per bab', per, '| hafal dulu', sum('nanti' in d for d in data), '| contoh tanpa furigana', kanji_polos)
