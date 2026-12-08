#!/usr/bin/env python3
"""Full Test 46+ (batch per 5): vocab 12 / conv 14 / listening 12 / reading 12. Pakai: python3 build.py 46 50"""
import copy, hashlib, json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path[:0] = [HERE, os.path.join(ROOT, 'tools', 'jft-bunpou2'), os.path.join(ROOT, 'tools', 'jft-dokkai'), os.path.join(ROOT, 'tools', 'jft-bunpou'), os.path.join(ROOT, 'tools')]
import bank2, furi, gen_v2, gen_bunpou, listen, kw_bank, kw_bank2, vocab_bank, vocab_auto
KWALL = kw_bank.KW + kw_bank2.KW2
TEMA = ['Belanja & makan', 'Kota & transportasi', 'Kantor & kerja', 'Kesehatan & rumah sakit', 'Rumah & lingkungan', 'Informasi umum & pengumuman']
MARK = re.compile(r'[一-鿿々]+\[[^\]]*\]')
def F(s):   # furigana untuk teks yang belum diberi ruby
    out, i = [], 0
    for m in MARK.finditer(s):
        out.append(furi.fu(s[i:m.start()])); out.append(m.group()); i = m.end()
    out.append(furi.fu(s[i:])); return ''.join(out)
def Fx(s):  # ruby di luar 【】 (kata target dibiarkan polos)
    parts = re.split(r'(【[^】]*】)', s); return ''.join(p if p.startswith('【') else F(p) for p in parts)
def pj(benar, opsi, **ex): return {'benar': benar, **ex, 'opsi': [{'teks': t, 'arti': a, 'kenapa': k} for t, a, k in opsi]}
def acak(R, ok, ng):
    L = [ok] + ng; idx = list(range(len(L))); R.shuffle(idx); return [L[i] for i in idx], idx.index(0)
def q_baca(R, w):
    k, y, ng, s, ar = w; O, a = acak(R, (y, ar, f'Benar. {k} = {y}.'), [(x, 'bacaan salah', 'Salah: bacaan itu tidak ada.') for x in ng])
    return {'sec': 'vocab', 'q': f'{Fx(s)}\n【{k}】の 読[よ]み方[かた]は どれですか。', 'o': [o[0] for o in O], 'a': a, 'n': f'{k} = {y} ({ar}).', 'ref': 'Shirose (orisinal)', 'lv': 'A2',
            'penjelasan': pj(f'{k} = {y} ({ar}).', O)}
def q_tulis(R, w):
    k, y, ng, s, ar = w; O, a = acak(R, (k, ar, f'Benar. {y} = {k}.'), [(x, 'kanji mirip, salah', 'Salah: bukan kanji kata ini.') for x in ng])
    return {'sec': 'vocab', 'q': f'{Fx(s)}\n【{y}】を 漢字[かんじ]で 書[か]くと どれですか。', 'o': [o[0] for o in O], 'a': a, 'n': f'{k} = {ar}.', 'ref': 'Shirose (orisinal)', 'lv': 'A2',
            'penjelasan': pj(f'{k} = {ar}.', O)}
def q_isi(R, w):
    img, s, ok, ng, n, ar = w; O, a = acak(R, (ok, ar[ok], f'Benar. {n}'), [(x, ar[x], 'Salah: arti tidak cocok dengan kalimat.') for x in ng])
    return {'sec': 'vocab', 'q': F(s), 'o': [F(o[0]) for o in O], 'a': a, 'n': n, 'ref': 'Shirose (orisinal)', 'pic': img, 'img': f'data/jft/gambar/{img}.webp', 'lv': 'A2',
            'penjelasan': pj(n, [(F(t), x, k) for (t, x, k) in O])}
def q_kw(R, d):
    ok, ng = d['ok'], d['ng']
    O, a = acak(R, (F(ok[0]), ok[1], 'Benar. Cocok dengan kalimat sebelum dan sesudahnya.'), [(F(x[0]), x[1], 'Salah: ' + x[2] + '.') for x in ng])
    baris = [f"{l[0]}「{'（　）' if l[1] is None else F(l[1])}」" for l in d['lines']]
    return {'sec': 'conv', 'lv': 'ir1', 'pre': d['pre'], 'q': '\n'.join(baris), 'o': [o[0] for o in O], 'a': a, 'n': 'Sesuai konteks percakapan.',
            'img': f"data/jft/gambar/jft-{d['img']}.webp", 'ref': f"表現 Kaiwa · {d['img']}", 'kw': 1,
            'penjelasan': pj('Sesuai konteks percakapan.', O, **({'terjemahan': ' / '.join(f"{l[0]}: {l[2] if l[1] else ok[1]}" for l in d['lines'])} if all(l[2] or l[1] is None for l in d['lines']) else {}))}
def q_listen(R, x):
    O, a = acak(R, x['ok'], x['ng'])
    say = x['intro'] + '\n' + '\n'.join(f"{'男' if s == '男' else '女'}：{t}" for s, t in x['lines']) + '\n' + x['q']
    return {'sec': 'listening', 'q': x['q'], 'o': [o[0] for o in O], 'a': a, 'n': x['n'], 'ref': 'Shirose (orisinal)', 'say': say, 'emo': '🎧', 'lv': 'A2',
            'penjelasan': pj(x['n'], [(t, ar, ('Benar. ' if i == a else 'Salah: ') + kn) for i, (t, ar, kn) in enumerate(O)])}
WB = {'frm': .42, 'verb': .22, 'adj': .10, 'hand': .12, 'part': .06, 'tn': .04, 'jita': .04}
def bunpou(R, P, ptr, sec, tags, used):
    byf = P
    for _ in range(400):
        fam = R.choices(list(WB), list(WB.values()))[0]; L = byf[fam]
        if fam == 'frm':
            x = next((z for z in L if z['q'] not in used and z['tag'] not in tags), None)
            if x is None: continue
        else: x = L[ptr[fam] % len(L)]; ptr[fam] += 1
        if x['tag'] in tags or (x['q'] in used and (fam == 'frm' or ptr[fam] <= len(L))): continue
        tags.add(x['tag']); used.add(x['q'])
        y = copy.deepcopy(x); y['sec'] = sec; y.pop('tag', None); y['g'] = 'bunpou'; y['pre'] = 'Bunpou: pilih yang paling tepat untuk melengkapi kalimat.'; return y
    raise RuntimeError('bunpou habis')
def susun(n0, n1):
    T = json.load(open(os.path.join(ROOT, 'data/jft/tryout.json'), encoding='utf-8'))
    ids = {f'ft{n:02d}' for n in range(n0, n1 + 1)}; T['paket'] = [p for p in T['paket'] if p['id'] not in ids]
    out, _ = gen_v2.build_all(n1 + 11)
    used = {q['q'] for p in T['paket'] for q in p['soal'] if q.get('g') == 'bunpou'}
    big = gen_bunpou.pool(6000, seed=20261401); P = {}
    for x in big: P.setdefault(gen_bunpou.fam_of(x), []).append(x)
    for v in P.values(): random.Random(5).shuffle(v)
    P['frm'] = bank2.items(); random.Random(7).shuffle(P['frm'])
    print('pool per fam', {k: len(v) for k, v in P.items()})
    hb = {w[0] for w in vocab_bank.BACA + vocab_bank.TULIS}
    usedw = set(hb)
    for p in T['paket']:
        for q in p['soal']:
            for m in re.findall(r'【(.+?)】', q['q']): usedw.add(m)
    AB, AT = vocab_auto.banks(usedw); BA = vocab_bank.BACA + AB; TU = vocab_bank.TULIS + AT
    GS = set()
    for n in range(n0, n1 + 1):
        k = n - 46; R = random.Random(n * 7919); b = (n - 46) * 3
        baca = [BA[(b + i) % len(BA)] for i in range(3)]; tulis = [TU[(b + i) % len(TU)] for i in range(3)]; isi = [vocab_bank.ISI[(b + i) % 15] for i in range(3)]
        tags, ptr = set(), {k: R.randrange(len(v)) for k, v in P.items()}; vb = [bunpou(R, P, ptr, 'vocab', tags, used) for _ in range(3)]
        V = [q_baca(R, baca[0]), q_tulis(R, tulis[0]), q_isi(R, isi[0]), vb[0], q_baca(R, baca[1]), q_tulis(R, tulis[1]), q_isi(R, isi[1]), vb[1], q_baca(R, baca[2]), q_tulis(R, tulis[2]), q_isi(R, isi[2]), vb[2]]
        kws = [q_kw(R, KWALL[(k * 7 + i) % len(KWALL)]) for i in range(7)]; cb = [bunpou(R, P, ptr, 'conv', tags, used) for _ in range(7)]
        C = [x for pr in zip(kws, cb) for x in pr]
        L = [q_listen(R, x) for x in listen.make(R, n, GS)]
        Rd = [copy.deepcopy(x) for x in out[n + 11]]
        soal = V + C + L + Rd; assert len(soal) == 50, len(soal)
        for q in soal: assert 0 <= q['a'] < len(q['o']) and len(set(q['o'])) == len(q['o']), (n, q['q'])
        T['paket'].append({'id': f'ft{n:02d}', 'judul': f'Full Test {n:02d} · {TEMA[(n - 1) % 6]}', 'menit': 60, 'soal': soal})
    return T
def naskah(T, n0, n1):
    import vv_build
    path = os.path.join(ROOT, 'choukai/paket/n5-p905.json'); D = json.load(open(path, encoding='utf-8'))
    pref = tuple(f'jft-baru-ft{n:02d}-' for n in range(n0, n1 + 1))
    items = [i for i in D['sections'][0]['items'] if not i['id'].startswith(pref)]; mine = []
    for p in T['paket']:
        if not p['id'].startswith('ft') or int(p['id'][2:]) not in range(n0, n1 + 1): continue
        k = 0
        for x in p['soal']:
            if x['sec'] != 'listening': continue
            k += 1; h = hashlib.sha1(x['say'].encode()).hexdigest()[:6]
            lines = [{'s': 'M' if l.startswith('男：') else 'F', 't': l[2:]} for l in x['say'].split('\n')[1:-1]]
            n = int(h, 16); v = {'N': 'aoyama', 'F': ['mochiko', 'goki', 'sora'][n % 3], 'M': ['kurono', 'sourin'][(n >> 3) % 2]}
            script = [{'s': 'N', 't': x['say'].split('\n')[0]}, *lines, {'s': 'N', 't': x['q']}]
            for s_ in script: s_['t'] = vv_build.rapat(s_['t'])
            iid = f"jft-baru-{p['id']}-{k:02d}-{h}-c2"; audio = f'audio/choukai/jft/baru/{iid}.mp3'
            mine.append({'id': iid, 'no': k, 'audio': audio, 'q': x['q'], 'script': script, 'voices': {r: v[r] for r in dict.fromkeys(s['s'] for s in script)}})
            x['audio'] = audio; x['cid'] = iid
    D['sections'][0]['items'] = items + mine
    json.dump(D, open(path, 'w', encoding='utf-8'), ensure_ascii=False); return len(mine)
if __name__ == '__main__':
    n0, n1 = int(sys.argv[1]), int(sys.argv[2]); T = susun(n0, n1); m = naskah(T, n0, n1)
    json.dump(T, open(os.path.join(ROOT, 'data/jft/tryout.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('paket', len(T['paket']), 'naskah baru', m)
