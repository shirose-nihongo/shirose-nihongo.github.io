#!/usr/bin/env python3
"""Naikkan FT01-35 ke standar JFT. Jalankan sesudah jft_vocab_jelas.py dan SEBELUM jft_paket_audio.py. Aman diulang.
1) Ungkapan (percakapan non-bunpou) diberi gambar situasi.  2) Pamflet dokkai diberi teks kanji N3 (pengecoh netral).
3) tools/jft-src/standar/ftNN.txt (bila ada) mengganti 12 kosakata + 12 choukai paket itu.
4) Soal dengan kode bank 'pic' memakai foto data/jft/gambar/<kode>.webp bila berkasnya ada."""
import json, os, re, glob, random, hashlib, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, 'tools')
P = 'data/jft/tryout.json'; T = json.load(open(P, encoding='utf-8'))
h = lambda s: int(hashlib.sha1(s.encode()).hexdigest(), 16)

# ---- 1. gambar ungkapan: (pola, "tempat benda [orang]") dicek berurutan; benda tidak boleh membocorkan jawaban ----
ADEGAN = [(r'電話', 'telepon 📞'), (r'病院|入院|退院|医者|熱|薬|具合', 'klinik 🩺'), (r'電車|駅|ホーム|切符', 'stasiun 🚉'), (r'バス', 'bus 🚌'),
    (r'レストラン|注文|料理|食堂|カフェ|飲み', 'makan 🍽️'), (r'店|買|レジ|服|くつ|サイズ', 'toko 🛍️ staf'), (r'受付|窓口|郵便|銀行|市役所|ホテル|宅配|荷物', 'loket 📋'),
    (r'部長|課長|上司|店長', 'kantor 💬 bos'), (r'会社|仕事|会議|同僚|職場|残業', 'kantor 💼'), (r'先生|学校|授業|教室', 'kelas 📚'),
    (r'道|交差点|信号', 'jalan 🗺️'), (r'公園', 'taman 🌳'), (r'祭り|花火', 'festival 🎆'), (r'地震|火事|台風', 'bencana ⚠️'),
    (r'家|部屋|アパート|となり|ごみ|げんかん|玄関', 'rumah 🏠'), (r'友だち|友達', 'taman 💬')]
def ungkapan(q):
    return q['sec'] == 'conv' and bool(re.search(r'何と|なんと|「[^」]*（[　\s]*）', q['q']))
def adegan(t):
    for r, g in ADEGAN:
        if re.search(r, t): return g
    return 'jalan 💬'

# ---- 2. teks pamflet berkanji N3: netral, tidak menyebut hari/jam/harga/boleh-tidaknya, jadi jawaban tidak berubah ----
AWAL = [('お知らせ', '平素よりご利用いただき、誠にありがとうございます。以下の内容を必ずご確認ください。'),
    ('概要', '皆様に安心して利用していただくため、重要な事項を次のとおりまとめました。'),
    ('はじめに', '内容をよくお読みのうえ、ご理解とご協力をお願いいたします。'),
    ('ご案内', '詳細は下記のとおりです。関係する方は必ず目を通してください。')]
AKHIR = [('お問い合わせ', '不明な点がある場合は、担当の係員まで遠慮なくお尋ねください。'),
    ('注意事項', '周囲の方の迷惑にならないよう、各自で責任を持って行動してください。'),
    ('お願い', '掲載している内容を十分に確認し、間違いのないように御注意ください。'),
    ('個人情報', 'お預かりした個人情報は適切に管理し、目的以外には使用いたしません。'),
    ('その他', '皆様の御意見や御要望は、今後の改善の参考にさせていただきます。')]
def pamflet(fl):
    kunci = h(json.dumps(fl, ensure_ascii=False))
    pribadi = fl.get('t') in ('memo', 'mail')
    a = ('用件', '次の件について連絡します。内容を確認のうえ、適切に対応してください。') if pribadi else AWAL[kunci % len(AWAL)]
    b = ('補足', '不明な点があれば、遠慮なく確認してください。よろしくお願いいたします。') if pribadi else AKHIR[(kunci >> 8) % len(AKHIR)]
    ada = {r[0] for r in fl['r']}
    return {**fl, 'r': [list(x) for x in [a] if x[0] not in ada] + fl['r'] + [list(x) for x in [b] if x[0] not in ada], 'n3': 1}

# ---- 3. pengganti kosakata & choukai ----
def pilihan(c, a, rs):
    r = [tuple(s.split('~')) for s in c]
    assert len(r) == 4 and all(len(x) == 3 and all(x) for x in r) and len({x[0] for x in r}) == 4, c
    benar, salah = r[0], r[1:]; rs.shuffle(salah); salah.insert(a, benar)
    ops = [{'teks': t, 'arti': ar, 'kenapa': ('Benar. ' if j == a else 'Salah: ') + al} for j, (t, ar, al) in enumerate(salah)]
    return {'o': [x[0] for x in salah], 'a': a, 'n': benar[2], 'penjelasan': {'benar': benar[2], 'opsi': ops}}
def baca(f, pid):
    rs = random.Random('standar-' + pid); V, L = [], []; akhir = None; jenis = []
    pv = [i % 4 for i in range(12)]; pl = pv[:]; rs.shuffle(pv); rs.shuffle(pl)
    for l in open(f, encoding='utf-8').read().splitlines():
        if not l or l.startswith('#'): continue
        c = l.split('|')
        if c[0] == 'V':
            assert len(c) == 7, l; jenis.append(c[1])
            assert not re.search(r'[A-Za-z]{3}', c[2] + ''.join(x.split('~')[0] for x in c[3:])), l
            akhir = {'sec': 'vocab', 'q': c[2], **pilihan(c[3:], pv.pop(), rs), 'ref': 'Shirose (orisinal)'}; V.append(akhir)
        elif c[0] == 'L':
            assert len(c) == 8, l
            say = '\n'.join([c[1] + c[3]] + c[2].split(' / ') + [c[3]])
            akhir = {'sec': 'listening', 'q': c[3], **pilihan(c[4:], pl.pop(), rs), 'ref': 'Shirose (orisinal)', 'say': say, 'emo': '🎧'}; L.append(akhir)
        elif c[0] == '@':
            assert akhir and len(c) in (2, 3), l
            akhir['g'] = c[1]
            if len(c) == 3: assert re.fullmatch(r'jft-[chkpgb]\d\d', c[2]), l; akhir['pic'] = c[2]
        else: raise SystemExit('baris tak dikenal: ' + l)
    assert len(V) == 12 and len(L) == 12 and sorted(jenis) == sorted(['arti', 'pakai', 'baca', 'tulis'] * 3), (pid, len(V), len(L), jenis)
    assert sum('g' in q for q in V) >= 7 and all('g' in q for q in L), (pid, 'gambar kurang')
    rs.shuffle(V); return V, L

ganti = {os.path.basename(f)[:-4]: baca(f, os.path.basename(f)[:-4]) for f in sorted(glob.glob('tools/jft-src/standar/ft*.txt'))}
hit = [0, 0]
for p in T['paket']:
    m = re.fullmatch(r'ft(\d+)', p['id'])
    if not m or int(m[1]) > 36: continue
    if p['id'] in ganti:
        V, L = ganti[p['id']]
        lama = {q['say']: q for q in p['soal'] if q.get('say')}
        for q in L:                      # jaga audio bila naskah sama (aman diulang)
            for k in ('audio', 'cid'):
                if q['say'] in lama and k in lama[q['say']]: q[k] = lama[q['say']][k]
        sisa = {s: [q for q in p['soal'] if q['sec'] == s] for s in ('conv', 'reading')}
        p['soal'] = [dict(q) for q in V] + sisa['conv'] + [dict(q) for q in L] + sisa['reading']
        p['standar'] = 1
    for q in p['soal']:
        if int(m[1]) <= 35 and ungkapan(q) and not q.get('g'): q['g'] = adegan(q['q']); hit[0] += 1
        if int(m[1]) <= 35 and q['sec'] == 'reading' and q.get('fl') and not q['fl'].get('n3'): q['fl'] = pamflet(q['fl']); hit[1] += 1
# ---- 4a. pasangkan foto bank ke choukai & ungkapan yang belum punya kode. Hanya bila isinya benar-benar cocok. ----
# (pola, kode, dua orangnya laki-laki semua?)
LATAR = [(r'電話', 'c03'), (r'薬局|薬の説明', 'c11'), (r'(病院|クリニック|歯医者)の受付', 'c09'), (r'医者', 'c10'), (r'駅員|改札', 'c19'), (r'バス', 'c20'), (r'駅|ホーム', 'c18'),
    (r'放送|アナウンス', 'c30'), (r'レストラン|食堂', 'c16'), (r'喫茶|カフェ', 'c17'), (r'パン', 'c15'), (r'コンビニ', 'c13'), (r'スーパー', 'c12'), (r'服の店|洋服', 'c14'),
    (r'郵便局', 'c26'), (r'銀行', 'c27'), (r'市役所|区役所', 'c25'), (r'図書館', 'c28'), (r'学校|教室|先生', 'c29'), (r'公園', 'c22'), (r'道で|道を', 'c21'),
    (r'建設|工事現場', 'c06'), (r'工場', 'c04'), (r'会議室|打ち合わせ', 'c02'), (r'介護|施設', 'c08'), (r'厨房|キッチン', 'c07'), (r'店長|店の事務所', 'c05'),
    (r'会社|職場|事務所', 'c01'), (r'大家', 'c23'), (r'家で|部屋|アパート', 'c24')]
LAKI2 = {'c04', 'c06'}
def latar(say):
    peng, *isi = say.split('\n')
    orang = [l[0] for l in isi if l[:2] in ('男：', '女：')]; jenis = set(orang)
    for r, k in LATAR:
        if re.search(r, peng):
            if k in LAKI2 and '女' in jenis: return None
            if k not in LAKI2 and len(orang) > 1 and len(jenis) == 1: return None   # dua pembicara sejenis, foto pria+wanita
            return 'jft-' + k
SITUASI = [(r'(くつ|靴).*(取り替|サイズ|はいて|試)', 'h01'), (r'料理.*(違|ちが)|注文と.*(違|ちが)', 'h03'), (r'レジで', 'h04'), (r'試着', 'h06'),
    (r'先に.*(帰|かえ)', 'h07'), (r'(会社|仕事).*朝.*(会|あいさつ)|朝、会社で', 'h08'), (r'(遅刻|おくれて|遅れて).*(上司|部長|課長|先生).*(何|なん)', 'h09'),
    (r'仕事中.*気分|会社で.*気分が', 'h10'), (r'(荷物|にもつ).*(持|も)って(あげ|いる 人)|重そうな', 'h12'), (r'(新しい|はじめて).*(会社|職場).*(あいさつ|紹介)', 'h16'),
    (r'名刺', 'h17'), (r'(機械|きかい).*(使い方|つかいかた)', 'h19'), (r'はさみ.*(借|か)り', 'h20'), (r'エレベーター', 'h21'), (r'(席|せき).*(ゆず|譲|お年寄り)', 'h22')]
for p in T['paket']:
    if p['id'].startswith('hyo-') or p.get('standar'): continue   # paket standar: foto dipilih manual
    for q in p['soal']:
        if q.get('pic') or p['id'] == 'ft36': continue
        if q['sec'] == 'listening' and q.get('say'):
            k = latar(q['say'])
            if k: q['pic'] = k
        elif q['sec'] == 'conv' and ungkapan(q):
            for r, k in SITUASI:
                if re.search(r, q['q']): q['pic'] = 'jft-' + k; break
# ---- 4b. pasangan foto yang dipilih manual per soal kosakata & ungkapan (semua paket, termasuk Paket 1-3 & Hyougen) ----
PETA = json.load(open('tools/jft_gambar_peta.json', encoding='utf-8'))
for p in T['paket']:
    for q in p['soal']:
        kunci = q.get('say') if q['sec'] == 'listening' else q['q']     # choukai: dikunci per naskah
        if q['sec'] in ('vocab', 'conv', 'listening') and not q.get('pic') and kunci in PETA:
            v = PETA[kunci]
            if v.startswith('g:'): q.setdefault('g', v[2:])     # belum ada foto: adegan SVG buatan sendiri
            else: q['pic'] = v
for p in T['paket']:
    for q in p['soal']:
        q.pop('img', None)
        if q.get('pic') and os.path.exists(f"data/jft/gambar/{q['pic']}.webp"): q['img'] = f"data/jft/gambar/{q['pic']}.webp"
json.dump(T, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('gambar ungkapan baru', hit[0], '| soal dokkai diperkaya', hit[1], '| paket ditulis ulang', len(ganti))
