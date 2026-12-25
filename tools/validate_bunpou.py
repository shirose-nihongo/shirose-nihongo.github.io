#!/usr/bin/env python3
"""Validasi data/bunpou-n1.json & n2: entri lama (dibanding git ref) tetap di posisinya,
field lengkap, contoh memuat pola, tak ada kalimat contoh ganda antar level.
Jalankan: python3 tools/validate_bunpou.py [git-ref, default HEAD]"""
import collections, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REQUIRED = ['pola', 'kata', 'kana', 'arti', 'penjelasan', 'rumus', 'contoh', 'arti_contoh']
KK = {'jisho', 'ta', 'nai', 'te', 'masu', 'kanou', 'ba', 'ikou', 'ukemi'}

# Pola yang bentuknya berubah dalam kalimat: regex atas contoh tanpa furigana & spasi.
# Kunci = pola tanpa furigana.
CONTOH = {
    '~るまでだ': 'くまでだ',
    'を余儀なくされる': 'を余儀なくされ',
    '塗れ': 'まみれ',
    '~たまでだ': 'たまでです',
    'katakerja+ままに': 'られるままに',
    'ものと思う': 'ものと思います',
    'てやまない': 'てやみません',
    'ぐらいなら': 'くらいなら',
    'でもなんでもない': 'でも何でもない',
    'だに+しない': 'だにしなかった',
    'い-katasifat+もなんともない': 'くもなんともない',
    'katakerja+だに': 'するだに',
    'でなくてなんだろう': 'でなくて何だろう',
    'katakerjaもの(だろう)か': 'ないものか',
    'katakerja+みせる': 'てみせる',
    'katasifat限りだ': 'い限りだ',
    'めく・めいた': 'めいて',
    'には及ばない': 'には及びません',
    'を禁じ得ない': 'を禁じ得なかった',
    'に堪えない': 'に堪えなかった',
    'を余儀なくさせる': 'を余儀なくさせ',
    '羽目になる': '羽目になっ',
    '術がない': '術がなかった',
    'ずに済む': 'ずに済ん',
    'てならない': 'でならない',
    'が気になる': 'が気になって',
    '〜ようではないか': 'そうではないか',
    'どころではない': 'どころではなかった',
    'てしょうがない': 'てしょうがなく',
    'だけのことはある': 'だけのことはあって',
    'てはいられない': 'んではいられない',
    'に気をつける': 'に気をつけて',
    'お～願う': 'お待ち願います',
    'はたして': '果たして',
    '甲斐がある': '甲斐があって',
    'かねる': 'いたしかねます',
    'ては〜ては': 'んでは.*んでは',
    '抜く': 'き抜いた',
    'たって': 'いだって',
    'てでも': 'んででも',
    '精々': 'せいぜい',
    '生かす': 'を生かして',
    'も又': 'もまた',
    '後(の)katabenda': 'あとの',
    '恐れがある': '恐れがあります',
    '陸に～ない': 'ろくに.*ない',
    'ていては': 'んでいては',
    'ようものなら': 'ぼうものなら',
    'てばかりはいられない': 'でばかりはいられない',
    'こなす': 'こなして',
    'までして': 'てまで',
}


def plain(s):
    return re.sub(r'\[[^\]]*\]|[\s　]', '', s)


def pattern_in(pola, contoh):
    """True bila salah satu alternatif pola ada di contoh (semua potongannya)."""
    p, c = plain(pola), plain(contoh)
    if p in CONTOH:
        return bool(re.search(CONTOH[p], c))
    for alt in re.split(r'[/・]', re.sub(r'（[^）]*）|\([^)]*\)|[①②]', '', p)):
        parts = [x for x in re.split(r'[〜～]|\.\.\.', alt) if x]
        if parts and all(x in c for x in parts):
            return True
    return False


def check(levels, old):
    errors, seen = [], collections.defaultdict(list)
    for lv, data in levels.items():
        for i, e in enumerate(data):
            seen[plain(e.get('contoh', ''))].append(f'n{lv}#{i}')
    for lv, before in old.items():
        data = levels[lv]
        if len(data) < len(before):
            errors.append(f'n{lv}: entri berkurang {len(before)} -> {len(data)}')
        for i, (a, b) in enumerate(zip(before, data)):
            extra = ('pindah', 'dari', 'skey')   # tools/pindah_kanji.py
            if any(a[k] != b.get(k) for k in ('pola', 'kata', 'kana')) or [k for k in a if k not in extra] != [k for k in b if k not in extra]:
                errors.append(f'n{lv}#{i}: pola/kata/kana/susunan field berubah')
        for i, e in enumerate(data):
            where = f"n{lv}#{i} {plain(e.get('pola', ''))}"
            missing = [k for k in REQUIRED if not e.get(k)]
            if missing:
                errors.append(f'{where}: field kosong {missing}')
                continue
            if set(e) - set(REQUIRED) - {'kk', 'pindah', 'dari', 'skey'} or set(e.get('kk', [])) - KK:
                errors.append(f'{where}: field/kk tak dikenal')
            if not pattern_in(e['pola'], e['contoh']):
                errors.append(f"{where}: pola tak terlihat di contoh: {plain(e['contoh'])}")
            for text in [e['pola'], e['penjelasan'], e['contoh'], *e['rumus']]:
                bare = re.sub(r'(?<=kerja|sifat)\[[^\]]*\]', '', text)
                bare = re.sub(r'[㐀-鿿々]+\[[ぁ-ゖァ-ヺー]+\]', '', bare)
                if re.search(r'[㐀-鿿々\[\]]', bare):
                    errors.append(f'{where}: furigana bolong/rusak: {text}')
            if i >= len(before) and any(plain(x['pola']) == plain(e['pola']) for x in data[:i]):
                errors.append(f'{where}: pola ganda')
    for sentence, at in seen.items():
        if len(at) > 1 and any(x.startswith(('n1#', 'n2#')) for x in at):
            errors.append(f'contoh ganda {at}: {sentence}')
    return errors


def main():
    ref = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'
    levels = {n: json.loads((ROOT / f'data/bunpou-n{n}.json').read_text()) for n in (1, 2, 3, 4, 5)}
    old = {n: json.loads(subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{ref}:data/bunpou-n{n}.json']))
           for n in (1, 2)}
    errors = check(levels, old)
    print('\n'.join(errors))
    print(f'n1={len(levels[1])} n2={len(levels[2])} masalah={len(errors)}')
    sys.exit(bool(errors))


if __name__ == '__main__':
    assert pattern_in('も〜ば〜も', '味[あじ]も よければ 値段[ねだん]も') and not pattern_in('ばかりか', 'ばかりだ')
    main()
