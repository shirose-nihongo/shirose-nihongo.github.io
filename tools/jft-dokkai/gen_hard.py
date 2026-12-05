"""Versi SULIT (≈2x) semua 38 keluarga soal dokkai. Menimpa FAM[i] di gen_v2.py.
Ciri: jawaban butuh 2–3 langkah (pengecualian, koreksi, hitungan berlapis, urutan waktu), teks formal berkanji, pengecoh yang
tampak persis di teks (info lama / kejadian lain / angka tetangga). Semua jawaban dihitung dari data (kalender nyata)."""
import datetime as dt, itertools

def build(g):
    item, dj, di, tc, tj, ti, wj, WJ, WI, BI, COL, PARA, STORES = (g[k] for k in ('item', 'dj', 'di', 'tc', 'tj', 'ti', 'wj', 'WJ', 'WI', 'BI', 'COL', 'PARA', 'STORES'))
    yen = lambda v: f"{v:,}円"
    yeni = lambda v: f"{v:,} yen"
    hm = lambda m: tc(m // 60, m % 60)
    rdate = lambda R, a=2026, b=2027: dt.date(R.choice([a, b]), R.randint(1, 12), R.randint(1, 25))
    CIRC = '①②③④⑤⑥⑦'
    def nth_wd(y, m, wd, n):
        d = dt.date(y, m, 1)
        while d.weekday() != wd: d += dt.timedelta(1)
        return d + dt.timedelta(7 * (n - 1))
    def uniq(vals, avoid):
        out = []; seen = set(avoid)
        for v in vals:
            if v[0] not in seen: seen.add(v[0]); out.append(v)
        return out
    H = {}

    # ===== F1 poster jam buka: hari terakhir lebih pendek, selisih jam, jam khusus
    def f1(R):
        s, _ = R.choice(STORES); (m, d), nama = R.choice([((12, 30), '年末年始'), ((8, 12), 'お盆'), ((4, 30), 'ゴールデンウィーク')]); y = R.choice([2026, 2027, 2028])
        days = [dt.date(y, m, d) + dt.timedelta(i) for i in range(5)]; C = days[2]
        o = R.sample([8, 9, 10, 11], 3); c = R.sample([17, 18, 19, 20, 21, 22], 3); N, S1, S2 = (o[0], c[0]), (o[1], c[1]), (o[2], c[2])
        hr = lambda t: f"{t[0]}:00〜{t[1]}:00"
        fl = {'k': 'poster', 'c': R.choice(['red', 'orange']), 'h': f'{nama}の 営業時間の ご案内', 'big': f"{C.year}年{C.month}月{C.day}日（{wj(C)}）は 休業いたします。",
              'p': f'日頃は 格別の ご愛顧を 賜り、誠に ありがとうございます。{nama}の 営業は 下記のとおりです。\n通常の 営業時間は {hr(N)} です。',
              'th': [f"{x.month}/{x.day}（{wj(x)}）" for x in days], 'rows': [['通常営業', hr(S1), '休業', hr(S2), '通常営業']], 'note': f"＊最終日（{dj(days[4])}）は 通常営業ですが、閉店時刻のみ 通常より １時間 繰り上げます。"}
        typ = R.choice(['last', 'diff', 'hours'])
        if typ == 'last':
            cl = N[1] - 1
            ng = [(f"{N[1]}:00", 'jam tutup normal', '最終日は 通常より １時間 早く 閉まります.'), (f"{S2[1]}:00", 'jam tutup hari khusus', 'itu jam tutup 1/2 hari sebelumnya, bukan hari terakhir.'), (f"{N[1] - 2}:00", '2 jam lebih awal', 'dipercepat 1 jam, bukan 2 jam.')]
            if len({x[0] for x in ng} | {f"{cl}:00"}) < 4: raise ValueError
            return item(R, f"{dj(days[4])}は 何時に 閉店しますか。", fl, (f"{cl}:00", f"tutup jam {cl}.00"), ng, f"通常 {N[1]}:00 − １時間 = {cl}:00.")
        if typ == 'diff':
            l1, l2 = S1[1] - S1[0], S2[1] - S2[0]
            if l1 == l2: raise ValueError
            bigger = '前日' if l1 > l2 else '翌日'; df = abs(l1 - l2); other = '翌日' if bigger == '前日' else '前日'
            ng = [(f"{other}が {df}時間 長い", 'sisi lain lebih panjang', 'sisi yang lebih panjang terbalik.'), (f"{bigger}が {df + 1}時間 長い", 'selisih +1', 'selisih jam salah hitung.'), (f"{bigger}が {max(1, df - 1)}時間 長い", 'selisih -1', 'selisih jam salah hitung.')]
            if len({x[0] for x in ng} | {f"{bigger}が {df}時間 長い"}) < 4: raise ValueError
            return item(R, f"休業日の 前日と 翌日を くらべると、営業時間は どう ちがいますか。", fl, (f"{bigger}が {df}時間 長い", f"{bigger}: lebih panjang {df} jam"), ng, f"前日 {l1}時間、翌日 {l2}時間.")
        tg = R.choice([(1, S1), (3, S2)]); other = S2 if tg[1] == S1 else S1
        ng = [(hr(other), 'jam hari khusus lain', 'itu jam hari khusus yang lain.'), (hr(N), 'jam normal', 'itu jam normal.'), (f"{tg[1][0]}:00〜{N[1]}:00", 'buka khusus tutup normal', 'jam tutup dari hari biasa.')]
        return item(R, f"{dj(days[tg[0]])}の 営業時間は 何時から 何時までですか。", fl, (hr(tg[1]), f"{tg[1][0]}.00–{tg[1][1]}.00"), ng, f"{dj(days[tg[0]])}の 欄 = {hr(tg[1])}.")
    H[0] = f1

    # ===== F2 iklan toko: "yang TIDAK benar" (tiga pernyataan benar + satu salah)
    SH = [('パン屋', 'パン', 'roti', [('野菜', 'sayuran'), ('チーズ', 'keju'), ('肉', 'daging')], [('甘い', 'manis'), ('小さい', 'kecil')]),
          ('ケーキ屋', 'ケーキ', 'kue', [('果物', 'buah'), ('チョコレート', 'cokelat')], [('小さい', 'kecil'), ('大きい', 'besar')]),
          ('お弁当屋', 'お弁当', 'bento', [('魚', 'ikan'), ('肉', 'daging'), ('野菜', 'sayuran')], [('大きい', 'besar'), ('小さい', 'kecil')]),
          ('おにぎり屋', 'おにぎり', 'onigiri', [('鮭', 'salmon'), ('梅', 'umeboshi'), ('肉', 'daging')], [('大きい', 'besar'), ('小さい', 'kecil')])]
    def f2(R):
        s, p, pid, ings, adjs = R.choice(SH); ing, ingid = R.choice(ings); adj, adjid = R.choice(adjs)
        d1 = dt.date(R.choice([2026, 2027]), R.randint(1, 12), R.randint(1, 20)); d2 = d1 + dt.timedelta(R.randint(2, 6)); pr = R.choice([100, 120, 150, 180, 200]); hh = R.choice([6, 7])
        fl = {'k': 'text', 'p': f"新規 開店の お知らせ\nこのたび、{s}が {dj(d1)}に 開店いたします。当店では 毎朝 {hh}時から 店内で {p}を 製造しております。{ing}を 使用した {p}の ほか、{adj}{p}も ご用意しました。\n開店記念と して、{dj(d2,False)}までの 期間、{adj}{p}を {pr}円から 特別価格で 販売いたします。売り切れ次第 終了と なります。"}
        T = [(f"{dj(d1)}に 開店する。", f'buka {d1.day}/{d1.month}'), (f"{p}は 毎朝 店で 作って いる。", f'dibuat tiap pagi di toko'), (f"{ing}を 使った {p}が ある。", f'ada {pid} berisi {ingid}'),
             (f"{adj}{p}は {dj(d2,False)}まで 特別価格だ。", 'harga spesial sampai tanggal itu'), (f"{adj}{p}は {pr}円から だ。", f'mulai {pr} yen')]
        Fs = [(f"{p}は 毎晩 店で 作って いる。", 'dibuat tiap malam', '「毎朝」と 書いて ある.'), (f"{ing}を 使った {p}は {adj}。", f'{pid} isi {ingid} itu {adjid}', '具材と 味(大きさ)は 別の 種類.'),
              (f"{dj(d2,False)}から 特別価格に なる。", 'harga spesial mulai tanggal itu', '「まで」= 終わりの 日.'), (f"{adj}{p}は {pr + 50}円から だ。", f'mulai {pr+50} yen', f'{pr}円から.'),
              (f"{p}が 売り切れても 営業を 続ける。", 'tetap lanjut meski habis', '売り切れ次第 終了.')]
        F = R.choice(Fs); R.shuffle(T); tt = T[:3]
        return item(R, "内容と 合って いない ものは どれですか。", fl, (F[0], F[1]), [(a, b, 'sesuai teks, jadi bukan jawaban (benar).') for a, b in tt], F[2])
    H[1] = f2

    # ===== F3 email: perubahan berlapis (追記)
    ITEMS3 = [('打ち合わせ', 'rapat'), ('会議', 'rapat'), ('研修', 'pelatihan'), ('説明会', 'sosialisasi'), ('歓迎会', 'acara penyambutan')]
    ROOMS = ['第3会議室', '第5会議室', '2階の 会議室', '多目的室', '3階の 研修室', '社員食堂', '1階の ロビー']
    def f3(R):
        it, _ = R.choice(ITEMS3); sender = R.choice(['市川', '高橋', '山本', '中村', '小林']); sent = rdate(R)
        while sent.weekday() > 3: sent += dt.timedelta(1)
        mon = sent + dt.timedelta(7 - sent.weekday()); w0, w1 = R.sample(range(5), 2); d0, d1 = mon + dt.timedelta(w0), mon + dt.timedelta(w1)
        t0, t1, t2 = R.sample([(10, 0), (11, 0), (13, 30), (14, 0), (15, 0), (16, 30)], 3); r0, r1, r2, r3 = R.sample(ROOMS, 4)
        hdr = [['件名', f'【再送・追記あり】{it}の 日程変更の ご連絡'], ['差出人', f'{sender} 裕一'], ['日付', f'{dj(sent)} {tc(*R.choice([(8,45),(9,10),(17,30)]))}']]
        if R.random() < .5:
            body = (f"関係者 各位\n\n先日 {dj(d0)} {tc(*t0)}と ご案内した {it}は、都合により {dj(d1)} {tc(*t1)}開始に 変更いたします。\n場所は 引き続き {r0}です。\n"
                    f"（追記）{dj(d1)}は 会場の 準備の 関係で、開始時刻を {tc(*t2)}に 繰り下げ ます。終了時刻は 変わりません。\n都合が 悪い 方は {dj(sent,False)}までに ご連絡 ください。")
            f = lambda d, t: f"{dj(d)} {tc(*t)}"; fi = lambda d, t: f"{di(d)}, {ti(*t)}"
            ng = [(f(d1, t1), fi(d1, t1), '追記で 開始時刻が さらに 変更された.'), (f(d0, t2), fi(d0, t2), '日付は 変更後 (d1)。旧日付ではない.'), (f(d0, t0), fi(d0, t0), '当初の 案内. 2回 変更されて いる.')]
            return item(R, f"最終的に、{it}は いつ 始まりますか。", {'k': 'mail', 'hdr': hdr, 'p': body}, (f(d1, t2), fi(d1, t2)), ng, f"変更後の 日付 {dj(d1)} + 追記の 時刻 {tc(*t2)}.")
        body = (f"関係者 各位\n\n来週の {it}（{dj(d1)} {tc(*t1)}〜）の 会場は、当初 {r0}の 予定でしたが {r1}に 変更いたします。\n"
                f"（追記）{r1}も 先方の 都合で 使えなく なりました。会場は {r2}と なります。{r3}では ありません。ご注意 ください。")
        ng = [(r0, 'ruang awal', '当初の 予定.'), (r1, 'ruang kedua', '追記で それも 使えなく なった.'), (r3, 'ruang lain', '「ではありません」と 書いて ある.')]
        return item(R, f"{it}の 会場は どこに なりましたか。", {'k': 'mail', 'hdr': hdr, 'p': body}, (r2, 'ruang terakhir'), ng, f"最終: {r2}.")
    H[2] = f3

    # ===== F4 chat: waktu & tempat berubah beberapa kali + 'mundur 30 menit'
    PLACES = [('駅の 改札', 'gerbang tiket stasiun'), ('駅前の 花屋', 'toko bunga depan stasiun'), ('図書館の 前', 'depan perpustakaan'), ('コンビニの 前', 'depan minimarket'), ('公園の 入口', 'pintu masuk taman'), ('バス停の 前', 'depan halte'), ('病院の 入口', 'pintu masuk RS')]
    def f4(R):
        a, b = R.sample(['山田', 'マリア', 'リン', 'ソン', '田村', 'ミラ'], 2); ev = R.choice(['映画', '買い物', 'お祭り', '試合の 観戦', '花見']); day = R.choice(['土曜日', '日曜日', '金曜日'])
        t1 = R.choice([9 * 60, 10 * 60, 13 * 60]); t2 = t1 + R.choice([30, 60]); t3 = t2 + 30; p1, p2, p3 = R.sample(PLACES, 3)
        T = lambda m: tj(m // 60, m % 60)
        lines = [[a, f"{day}の {ev}ですが、{T(t1)}に {p1[0]}で どうですか。"], [b, f"{T(t1)}は 少し 早いです。{T(t2)}は どうですか。"], [a, f"{T(t2)}ですね。大丈夫です。場所は {p1[0]}の ままで いいですか。"],
                 [b, f"{p1[0]}は 工事中だと 聞きました。{p2[0]}に しませんか。"], [a, f"{p2[0]}は 人が 多くて わかりにくいです。{p3[0]}は どうでしょう。"], [b, f"はい、{p3[0]}に しましょう。あ、すみません、{T(t2)}だと 間に合わないかも しれません。30分 おくらせて もらえますか。"], [a, "いいですよ。では その 時間で。"]]
        f = lambda t, p: f"{T(t)}に {p[0]}"; fi = lambda t, p: f"{ti(t // 60, t % 60)}, {p[1]}"
        ng = [(f(t2, p3), fi(t2, p3), '30分 おくれる 前の 時間.'), (f(t3, p2), fi(t3, p2), '場所は p3 に 決まった (p2 は 却下).'), (f(t1, p3), fi(t1, p3), '最初の 時間は 断られた.')]
        return item(R, "二人は 最終的に 何時に どこで あいますか。", {'k': 'chat', 'lines': lines}, (f(t3, p3), fi(t3, p3)), ng, f"場所 {p3[0]}、時間は {T(t2)} + 30分 = {T(t3)}.")
    H[3] = f4

    # ===== F5 tabel obat: jumlah tablet / slot / total terbanyak
    MEDS = [('アレルナ', '鼻水・くしゃみ'), ('セキトメ', '咳・喉の 痛み'), ('イタミナ', '頭痛・歯痛'), ('ハナスッキ', '鼻づまり'), ('ネツサガール', '解熱'), ('ゲリトール', '整腸'), ('ムカスト', '吐き気'), ('ヒフケア', 'かゆみ')]
    NOTE5 = ['眠気が 出る 場合が ある ため、服用後は 車の 運転を 避けて ください。', '食後 30分以内に 服用 してください。', '飲み忘れた 場合は、次回に 2回分を まとめて 飲まないで ください。', '症状が 改善した 場合でも、医師の 指示の とおり 飲み切って ください。']
    def f5(R):
        ms = R.sample(MEDS, 4); typ = R.choice(['sum', 'slot', 'most'])
        for _ in range(50):
            cells = [[R.choice([0, 1, 1, 2]) for _ in range(3)] for _ in range(4)]
            if any(sum(1 for v in r if v) == 0 for r in cells): continue
            tot = [sum(r) for r in cells]
            if typ == 'most' and tot.count(max(tot)) != 1: continue
            break
        cl = lambda v: f"{v}錠" if v else '－'
        fl = {'k': 'table', 'h': '薬の 服用 説明書', 'p': '患者： 田中 一郎 様　　処方日： 先週の 月曜日', 'th': ['薬の 名前', '効能', '朝', '昼', '就寝前'], 'rows': [[m[0], m[1]] + [cl(v) for v in cells[i]] for i, m in enumerate(ms)], 'note': R.choice(NOTE5)}
        names = [m[0] for m in ms]; SL = ['朝', '昼', '就寝前']
        if typ == 'sum':
            x = R.randrange(3); tt = sum(cells[i][x] for i in range(4))
            vals = [(sum(cells[i][y] for i in range(4)), f'jumlah slot {SL[y]}') for y in range(3) if y != x] + [(tt + 1, 'salah hitung +1'), (tt - 1, 'salah hitung -1'), (sum(sum(r) for r in cells), 'jumlah sehari penuh')]
            ws = uniq([(f"{v}錠", f"{v} tablet", y + '.') for v, y in vals if v > 0], {f"{tt}錠"})
            if len(ws) < 3: raise ValueError
            return item(R, f"{SL[x]}に、4種類の 薬を すべて 飲むと、全部で 何錠に なりますか。", fl, (f"{tt}錠", f"{tt} tablet"), ws[:3], f"{SL[x]}の 錠数の 合計 = {tt}.")
        if typ == 'slot':
            x = R.randrange(3); yes = [i for i in range(4) if cells[i][x]]
            if len(yes) != 2: raise ValueError
            allp = [p for p in itertools.combinations(range(4), 2) if p != tuple(yes)]; ps = R.sample(allp, 3)
            def why(p): bad = [i for i in p if not cells[i][x]]; return f"{names[bad[0]]}は {SL[x]}に 飲みません." if bad else f"{SL[x]}に 飲むのは この 組み合わせでは ありません."
            return item(R, f"{SL[x]}に 飲む 薬は どれと どれですか。", fl, (f"{names[yes[0]]}と {names[yes[1]]}", f"{names[yes[0]]} dan {names[yes[1]]}"), [(f"{names[p[0]]}と {names[p[1]]}", '-', why(p)) for p in ps], f"{SL[x]}の 欄が ある 薬は {names[yes[0]]}、{names[yes[1]]}.")
        i = tot.index(max(tot)); ng = [(names[k], names[k], f"1日の 合計は {tot[k]}錠 (最多は {max(tot)}錠).") for k in range(4) if k != i]
        return item(R, "１日に 飲む 錠数が いちばん 多い 薬は どれですか。", fl, (names[i], names[i]), ng, f"{names[i]}: 朝+昼+就寝前 = {tot[i]}錠.")
    H[4] = f5

    # ===== F6 label alergi: semua tidak langsung + catatan lini produksi bersama
    ALG = [('卵', 'telur', '卵を 食べると 蕁麻疹が 出ます'), ('乳成分', 'susu', '牛乳を 飲むと お腹を こわします'), ('小麦', 'gandum', 'うどんや パンを 食べると 気分が 悪く なります'), ('そば', 'soba', 'そばを 食べると 呼吸が 苦しく なります'),
           ('えび', 'udang', 'えびを 食べると 顔が 腫れます'), ('かに', 'kepiting', 'かにを 食べると 口の 中が かゆく なります'), ('落花生', 'kacang tanah', 'ピーナッツを 食べると 呼吸が 苦しく なります')]
    ING6 = {'卵': ['卵黄', '全卵'], '乳成分': ['脱脂粉乳', 'バター'], '小麦': ['小麦粉', 'パン粉'], 'そば': ['そば粉'], 'えび': ['えび エキス'], 'かに': ['かに エキス'], '落花生': ['ピーナッツ バター']}
    def f6(R):
        pr = R.choice(['カレー', 'クッキー', 'ラーメン', 'ケーキ', 'スープ', 'せんべい']); five = R.sample(ALG, 4); box = five[:2]; shared = five[2]; safe = five[3]
        extra = R.sample([a for a in ALG if a not in five], R.randint(0, 1)); inbox = box + extra
        ing = ['砂糖', '塩', '植物油'] + [R.choice(ING6[a[0]]) for a in inbox]; R.shuffle(ing)
        fl = {'k': 'label', 'p': f"●名称：{pr}\n●原材料名：{'、'.join(ing)}、調味料（アミノ酸等）\n●内容量：180g\n●賞味期限：右上に 記載\n●保存方法：直射日光を 避け、常温で 保存\n●製造者：（株）JF食品 埼玉工場\n※ 同じ 工場で、{shared[0]}を 含む 製品を 製造しています。",
              'box': ['本品に 含まれる アレルギー物質', '・'.join(a[0] for a in inbox)]}
        names = R.sample(['リン', 'ソン', 'マリア', 'カリン', 'ホン', 'アン', 'ミラ'], 4); ok = names[3]
        who = [(names[0], box[0], '食べては いけません'), (names[1], box[1], ''), (names[2], shared, '微量でも 危険 だと 医師に 言われて います'), (names[3], safe, '')]
        txt = lambda w: f"{w[0]}さん（{w[1][2]}{'。' + w[2] if w[2] else ''}）"
        ng = [(txt(w), f"{w[0]} ({w[1][1]})", (f"{w[1][0]}は 表示に あります." if k < 2 else f"{w[1][0]}は 同じ 工場で 製造 されて いる (微量でも 危険).")) for k, w in enumerate(who[:3])]
        return item(R, "この 商品を 食べても 問題が ない 人は だれですか。", fl, (txt(who[3]), f"{who[3][0]} ({safe[1]})"), ng, f"{safe[0]}は 表示にも 工場の 注意書きにも ない.")
    H[5] = f6

    # ===== F7 kelas: level + jam + biaya
    LV = [('にほんご 入門', 'ひらがなが まだ 読めません'), ('にほんご 初級', 'ひらがなと カタカナは 読めますが、簡単な 会話が まだ できません'), ('にほんご 会話', '簡単な 会話は できますが、もっと 上手に 話したいです'), ('漢字クラス', 'ひらがなと カタカナは 書けますが、漢字を 勉強したいです')]
    PERs = [('午前', '午前は 仕事です', [(9, 30), (10, 30)]), ('午後', '午後は 用事が あります', [(13, 0), (14, 30)]), ('夜', '夜は 家族と 過ごしたいです', [(18, 30), (19, 30)])]
    def f7(R):
        lv = R.sample(LV, 2); ps = R.sample(PERs, 3); fees = sorted(R.sample([2000, 2500, 3000, 3500, 4000, 4500, 5000], 3)); R.shuffle(ps)
        f1, f2, f3 = fees; rows = [(lv[0], ps[0], f3), (lv[0], ps[1], f2), (lv[0], ps[2], f1)]; other = (lv[1], R.choice(ps), R.choice(fees)); rows.append(other)
        ep = lambda p: tc(*R.choice(p[2])); mk = {id(r): ep(r[1]) for r in rows}
        fmt = lambda r: f"{mk[id(r)]}〜"; R.shuffle(rows)
        fl = {'k': 'poster', 'c': R.choice(COL), 'h': '日本語講座 受講生 募集', 'sub': '毎週 土曜日 ／ 全10回 ／ 受講料は 全10回の 合計', 'th': ['クラス', '開始 時刻', '受講料', '対象'], 'rows': [[r[0][0], fmt(r), yen(r[2]), r[0][1].split('が')[0] + 'が' + ('' if True else '')] for r in rows]}
        sel = [r for r in rows if r[0] is lv[0] and r[1] is ps[1]][0]; busy = ps[0][1]; bud = f2 + 200
        q = f"私は {lv[0][1]}。{busy}。予算は {yen(bud)}までです。どの クラスに 申し込めますか。"
        ng = []
        for r in rows:
            if r is sel: continue
            if r[0] is not lv[0]: why = 'レベルが 合いません.'
            elif r[1] is ps[0]: why = f'{ps[0][0]}は 都合が 悪い.'
            else: why = f'受講料 {yen(r[2])}は 予算 {yen(bud)}を 超える.'
            ng.append((f"{r[0][0]} {fmt(r)}（{yen(r[2])}）", '-', why))
        ok = f"{sel[0][0]} {fmt(sel)}（{yen(sel[2])}）"
        if len({x[0] for x in ng} | {ok}) < 4: raise ValueError
        return item(R, q, fl, (ok, 'kelas yang cocok'), ng, f"レベル・時間帯・予算の 3条件を 満たすのは これだけ.")
    H[6] = f7

    # ===== F8 pengumuman operasi: jawab berdasarkan jam kedatangan
    EV8 = [('台風', 'topan'), ('大雪', 'salju lebat'), ('強風', 'angin kencang'), ('信号機の 故障', 'lampu lalu lintas rusak')]
    def f8(R):
        ev, _ = R.choice(EV8); line = R.choice(['東西線', '中央線', '海岸線', '山手線']); d = rdate(R); t1 = R.choice([14, 15, 16]); t2 = t1 + R.choice([3, 4])
        fl = {'k': 'poster', 'c': R.choice(COL), 'h': '運行に 関する お知らせ', 'big': f"{ev}の ため {line}は {dj(d)} 午後{t1 - 12}時から 運転を 見合わせます", 'p': f"午後{t2 - 12}時以降は、安全を 確認した 上で 順次 運転を 再開する 予定です。再開後は しばらくの 間、本数を 減らして 運転いたします。\n振替輸送は 実施 しません。"}
        x = R.choice([t1 - 2, t1 + 1, t2 + 1]); xt = f"午後{x - 12}時"; ctx = R.choice(['駅に 着きました', '駅に 着きました'])
        if x < t1: ok = ('通常どおり 運転している', 'beroperasi normal'); why = f"午後{t1 - 12}時 より 前なので 通常運転."
        elif x < t2: ok = ('運転を 見合わせて いる', 'dihentikan sementara'); why = f"午後{t1 - 12}時〜{t2 - 12}時は 見合わせ."
        else: ok = ('本数を 減らして 運転している', 'beroperasi dengan jumlah dikurangi'); why = f"午後{t2 - 12}時 以降は 再開、ただし 本数が 少ない."
        cand = [('通常どおり 運転している', 'beroperasi normal', f"午後{t1 - 12}時より 前だけ."), ('運転を 見合わせて いる', 'dihentikan sementara', f"午後{t1 - 12}時〜{t2 - 12}時だけ."), ('本数を 減らして 運転している', 'beroperasi dikurangi', f"午後{t2 - 12}時 以降だけ."), ('代わりの 路線で 振替輸送を している', 'ada angkutan pengganti', '振替輸送は 実施 しません.')]
        ng = [c for c in cand if c[0] != ok[0]]
        return item(R, f"{dj(d)}の {xt}に {line}の 駅に 着きました。{line}は どう なって いますか。", fl, ok, ng, why)
    H[7] = f8

    # ===== F9 paragraf berat (kanji N3)
    PARA[:] = [
     ("近年、日本の 都市部では 自転車の 利用者が 増えて いる 一方で、交通事故も 増加して います。そこで 市は、来月から ヘルメットの 着用を 全ての 利用者に 努力義務と する 方針を 決めました。努力義務ですから、着用しなくても 罰則は ありません。ただし、事故に 遭った 場合、保険金が 減額される 可能性が あります。",
      "来月からの ヘルメットの 規則に ついて、正しい ものは どれですか。", ("着用しなくても 罰金は ないが、保険の 面で 不利に なる ことが ある", 'tak pakai tak didenda, tapi bisa rugi di asuransi'),
      [("着用しないと 罰金を 払わなければ ならない", 'tak pakai harus bayar denda', '努力義務 → 罰則なし.'), ("子供だけが 着用の 対象に なる", 'hanya anak-anak', '全ての 利用者.'), ("すでに 義務に なって いる", 'sudah wajib', '来月から 努力義務.')], "罰則なし、でも 保険金が 減る 可能性."),
     ("家電の 修理を 依頼する 場合、保証期間内なら 無料ですが、期間を 過ぎると 有料に なります。保証期間は 購入日から 一年ですが、購入時に 延長保証に 加入して いれば 五年まで 延びます。去年の 三月に 洗濯機を 購入した 田中さんは、延長保証に 加入して いませんでした。今は 十月です。",
      "田中さんの 洗濯機の 修理代は どう なりますか。", ("保証期間が 三月に 終わって いるので、有料に なる", 'garansi habis Maret, jadi berbayar'),
      [("保証期間内なので 無料に なる", 'masih garansi, gratis', '一年=今年の 三月で 終了.'), ("五年まで 無料で 修理できる", 'gratis sampai 5 tahun', '延長保証に 未加入.'), ("今から 延長保証に 加入すれば 無料に なる", 'daftar sekarang gratis', '購入時に 加入する 制度.')], "去年3月+1年=今年3月で 切れ、今は10月."),
     ("山本さんは 会議の 資料を 金曜日までに 部長に 提出する 予定でした。しかし、部長が 出張の ため 木曜日の 夕方から 来週の 月曜日まで 不在に なる ことが わかりました。そこで 山本さんは、部長が 出発する 前に 渡す ことに しました。",
      "山本さんは いつ 資料を 提出しますか。", ("木曜日の 夕方より 前（午前中など）", 'Kamis sebelum sore'),
      [("金曜日", 'Jumat', '部長は その 日 不在.'), ("来週の 月曜日", 'Senin depan', '月曜日まで 不在 (戻る 日ではない).'), ("木曜日の 夜", 'Kamis malam', '夕方に 出発 してしまう.')], "部長が 出発する 木曜の 夕方 前に 提出."),
     ("インターネットで 買い物を すると、店に 行く 手間が 省ける 上、価格を 比べやすいと いう 利点が あります。しかし、実物を 手に 取れない ため、サイズや 色が 想像と 違う 場合も あります。そこで 私は、試着が 必要な 服や 靴は 店で 買い、本や 日用品の ような 失敗の 少ない ものは ネットで 買う ように して います。",
      "筆者が 店で 買う ものは どれですか。", ("服や 靴", 'pakaian dan sepatu'), [("本", 'buku', 'ネットで 買う.'), ("日用品", 'kebutuhan harian', 'ネットで 買う.'), ("買い物は すべて 店で する", 'semua di toko', 'ネットも 使う.')], "試着が 必要な 服や 靴は 店."),
     ("リンさんは 工場で 働いて います。夜勤は 手当が つくので 給料は 高く なりますが、体調を 崩しやすい ため、来月から 日勤だけに 変えて もらう つもりです。給料は 月に 三万円ほど 減りますが、家族と 過ごす 時間が 増える ことを 考えると 納得できると 話して います。",
      "来月から、リンさんの 生活は どう 変わりますか。", ("給料は 減るが、家族と 過ごす 時間が 増える", 'gaji turun, waktu keluarga bertambah'),
      [("給料が 増えて、夜勤が 続く", 'gaji naik, tetap shift malam', '日勤だけに なる.'), ("給料も 生活時間も 変わらない", 'tak berubah', '給料は 3万円 減る.'), ("体調が 良いので 夜勤を 増やす", 'menambah shift malam', '体調が 悪い ため 減らす.')], "日勤だけ → 給料減、家族時間増."),
     ("市内の バスは 今月から 運賃が 二百円から 二百二十円に 値上がりしました。ただし、ICカードで 支払うと 十円 引きに なります。また、六十五歳以上の 方が 市の 敬老パスを 提示すると 半額に なります。割引の 併用は できず、安い ほうが 適用されます。",
      "七十歳の 人が 敬老パスを 持って、ICカードで 乗ると、運賃は いくらですか。", ("１１０円", '110 yen'), [("２１０円", '210 yen', 'IC割引だけの 場合.'), ("２２０円", '220 yen', '割引なしの 運賃.'), ("１００円", '100 yen', '半額 は 220円の 半分 = 110円.')], "半額 110円 ＜ IC 210円 → 安い 110円."),
     ("この 図書館では、本は 二週間、DVDは 一週間 借りられます。予約が 入って いない 本に 限り、一度だけ 二週間 延長できます。DVDは 延長 できません。山田さんは 本と DVDを 同じ 日に 借り、二週間後に 本の 延長を 申し込みました。予約は 入って いません。",
      "山田さんは 本を 借りた 日から 数えて 何週間 借りられますか。", ("四週間", '4 minggu'), [("二週間", '2 minggu', '延長で 二週間 増える.'), ("三週間", '3 minggu', '延長は 二週間.'), ("六週間", '6 minggu', '延長は 一度だけ.')], "2週間 + 延長 2週間 = 4週間."),
     ("気象庁に よると、台風 十二号は 明日の 夕方 関東地方に 最も 近づく 見込みです。このため 電鉄会社は 午後 三時以降の 運転を 取りやめる 予定です。多くの 会社は、早めに 退社するよう 従業員に 指示して います。",
      "明日の 午後 二時に 会社を 出る 人に ついて、正しい ものは どれですか。", ("運転が 取りやめに なる 前なので、電車で 帰れる 見込みだ", 'masih bisa pulang naik kereta'),
      [("台風が 近づく ので、電車では 帰れない", 'tak bisa pulang', '運転 中止は 三時 以降.'), ("三時 まで 待って から 帰る べきだ", 'tunggu sampai jam 3', '三時 以降は 動かない.'), ("運転の 取りやめは 午前中だ", 'dihentikan pagi hari', '午後 三時 以降.')], "運転取りやめは 午後3時以降."),
     ("最近、レジ袋を 有料に する 店が 増えました。環境の ためには 良いと 言われますが、私は 少し 不便だと 感じます。急に 買い物を する 時、マイバッグを 持って いないと、毎回 数円を 払わなければ ならないからです。それでも、袋を 断ると 店員さんが 笑顔で 礼を 言って くれるので、悪い 気は しません。",
      "筆者は レジ袋の 有料化に ついて どう 思って いますか。", ("不便な 面は あるが、悪い ことだとは 思って いない", 'ada tak enaknya tapi tak buruk'),
      [("まったく 不便を 感じて いない", 'tak merasa repot sama sekali', '少し 不便だと 書いて いる.'), ("環境に 悪いので 反対だ", 'menentang', '環境の ためには 良いと 認めて いる.'), ("袋を 買う ほうが 好きだ", 'lebih suka beli kantong', '断ると 悪い 気は しない.')], "不便だが 悪い 気は しない."),
     ("大学の 掲示板に こんな お知らせが ありました。『来週の 授業は 先生の 都合で 休講に なります。補講は 再来週の 水曜日 三時限目に 行います。ただし、水曜日 三時限目に 他の 授業が ある 学生は、同じ 週の 金曜日 四時限目の 補講に 出席しても かまいません。』",
      "水曜日 三時限目に 他の 授業が ある 学生は、どう すれば いいですか。", ("再来週の 金曜日 四時限目の 補講に 出る", 'ikut jam ke-4 Jumat minggu berikutnya lagi'),
      [("来週の 水曜日に 出る", 'Rabu minggu depan', '来週は 休講.'), ("補講には 出席しなくても いい", 'tak perlu ikut', '金曜日の 補講が ある.'), ("再来週の 水曜日 四時限目に 出る", 'Rabu jam ke-4', '金曜日 四時限目.')], "同じ 週(再来週)の 金曜日 四時限目."),
     ("アパートを 借りる とき、敷金と 礼金が 必要な 物件が あります。敷金は 退去する 時に 部屋の 修理代を 引いて 返って きますが、礼金は 返りません。家賃が 六万円で、敷金も 礼金も 一か月分の 物件に 入居する 場合、入居時に 払う 金額は、家賃を 除いて 十二万円です。",
      "退去の とき、修理代が かからなければ、返って くる お金は いくらですか。", ("六万円", '60.000 yen'), [("十二万円", '120.000 yen', '礼金は 返らない.'), ("返って こない", 'tidak kembali', '敷金は 返る.'), ("三万円", '30.000 yen', '敷金は 一か月分 = 六万円.')], "敷金 一か月分 = 6万円."),
     ("この カレーは 辛さが 三段階 あります。小さい 子供は 一番 辛くない 段階を 選んで ください。辛い ものが 苦手な 大人にも 一段階目を おすすめします。なお、一段階 辛く する ごとに 五十円 かかります。",
      "三段階目の カレーは、一段階目より いくら 高いですか。", ("百円", '100 yen'), [("五十円", '50 yen', '2段階 上げるので 2回 分.'), ("百五十円", '150 yen', '3回分では ない (1→3 は 2段階).'), ("無料", 'gratis', '辛く するごとに 有料.')], "1→3 は 2段階 × 50円 = 100円."),
    ]

    # ===== F10 tarif: diskon hari biasa + anak + grup
    FAC = [('動物園', 'kebun binatang'), ('水族館', 'akuarium'), ('遊園地', 'taman bermain'), ('美術館', 'museum seni'), ('プール', 'kolam renang'), ('温泉', 'pemandian air panas')]
    def f10(R):
        fac, _ = R.choice(FAC); a = R.choice([1000, 1200, 1500, 1800, 2000]); c = a // 2; d = rdate(R); na, nk = R.choice([(1, 2), (2, 3), (2, 2), (1, 3), (3, 2)])
        wk = d.weekday() < 5; free = min(na, nk)
        fl = {'k': 'table', 'h': f'{fac}の ご入場料金', 'th': ['区分', '料金（税込）'], 'rows': [['大人（中学生以上）', yen(a)], ['小学生', yen(c)], ['3歳以下', '無料'], ['＊', '大人 1名に つき、小学生 1名まで 無料に なります。'], ['＊', '平日（月〜金）は 全て の 料金が 1割引です。']]}
        base = na * a + (nk - free) * c; tot = int(base * (0.9 if wk else 1))
        wr = [(base, 'tanpa diskon hari biasa'), (int(base * .9), 'diskon diterapkan padahal akhir pekan') if not wk else (int((na * a + nk * c) * .9), 'lupa anak gratis'), (na * a + nk * c, 'tanpa anak gratis & tanpa diskon'), (int(na * a * .9), 'hanya dewasa'), (int((na * a + nk * c) * (.9 if wk else 1)), 'anak gratis tak dihitung')]
        ws = uniq([(yen(v), yeni(v), y + '.') for v, y in wr], {yen(tot)})
        if len(ws) < 3: raise ValueError
        return item(R, f"{dj(d)}に、大人 {na}人と 小学生 {nk}人で 入場します。合計は いくらですか。", fl, (yen(tot), yeni(tot)), ws[:3], f"{'平日: 1割引。' if wk else '土日: 割引なし。'} 小学生 {free}人 無料 → {tot}円.")
    H[9] = f10

    # ===== F11 kereta: kereta tercepat + jalan kaki sampai kantor
    def f11(R):
        t0 = R.choice([(7, 40), (8, 5), (8, 20), (17, 35)]); w = R.choice([8, 10, 12]); w2 = R.choice([6, 8, 12]); start = R.choice([(7, 30), (8, 0), (17, 30)]); cur = start[0] * 60 + start[1]; rows = []
        for i in range(7):
            k = R.choice(['各停', '急行']) if i else '各停'; dur = 32 if k == '各停' else 21; rows.append((cur, k, cur + dur)); cur += R.choice([8, 10, 12, 15])
        now = t0[0] * 60 + t0[1]; avail = [r for r in rows if r[0] >= now + w]; late = [r for r in rows if r[0] < now + w]
        if len(avail) < 3 or not late: raise ValueError
        best = min(avail, key=lambda r: r[2])
        if [r[2] for r in avail].count(best[2]) > 1: raise ValueError
        fm = hm
        fl = {'k': 'table', 'h': '○○駅 → 会社前駅（所要時間は 種別に より 異なります）', 'th': ['発', '種別', '着'], 'rows': [[fm(r[0]), r[1], fm(r[2])] for r in rows], 'note': f'＊会社前駅から 会社までは 徒歩 {w2}分です。急行は 停車駅が 少ないため、各停より 早く 着きます。'}
        arrf = lambda r: fm(r[2] + w2)
        cand = [(min(avail, key=lambda r: r[0]), '一番 早く 乗れる 電車だが、着くのは 遅い.'), (min(late, key=lambda r: r[2]), '駅に 着く 前に 出て しまう 電車.'), (max(avail, key=lambda r: r[2]), '乗れるが 着くのは 一番 遅い.')]
        ng = [(arrf(r), f"tiba kantor {arrf(r)}", why) for r, why in cand] if len({arrf(r) for r, _ in cand} | {arrf(best)}) == 4 else None
        if not ng: raise ValueError
        ng[0] = (ng[0][0], ng[0][1], ng[0][2])
        return item(R, f"今 {t0[0]}時{t0[1]}分です。駅まで {w}分 かかります。いちばん 早く 会社に 着く 電車に 乗ると、会社には 何時に 着きますか。", fl, (arrf(best), f"tiba kantor {arrf(best)}"), ng, f"{fm(best[0])}発 → {fm(best[2])}着 + 徒歩{w2}分 = {arrf(best)}.")
    H[10] = f11

    # ===== F12 sampah: kapan bisa dibuang lagi setelah libur
    GB = [('もえる ごみ', 'sampah bakar', lambda d: d.weekday() in (0, 3)), ('びん・かん', 'botol & kaleng', lambda d: d.weekday() == 1), ('もえない ごみ', 'sampah tak terbakar', lambda d: d.weekday() == 2 and (d.day - 1) // 7 in (0, 2)), ('紙・ペットボトル', 'kertas & PET', lambda d: d.weekday() == 4)]
    def f12(R):
        y = R.choice([2026, 2027]); (m1, d1), (m2, d2), nm = R.choice([((12, 29), (1, 3), '年末年始'), ((8, 13), (8, 16), 'お盆')]); a = dt.date(y, m1, d1); b = dt.date(y + (1 if m2 < m1 else 0), m2, d2)
        rule = lambda i: ['月・木', '火', '第1・第3 水', '金'][i]
        fl = {'k': 'table', 'h': 'ごみの 出し方（収集日）', 'p': '朝 8時までに 指定の 場所へ お出し ください。', 'th': ['区分', '収集日'], 'rows': [[g[0], rule(i)] for i, g in enumerate(GB)], 'note': f"＊{dj(a,False)}〜{dj(b,False)}は 収集を お休みします。再開後は 通常の 曜日に 戻ります。"}
        names = [g[0] for g in GB]
        for _ in range(80):
            d = a + dt.timedelta(R.randint(0, (b - a).days)); hit = [g for g in GB if g[2](d)]
            if len(hit) == 1: break
        else: raise ValueError
        gi = GB.index(hit[0]); nxt = b + dt.timedelta(1)
        while not GB[gi][2](nxt): nxt += dt.timedelta(1)
        wrongs = [(d + dt.timedelta(7), 'minggu berikutnya (masih libur)' if d + dt.timedelta(7) <= b else 'tanggal 7 hari setelah'), (b + dt.timedelta(1), 'hari pertama setelah libur (bukan jadwalnya)'), (nxt + dt.timedelta(7), 'terlalu lambat satu minggu')]
        c2 = b + dt.timedelta(1)
        while not GB[(gi + 1) % 4][2](c2): c2 += dt.timedelta(1)
        wrongs.append((c2, 'jadwal kategori lain'))
        ws = uniq([(dj(v), di(v), y_ + '.') for v, y_ in wrongs], {dj(nxt)})
        if len(ws) < 3: raise ValueError
        return item(R, f"{dj(d)}に {hit[0][0]}を 出せませんでした。次に 出せるのは いつですか。", fl, (dj(nxt), di(nxt)), ws[:3], f"収集休止({dj(b,False)}まで)の あと、最初の {rule(gi)} = {dj(nxt)}.")
    H[11] = f12

    # ===== F13 menu: pajak (makan di tempat 10% / bawa pulang 8%) + harga makan siang
    DISH = [('カレー', 'kari', 800), ('ラーメン', 'ramen', 750), ('ハンバーグ', 'hamburg', 1000), ('パスタ', 'pasta', 850), ('定食', 'set menu', 900), ('うどん', 'udon', 650)]
    def f13(R):
        dsh = R.choice(DISH); h = R.choice([(11, 40), (12, 30), (13, 15), (15, 0), (16, 30), (18, 0)]); lunch = 11 <= h[0] < 14; eat = R.choice(['店内', '持ち帰り']); dr, drl = 250, 100
        rows = [[d[0], yen(d[2])] for d in R.sample(DISH, 4)]
        if not any(r[0] == dsh[0] for r in rows): rows[0] = [dsh[0], yen(dsh[2])]
        rows += [['ドリンク', yen(dr)]]
        fl = {'k': 'table', 'h': 'メニュー（価格は すべて 税抜）', 'th': ['', '価格'], 'rows': rows, 'note': f'＊ランチタイム（11:00〜14:00）は ドリンクが {drl}円（税抜）に なります。\n＊消費税は 店内飲食 10%、持ち帰り 8%です。'}
        rate = 1.10 if eat == '店内' else 1.08; pre = dsh[2] + (drl if lunch else dr); tot = round(pre * rate)
        wr = [(round(pre * (1.08 if eat == '店内' else 1.10)), 'tarif pajak tertukar'), (pre, 'tanpa pajak'), (round((dsh[2] + (dr if lunch else drl)) * rate), 'tarif minuman terbalik'), (round((dsh[2] + dr) * rate), 'minuman harga biasa')]
        ws = uniq([(yen(v), yeni(v), y + '.') for v, y in wr], {yen(tot)})
        if len(ws) < 3: raise ValueError
        return item(R, f"{tj(*h)}に {eat}で {dsh[0]}と ドリンクを 注文します。支払いは いくらですか。", fl, (yen(tot), yeni(tot)), ws[:3], f"({dsh[2]} + {drl if lunch else dr}) × {rate} = {tot}円.")
    H[12] = f13

    # ===== F14 cara daftar: jam penutupan hari terakhir
    def f14(R):
        for _ in range(100):
            ms = [('電話', [0, 1, 2, 3, 4], 9, 17, R.choice([14, 15])), ('窓口', R.choice([[1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5]]), 10, R.choice([15, 16]), R.choice([13, 14])), ('インターネット', list(range(7)), R.choice([6, 8]), R.choice([21, 23]), R.choice([12, 18])), ('ファックス', [0, 1, 2, 3, 4], 0, 24, R.choice([16, 17]))]
            D = rdate(R); wd = D.weekday(); h = R.choice([8, 12, 14, 15, 16, 17, 18, 22])
            val = [n for n, dd, a, b, cut in ms if wd in dd and a <= h < min(b, cut)]
            if len(val) == 1: break
        else: raise ValueError
        dn = lambda dd: '毎日' if len(dd) == 7 else ('月〜金' if dd == [0, 1, 2, 3, 4] else ('火〜土' if dd == [1, 2, 3, 4, 5] else '月〜土'))
        fl = {'k': 'poster', 'c': R.choice(COL), 'h': 'ボランティア 募集 申込方法', 'p': f"申込締切： {dj(D)}\n申し込みは 次の 方法で 受け付けます。ただし 締切日 当日は、方法ごとに 受付を 早めに 終了いたします。", 'th': ['方法', '受付 曜日', '受付 時間', '締切日の 受付終了'],
              'rows': [[n, dn(dd), (f"{a}:00〜{b}:00" if (a, b) != (0, 24) else '24時間'), f"{cut}:00まで"] for n, dd, a, b, cut in ms]}
        ok = val[0]; ng = []
        for n, dd, a, b, cut in ms:
            if n == ok: continue
            ng.append((n, n, f"{WJ[wd]}曜日は 受付 なし." if wd not in dd else (f"{h}時は 受付時間外." if not (a <= h < b) else f"締切日は {cut}:00で 終了 ({h}時は 過ぎている).")))
        return item(R, f"{dj(D)}の {h}時に 申し込みます。どの 方法で 申し込めますか。", fl, (ok, ok), ng, f"曜日・時間・締切日の 終了時刻を すべて 満たすのは {ok}.")
    H[13] = f14

    # ===== F15 pinjam buku: perpanjangan + hari tutup
    def f15(R):
        its = [('本', 14), ('DVD', 7), ('雑誌', 7), ('CD', 7)]; a = R.choice(its)
        for _ in range(60):
            d = rdate(R)
            if (d + dt.timedelta(a[1])).weekday() == 0 or R.random() < .4: break
        raw = d + dt.timedelta(a[1]); due = raw + dt.timedelta(1) if raw.weekday() == 0 else raw; due2 = due + dt.timedelta(7)
        fl = {'k': 'table', 'h': '図書館の 貸出の ご案内', 'th': ['種類', '貸出期間'], 'rows': [[x[0], f"{x[1]}日間"] for x in its], 'note': '＊返却日が 休館日（毎週 月曜日）の 場合は、翌日（火曜日）が 返却期限です。\n＊延長は 1回に 限り、返却期限から 7日間 可能です（予約が ない 場合）。'}
        cand = [(raw + dt.timedelta(7), 'perpanjang dari tanggal mentah (tanpa geser hari tutup)'), (due, 'batas awal (belum perpanjang)'), (due + dt.timedelta(14), 'perpanjangan 14 hari'), (due2 + dt.timedelta(1), 'lebih sehari'), (due2 - dt.timedelta(1), 'kurang sehari')]
        ws = uniq([(dj(v), di(v), y_ + '.') for v, y_ in cand], {dj(due2)})
        if len(ws) < 3: raise ValueError
        return item(R, f"{dj(d)}に {a[0]}を 借りました。予約は 入って いません。1回 延長すると、返却期限は いつですか。", fl, (dj(due2), di(due2)), ws[:3], f"{dj(d,False)} + {a[1]}日 = {dj(raw)}" + ("（月曜 → 火曜）" if raw != due else '') + f"、延長 +7日 = {dj(due2)}.")
    H[14] = f15

    # ===== F16 kupon: hanya hari biasa
    def f16(R):
        it, itid, shop = R.choice([('食べ放題', 'all you can eat', 'やきにく 太郎'), ('ドリンクバー', 'drink bar', 'ロイヤル ゲスト'), ('ケーキセット', 'paket kue', 'カフェ ひまわり')]); base = R.choice([800, 1000, 1200, 1500]); d = rdate(R); na, nk = R.choice([(1, 2), (2, 1), (2, 2), (1, 3)])
        fl = {'k': 'poster', 'c': R.choice(COL), 'h': shop, 'big': f'{it}\n大人 半額 ・ お子様 無料', 'p': f'・この クーポンは 平日（月〜金）に 限り ご利用 いただけます。土日・祝日は ご利用いただけません。\n・{it}は 1名 {base}円（税込）です。\n・ご注文の 際に 係員に ご提示 ください。\n・お子様は 小学生 以下の 方を 指します。'}
        wk = d.weekday() < 5; tot = (na * base // 2) if wk else (na + nk) * base
        wr = [((na + nk) * base, 'tanpa kupon'), (na * base // 2, 'kupon dipakai (hari biasa)'), (na * base // 2 + nk * base, 'anak tidak gratis'), ((na + nk) * base // 2, 'semua setengah')]
        ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in wr], {yen(tot)})
        if len(ws) < 3: raise ValueError
        return item(R, f"{dj(d)}に、大人 {na}人と 小学生 {nk}人で {it}を 利用します。この クーポンを 使う 場合、支払いは いくらですか。", fl, (yen(tot), yeni(tot)), ws[:3], ("平日: 大人 半額・子供 無料." if wk else "土日は クーポン 使えない → 全員 通常料金."))
    H[15] = f16

    # ===== F17 ulasan: keluhan yang sama
    PL17 = [('富士山 旅行', [('ロープウェイに 乗った', 'naik kereta gantung'), ('ボートに 乗った', 'naik perahu'), ('温泉に 入った', 'berendam')], [('観光客が 多くて 混雑して いた', 'terlalu ramai'), ('食事の 提供に 時間が かかった', 'makan lama'), ('天気が 悪く、富士山が 見えなかった', 'cuaca buruk'), ('駅から 遠かった', 'jauh dari stasiun')]),
            ('動物園', [('象に えさを あげた', 'memberi makan gajah'), ('パンダを 見た', 'melihat panda'), ('弁当を 食べた', 'makan bento')], [('入場料が 高かった', 'tiket mahal'), ('飲食できる 場所が 少なかった', 'tempat makan sedikit'), ('雨で 動物が あまり 見られなかった', 'hujan'), ('トイレが 汚れて いた', 'toilet kotor')]),
            ('温泉旅館', [('露天風呂に ゆっくり 入った', 'berendam'), ('部屋で 夕食を 食べた', 'makan di kamar'), ('近くを 散歩した', 'jalan')], [('部屋が 少し 寒かった', 'kamar dingin'), ('夕食の 時間が 早かった', 'makan malam awal'), ('予想より 費用が かかった', 'biaya lebih'), ('バスの 本数が 少なかった', 'bus sedikit')])]
    def f17(R):
        pl, goods, bads = R.choice(PL17); a, b = R.sample(['あやさん', 'さじさん', 'ミナさん', 'ケンさん', 'リサさん'], 2); bx = R.sample(bads, 4); x, y, z, w = bx; g1, g2 = R.sample(goods, 2); star = lambda n: '★' * n + '☆' * (5 - n)
        mk = lambda nm, g_, b1, b2, s: f"【{nm}】{star(s)}\n{g_[0]}のは よかったです。ただ、{b1[0]}うえ、{b2[0]}のが 残念でした。"
        fl = {'k': 'text', 'p': f"{pl}の 口コミ\n\n{mk(a, g1, x, y, R.choice([3, 4]))}\n\n{mk(b, g2, z, x, R.choice([2, 3]))}"}
        ng = [(y[0], y[1], f'{a}だけの 不満.'), (z[0], z[1], f'{b}だけの 不満.'), (w[0], w[1], 'どちらの 口コミにも ない.')]
        return item(R, "二人の 口コミに 共通して 書かれて いる 不満は どれですか。", fl, (x[0], x[1]), ng, "二人とも 「" + x[0] + "」に 触れて いる.")
    H[16] = f17

    # ===== F18 resep: kondisi cabang
    REC = [('ソース焼きそば', ['蓋を はがし、ソースと かやくを 取り出す', 'かやくを 麺の 上に あける', 'お湯を 注ぎ、蓋を して ３分 待つ', 'お湯を 捨てる', 'ソースを かけ、よく 混ぜる', 'ふりかけを かけて 完成']),
           ('みそ汁', ['鍋に 水と だしを 入れる', '野菜を 切って 鍋に 入れる', '火に かけ ５分 煮る', '火を 止める', 'みそを 溶かして 入れる']),
           ('卵焼き', ['卵を ボウルに 割る', '砂糖と 塩を 加える', 'よく 混ぜる', 'フライパンに 油を ひく', '卵を 少しずつ 入れ、巻く']),
           ('カレーライス', ['野菜と 肉を 切る', '油で 肉と 野菜を 炒める', '水を 加えて ２０分 煮る', '火を 止め、ルーを 入れる', '再び 火に かけ ５分 煮る', 'ご飯に かける']),
           ('おにぎり', ['ご飯を 炊く', 'ご飯を 少し 冷ます', '手に 水と 塩を つける', 'ご飯の 真ん中に 具を 入れる', '三角に 握る', '海苔を 巻く'])]
    def f18(R):
        nm, st = R.choice(REC); k = R.randrange(1, len(st) - 2)
        fl = {'k': 'text', 'c': 'green', 'h': f'{nm}の 作り方', 'p': '\n'.join(f"{CIRC[i]} {s}" for i, s in enumerate(st)) + f"\n\n※ 風味を 加えたい 方は、{CIRC[k]}の 後、{CIRC[k + 1]}の 前に 調味料を ひとさじ 加えて ください。\n※ ただし、{CIRC[k + 1]}の 後に 加えると 味が なじみません。"}
        ok = f"{CIRC[k]}と {CIRC[k + 1]}の あいだ"; cand = [(f"{CIRC[i]}と {CIRC[i + 1]}の あいだ", f'antara langkah {i+1} dan {i+2}', '番号が ずれて いる.') for i in range(len(st) - 1) if i != k] + [(f"{CIRC[len(st) - 1]}の 後", 'setelah langkah terakhir', '最後では 味が なじまない.')]
        ng = R.sample(cand, 3)
        return item(R, "調味料を 加えるのは、いつですか。", fl, (ok, f'antara langkah {k+1} dan {k+2}'), ng, f"{CIRC[k]}の 後、{CIRC[k + 1]}の 前.")
    H[17] = f18

    # ===== F19 aturan + pengecualian
    RULE = [('図書館の ご利用に あたって', ['本は カウンターに 返却 して ください。ただし 閉館後は、入口の 返却ポストに 入れて ください。', '館内では 静かに して ください。', '飲み物は ふた付きの 容器に 限り 持ち込めます。', '携帯電話は 館外で ご利用 ください。'], '閉館後の 午後8時に 借りた 本を 返したい とき、どう しますか。', ('入口の 返却ポストに 入れる', 'dimasukkan ke kotak pengembalian'), [('カウンターに 渡す', 'diserahkan ke konter', '閉館後は カウンター 不可.'), ('翌日 まで 持って いる', 'disimpan sampai besok', 'ポストが 使える.'), ('ロッカーに 預ける', 'dititipkan di loker', '書いて ない.')]),
            ('プールの ご利用に あたって', ['入水前に 必ず シャワーを 浴びて ください。', '水泳帽を 着用 して ください。ただし 小学生 以下の お子様は 不要です。', '貴重品は ロッカーに 預けて ください。', '走らないで ください。'], '5歳の 子供が 入る とき、必要な ものは どれですか。', ('シャワーだけ（水泳帽は 不要）', 'hanya mandi dulu (tanpa topi renang)'), [('水泳帽と シャワー', 'topi dan mandi', '小学生 以下は 帽子 不要.'), ('水泳帽だけ', 'hanya topi', 'シャワーは 必須.'), ('何も 必要 ない', 'tidak perlu apa pun', 'シャワーは 必ず.')]),
            ('アパートの 生活 ルール', ['夜 10時から 朝 7時までは、洗濯機の 使用を ご遠慮 ください。ただし 乾燥機は この 限りでは ありません。', 'ペットは 飼えません。ただし 盲導犬は 可と します。', '自転車は 決められた 場所に 停めて ください。'], '夜 10時半に できる ことは どれですか。', ('乾燥機を 使う', 'memakai pengering'), [('洗濯機を 使う', 'memakai mesin cuci', '夜10時 以降は 不可.'), ('犬を 部屋で 飼い 始める', 'mulai memelihara anjing', '盲導犬のみ 可.'), ('自転車を 入口に 停める', 'parkir sepeda di pintu', '決まった 場所 のみ.')]),
            ('教室の ルール', ['携帯電話は マナーモードに し、カバンに 入れて ください。', '授業の 録音は 禁止です。ただし 先生の 許可が ある 場合は 可能です。', '遅れた 場合は 後ろの ドアから 静かに 入室 して ください。'], '先生の 許可を もらった 人は、授業中に 何が できますか。', ('授業を 録音する', 'merekam pelajaran'), [('電話で 話す', 'menelepon', '携帯は カバンの 中.'), ('前の ドアから 入る', 'masuk lewat pintu depan', '後ろの ドア.'), ('食事を する', 'makan', '書いて ない.')]),
            ('ごみ集積所の ルール', ['ごみは 収集日の 朝 8時までに 出して ください。前日の 夜には 出さないで ください。', '燃えない ごみは 透明な 袋に 入れて ください。', '大きな ごみ（粗大ごみ）は 事前に 申込みを して ください。'], '収集日の 前日の 夜に 出して しまった 場合、どう する べきですか。', ('一度 持ち帰り、当日の 朝 8時までに 出し直す', 'dibawa pulang & dikeluarkan pagi hari'), [('そのまま 置いて おく', 'dibiarkan', '前日の 夜は 禁止.'), ('粗大ごみと して 申し込む', 'daftar sebagai sampah besar', '種類が 違う.'), ('透明な 袋に 入れ替える', 'ganti kantong transparan', '禁止 理由は 袋では ない.')])]
    def f19(R):
        t, rules, q, ok, ng = R.choice(RULE)
        return item(R, q, {'k': 'text', 'h': t, 'p': '\n'.join('◆ ' + r for r in rules), 'c': R.choice(COL)}, ok, ng, "条文の 「ただし」 部分 (例外) に 注意.")
    H[18] = f19

    # ===== F20 acara: tiket terusan / pesan lebih awal
    EV20 = [('交流バーベキュー', '駐車場'), ('フリーマーケット', '森の カフェの 前'), ('夏祭り', '公園の 広場'), ('日本語スピーチ大会', '市民センター'), ('家族 運動会', '小学校の グラウンド')]
    def f20(R):
        nm, pl = R.choice(EV20); d = rdate(R); a = R.choice([1000, 1200, 1500, 2000]); adv = 200; k = a // 2; st = R.choice([(10, 0), (11, 0), (13, 0)]); na, nk = R.choice([(2, 1), (1, 2), (3, 1), (2, 2)]); buy = R.choice(['前売り', '当日'])
        rows = [['日時', f"{dj(d)} {tc(*st)}〜"], ['場所', pl], ['料金', f"大人 {a}円 ／ 小学生 {k}円 ／ 3歳 以下 無料"], ['前売り', f"{dj(d - dt.timedelta(1), False)}までに 購入すると、大人料金のみ 1名 {adv}円 引き（小学生は 対象外）"], ['持ち物', '飲み物、タオル']]
        fl = {'k': 'poster', 'c': R.choice(COL), 'h': nm, 'big': '皆様の ご参加を お待ちして おります', 'rows': rows}
        tot = na * (a - adv if buy == '前売り' else a) + nk * k
        wr = [(na * a + nk * k, 'tanpa diskon pre-sale'), (na * (a - adv) + nk * (k - adv), 'diskon juga untuk anak'), ((na + nk) * (a - adv), 'anak dihitung dewasa + diskon'), (na * (a - adv) + nk * k if buy == '当日' else na * a + nk * k, 'aturan pre-sale salah')]
        ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in wr], {yen(tot)})
        if len(ws) < 3: raise ValueError
        return item(R, f"大人 {na}人、小学生 {nk}人で 参加します。{'前日までに 前売りで 購入' if buy == '前売り' else '当日 会場で 購入'}した 場合、合計は いくらですか。", fl, (yen(tot), yeni(tot)), ws[:3], f"{'前売り: 大人のみ 200円引き。' if buy == '前売り' else '当日: 割引なし。'} {tot}円.")
    H[19] = f20

    # ===== F21 memo: tindakan sesuai jam tamu datang
    def f21(R):
        who, to = R.sample(['西村', '木村', '山口', '田島', '中川'], 2); t1 = R.choice([(9, 30), (10, 0), (13, 0)]); t2 = (t1[0] + 2, 0); x = R.choice([(t1[0] - 1, 30), (t1[0] + 1, 0), (t2[0] + 1, 0)])
        acts = [('名前と 用件を 聞いて、メモを 残す', 'catat nama & urusan'), ('携帯電話に 連絡する', 'hubungi ponsel'), ('そのまま 応接室で 対応する', 'layani langsung di ruang tamu'), ('明日 来て もらうよう 伝える', 'minta datang besok')]
        a1, a2, a3 = R.sample(acts, 3); pt = lambda t: f"{t[0]}時{t[1] if t[1] else ''}{'分' if t[1] else ''}"
        fl = {'k': 'text', 'c': 'green', 'p': f"{to}さん\n\n私は {pt(t1)}から {pt(t2)}まで 外出します。\n・{pt(t1)}より 前に お客様が 来られたら、{a1[0]}。\n・{pt(t1)}から {pt(t2)}までの 間に 来られたら、{a2[0]}。\n・{pt(t2)}以降は 戻って いますので、{a3[0]}。\n\n{who}"}
        mx = x[0] * 60 + x[1]; i = 0 if mx < t1[0] * 60 + t1[1] else (1 if mx < t2[0] * 60 else 2); ok = [a1, a2, a3][i]; ng = [a for a in [a1, a2, a3] if a is not ok] + [a for a in acts if a not in (a1, a2, a3)]
        return item(R, f"{pt(x)}に お客様が 来ました。{to}さんは どう しますか。", fl, ok, [(a[0], a[1], 'その 時間帯の 指示では ない.') for a in ng[:3]], f"{pt(x)}は {['外出前','外出中','戻った 後'][i]}の 指示.")
    H[20] = f21

    # ===== F22 tiket: dua leg + waktu tunggu
    ST2 = [('東京', '名古屋', '大阪'), ('東京', '仙台', '盛岡'), ('名古屋', '新大阪', '広島')]
    def f22(R):
        a, b, c = R.choice(ST2); d = rdate(R); dep1 = R.choice([6 * 60, 7 * 60 + 30, 9 * 60, 11 * 60 + 15, 13 * 60]); arr1 = dep1 + R.choice([100, 110, 95]); dep2 = arr1 + R.choice([12, 18, 25, 33]); arr2 = dep2 + R.choice([45, 55, 70]); buy = d - dt.timedelta(R.randint(10, 40))
        fl = {'k': 'table', 'c': 'green', 'h': '乗車券・特急券（乗継）', 'p': f"乗車日： {dj(d)}　／　発売日： {dj(buy, False)}", 'th': ['区間', '発', '着', '座席'], 'rows': [[f"{a} → {b}", hm(dep1), hm(arr1), f"{R.randint(3,12)}号車"], [f"{b} → {c}", hm(dep2), hm(arr2), f"{R.randint(3,12)}号車"]], 'note': f'＊{b}駅で 乗り換えて ください。'}
        typ = R.choice(['wait', 'total'])
        if typ == 'wait':
            w = dep2 - arr1; vals = [(arr1 - dep1, 'durasi kereta pertama'), (arr2 - dep2, 'durasi kereta kedua'), (dep2 - dep1, 'selisih keberangkatan'), (arr2 - arr1, 'selisih kedatangan')]
            ws = uniq([(f"{v}分", f"{v} menit", y_ + '.') for v, y_ in vals], {f"{w}分"})
            if len(ws) < 3: raise ValueError
            return item(R, f"{b}駅での 乗り換えの 待ち時間は 何分ですか。", fl, (f"{w}分", f"{w} menit"), ws[:3], f"{hm(dep2)} − {hm(arr1)} = {w}分.")
        tot = arr2 - dep1; vals = [(arr1 - dep1 + arr2 - dep2, 'tanpa menunggu'), (arr2 - dep2, 'hanya kereta kedua'), (dep2 - dep1, 'sampai berangkat kedua'), (arr1 - dep1, 'hanya kereta pertama')]
        ws = uniq([(f"{v // 60}時間{v % 60}分", f"{v//60} jam {v%60} menit", y_ + '.') for v, y_ in vals], {f"{tot // 60}時間{tot % 60}分"})
        if len(ws) < 3: raise ValueError
        return item(R, f"{a}駅を 出発して から {c}駅に 着く まで、全部で どれくらい かかりますか。", fl, (f"{tot // 60}時間{tot % 60}分", f"{tot//60} jam {tot%60} menit"), ws[:3], f"{hm(dep1)}発 → {hm(arr2)}着 = {tot}分（待ち時間を 含む）.")
    H[21] = f22

    # ===== F23 papan: perubahan peron + keterlambatan
    DEST = ['新青森', '仙台', '郡山', '秋田', '盛岡', '山形', '新潟', '長野']
    def f23(R):
        base = R.choice([(10, 44), (11, 0), (8, 30), (17, 10)]); cur = base[0] * 60 + base[1]; ds = R.sample(DEST, 4); rows = []; info = []
        for i, dd in enumerate(ds):
            late = R.choice([0, 0, 5, 10, 15]) if i else R.choice([5, 10]); ban = R.randint(11, 23); rows.append([hm(cur), dd, f"{ban}番線", '定刻' if not late else f"{late}分 遅れ"]); info.append([cur, dd, late, ban]); cur += R.choice([6, 8, 10, 12])
        j = R.randrange(4); newb = R.choice([x for x in range(11, 24) if x not in [i[3] for i in info]])
        rows_ = [r[:] for r in rows];
        fl = {'k': 'table', 'c': 'teal', 'h': '新幹線 発車案内', 'th': ['時刻', '行き先', '乗り場', '現在'], 'rows': rows_, 'note': f"＊{rows[j][0]}発 {rows[j][1]}行きは、乗り場が {info[j][3]}番線から {newb}番線に 変更に なりました。"}
        if R.random() < .5:
            i = (j + 1) % 4; t, dd, late, ban = info[i]
            if not late: late = 10; rows_[i][3] = '10分 遅れ'
            real = t + late; ng = [(hm(t), 'jam jadwal', '遅れて いる.'), (hm(t + late * 2), 'terlambat dua kali', '遅れは 表の とおり.'), (hm(info[(i + 1) % 4][0]), 'jam kereta lain', '別の 電車.')]
            if len({x[0] for x in ng} | {hm(real)}) < 4: raise ValueError
            return item(R, f"{hm(t)}の {dd}行きは、実際に 何時に 発車しますか。", fl, (hm(real), ti(real // 60, real % 60)), ng, f"{hm(t)} + {late}分 = {hm(real)}.")
        others = [f"{i[3]}番線" for k, i in enumerate(info) if k != j]
        if len(set(others + [f"{newb}番線"])) < 4: raise ValueError
        return item(R, f"{rows[j][0]}発 {rows[j][1]}行きは、何番線から 発車しますか。", fl, (f"{newb}番線", f"peron {newb}"), [(o, o, '表の 古い 番線 / 他の 電車の 番線.') for o in [f"{info[j][3]}番線"] + others[:2]], f"変更後: {newb}番線.")
    H[22] = f23

    # ===== F24 stiker: pajak + jam
    def f24(R):
        f = R.choice(['お弁当', 'おすし', 'サンドイッチ', 'てんぷら']); p = R.choice([300, 400, 500, 600, 800]); t1 = R.choice([17, 18]); var = R.choice(['two', 'cut'])
        if var == 'two':
            h = R.choice([t1 - 3, t1 - 1, t1 + 1]); price = int(p * .8) if h < t1 else p // 2; lbl = f"{f}\n定価 {p}円（税抜）\n\n【シール】{t1}時までは ２割引、{t1}時から 半額\n＊レジで 消費税 10%が 加算されます。"
            wr = [(p, 'harga normal'), (p // 2 if h < t1 else int(p * .8), 'aturan jam terbalik'), (p * 1.1, 'tanpa diskon, hanya pajak'), (price, 'tanpa pajak'), (int(p * .8 * 1.1) if h >= t1 else p // 2 * 1.1, 'aturan diskon terbalik')]
        else:
            cut = R.choice([100, 150]) if p >= 400 else 100; h = R.choice([t1 - 2, t1 + 2]); price = p - cut if h < t1 + 1 else (p - cut) // 2
            lbl = f"{f}\n定価 {p}円（税抜）\n\n【シール】{cut}円 引き\n＊さらに {t1 + 1}時以降は シールの 価格の 半額に なります。\n＊レジで 消費税 10%が 加算されます。"
            wr = [(p, 'harga normal'), (p - cut, 'hanya diskon tetap'), ((p - cut) // 2 if h < t1 + 1 else p - cut, 'aturan jam terbalik'), (p // 2, 'setengah harga normal'), (price, 'tanpa pajak')]
        tot = round(price * 1.1); ws = uniq([(yen(round(v if i == 3 or (var == 'cut' and i == 4) else v * 1.1) if False else round(v * (1 if y_ == 'tanpa pajak' else 1.1) if not isinstance(v, float) else v)), '-', y_ + '.') for i, (v, y_) in enumerate(wr)], {yen(tot)})
        # perbaiki: nilai float sudah ber-pajak; int tanpa pajak ditampilkan apa adanya
        ws = []; seen = {tot}
        for v, y_ in wr:
            vv = round(v)
            if y_ in ('harga normal', 'tanpa pajak', 'hanya diskon tetap'): vv = round(v)
            elif isinstance(v, float): vv = round(v)
            else: vv = round(v * 1.1)
            if vv not in seen and vv > 0: seen.add(vv); ws.append((yen(vv), yeni(vv), y_ + '.'))
        if len(ws) < 3: raise ValueError
        return item(R, f"午後{h - 12}時に この {f}を 買います。レジで 支払う 金額は いくらですか。", {'k': 'label', 'p': lbl, 'c': 'red'}, (yen(tot), yeni(tot)), ws[:3], f"値引き後 {price}円 × 1.1 = {tot}円.")
    H[23] = f24

    # ===== F25 dua profil: kesamaan
    COUNTRY = [('インド', 'India'), ('タイ', 'Thailand'), ('ネパール', 'Nepal'), ('ベトナム', 'Vietnam'), ('インドネシア', 'Indonesia')]
    HOB = [('読書', 'membaca'), ('写真撮影', 'memotret'), ('手紙を 書く こと', 'menulis surat'), ('料理', 'memasak'), ('サッカー', 'sepak bola'), ('歌', 'menyanyi'), ('食べ歩き', 'wisata kuliner')]
    JOB = [('レストランで 働く', 'bekerja di restoran'), ('工場で 働く', 'bekerja di pabrik'), ('大学で 学ぶ', 'kuliah')]
    FOODS = [('カレー', 'kari'), ('寿司', 'sushi'), ('ラーメン', 'ramen'), ('天ぷら', 'tempura')]
    def f25(R):
        n1, n2 = R.sample(['あかね', 'クマ', 'タロウ', 'ミナ', 'ソン', 'マヤ'], 2); (c1, _), (c2, _) = R.sample(COUNTRY, 2); h, h1, h2, h3 = R.sample(HOB, 4); j1, j2 = R.sample(JOB, 2); f1_, f2_ = R.sample(FOODS, 2)
        fl = {'k': 'text', 'c': 'purple', 'h': 'メンバー 紹介', 'p': f"【{n1}】{c1}出身。{j1[0]}って います。好きな 食べ物は {f1_[0]}。趣味は {h[0]}と {h1[0]}です。友人の 趣味は {h3[0]}です。\n\n【{n2}】{c2}出身。{j2[0]}って います。好きな 食べ物は {f2_[0]}。趣味は {h[0]}です。{h2[0]}は 以前 していましたが、今は やめました。"}
        ng = [(h1[0], h1[1], f'{n1}だけの 趣味.'), (h2[0], h2[1], f'{n2}は もう やめた.'), (h3[0], h3[1], f'{n1}の 友人の 趣味.')]
        return item(R, f"{n1}さんと {n2}さんの 二人に 共通して いる 趣味は 何ですか。", fl, (h[0], h[1]), ng, f"二人とも 「趣味は {h[0]}」.")
    H[24] = f25

    # ===== F26 jenis email (kalimat pembuka menyesatkan)
    MT = [('お礼', 'terima kasih'), ('招待', 'undangan'), ('おわび', 'permintaan maaf'), ('依頼', 'permohonan'), ('日程変更の 通知', 'pemberitahuan perubahan jadwal'), ('問い合わせ', 'pertanyaan'), ('お祝い', 'ucapan selamat')]
    def f26(R):
        a, b = R.sample(['田中', '山田', 'リン', 'アン', '佐藤', 'ミラ'], 2); typ = R.randrange(7); d = rdate(R)
        body = [f"先日は 引っ越しの お手伝いを いただき、誠に ありがとうございました。おかげさまで 無事に 作業を 終える ことが できました。後日 改めて 御礼の 品を お送りいたします。",
                f"いつも お世話に なって おります。先日は ありがとうございました。さて、{dj(d)}に 自宅で 小さな 食事会を 催します。是非 ご家族と ご一緒に お越し ください。ご都合を お知らせ いただければ 幸いです。",
                f"先日は 貴重な お時間を ありがとうございました。さて、昨日の 会議では 遅刻して 大変 申し訳ございませんでした。電車の 遅延で 連絡も できず、ご迷惑を おかけ しました。今後は 十分に 注意いたします。",
                f"いつも ありがとうございます。{dj(d)}までに、添付の 資料に 目を 通して いただけますでしょうか。修正点が あれば ご指摘 ください。お忙しい ところ 恐縮ですが、よろしく お願い 申し上げます。",
                f"{dj(d)}の 会議は、会場の 都合により 開始時刻が 3時から 4時に 変更に なりました。場所は 同じです。ご都合の 悪い 方は ご連絡 ください。ご迷惑を おかけします。",
                f"初めて ご連絡いたします。先日 ご紹介いただきました 日本語講座に 興味が あります。授業料と 開講日に ついて、お知らせ いただけませんでしょうか。よろしく お願いいたします。",
                f"ご結婚、誠に おめでとうございます。お二人の 末永い ご多幸を お祈りいたします。近いうちに お祝いの 品を お届けします。いつも お世話に なって おります。"][typ]
        fl = {'k': 'mail', 'hdr': [['件名', R.choice(['ご連絡', 'ご案内', 'お知らせ'])], ['差出人', a], ['宛先', f'{b}様']], 'p': body}
        ng = [(MT[i][0], MT[i][1], '一部の 表現だけ 似て いる. 本文の 主な 目的ではない.') for i in R.sample([k for k in range(7) if k != typ], 3)]
        return item(R, "この メールの 主な 目的は 何ですか。", fl, MT[typ], ng, f"本文の 中心 は {MT[typ][0]}.")
    H[25] = f26

    # ===== F27 hadiah dengan harga
    GIF = [('スマホケース', 'case HP', 2800), ('キーホルダー', 'gantungan kunci', 900), ('花束', 'buket', 3500), ('靴下', 'kaus kaki', 1200), ('マフラー', 'syal', 4200), ('チョコレート', 'cokelat', 1500), ('本', 'buku', 1800)]
    def f27(R):
        nm = R.choice(['アウリヤ', 'ミナ', 'ホン']); fr = R.sample(['プーさん', 'ムギさん', 'ケンさん', 'ララさん'], 3); gf = R.sample(GIF, 3); cake = R.choice([2000, 2500])
        fl = {'k': 'text', 'c': 'blue', 'h': f'{nm}さんの 投稿', 'p': f"皆さん、誕生日の メッセージを ありがとうございました！\n{fr[0]}さんは {gf[0][2]:,}円の {gf[0][0]}、{fr[1]}さんは {gf[1][2]:,}円の {gf[1][0]}、{fr[2]}さんは {gf[2][2]:,}円の {gf[2][0]}を くれました。\nお店からは {cake:,}円 相当の ケーキを サービスして いただきました。ありがとう！"}
        if R.random() < .5:
            tot = sum(g[2] for g in gf); vals = [(tot + cake, 'termasuk kue'), (tot - min(g[2] for g in gf), 'tanpa yang termurah'), (tot - cake if tot > cake else tot + 1000, 'salah hitung'), (max(g[2] for g in gf), 'hanya yang termahal')]
            ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in vals], {yen(tot)})
            if len(ws) < 3: raise ValueError
            return item(R, "三人の 友人が くれた プレゼントの 合計金額は いくらですか。（ケーキは 含みません）", fl, (yen(tot), yeni(tot)), ws[:3], f"{' + '.join(f'{g[2]:,}' for g in gf)} = {tot:,}円.")
        k = max(range(3), key=lambda i: gf[i][2]); ng = [(f"{fr[i]}さん", fr[i], f"贈り物は {gf[i][2]:,}円 で もっと 安い.") for i in range(3) if i != k] + [('お店', 'toko', 'ケーキは 友人の プレゼントでは ない.')]
        return item(R, "プレゼントの 中で いちばん 高い もの（ケーキを 除く）を くれた 人は だれですか。", fl, (f"{fr[k]}さん", fr[k]), ng, f"{gf[k][0]} {gf[k][2]:,}円 が 最高額.")
    H[26] = f27

    # ===== F28 cuaca: 3 syarat
    def f28(R):
        rule = R.choice(['laundry', 'picnic'])
        for _ in range(200):
            d0 = rdate(R); days = [d0 + dt.timedelta(i) for i in range(7)]; W = [(R.choice(['晴れ', '晴れ', 'くもり', '雨']), R.randint(8, 30), R.choice(['弱い', '強い'])) for _ in days]
            ok = (lambda i: W[i][0] == '晴れ' and W[i][2] == '弱い' and W[i][1] >= 15) if rule == 'laundry' else (lambda i: W[i][0] != '雨' and 20 <= W[i][1] <= 28 and days[i].weekday() >= 5)
            val = [i for i in range(7) if ok(i)]
            if len(val) == 1: break
        else: raise ValueError
        fl = {'k': 'table', 'c': 'blue', 'h': '週間 天気予報', 'th': ['日付', '天気', '最高気温', '風'], 'rows': [[dj(d), w[0], f"{w[1]}度", w[2]] for d, w in zip(days, W)], 'note': '＊風は 「弱い」「強い」の 2段階の 目安です。'}
        rl = '洗濯物を 外に 干す 日は、「晴れ」で、風が 「弱い」日、そして 最高気温が 15度 以上の 日に します。' if rule == 'laundry' else '公園で ピクニックを する 日は、雨では なくて、最高気温が 20度 以上 28度 以下で、土曜日か 日曜日に します。'
        i = val[0]; wrongs = []
        for k, (d, w) in enumerate(zip(days, W)):
            if k == i: continue
            if rule == 'laundry': why = f"天気が {w[0]}." if w[0] != '晴れ' else ('風が 強い.' if w[2] != '弱い' else f"最高気温が {w[1]}度で 15度 未満.")
            else: why = '雨.' if w[0] == '雨' else (f"気温 {w[1]}度で 範囲外." if not (20 <= w[1] <= 28) else '平日.')
            wrongs.append((dj(d), di(d), why))
        R.shuffle(wrongs); return item(R, f"{rl}いつに しますか。", fl, (dj(days[i]), di(days[i])), wrongs[:3], f"{dj(days[i])}だけ 全ての 条件に 合う.")
    H[27] = f28

    # ===== F29 selebaran: batas beli + kupon belanja
    GD = [('卵（1パック）', 'telur', 148, 238), ('牛乳（1本）', 'susu', 128, 198), ('食パン（1袋）', 'roti tawar', 98, 168), ('トマト（1個）', 'tomat', 58, 98), ('豆腐（1丁）', 'tahu', 48, 88), ('納豆（1パック）', 'natto', 78, 128)]
    def f29(R):
        it1, it2 = R.sample(GD, 2); l1, l2 = R.randint(1, 2), R.randint(1, 3); n1, n2 = l1 + R.randint(1, 2), l2 + R.randint(0, 2); cp = R.choice([200, 300]); th = R.choice([500, 600, 700])
        fl = {'k': 'table', 'c': 'red', 'h': '本日限りの 特売', 'th': ['商品', '特価', '通常価格', '購入制限'], 'rows': [[it1[0], yen(it1[2]), yen(it1[3]), f'お一人様 {l1}点まで'], [it2[0], yen(it2[2]), yen(it2[3]), f'お一人様 {l2}点まで']], 'note': f"＊制限を 超えた 分は 通常価格です。\n＊お会計（割引前の 合計）が {th}円 以上の 場合、合計から {cp}円 引きます。"}
        s1 = min(n1, l1) * it1[2] + max(0, n1 - l1) * it1[3]; s2 = min(n2, l2) * it2[2] + max(0, n2 - l2) * it2[3]; sub = s1 + s2; tot = sub - (cp if sub >= th else 0)
        vals = [(n1 * it1[2] + n2 * it2[2] - (cp if n1 * it1[2] + n2 * it2[2] >= th else 0), 'tanpa batas pembelian'), (sub, 'tanpa kupon'), (sub - cp, 'kupon selalu dipotong') if sub < th else (sub + cp, 'salah kupon'), (min(n1, l1) * it1[2] + min(n2, l2) * it2[2] - cp, 'hanya yang dibatasi')]
        ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in vals], {yen(tot)})
        if len(ws) < 3: raise ValueError
        return item(R, f"{it1[0].split('（')[0]}を {n1}点、{it2[0].split('（')[0]}を {n2}点 買います。支払い 金額は いくらですか。", fl, (yen(tot), yeni(tot)), ws[:3], f"小計 {sub}円 → " + (f"{th}円 以上なので −{cp}円 = {tot}円." if sub >= th else f"{th}円 未満なので クーポン なし = {tot}円."))
    H[28] = f29

    # ===== F30 shift: jam kerja bersama (dikurangi istirahat)
    CELL = [(9, 13), (13, 18), (9, 18), (11, 16), (10, 15)]
    def f30(R):
        for _ in range(200):
            ns = R.sample(['木村', '山口', '田島', 'リン', 'アン', '中川'], 4); days = ['月', '火', '水', '木', '金']; grid = [[R.choice(CELL + [None]) for _ in days] for _ in ns]; di_ = R.randrange(5); i, j = R.sample(range(4), 2)
            a, b = grid[i][di_], grid[j][di_]
            if not a or not b or a == b: continue
            lo, hi = max(a[0], b[0]), min(a[1], b[1])
            if hi <= lo: continue
            brk = 1 if lo <= 12 and hi >= 13 else 0; hrs = hi - lo - brk; break
        else: raise ValueError
        fl = {'k': 'table', 'c': 'orange', 'h': 'アルバイト 勤務表', 'th': [''] + [f'{d}曜日' for d in days], 'rows': [[ns[k]] + [(f"{c[0]}:00〜{c[1]}:00" if c else '休み') for c in grid[k]] for k in range(4)], 'note': '＊12:00〜13:00は 全員 休憩です。（勤務時間には 含みません）'}
        vals = [(hrs + brk, 'tidak mengurangi istirahat'), (max(a[1], b[1]) - min(a[0], b[0]), 'gabungan jam kerja'), (a[1] - a[0], f'jam kerja {ns[i]} saja'), (b[1] - b[0], f'jam kerja {ns[j]} saja'), (hrs + 1, 'salah hitung'), (max(1, hrs - 1), 'salah hitung')]
        ws = uniq([(f"{v}時間", f"{v} jam", y_ + '.') for v, y_ in vals], {f"{hrs}時間"})
        if len(ws) < 3: raise ValueError
        return item(R, f"{days[di_]}曜日に {ns[i]}さんと {ns[j]}さんが 一緒に 働く 時間は、休憩を 除いて 何時間 ですか。", fl, (f"{hrs}時間", f"{hrs} jam"), ws[:3], f"重なり {lo}:00〜{hi}:00" + ("（12〜13時は 休憩 −1）" if brk else '') + f" = {hrs}時間.")
    H[29] = f30

    # ===== F31 chat alasan: koreksi
    RS = [('風邪を ひいて いる', 'sedang flu'), ('仕事が 終わらない', 'kerjaan belum selesai'), ('子供が 熱を 出した', 'anaknya demam'), ('電車が 止まって いる', 'kereta berhenti'), ('友人が 国から 来る', 'teman datang'), ('親戚の 結婚式が ある', 'pernikahan kerabat')]
    def f31(R):
        a, b = R.sample(['山田', 'マリア', 'リン', 'ソン', '田村'], 2); ev = R.choice(['食事会', 'お祭り', '日本語の 授業', '飲み会']); r1, r2, r3, r4 = R.sample(RS, 4); t = R.choice([6, 7, 8])
        lines = [[a, f"明日の {ev}ですが、{r1[0]}ので 行けません。ごめんなさい。"], [b, f"そうですか。実は 私も {r2[0]}ので、{t}時ごろに 着きます。"], [a, f"あ、ごめんなさい。{r1[0]}と 言いましたが、それは 昨日の 話でした。今日 {r3[0]}ので、やはり 行けません。"], [b, "わかりました。みんなに 伝えて おきます。"]]
        ng = [(r1[0], r1[1], '昨日の 話. 訂正された.'), (r2[0], r2[1], f'{b}さんの 事情.'), (r4[0], r4[1], '書いて ない.')]
        return item(R, f"{a}さんが {ev}に 行けない 本当の 理由は 何ですか。", {'k': 'chat', 'lines': lines}, (r3[0], r3[1]), ng, f"訂正後の 理由: {r3[0]}.")
    H[30] = f31

    # ===== F32 kamar: 5 kamar, 4 syarat dari kalimat alami
    def f32(R):
        names = 'ABCDE'
        for _ in range(300):
            rm = [{'n': n, 'y': R.choice([45, 50, 55, 60, 65]), 'e': R.choice([3, 5, 8, 10, 15, 20]), 'p': R.choice(['可', '不可']), 'f': R.choice([1, 2, 3, 4, 5])} for n in names]
            preds = [(lambda r: r['y'] <= 55, '家賃は 月 5万5千円までに したい', lambda r: f"家賃 {r['y']},000円"), (lambda r: r['e'] <= 10, '通勤の ため、駅から 歩いて 10分 以内が いい', lambda r: f"駅から {r['e']}分"),
                     (lambda r: r['p'] == '可', '犬を 飼って いる', lambda r: 'ペット 不可'), (lambda r: r['f'] <= 2, '足が 悪く、階段が つらいので 2階 以下が 望ましい', lambda r: f"{r['f']}階")]
            val = [r for r in rm if all(p[0](r) for p in preds)]
            if len(val) == 1 and all(sum(1 for r in rm if p[0](r)) <= 3 for p in preds): break
        else: raise ValueError
        fl = {'k': 'table', 'c': 'teal', 'h': '賃貸物件 一覧', 'th': ['物件', '家賃', '駅から', 'ペット', '階'], 'rows': [[r['n'], f"{r['y']},000円", f"徒歩{r['e']}分", r['p'], f"{r['f']}階"] for r in rm]}
        ok = val[0]; wr = []
        for r in rm:
            if r is ok: continue
            bad = [p for p in preds if not p[0](r)][0]; wr.append((f"物件 {r['n']}", f"unit {r['n']}", f"「{bad[1][:10]}…」を 満たさない ({bad[2](r)})."))
        R.shuffle(wr); q = '部屋を 探して います。' + '。'.join(p[1] for p in preds) + '。どの 物件が いいですか。'
        return item(R, q, fl, (f"物件 {ok['n']}", f"unit {ok['n']}"), wr[:3], f"4つの 条件を すべて 満たすのは 物件 {ok['n']}.")
    H[31] = f32

    # ===== F33 kelas: libur nasional menggeser jadwal
    CLS = [('料理教室', '公民館 調理室'), ('書道教室', '公民館 1階'), ('英会話教室', '市民センター 2階'), ('ヨガ教室', '体育館')]
    def f33(R):
        nm, pl = R.choice(CLS); y = R.choice([2026, 2027]); mo = R.randint(1, 11); wd = R.randrange(7); nth = R.randint(1, 3); fee = R.choice([800, 1000, 1500]); k = R.choice([4, 5, 6]); d = nth_wd(y, mo, wd, nth)
        hol = R.random() < .5; hd = d if hol else d + dt.timedelta(R.choice([1, 2]) if False else R.randint(1, 3))
        extra = [hd] + ([dt.date(y, mo, 29)] if hd.month == mo and hd.day != 29 else [])
        fl = {'k': 'poster', 'c': R.choice(COL), 'h': nm, 'sub': f"{mo}月から 毎月 第{nth} {WJ[wd]}曜日 全{k}回", 'rows': [['場所', pl], ['受講料', f"1回 {fee}円"], ['休講', f"祝日（{dj(hd,False)}）は 休講と し、翌週の 同じ 曜日に 実施します。"], ['締切', f"{dj(d - dt.timedelta(10), False)}まで 電話で お申込み ください。"]]}
        act = d + dt.timedelta(7) if hol else d
        cand = [(d, 'tanggal biasa (tak dipindah)'), (d + dt.timedelta(7), 'digeser seminggu'), (d - dt.timedelta(7), 'seminggu sebelumnya'), (d + dt.timedelta(14), 'digeser dua minggu'), (nth_wd(y, mo, (wd + 1) % 7, nth), 'hari lain dalam pekan')]
        ws = uniq([(dj(v), di(v), y_ + '.') for v, y_ in cand], {dj(act)})
        if len(ws) < 3: raise ValueError
        return item(R, f"{y}年{mo}月の {nm}は、実際に 何日に 行われますか。", fl, (dj(act), di(act)), ws[:3], (f"第{nth} {WJ[wd]} = {dj(d)} は 祝日 → 翌週 {dj(act)}." if hol else f"第{nth} {WJ[wd]} = {dj(d)}（祝日は 別の 日）."))
    H[32] = f33

    # ===== F34 opini tidak langsung
    OPI = [('ラーメンを 音を 立てて 食べる こと', ['音を 立てる のは、おいしさを 伝える 作法だと 私は 考えて います。', '隣で 食事を して いる 人の 立場を 考えると、控えた ほうが 無難だと 思います。', '国に よって 習慣は 異なる ものですし、特に 意見は ありません。']),
           ('電車の 中で 電話を する こと', ['短い 通話なら、必要な 場合も あると 思います。', '周囲の 乗客に 迷惑を かける 行為なので、避ける べきだと 考えます。', '特に 気に なりません。人に よって 受け取り方が 違うからです。']),
           ('食べながら 歩く こと', ['外で 食べる 楽しさも ありますから、問題は ないと 思います。', '道を 汚す 恐れが あるので、立ち止まって 食べる べきだと 思います。', '時と 場所に よるので、どちらとも 言えません。']),
           ('友人の 家に おみやげを 持って 行く こと', ['気持ちが 伝わるので、持って 行く ほうが 好ましいです。', '相手に 気を 遣わせて しまうので、持って 行かない ほうが 良い と 考えます。', 'どちらでも 構いません。私は 気に しません。'])]
    OP4 = [('肯定的な 意見', 'pendapat positif'), ('否定的な 意見', 'pendapat negatif'), ('どちらとも 言えない', 'netral'), ('意見は 書かれて いない', 'tidak ada pendapat')]
    def f34(R):
        tp, tx = R.choice(OPI); ps = R.sample(['A', 'B', 'C', 'D', 'E'], 3); order = R.sample(range(3), 3); n = {'A': 'アヤ', 'B': 'ビル', 'C': 'チャン', 'D': 'ダリア', 'E': 'エミル'}
        fl = {'k': 'text', 'c': R.choice(COL), 'h': f"日本の マナー：{tp}", 'p': '\n'.join(f"【{p}】{n[p]}さん：{tx[o]}" for p, o in zip(ps, order))}
        k = R.randrange(3); typ = order[k]; ng = [OP4[i] + ('文の 内容と 一致しない.',) for i in range(4) if i != typ]
        return item(R, f"{n[ps[k]]}さんの 意見は どれに 当たりますか。", fl, OP4[typ], ng, f"{n[ps[k]]}さん → {OP4[typ][0]}.")
    H[33] = f34

    # ===== F35 pilah sampah: dua barang -> dua hari
    CAT = [('燃えるごみ', ['生ごみ', '紙くず']), ('びん・かん', ['びん', '缶']), ('古紙', ['新聞', '雑誌', 'ダンボール']), ('ペットボトル', ['ペットボトル']), ('プラスチック', ['食品トレー', 'ビニール袋'])]
    EXC = [('古い 油', 0, '＊古い 油は、紙や 布に しみこませて「燃えるごみ」に 出して ください。'), ('ペットボトルの キャップ', 4, '＊ペットボトルの キャップは 外して「プラスチック」に 出して ください。'), ('牛乳パック', 2, '＊牛乳パックは 洗って 開いて「古紙」に 出して ください。'), ('割れた コップ', 1, '＊割れた ガラスは 紙に 包んで「びん・かん」の 日に 出して ください。')]
    def f35(R):
        days = R.sample(range(5), 5); dn = lambda i: f"{WJ[days[i]]}曜日"; e1, e2 = R.sample(EXC, 2)
        fl = {'k': 'table', 'c': 'green', 'h': 'ごみの 分別と 収集日', 'th': ['区分', '収集日', '主な 品目'], 'rows': [[c[0], dn(i), '・'.join(c[1])] for i, c in enumerate(CAT)], 'note': e1[2] + '\n' + e2[2]}
        a, b = dn(e1[1]), dn(e2[1])
        if a == b: raise ValueError
        allw = [dn(i) for i in range(5)]; others = [w for w in allw if w not in (a, b)]
        cand = [(f"{b}と {a}", 'urutan terbalik'), (f"{a}と {others[0]}", 'barang kedua salah'), (f"{others[1]}と {b}", 'barang pertama salah'), (f"{others[0]}と {others[1]}", 'keduanya salah')]
        ws = uniq([(v, '-', y_ + '.') for v, y_ in cand], {f"{a}と {b}"})
        if len(ws) < 3: raise ValueError
        return item(R, f"{e1[0]}と {e2[0]}は、それぞれ 何曜日に 出しますか。（この 順番で）", fl, (f"{a}と {b}", f"{a} dan {b}"), ws[:3], f"{e1[0]} → {CAT[e1[1]][0]} → {a}、{e2[0]} → {CAT[e2[1]][0]} → {b}.")
    H[34] = f35

    # ===== F36 tarif listrik: bulanan
    def f36(R):
        for _ in range(60):
            cost = [[R.randint(30, 400) / 10, R.randint(30, 400) / 10] for _ in range(3)]
            if len({c[0] for c in cost}) == 3 and len({c[1] for c in cost}) == 3: break
        nm = ['縦型', 'ドラム式（ヒーター）', 'ドラム式（ヒートポンプ）']; row = R.randrange(2); lab = ['強', '弱'][row]; i = R.randrange(3); h = R.choice([1, 2, 3]); days = R.choice([20, 30])
        fl = {'k': 'table', 'c': 'orange', 'h': '洗濯乾燥機の 電気料金（1時間あたり）', 'th': ['', '①' + nm[0], '②' + nm[1], '③' + nm[2]], 'rows': [[f"{['強', '弱'][r]}モード"] + [f"{cost[k][r]}円" for k in range(3)] for r in range(2)], 'note': f'＊電気料金は 使用時間に 比例します。'}
        tot = round(cost[i][row] * h * days)
        wr = [(round(cost[i][row] * h), '1ヶ月ではなく 1日分'), (round(cost[i][1 - row] * h * days), 'mode lain'), (round(cost[(i + 1) % 3][row] * h * days), 'mesin lain'), (round(cost[i][row] * days), 'jam tidak dikalikan'), (round(cost[i][row] * h * (days + 10)), 'hari salah')]
        ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in wr], {yen(tot)})
        if len(ws) < 3: raise ValueError
        return item(R, f"{'①②③'[i]}の 洗濯乾燥機を {lab}モードで 1日 {h}時間、{days}日間 使うと、電気料金は いくらですか。", fl, (yen(tot), yeni(tot)), ws[:3], f"{cost[i][row]}円 × {h}時間 × {days}日 = {tot}円.")
    H[35] = f36

    # ===== F37 hari diskon: keranjang belanja
    CAT37 = [('お菓子', 'camilan'), ('一般食品', 'makanan umum'), ('ペット用品', 'perlengkapan hewan'), ('日用品', 'kebutuhan harian')]
    def f37(R):
        cats = R.sample(CAT37, 3); wd = R.randrange(7); ns = R.sample([1, 2, 3, 4], 3); spec = [(ns[0], cats[0], 20), (ns[1], cats[1], 20), (ns[2], None, 10)]
        fl = {'k': 'poster', 'c': 'red', 'h': f"毎週 {WJ[wd]}曜日は お得な 割引セール！", 'rows': [[f"毎月 第{n} {WJ[wd]}曜日", (c[0] + f"  {p // 10}割引") if c else '全商品 10%割引'] for n, c, p in spec], 'note': '＊割引は 1つの 商品に つき 1種類のみ（併用 不可）。'}
        for _ in range(60):
            d = dt.date(R.choice([2026, 2027]), R.randint(1, 12), R.randint(1, 28)); n = (d.day - 1) // 7 + 1
            if d.weekday() == wd and any(s[0] == n for s in spec): break
        else: raise ValueError
        c1, c2 = R.sample(cats + [c for c in CAT37 if c not in cats], 2); p1, p2 = R.choice([1000, 1500, 2000]), R.choice([500, 800, 1200]); s = [x for x in spec if x[0] == n][0]
        rate = lambda c: 10 if s[1] is None else (20 if s[1] == c else 0)
        tot = int(p1 * (1 - rate(c1) / 100) + p2 * (1 - rate(c2) / 100))
        wr = [(p1 + p2, 'tanpa diskon'), (int((p1 + p2) * .8), 'semua 2割'), (int((p1 + p2) * .9), 'semua 1割'), (int(p1 * .8 + p2 * .8) if rate(c1) == 20 else int(p1 * .8 + p2), 'diskon di barang yang salah'), (int(p1 + p2 * .8), 'diskon di barang kedua')]
        ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in wr], {yen(tot)})
        if len(ws) < 3: raise ValueError
        return item(R, f"{dj(d)}に {c1[0]} {p1:,}円と {c2[0]} {p2:,}円を 買います。合計は いくらですか。", fl, (yen(tot), yeni(tot)), ws[:3], f"{dj(d)} = 第{n} {WJ[wd]}曜日 → {c1[0]} {rate(c1)}%・{c2[0]} {rate(c2)}% 引き = {tot}円.")
    H[36] = f37

    # ===== F38 jual-beli: persen / selisih
    LST = [('炊飯器', '5.5合の ご飯を 炊く ことが できます', 'bisa memasak 5,5 gou', '10合の ご飯を 炊く ことが できます', 'bisa memasak 10 gou'), ('自転車', '大人が 乗れる 自転車です', 'sepeda dewasa', '子供だけが 乗れる 自転車です', 'hanya anak'), ('掃除機', '重さは 2.1kgで 軽いです', 'berat 2,1 kg', '重さは 4kgで 重いです', 'berat 4 kg')]
    def f38(R):
        it, szs, szid, szf, szfid = R.choice(LST); yr = R.randint(2016, 2024); orig = R.choice([20000, 30000, 40000, 50000]); price = R.choice([x for x in range(8000, orig, 1000) if x * 10 % orig == 0 and x != orig // 2]); uses = R.randint(3, 20)
        cond = R.choice([('傷や 汚れは ありません', 'tidak ada cacat'), ('少し 傷が あります', 'ada sedikit baret')])
        fl = {'k': 'text', 'c': 'red', 'h': f"【出品】{it}", 'p': f"{yr}年に 新品を {orig:,}円で 購入しました。{uses}回しか 使って いません。{cond[0]}。\n{szs}。\n出品価格： {price:,}円（送料は 別）。購入後の 返品は ご遠慮 ください。"}
        typ = R.choice(['pct', 'diff', 'stmt'])
        if typ == 'pct':
            pc = price * 100 // orig; vals = [(100 - pc, 'persentase diskon (bukan harga)'), (pc + 10, 'salah hitung'), (pc - 10, 'salah hitung'), (50, 'setengah')]
            ws = uniq([(f"{v}%", f"{v}%", y_ + '.') for v, y_ in vals if v > 0], {f"{pc}%"})
            if len(ws) < 3: raise ValueError
            return item(R, f"この 商品の 出品価格は、新品の 価格の 何パーセントですか。", fl, (f"{pc}%", f"{pc}%"), ws[:3], f"{price:,} ÷ {orig:,} = {pc}%.")
        if typ == 'diff':
            df = orig - price; vals = [(price, 'harga jual itu sendiri'), (df + 1000, 'salah hitung'), (df - 1000, 'salah hitung'), (orig, 'harga baru')]
            ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in vals], {yen(df)})
            if len(ws) < 3: raise ValueError
            return item(R, "新品で 買う 場合より、いくら 安く 買えますか。（送料は 考えません）", fl, (yen(df), yeni(df)), ws[:3], f"{orig:,} − {price:,} = {df:,}円.")
        okk = (cond[0], cond[1]); ng = [(f"{orig:,}円で 売って います", 'dijual harga baru', 'これは 新品の 購入価格.'), (f"{yr + 2}年に 買った ものです", 'dibeli tahun lain', f"{yr}年に 購入."), (szf, szfid, '説明と 違う.')]
        return item(R, "説明に 合って いる ものは どれですか。", fl, okk, ng, f"{cond[0]}.")
    H[37] = f38

    return H
