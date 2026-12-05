"""Keluarga dokkai tambahan (indeks 38+): menambah variasi pamflet & tipe pertanyaan supaya soal/jawaban tidak berulang."""
import datetime as dt, math

def build(g):
    item, dj, di, tc, wj = (g[k] for k in ('item', 'dj', 'di', 'tc', 'wj'))
    yen = lambda v: f"{v:,}円"; yeni = lambda v: f"{v:,} yen"
    def uniq(vals, avoid):
        out, seen = [], set(avoid)
        for v in vals:
            if v[0] not in seen: seen.add(v[0]); out.append(v)
        return out
    NM = ['山田', 'マリア', 'リン', 'ソン', '田村', 'ケン', 'アヤ', 'ビル', 'ダリア', 'チャン', '佐藤', 'ホン']
    X = []
    # ---- X1 chat: patungan makan (割り勘) dengan orang yang bayar lebih sedikit
    def x1(R):
        a, b, c, d = R.sample(NM, 4); s = R.choice([2000, 2500, 3000, 3500]); dd = R.choice([500, 800, 1000]); T = 4 * s - dd
        who = R.choice([b, c, d]); typ = R.choice(['x', 'y'])
        lines = [[a, f"昨日の 食事代は {T:,}円でした。私が 全部 先に 払いましたので、後で 渡して ください。"], [b, "ありがとうございます。四人で 同じ 金額に 分けますか。"], [a, f"{who}さんは お酒を 飲まなかったので、{who}さんだけ 少なく して、ほかの 三人は 同じ 金額に しましょう。"], [c, f"それなら、{who}さんは {dd:,}円 安く しましょう。"], [a, "はい。そう します。"]]
        if typ == 'x':
            ok = s - dd; ws = uniq([(yen(s), yeni(s), '飲まなかった 人は 安く なる.'), (yen(T // 4), yeni(T // 4), '単純に 4人で 割った 金額. 条件を 無視.'), (yen(s - 2 * dd), yeni(s - 2 * dd), f'{dd:,}円 だけ 安い.'), (yen(s + dd), yeni(s + dd), '高く なって いる.')], {yen(ok)})
            return item(R, f"{who}さんは {a}さんに いくら 渡しますか。", {'k': 'chat', 'lines': lines}, (yen(ok), yeni(ok)), ws[:3], f"他の 三人 {s:,}円、{who}さん {s:,} − {dd:,} = {ok:,}円.")
        o = [p for p in (b, c, d) if p != who][0]; ws = uniq([(yen(s - dd), yeni(s - dd), f'{who}さんの 金額.'), (yen(T // 4), yeni(T // 4), '単純に 4人で 割った 金額.'), (yen(s + dd), yeni(s + dd), '高く なって いる.'), (yen(T), yeni(T), '全体の 食事代.')], {yen(s)})
        return item(R, f"{o}さんは {a}さんに いくら 渡しますか。", {'k': 'chat', 'lines': lines}, (yen(s), yeni(s)), ws[:3], f"{who}さん以外は 同額: ({T:,} + {dd:,}) ÷ 4 = {s:,}円.")
    X.append(x1)
    # ---- X2 chat: pembagian barang bawaan dengan tukar & alihkan
    TH = [('お茶', 'teh'), ('肉', 'daging'), ('お皿', 'piring'), ('パン', 'roti'), ('果物', 'buah'), ('氷', 'es'), ('ごみ袋', 'kantong sampah'), ('飲み物', 'minuman')]
    def x2(R):
        a, b, c = R.sample(NM, 3); i1, i2, i3 = R.sample(TH, 3); ev = R.choice(['バーベキュー', 'お花見', 'パーティー'])
        lines = [[a, f"{ev}の 持ち物ですが、{a}が {i1[0]}、{b}さんが {i2[0]}、{c}さんが {i3[0]}を お願いします。"], [b, f"すみません、{i2[0]}は 重いので、{c}さんと かえて もらえませんか。"], [c, f"いいですよ。{b}さんが {i3[0]}、私が {i2[0]}ですね。"], [a, f"あ、{i1[0]}は やっぱり 私は 持てません。{c}さんに お願いできますか。代わりに 私は お金を 多く 出します。"], [c, "わかりました。"]]
        ok = f"{i2[0]}と {i1[0]}"; ws = uniq([(i3[0], i3[1], '最初の 担当. 交換で かわった.'), (i2[0], i2[1], f'{i1[0]}も 追加された.'), (f"{i3[0]}と {i1[0]}", 'ganti lalu tambah', '交換前の ものと 混ざって いる.'), (i1[0], i1[1], '追加分だけ.')], {ok})
        return item(R, f"最後に、{c}さんは 何を 持って 行きますか。", {'k': 'chat', 'lines': lines}, (ok, f"{i2[1]} dan {i1[1]}"), ws[:3], f"{i3[0]}→{i2[0]}に 交換、さらに {i1[0]}が 追加.")
    X.append(x2)
    # ---- X3 tarif parkir
    def x3(R):
        free = R.choice([20, 30, 60]); unit = R.choice([20, 30]); pw = R.choice([200, 300, 400]); ph = pw + R.choice([100, 200]); mx = R.choice([1200, 1500, 1800])
        fl = {'k': 'table', 'c': 'blue', 'h': '時間貸し 駐車場の 料金', 'th': ['', '平日', '土日・祝日'], 'rows': [['最初の 無料時間', f'{free}分', f'{free}分'], [f'料金（{unit}分ごと）', yen(pw), yen(ph)], ['最大料金（入庫から 24時間）', yen(mx), yen(mx + 300)]], 'note': '＊無料時間を 過ぎた あと、{u}分 未満の 端数も {u}分 として 計算します。'.replace('{u}', str(unit))}
        hol = R.choice([False, True]); stay = R.choice([45, 70, 95, 130, 170, 250, 400]) + R.choice([0, 5, 10, 15]); p = ph if hol else pw; cap = mx + 300 if hol else mx
        units = math.ceil(max(0, stay - free) / unit); fee = min(units * p, cap)
        vals = [(math.ceil(stay / unit) * p, '無料時間を 引いて いない'), (max(0, stay - free) // unit * p, '端数を 切り捨てて いる'), ((units * (pw if hol else ph)), '平日と 休日の 料金が 逆'), (units * p if units * p != fee else cap + p, '最大料金を 無視' if units * p != fee else '上限の 計算ミス'), (fee + p, '1回分 多い'), (max(0, fee - p), '1回分 少ない')]
        ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in vals], {yen(fee)})
        if len(ws) < 3 or fee == 0: raise ValueError
        h, m = divmod(stay, 60); dd = '土曜日' if hol else '水曜日'
        return item(R, f"{dd}に {h}時間{m}分 とめました。料金は いくらですか。", fl, (yen(fee), yeni(fee)), ws[:3], f"({stay} − {free}) ÷ {unit} → {units}回 × {p}円 = {units * p:,}円" + (f"、上限 {cap:,}円 → {fee:,}円." if units * p > cap else '.'))
    X.append(x3)
    # ---- X4 paket ponsel
    def x4(R):
        P = [(n, b, gb, ov) for n, b, gb, ov in [('ライト', 1500, 3, 800), ('スタンダード', 2800, 10, 500), ('たっぷり', 4200, 30, 300), ('無制限', 6000, 999, 0)] if True]
        P = R.sample(P, 3); u = R.choice([2, 4, 7, 12, 15, 24]); stu = R.random() < .5
        cost = lambda p: p[1] + max(0, math.ceil(u - p[2])) * p[3] - (500 if stu else 0)
        fl = {'k': 'table', 'c': 'green', 'h': 'スマホ 料金プラン', 'th': ['プラン', '月額', '含まれる データ量', '超過料金（1GBごと）'], 'rows': [[p[0], yen(p[1]), f'{p[2]}GB' if p[2] < 999 else '無制限', yen(p[3]) if p[3] else '―'] for p in P], 'note': '＊学生割引：月額から 500円 引きます（学生証の ご提示が 必要）。超過分は 1GB 未満も 1GBとして 計算します。'}
        cs = [cost(p) for p in P]
        if len(set(cs)) < 3 or cs.count(min(cs)) > 1: raise ValueError
        k = cs.index(min(cs)); ng = [(P[i][0], P[i][0], f"合計 {cs[i]:,}円 で 最安では ない.") for i in range(3) if i != k]
        ng.append(('どれも 同じ', 'semua sama', '金額は プランごとに ちがう.'))
        return item(R, f"毎月 {u}GB 使う {'学生' if stu else '社会人'}が いちばん 安く 使える プランは どれですか。", fl, (P[k][0], P[k][0]), ng, ' / '.join(f"{p[0]} {c:,}円" for p, c in zip(P, cs)) + '.')
    X.append(x4)
    # ---- X5 tarif kirim paket
    def x5(R):
        sz = [60, 80, 100, 120]; base = {60: 800, 80: 1000, 100: 1300, 120: 1600}; reg = [('同じ 県内', 0), ('近隣の 県', 200), ('遠方', 500)]
        fl = {'k': 'table', 'c': 'orange', 'h': '宅配便 料金表（税込）', 'th': ['サイズ', '同じ 県内', '近隣の 県', '遠方'], 'rows': [[f'{s}サイズ'] + [yen(base[s] + r[1]) for r in reg] for s in sz], 'note': '＊クール便（冷蔵・冷凍）は 1個ごとに 330円 加算。2個以上 同時に 送ると 全体から 10% 引き。'}
        s = R.choice(sz); r = R.choice(reg); n = R.choice([1, 2, 3]); cool = R.random() < .5; one = base[s] + r[1] + (330 if cool else 0); tot = one * n; tot = tot * 9 // 10 if n >= 2 else tot
        vals = [(one * n, '複数割引を 忘れた' if n >= 2 else '1個の 計算'), ((base[s] + r[1]) * n * (9 if n >= 2 else 10) // 10 + (330 if cool else 0), 'クール便料金を 1個分だけ 加算'), (((base[s] + r[1] + (330 if cool else 0)) * n) * 9 // 10 + 330 if n >= 2 else tot + 330, '加算の 二重計算'), (((base[s]) + (330 if cool else 0)) * n * (9 if n >= 2 else 10) // 10, '地域の 加算を 忘れた'), (tot - 100, '計算ミス')]
        ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in vals], {yen(tot)})
        if len(ws) < 3: raise ValueError
        nm = [x for x in reg if x == r][0][0]
        return item(R, f"{s}サイズの 荷物を {n}個、{nm}へ {'クール便で ' if cool else ''}同時に 送ります。料金は いくらですか。", fl, (yen(tot), yeni(tot)), ws[:3], f"1個 {one:,}円" + (f" × {n} = {one * n:,}円 → 10%引き = {tot:,}円." if n >= 2 else '.'))
    X.append(x5)
    # ---- X6 bus -> kereta, waktu tiba paling awal
    def x6(R):
        base = R.choice([7, 8, 9, 10]) * 60 + R.choice([0, 10, 20]); bus = [(base + 18 * i, base + 18 * i + 14) for i in range(5)]; walk = R.choice([3, 4, 5]); now = base + R.choice([1, 8, 20, 30, 41]); tr_ = [(base + 25 + 12 * i + R.choice([0, 3]), 0) for i in range(8)]; dur = R.choice([22, 28, 35])
        tr = [(a, a + dur) for a, _ in tr_]
        b = next((x for x in bus if x[0] >= now + walk), None)
        if not b: raise ValueError
        t = next((x for x in tr if x[0] >= b[1] + 5), None)
        if not t: raise ValueError
        fl = {'k': 'table', 'c': 'teal', 'h': 'バス・電車の 時刻表', 'th': ['', '発', '着'], 'rows': [['バス（家の前→駅前）' + str(i + 1) + '便', hm(x[0]), hm(x[1])] for i, x in enumerate(bus)] + [['電車（駅前→会社前）' + str(i + 1) + '本', hm(x[0]), hm(x[1])] for i, x in enumerate(tr)], 'note': ''}
        t_ = t[1]; wrong = []
        b2 = next((x for x in bus if x[0] >= now), None); t2 = next((x for x in tr if x[0] >= (b2[1] if b2 else 0)), None); t3 = next((x for x in tr if x[0] >= b[1]), None); t4 = next((x for x in tr if x[0] >= b[1] + 5 and x != t), None)
        cands = [(t2[1] if b2 and t2 else t_ + 12, '歩く 時間を 無視'), (t3[1] if t3 else t_ + 12, '乗りかえ 5分を 無視'), (t[1] + 12, '1本 あとの 電車'), (t[1] - 12, '1本 前の 電車'), (b[1], 'バスの 到着時刻')]
        ws = uniq([(hm(v), '', y_ + '.') for v, y_ in cands], {hm(t_)})
        if len(ws) < 3: raise ValueError
        ws = [(w[0], 'jam ' + w[0].replace(':', '.'), w[2]) for w in ws]
        return item(R, f"今 {hm(now)}です。家から バス停まで {walk}分 かかり、バスを おりてから 電車の 乗り場まで 乗りかえに 5分 かかります。会社前駅に いちばん 早く 着くのは 何時ですか。", fl, (hm(t_), 'jam ' + hm(t_).replace(':', '.')), ws[:3], f"バス {hm(b[0])}発 → {hm(b[1])}着 → +5分 → 電車 {hm(t[0])}発 → {hm(t_)}着.")
    hm = lambda m: tc(m // 60, m % 60)
    X.append(x6)
    # ---- X7 pilih kelas sesuai syarat (tabel 5 kelas)
    CL = ['ヨガ', '料理', '英会話', '絵', 'ピアノ', 'ダンス', '書道', '水泳']
    def x7(R):
        for _ in range(300):
            cs = R.sample(CL, 5); rows = [{'n': n, 'd': R.choice(['月', '火', '水', '木', '金', '土', '日']), 't': R.choice([10, 14, 18, 19]), 'y': R.choice([4000, 5000, 6000, 7000, 8000]), 'lv': R.choice(['初級', '中級'])} for n in cs]
            wk = R.choice([True, False]); mxp = R.choice([5000, 6000, 7000]); lv = R.choice(['初級', '中級']); tm = R.choice([18, 14])
            f = lambda r: ((r['d'] in '月火水木金') == wk) and r['y'] <= mxp and r['lv'] == lv and r['t'] >= tm
            ok = [r for r in rows if f(r)]
            if len(ok) == 1: break
        else: raise ValueError
        fl = {'k': 'table', 'c': 'purple', 'h': 'カルチャー教室 一覧', 'th': ['教室', '曜日', '開始', '月謝', 'レベル'], 'rows': [[r['n'], f"{r['d']}曜日", f"{r['t']}:00", yen(r['y']), r['lv']] for r in rows], 'note': ''}
        o = ok[0]
        def why(r):
            if (r['d'] in '月火水木金') != wk: return f"曜日が {'週末' if wk else '平日'}."
            if r['y'] > mxp: return f"月謝が {mxp:,}円を 超える."
            if r['lv'] != lv: return f"レベルが {r['lv']}."
            return f"開始が {tm}:00より 前."
        ng = [(r['n'], r['n'], why(r)) for r in rows if r is not o][:3]
        return item(R, f"{'平日' if wk else '土曜日か 日曜日'}の {tm}時 以降に 始まり、月謝が {mxp:,}円 以下で、{lv}の 教室を さがして います。どれが いいですか。", fl, (o['n'], o['n']), ng, f"{o['n']}だけが 全ての 条件に 合う.")
    X.append(x7)
    # ---- X8 jadwal断水 per lantai + pengecualian kamar
    def x8(R):
        st = R.choice([9, 10, 13]); ts = [(st, st + 2), (st + 2, st + 4), (st + 4, st + 6)]; d = dt.date(R.choice([2026, 2027]), R.randint(1, 12), R.randint(1, 25)); rm = R.choice([203, 305, 402, 508])
        fl = {'k': 'text', 'c': 'blue', 'h': f'断水の お知らせ（{dj(d)}）', 'p': f"水道管の 工事の ため、{dj(d)}に 断水いたします。\n時間は 階ごとに 異なります。\n・1〜2階：{ts[0][0]}:00〜{ts[0][1]}:00\n・3〜4階：{ts[1][0]}:00〜{ts[1][1]}:00\n・5階：{ts[2][0]}:00〜{ts[2][1]}:00\nなお、{rm}号室は 先に 配管を 点検する ため、上の 時間より 2時間 早く 始まり、時間は 同じ 長さです。"}
        fl_ = int(str(rm)[0]); idx = 0 if fl_ <= 2 else (1 if fl_ <= 4 else 2); a, b = ts[idx]; ok = f"{a - 2}:00〜{b - 2}:00"
        ws = uniq([(f"{a}:00〜{b}:00", '', '階ごとの 通常時間. 特別な 部屋は 2時間 早い.'), (f"{ts[(idx + 1) % 3][0]}:00〜{ts[(idx + 1) % 3][1]}:00", '', '別の 階の 時間.'), (f"{a - 2}:00〜{a}:00", '', '開始だけ 早く して 長さを 変えて いる.'), (f"{a - 1}:00〜{b - 1}:00", '', '1時間だけ 早い.')], {ok})
        ws = [(w[0], w[0], w[2]) for w in ws]
        return item(R, f"{rm}号室の 断水は 何時から 何時までですか。", fl, (ok, ok), ws[:3], f"{fl_}階 = {a}:00〜{b}:00 の 2時間 前 → {ok}.")
    X.append(x8)
    # ---- X9 tanggal kedaluwarsa setelah dibuka
    def x9(R):
        pr = R.choice([('ヨーグルト', 'yoghurt'), ('ジャム', 'selai'), ('牛乳', 'susu'), ('豆腐', 'tahu'), ('ソース', 'saus')]); mk = dt.date(R.choice([2026, 2027]), R.randint(1, 10), R.randint(1, 20)); sh = R.choice([10, 14, 21, 30]); op = R.choice([2, 3, 5, 7])
        fl = {'k': 'text', 'c': 'green', 'h': f'{pr[0]}の 保存について', 'p': f"製造日：{dj(mk, False)}\n賞味期限：製造日から {sh}日後まで（未開封の 場合）\n開封後は 冷蔵庫で 保存し、開封した 日から {op}日以内に お召し上がり ください。\nなお、期限の 日付が 先に 来る 方に したがって ください。"}
        exp = mk + dt.timedelta(sh); k = R.randint(1, sh - 1) if sh > 1 else 1; o = mk + dt.timedelta(k); lim = min(exp, o + dt.timedelta(op))
        if exp == o + dt.timedelta(op): raise ValueError
        ws = uniq([(dj(exp, False), di(exp), '未開封の 場合の 期限.'), (dj(o + dt.timedelta(op), False), di(o + dt.timedelta(op)), '開封後の 期限だけ 見た.'), (dj(o + dt.timedelta(op) + dt.timedelta(1), False), '', '開封日を 含めて 数えた 日の 計算ミス.'), (dj(exp - dt.timedelta(1), False), '', '1日 早い.')], {dj(lim, False)})
        ws = [(w[0], w[1] or w[0], w[2]) for w in ws]
        return item(R, f"{dj(o, False)}に 開封しました。いつまでに 食べれば よいですか。", fl, (dj(lim, False), di(lim)), ws[:3], f"未開封の 期限 {dj(exp, False)}、開封後 {dj(o + dt.timedelta(op), False)} → 早い 方 {dj(lim, False)}.")
    X.append(x9)
    # ---- X10 email jumlah peserta berubah + biaya
    def x10(R):
        a = R.choice(NM); n0 = R.randint(8, 14); add = R.randint(1, 4); canc = R.randint(1, 3); fee = R.choice([1500, 2000, 2500, 3000]); kid = R.choice([1000, 1500])
        kids0 = R.randint(1, 3); d = dt.date(R.choice([2026, 2027]), R.randint(1, 12), R.randint(1, 20)); d2 = d + dt.timedelta(R.randint(3, 8))
        p = f"各位\n\n{dj(d)}の 懇親会の 件ですが、最初の 申込みは 大人 {n0}名、子供 {kids0}名でした。\n（追記）{dj(d2)}までに、大人 {add}名が 追加で 参加を 希望され、大人 {canc}名が 不参加と なりました。\n会費は 大人 {yen(fee)}、子供 {yen(kid)}です。"
        ad = n0 + add - canc; tot = ad * fee + kids0 * kid
        vals = [((n0 + add) * fee + kids0 * kid, '不参加を 引いて いない'), ((n0 - canc) * fee + kids0 * kid, '追加を 足して いない'), (ad * fee, '子供の 会費を 入れて いない'), (ad * fee + kids0 * fee, '子供も 大人料金'), (n0 * fee + kids0 * kid, '最初の 数のまま')]
        ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in vals], {yen(tot)})
        if len(ws) < 3: raise ValueError
        return item(R, '最終的な 会費の 合計は いくらですか。', {'k': 'mail', 'hdr': [['件名', '【ご連絡】懇親会の 参加人数と 会費'], ['差出人', f'{a} 事務局'], ['日付', dj(d2 - dt.timedelta(1))]], 'p': p}, (yen(tot), yeni(tot)), ws[:3], f"大人 {n0}+{add}−{canc} = {ad}名 × {fee:,} + 子供 {kids0}名 × {kid:,} = {tot:,}円.")
    X.append(x10)
    # ---- X11 daftar belanja dengan koreksi
    GOOD = [('牛乳', 'susu', 180), ('たまご', 'telur', 230), ('パン', 'roti', 150), ('りんご', 'apel', 120), ('とうふ', 'tahu', 90), ('ヨーグルト', 'yoghurt', 140)]
    def x11(R):
        a, b = R.sample(NM, 2); g = R.sample(GOOD, 3); q = [R.randint(1, 3) for _ in g]; ch = R.randrange(3); newq = q[ch] + R.choice([1, 2]); cut = (ch + 1) % 3
        lines = [[a, f"スーパーで {g[0][0]}を {q[0]}個、{g[1][0]}を {q[1]}個、{g[2][0]}を {q[2]}個 買って きて ください。"], [b, f"{g[0][0]}は {g[0][2]}円、{g[1][0]}は {g[1][2]}円、{g[2][0]}は {g[2][2]}円ですね。"], [a, f"あ、{g[ch][0]}は {newq}個に して ください。それと、{g[cut][0]}は まだ あるので 買わなくて いいです。"], [b, "わかりました。"]]
        fin = [newq if i == ch else (0 if i == cut else q[i]) for i in range(3)]; tot = sum(f * x[2] for f, x in zip(fin, g))
        vals = [(sum(a_ * x[2] for a_, x in zip(q, g)), '変更前の 注文'), (sum((newq if i == ch else q[i]) * x[2] for i, x in enumerate(g)), '買わなくて いい ものを 含めた'), (sum((0 if i == cut else q[i]) * x[2] for i, x in enumerate(g)), '個数の 変更を 忘れた'), (tot + g[cut][2], '1個 多い')]
        ws = uniq([(yen(v), yeni(v), y_ + '.') for v, y_ in vals], {yen(tot)})
        if len(ws) < 3: raise ValueError
        return item(R, f"{b}さんが 支払う 金額は いくらですか。", {'k': 'chat', 'lines': lines}, (yen(tot), yeni(tot)), ws[:3], ' + '.join(f"{x[2]}×{f}" for f, x in zip(fin, g) if f) + f" = {tot:,}円.")
    X.append(x11)
    # ---- X12 cuaca: hiking/olahraga dengan curah hujan & suhu minimum
    def x12(R):
        for _ in range(300):
            d0 = dt.date(R.choice([2026, 2027]), R.randint(1, 12), R.randint(1, 20)); days = [d0 + dt.timedelta(i) for i in range(6)]
            W = [(R.choice([0, 10, 20, 30, 50, 70, 90]), R.randint(2, 14), R.randint(14, 30)) for _ in days]
            pr, lo, hi, wkd = R.choice([(30, 5, 25, None), (20, 8, 28, 'we'), (30, 10, 26, 'wd')])
            ok = lambda i: W[i][0] <= pr and W[i][1] >= lo and W[i][2] <= hi and (wkd is None or (wkd == 'we') == (days[i].weekday() >= 5))
            v = [i for i in range(6) if ok(i)]
            if len(v) == 1: break
        else: raise ValueError
        fl = {'k': 'table', 'c': 'blue', 'h': '週間 予報（山の ふもと）', 'th': ['日付', '降水確率', '最低気温', '最高気温'], 'rows': [[dj(d), f"{w[0]}%", f"{w[1]}度", f"{w[2]}度"] for d, w in zip(days, W)], 'note': ''}
        i = v[0]; ng = []
        for k, (d, w) in enumerate(zip(days, W)):
            if k == i: continue
            ng.append((dj(d), di(d), f"降水確率 {w[0]}%." if w[0] > pr else (f"最低気温 {w[1]}度で 低い." if w[1] < lo else (f"最高気温 {w[2]}度で 高い." if w[2] > hi else '曜日の 条件が 合わない.'))))
        R.shuffle(ng); wd = {None: '', 'we': '土日の どちらかで、', 'wd': '平日で、'}[wkd]
        return item(R, f"山登りに 行く 日は、{wd}降水確率が {pr}% 以下、最低気温が {lo}度 以上、最高気温が {hi}度 以下の 日に します。いつに しますか。", fl, (dj(days[i]), di(days[i])), ng[:3], f"{dj(days[i])}だけ 全部の 条件に 合う.")
    X.append(x12)
    # ---- X13 sewa kamar versi lain: luas, usia gedung, arah, lantai
    def x13(R):
        for _ in range(400):
            rm = [{'n': n, 'a': R.choice([18, 20, 22, 25, 28, 32]), 'y': R.choice([3, 8, 12, 20, 30]), 'f': R.choice(['南', '東', '西', '北']), 'k': R.choice([1, 2, 3, 4, 5, 6]), 'e': R.choice(['あり', 'なし'])} for n in 'ABCDE']
            P = [(lambda r: r['a'] >= 22, '広さは 22㎡ 以上'), (lambda r: r['y'] <= 12, '築12年 以内'), (lambda r: r['f'] in '南東', '日当たりの ために、南か 東向き'), (lambda r: r['e'] == 'あり', 'エレベーターが ある')]
            sel = R.sample(P, 3); v = [r for r in rm if all(p[0](r) for p in sel)]
            if len(v) == 1: break
        else: raise ValueError
        fl = {'k': 'table', 'c': 'teal', 'h': '賃貸物件 比較表', 'th': ['物件', '広さ', '築年数', '向き', '階', 'エレベーター'], 'rows': [[r['n'], f"{r['a']}㎡", f"{r['y']}年", f"{r['f']}向き", f"{r['k']}階", r['e']] for r in rm], 'note': ''}
        o = v[0]
        def why(r):
            for p in sel:
                if not p[0](r): return f"「{p[1]}」に 合わない."
        return item(R, f"部屋を 探して います。{'、'.join(p[1] for p in sel)}、という 条件です。どの 物件が いいですか。", fl, (o['n'], o['n']), [(r['n'], r['n'], why(r)) for r in rm if r is not o][:3], f"{o['n']}だけ 条件に 全部 合う.")
    X.append(x13)
    return X
