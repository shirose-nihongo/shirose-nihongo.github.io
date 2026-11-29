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
        if 'H' in e: d['nanti'] = e['H']
        data.append(d)
    assert [d['bab'] for d in data] == sorted(d['bab'] for d in data)
    assert set(d['bab'] for d in data) == set(range(1, 19)), lv
    json.dump(data, open(f'data/bunpou-{lv}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    kanji_polos = [d['no'] for d in data if re.search(r'[㐀-鿿]', re.sub(r'[㐀-鿿々]+\[[^\]]+\]', '', d['contoh']))]
    per = [sum(d['bab'] == b for d in data) for b in range(1, 19)]
    print(lv, len(data), 'pola | per bab', per, '| hafal dulu', sum('nanti' in d for d in data), '| contoh tanpa furigana', kanji_polos)
