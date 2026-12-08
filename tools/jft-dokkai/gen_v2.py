#!/usr/bin/env python3
"""Dokkai JFT v2: ganti SEMUA 12 soal baca di paket ft01–ft45 (data/jft/tryout.json) dengan 12 pamflet baru: 1 pamflet = 1 soal.
Gaya & tingkat kesulitan mengikuti dokkai.pptx (poster toko, email perubahan jadwal, chat janji, tabel obat, label alergi, jadwal kelas, pengumuman).
Jawaban benar dihitung dari data (kalender nyata, harga, jadwal) dan pengecoh dibuat dari JEBAKAN nyata: info lama, angka tetangga, kalimat tertukar.
Idempoten (dibangun ulang dari seed tetap).  Pakai: python3 -I tools/jft-dokkai/gen_v2.py [--dry] [--audit]"""
import copy, datetime as dt, json, os, random, re, sys
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from furi import fu

WJ = '月火水木金土日'
WI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
BI = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
wj = lambda d: WJ[d.weekday()]
dj = lambda d, w=True: f"{d.month}月{d.day}日" + (f"（{wj(d)}）" if w else "")
di = lambda d: f"{WI[d.weekday()]} {d.day} {BI[d.month]}"
tc = lambda h, m=0: f"{h}:{m:02d}"
def tj(h, m=0):
    p = '午前' if h < 12 else ('午後' if h > 12 else '')
    hh = h - 12 if h > 12 else h
    return f"{p}{hh}時" + ('半' if m == 30 else (f"{m}分" if m else ''))
ti = lambda h, m=0: f"jam {h}.{m:02d}"
COL = ['red', 'blue', 'green', 'orange', 'purple', 'teal']

def fw(s):  # angka & titik dua -> lebar penuh (gaya soal)
    s = re.sub(r'(?<=[0-9]):(?=[0-9])', '：', s)
    s = re.sub(r'(?<=[0-9])\.(?=[0-9])', '．', s)
    return re.sub(r'[0-9]', lambda m: chr(ord(m.group()) + 0xFEE0), s).replace('~', '〜')
def jp(s): return fw(fu(formal(s)))
def deep(o):
    if isinstance(o, str): return jp(o)
    if isinstance(o, list): return [deep(x) for x in o]
    if isinstance(o, dict): return {k: (deep(v) if k != 'c' and k != 'k' else v) for k, v in o.items()}
    return o

# ---- lapisan kesulitan global: bahasa formal berkanji + catatan kecil (noise) + pengecoh yang tampak persis di teks
FORM = [('持って 来て ください', 'ご持参 ください'), ('見せて ください', 'ご提示 ください'), ('来て ください', 'お越し ください'), ('連絡して ください', 'ご連絡 ください'), ('見て ください', 'ご確認 ください'),
        ('返して ください', 'ご返却 ください'), ('出して ください', 'お出し ください'), ('教えて ください', 'お知らせ ください'), ('ふだんの', '通常の'), ('いつでも', '随時'), ('ねだん', '価格'), ('いっしょに', '一緒に'),
        ('友だち', '友人'), ('ともだち', '友人'), ('ほかの', '他の'), ('ぜんぶ', '全部'), ('とても', '非常に'), ('少し', '少々'), ('すこし', '少々'), ('ぜひ', '是非'), ('かならず', '必ず'), ('いつも', '常に'),
        ('たくさん', '多数'), ('はじめて', '初めて'), ('みなさん', '皆様'), ('おとな', '大人'), ('こども', '子供'), ('おこさま', 'お子様'), ('ごはん', 'ご飯'), ('あした', '明日'), ('きのう', '昨日'), ('すぐ', '直ちに'), ('もうしこみ', '申込')]
def formal(s):
    for a, b in FORM: s = s.replace(a, b)
    return s
NOISE = ['※ お支払いは 現金のみと させて いただきます。領収書は 当日に 限り 発行いたします。', '※ 未成年の 方は、保護者の 同意書が 必要です。', '※ 本券の 転売・譲渡は 固く お断りいたします。',
         '※ 内容は 予告なく 変更される 場合が あります。あらかじめ ご了承 ください。', '※ 駐車場の 台数に 限りが ございます。公共交通機関の ご利用を おすすめします。', '※ 在庫が なくなり次第、販売を 終了いたします。',
         '※ 館内での 写真・動画の 撮影は ご遠慮 ください。', '※ お問い合わせ：担当 山田（平日 9:00〜17:00 ／ 内線 {ext}）', '※ 当日の 受付は 先着順と なります。定員に 達した 場合は ご容赦 ください。',
         '※ 身分証明書の ご提示を お願いする 場合が ございます。', '※ 悪天候・災害等の 場合、営業を 見合わせる ことが あります。', '※ 他の 割引・サービスとの 併用は できかねます。']
DEC = ['※ 参考：昨年度は「{w}」でした（今年度は 変更されて おります）。', '※ 旧案内には「{w}」と 記載が ありましたが、現在は 無効です。', '※ 「{w}」は 別の 部署の ご案内です。本件とは 関係ありません。', '※ 前回の 実績：{w}（今回の 内容とは 異なります）。']

def item(R, q, fl, ok, ng, why):
    """ok=(jp,id); ng=[(jp,id,alasan)]; 4 opsi, posisi jawaban acak."""
    if fl.get('k') in ('poster', 'table', 'label'):
        ex = [x.replace('{ext}', str(R.randint(100, 399))) for x in R.sample(NOISE, 0)]
        dec = [w for w in ng if len(w[0]) <= 16 and not w[0].endswith(('す', 'い', 'る', 'た'))]
        if dec and R.random() < .75: ex.append(R.choice(DEC).format(w=R.choice(dec)[0]))
        R.shuffle(ex); fl = dict(fl); fl['note'] = (fl['note'] + '\n' if fl.get('note') else '') + '\n'.join(ex)
    opts = [(jp(ok[0]), ok[1], 'Benar. ' + why)] + [(jp(x[0]), x[1], 'Salah: ' + x[2]) for x in ng]
    assert len(opts) == 4 and len({o[0] for o in opts}) == 4, (q, [o[0] for o in opts])
    pos = R.randrange(4); sus = opts[1:]; sus.insert(pos, opts[0])
    return {'sec': 'reading', 'q': jp(q), 'o': [o[0] for o in sus], 'a': pos, 'n': why, 'ref': 'Shirose (orisinal)', 'dk': 2,
            'penjelasan': {'benar': why, 'opsi': [{'teks': o[0], 'arti': o[1], 'kenapa': o[2]} for o in sus]},
            'fl': deep(fl), 'lv': 'A2'}

# ---------------------------------------------------------------- F1 poster jam buka
STORES = [('スーパー', 'supermarket'), ('ドラッグストア', 'toko obat'), ('本屋', 'toko buku'), ('ホームセンター', 'toko perkakas'),
          ('パン屋', 'toko roti'), ('花屋', 'toko bunga'), ('くつ屋', 'toko sepatu'), ('デパート', 'mal'), ('ケーキ屋', 'toko kue')]
def f1(R):
    s, _ = R.choice(STORES)
    (m, d), nama = R.choice([((12, 30), '年末年始'), ((8, 12), 'お盆'), ((4, 30), 'ゴールデンウィーク')])
    y = R.choice([2026, 2027, 2028]); st = dt.date(y, m, d); days = [st + dt.timedelta(i) for i in range(5)]; C = days[2]
    o = R.sample([8, 9, 10, 11], 3); c = R.sample([17, 18, 19, 20, 21, 22], 3)
    N, S1, S2 = (o[0], c[0]), (o[1], c[1]), (o[2], c[2])
    hr = lambda t: f"{t[0]}:00〜{t[1]}:00"
    cells = ['通常営業', hr(S1), '休業', hr(S2), '通常営業']
    fl = {'k': 'poster', 'c': R.choice(['red', 'orange']), 'h': f'{nama}の 営業時間 おしらせ', 'big': f"{C.year}年{C.month}月{C.day}日（{wj(C)}）は 休業いたします。",
          'p': f'日頃のご利用ありがとうございます。{nama}の営業は下記のとおりです。\n通常営業は {hr(N)} です。',
          'th': [f"{x.month}/{x.day}（{wj(x)}）" for x in days], 'rows': [cells]}
    if R.random() < .5:
        tg = R.choice([(1, S1), (3, S2)]); other = S2 if tg[1] == S1 else S1
        q = f"{dj(days[tg[0]])}は {s}は 何時から 何時まで ですか。"
        ng = [(hr(other), f'{di(days[3 if tg[0]==1 else 1])}の営業時間.', f"jam buka hari lain ({hr(other)}), bukan {dj(days[tg[0]])}."),
              (hr(N), 'jam normal', 'itu jam hari biasa; hari ini jam khusus.'),
              (f"{tg[1][0]}:00〜{N[1]}:00", 'jam buka benar, tutup jam normal', 'jam tutup diambil dari hari biasa.')]
        return item(R, q, fl, (hr(tg[1]), f"{tg[1][0]}.00–{tg[1][1]}.00"), [(a, b, c_) for a, b, c_ in ng], f"{dj(days[tg[0]])}の 欄 = {hr(tg[1])}.")
    q = f"{s}が 休みの 次の 日は、何時から 営業しますか。"
    ng = [(f"{N[0]}:00から", f'jam buka normal', 'jam buka hari biasa, hari setelah libur memakai jam khusus.'),
          (f"{S1[0]}:00から", f'jam buka sebelum libur', 'itu jam hari sebelum libur.'),
          (f"{S2[1]}:00から", f'jam tutup dibaca jam buka', 'itu jam TUTUP hari tersebut.')]
    return item(R, q, fl, (f"{S2[0]}:00から", f"mulai jam {S2[0]}.00"), ng, f"休業の 次の 日（{dj(days[3])}）は {hr(S2)}.")

# ---------------------------------------------------------------- F2 iklan toko baru (paragraf)
SHOPS = [('パン屋', 'パン', 'roti', [('野菜', 'sayuran'), ('チーズ', 'keju'), ('肉', 'daging')], [('甘い', 'manis'), ('小さい', 'kecil')]),
         ('ケーキ屋', 'ケーキ', 'kue', [('くだもの', 'buah'), ('チョコレート', 'cokelat')], [('小さい', 'kecil'), ('大きい', 'besar')]),
         ('お弁当屋', 'お弁当', 'bento', [('魚', 'ikan'), ('肉', 'daging'), ('野菜', 'sayuran')], [('大きい', 'besar'), ('小さい', 'kecil')]),
         ('おにぎり屋', 'おにぎり', 'onigiri', [('さけ', 'salmon'), ('うめ', 'umeboshi'), ('肉', 'daging')], [('大きい', 'besar'), ('小さい', 'kecil')]),
         ('クッキー屋', 'クッキー', 'kuki', [('チョコレート', 'cokelat'), ('ナッツ', 'kacang')], [('甘い', 'manis'), ('小さい', 'kecil')])]
def f2(R):
    s, p, pid, ings, adjs = R.choice(SHOPS); ing, ingid = R.choice(ings); adj, adjid = R.choice(adjs)
    d1 = dt.date(R.choice([2026, 2027]), R.randint(1, 12), R.randint(1, 20)); d2 = d1 + dt.timedelta(R.randint(2, 6)); pr = R.choice([100, 120, 150, 180, 200])
    fl = {'k': 'text', 'p': f"新しい {s}です！\n私たちが 毎朝 この 店で {p}を 作ります。{ing}が 入って いる {p}も あります。ほかに、{adj}{p}も あります。\n{dj(d1)}から です。\n{dj(d2,False)}まで {adj}{p}を {pr}円から 安く 売ります。\nみなさん、どうぞ 来て ください。"}
    other = [a for a in adjs if a[0] != adj][0]
    ng = [(f"{p}は 毎晩 店で 作ります。", f'{pid} dibuat tiap malam', 'tertulis tiap PAGI (毎朝).'),
          (f"{ing}が 入って いる {p}は {adj}です。", f'{pid} berisi {ingid} itu {adjid}', f'isi {ingid} dan rasa/ukuran {adjid} adalah dua jenis berbeda.'),
          (f"{dj(d2,False)}から {p}が 安く なります。", f'murah mulai {d2.day}/{d2.month}', f'tanggal itu adalah AKHIR obral (まで), bukan awal.'),
          (f"{p}は 1こ {pr+50}円 です。", f'harga {pr+50} yen', f'tertulis {pr}円から.')]
    R.shuffle(ng)
    return item(R, '正しい ものは どれですか。', fl, (f"{dj(d1,False)}から いろいろな {p}を 売ります。", f'mulai {d1.day}/{d1.month} menjual berbagai {pid}'), ng[:3], f"{dj(d1,False)}から オープン.")

# ---------------------------------------------------------------- F3 email perubahan jadwal
ITEMS3 = [('打ち合わせ', 'rapat'), ('会議', 'rapat'), ('研修', 'pelatihan'), ('説明会', 'sosialisasi'), ('食事会', 'makan bersama'), ('歓迎会', 'acara penyambutan')]
ROOMS = ['第3会議室', '第5会議室', '2階の 会議室', '多目的室', '1階の ロビー', '3階の 研修室', '社員食堂']
def f3(R):
    it, itid = R.choice(ITEMS3); sender = R.choice(['市川', '高橋', '山本', '中村', '小林', '佐々木'])
    sent = dt.date(R.choice([2026, 2027]), R.randint(1, 12), R.randint(1, 20))
    while sent.weekday() > 3: sent += dt.timedelta(1)
    mon = sent + dt.timedelta(7 - sent.weekday())
    w0, w1 = R.sample(range(5), 2); d0, d1 = mon + dt.timedelta(w0), mon + dt.timedelta(w1)
    t0, t1 = R.sample([(10, 0), (11, 0), (13, 30), (14, 0), (15, 0), (16, 30)], 2); r0, r1 = R.sample(ROOMS, 2)
    typ = R.choice(['date', 'room'])
    hdr = [['件名', f'{it}の 日程変更の お知らせ'], ['差出人', f'{sender} 裕一'], ['日付', f'{dj(sent)} {tc(*R.choice([(8,45),(9,10),(17,30)]))}']]
    if typ == 'date':
        body = (f"皆様\n\n{dj(d0)} {tc(*t0)}からの 予定だった {it}は、{dj(d1)}の {tc(*t1)}からに 変更に なりましたので お知らせします。\n"
                f"場所は 変わりません。（{r0}）\n都合が 悪い 方は、{dj(sent,False)}までに ご連絡ください。\n\nよろしく お願いします。")
        fl = {'k': 'mail', 'hdr': hdr, 'p': body}
        f = lambda d, t: f"{dj(d)} {tc(*t)}"
        fi = lambda d, t: f"{di(d)}, {ti(*t)}"
        q = f"変更の あとの {it}は いつですか。"
        ng = [(f(d0, t1), fi(d0, t1), 'hari lama + jam baru: hari lama sudah dibatalkan.'), (f(d1, t0), fi(d1, t0), 'hari baru + jam lama: jam juga berubah.'),
              (f(d0, t0), fi(d0, t0), 'ini jadwal LAMA sebelum perubahan.')]
        return item(R, q, fl, (f(d1, t1), fi(d1, t1)), ng, f"変更後 = {dj(d1)} {tc(*t1)}.")
    rs = R.sample([x for x in ROOMS if x not in (r0, r1)], 2)
    body = (f"皆様\n\n来週の {it}に ついて、場所が 変わりました。\n・日時：{dj(d1)} {tc(*t1)}\n・場所：{r1}（{r0}では ありません）\n"
            f"なお、{r0}は 工事中ですので ご注意ください。\n\n市川")
    body = body.replace('市川', sender)
    fl = {'k': 'mail', 'hdr': hdr, 'p': body}
    ng = [(r0, 'ruang lama', 'ruang lama (sedang direnovasi).'), (rs[0], 'ruang lain', 'tidak disebut di email.'), (rs[1], 'ruang lain', 'tidak disebut di email.')]
    return item(R, f"{it}は どこで ありますか。", fl, (r1, 'ruang baru'), ng, f"場所：{r1}.")

# ---------------------------------------------------------------- F4 chat janjian
PLACES = [('駅の 改札', 'gerbang tiket stasiun'), ('駅前の 花屋', 'toko bunga depan stasiun'), ('図書館の 前', 'depan perpustakaan'), ('コンビニの 前', 'depan minimarket'),
          ('公園の 入口', 'pintu masuk taman'), ('バスていの 前', 'depan halte bus'), ('病院の 入口', 'pintu masuk RS'), ('スーパーの 前', 'depan supermarket')]
EV4 = [('映画', 'film'), ('買い物', 'belanja'), ('お祭り', 'festival'), ('サッカーの 試合', 'pertandingan bola'), ('お花見', 'hanami'), ('コンサート', 'konser')]
def f4(R):
    a, b = R.sample(['山田', 'マリア', 'リン', 'ソン', '田村', 'ミラ'], 2); ev, evid = R.choice(EV4); day = R.choice(['土曜日', '日曜日', '金曜日'])
    h1 = R.randint(9, 15); later = R.random() < .5; t1 = (h1, 0); t2 = (h1 + 1, 0) if later else (h1 - 1, 30)
    p1, p2, p3 = R.sample(PLACES, 3)
    t1s = f"{tj(*t1)}"; t2s = f"{tj(*t2)}"
    lines = [[a, f"{day}の {ev}ですが、{t1s}に {p1[0]}で どうですか。"], [b, f"{t1s}は ちょっと {'早い' if not later else '早い'}です。{t2s}でも いいですか。" if later else f"{t1s}は ちょっと 遅いです。{t2s}でも いいですか。"],
             [a, f"いいですよ。じゃあ、{t2s}に しましょう。"], [b, f"{p1[0]}は ちょっと… {p2[0]}は どうですか。"], [a, f"{p2[0]}は 人が 多いですから… {p3[0]}は どうですか。"], [b, "はい、そこで いいです。"]]
    f = lambda t, p: f"{tj(*t)}に {p[0]}"
    fi = lambda t, p: f"{ti(*t)}, {p[1]}"
    ng = [(f(t1, p3), fi(t1, p3), 'jam awal sudah ditolak.'), (f(t2, p1), fi(t2, p1), 'tempat pertama ditolak.'), (f(t2, p2), fi(t2, p2), 'tempat kedua tidak dipilih, A mengusulkan yang lain.')]
    return item(R, f"二人は 何時に どこで あいますか。", {'k': 'chat', 'lines': lines}, (f(t2, p3), fi(t2, p3)), ng, f"時間は {t2s}、場所は 最後に 決まった {p3[0]}.")

# ---------------------------------------------------------------- F5 tabel obat
MEDS = [('アレルナ', 'くしゃみ・はなみず'), ('セキトメ', 'せき・のどの いたみ'), ('イタミナ', 'あたまや はの いたみ'), ('ハナスッキ', 'はなづまり'), ('ネツサガール', 'ねつ'),
        ('ゲリトール', 'おなかの ちょうし'), ('ムカスト', 'むかむか'), ('ヒフケア', 'かゆみ')]
SLOT = [('朝', 'pagi'), ('昼', 'siang'), ('夜', 'malam')]
def f5(R):
    ms = R.sample(MEDS, 4); var = R.choice(['slot', 'kai'])
    if var == 'slot':
        x = R.randrange(3); yes = R.sample(range(4), 2)
        cells = []
        for i in range(4):
            row = [0, 0, 0]
            for j in range(3): row[j] = R.choice([0, 1, 1, 2]) if j != x else (R.choice([1, 2]) if i in yes else 0)
            if sum(1 for v in row if v) == 0: row[(x + 1) % 3] = 1
            cells.append(row)
    else:
        three = R.randrange(4); cells = []
        for i in range(4):
            if i == three: cells.append([R.choice([1, 2]) for _ in range(3)])
            else:
                row = [R.choice([1, 2]) if j in R.sample(range(3), R.choice([1, 2])) else 0 for j in range(3)]
                if sum(1 for v in row if v) == 0: row[R.randrange(3)] = 1
                cells.append(row)
    cl = lambda v: f"{v}こ" if v else '－'
    fl = {'k': 'table', 'h': 'くすりの せつめいしょ', 'p': '田中 一郎 様', 'th': ['くすり', 'こうか', '朝', '昼', '夜（ねる前）'],
          'rows': [[m[0], m[1]] + [cl(v) for v in cells[i]] for i, m in enumerate(ms)], 'note': '食事の あとに のんで ください。水で のんで ください。'}
    names = [m[0] for m in ms]
    if var == 'slot':
        sn = ['朝', '昼', '夜'][x]; snid = SLOT[x][1]
        ok = tuple(sorted(i for i in range(4) if cells[i][x])); allp = [p for p in [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)] if p != ok]
        ps = R.sample(allp, 3)
        def why(p):
            bad = [i for i in p if not cells[i][x]]
            return f"{names[bad[0]]}は {sn}に のみません（{snid}: －）."
        return item(R, f"{sn}に のむ くすりは どれと どれですか。", fl, (f"{names[ok[0]]}と {names[ok[1]]}", f"{names[ok[0]]} dan {names[ok[1]]}"),
                    [(f"{names[p[0]]}と {names[p[1]]}", f"{names[p[0]]} dan {names[p[1]]}", why(p)) for p in ps], f"{sn}の 欄が ○（こ）の くすり = {names[ok[0]]}、{names[ok[1]]}.")
    ng = []
    for i in range(4):
        if i != three:
            n = sum(1 for v in cells[i] if v); ng.append((names[i], names[i], f"1日 {n}回だけ（朝昼夜のうち {n}つ）."))
    return item(R, "１日に ３回 のむ くすりは どれですか。", fl, (names[three], names[three]), ng, f"{names[three]}だけ 朝・昼・夜 すべてに こ数が ある.")

# ---------------------------------------------------------------- F6 label alergi
ALG = [('卵', 'telur', '卵を 食べると、からだが かゆく なります', ['卵黄', '全卵'], '卵'), ('乳成分', 'susu', '牛乳を のむと、おなかが 痛く なります', ['脱脂粉乳', 'バター'], '乳成分'),
       ('小麦', 'gandum', 'パンや うどんを 食べると、気分が 悪く なります', ['小麦粉', 'パン粉'], '小麦'), ('そば', 'soba', 'そばを 食べると、息が くるしく なります', ['そば粉'], 'そば'),
       ('えび', 'udang', 'えびを 食べると、顔が はれます', ['えび エキス'], 'えび'), ('かに', 'kepiting', 'かにを 食べると、口が かゆく なります', ['かに エキス'], 'かに'),
       ('落花生', 'kacang tanah', 'ピーナッツを 食べると、息が くるしく なります', ['ピーナッツ バター'], '落花生')]
PROD = ['カレー', 'クッキー', 'ラーメン', 'ケーキ', 'スープ', 'せんべい']
def f6(R):
    pr = R.choice(PROD); five = R.sample(ALG, 4); safe = five[3]; rest = five[:3]
    extra = R.sample([a for a in ALG if a not in five], R.randint(0, 2)); inlabel = rest + extra
    ing = ['砂糖', '塩', '植物油'] + [R.choice(a[3]) for a in inlabel]; R.shuffle(ing)
    names = R.sample(['リン', 'ソン', 'マリア', 'カリン', 'ホン', 'アン', 'ミラ'], 4)
    fl = {'k': 'label', 'p': f"●名称：{pr}\n●原材料名：{'、'.join(ing)}、調味料\n●内容量：180g\n●賞味期限：右上に 書いて あります\n●保存方法：直射日光を さけて 常温で 保存して ください。",
          'box': ['本品に 含まれる アレルギー物質', '・'.join(a[4] for a in inlabel)]}
    pdesc = lambda a, direct: (f"{a[4]}アレルギーです" if direct else a[2] + '。')
    ppl = []
    for nm, a in zip(names, five):
        ppl.append((nm, a, R.random() < .5))
    fl2 = fl
    ok = [x for x in ppl if x[1] is safe][0]
    # tampilkan orang di soal lewat opsi: "Xさんは {desc}" => tiap opsi satu kalimat
    opt = lambda x: (f"{x[0]}さん（{pdesc(x[1], x[2])}）".replace('。）', '）'), f"{x[0]} ({x[1][1]})")
    ng = []
    for x in ppl:
        if x is ok: continue
        ng.append((opt(x)[0], opt(x)[1], f"{x[1][4]}は ラベルに あります（{x[1][1]} ada di label）."))
    return item(R, "この しょうひんを 食べても いい 人は だれですか。", fl2, opt(ok), ng, f"{safe[4]}は ラベルに ありません.")

# ---------------------------------------------------------------- F7 jadwal kelas
LEVELS = [('にほんご 入門', 'ひらがなが よめない 人', 'Dasar: belum bisa hiragana', 'ひらがなも カタカナも わかりません'),
          ('にほんご 初級', 'ひらがな・カタカナが よめる 人', 'Pemula: bisa hiragana/katakana', 'ひらがなと カタカナは よめますが、かんたんな 会話が まだ できません'),
          ('にほんご 会話', 'かんたんな 会話が できる 人', 'Percakapan: sudah bisa percakapan dasar', 'かんたんな 会話は できますが、もっと 上手に 話したいです'),
          ('かんじ クラス', 'かんじを 勉強したい 人', 'Kanji', 'ひらがなと カタカナは かけて、かんじを 勉強したいです')]
PER = [('午前', 'pagi', [(9, 30), (10, 30), (11, 0)]), ('午後', 'siang', [(13, 0), (14, 0), (15, 30)]), ('夜', 'malam', [(18, 30), (19, 0), (19, 30)])]
def f7(R):
    lv = R.sample(LEVELS, 3); ps = R.sample(PER, 2); tp = R.choice([x for x in PER if x not in ps] + ps[:0]) if False else R.choice(PER)
    t = {}
    def tm(per): h, m = R.choice(per[2]); return (h, m)
    rowA1 = (lv[0], ps[0], tm(ps[0])); rowA2 = (lv[0], ps[1], tm(ps[1])); rowB = (lv[1], R.choice(PER), None); rowC = (lv[2], R.choice(PER), None)
    rowB = (lv[1], rowB[1], tm(rowB[1])); rowC = (lv[2], rowC[1], tm(rowC[1]))
    rows = [rowA1, rowA2, rowB, rowC]; R.shuffle(rows)
    fmt = lambda r: f"{tc(*r[2])}〜{tc(r[2][0], r[2][1]+50) if r[2][1]+50<60 else tc(r[2][0]+1, r[2][1]-10)}"
    fl = {'k': 'poster', 'c': R.choice(COL), 'h': 'にほんご講座', 'sub': '毎週 土曜日 ・ 全15回', 'th': ['クラス', '時間', 'こんな 人'],
          'rows': [[r[0][0], fmt(r), r[0][1]] for r in rows], 'note': '場所：市民センター 2階 ／ 受付は 5月10日から'}
    busy = {'午前': '午前は 仕事です', '午後': '午後は 用事が あります', '夜': '夜は 仕事です'}[rowA1[1][0]]
    q = f"{lv[0][3]}。{busy}。何時の クラスに さんかできますか。"
    ng = [(fmt(rowA1), 'waktu kelas yang bentrok', f'level cocok tapi waktunya {rowA1[1][1]} — jadwalmu bentrok.'),
          (fmt(rowB), 'kelas level lain', 'waktunya cocok, tapi levelnya bukan untuk orang ini.'), (fmt(rowC), 'kelas level lain', 'waktunya cocok, tapi levelnya bukan untuk orang ini.')]
    if len({x[0] for x in ng} | {fmt(rowA2)}) < 4: raise ValueError
    return item(R, q, fl, (fmt(rowA2), 'kelas level sama di waktu lain'), ng, f"{lv[0][0]}で {rowA2[1][0]}の クラス.")

# ---------------------------------------------------------------- F8 pengumuman sebab-akibat
CAUSE = [('台風が 近づいて いる', 'topan mendekat', '電車が 止まる かもしれません', 'どうして 電車が 止まる かもしれませんか。', 'kereta bisa berhenti'),
         ('雪が たくさん ふる', 'salju lebat turun', 'バスが おくれる かもしれません', 'どうして バスが おくれる かもしれませんか。', 'bus bisa terlambat'),
         ('水道の 工事が ある', 'ada pekerjaan pipa air', '水が 出ません', 'どうして 水が 出ませんか。', 'air tidak mengalir'),
         ('エレベーターの 点検を する', 'inspeksi lift', 'エレベーターが 使えません', 'どうして エレベーターが 使えませんか。', 'lift tak bisa dipakai'),
         ('停電が あった', 'ada pemadaman listrik', '図書館が 休みです', 'どうして 図書館は 休みですか。', 'perpustakaan tutup'),
         ('大雨で 川が あぶない', 'hujan deras, sungai bahaya', '公園に 入れません', 'どうして 公園に 入れませんか。', 'tak boleh masuk taman'),
         ('事故が あった', 'ada kecelakaan', '高速道路が 通れません', 'どうして 高速道路が 通れませんか。', 'jalan tol tak bisa dilewati'),
         ('強い 風が ふく', 'angin kencang', 'フェリーが 出ません', 'どうして フェリーが 出ませんか。', 'feri tidak berangkat')]
NOUN = {'台風が 近づいて いる': '台風', '雪が たくさん ふる': '大雪', '水道の 工事が ある': '水道の 工事', 'エレベーターの 点検を する': 'エレベーターの 点検', '停電が あった': '停電', '大雨で 川が あぶない': '大雨', '事故が あった': '事故', '強い 風が ふく': '強い 風'}
def f8(R):
    c = R.choice(CAUSE); others = R.sample([x for x in CAUSE if x is not c], 3); d = dt.date(R.choice([2026, 2027]), R.randint(1, 12), R.randint(1, 25))
    t = R.choice(['朝', '昼', '夜'])
    fl = {'k': 'poster', 'c': R.choice(COL), 'h': 'お知らせ', 'p': f"{dj(d)}の {t}は、{c[0]}ため、{c[2]}。\nお急ぎの 方は、早めに 出かけて ください。\nご迷惑を おかけして もうしわけ ありません。"}
    ng = [(f"{NOUN[o[0]]}の ため", o[1], 'itu sebab di pengumuman lain, bukan di sini.') for o in others]
    return item(R, c[3], fl, (f"{NOUN[c[0]]}の ため", c[1]), ng, f"{c[0]}ため → {c[2]}.")

# ---------------------------------------------------------------- F9 paragraf (buatan tangan)
PARA = [
 ("山田さんは 毎朝 ５時に 起きて、犬と いっしょに 公園を 走ります。先月までは 一人で 走って いましたが、今は 近所の 人も いっしょです。山田さんは 「みんなで 走ると、寒い 朝でも 楽しいです」と 言って います。",
  "山田さんは どうして 朝 走るのが 楽しいですか。", ("近所の 人と いっしょに 走る から", 'karena berlari bersama tetangga'),
  [("犬が 先に 走る から", 'karena anjing lari duluan', 'anjing hanya menemani.'), ("一人で 走るのが 好きだ から", 'suka lari sendiri', 'sekarang justru tidak sendiri; "先月まで" = sampai bulan lalu.'), ("先月 から 走り はじめた から", 'baru mulai bulan lalu', 'yang berubah bulan lalu hanya: kini tidak sendirian.')], "今は 近所の 人も いっしょ → みんなで 走ると 楽しい."),
 ("リンさんは 日本に 来て ３か月です。最初は 日本語が わからなくて、コンビニで 買い物を するのも 大変でした。でも、毎日 店員さんと 少し 話して、今は 一人で 病院にも 行けます。",
  "正しい ものは どれですか。", ("今は 一人で 病院に 行けます。", 'sekarang bisa ke RS sendiri'),
  [("最初から 日本語が 上手でした。", 'sejak awal mahir', 'awalnya tidak mengerti.'), ("コンビニで 働いて います。", 'bekerja di minimarket', 'hanya berbelanja di sana.'), ("日本に 来て ３年に なります。", 'sudah 3 tahun', '3 bulan, bukan 3 tahun.')], "今は 一人で 病院にも 行ける."),
 ("来月、会社の みんなで バーベキューを します。場所は 川の そばの 公園です。肉と 野菜は 会社が 買いますが、飲み物は 各自で 持って きて ください。雨の 日は、会社の 食堂で します。",
  "雨が ふったら どう なりますか。", ("会社の 食堂で します", 'diadakan di kantin kantor'),
  [("中止に なります", 'dibatalkan', 'tidak disebut batal.'), ("次の 月に なります", 'diundur bulan depan', 'tidak disebut diundur.'), ("公園の 木の 下で します", 'di bawah pohon taman', 'taman hanya untuk hari cerah.')], "雨の 日は 会社の 食堂で する."),
 ("佐藤さんは 毎週 日曜日に 図書館へ 行きます。本を 借りる ためでは ありません。図書館の 静かな 部屋で 日本語を 勉強する ためです。家では テレビを 見て しまって、あまり 勉強できないからです。",
  "佐藤さんは なぜ 図書館へ 行きますか。", ("静かな ところで 勉強する ため", 'untuk belajar di tempat tenang'),
  [("本を 借りる ため", 'untuk meminjam buku', '「借りる ためでは ありません」 = bukan untuk itu.'), ("テレビを 見る ため", 'untuk menonton TV', 'TV di rumah justru gangguan.'), ("友だちに 会う ため", 'untuk bertemu teman', 'tidak disebut.')], "家では 勉強できないので、図書館の 静かな 部屋で 勉強."),
 ("この まちの ごみは、朝 ８時までに 出さなければ なりません。夜に 出すと、カラスが ごみを 散らかして、まちが きたなく なります。ですから、前の 日の 夜は 出さないで ください。",
  "前の 日の 夜に 出しては いけない 理由は 何ですか。", ("カラスが ごみを 散らかす から", 'karena gagak mengacak sampah'),
  [("朝 ８時に なる から", 'karena jam 8 pagi', '8時 adalah batas pagi, bukan alasan.'), ("収集車が 夜は 来ない から", 'truk tidak datang malam', 'tidak disebut.'), ("夜は まちが 暗い から", 'karena gelap', 'tidak disebut.')], "夜に 出すと カラスが ごみを 散らかす."),
 ("ミラさんは 先週 引っこしを しました。新しい 部屋は 駅から 遠いですが、前の 部屋より 広くて 家賃も 安いです。毎朝 自転車で 駅まで 行って いますが、雨の 日は バスに 乗ります。",
  "新しい 部屋に ついて、正しい ものは どれですか。", ("前の 部屋より 家賃が 安い", 'sewa lebih murah dari kamar lama'),
  [("駅から 近い", 'dekat stasiun', '遠い (jauh).'), ("前の 部屋より せまい", 'lebih sempit', '広い (lebih luas).'), ("雨の 日も 自転車で 駅へ 行く", 'hujan pun naik sepeda', 'hari hujan naik bus.')], "広くて 家賃も 安い."),
 ("ソンさんの 会社は 月曜日から 金曜日まで 休みません。土曜日は 一か月に 二回 休みです。今月は 第一と 第三の 土曜日が 休みです。",
  "今月 ソンさんが 会社に 行く 土曜日は いつですか。", ("第二と 第四の 土曜日", 'Sabtu ke-2 dan ke-4'),
  [("第一と 第三の 土曜日", 'Sabtu ke-1 dan ke-3', 'itu hari LIBUR.'), ("すべての 土曜日", 'semua Sabtu', 'dua Sabtu libur.'), ("土曜日は 行かない", 'tidak berangkat Sabtu', 'hanya 2 Sabtu yang libur.')], "休みは 第一・第三 → 行くのは 第二・第四."),
 ("アンさんは カレーを 作るのが 好きです。でも、辛い 料理は にがてなので、いつも 少し 甘く 作ります。今度の 日曜日に 友だちを 呼びます。友だちは 肉が 好きなので、肉の カレーを 作ります。一人は 肉が 食べられないので、野菜の カレーも 作ります。",
  "アンさんは 日曜日に どんな カレーを 作りますか。", ("甘い 肉の カレーと 甘い 野菜の カレー", 'kari daging dan kari sayur, keduanya manis'),
  [("辛い 肉の カレーだけ", 'hanya kari daging pedas', 'ia tak suka pedas, dan ada versi sayur.'), ("甘い 野菜の カレーだけ", 'hanya kari sayur', 'ada juga kari daging.'), ("辛い 肉と 辛い 野菜の カレー", 'kedua kari pedas', 'ia selalu membuat manis.')], "いつも 甘く、肉と 野菜の 二つ."),
 ("この アパートでは、夜 １０時から 朝 ７時まで、洗濯機を 使っては いけません。音が うるさいからです。洗濯は 昼間か 夕方に してください。",
  "洗濯機を 使っても いい 時間は どれですか。", ("午後 ６時", 'jam 6 sore'),
  [("夜 １０時半", 'jam 10.30 malam', 'setelah jam 10 dilarang.'), ("夜 １１時", 'jam 11 malam', 'dilarang.'), ("朝 ６時", 'jam 6 pagi', 'sebelum jam 7 dilarang.')], "夕方は OK."),
 ("駅前の 花屋は、毎週 水曜日が 休みです。でも、水曜日が 祝日の 週は、水曜日も 店を 開けて、かわりに 木曜日を 休みに します。今週は 水曜日が 祝日です。",
  "今週、花屋が 休みなのは いつですか。", ("木曜日", 'Kamis'),
  [("水曜日", 'Rabu', 'minggu ini Rabu (libur nasional) justru buka.'), ("水曜日と 木曜日", 'Rabu dan Kamis', 'hanya satu hari libur.'), ("今週は 休みが ない", 'tidak ada libur', 'diganti Kamis.')], "祝日の 週は 木曜日が 休み."),
 ("ホンさんは 毎月 ２万円を 貯金して います。来年の 春に 国へ 帰る ときに、家族に プレゼントを 買う ためです。でも、先月は 友だちの 結婚式が あって、５千円しか 貯金できませんでした。",
  "先月、ホンさんは いくら 貯金しましたか。", ("５千円", '5.000 yen'),
  [("２万円", '20.000 yen', 'itu target biasa tiap bulan.'), ("１万５千円", '15.000 yen', 'itu selisih yang tak tertabung.'), ("２万５千円", '25.000 yen', 'tidak benar.')], "５千円しか 貯金できなかった."),
 ("山の 天気は 変わりやすいです。朝は 晴れて いても、昼から 雨が ふる ことが あります。山に 登る ときは、かさより レインコートを 持って いく ほうが いいです。両手が あく からです。",
  "レインコートが いい 理由は 何ですか。", ("両手が あく から", 'karena kedua tangan bebas'),
  [("かさは 重い から", 'payung berat', 'tidak disebut.'), ("山では 雨が ふらない から", 'di gunung tak hujan', 'justru bisa hujan.'), ("レインコートは 安い から", 'murah', 'tidak disebut.')], "両手が あく から."),
 ("マリアさんの 会社では、毎週 金曜日は 私服で 働きます。でも、お客さんが 来る 日は、金曜日でも スーツを 着なければ なりません。来週の 金曜日は 午後に お客さんが 来ます。",
  "来週の 金曜日、マリアさんは 何を 着ますか。", ("スーツ", 'setelan jas'),
  [("私服", 'pakaian bebas', 'ada tamu → harus jas.'), ("午前は スーツ、午後は 私服", 'pagi jas, siang bebas', 'aturannya per HARI.'), ("会社の 制服", 'seragam', 'tidak disebut.')], "お客さんが 来る 日は スーツ."),
 ("カリンさんは 朝 パンを 食べるのが 好きですが、最近は ごはんに 変えました。パンは 早く 食べられて 便利ですが、ごはんの ほうが 昼まで おなかが すかないからです。",
  "最近 カリンさんは どうして ごはんを 食べますか。", ("昼まで おなかが すかない から", 'perut tak lapar sampai siang'),
  [("パンが 嫌いに なった から", 'jadi benci roti', 'masih suka roti.'), ("早く 食べられる から", 'cepat dimakan', 'itu keunggulan ROTI.'), ("ごはんの ほうが 便利 だ から", 'nasi lebih praktis', 'yang praktis adalah roti.')], "ごはんは 昼まで おなかが すかない."),
]
def f9(R, n):
    if n >= len(PARA): return None
    p, q, ok, ng, why = PARA[n]
    ng = ng[:]; R.shuffle(ng)
    return item(R, q, {'k': 'text', 'p': p}, ok, ng, why)

# ---------------------------------------------------------------- F10 harga masuk
FAC = [('動物園', 'kebun binatang'), ('水族館', 'akuarium'), ('遊園地', 'taman bermain'), ('美術館', 'museum seni'), ('プール', 'kolam renang'), ('温泉', 'pemandian air panas')]
def f10(R):
    fac, _ = R.choice(FAC); a = R.choice([600, 800, 1000, 1200, 1500, 1800]); c = a // 2; s = R.choice([a - 200, a - 300]); var = R.choice(['kids', 'senior', 'group'])
    if var == 'kids':
        na, nk = R.choice([(1, 3), (2, 3), (2, 4), (1, 2)]); free = min(na, nk); tot = na * a + (nk - free) * c
        rows = [['おとな（中学生以上）', f'{a}円'], ['こども（小学生）', f'{c}円'], ['３さい 以下', '無料'], ['＊', 'おとな １人に つき、こども １人は 無料です。']]
        q = f"おとな {na}人と 小学生 {nk}人で 入ります。いくらですか。"
        wr = [na * a + nk * c, na * a, na * a + (nk - 1) * c, (na + nk) * a]; wid = ['tanpa gratis anak', 'semua anak gratis', 'hanya 1 anak gratis', 'semua dihitung dewasa']
        why = f"こども {free}人 無料 → {na}×{a} + {nk-free}×{c} = {tot}円."
    elif var == 'senior':
        na, ns = R.choice([(1, 2), (2, 1), (2, 2), (1, 3)]); tot = na * a + ns * s
        rows = [['おとな', f'{a}円'], ['シニア（65さい 以上）', f'{s}円'], ['小学生', f'{c}円']]
        q = f"おとな {na}人と 65さい 以上の 人 {ns}人で 入ります。いくらですか。"
        wr = [(na + ns) * a, na * a + ns * c, na * s + ns * a, (na + ns) * s]; wid = ['semua dewasa', 'lansia dihitung harga anak', 'harga dewasa & lansia tertukar', 'semua dihitung lansia']
        why = f"{na}×{a} + {ns}×{s} = {tot}円."
    else:
        n = R.choice([10, 12, 15]); tot = int(n * a * .8)
        rows = [['おとな １人', f'{a}円'], ['団体（１０人 以上）', '２割引（全員）'], ['小学生', f'{c}円']]
        q = f"おとな {n}人で 入ります。いくらですか。"
        wr = [n * a, int(n * a * .9), int(n * a * .2), (n - 1) * a]; wid = ['tanpa diskon', 'diskon 1 bagian (10%)', 'hanya 20% dibayar', 'satu orang gratis']
        why = f"２割引 → {n}×{a}×0.8 = {tot}円."
    ws = [(x, y) for x, y in zip(wr, wid) if x != tot]
    if len({x for x, _ in ws}) < 3: raise ValueError
    ws = ws[:3]
    return item(R, q, {'k': 'table', 'h': f'{fac}の 入場料', 'th': ['', '料金'], 'rows': rows}, (f"{tot:,}円", f"{tot:,} yen"), [(f"{x:,}円", f"{x:,} yen", f"{y}.") for x, y in ws], why)

# ---------------------------------------------------------------- F11 jadwal kereta
def f11(R):
    t0 = R.choice([(7, 40), (8, 5), (8, 20), (9, 10), (17, 35)]); w = R.choice([8, 10, 12]); start = R.choice([(7, 30), (8, 0), (9, 0), (17, 30)])
    cur = start[0] * 60 + start[1]; rows = []; kinds = ['各停', '急行']
    for i in range(5):
        k = R.choice(kinds) if i else '各停'; dur = 32 if k == '各停' else 21
        rows.append((cur, k, cur + dur)); cur += R.choice([8, 10, 12, 15])
    now = t0[0] * 60 + t0[1]; avail = [r for r in rows if r[0] >= now + w]; late = [r for r in rows if r[0] < now + w]
    if len(avail) < 3 or not late: raise ValueError
    best = min(avail, key=lambda r: r[2]);
    if sum(1 for r in avail if r[2] == best[2]): pass
    if [r[2] for r in avail].count(best[2]) > 1: raise ValueError
    fm = lambda m: tc(m // 60, m % 60)
    cand = [('他', min(avail, key=lambda r: r[0]), 'kereta pertama yang bisa dinaiki, tapi tiba lebih lambat dari yang terbaik.'),
            ('他', min(late, key=lambda r: r[2]), 'tiba lebih awal tapi tidak sempat dinaiki (berangkat sebelum kamu sampai stasiun).')]
    others = [r for r in avail if r is not best and r is not cand[0][1]]
    if cand[0][1] is best or not others: raise ValueError
    cand.append(('他', max(avail, key=lambda r: r[2]), 'bisa dinaiki tapi tiba paling lambat.'))
    if len({id(x[1]) for x in cand}) < 3: raise ValueError
    fl = {'k': 'table', 'h': '○○駅 → 会社前駅', 'th': ['はつ', 'しゅるい', 'ちゃく'], 'rows': [[fm(r[0]), r[1], fm(r[2])] for r in rows], 'note': '急行は 止まる 駅が 少ないので、早く 着きます。'}
    q = f"今 {t0[0]}時{t0[1]}分です。駅まで {w}分 かかります。いちばん 早く 会社前駅に 着く 電車は 何時 発ですか。"
    return item(R, q, fl, (fm(best[0]), f"berangkat {fm(best[0])}"), [(fm(r[0]), f"berangkat {fm(r[0])}", why) for _, r, why in cand], f"{fm(best[0])}発（{best[1]}）が {fm(best[2])}着で 一番 早い.")

# ---------------------------------------------------------------- F12 jadwal sampah + pengecualian
GB = [('もえる ごみ', 'sampah bakar', lambda d: d.weekday() in (0, 3)), ('びん・かん', 'botol & kaleng', lambda d: d.weekday() == 1),
      ('もえない ごみ', 'sampah tak terbakar', lambda d: d.weekday() == 2 and (d.day - 1) // 7 in (0, 2)), ('紙・ペットボトル', 'kertas & botol PET', lambda d: d.weekday() == 4)]
def f12(R):
    y = R.choice([2026, 2027]); (m1, d1), (m2, d2), nm = R.choice([((12, 29), (1, 3), '年末年始'), ((8, 13), (8, 16), 'お盆')])
    a = dt.date(y, m1, d1); b = dt.date(y + (1 if m2 < m1 else 0), m2, d2)
    inn = R.random() < .45
    while True:
        d = a + dt.timedelta(R.randint(-12, (b - a).days + 12)); hit = [g for g in GB if g[2](d)]
        if (a <= d <= b) == inn and ((inn and hit) or (not inn and len(hit) == 1)): break
    rule = lambda i: ['月・木', '火', '第1・第3 水', '金'][i]
    fl = {'k': 'table', 'h': 'ごみの 出し方', 'p': '朝 8時までに 出して ください。', 'th': ['しゅるい', '曜日'], 'rows': [[g[0], rule(i)] for i, g in enumerate(GB)],
          'note': f"＊{dj(a,False)}〜{dj(b,False)}は、収集が ありません。"}
    names = [g[0] for g in GB]
    q = f"{dj(d)}に 出せる ごみは どれですか。"
    if inn:
        return item(R, q, fl, ('どれも 出せません', 'tidak ada yang bisa dibuang'), [(names[i], GB[i][1], f"hari itu bukan jadwal {names[i]} / masa tidak ada pengambilan.") for i in R.sample(range(4), 3)], f"{dj(a,False)}〜{dj(b,False)}は 収集なし.")
    ok = hit[0]; wrongs = [g for g in GB if g is not ok]
    return item(R, q, fl, (ok[0], ok[1]), [(g[0], g[1], f"{wj(d)}曜日は {g[0]}の 日では ありません（{rule(GB.index(g))}）.") for g in wrongs], f"{dj(d)}は {ok[0]}の 日.")

# ---------------------------------------------------------------- F13 menu & harga
DISH = [('カレー', 'kari', 800), ('ラーメン', 'ramen', 750), ('ハンバーグ', 'hamburg', 1000), ('パスタ', 'pasta', 850), ('定食', 'set menu', 900), ('うどん', 'udon', 650)]
def f13(R):
    dsh = R.choice(DISH); h = R.choice([(11, 40), (12, 30), (13, 15), (15, 0), (16, 30), (18, 0)]); lunch = 11 <= h[0] < 14; salad = R.random() < .6
    dr, drl, sa = 250, 100, 200
    rows = [[d[0], f'{d[2]}円'] for d in R.sample(DISH, 4)]
    if not any(r[0] == dsh[0] for r in rows): rows[0] = [dsh[0], f'{dsh[2]}円']
    rows += [['ドリンク', f'{dr}円'], ['サラダ（セット）', f'+{sa}円']]
    fl = {'k': 'table', 'h': 'メニュー', 'th': ['', '値段'], 'rows': rows, 'note': f'＊ランチタイム（11:00〜14:00）は ドリンクが {drl}円です。\n＊サラダは いつでも +{sa}円です。'}
    tot = dsh[2] + (drl if lunch else dr) + (sa if salad else 0)
    wrongs = [(dsh[2] + (dr if lunch else drl) + (sa if salad else 0), 'tarif minuman terbalik'), (dsh[2] + (drl if lunch else dr), 'lupa menghitung salad' if salad else 'salad ikut dihitung'),
              (dsh[2] + dr + (sa if salad else 0), 'minuman selalu harga biasa'), (dsh[2] + drl + (sa if salad else 0), 'minuman selalu harga lunch'), (dsh[2] + 250 + 200, 'semua harga biasa'), (tot + sa, 'salad dihitung dua kali / ditambahkan padahal tak dipesan'), (tot - sa if salad else tot + (dr - drl), 'harga minuman dikurangi lagi'), (dsh[2] + dr + drl, 'dua minuman dihitung')]
    ws = []; seen = {tot}
    for v, y in wrongs:
        if v not in seen: seen.add(v); ws.append((v, y))
    if len(ws) < 3: raise ValueError
    q = f"{tj(*h)}に {dsh[0]}と ドリンク{'と サラダ' if salad else ''}を たのみます。いくらですか。"
    sal = '＋サラダ' if salad else ''
    return item(R, q, fl, (f"{tot:,}円", f"{tot:,} yen"), [(f"{v:,}円", f"{v:,} yen", y + '.') for v, y in ws[:3]], f"{'ランチ' if lunch else 'ふだん'}の ドリンク {drl if lunch else dr}円。{dsh[0]} {dsh[2]}円{sal} = {tot}円.")

# ---------------------------------------------------------------- F14 cara daftar (hari & jam)
METH = [('電話', lambda: ([0, 1, 2, 3, 4], 9, 17)), ('まどぐち', lambda: (R_.choice([[1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5]]), 10, R_.choice([15, 16]))),
        ('インターネット', lambda: (list(range(7)), R_.choice([6, 7, 8]), R_.choice([21, 22, 23]))), ('ファックス', lambda: ([0, 1, 2, 3, 4], 0, 24))]
R_ = random.Random(0)
def f14(R):
    global R_; R_ = R
    ms = [(n, g()) for n, g in METH]; ms = [(n, (d, a, b)) for n, (d, a, b) in ms]
    for _ in range(80):
        wd = R.randrange(7); h = R.choice([7, 8, 12, 17, 18, 21, 23]); val = [n for n, (d, a, b) in ms if wd in d and a <= h < b]
        if len(val) == 1: break
    else: raise ValueError
    dn = lambda d: '毎日' if len(d) == 7 else ('月〜金' if d == [0, 1, 2, 3, 4] else ('火〜土' if d == [1, 2, 3, 4, 5] else '月〜土'))
    fl = {'k': 'poster', 'c': R.choice(COL), 'h': 'ボランティア ぼしゅう', 'p': '申し込みは、次の 方法で できます。', 'th': ['ほうほう', '曜日', '時間'],
          'rows': [[n, dn(d), f"{a}:00〜{b}:00" if (a, b) != (0, 24) else '24時間'] for n, (d, a, b) in ms]}
    ok = val[0]; wrongs = []
    for n, (d, a, b) in ms:
        if n == ok: continue
        if wd not in d: why = f"{WJ[wd]}曜日は 受け付けて いません（{dn(d)}）."
        else: why = f"{h}時は 受け付け時間（{a}:00〜{b}:00）の 外です."
        wrongs.append((n, n, why))
    return item(R, f"{WJ[wd]}曜日の {h}時に 申し込みたいです。どの ほうほうで できますか。", fl, (ok, ok), wrongs, f"{WJ[wd]}曜日 {h}時に 受け付けて いるのは {ok}だけ.")

# ---------------------------------------------------------------- F15 pinjam buku
def f15(R):
    d = dt.date(R.choice([2026, 2027]), R.randint(1, 12), R.randint(1, 20)); its = [('本', 14), ('DVD', 7), ('CD', 7), ('雑誌', 7), ('新しい 本', 7)]
    a, b = R.sample(its, 2); target = R.choice([a, b]); other = b if target is a else a
    def due(n): x = d + dt.timedelta(n); return x + dt.timedelta(1) if x.weekday() == 0 else x
    raw = d + dt.timedelta(target[1]); ans = due(target[1])
    fl = {'k': 'table', 'h': '図書館の 貸し出し', 'th': ['しゅるい', 'かりられる 期間'], 'rows': [[x[0], f"{x[1]}日間"] for x in its],
          'note': '＊返す 日が 休館日（毎週 月曜日）の ときは、次の 日までに 返して ください。'}
    cand = [(due(other[1]), 'tanggal jatuh tempo barang satu lagi'), (raw, 'tanpa menggeser hari tutup (Senin)') if raw != ans else (ans + dt.timedelta(7), 'terlalu lama'), (ans - dt.timedelta(1), 'sehari terlalu cepat'),
            (ans + dt.timedelta(1), 'sehari terlalu lambat'), (d + dt.timedelta(target[1] + 7), 'terlalu lama')]
    ws = []; seen = {ans}
    for v, y in cand:
        if v not in seen: seen.add(v); ws.append((v, y))
    if len(ws) < 3: raise ValueError
    q = f"{dj(d)}に {a[0]}と {b[0]}を 借りました。{target[0]}は いつまでに 返しますか。"
    why = f"{dj(d,False)} + {target[1]}日 = {dj(raw)}" + ("、月曜日は 休館日 → 次の 日（火曜日）." if raw != ans else ".")
    return item(R, q, fl, (dj(ans), di(ans)), [(dj(v), di(v), y + '.') for v, y in ws[:3]], why)

FAM = [f1, f2, f3, f4, f5, f6, f7, f8, f9, f10, f11, f12, f13, f14, f15]

import gen_more
FAM += gen_more.build(globals())
FAM_MID = list(FAM)   # tingkat SEDANG: pengecoh tetap licin, tapi 1–2 langkah saja (dipakai 9 dari 12 soal per paket)
import gen_hard
for _k, _f in gen_hard.build(globals()).items(): FAM[_k] = _f   # FAM = tingkat SULIT (berlapis); dipakai 3 dari 12 soal per paket
import gen_extra
_ex = gen_extra.build(globals())   # indeks 38+ (sama untuk kedua tingkat)
FAM += _ex; FAM_MID += _ex
_nm = [f.__name__ for f in FAM]
FAM_MID[_nm.index('x6')] = FAM_MID[10]; FAM_MID[_nm.index('x5')] = FAM_MID[9]   # bus+kereta & ongkir berlapis -> versi sederhana

HARD_N = 1
def hard_slots(n):
    """3 dari 12 slot tiap paket memakai soal SULIT (berlapis); 9 lainnya tingkat sedang. Slot sulit digilir antar paket (jarak 4 slot)."""
    return {(n * 5 + k * 4) % 12 for k in range(HARD_N)}

# 12 slot tema TETAP (soal 39–50). Tiap Full Test punya susunan tema yang sama; isi pamfletnya beda (keluarga dirotasi per paket).
SLOTS = [[0, 7, 19, 36],      # 39 poster/pengumuman jam, tanggal, sebab-akibat, acara, hari diskon
         [1, 15, 23, 28],     # 40 iklan toko, kupon, stiker diskon, batas beli
         [2, 25, 20, 47],         # 41 email / memo
         [3, 30, 38, 39, 48],             # 42 chat
         [4, 5, 45, 46],              # 43 tabel obat / label alergi
         [6, 32, 13, 29, 44],     # 44 kelas, cara daftar, shift
         [9, 12, 35, 40, 41, 42],         # 45 harga, menu, tarif listrik
         [10, 21, 22, 43],        # 46 jadwal kereta, tiket, papan jadwal
         [11, 34, 18, 14],    # 47 sampah, pilah, aturan fasilitas, pinjam buku
         [8, 33],             # 48 paragraf & opini
         [16, 24, 26, 37],    # 49 ulasan, profil, hadiah, jual-beli
         [31, 27, 17, 49, 50]]        # 50 pilih sesuai syarat: kamar, cuaca, resep

def build_all(upto=45):
    """Kembalikan {ft_no: [12 soal]}; seed tetap. Slot tema sama di tiap paket, keluarga dirotasi, pamflet unik (kunci = isi fl+q; fl unik per paket)."""
    R = random.Random(20261204); use = [0] * len(FAM); seen = set(); out = {}; p9 = 0
    for n in range(1, upto + 1):
        soal = []; pk = set(); hs = hard_slots(n)
        for si, grp in enumerate(SLOTS):
            ok = None; tbl = FAM if si in hs else FAM_MID
            for off in range(len(grp)):
                i = grp[(n - 1 + si + off) % len(grp)]
                for _ in range(80):
                    try:
                        if i == 8:
                            x = f9(R, p9)
                            if x is None: break
                            p9 += 1
                        else: x = tbl[i](R)
                    except (ValueError, AssertionError, IndexError): continue
                    key = json.dumps([x['fl'], x['q']], ensure_ascii=False); fk = json.dumps(x['fl'], ensure_ascii=False)
                    if key in seen or fk in pk: continue
                    seen.add(key); pk.add(fk); use[i] += 1; ok = x; break
                if ok: break
            assert ok, (n, si)
            ok['pid'] = si; soal.append(ok)
        out[n] = soal
    return out, use

if __name__ == '__main__':
    out, use = build_all(111)
    print('pemakaian per keluarga', dict(zip([f.__name__ for f in FAM], use)))
    if '--dry' in sys.argv: print(json.dumps(out[1][:3], ensure_ascii=False, indent=1)[:3000]); sys.exit()
    path = os.path.join(root, 'data/jft/tryout.json'); T = json.load(open(path, encoding='utf-8'))
    peta = {f'ft{n:02d}': n for n in range(1, 46)}; peta.update({'try0': 46, 'try1': 47, 'try2': 48, 'sulit01': 49}); peta.update({f'ft{n:02d}': n + 11 for n in range(46, 101)})   # ft46–100 = out[n+11] (sama seperti tools/jft-baru2/build.py)
    for p in T['paket']:
        if p['id'] not in peta: continue
        baru = [copy.deepcopy(x) for x in out[peta[p['id']]]]; it = iter(baru)
        p['soal'] = [next(it) if q['sec'] == 'reading' else q for q in p['soal']]
    for p in T['paket']:
        for q in p['soal']: assert 0 <= q['a'] < len(q['o']) and len(set(q['o'])) == len(q['o']), (p['id'], q['q'])
    json.dump(T, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    # bank.json: bacaan latihan per bab & campuran -> pamflet baru (1 pamflet = 1 soal)
    bp = os.path.join(root, 'data/jft/bank.json'); B = json.load(open(bp, encoding='utf-8'))
    pool = [x for n in range(50, 57) for x in out[n]]; it = iter(pool)
    conv = lambda x: {'fl': x['fl'], 'qs': [{'q': x['q'], 'o': x['o'], 'a': x['a'], 'n': x['n']}]}
    B['read'] = [conv(next(it)) for _ in B['read']]
    for lv in B['bab']: B['bab'][lv] = [[conv(next(it)) for _ in grp] for grp in B['bab'][lv]]
    json.dump(B, open(bp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('ditulis', path, bp)
