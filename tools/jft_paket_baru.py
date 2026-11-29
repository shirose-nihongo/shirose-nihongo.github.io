#!/usr/bin/env python3
"""Full Test 21 dst: kosakata otomatis + soal tulisan tangan di tools/jft-src/baru/ft*.txt.
Paket selalu ditambah di AKHIR daftar (route try{i} memakai indeks). Aman diulang.
Sesudahnya jalankan tools/jft_vocab_jelas.py (pengecoh & penjelasan kosakata).
Format: baris pertama '# tema'. Tiap pilihan 'teks~arti~alasan', pilihan pertama = benar.
 G|soal|4 pilihan      E|soal|3 pilihan      L|pengantar|dialog ( / )|soal|4 pilihan
 F|jenis|emoji|judul|subjudul|k=v;k=v|catatan      lalu 2 baris Q|soal|3 pilihan
STANDAR (wajib untuk paket yang judulnya "# tema | level"): kosakata ditulis tangan, full bahasa Jepang,
 V|jenis|soal|4 pilihan   jenis: arti, pakai, baca, tulis (masing-masing 3 soal, meniru 4 kategori JFT-Basic).
Choukai belum punya mp3 sampai tools/jft_paket_audio.py dijalankan."""
import json, os, re, random, glob, unicodedata
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
T = json.load(open('data/jft/tryout.json', encoding='utf-8'))
files = sorted(glob.glob('tools/jft-src/baru/ft*.txt'))
baru = {os.path.basename(f)[:-4] for f in files}
lama = [p for p in T['paket'] if p['id'] not in baru]
norm = lambda s: re.sub(r'[\s。、？?！!「」（）()]', '', unicodedata.normalize('NFKC', s))
def sidik(x):
    if x['sec'] == 'listening': return 'l' + norm(re.sub(r'(男|女)：', '', x.get('say', '')))
    if x['sec'] == 'reading': return 'r' + norm(json.dumps(x.get('fl'), ensure_ascii=False) + x['q'])
    return x['sec'][0] + norm(x['q'])
ada = {sidik(x) for p in lama for x in p['soal']}
teks_lama = {norm(json.dumps(x['fl'], ensure_ascii=False)) for p in lama for x in p['soal'] if x.get('fl')}

K = [w for l in ('ir0', 'ir1', 'ir2') for w in json.load(open(f'data/kosakata-{l}.json', encoding='utf-8')) if w.get('kata') and w.get('kana') and w.get('arti')]
def pendek(a):
    t = re.split(r'[;；(（]', re.sub(r'^\d+\.\s*', '', str(a)))[0].strip()
    return t[:40] + '…' if len(t) > 40 else t
bersih = [w for w in K if len(w['kata']) <= 8 and not re.search(r'[～〜（）()／。、?？0-9０-９]', w['kata'] + w['kana']) and not re.search(r'(です|ます|ました|ません|ですか|ください)$', w['kata'])]
berkanji = [w for w in bersih if re.search(r'[一-鿿]', w['kata'])]
terpakai = {m[1] for p in lama for x in p['soal'] if x['sec'] == 'vocab' for m in [re.match(r'「(.+?)」', x['q'])] if m}
rv = random.Random('vocab-baru')
antre_k = berkanji[:]; rv.shuffle(antre_k); antre_a = bersih[:]; rv.shuffle(antre_a)
def ambil(antre):
    while antre:
        w = antre.pop()
        if w['kata'] not in terpakai and w['kana'] not in terpakai:
            terpakai.update((w['kata'], w['kana'])); return w
    raise SystemExit('kata habis')
def vocab(tipe, a):
    if tipe == 'arti':
        w = ambil(antre_a); benar = pendek(w['arti'])
        lain = [x for x in bersih if pendek(x['arti']).lower() != benar.lower() and (x.get('pos') or [''])[:1] == (w.get('pos') or [''])[:1]]
        if len(lain) < 12: lain = [x for x in bersih if pendek(x['arti']).lower() != benar.lower()]
        salah = []
        for x in rv.sample(lain, len(lain)):
            if pendek(x['arti']) not in salah: salah.append(pendek(x['arti']))
            if len(salah) == 3: break
        q, n, ref = f"「{w['kata']}」 artinya…", f"{w['kata']}（{w['kana']}）= {benar}", 'JFT (Kotoba)'
    else:
        w = ambil(antre_k)
        if tipe == 'baca': q, benar, n = f"「{w['kata']}」 cara bacanya…", w['kana'], f"{w['kata']} dibaca {w['kana']}"; f = 'kana'
        else: q, benar, n = f"「{w['kana']}」 ditulis dengan kanji…", w['kata'], f"{w['kana']} = {w['kata']}"; f = 'kata'
        salah = rv.sample(sorted({x[f] for x in berkanji if x['kana'] != w['kana'] and x['kata'] != w['kata']}), 3); ref = 'JFT (Kanji)'
    o = salah; o.insert(a, benar)
    return {'sec': 'vocab', 'q': q, 'o': o, 'a': a, 'n': n, 'ref': ref}

def pilihan(c, a):
    r = [tuple(s.split('~')) for s in c]
    assert all(len(x) == 3 and all(x) for x in r) and len({x[0] for x in r}) == len(r), c
    benar, salah = r[0], r[1:]
    rs.shuffle(salah); salah.insert(a, benar)
    ops = [{'teks': t.replace('pic:', ''), 'arti': ar, 'kenapa': ('Benar. ' if j == a else 'Salah: ') + al} for j, (t, ar, al) in enumerate(salah)]
    return {'o': [x[0] for x in salah], 'a': a, 'n': benar[2], 'penjelasan': {'benar': benar[2], 'opsi': ops}}

baru_paket = []
for f in files:
    pid = os.path.basename(f)[:-4]; no = pid[2:]; rs = random.Random(pid)
    baris = [l for l in open(f, encoding='utf-8').read().splitlines() if l]
    tema, _, level = (t.strip() for t in baris[0].lstrip('# ').partition('|'))
    assert level in ('', 'standar'), level
    tangan = []
    def posisi(n, m):
        p = [i % m for i in range(n)]; rs.shuffle(p); return p
    pos = {'G': posisi(7, 4), 'E': posisi(7, 3), 'L': posisi(12, 4), 'Q': posisi(12, 3)}
    soal = {s: [] for s in ('vocab', 'conv', 'listening', 'reading')}
    if level:
        pos['V'] = posisi(12, 4)
    else:                      # format lama (FT21-35): kosakata otomatis
        for t, a in zip(['arti', 'baca', 'tulis'] * 4, posisi(12, 4)): soal['vocab'].append(vocab(t, a))
        rv.shuffle(soal['vocab'])
    fl = None; pid_teks = -1; per = []; akhir_soal = None
    for l in baris[1:]:
        c = l.split('|'); t = c[0]
        if t == 'V':
            assert level and len(c) == 7 and c[1] in ('arti', 'pakai', 'baca', 'tulis'), l
            assert not re.search(r'[A-Za-z]{3}', c[2] + ''.join(x.split('~')[0] for x in c[3:])), ('soal kosakata harus bahasa Jepang', l)
            tangan.append(c[1])
            soal['vocab'].append({'sec': 'vocab', 'q': c[2], **pilihan(c[3:], pos['V'].pop()), 'ref': 'Shirose (orisinal)'})
        elif t in ('G', 'E'):
            assert len(c) == 2 + (4 if t == 'G' else 3), l
            soal['conv'].append({'sec': 'conv', 'q': c[1], **pilihan(c[2:], pos[t].pop()), 'ref': 'Shirose (orisinal)'})
        elif t == 'L':
            assert len(c) == 8, l
            say = '\n'.join([c[1] + c[3]] + c[2].split(' / ') + [c[3]])
            soal['listening'].append({'sec': 'listening', 'q': c[3], **pilihan(c[4:], pos['L'].pop()), 'ref': 'Shirose (orisinal)', 'say': say, 'emo': '🎧'})
        elif t == 'F':
            assert len(c) == 7, l
            fl = {'t': c[1], 'e': c[2], 'j': c[3], 's': c[4], 'r': [x.split('=', 1) for x in c[5].split(';')], 'f': c[6]}
            assert all(len(x) == 2 for x in fl['r']) and norm(json.dumps(fl, ensure_ascii=False)) not in teks_lama, l
            pid_teks += 1; per.append(0)
        elif t == 'Q':
            assert len(c) == 5, l
            soal['reading'].append({'sec': 'reading', 'q': c[1], **pilihan(c[2:], pos['Q'].pop()), 'ref': 'Shirose (orisinal)', 'fl': fl, 'pid': pid_teks}); per[-1] += 1
        elif t == '@':             # gambar situasi untuk soal tepat di atasnya: @|tempat benda [orang]
            assert len(c) in (2, 3) and akhir_soal is not None, l
            akhir_soal['g'] = c[1]
            if len(c) == 3: akhir_soal['pic'] = c[2]
        else: raise SystemExit('baris tak dikenal: ' + l)
        if t in ('V', 'G', 'E', 'L', 'Q'): akhir_soal = soal[{'V': 'vocab', 'G': 'conv', 'E': 'conv', 'L': 'listening', 'Q': 'reading'}[t]][-1]
    jml = {s: len(v) for s, v in soal.items()}
    assert jml == {'vocab': 12, 'conv': 14, 'listening': 12, 'reading': 12} and per == [2] * 6, (pid, jml, per)
    if level:
        assert sorted(tangan) == sorted(['arti', 'pakai', 'baca', 'tulis'] * 3), (pid, tangan)
        rs.shuffle(soal['vocab'])
    c = soal['conv']; rs.shuffle(c)
    semua = [x for s in soal.values() for x in s]
    for x in semua:
        if x['sec'] != 'vocab' or level:
            k = sidik(x); assert k not in ada, (pid, 'kembar', x['q'], x.get('say')); ada.add(k)
    baru_paket.append({'id': pid, 'no': 'Full Test ' + no, 'judul': f'Full Test {no} · {tema}', 'menit': 60, 'soal': semua, **({'level': level} if level else {})})

# paket baru yang sudah ada tetap di tempatnya; yang belum ada ditambah di akhir
peta = {p['id']: p for p in baru_paket}
hasil = [peta.pop(p['id'], p) for p in T['paket']] + [p for p in baru_paket if p['id'] in peta]
T['paket'] = hasil
akhir = max(int(p[2:]) for p in baru)
T['catatan'] = re.sub(r'Full Test 01–\d+', f'Full Test 01–{akhir}', T['catatan'])
json.dump(T, open('data/jft/tryout.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('paket baru', len(baru_paket), 'total', len(hasil))
