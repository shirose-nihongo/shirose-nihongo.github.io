#!/usr/bin/env python3
"""Perbaiki Dokkai (reading) di data/jft/tryout.json — kalimat pengisi formal (banyak kanji N3) SENGAJA DIPERTAHANKAN sebagai pengecoh:
 1. Tambah baris UMPAN (kalimat negasi dengan angka/jam/tanggal yang digeser) pada pengumuman yang punya angka.
 2. Pengecoh otomatis yang lemah ("bukan keterangan yang tertulis") diganti: isi baris lain yang sejenis atau angka yang digeser.
 3. Kata hafalan (kosakata ir0/1/2 kanji murni & tak ambigu, verba berkelompok) yang masih ditulis hiragana → kanji + furigana `漢字[かな]`.
Idempoten. Pakai: python3 -I tools/jft_dokkai_kanji.py [--dry] [--show] [--top]"""
import json, re, sys, collections, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda p: json.load(open(os.path.join(root, p), encoding='utf-8'))
KJ = re.compile(r'[一-鿿々]'); HIRA = 'ぁ-ゖー'
K = {x['k'] for f in ('ir0', 'ir1', 'ir2') for x in J(f'data/kanji-{f}.json')}
N43 = {x['k'] for f in ('n5', 'n4', 'n3') if os.path.exists(os.path.join(root, f'data/kanji-{f}.json')) for x in J(f'data/kanji-{f}.json')} | K
FILL_LAMA = {
 "詳細は下記のとおりです。関係する方は必ず目を通してください。": "今日[きょう]の 事[こと]は 下[した]に 書[か]いて あります。みんな 読[よ]んで ください。",
 "平素よりご利用いただき、誠にありがとうございます。以下の内容を必ずご確認ください。": "いつも 使[つか]って いただき、ありがとうございます。下[した]の 話[はなし]を 読[よ]んで ください。",
 "掲載している内容を十分に確認し、間違いのないように御注意ください。": "書[か]いて ある 事[こと]を よく 見[み]て、気[き]を つけて ください。",
 "内容をよくお読みのうえ、ご理解とご協力をお願いいたします。": "大切[たいせつ]な 話[はなし]ですから、よく 読[よ]んで 協力[きょうりょく]して ください。",
 "皆様に安心して利用していただくため、重要な事項を次のとおりまとめました。": "みなさんが 気[き]もちよく 使[つか]えるように、大切[たいせつ]な 事[こと]を 書[か]きました。",
 "不明な点があれば、遠慮なく確認してください。よろしくお願いいたします。": "わからない 事[こと]が あれば、気軽[きがる]に 人[ひと]に 聞[き]いて ください。",
 "皆様の御意見や御要望は、今後の改善の参考にさせていただきます。": "みなさんの 意見[いけん]は、これから 大切[たいせつ]に 考[かんが]えます。",
 "次の件について連絡します。内容を確認のうえ、適切に対応してください。": "つぎの 事[こと]を おしらせします。よく 読[よ]んで ください。",
 "不明な点がある場合は、担当の係員まで遠慮なくお尋ねください。": "わからない 事[こと]が あれば、人[ひと]に 聞[き]いて ください。",
 "周囲の方の迷惑にならないよう、各自で責任を持って行動してください。": "まわりの 人[ひと]に めいわくを かけないように、気[き]を つけて ください。",
 "お預かりした個人情報は適切に管理し、目的以外には使用いたしません。": "名前[なまえ]や 住[す]んで いる ところは 大切[たいせつ]に 管理[かんり]して、ほかの 事[こと]には 使[つか]いません。",
}
# label baris pengisi (banyak kanji di luar daftar hafalan) → hiragana/kanji hafalan
LABEL_LAMA = {"ご案内": "あんない", "お知らせ": "おしらせ", "お願い": "おねがい", "概要": "まとめ", "補足": "つけたし", "その他": "そのほか", "用件": "用事[ようじ]",
         "お問い合わせ": "お問[と]い合[あ]わせ", "注意事項": "ちゅうい", "個人情報": "こじんじょうほう"}
FILL = {}; LABEL = {}   # pengisi N3 dipertahankan (pengecoh)
for v in FILL_LAMA.values():
    bad = [c for c in KJ.findall(v) if c not in K]
    assert not bad, (v, bad)
# --- kamus kata hafalan: kanji murni, tak ambigu ---
amb = collections.defaultdict(set)
def tambah(kata, kana):
    kata, kana = kata.strip(), kana.strip()
    if not kata or not re.fullmatch(r'[一-鿿々]+', kata) or not re.fullmatch(r'[ぁ-ゖー]+', kana) or len(kana) < 2: return
    if all(c in K for c in kata): amb[kana].add(kata)
for f in ('ir0', 'ir1', 'ir2'):
    for w in J(f'data/kosakata-{f}.json'): tambah(w['kata'], w['kana'])
    for x in J(f'data/kanji-{f}.json'):
        for c in x.get('c', []): tambah(c['k'], c['r'])
# --- bentuk verba (kelompok 1/2/3 dari tanda ［n］ pada kosakata) yang kanjinya semua hafalan ---
TE = {'う': 'って', 'つ': 'って', 'る': 'って', 'む': 'んで', 'ぶ': 'んで', 'ぬ': 'んで', 'く': 'いて', 'ぐ': 'いで', 'す': 'して'}
I_ = {'う': 'い', 'つ': 'ち', 'る': 'り', 'む': 'み', 'ぶ': 'び', 'ぬ': 'に', 'く': 'き', 'ぐ': 'ぎ', 'す': 'し'}
A_ = {'う': 'わ', 'つ': 'た', 'る': 'ら', 'む': 'ま', 'ぶ': 'ば', 'ぬ': 'な', 'く': 'か', 'ぐ': 'が', 'す': 'さ'}
def bentuk(w, kana, g):
    """dict bentuk-kamus → daftar bentuk teks (ます/ません/ました/て/ない/た). w & kana berakhiran okurigana yang sama."""
    if g == 3 and w.endswith('する') and kana.endswith('する'):
        b, k = w[:-2], kana[:-2]; return [(k + x, b + x) for x in ('します', 'しません', 'しました', 'して', 'しない', 'した', 'する')]
    if g == 3 and w == '来る': return []
    if not w or not kana or w[-1] != kana[-1]: return []
    if g == 2 and w.endswith('る'):
        b, k = w[:-1], kana[:-1]; return [(k + x, b + x) for x in ('ます', 'ません', 'ました', 'て', 'ない', 'た', 'る')]
    if g == 1 and w[-1] in TE:
        e = w[-1]; b, k = w[:-1], kana[:-1]
        te = 'って' if w == '行く' else TE[e]
        out = [(k + I_[e] + 'ます', b + I_[e] + 'ます'), (k + I_[e] + 'ません', b + I_[e] + 'ません'), (k + I_[e] + 'ました', b + I_[e] + 'ました'), (k + te, b + te), (k + A_[e] + 'ない', b + A_[e] + 'ない')]
        return out
    return []
for f in ('ir0', 'ir1', 'ir2', 'n5', 'n4'):
    fp = os.path.join(root, f'data/kosakata-{f}.json')
    if not os.path.exists(fp): continue
    for w in J(f'data/kosakata-{f}.json'):
        if 'KK' not in (w.get('pos') or []): continue
        kata0 = w['kata'].split('／')[0]; kana0 = w['kana'].split('／')[0]
        m = re.search(r'［(\d)］', kata0 + w['kana']); g = int(m.group(1)) if m else 0
        kata0 = re.sub(r'［\d］|（[^）]*）', '', kata0).strip(); kana0 = re.sub(r'［\d］|（[^）]*）', '', kana0).strip()
        if not g or not KJ.search(kata0) or not all(c in K for c in KJ.findall(kata0)): continue
        for kana_f, kata_f in bentuk(kata0, kana0, g):
            if len(kana_f) >= 3 and re.fullmatch(r'[ぁ-ゖー]+', kana_f): amb[kana_f].add(kata_f)
KAMUS = {k: next(iter(v)) for k, v in amb.items() if len(v) == 1}
# kana yang juga kata hiragana umum dalam teks → jangan diubah
STOP = {'あした', 'きょう', 'ところ', 'ひと', 'こと', 'もの', 'ここ', 'いま', 'した', 'うえ', 'なか', 'まえ', 'あと', 'みせ', 'いえ', 'うち', 'おと', 'ため'}
KAMUS = {k: v for k, v in KAMUS.items() if k not in STOP}
POLA = re.compile(r'(?<![' + HIRA + r'一-鿿々\[])(' + '|'.join(sorted(map(re.escape, KAMUS), key=len, reverse=True)) + r')(?=(?:から|まで|ください|あります|います|いる|ある|[はがをにでへともの])|[^' + HIRA + r']|$)') if KAMUS else None
# kata dengan kanji di luar daftar hafalan → hiragana (bacaan dari kosakata semua level; yang ambigu/tak ketemu dibiarkan)
BACA = collections.defaultdict(set)
for f in ('n5', 'n4', 'n3', 'n2', 'n1', 'ir0', 'ir1', 'ir2'):
    fp = os.path.join(root, f'data/kosakata-{f}.json')
    if not os.path.exists(fp): continue
    for w in J(f'data/kosakata-{f}.json'):
        kata, kana = w['kata'].strip(), w['kana'].strip()
        if re.fullmatch(r'[一-鿿々]+[ぁ-ゖ]{0,3}', kata) and re.fullmatch(r'[ぁ-ゖー]+', kana) and any(c not in K for c in KJ.findall(kata)): BACA[kata].add(kana)
BACA = {k: next(iter(v)) for k, v in BACA.items() if len(v) == 1}
POLA2 = re.compile('|'.join(sorted(map(re.escape, BACA), key=len, reverse=True))) if BACA else None
def kanakan(s):
    return s   # kanji N3 di luar daftar hafalan sengaja dibiarkan (pengecoh)
def kanjikan(s):
    s = kanakan(s) if isinstance(s, str) else s
    return POLA.sub(lambda m: f'{KAMUS[m.group(1)]}[{m.group(1)}]', s) if (POLA and isinstance(s, str)) else s
# --- umpan & pengecoh ---
ARTI_ = collections.defaultdict(set)
def angka_geser(teks, d):
    m = re.search(r'[0-9０-９]+', teks)
    if not m: return None
    z = m.group(); n0 = int(z.translate(str.maketrans('０１２３４５６７８９', '0123456789'))); n = n0 + (d * 50 if n0 >= 100 else d)
    if n < 1: return None
    hasil = str(n) if z.isascii() else str(n).translate(str.maketrans('0123456789', '０１２３４５６７８９'))
    return teks[:m.start()] + hasil + teks[m.end():], z, str(n)
def ganti_arti(arti, z, n):
    zz = z.translate(str.maketrans('０１２３４５６７８９', '0123456789'))
    return re.sub(r'(?<![0-9])' + zz + r'(?![0-9])', n, arti, count=1) if re.search(r'(?<![0-9])' + zz + r'(?![0-9])', arti) else None
def tipe(t):
    t = str(t)
    if re.search(r'円|えん', t): return 'harga'
    if re.search(r'[0-9０-９]+\s*(時|じ|:|：|ふん|ぷん|分)', t): return 'jam'
    if re.search(r'[0-9０-９]+\s*(日|にち|がつ|月)|[0-9０-９]+月', t): return 'tanggal'
    if re.search(r'[0-9０-９]+\s*(人|にん|こ|個|回|かい|枚|まい|キロ|g|kg|本|台)', t): return 'jumlah'
    if re.search(r'[0-9０-９]', t): return 'angka'
    return 'teks'
# mutasi hanya masuk akal untuk harga/jam/tanggal
def boleh_mutasi(t): return tipe(t) in ('harga', 'jam', 'tanggal')
NUM = ('harga', 'jam', 'tanggal', 'jumlah', 'angka')
def isi(a): return json.load(open(a, encoding='utf-8'))
path = os.path.join(root, 'data/jft/tryout.json'); T = isi(path)
for p in T['paket']:
    for q in p['soal']:
        for o in (q.get('penjelasan') or {}).get('opsi', []):
            if o.get('arti') and o.get('teks'): ARTI_[o['teks']].add(o['arti'])
ARTI = {k: next(iter(v)) for k, v in ARTI_.items() if len(v) == 1}
st = collections.Counter()
def isi_pengisi(v): return v in FILL
for p in T['paket']:
    for q in p['soal']:
        if q['sec'] != 'reading' or not q.get('fl'): continue
        f = q['fl']; rows = f['r']
        for r in rows:
            if r[1] in FILL: r[1] = FILL[r[1]]; r[0] = LABEL.get(r[0], r[0]); st['pengisi diganti'] += 1
        data = [r for r in rows if not (len(r[1]) > 24 or '[' in r[1])]
        # umpan (deterministik per pengumuman)
        sudah = any(r[0] == 'ちゅうい' and 'ありません' in r[1] and r[1].startswith(('「', '＜')) for r in rows) or any(r[0] == '＊' for r in rows)
        umpan = None
        for r in data:
            g = angka_geser(r[1], 1)
            if g and re.search(r'[0-9０-９]+\s*[時日]', r[1]) and len(re.findall(r'[0-9０-９]+', r[1])) == 1 and g[0] not in [x[1] for x in rows] and len(r[1]) <= 20:
                umpan = (r, g); break
        if umpan and not sudah:
            r, g = umpan; rows.append(['＊', f'{r[0]}は {g[0]} では ありません。']); st['umpan ditambah'] += 1
        elif umpan: pass
        # pengecoh lemah
        pj = q['penjelasan']; op = pj['opsi']; benar = q['o'][q['a']]
        tp = tipe(benar)
        sudah_diperkuat = any(o.get('kenapa', '').startswith(('Salah: ini isi bagian', 'Salah: angkanya berbeda')) for o in op)
        lemah = [i for i, o in enumerate(op) if i != q['a'] and 'bukan keterangan yang tertulis' in o.get('kenapa', '') and not sudah_diperkuat]
        # jawaban angka/jam/harga: ganti hanya pengecoh yang BUKAN sejenis; jawaban teks: ganti paling banyak satu (jadi umpan dari isi pengumuman)
        lemah = [i for i in lemah if tipe(q['o'][i]) != tp] if tp in NUM else lemah[:1]
        if not lemah: continue
        pakai = set(q['o'])
        cand = []
        for r in data:   # 1) isi baris lain yang SEJENIS (harga/jam/tanggal/teks)
            if r[1] != benar and tipe(r[1]) == tp and not (len(r[1]) > 24) and '[' not in r[1]: cand.append((r[1], ARTI.get(r[1]) or f'isi bagian 「{r[0]}」 pada pengumuman', f'Salah: ini isi bagian 「{r[0]}」, bukan jawaban pertanyaan ini.'))
        for d in (1, -1, 2):
            g = angka_geser(benar, d) if boleh_mutasi(benar) else None
            if g: cand.append((g[0], (ARTI.get(benar) and ganti_arti(ARTI[benar], g[1], g[2])) or f'angka lain ({g[2]})', f'Salah: angkanya berbeda dari yang tertulis ({benar}).'))
        for r in data:   # 3) cadangan: baris lain beda jenis
            if r[1] != benar and tipe(r[1]) != tp and not (len(r[1]) > 24) and '[' not in r[1]: cand.append((r[1], ARTI.get(r[1]) or f'isi bagian 「{r[0]}」 pada pengumuman', f'Salah: ini isi bagian 「{r[0]}」, bukan jawaban pertanyaan ini.'))
        for i in lemah:
            while cand and cand[0][0] in pakai: cand.pop(0)
            if not cand: st['pengecoh tak bisa diganti'] += 1; continue
            teks, arti, kenapa = cand.pop(0); pakai.add(teks)
            q['o'][i] = teks; op[i] = {'teks': teks, 'arti': arti, 'kenapa': kenapa}; st['pengecoh diperkuat'] += 1
# --- kanjikan ---
def kk(q):
    q['q'] = kanjikan(q['q']); q['o'] = [kanjikan(o) for o in q['o']]
    for o in q['penjelasan']['opsi']: o['teks'] = kanjikan(o['teks'])
    f = q.get('fl')
    if f:
        for k in ('j', 's', 'f'):
            if f.get(k): f[k] = kanjikan(f[k])
        f['r'] = [[kanjikan(a), kanjikan(b)] for a, b in f['r']]
for p in T['paket']:
    for q in p['soal']:
        if q['sec'] == 'reading': before = json.dumps(q, ensure_ascii=False); kk(q); st['soal dikanjikan'] += before != json.dumps(q, ensure_ascii=False)
# --- metrik ---
def metrik():
    seen, allk, chars = set(), [], 0
    for p in T['paket']:
        for q in p['soal']:
            if q['sec'] != 'reading' or q['q'] in seen: continue
            seen.add(q['q']); f = q.get('fl') or {}
            s = re.sub(r'\[[^\]]*\]', '', ' '.join([q['q']] + [str(o) for o in q['o']] + [f.get('j', ''), f.get('s', ''), f.get('f', '')] + [x for r in f.get('r', []) for x in r]))
            allk += KJ.findall(s); chars += len(re.findall(r'[ぁ-ゖ゠-ヿ一-鿿々]', s))
    return len(allk), chars, sum(c in K for c in allk), sum(c in N43 for c in allk)
n, ch, ink, in43 = metrik()
if '--top' in sys.argv:
    seen, c = set(), collections.Counter()
    for pk in T['paket']:
        for q in pk['soal']:
            if q['sec'] != 'reading' or q['q'] in seen: continue
            seen.add(q['q']); f = q.get('fl') or {}
            t = re.sub(r'\[[^\]]*\]', '', ' '.join([q['q']] + [str(o) for o in q['o']] + [f.get('j', ''), f.get('s', ''), f.get('f', '')] + [x for r in f.get('r', []) for x in r]))
            c.update(KJ.findall(t))
    print([(k, v) for k, v in c.most_common() if k not in K][:40])
print(dict(st)); print(f'kamus {len(KAMUS)} kata · kanji {n} ({100*n/ch:.0f}% huruf) · dalam daftar hafalan JFT {100*ink/n:.0f}% · hafalan JFT + N5/N4/N3 {100*in43/n:.0f}%')
# validasi
for p in T['paket']:
    for q in p['soal']:
        assert 0 <= q['a'] < len(q['o']) and len(set(q['o'])) == len(q['o']), (p['id'], q['q'])
        if q['sec'] == 'reading': assert [o['teks'] for o in q['penjelasan']['opsi']] == q['o'], (p['id'], q['q'])
if '--show' in sys.argv:
    import random; random.seed(3); pool = [q for pk in T['paket'] for q in pk['soal'] if q['sec'] == 'reading' and q.get('fl')]
    for q in random.sample(pool, 5):
        f = q['fl']; print('---', f['j'], '|', f.get('s', '')); [print('  ', r[0], '|', r[1]) for r in f['r']]; print('  Q:', q['q'], '→', q['o'], 'benar:', q['o'][q['a']])
if '--dry' not in sys.argv: json.dump(T, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print('ditulis', path)
