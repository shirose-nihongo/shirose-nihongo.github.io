"""Keluarga soal tambahan (F16–F32) untuk gen_v2.py — tema & tipe soal baru mengikuti dokkai.pptx:
kupon, ulasan (口コミ), resep, aturan fasilitas, flyer acara, memo, tiket kereta, papan jadwal, stiker diskon, profil, jenis email,
hadiah, cuaca, flyer batas beli, shift kerja, chat alasan, iklan kamar + paragraf opini. Dipanggil: gen_more.build(globals())."""
import datetime as dt, itertools

def build(g):
    item, dj, di, tc, tj, ti, wj, WJ, WI, BI, COL, PARA = (g[k] for k in ('item', 'dj', 'di', 'tc', 'tj', 'ti', 'wj', 'WJ', 'WI', 'BI', 'COL', 'PARA'))
    yen = lambda v: f"{v:,}円"
    yeni = lambda v: f"{v:,} yen"
    def tail(d): return d + dt.timedelta(0)
    def rdate(R, a=2026, b=2027): return dt.date(R.choice([a, b]), R.randint(1, 12), R.randint(1, 25))
    def hm(m): return tc(m // 60, m % 60)

    # ---------------- F16 kupon
    SHOP16 = [('ドリンクバー', 'drink bar', 'ロイヤルゲスト'), ('ケーキセット', 'paket kue', 'カフェ ひまわり'), ('ラーメン', 'ramen', 'らーめん 一番'), ('食べ放題', 'all you can eat', 'やきにく たろう')]
    def f16(R):
        it, itid, shop = R.choice(SHOP16); base = R.choice([400, 500, 600, 800, 1000]); d = rdate(R); mode = R.choice(['kids', 'cond'])
        h1, h2 = R.choice([(11, 21), (10, 20), (11, 22)])
        if mode == 'kids':
            na, nk = R.choice([(1, 2), (2, 1), (2, 2), (1, 3)]); tot = na * base // 2
            fl = {'k': 'poster', 'c': R.choice(COL), 'h': shop, 'big': f'{it}\nおとな 半額 ・ おこさま 無料', 'p': f'・こちらの クーポンを 注文の ときに 見せて ください。\n・{it}のみの ご利用は できません。\n・{it}は 1人 {base}円です。\n・有効期限：{d.year}年{d.month}月{d.day}日まで'}
            q = f"おとな {na}人と こども {nk}人で {it}を つかいます。この クーポンを 使うと、いくら はらいますか。"
            wr = [(na * base + nk * base, 'tanpa kupon'), (na * base, 'dewasa dihitung penuh (tidak dipotong setengah)'), ((na + nk) * base // 2, 'anak ikut setengah harga (padahal gratis)'), (nk * base // 2, 'yang dibayar anak, bukan dewasa'), (na * base // 2 + nk * base, 'anak dihitung penuh')]
            ws = []; seen = {tot}
            for v, y in wr:
                if v not in seen: seen.add(v); ws.append((v, y))
            if len(ws) < 3: raise ValueError
            return item(R, q, fl, (yen(tot), yeni(tot)), [(yen(v), yeni(v), y + '.') for v, y in ws[:3]], f"おとな 半額（{na}人 × {base // 2}円）、おこさま 無料 = {tot}円.")
        fl = {'k': 'poster', 'c': R.choice(COL), 'h': shop, 'big': f'{it} 20%OFF クーポン', 'p': f'・利用できるのは {h1}:00〜{h2}:00 です。（朝は 使えません）\n・ほかの クーポンと いっしょには 使えません。\n・注文の ときに 店員さんに 見せて ください。\n・有効期限：{dj(d)}まで'}
        late = dt.timedelta(1)
        ok = (f"{dj(d)}の {h1 + 2}時に 店で 注文する とき 見せる", f'tanggal terakhir, jam {h1+2}, ditunjukkan saat pesan')
        ng = [(f"{dj(d + late, False)}の {h1 + 2}時に 見せる", f'sehari setelah kedaluwarsa', '有効期限は あとの 日では ありません: lewat sehari setelah batas.'),
              (f"{dj(d - late)}の {h1 - 2}時に 見せる", f'jam {h1-2}', f'{h1}:00 sebelum itu tidak bisa dipakai.'),
              (f"ほかの クーポンと いっしょに {dj(d - late)}の {h1 + 1}時に 使う", 'dipakai bersama kupon lain', 'tidak boleh dipakai bersama kupon lain.')]
        return item(R, "この クーポンを つかえるのは どれですか。", fl, ok, ng, f"期限内（{dj(d)}まで）、{h1}:00〜{h2}:00、ほかの クーポンなし、注文の ときに 見せる.")

    # ---------------- F17 ulasan (口コミ)
    PL17 = [('富士山 旅行', [('ロープウェイに のった', 'naik kereta gantung'), ('ボートに のった', 'naik perahu'), ('温泉に 入った', 'berendam air panas'), ('湖の そばの レストランで 食事した', 'makan di restoran tepi danau')],
             [('人が 多かった', 'ramai'), ('食事の とき、時間が かかった', 'makan lama'), ('天気が 悪くて、富士山が 見えなかった', 'cuaca buruk, Fuji tak terlihat'), ('駅から 遠かった', 'jauh dari stasiun')]),
            ('動物園', [('ぞうに えさを あげた', 'memberi makan gajah'), ('パンダを 見た', 'melihat panda'), ('こうえんで お弁当を 食べた', 'makan bento di taman'), ('小さい 動物に さわった', 'menyentuh hewan kecil')],
             [('入場料が 高かった', 'tiket mahal'), ('ごはんを 食べる ところが 少なかった', 'tempat makan sedikit'), ('雨で 動物が あまり 見られなかった', 'hujan, hewan jarang terlihat'), ('トイレが きたなかった', 'toilet kotor')]),
            ('温泉 旅館', [('露天風呂に ゆっくり 入った', 'berendam di onsen terbuka'), ('部屋で 夕食を 食べた', 'makan malam di kamar'), ('近くの 美術館に 行った', 'ke museum dekat'), ('夜に 散歩した', 'jalan malam')],
             [('へやが 少し さむかった', 'kamar agak dingin'), ('夕食の 時間が 早かった', 'makan malam terlalu awal'), ('お金が 思ったより かかった', 'biaya lebih dari perkiraan'), ('バスが 少なくて 不便だった', 'bus sedikit, tak praktis')])]
    def f17(R):
        pl, goods, bads = R.choice(PL17); a, b = R.sample(['あやさん', 'さじさん', 'ミナさん', 'ケンさん', 'リサさん'], 2)
        g1, g2 = R.sample(goods, 2); b1, b2 = R.sample(bads, 2); s1, s2 = R.choice([3, 4, 5]), R.choice([2, 3, 4]); star = lambda n: '★' * n + '☆' * (5 - n)
        mk = lambda nm, gd, bd, s: f"【{nm}】{star(s)}\n{gd[0]}。とても よかったです。でも、{bd[0]}です。" if False else f"【{nm}】{star(s)}\n{gd[0]}ので、とても たのしかったです。ただ、{bd[0]}のは ざんねんでした。"
        fl = {'k': 'text', 'p': f"{pl}の 口コミ\n\n{mk(a, g1, b1, s1)}\n\n{mk(b, g2, b2, s2)}".replace('ので、とても', '。とても')}
        who, gd, bd, o_gd, o_bd = (b, g2, b2, g1, b1) if R.random() < .5 else (a, g1, b1, g2, b2)
        if R.random() < .5:
            q = f"{who}の ざんねんだった ことは 何ですか。"
            ok = (bd[0], bd[1]); ng = [(o_bd[0], o_bd[1], 'ini keluhan reviewer LAIN.'), (gd[0], gd[1], 'ini hal yang BAGUS menurut reviewer ini.'), (o_gd[0], o_gd[1], 'hal bagus reviewer lain.')]
            return item(R, q, fl, ok, ng, f"「ただ、{bd[0]}のは ざんねん」.")
        q = f"{who}が よかった ことは 何ですか。"
        ok = (gd[0], gd[1]); ng = [(bd[0], bd[1], 'ini hal yang disesalkan reviewer ini.'), (o_gd[0], o_gd[1], 'hal bagus reviewer LAIN.'), (o_bd[0], o_bd[1], 'keluhan reviewer lain.')]
        return item(R, q, fl, ok, ng, f"よかった こと = {gd[0]}.")

    # ---------------- F18 resep (urutan langkah)
    REC = [('ソースやきそば', ['フタを はがして、ソースと かやくを 取り出す', 'かやくを めんの 上に あける', 'おゆを 入れて、フタを して ３分 待つ', 'おゆを すてる', 'ソースを かけて、よく まぜる', 'ふりかけを かけて できあがり']),
           ('カップラーメン', ['フタを 半分 あける', 'かやくを 入れる', 'おゆを 線まで 入れる', 'フタを して ３分 待つ', 'フタを あけて、よく まぜる']),
           ('みそしる', ['なべに 水と だしを 入れる', '野菜を 切って なべに 入れる', '火を つけて ５分 にる', '火を 止める', 'みそを とかして 入れる']),
           ('たまごやき', ['たまごを ボウルに 割る', '砂糖と しおを 入れる', 'よく まぜる', 'フライパンに 油を ひく', 'たまごを 少しずつ 入れて、まく']),
           ('おにぎり', ['ごはんを たく', 'ごはんを 少し さます', '手に 水と 塩を つける', 'ごはんを 手に のせて、まんなかに 具を 入れる', '三角に にぎる', 'のりを まく']),
           ('カレーライス', ['野菜と 肉を 切る', '油で 肉と 野菜を いためる', '水を 入れて ２０分 にる', '火を 止めて、ルーを 入れる', 'もう一度 火を つけて ５分 にる', 'ごはんに かける']),
           ('お茶づけ', ['ごはんを おちゃわんに 入れる', 'お茶漬けの もとを かける', 'おゆを ３００ml そそぐ', '１分 待つ']),
           ('サンドイッチ', ['パンを うすく 切る', 'パンに バターを ぬる', 'ハムと 野菜を のせる', 'もう 1まいの パンを のせる', '半分に 切る'])]
    def f18(R):
        nm, st = R.choice(REC); i = R.randrange(len(st) - 1)
        fl = {'k': 'text', 'c': 'green', 'h': f'{nm}の つくりかた', 'p': '\n'.join(f"{'①②③④⑤⑥'[k]} {s}" for k, s in enumerate(st))}
        cands = []
        ok = st[i + 1]; ng = []
        if i >= 1: ng.append((st[i - 1], 'langkah sebelumnya', f'ini langkah SEBELUM 「{st[i][:8]}」.'))
        if i + 2 < len(st): ng.append((st[i + 2], 'langkah berikutnya lagi', 'ini langkah setelah langkah selanjutnya (melompat).'))
        pool = [s for k, s in enumerate(st) if k not in (i - 1, i, i + 1, i + 2)]
        R.shuffle(pool)
        while len(ng) < 3 and pool: ng.append((pool.pop(), 'langkah lain', 'urutannya tidak begitu.'))
        if len(ng) < 3: raise ValueError
        return item(R, f"「{st[i]}」の あと、何を しますか。", fl, (ok, 'langkah berikutnya'), [(a, b, c) for a, b, c in ng[:3]], f"{'①②③④⑤⑥'[i]}の つぎは {'①②③④⑤⑥'[i+1]}.")

    # ---------------- F19 aturan fasilitas
    RULE = [('こうえんを つかう 方へ', 'ごみ', "公園に いる とき、ごみは どう しますか。", ('もって かえる', 'dibawa pulang'), [('ごみばこに すてる', 'dibuang ke tempat sampah', 'aturan: ごみは 持ち帰る.'), ('その ままに して おく', 'dibiarkan', 'dilarang.'), ('となりの 人に わたす', 'diberikan ke orang lain', 'tidak disebut.')], ['ごみは、持ち帰りましょう。', '花や 木を 大切に しましょう。', 'こうえんの せつびを きずつけないで ください。', '花火や たき火は やめましょう。']),
            ('図書館の ルール', '本', "かりた 本を 返す とき、どう しますか。", ('カウンターに 返す', 'dikembalikan ke konter'), [('本だなに もどす', 'dikembalikan ke rak', 'jangan taruh di rak sendiri.'), ('つぎの 人に わたす', 'diberikan ke orang lain', 'dilarang.'), ('あした まで もって いる', 'disimpan dulu', 'harus dikembalikan tepat waktu.')], ['しずかに して ください。', '本は カウンターに 返して ください。（本だなに もどさないで ください）', '飲み物は 持ち込めません。', '電話は 外で して ください。']),
            ('プールの ルール', '入る まえ', "プールに 入る まえに、何を しますか。", ('シャワーを あびる', 'mandi dulu'), [('ごはんを 食べる', 'makan', 'dilarang makan sebelum berenang? tidak disebut.'), ('うんどうを して 汗を かく', 'olahraga', 'tidak ada aturan itu.'), ('そのまま 入る', 'langsung masuk', 'harus mandi dulu.')], ['入る まえに シャワーを あびて ください。', '走らないで ください。', 'ぼうしを かぶって ください。', 'かぎは ロッカーに 入れて ください。']),
            ('ゴミ集積所の ルール', '時間', "ごみは、いつ 出しますか。", ('当日の 朝', 'pagi hari pengambilan'), [('前の 日の 夜', 'malam sebelumnya', 'dilarang (gagak).'), ('いつでも', 'kapan saja', 'ada batas waktu.'), ('夜 １０時 すぎ', 'lewat jam 10 malam', 'tidak boleh.')], ['ごみは 当日の 朝 ８時までに 出して ください。', '前の 日の 夜は 出さないで ください。', 'ごみ ぶくろに 名前を 書いて ください。', 'びんと かんは 洗って ください。']),
            ('アパートの ルール', '夜', "夜 １０時ごろ、何を して いいですか。", ('しずかに テレビを 見る', 'menonton TV pelan'), [('大きい 音で 音楽を きく', 'musik keras', 'dilarang malam hari.'), ('洗濯機を つかう', 'mencuci dengan mesin', 'dilarang.'), ('ともだちを 呼んで パーティー', 'pesta dengan teman', 'dilarang.')], ['夜 １０時から 朝 ７時までは、大きい 音を 出さないで ください。', '洗濯機は 夜 １０時から 朝 ７時まで 使えません。', 'ペットは かえません。', '自転車は 決まった ところに おいて ください。']),
            ('駐輪場の ルール', '自転車', "自転車は どこに おきますか。", ('駐輪場の 白い 線の 中', 'di dalam garis putih tempat parkir'), [('入口の 前', 'depan pintu masuk', 'dilarang (menghalangi).'), ('かいだんの 下', 'di bawah tangga', 'dilarang.'), ('どこでも いい', 'di mana saja', 'ada tempat yang ditentukan.')], ['自転車は 白い 線の 中に とめて ください。', '入口の 前に とめないで ください。', '１か月 以上 使わない 自転車は 名前を 書いて ください。', '夜は カギを かけて ください。']),
            ('教室の ルール', '携帯電話', "授業の あいだ、けいたい電話は どう しますか。", ('マナーモードに して かばんに 入れる', 'silent & masuk tas'), [('机の 上に おいて おく', 'ditaruh di meja', 'harus disimpan.'), ('電話の ときは 教室で 話す', 'bicara di kelas', 'harus di luar.'), ('音を 大きく する', 'volume besar', 'dilarang.')], ['けいたい電話は マナーモードに して、かばんに 入れて ください。', '電話は 教室の 外で して ください。', '食べ物は 食べないで ください。', 'おくれた ときは 後ろの ドアから 入って ください。'])]
    def f19(R):
        t, _, q, ok, ng, rules = R.choice(RULE)
        fl = {'k': 'text', 'h': t, 'p': '\n'.join('◆ ' + r for r in rules), 'c': R.choice(COL)}
        R.shuffle(ng)
        return item(R, q, fl, ok, ng, "お願いの なかに 書いて ある.")

    # ---------------- F20 flyer acara
    EV20 = [('交流バーベキュー', '駐車場', 'きょうしつ', 'kelas'), ('フリーマーケット', '森の カフェの 前', '駅の 地下', 'bawah stasiun'), ('なつまつり', 'こうえんの 広場', '小学校の たいいくかん', 'gimnasium SD'),
            ('にほんご スピーチ大会', '市民センター', '図書館の ホール', 'aula perpustakaan'), ('そうじ ボランティア', '川の ちかく', '市役所の 前', 'depan balai kota'), ('かぞくの うんどうかい', '小学校の グラウンド', '小学校の たいいくかん', 'gimnasium SD')]
    def f20(R):
        nm, pl, rain, rainid = R.choice(EV20); d = rdate(R); st = R.choice([(10, 0), (11, 0), (13, 0), (14, 0)]); rec = (st[0] - 1, 30); fee_a = R.choice([500, 800, 1000, 1200]); fee_k = fee_a // 2
        rows = [['日時', f"{dj(d)} {tc(*st)}〜"], ['受付', f"{tc(*rec)}から"], ['場所', pl], ['雨の とき', f'{rain}で します'], ['料金', f"おとな {fee_a}円 ／ 小学生 {fee_k}円 ／ ３さい 以下 無料"], ['もちもの', 'おはし、のみもの']]
        fl = {'k': 'poster', 'c': R.choice(COL), 'h': nm, 'big': 'みなさん、いっしょに どうぞ！', 'th': None, 'rows': rows}
        typ = R.choice(['rain', 'fee', 'rec'])
        if typ == 'rain':
            other = [x for x in ['市役所', '駅の 前', 'こうえんの 入口', '学校の 前'] if x not in (pl, rain)]
            ng = [(pl, 'lokasi biasa', 'itu tempat cuaca cerah.'), ('中止に なります', 'dibatalkan', 'tidak dibatalkan; pindah tempat.'), (R.choice(other) + 'で します', 'tempat lain', 'tidak tertulis.')]
            return item(R, f"{nm}の 日に 雨が ふったら、どこで しますか。", fl, (f"{rain}で します", rainid), ng, f"雨の とき: {rain}.")
        if typ == 'rec':
            ng = [(f"{tc(*st)}から", 'jam mulai acara', 'itu jam acara dimulai, bukan pendaftaran.'), (f"{tc(st[0] - 2, 30)}から", '1 jam lebih awal', 'tidak tertulis.'), (f"{tc(st[0] + 1, 0)}から", 'jam setelah mulai', 'acara sudah mulai.')]
            return item(R, f"{nm}の 受付は 何時からですか。", fl, (f"{tc(*rec)}から", f"mulai {ti(*rec)}"), ng, f"受付: {tc(*rec)}から.")
        na, nk, n3 = R.choice([(2, 2, 1), (1, 3, 1), (2, 1, 2), (3, 2, 1)]); tot = na * fee_a + nk * fee_k
        wr = [(na * fee_a + nk * fee_a + 0, 'semua dihitung dewasa'), (na * fee_a + nk * fee_k + n3 * fee_k, 'balita ikut dihitung harga anak'), (na * fee_a, 'anak tidak dihitung'), ((na + nk + n3) * fee_a, 'semua dewasa termasuk balita')]
        ws = []; seen = {tot}
        for v, y in wr:
            if v not in seen: seen.add(v); ws.append((v, y))
        if len(ws) < 3: raise ValueError
        return item(R, f"おとな {na}人、小学生 {nk}人、２さいの こども {n3}人で さんかします。いくらですか。", fl, (yen(tot), yeni(tot)), [(yen(v), yeni(v), y + '.') for v, y in ws[:3]], f"{na}×{fee_a} + {nk}×{fee_k} = {tot}円（３さい 以下は 無料）.")

    # ---------------- F21 memo
    def f21(R):
        who, to = R.sample(['西村', '木村', '山口', '田島', '中川'], 2); t1 = R.choice([(7, 0), (9, 30), (13, 0), (14, 0)]); t2 = (t1[0] + R.choice([1, 2]), 30)
        reasons = [('パン屋の 人と 用事が あります', 'ada urusan dengan orang toko roti'), ('病院に 行きます', 'pergi ke rumah sakit'), ('銀行に 行きます', 'pergi ke bank'), ('ほかの 会社で 会議が あります', 'rapat di perusahaan lain')]
        acts = [('すぐ 連絡して ください', 'segera hubungi saya'), ('名前を 聞いて、メモを おいて ください', 'tanyakan nama & tinggalkan catatan'), ('会議室で 待って もらって ください', 'minta menunggu di ruang rapat'), ('山田さんに 頼んで ください', 'minta tolong Yamada')]
        r = R.choice(reasons); a = R.choice(acts); cond = R.choice([('ほかの 会社から お客さまが 来たら', 'jika ada tamu dari perusahaan lain', 'tamu'), ('お客さまから 電話が あったら', 'jika ada telepon dari tamu', 'telepon')])
        fl = {'k': 'text', 'c': 'green', 'p': f"{to}さん、\n\n私は {tj(*t1)}から {tj(*t2)}まで 会社に いません。{r[0]}。\n{cond[0]}、{a[0]}。\n\n{who}"}
        others = [x for x in acts if x != a]; R.shuffle(others)
        ng = [(r[0].replace('ます', 'ます'), r[1], 'itu ALASAN ia tidak di kantor, bukan yang harus dilakukan.'), (others[0][0], others[0][1], 'bukan instruksi yang ditulis.'), (others[1][0], others[1][1], 'bukan instruksi yang ditulis.')]
        return item(R, f"{who}さんが いない とき、{cond[2] if cond[2]=='tamu' else 'お客さまから 電話が あったら'}、{to}さんは 何を しますか。".replace('tamu、', 'お客さまが 来たら、'), fl, (a[0], a[1]), ng, f"「{cond[0]}、{a[0]}」.")

    # ---------------- F22 tiket kereta
    ST = [('東京', '新大阪', 150, 'Tokyo → Shin-Osaka'), ('東京', '仙台', 95, 'Tokyo → Sendai'), ('名古屋', '博多', 190, 'Nagoya → Hakata'), ('新大阪', '広島', 80, 'Shin-Osaka → Hiroshima')]
    def f22(R):
        a, b, dur, _ = R.choice(ST); d = rdate(R); dep = R.choice([(6, 0), (7, 30), (9, 0), (11, 15), (13, 0), (15, 30), (18, 0)]); arr = dep[0] * 60 + dep[1] + dur; buy = d - dt.timedelta(R.randint(10, 40))
        car, seat = R.randint(3, 15), R.choice(['A', 'B', 'C', 'D', 'E']) + str(R.randint(1, 20)); price = R.choice([10500, 13320, 14720, 8900, 9600])
        fl = {'k': 'table', 'c': 'green', 'h': '新幹線 乗車券・指定席券', 'th': ['区間', f'{a} → {b}'],
              'rows': [['乗車日', dj(d)], ['発 ／ 着', f"{tc(*dep)} 発 ／ {hm(arr)} 着"], ['座席', f"{car}号車 {seat}"], ['ねだん', yen(price)], ['発売日', dj(buy, False)]], 'note': f'{b}では 乗りかえが できます。'}
        typ = R.choice(['dep', 'arr', 'car'])
        if typ == 'dep':
            ng = [(tj(arr // 60, arr % 60), f'jam tiba', 'itu jam TIBA (着).'), (tj(*divmod(dep[0] * 60 + dep[1] - 30, 60)), '30 menit lebih awal', 'tidak tertulis.'), (f"{buy.month}月{buy.day}日", 'tanggal pembelian', 'itu tanggal pembelian tiket (発売日), bukan jam.')]
            return item(R, "新幹線は 何時に しゅっぱつ しますか。", fl, (tj(*dep), f"berangkat {ti(*dep)}"), ng, f"{tc(*dep)} 発.")
        if typ == 'arr':
            ng = [(tj(*dep), 'jam berangkat', 'itu jam BERANGKAT (発).'), (tj((arr + 30) // 60, (arr + 30) % 60), '30 menit lebih lambat', 'tidak tertulis.'), (tj(arr // 60 - 1, arr % 60), '1 jam lebih awal', 'tidak tertulis.')]
            if len({x[0] for x in ng} | {tj(arr // 60, arr % 60)}) < 4: raise ValueError
            return item(R, f"{b}に 着くのは 何時ですか。", fl, (tj(arr // 60, arr % 60), f"tiba {ti(arr//60, arr%60)}"), ng, f"{hm(arr)} 着.")
        ng = [(f"{car + 1}号車", 'gerbong +1', 'bukan gerbong yang tertulis.'), (f"{seat}号車"[:0] + f"{int(seat[1:])}号車", 'nomor kursi dibaca gerbong', 'angka kursi bukan nomor gerbong.'), (f"{car - 1}号車", 'gerbong -1', 'bukan gerbong yang tertulis.')]
        if len({x[0] for x in ng} | {f'{car}号車'}) < 4: raise ValueError
        return item(R, "この 切符の 座席は 何号車ですか。", fl, (f"{car}号車", f"gerbong {car}"), ng, f"座席: {car}号車 {seat}.")

    # ---------------- F23 papan jadwal
    DEST = ['新青森', '仙台', '郡山', '秋田', '盛岡', '山形', '新潟', '長野']
    def f23(R):
        base = R.choice([(10, 44), (11, 0), (8, 30), (17, 10)]); cur = base[0] * 60 + base[1]; ds = R.sample(DEST, 4); rows = []; info = []
        for i, d in enumerate(ds):
            late = R.choice([0, 0, 5, 10, 15]) if i else R.choice([5, 10]); nb = R.randint(1, 12)
            rows.append([hm(cur), d, f"{R.randint(11, 23)}番線", '定刻' if not late else f"{late}分 おくれ"]); info.append((cur, d, late)); cur += R.choice([6, 8, 10, 12])
        fl = {'k': 'table', 'c': 'teal', 'h': '東北・山形・秋田 新幹線', 'th': ['時刻', '行き先', 'のりば', 'いま'], 'rows': rows}
        i = R.randrange(4)
        if R.random() < .5 and info[i][2]:
            t, d, late = info[i]; real = t + late
            ng = [(hm(t), 'jam di jadwal', 'itu jam jadwal; kereta terlambat.'), (hm(t + late * 2), 'terlambat dua kali lipat', 'keterlambatan tertulis jelas.'), (hm(info[(i + 1) % 4][0]), 'jam kereta berikut', 'itu jam kereta lain.')]
            if len({x[0] for x in ng} | {hm(real)}) < 4: raise ValueError
            return item(R, f"{hm(t)}の {d}行きは、実際に 何時に しゅっぱつ しますか。", fl, (hm(real), f"{ti(real//60, real%60)}"), ng, f"{hm(t)} + {late}分 おくれ = {hm(real)}.")
        j = i; ban = rows[j][2]; others = [r[2] for k, r in enumerate(rows) if k != j]
        if ban in others or len(set(others)) < 3: raise ValueError
        return item(R, f"「{rows[j][1]}」へ 行く 電車は 何番線ですか。", fl, (ban, ban), [(o, o, 'itu peron kereta tujuan lain.') for o in others], f"{rows[j][1]} → {ban}.")

    # ---------------- F24 stiker diskon
    FOOD = [('お弁当', 'bento'), ('おすし', 'sushi'), ('サラダ', 'salad'), ('サンドイッチ', 'sandwich'), ('てんぷら', 'tempura')]
    def f24(R):
        f, _ = R.choice(FOOD); p = R.choice([320, 400, 500, 580, 640, 780]); t1 = R.choice([17, 18]); var = R.choice(['two', 'one'])
        if var == 'two':
            lbl = f"{f}\n定価 {p}円\n\n【シール】{t1 - 1}時まで ２割引、{t1 - 1}時から 半額"
            h = R.choice([t1 - 3, t1 - 2, t1, t1 + 1]); price = int(p * .8) if h < t1 - 1 else p // 2
            wr = [(p, 'harga normal'), (p // 2 if h < t1 - 1 else int(p * .8), 'aturan diskon tertukar'), (p - 20, 'dikurangi 20 yen'), (p - 100, 'dikurangi 100 yen'), (int(p * .2), 'yang dibayar hanya 20%')]
            q = f"午後{h - 12}時に この {f}を 買います。いくら ですか。"
        else:
            cut = R.choice([100, 150]); lbl = f"{f}\n定価 {p}円\n\n【シール】{cut}円 引き\n＊さらに 夜 {t1 + 1}時から 半額（シールの 値段から）"
            h = R.choice([t1 - 2, t1 + 2]); price = p - cut if h < t1 + 1 else (p - cut) // 2
            wr = [(p, 'harga normal'), (p // 2, 'setengah dari harga normal (salah dasar)'), (p - cut, 'tanpa diskon tambahan' if h >= t1 + 1 else 'diskon dobel'), ((p - cut) // 2 if h < t1 + 1 else p - cut, 'aturan jam salah'), (p - cut * 2, 'diskon dua kali')]
            q = f"午後{h - 12}時に この {f}を 買います。いくら ですか。"
        ws = []; seen = {price}
        for v, y in wr:
            if v not in seen and v > 0: seen.add(v); ws.append((v, y))
        if len(ws) < 3: raise ValueError
        return item(R, q, {'k': 'label', 'p': lbl, 'c': 'red'}, (yen(price), yeni(price)), [(yen(v), yeni(v), y + '.') for v, y in ws[:3]], f"{h}時の 値段 = {price}円.")

    # ---------------- F25 profil
    COUNTRY = [('インド', 'India'), ('タイ', 'Thailand'), ('ネパール', 'Nepal'), ('ベトナム', 'Vietnam'), ('インドネシア', 'Indonesia'), ('フィリピン', 'Filipina')]
    HOB = [('本を 読むこと', 'membaca buku'), ('写真を とること', 'memotret'), ('手紙を 書くこと', 'menulis surat'), ('料理を 作ること', 'memasak'), ('サッカーを すること', 'bermain bola'), ('歌を うたうこと', 'bernyanyi'), ('食べ歩きを すること', 'jalan-jalan kuliner')]
    JOB = [('レストランで 働くこと', 'bekerja di restoran'), ('工場で 働くこと', 'bekerja di pabrik'), ('学校で 勉強すること', 'belajar di sekolah'), ('スーパーで 働くこと', 'bekerja di supermarket')]
    FOODS = [('カレー', 'kari'), ('すし', 'sushi'), ('ラーメン', 'ramen'), ('てんぷら', 'tempura')]
    def f25(R):
        nm = R.choice(['あかね', 'クマ', 'タロウ', 'ミナ', 'ソン', 'マヤ']); c, cid = R.choice(COUNTRY); h, fr = R.sample(HOB, 2); job = R.choice(JOB); fd = R.choice(FOODS); n = R.randint(1, 5)
        js = job[0].replace('働くこと', '働いて います').replace('勉強すること', '勉強して います')
        fl = {'k': 'text', 'c': 'purple', 'h': f'{nm}（プロフィール）', 'p': f"{c}から 来ました。日本に {n}年 住んで います。\n今は {js}。\n好きな たべものは {fd[0]}です。\nともだちの しゅみは {fr[0]}です。わたしの しゅみは {h[0]}です。\nよろしく おねがいします。"}
        ng = [(fr[0], fr[1], 'itu hobi TEMAN-nya.'), (job[0], job[1], 'itu pekerjaannya, bukan hobi.'), (f"{fd[0]}を 食べること", f'makan {fd[1]}', 'itu makanan favorit, bukan hobi.')]
        return item(R, f"{nm}さんの しゅみは 何ですか。", fl, (h[0], h[1]), ng, f"「わたしの しゅみは {h[0]}」.")

    # ---------------- F26 jenis email
    MT = [('お礼の メール', 'email terima kasih'), ('さそいの メール', 'email ajakan'), ('おわびの メール', 'email permintaan maaf'), ('お願いの メール', 'email permohonan'),
          ('変更の メール', 'email perubahan'), ('質問の メール', 'email pertanyaan'), ('お祝いの メール', 'email ucapan selamat')]
    def f26(R):
        a, b = R.sample(['田中', '山田', 'リン', 'アン', '佐藤', 'ミラ'], 2); typ = R.randrange(7); d = rdate(R)
        body = [
         f"{b}さんの おかげで、先週の 引っこしが 無事に おわりました。とても 助かりました。\nこんど お礼に 食事を ごちそうします。\nまた 何か あったら、おねがいします。",
         f"{dj(d)}の 夜、家で 小さい パーティーを します。\nよかったら 来て ください。ともだちも 来ます。\n来られる 人は 返事を ください。",
         f"きのうは 会議に おくれて、すみませんでした。\n電車が 止まって いて、連絡も できませんでした。\nつぎは 気を つけます。",
         f"{dj(d)}までに、この 書類を 見て ください。\n直す ところが あったら、教えて ください。\nお忙しい ところ、すみません。よろしく おねがいします。",
         f"{dj(d)}の 会議は、３時から ４時に 変わりました。\n場所は 同じです。\n都合が 悪い 人は、ご連絡ください。",
         f"来月から、そちらの 教室で 日本語を 習いたいです。\n教室の 場所と 料金を 教えて ください。\nお返事を おまちして います。",
         f"ご結婚、おめでとうございます！\nおふたりの しあわせを いのって います。\nこんど、おいわいを 持って 行きます。"][typ]
        fl = {'k': 'mail', 'hdr': [['件名', R.choice(['ごれんらく', 'メールです', 'おしらせ'])], ['差出人', f'{a}'], ['あて先', f'{b}さん']], 'p': body}
        ng = [(MT[i][0], MT[i][1], 'isi email tidak cocok dengan jenis ini (hanya ada kalimat yang mirip).') for i in R.sample([k for k in range(7) if k != typ], 3)]
        return item(R, "これは 何の メールですか。", fl, MT[typ], ng, f"{MT[typ][0]}: {body.splitlines()[0][:12]}…")

    # ---------------- F27 siapa memberi apa
    GIF = [('スマホケース', 'case HP'), ('キーホルダー', 'gantungan kunci'), ('花', 'bunga'), ('くつした', 'kaus kaki'), ('マフラー', 'syal'), ('チョコレート', 'cokelat'), ('本', 'buku')]
    def f27(R):
        nm = R.choice(['アウリヤ', 'ミナ', 'ホン']); fr = R.sample(['プーさん', 'ムギさん', 'ケンさん', 'ララさん'], 3); gf = R.sample(GIF, 3); place = R.choice(['カラオケ', 'レストラン', '友だちの うち'])
        fl = {'k': 'text', 'c': 'blue', 'h': f'{nm}さんの 書きこみ（２２時間前）', 'p': f"みなさん、誕生日の メッセージを ありがとうございました！\n私は ３０さいに なりました。誕生日の 夜は、{fr[0]}と {fr[1]}と {fr[2]}と いっしょに {place}へ 行きました。\n{fr[0]}は {gf[0][0]}、{fr[1]}は {gf[1][0]}、{fr[2]}は {gf[2][0]}を くれました。\nケーキは お店からの サービスでした。ありがとう！"}
        k = R.randrange(3); ng = [(gf[j][0], gf[j][1], f"ini hadiah dari {fr[j]}.") for j in range(3) if j != k] + [('ケーキ', 'kue', 'kue adalah servis dari toko, bukan hadiah teman.')]
        return item(R, f"{fr[k]}は {nm}さんに 何を あげましたか。", fl, (gf[k][0], gf[k][1]), ng, f"{fr[k]}は {gf[k][0]}.")

    # ---------------- F28 ramalan cuaca
    def f28(R):
        rule = R.choice(['laundry', 'picnic'])
        for _ in range(60):
            d0 = rdate(R); days = [d0 + dt.timedelta(i) for i in range(7)]; W = [(R.choice(['晴れ', '晴れ', 'くもり', '雨']), R.randint(8, 30), R.choice(['弱い', '強い'])) for _ in days]
            ok = (lambda w: w[0] == '晴れ' and w[2] == '弱い') if rule == 'laundry' else (lambda w: w[0] != '雨' and w[1] >= 20)
            val = [i for i, w in enumerate(W) if ok(w)]
            if len(val) == 1: break
        else: raise ValueError
        fl = {'k': 'table', 'c': 'blue', 'h': '一週間の 天気', 'th': ['日', '天気', '気温', '風'], 'rows': [[dj(d), w[0], f"{w[1]}度", w[2]] for d, w in zip(days, W)]}
        rl = '洗濯物を 外に ほしたい です。「晴れ」で 風が 「弱い」日に します。' if rule == 'laundry' else 'こうえんで ピクニックを します。雨では なくて、気温が ２０度 以上の 日に します。'
        i = val[0]; wrongs = []
        for k, (d, w) in enumerate(zip(days, W)):
            if k == i: continue
            why = ('天気が ' + w[0] + 'です.' if w[0] != '晴れ' else '風が 強いです.') if rule == 'laundry' else ('雨です.' if w[0] == '雨' else f'気温が {w[1]}度で 低いです.')
            wrongs.append((dj(d), di(d), why))
        R.shuffle(wrongs)
        return item(R, f"{rl}いつに しますか。", fl, (dj(days[i]), di(days[i])), wrongs[:3], f"{dj(days[i])}だけ 条件に 合う.")

    # ---------------- F29 flyer batas beli
    GD = [('たまご（１パック）', 'telur', 150, 240), ('牛乳（１本）', 'susu', 130, 200), ('食パン（１ふくろ）', 'roti tawar', 100, 170), ('トマト（１こ）', 'tomat', 60, 100), ('とうふ（１丁）', 'tahu', 50, 90)]
    def f29(R):
        it, itid, sp, np_ = R.choice(GD); lim = R.choice([1, 2, 3]); n = lim + R.randint(1, 2)
        fl = {'k': 'poster', 'c': 'red', 'h': '大 特売', 'big': f'{it}\n特価 {sp}円', 'p': f'お一人様 {lim}こ まで。（それ以上は ふだんの ねだん {np_}円です。）\n＊１日だけ！ 午前 ９時〜午後 ８時', 'rows': []}
        tot = lim * sp + (n - lim) * np_
        wr = [(n * sp, f'semua {n} dihitung harga spesial'), (n * np_, 'semua harga biasa'), (lim * sp, f'hanya {lim} pertama (sisanya lupa dihitung)'), (lim * sp + (n - lim) * sp // 2, 'sisa dihitung setengah')]
        ws = []; seen = {tot}
        for v, y in wr:
            if v not in seen: seen.add(v); ws.append((v, y))
        if len(ws) < 3: raise ValueError
        return item(R, f"{it.split('（')[0]}を {n}こ 買います。いくらですか。", fl, (yen(tot), yeni(tot)), [(yen(v), yeni(v), y + '.') for v, y in ws[:3]], f"{lim}こ × {sp}円 + {n - lim}こ × {np_}円 = {tot}円.")

    # ---------------- F30 shift kerja
    CELL = [('9:00〜13:00', 9, 13), ('13:00〜18:00', 13, 18), ('9:00〜18:00', 9, 18), ('休み', 0, 0)]
    def f30(R):
        for _ in range(80):
            ns = R.sample(['木村', '山口', '田島', 'リン', 'アン', '中川'], 4); days = ['月', '火', '水', '木', '金']
            grid = [[R.choice(CELL) for _ in days] for _ in ns]; di_ = R.randrange(5); h = R.choice([10, 15, 17]); val = [i for i in range(4) if grid[i][di_][1] <= h < grid[i][di_][2]]
            if len(val) == 1: break
        else: raise ValueError
        fl = {'k': 'table', 'c': 'orange', 'h': 'アルバイトの シフト', 'th': [''] + [f'{d}曜日' for d in days], 'rows': [[ns[i]] + [c[0] for c in grid[i]] for i in range(4)]}
        ok = ns[val[0]]; wr = []
        for i in range(4):
            if i == val[0]: continue
            c = grid[i][di_]; wr.append((ns[i], ns[i], f"{days[di_]}曜日は {c[0]} で、{h}時には いません." if c[1] else f"{days[di_]}曜日は 休みです."))
        return item(R, f"{days[di_]}曜日の 午{'前' if h < 12 else '後'}{h if h < 13 else h - 12}時に はたらいて いる 人は だれですか。", fl, (ok, ok), wr, f"{ok}: {grid[val[0]][di_][0]}.")

    # ---------------- F31 chat alasan
    RS = [('かぜを ひいて いる', 'sedang flu'), ('仕事が おわらない', 'kerjaan belum selesai'), ('子どもが 熱を 出した', 'anaknya demam'), ('電車が 止まって いる', 'kereta berhenti'), ('友だちが 国から 来る', 'teman datang dari luar negeri')]
    def f31(R):
        a, b = R.sample(['山田', 'マリア', 'リン', 'ソン', '田村'], 2); ev = R.choice(['食事会', 'おまつり', '日本語の 授業', '飲み会']); r1, r2 = R.sample(RS, 2); t = R.choice([6, 7, 8])
        lines = [[a, f"あしたの {ev}ですが、{r1[0]}ので 行けません。ごめんなさい。"], [b, f"そうですか。大事に して ください。私は {r2[0]}ので、{t}時ごろに 着きます。"], [a, "わかりました。みんなに 言って おきます。"], [b, "おねがいします。"]]
        pool = [x for x in RS if x not in (r1, r2)]; R.shuffle(pool)
        ng = [(r2[0], r2[1], f'itu alasan {b} terlambat.'), (pool[0][0], pool[0][1], 'tidak disebut.'), (pool[1][0], pool[1][1], 'tidak disebut.')]
        return item(R, f"{a}さんは どうして {ev}に 行けませんか。", {'k': 'chat', 'lines': lines}, (r1[0], r1[1]), [(x[0] + 'から', x[1], x[2]) if False else x for x in ng], f"{a}: 「{r1[0]}ので 行けません」.")

    # ---------------- F32 iklan kamar
    def f32(R):
        for _ in range(200):
            names = 'ABCD'; rm = [{'n': n, 'y': R.choice([40, 45, 50, 55, 60, 65]), 'e': R.choice([3, 5, 8, 10, 15, 20]), 'p': R.choice(['ペット OK', 'ペット ×']), 'f': R.choice([1, 2, 3, 4, 5])} for n in names]
            preds = [('y', lambda r: r['y'] <= 55, '家賃が ５５,０００円 以下', lambda r: f"家賃が {r['y']},０００円"), ('e', lambda r: r['e'] <= 10, '駅から 歩いて １０分 以内', lambda r: f"駅から {r['e']}分"),
                     ('p', lambda r: r['p'] == 'ペット OK', 'ペットが かえる', lambda r: 'ペット ×'), ('f', lambda r: r['f'] <= 2, '２階 以下', lambda r: f"{r['f']}階")]
            for combo in itertools.combinations(preds, 3):
                val = [r for r in rm if all(p[1](r) for p in combo)]
                if len(val) == 1 and all(sum(1 for r in rm if p[1](r)) < 4 for p in combo): break
            else: continue
            break
        else: raise ValueError
        fl = {'k': 'table', 'c': 'teal', 'h': 'へやさがし', 'th': ['へや', '家賃', '駅から', 'ペット', '階'], 'rows': [[r['n'], f"{r['y']},０００円", f"歩いて {r['e']}分", r['p'], f"{r['f']}階"] for r in rm]}
        ok = val[0]; wr = []
        for r in rm:
            if r is ok: continue
            bad = [p for p in combo if not p[1](r)][0]; wr.append((f"へや {r['n']}", f"kamar {r['n']}", f"{bad[2]} tidak terpenuhi ({bad[3](r)})."))
        q = "つぎの 条件に 合う へやは どれですか。\n" + '・'.join(p[2] for p in combo)
        return item(R, q.replace('\n', ' '), fl, (f"へや {ok['n']}", f"kamar {ok['n']}"), wr, f"３つの 条件に 合うのは へや {ok['n']}だけ.")

    # ---------------- paragraf opini tambahan
    PARA.extend([
     ("日本人は お風呂が 大好きで、毎日 お湯に 入る 習慣を 持って います。そこで 問題に なるのが、かぜを ひいた ときは お風呂に 入って いいのか どうかと いう ことです。昔は 「かぜを ひいたら 入らないほうが いい」と 言われて いましたが、今は 熱が 高くなければ、少し ぬるい お湯に 入っても いいと 考える 医者が 多いです。",
      "かぜを ひいた ときの お風呂に ついて、この 文は 何と 言って いますか。", ("熱が 高くなければ、入っても いい 場合が ある", 'jika demam tidak tinggi, boleh mandi'),
      [("かぜの ときは、絶対に 入っては いけない", 'tidak boleh sama sekali', 'itu pendapat LAMA.'), ("熱が 高い ときが 入ったほうが いい", 'saat demam tinggi justru mandi', 'demam tinggi tidak dianjurkan.'), ("熱が なくても、入らないほうが いい", 'tak demam pun jangan mandi', 'tidak benar.')], "今は 熱が 高くなければ 入っても いい と 考える 医者が 多い."),
     ("私は 毎朝 自転車で 駅まで 行って います。バスで 行くと ２００円 かかりますが、自転車なら 無料です。それに、運動にも なります。でも、雨の 日は 自転車に 乗れませんから、バスに 乗ります。先週は 雨が 多くて、バスに ３回 乗りました。",
      "先週、この 人は いくら バスに 使いましたか。", ("６００円", '600 yen'),
      [("２００円", '200 yen', 'itu tarif sekali jalan.'), ("無料", 'gratis', 'itu tarif sepeda.'), ("１,０００円", '1.000 yen', 'naik bus 3 kali saja = 600 yen.')], "３回 × ２００円 = ６００円."),
     ("日本では、スーパーの レジで 「ふくろは いりますか」と 聞かれる ことが あります。ふくろは 有料で、１まい ３円から ５円です。自分の エコバッグを 持って 行くと、ふくろ代が かかりません。",
      "ふくろ代が かからないのは どんな ときですか。", ("エコバッグを 持って 行った とき", 'saat membawa tas belanja sendiri'),
      [("ふくろを ２まい 買った とき", 'membeli 2 kantong', 'kantong tetap berbayar.'), ("店員さんに 聞かれなかった とき", 'saat tidak ditanya kasir', 'tidak ditanya pun tetap berbayar kalau pakai kantong toko.'), ("３円の ふくろを 買った とき", 'membeli kantong 3 yen', 'itu tetap bayar.')], "自分の エコバッグなら ふくろ代が かからない."),
     ("アンさんは 日本語を 勉強して います。毎日 ３０分 テレビを 見て、言葉を メモします。でも、ドラマは 早くて むずかしいので、今は ニュースだけを 見て います。ニュースの ほうが ゆっくり 話すからです。",
      "アンさんは どうして ニュースを 見て いますか。", ("ゆっくり 話すので、聞き取りやすい から", 'bicara pelan jadi mudah dipahami'),
      [("ドラマが きらいな から", 'tidak suka drama', 'drama hanya terlalu cepat.'), ("毎日 ３０分 しか 見られない から", 'hanya 30 menit', '30 menit adalah waktu belajarnya.'), ("言葉を メモしなくて いい から", 'tidak perlu mencatat', 'ia tetap mencatat kata.')], "ニュースの ほうが ゆっくり 話す."),
     ("会社の 近くの レストランは、昼の ２時に 閉まります。でも、毎週 金曜日だけ ４時まで 開いて います。ですから、遅く 昼ごはんを 食べたい 人は、金曜日に 行く ほうが いいです。",
      "遅く 昼ごはんを 食べたい 人は いつ 行く ほうが いいですか。", ("金曜日", 'Jumat'),
      [("毎日", 'setiap hari', 'hari biasa tutup jam 2.'), ("月曜日", 'Senin', 'tutup jam 2.'), ("土曜日", 'Sabtu', 'tidak disebut.')], "金曜日だけ ４時まで 開いて いる."),
     ("子どもの ころ、私は 野菜が きらいでした。でも、母が 毎日 小さく 切って、スープに 入れて くれました。今は 野菜が 大好きです。母に とても 感謝して います。",
      "この 人は 今 野菜に ついて どう 思って いますか。", ("大好きです", 'sangat suka'),
      [("きらいです", 'tidak suka', 'itu masa kecil.'), ("母に すすめられた ので 食べます", 'makan karena disuruh ibu', 'sekarang suka sendiri.'), ("スープの 野菜だけ 好きです", 'hanya suka sayur di sup', 'sekarang suka sayur secara umum.')], "今は 野菜が 大好き."),
     ("先月、はじめて 温泉に 行きました。お湯が あつすぎて、最初は 入れませんでした。でも、だんだん なれて、気持ちが よく なりました。そのあと、冷たい ジュースを 飲んで、とても おいしかったです。",
      "温泉に 入って、この 人は どう 思いましたか。", ("最初は あつかったが、だんだん なれて よかった", 'awalnya panas, lama-lama nyaman'),
      [("ずっと あつくて いやだった", 'panas dan tak enak terus', 'akhirnya merasa nyaman.'), ("冷たくて 気持ちが 悪かった", 'dingin dan tak enak', 'yang dingin adalah jus.'), ("ジュースが まずかった", 'jus tidak enak', 'jus enak.')], "だんだん なれて 気持ちが よく なった."),
     ("日本人は 働きすぎだと よく 言われますが、日本人の 生活は だんだん 変わって います。今では 自分の ために 時間を 使いたいと 思う 人が ふえました。カルチャーセンターでは、英語・スポーツ・料理などを 習えます。いろいろな 人が 通うので、新しい 友だちが できる ことも 人気の 理由です。",
      "どうして カルチャーセンターは 人気ですか。", ("新しい 友だちが できる から", 'bisa punya teman baru'),
      [("仕事が 早く おわる から", 'kerja cepat selesai', 'tidak disebut.'), ("料理しか 習えない から", 'hanya bisa belajar masak', 'ada banyak pilihan.'), ("日本人が 働きすぎ だから", 'orang Jepang kerja berlebihan', 'itu latar belakang, bukan alasan populer.')], "新しい 友だちが できる ことも 人気の 理由."),
     ("みなさんは 毎年、一年の もくひょうを 決めますか。私は 今年、小さい もくひょうを 立てました。毎日 日本語の 新聞を 一つ 読む ことです。むずかしい 日も ありますが、まだ 続けて います。来月からは 友だちと 感想を 話し合う つもりです。",
      "来月から、この 人は 何を する つもりですか。", ("友だちと 感想を 話し合う", 'berbagi kesan dengan teman'),
      [("毎日 新聞を 読みはじめる", 'mulai baca koran tiap hari', 'itu sudah dilakukan sekarang.'), ("もくひょうを 決める", 'menentukan target', 'sudah ditentukan.'), ("新聞を 読むのを やめる", 'berhenti membaca', 'masih melanjutkan.')], "来月からは 友だちと 感想を 話し合う."),
     ("今年の もくひょうは、ボランティアを する ことです。私は ピアノが 弾けるので、音楽の ボランティアを やって みようと 思います。小さい 病院に 行って、歌ったり 弾いたり します。来週から 参加する 予定です。",
      "どうして 音楽の ボランティアが いいと 思って いますか。", ("ピアノが 弾ける から", 'karena bisa main piano'),
      [("歌が きらい だから", 'tidak suka menyanyi', 'tidak disebut.'), ("病院が 家に 近い から", 'RS dekat rumah', 'tidak disebut.'), ("友だちも する から", 'teman juga ikut', 'tidak disebut.')], "ピアノが 弾けるので."),
     ("土曜日と 日曜日は 忙しくないです。私は ９時ごろ 起きて、朝ごはんを 食べます。それから、近くの 公園で さんぽを します。夕方、スーパーへ 行って、魚や 野菜を 買います。ときどき 友だちと いっしょに 料理を 作ります。一週間は とても 早いです。でも、この 生活は 楽しいです。",
      "この 人の 生活と 合わない ものは どれですか。", ("土曜日と 日曜日は とても 忙しい", 'akhir pekan sangat sibuk'),
      [("ときどき 友だちと 料理を 作る", 'kadang memasak bersama teman', 'sesuai teks (jadi bukan jawaban).'), ("夕方 スーパーで 買い物を する", 'belanja di supermarket sore', 'sesuai teks.'), ("朝ごはんの あと、公園を さんぽする", 'jalan di taman setelah sarapan', 'sesuai teks.')], "「忙しくないです」と 書いて ある → 忙しいは 合わない."),
     ("来週から 駅前の 道路で 工事が はじまります。工事は 月曜日から 金曜日の 夜 １０時から 朝 ５時まで です。その あいだ、駅前の バスは 北口から 出ます。昼間は いつもと 同じ 場所から 出ます。",
      "火曜日の 昼、駅前の バスは どこから 出ますか。", ("いつもと 同じ 場所", 'tempat biasa'),
      [("北口", 'pintu utara', 'itu hanya malam saat pekerjaan.'), ("バスは 出ません", 'bus tidak berangkat', 'bus tetap berangkat.'), ("工事の 場所", 'lokasi proyek', 'tidak disebut.')], "工事は 夜だけ → 昼は いつもと 同じ."),
     ("ミナさんは 来月 日本語の 試験を 受けます。試験の 前の 日は 早く 寝る つもりです。でも、先生は 「前の 日に 新しい ことを 勉強するより、今まで 勉強した ことを 見直す ほうが いい」と 言いました。ミナさんは 先生の 言う とおりに します。",
      "試験の 前の 日、ミナさんは 何を しますか。", ("今まで 勉強した ことを 見直します", 'mengulang yang sudah dipelajari'),
      [("新しい ことを たくさん 勉強します", 'belajar hal baru banyak', 'itu yang tidak disarankan guru.'), ("夜 おそくまで 起きて 勉強します", 'begadang belajar', 'ia berencana tidur cepat.'), ("勉強は しません", 'tidak belajar', 'ia mengulang.')], "先生の 言う とおり 見直す."),
    ])

    def nth_wd(y, m, wd, n):
        d = dt.date(y, m, 1)
        while d.weekday() != wd: d += dt.timedelta(1)
        return d + dt.timedelta(7 * (n - 1))

    # ---------------- F33 kelas (jadwal + biaya)
    CLS = [('料理教室', 'kelas memasak', '秋と 冬の 旬を 味わう', 'ちょうり実習室'), ('書道教室', 'kelas kaligrafi', '美しい 文字を 身に つけませんか', '公民館 1階 教室'), ('英会話教室', 'kelas percakapan Inggris', 'かんたんな 会話から', '市民センター 2階'),
           ('絵画教室', 'kelas melukis', '', '美術館 ひろば'), ('ヨガ教室', 'kelas yoga', '', 'たいいくかん')]
    def f33(R):
        nm, nmid, sub, pl = R.choice(CLS); y = R.choice([2026, 2027]); mo = R.randint(1, 11); wd = R.randrange(7); nth = R.randint(1, 3); k = R.choice([3, 4, 5, 6]); fee = R.choice([600, 800, 1000, 1500]); txt = R.choice([0, 500, 1000])
        st = R.choice([(10, 0), (13, 0), (15, 30), (18, 30)]); en = (st[0] + 1, st[1] + 30) if st[1] == 0 else (st[0] + 2, 0)
        rows = [['日時', f"{mo}月スタート／毎月 第{nth} {WJ[wd]}曜日 {tc(*st)}〜{tc(*en)}"], ['場所', pl], ['費用', f"{fee}円 × {k}回" + (f"（テキスト代 {txt}円 は べつ）" if txt else '（テキスト代 いりません）')], ['もうしこみ', '電話で 受付中']]
        fl = {'k': 'poster', 'c': R.choice(COL), 'h': nm, 'sub': sub, 'rows': rows}
        if R.random() < .5:
            tot = fee * k + txt
            wr = [(fee, '1 kali saja'), (fee * k, 'tanpa biaya buku' if txt else 'dikali lagi'), (fee * k + txt * k, 'biaya buku tiap kali'), (fee + txt, 'sekali + buku')]
            ws = []; seen = {tot}
            for v, yv in wr:
                if v not in seen: seen.add(v); ws.append((v, yv))
            if len(ws) < 3: raise ValueError
            return item(R, f"{nm}の 費用は ぜんぶで いくらですか。", fl, (yen(tot), yeni(tot)), [(yen(v), yeni(v), yv + '.') for v, yv in ws[:3]], f"{fee}円 × {k}回" + (f" + テキスト代 {txt}円" if txt else '') + f" = {tot}円.")
        d = nth_wd(y, mo, wd, nth); alt = [nth_wd(y, mo, wd, n) for n in (1, 2, 3, 4) if n != nth]
        other_wd = nth_wd(y, mo, (wd + 1) % 7, nth)
        cand = [alt[0], alt[1], other_wd, alt[2]]
        ws = []; seen = {d}
        for x in cand:
            if x not in seen: seen.add(x); ws.append(x)
        if len(ws) < 3: raise ValueError
        return item(R, f"{y}年{mo}月の {nm}は、何日ですか。", fl, (dj(d), di(d)), [(dj(x), di(x), 'bukan minggu ke-%d hari %s.' % (nth, WI[wd]) if x.weekday() == wd else 'hari dalam seminggunya salah (bukan %s).' % WI[wd]) for x in ws[:3]], f"第{nth} {WJ[wd]}曜日 = {dj(d)}.")

    # ---------------- F34 opini beberapa orang
    OPI = [('ラーメンを 音を 立てて 食べる こと', ['おいしいと いう 気持ちが つたわるので、いいと 思います。', 'ほかの 人が いやな 気持ちに なるので、よくないと 思います。', 'べつに 気に なりません。人に よって ちがうと 思います。']),
           ('電車の 中で 電話を する こと', ['短く 話すなら、かまわないと 思います。', 'まわりの 人に めいわくですから、よくないと 思います。', 'そんなに 気に しません。どちらでも いいです。']),
           ('食べながら 歩く こと', ['外で 食べる のは 楽しいので、いいと 思います。', 'きたなく なるので、よくないと 思います。', 'べつに 気に なりません。時と 場所に よると 思います。']),
           ('友だちの 家に 行く とき おみやげを 持って 行く こと', ['気持ちが つたわるので、いいと 思います。', '気を つかわせて しまうので、よくないと 思います。', 'どちらでも いいと 思います。気に しません。'])]
    OP4 = [('いいと 思って いる', 'menganggap baik'), ('よくないと 思って いる', 'menganggap kurang baik'), ('どちらでも ない', 'netral'), ('考えを 書いて いない', 'tidak menulis pendapat')]
    def f34(R):
        tp, tx = R.choice(OPI); ps = R.sample(['A', 'B', 'C', 'D', 'E'], 3); order = R.sample(range(3), 3); n = {'A': 'アヤ', 'B': 'ビル', 'C': 'チャン', 'D': 'ダリア', 'E': 'エミル'}
        fl = {'k': 'text', 'c': R.choice(COL), 'h': f"日本の マナー：{tp}", 'p': '\n'.join(f"【{p}】{n[p]}さん：{tx[o]}" for p, o in zip(ps, order))}
        k = R.randrange(3); who = ps[k]; typ = order[k]
        ng = [OP4[i] + (f'jawabannya berbeda: tulisan {n[who]} bukan ini.',) for i in range(4) if i != typ]
        return item(R, f"{n[who]}さんは、「{tp}」に ついて どう 思って いますか。", fl, OP4[typ], ng, f"{n[who]}さんの 文 → {OP4[typ][0]}.")

    # ---------------- F35 pilah sampah 2 langkah
    CAT = [('燃えるごみ', 'sampah bakar', ['生ごみ', '紙くず']), ('びん・かん', 'botol & kaleng', ['びん', 'かん']), ('古紙', 'kertas bekas', ['新聞', '雑誌', 'ダンボール']), ('ペットボトル', 'botol PET', ['ペットボトル']), ('プラスチック', 'plastik', ['食品トレー', 'ビニール ぶくろ'])]
    EXC = [('古い 油', 'minyak bekas', 0, '＊古い 油は、紙や 布に しみこませて 「燃えるごみ」に 出して ください。'), ('ペットボトルの キャップ', 'tutup botol PET', 4, '＊ペットボトルの キャップは はずして 「プラスチック」に 出して ください。'),
           ('牛乳パック', 'kemasan susu', 2, '＊牛乳パックは 洗って、切り開いて 「古紙」に 出して ください。'), ('割れた コップ', 'gelas pecah', 1, '＊割れた ガラスは 紙に つつんで 「びん・かん」の 日に 出して ください。')]
    def f35(R):
        days = R.sample(range(5), 5); dn = lambda i: f"{WJ[days[i]]}曜日"; ex = R.choice(EXC); k = [R.sample(EXC, 2)][0]
        rows = [[c[0], dn(i), '・'.join(c[2])] for i, c in enumerate(CAT)]
        fl = {'k': 'table', 'c': 'green', 'h': 'ごみの 出し方', 'th': ['しゅるい', '曜日', '出す もの'], 'rows': rows, 'note': ex[3]}
        right = dn(ex[2]); wr = [dn(i) for i in range(5) if i != ex[2]]; R.shuffle(wr)
        ng = [(w, w, f"{w}は {CAT[[dn(i) for i in range(5)].index(w)][0]}の 日です（{ex[0]}の 日では ありません）.") for w in wr[:3]]
        return item(R, f"{ex[0]}は 何曜日に 出しますか。", fl, (right, right), ng, f"{ex[0]} → {CAT[ex[2]][0]} → {right}.")

    # ---------------- F36 tarif listrik / perbandingan mesin
    def f36(R):
        for _ in range(60):
            cost = [[R.randint(30, 400) / 10, R.randint(30, 400) / 10] for _ in range(3)]
            if len({c[0] for c in cost}) == 3 and len({c[1] for c in cost}) == 3 and cost[0][0] == min(c[0] for c in cost) and [c[0] for c in cost].index(min(c[0] for c in cost)) != [c[1] for c in cost].index(min(c[1] for c in cost)): break
        else: raise ValueError
        perm = R.sample(range(3), 3); cost = [cost[i] for i in perm]
        nm = ['たて型', 'ドラム式（ヒーター）', 'ドラム式（ヒートポンプ）']; row = R.randrange(2); lab = ['つよい（早く かわく）', 'よわい（ゆっくり）'][row]
        fl = {'k': 'table', 'c': 'orange', 'h': '種類別 洗濯乾燥機の 電気代', 'th': ['', '①' + nm[0], '②' + nm[1], '③' + nm[2]], 'rows': [[f"{['つよい','よわい'][r]} モード（１時間）"] + [f"{cost[i][r]}円" for i in range(3)] for r in range(2)]}
        low = min(range(3), key=lambda i: cost[i][row])
        if R.random() < .5:
            ng = [(f"{i + 1}番", f"nomor {i+1}", f"ongkosnya {cost[i][row]}円; lebih mahal.") for i in range(3) if i != low] + [('どれも おなじ', 'semua sama', 'tarifnya berbeda.')]
            return item(R, f"{lab}モードで 一番 電気代が やすい のは どれですか。", fl, (f"{low + 1}番", f"nomor {low+1}"), ng, f"{lab}: ①②③の 中で {cost[low][row]}円が 最安.")
        i = R.randrange(3); h = R.choice([2, 3, 4]); tot = round(cost[i][row] * h, 1)
        wr = [(round(cost[i][1 - row] * h, 1), 'memakai tarif mode lain'), (cost[i][row], 'hanya 1 jam'), (round(cost[(i + 1) % 3][row] * h, 1), 'tarif mesin lain'), (round(cost[i][row] * (h + 1), 1), 'jam ditambah')]
        ws = []; seen = {tot}
        for v, y in wr:
            if v not in seen: seen.add(v); ws.append((v, y))
        if len(ws) < 3: raise ValueError
        ff = lambda v: (f"{v:.1f}".rstrip('0').rstrip('.')) + '円'
        return item(R, f"{'①②③'[i]}の せんたくかんそうきを {lab}モードで {h}時間 つかうと、電気代は いくらですか。", fl, (ff(tot), f"{ff(tot)}"), [(ff(v), ff(v), y + '.') for v, y in ws[:3]], f"{cost[i][row]}円 × {h}時間 = {ff(tot)}.")

    # ---------------- F37 hari diskon (minggu ke-n)
    CAT37 = [('お菓子', 'kue/snack'), ('一般食品', 'makanan umum'), ('ペット用品', 'perlengkapan hewan'), ('日用品', 'kebutuhan harian')]
    def f37(R):
        cats = R.sample(CAT37, 3); wd = R.randrange(7); ns = R.sample([1, 2, 3, 4], 3)
        spec = [(ns[0], cats[0], 20), (ns[1], cats[1], 20), (ns[2], None, 10)]
        extra = [c for c in CAT37 if c not in cats][0]
        fl = {'k': 'poster', 'c': 'red', 'h': f"毎週 {WJ[wd]}曜日は お得な 割引セール！！", 'rows': [[f"毎月 第{n} {WJ[wd]}曜日", (c[0] + '  ' + str(p // 10) + '割引') if c else '全商品 １０％ 割引'] for n, c, p in spec]}
        for _ in range(40):
            y = R.choice([2026, 2027]); mo = R.randint(1, 12); d = dt.date(y, mo, R.randint(1, 28)); n = (d.day - 1) // 7 + 1
            c = R.choice(cats + [extra])
            if d.weekday() == wd and any(s[0] == n for s in spec): break
        else: raise ValueError
        s = [x for x in spec if x[0] == n][0]; pct = 10 if s[1] is None else (20 if s[1] == c else 0)
        if s[1] is None: pct = 10
        wr = [(f"{v}パーセント", f"{v}%", '') for v in (20, 10, 0, 50)]
        reasons = {20: 'itu diskon kategori lain / minggu lain.', 10: 'itu diskon semua produk di minggu ke-3 (atau tak berlaku di hari ini).', 0: 'hari ini ada diskon untuk kategori tersebut.', 50: 'diskon tidak ditumpuk.'}
        ng = [(f"{v}パーセント" if v else '割引は ありません', f"{v}%" if v else 'tidak ada diskon', reasons[v]) for v in (20, 10, 0, 50) if v != pct]
        return item(R, f"{dj(d)}に {c[0]}を 買ったら、何パーセント 割引ですか。", fl, (f"{pct}パーセント" if pct else '割引は ありません', f"{pct}%" if pct else 'tidak ada diskon'), ng, f"{dj(d)} = 第{n} {WJ[wd]}曜日 → {pct}%.")

    # ---------------- F38 deskripsi jual-beli
    LST = [('炊飯器', '５．５合の ごはんを 炊く ことが できます', 'bisa memasak 5,5 gou nasi', '１０合の ごはんを 炊く ことが できます', 'bisa memasak 10 gou'),
           ('自転車', '大人が 乗れる 自転車です', 'sepeda untuk dewasa', '子どもだけが 乗れる 自転車です', 'hanya untuk anak'),
           ('そうじき', '重さは ２．１kgで、かるいです', 'berat 2,1 kg, ringan', '重さは ４kgで、おもいです', 'berat 4 kg')]
    def f38(R):
        it, szs, szid, szf, szfid = R.choice(LST); yr = R.randint(2016, 2024); orig = R.choice([20000, 30000, 40000, 50000]); price = orig // 2 + R.choice([0, 1000, 2000]); cond = R.choice([('きずや よごれは ありません', 'tidak ada baret/kotor', 'きれいです'), ('少し きずが あります', 'ada sedikit baret', '少し きずが あります')]); uses = R.randint(3, 20)
        fl = {'k': 'text', 'c': 'red', 'h': f"【出品】{it}", 'p': f"{yr}年に 新しい ものを 買いました。そのときの ねだんは {orig:,}円でした。\n{uses}回しか つかって いません。{cond[0]}。\n{szs}。\n出品の ねだん：{price:,}円（送料 べつ）"}
        field = R.choice(['price', 'year', 'cond', 'size'])
        T = {'price': (f"{price:,}円で 売って います", f"dijual {price:,} yen"), 'year': (f"{yr}年に 買った ものです", f"dibeli tahun {yr}"), 'cond': (f"{cond[2]}", cond[1]), 'size': (szs, szid)}
        F = {'price': (f"{orig:,}円で 売って います", f"dijual {orig:,} yen"), 'year': (f"今年 買った ものです", 'dibeli tahun ini'), 'cond': ('新品と まったく おなじです' if cond[2] != '新品と まったく おなじです' else 'よごれが あります', 'sama seperti baru / kotor'), 'size': (szf, szfid)}
        okk = T[field]; ng = [F[k] + ({'price': 'itu harga ASLI saat baru, bukan harga jual.', 'year': 'dibeli tahun %d.' % yr, 'cond': 'kondisi tidak sesuai deskripsi.', 'size': 'ukuran tertulis di deskripsi.'}[k],) for k in F if k != field]
        return item(R, "説明に あって いる ものは どれですか。", fl, okk, ng, {'price': f"出品の ねだん = {price:,}円.", 'year': f"{yr}年に 買った.", 'cond': f"{cond[0]}.", 'size': szs + '.'}[field])

    return [f16, f17, f18, f19, f20, f21, f22, f23, f24, f25, f26, f27, f28, f29, f30, f31, f32, f33, f34, f35, f36, f37, f38]
