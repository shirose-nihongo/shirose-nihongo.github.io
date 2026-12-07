"""Bangun kurikulum 50 bab: kosakata, bunpou, kanji (JSON + MD)."""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from tema import TEMA, TAHAP
from plan import MERGE, ASSIGN
from vocab50 import build as build_vocab, ORD, NAMA, norm
import ex_a, ex_b, ex_c
from partikel import PARTIKEL
from tulis_a import TULIS as _TA
from tulis_b import TULIS as _TB
from tulis_c import TULIS as _TC
from ubah_arti import ubah
from urut import urut_kosakata, kanji_kata
from topik import topik, TOPIK
from arti_kanji import A as ARTI_K
TULIS = {**_TA, **_TB, **_TC}
EX = {**ex_a.EX, **ex_b.EX, **ex_c.EX}
R = os.path.join(H, '..', '..', 'irodori-rapi', 'data')
OUT = os.path.join(H, '..')
os.makedirs(os.path.join(OUT, 'data'), exist_ok=True)
BP = {f"{i}-{x['no']}": x for i in range(3) for x in json.load(open(os.path.join(R, f'bunpou-ir{i}.json')))}
KJ = [k for i in range(3) for k in json.load(open(os.path.join(R, f'kanji-ir{i}.json')))]
st = lambda s: re.sub(r'\[[^\]]*\]', '', s)

# ---------- rumus khusus A1 (tanpa perubahan bentuk kata kerja) ----------
RUMUS_A1 = {
 '0-503': ['KK-ます ＋ か？', 'terima: はい、お願いします／tolak: いいえ、けっこうです'],
 '0-505': ['KK-ます → KK-ません', 'objek を → は dalam kalimat negatif'],
 '1-404': ['KB ＋ でしょう（雨でしょう）', 'KSい ＋ でしょう（寒いでしょう）', 'KSな（tanpa だ）＋ でしょう'],
 '1-405': ['KB ＋ かもしれません', 'KSい ＋ かもしれません', 'KSな（tanpa だ）＋ かもしれません'],
 '1-1204': ['KSい（～い）＋ くないですか', 'KSな／KB ＋ じゃないですか'],
 '1-902': ['KB1 ＋ は ＋ KB2 ＋ が ＋ KS ＋ です'],
 '2-202': ['KSい ＋ し', 'KSな／KB ＋ だ ＋ し'],
 '1-1201': ['KSい（～い）＋ そうです', 'KSな ＋ そうです', 'いい → よさそうです'],
 '1-803': ['tempat ＋ へ／に ＋ KB を ＋ KK-ます（buang ます）＋ に ＋ 行きませんか', 'tempat ＋ へ ＋ KB(kegiatan) ＋ に ＋ 行きませんか'],
}
POLA_A1 = {'0-503': 'V-ますか？', '0-505': '（N は）V-ません'}
NOTE = {'1-1204': ''}
PENJ = {
 '2-1202': 'Menyatakan batas waktu: suatu keadaan berlangsung sampai kejadian lain terjadi. Bisa juga dengan kata benda: 5時まで.',
 '1-1608': 'Menyatakan bahwa sesuatu tidak wajib dilakukan. Kebalikan dari ～なければなりません.',
 '2-403': 'Menyatakan melakukan aksi utama tanpa melakukan aksi lain (yang biasanya dilakukan).',
 '1-1602': 'Menyatakan sesuatu yang berlebihan, biasanya berakibat buruk. Bisa dengan kata kerja maupun kata sifat: 食べすぎる, 高すぎる.',
 '2-1204': 'Menyatakan mudah atau sulitnya melakukan sesuatu. Hasilnya berubah menjadi kata sifat い.',
 '2-1703': 'Dipakai dengan bentuk negatif: sesuatu yang diharapkan tidak kunjung terjadi meskipun sudah ditunggu atau diusahakan.',
 '1-805': 'Menyatakan urutan: aksi kedua dilakukan setelah aksi pertama selesai.',
 '1-804': 'Menyatakan urutan: aksi kedua dilakukan sebelum aksi pertama. Kata kerja sebelum 前に selalu bentuk kamus, walaupun kejadiannya di masa lampau.',
 '0-503': 'Bertanya memakai kata kerja bentuk ます, termasuk menawarkan sesuatu: 飲みます → 飲みますか？. Jawaban menerima: はい、お願いします; menolak dengan halus: いいえ、けっこうです.',
 '0-505': 'Bentuk negatif kalimat kata kerja: ～ます → ～ません (食べます → 食べません). Di kalimat negatif, を biasanya diganti は.',
 '1-404': 'Menyatakan perkiraan, biasanya dipakai di prakiraan cuaca atau berita: 明日は雨でしょう.',
 '1-405': 'Menyatakan kemungkinan dan sering dipakai di percakapan. かもしれません (sopan), かも (santai).',
 '1-902': 'Menjelaskan ciri suatu hal lewat salah satu bagiannya: N1 (topik) は N2 (bagian) が KS.',
 '2-202': 'Menderetkan beberapa alasan atau ciri sekaligus, lalu ditutup dengan kesimpulan.',
}

def clean(t):
    if not t: return t
    t = re.sub(r'\s*\((lihat )?Bab \d+\)', '', t)
    t = re.sub(r'[;,]\s*[Dd]i bab ini[^.;]*', '', t)
    parts = re.split(r'(?<=[.!?])\s+', t)
    parts = [p for p in parts if not re.search(r'[Dd]i bab ini|入門|初級|Irodori|[Bb]ab \d|PPT|[Ss]lide', p)]
    t = ' '.join(parts)
    t = re.sub(r'\s*\([^()]*(初級|入門)[^()]*\)', '', t)
    return t.strip()

inv = {}
for a, b in MERGE.items(): inv.setdefault(b, []).append(a)

bunpou = []
for bab in range(1, 51):
    for i, k in enumerate(ASSIGN[bab], 1):
        x = BP[k]
        pola, kata, kana = x['pola'], x['kata'], x['kana']
        rumus = list(x['rumus']); penj = clean(x['penjelasan']); note = clean(x.get('note', ''))
        tabel = list(x.get('tabel') or [])
        for m in inv.get(k, []):
            y = BP[m]
            review = m in ('2-501', '0-506', '2-504', '2-1002') or '復習' in y['pola'] or y['arti'] == x['arti'] or st(y['pola']).startswith(st(pola).split('（')[0])
            if not review:
                pola += '／' + y['pola']; kata += '／' + y['kata']; kana += '／' + y['kana']
                p2 = clean(y['penjelasan'])
                if p2: penj += ' ' + p2
            for r in y['rumus']:
                if r not in rumus: rumus.append(r)
            tabel += [t for t in (y.get('tabel') or []) if t not in tabel]
        if bab <= 25 and k in RUMUS_A1: rumus = RUMUS_A1[k]
        if k in PENJ: penj = PENJ[k]
        if k in NOTE: note = NOTE[k]
        if bab <= 25 and k in POLA_A1: pola = kata = kana = POLA_A1[k]
        TW = TULIS.get(k)
        if TW:
            penj, rumus, note, tabel = TW['p'], list(TW['r']), TW.get('n', ''), list(TW.get('t', []))
        penj = penj.replace('トンです lebih natural daripada 私はトンです', 'サリです lebih natural daripada 私はサリです')
        ex = EX[k]
        bunpou.append(dict(no=bab * 100 + i, bab=bab, tahap=TAHAP(bab), pola=pola, kata=kata, kana=kana, arti=x['arti'], asal='',
            penjelasan=penj, rumus=rumus, note=note, contoh=ex[0][0], arti_contoh=ex[0][1],
            contoh_lain=[dict(j=j, a=a) for j, a in ex[1:]], tabel=tabel, kk=[]))
# ---------- notasi seragam: KB (kata benda), KK (kata kerja), KSい / KSな (kata sifat), Kalimat ----------
# Tidak ada lagi N / V / ナA / イA / S dari format lama.
def notasi(t):
    if not isinstance(t, str): return t
    t = re.sub(r'ナA', 'KSな', t); t = re.sub(r'イA', 'KSい', t)
    t = re.sub(r'(?<![A-Za-z])N(\d?)(?![A-Za-z])', r'KB\1', t)
    t = re.sub(r'(?<![A-Za-z])V(\d?)(?![A-Za-z])', r'KK\1', t)
    t = re.sub(r'(?<![A-Za-z])S(\d)(?![A-Za-z])', r'[Kalimat \1]', t)
    t = re.sub(r'(?<![A-Za-z])S(?=\s*か)', '[Kalimat]', t)
    return t
def notasi_dalam(o):
    if isinstance(o, str): return notasi(o)
    if isinstance(o, list): return [notasi_dalam(x) for x in o]
    if isinstance(o, dict): return {k: notasi_dalam(v) for k, v in o.items()}
    return o
for b in bunpou:
    for f in ('pola', 'kata', 'kana', 'arti', 'penjelasan', 'rumus', 'note', 'tabel'):
        b[f] = notasi_dalam(b[f])

# ---------- bab 1 あいさつ: salam & ungkapan kelas saja, tanpa pola ～てください ----------
for b in bunpou:
    if b['bab'] == 1 and b['pola'].startswith('あいさつ'):
        b['pola'] = b['kata'] = b['kana'] = 'あいさつ（salam）／きょうしつの ことば（ungkapan di kelas）'
        b['penjelasan'] = ('Salam dipakai sesuai waktu dan sesuai siapa lawan bicaramu. Ke atasan, guru, atau orang yang baru dikenal, '
                           'pakai versi panjang (ございます／ます). Ke teman dekat, versi pendek sudah cukup. Di kelas ada beberapa ungkapan '
                           'siap pakai untuk minta diulang atau bilang paham/tidak paham; hafalkan sebagai satu paket, tidak perlu diurai.')
        b['rumus'] = ['Sopan: おはようございます／ありがとうございます／お疲れさまです', 'Akrab: おはよう／ありがとう／お疲れ',
                      'Kelas: もう一度お願いします／わかりました／わかりません']
        b['contoh_lain'] = [dict(j='はじめまして。ブディです。よろしくお願[ねが]いします。', a='Salam kenal. Saya Budi. Mohon bantuannya.'),
                            dict(j='すみません、もう一度[いちど]お願[ねが]いします。', a='Maaf, tolong sekali lagi.'),
                            dict(j='はい、わかりました。', a='Ya, saya mengerti.')]
json.dump(bunpou, open(os.path.join(OUT, 'data', 'bunpou-50.json'), 'w'), ensure_ascii=False, indent=1)

# ---------- kosakata ----------
vocab, dup = build_vocab()
kos = []
for bab in range(1, 51):
    for i, w in enumerate(vocab[bab], 1):
        j = w['jenis']
        d = dict(no=bab * 1000 + i, bab=bab, kata=w['kata'].replace('くださいた', 'ください'), kana=w['kana'].replace('くださいた', 'ください'), arti=ubah(w['arti']),
                 jenis='KK' if j.startswith('KK') else j, pos=['KK' if j.startswith('KK') else j],   # KSい / KSな dibiarkan: filter kelas kata di web memakainya
                 contoh='', arti_contoh='')
        if j.startswith('KK'): d['grup'] = int(j[2])
        if w.get('romaji'): d['romaji'] = w['romaji']
        if w.get('masu'): d['masu'] = w['masu']
        kos.append(d)
# Kosakata tidak lagi ikut tema: urut mudah → sulit, rata per bab (lihat urut.py). Di dalam bab: urut jenis kata.
kos = urut_kosakata(kos)
_JO = {j: i for i, j in enumerate(ORD)}
kos.sort(key=lambda w: (w['bab'], _JO.get('KK' + str(w.get('grup')) if w['jenis'] == 'KK' else w['jenis'], 99)))
_n = {}
for w in kos:
    _n[w['bab']] = _n.get(w['bab'], 0) + 1; w['no'] = w['bab'] * 1000 + _n[w['bab']]
json.dump(kos, open(os.path.join(OUT, 'data', 'kosakata-50.json'), 'w'), ensure_ascii=False, indent=1)

# ---------- kanji: per KATA (bukan kanji satuan), lihat urut.py ----------
kanji = kanji_kata(kos, ARTI_K)
json.dump(kanji, open(os.path.join(OUT, 'data', 'kanji-50.json'), 'w'), ensure_ascii=False, indent=1)

# ---------- Markdown ----------
HEAD = lambda b: f"Bab {b}. {TEMA[b-1][0]}（{TEMA[b-1][1]}）"
L = ['# Kosakata Kurikulum 50 Bab', '',
     'Setiap kata hanya muncul **sekali**, di bab pertama yang temanya paling cocok. Kata yang sudah muncul di bab sebelumnya tidak ditampilkan lagi.', '']
for b in range(1, 51):
    ws = [w for w in kos if w['bab'] == b]
    L += [f'## {HEAD(b)}', '', f'*{TAHAP(b)} · {len(ws)} kata*', '']
    for j in ORD:
        g = [w for w in ws if (w['jenis'] + str(w.get('grup', ''))) == j or (j.startswith('KS') and w['jenis'] == j) or (j in ('KB', 'KET', 'UNG') and w['jenis'] == j)]
        g = [w for w in ws if ('KK' + str(w.get('grup')) if w['jenis'] == 'KK' else w['jenis']) == j]
        if not g: continue
        L += [f'**{NAMA[j]}** ({len(g)})', '', '| Kata | Kana | Arti |', '|---|---|---|']
        L += [f"| {w['kata']} | {w['kana']} | {w['arti']} |" for w in g]
        L.append('')
open(os.path.join(OUT, 'KOSAKATA-50.md'), 'w').write('\n'.join(L) + '\n')

L = ['# Bunpou Kurikulum 50 Bab', '',
     '- **A1 (bab 1–25):** belum ada perubahan bentuk kata kerja. Bab 1–17 kalimat benda, kata sifat, dan あります／います. Bab 18–25 kata kerja hanya bentuk ます (ます・ません・ました・ましょう・ませんか・たい・ながら・方).',
     '- **A2 (bab 26–50):** bentuk て, ない, た, kamus, biasa, potensial, kehendak, pasif, perintah, ば, dan seterusnya.',
     '- Semua contoh kalimat ditulis baru, sesuai tema babnya.', '',
     '## Ringkasan partikel dasar', '', 'Partikel yang dipakai di bab-bab awal. Kolom "Bab" = bab pertama partikel itu dipakai.', '',
     '| Partikel | Fungsi | Contoh | Arti | Bab |', '|---|---|---|---|---|']
L += [f'| {p} | {f} | {c} | {a} | {b} |' for p, f, c, a, b in PARTIKEL] + ['']
for b in range(1, 51):
    L += [f'## {HEAD(b)}', '', f'*{TAHAP(b)}*', '']
    for x in [x for x in bunpou if x['bab'] == b]:
        L += [f"### {x['no']}. {st(x['pola'])}", '', f"**Arti:** {x['arti']}", '']
        if x['penjelasan']: L += [x['penjelasan'], '']
        L += ['**Rumus:**', ''] + [f'- {r}' for r in x['rumus']] + ['']
        if x['tabel']:
            for t in x['tabel']:
                L += [f"**{t['j']}**", '', '| ' + ' | '.join(t['h']) + ' |', '|' + '---|' * len(t['h'])] + ['| ' + ' | '.join(b) + ' |' for b in t['r']] + ([t['c']] if t.get('c') else []) + ['']
        L += ['**Contoh:**', '']
        L += [f"- {st(x['contoh'])}  \n  *{x['arti_contoh']}*"] + [f"- {st(c['j'])}  \n  *{c['a']}*" for c in x['contoh_lain']]
        if x['note']: L += ['', f"> {x['note']}"]
        L.append('')
open(os.path.join(OUT, 'BUNPOU-50.md'), 'w').write('\n'.join(L) + '\n')

L = ['# Kurikulum Shirose 50 Bab', '',
     'Satu jalur belajar 50 bab dengan tema dan urutan sendiri.', '',
     '- **Tema:** bab 1 salam & perkenalan, sisanya diacak dari yang mudah ke yang lebih sulit.',
     '- **Kosakata:** tidak ikut tema. Urut dari mudah ke sulit, jumlah per bab rata. Bab 1–8 tanpa kata kerja kecuali yang paling sederhana (食べる, 飲む, 見る, 行く, …). Setelah itu N5 → N4 → N3 → lainnya. Tiap kata hanya muncul sekali.',
     '- **Bunpou bertahap:** A1 (bab 1–25) tanpa perubahan bentuk kata kerja; A2 (bab 26–50) semua bentuk. Pola yang mirip digabung, jadi tiap pola hanya muncul sekali.',
     '- **Contoh kalimat:** ditulis baru, sesuai tema bab.',
     f'- **Kanji:** dipelajari per kata (新しい, 学生, 電車), bukan kanji satuan. Hanya kata yang semua kanjinya N5/N4, ±{len(kanji)//50} kata per bab, tidak pernah sebelum katanya muncul di kosakata. Daftar: `KANJI-50.md`.', '',
     f'Total: {len(kos)} kosakata · {len(bunpou)} pola bunpou · {len(kanji)} kanji.', '',
     '| Bab | Tahap | Tema | Bunpou | KK1 | KK2 | KK3 | KB | KS | Lain | Total kata | Kanji |', '|---|---|---|---|---|---|---|---|---|---|---|---|']
for b in range(1, 51):
    ws = [w for w in kos if w['bab'] == b]
    c = lambda f: sum(1 for w in ws if f(w))
    L.append(f"| {b} | {TAHAP(b)} | {TEMA[b-1][0]}（{TEMA[b-1][1]}） | {sum(1 for x in bunpou if x['bab']==b)} | "
             f"{c(lambda w: w.get('grup')==1)} | {c(lambda w: w.get('grup')==2)} | {c(lambda w: w.get('grup')==3)} | {c(lambda w: w['jenis']=='KB')} | "
             f"{c(lambda w: w['jenis'].startswith('KS'))} | {c(lambda w: w['jenis'] in ('KET','UNG'))} | {len(ws)} | {sum(1 for k in kanji if k['bab']==b)} |")
for b in range(1, 51):
    L += ['', f'## {HEAD(b)}', '', f'*{TAHAP(b)}*', '', '**Bunpou:**', '']
    L += [f"{n}. {st(x['pola'])} — {x['arti']}" for n, x in enumerate([x for x in bunpou if x['bab'] == b], 1)]
    L += ['', '**Kanji:** ' + ('、'.join(k['k'] for k in kanji if k['bab'] == b) or '–')]
open(os.path.join(OUT, 'KURIKULUM-50.md'), 'w').write('\n'.join(L) + '\n')
_kunik = sorted({c['k'] for x in kanji for c in x['komponen']})
L = ['# Kanji Kurikulum 50 Bab', '',
     f'Total **{len(kanji)} kata berkanji** yang memakai **{len(_kunik)} kanji** (semua N5/N4).', '',
     '- Yang dipelajari adalah **kata utuh** (bacaan + arti), bukan kanji satuan. On/kun tiap kanji ada di kolom Komponen (di web: ketuk kartunya).',
     '- Hanya kata yang semua kanjinya N5/N4. Kata dengan kanji lebih sulit (外国人登録証, 懐中電灯, …) tetap ada di kosakata dengan furigana, tapi tidak dijadikan materi kanji.',
     '- Dibagi rata per bab, dan kata baru masuk kanji paling cepat di bab yang sama dengan kosakatanya.', '',
     '## Ringkasan per bab', '', '| Bab | Jumlah | Kata |', '|---|---|---|']
for b in range(1, 51):
    ks = [k for k in kanji if k['bab'] == b]
    L.append(f"| {b} | {len(ks)} | {'、'.join(k['k'] for k in ks)} |")
for b in range(1, 51):
    L += ['', f'## Bab {b}', '', '| No | Kata | Bacaan | Arti | Level | Komponen |', '|---|---|---|---|---|---|']
    for k in [k for k in kanji if k['bab'] == b]:
        komp = '；'.join(f"{c['k']}（{c['on'] or '-'}／{c['kun'] or '-'}）{c['a']}" for c in k['komponen'])
        L.append(f"| {k['no']} | **{k['k']}** | {k['kana']} | {k['a']} | {k['lv']} | {komp} |")
open(os.path.join(OUT, 'KANJI-50.md'), 'w').write('\n'.join(L) + '\n')
print('kosakata', len(kos), 'dup dibuang', dup, '| bunpou', len(bunpou), '| kanji', len(kanji))

# ---------- ekspor ke web: satu jalur 50 bab (kunci level internal "ir0") ----------
WEB = os.path.abspath(os.path.join(OUT, '..', '..', 'data'))
def nomori(arr):
    out = []
    for i, x in enumerate(arr, 1):
        y = dict(x); y['no'] = i; out.append(y)
    return out
web_kos = nomori([{k: w[k] for k in ('kata', 'kana', 'arti', 'contoh', 'arti_contoh', 'pos', 'bab', 'jenis') if k in w} | ({'grup': w['grup']} if 'grup' in w else {}) | ({'topik': topik(w)} if topik(w) else {}) for w in kos])
web_kj = nomori([dict(bab=k['bab'], n=k['n'], k=k['k'], kana=k['kana'], a=k['a'], lv=k['lv'], kata=True,
                      c=[dict(k=k['k'], r=k['kana'], a=k['a'])],   # kompatibel dgn kanji-vocab / silabus (kata = kartu)
                      komponen=[dict(k=c['k'], on=c['on'], kun=c['kun'], a=c['a']) for c in k['komponen']]) for k in kanji])
web_bp = nomori([{k: b[k] for k in ('bab', 'pola', 'kata', 'kana', 'arti', 'penjelasan', 'rumus', 'note', 'contoh', 'arti_contoh', 'tabel', 'kk')} | {'asal': '', 'contoh_lain': [dict(jp=c['j'], id=c['a']) for c in b['contoh_lain']]} for b in bunpou])
for t, d in (('kosakata', web_kos), ('kanji', web_kj), ('bunpou', web_bp)):
    json.dump(d, open(os.path.join(WEB, f'{t}-ir0.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump([dict(bab=i + 1, judul=t[0], jp=t[1], tahap=TAHAP(i + 1)) for i, t in enumerate(TEMA)],
          open(os.path.join(WEB, 'jft', 'tema.json'), 'w'), ensure_ascii=False, indent=0)
print('web:', WEB, len(web_kos), len(web_kj), len(web_bp))
