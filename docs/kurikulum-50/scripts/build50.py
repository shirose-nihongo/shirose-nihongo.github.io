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
json.dump(bunpou, open(os.path.join(OUT, 'data', 'bunpou-50.json'), 'w'), ensure_ascii=False, indent=1)

# ---------- kosakata ----------
vocab, dup = build_vocab()
kos = []
for bab in range(1, 51):
    for i, w in enumerate(vocab[bab], 1):
        j = w['jenis']
        d = dict(no=bab * 1000 + i, bab=bab, kata=w['kata'], kana=w['kana'], arti=ubah(w['arti']),
                 jenis='KK' if j.startswith('KK') else j, pos=['KK' if j.startswith('KK') else j[:2] if j.startswith('KS') else j],
                 contoh='', arti_contoh='')
        if j.startswith('KK'): d['grup'] = int(j[2])
        if w.get('romaji'): d['romaji'] = w['romaji']
        if w.get('masu'): d['masu'] = w['masu']
        kos.append(d)
json.dump(kos, open(os.path.join(OUT, 'data', 'kosakata-50.json'), 'w'), ensure_ascii=False, indent=1)

# ---------- kanji: urut dari mudah ke sulit, 8 per bab ----------
# Urutan: level JLPT (N5 → N4 → N3), lalu jumlah goresan (sedikit dulu), lalu yang paling sering dipakai di kosakata.
# Contoh kosakata tiap kanji = SEMUA kata di kosakata-50 yang memakai kanji itu.
STROKE = json.load(open(os.path.join(H, 'strokes.json')))
LVR = {'N5': 0, 'N4': 1, 'N3': 2}
pakai = {}
for w in kos:
    for ch in dict.fromkeys(w['kata']): pakai.setdefault(ch, []).append(w)
seen = set(); kanji = []
for k in KJ:
    if k['k'] in seen: continue
    seen.add(k['k'])
    ws = pakai.get(k['k'], [])
    if ws:
        c = [dict(k=w['kata'], r=w['kana'], a=w['arti'], j=w['jenis'], bab=w['bab']) for w in ws]
        sumber = 'kosakata'
    else:  # kanji angka: di kosakata ditulis dengan digit (3つ, 300円), jadi contohnya dari daftar kanji
        c = [dict(k=x['k'], r=x['r'], a=x['a'], j=x.get('j', '')) for x in k.get('c', [])]
        sumber = 'daftar kanji'
    kanji.append(dict(k=k['k'], on=k.get('on', ''), kun=k.get('kun', ''), a=ARTI_K.get(k['k'], k.get('a', '')), lv=k.get('lv', ''),
                      goresan=STROKE.get(k['k'], 0), c=c, contoh_dari=sumber))
kanji.sort(key=lambda k: (LVR.get(k['lv'], 3), k['goresan'], -len(k['c']), k['k']))
PER_BAB = -(-len(kanji) // 50)
for i, k in enumerate(kanji): k['bab'] = min(i // PER_BAB + 1, 50)
cnt = {}
for k in kanji:
    cnt[k['bab']] = cnt.get(k['bab'], 0) + 1
    k['n'] = cnt[k['bab']]; k['no'] = k['bab'] * 100 + k['n']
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
     '- **Kosakata:** setiap kata masuk ke satu bab yang temanya paling cocok. Kata yang berulang hanya tampil di bab pertama. Tiap bab punya kata kerja grup 1, 2, 3, kata benda, dan kata sifat.',
     '- **Bunpou bertahap:** A1 (bab 1–25) tanpa perubahan bentuk kata kerja; A2 (bab 26–50) semua bentuk. Pola yang mirip digabung, jadi tiap pola hanya muncul sekali.',
     '- **Contoh kalimat:** ditulis baru, sesuai tema bab.',
     f'- **Kanji:** tiap bab {PER_BAB} kanji baru, urut dari mudah ke sulit (N5 → N4 → N3, lalu goresan sedikit → banyak). Daftar lengkap & contoh kosakata: `KANJI-50.md`.', '',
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
L = ['# Kanji Kurikulum 50 Bab', '',
     f'Total **{len(kanji)} kanji**: ' + ', '.join(f"{lv} {sum(1 for k in kanji if k['lv']==lv)}" for lv in ('N5','N4','N3')) + '.', '',
     f'- Tiap bab {PER_BAB} kanji baru, urut dari mudah ke sulit: level N5 → N4 → N3, lalu jumlah goresan sedikit → banyak.',
     '- Contoh kosakata = semua kata di kosakata kurikulum yang memakai kanji itu (angka di belakang = bab kata itu).',
     '- Kanji angka (三・五・六・八・九・十・百・千) di kosakata ditulis dengan digit, jadi contohnya diambil dari daftar kanji.', '',
     '## Ringkasan per bab', '', '| Bab | Level | Kanji |', '|---|---|---|']
for b in range(1, 51):
    ks = [k for k in kanji if k['bab'] == b]
    L.append(f"| {b} | {'/'.join(dict.fromkeys(k['lv'] for k in ks))} | {' '.join(k['k'] for k in ks)} |")
for b in range(1, 51):
    L += ['', f'## Bab {b}', '', '| No | Kanji | Level | Goresan | On | Kun | Arti | Contoh kosakata |', '|---|---|---|---|---|---|---|---|']
    for k in [k for k in kanji if k['bab'] == b]:
        ex = '、'.join(f"{c['k']}（{c['r']}）{c['a'].split(';')[0]}" + (f" [{c['bab']}]" if c.get('bab') else '') for c in k['c'])
        L.append(f"| {k['no']} | **{k['k']}** | {k['lv']} | {k['goresan']} | {k['on']} | {k['kun']} | {k['a']} | {ex} |")
open(os.path.join(OUT, 'KANJI-50.md'), 'w').write('\n'.join(L) + '\n')
print('kosakata', len(kos), 'dup dibuang', dup, '| bunpou', len(bunpou), '| kanji', len(kanji))

# ---------- ekspor ke web: satu jalur 50 bab (kunci level internal "ir0") ----------
WEB = os.path.abspath(os.path.join(OUT, '..', '..', 'data'))
def nomori(arr):
    out = []
    for i, x in enumerate(arr, 1):
        y = dict(x); y['no'] = i; out.append(y)
    return out
web_kos = nomori([{k: w[k] for k in ('kata', 'kana', 'arti', 'contoh', 'arti_contoh', 'pos', 'bab', 'jenis') if k in w} | ({'grup': w['grup']} if 'grup' in w else {}) for w in kos])
web_kj = nomori([dict(bab=k['bab'], n=k['n'], k=k['k'], on=k['on'], kun=k['kun'], a=k['a'], lv=k['lv'], goresan=k['goresan'],
                      c=[dict(k=c['k'], r=c['r'], a=c['a']) for c in k['c']]) for k in kanji])
web_bp = nomori([{k: b[k] for k in ('bab', 'pola', 'kata', 'kana', 'arti', 'penjelasan', 'rumus', 'note', 'contoh', 'arti_contoh', 'tabel', 'kk')} | {'asal': '', 'contoh_lain': [dict(jp=c['j'], id=c['a']) for c in b['contoh_lain']]} for b in bunpou])
for t, d in (('kosakata', web_kos), ('kanji', web_kj), ('bunpou', web_bp)):
    json.dump(d, open(os.path.join(WEB, f'{t}-ir0.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump([dict(bab=i + 1, judul=t[0], jp=t[1], tahap=TAHAP(i + 1)) for i, t in enumerate(TEMA)],
          open(os.path.join(WEB, 'jft', 'tema.json'), 'w'), ensure_ascii=False, indent=0)
print('web:', WEB, len(web_kos), len(web_kj), len(web_bp))
