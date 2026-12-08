import random
# tiap generator -> dict(intro, lines[(F/M,teks)], q, ok(teks,arti,kenapa), ng[3 x (teks,arti,kenapa)], n)
HARI = ['月曜日','火曜日','水曜日','木曜日','金曜日','土曜日','日曜日']
HID = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu']
def hid(h): return HID[HARI.index(h)]
JAM = {'午前9時':'jam 9 pagi','午前10時':'jam 10 pagi','午前11時':'jam 11 pagi','午後1時':'jam 1 siang','午後2時':'jam 2 siang','午後3時':'jam 3 sore','午後4時':'jam 4 sore','午後5時':'jam 5 sore','午後6時':'jam 6 sore','午後7時':'jam 7 malam','夜7時':'jam 7 malam'}
def jam_id(t): return JAM[t]
def sp(R, a, b=None): return R.choice(a) if b is None else R.sample(a, b)
def g_jadwal(R):
    d1, d2 = R.sample(HARI, 2); t1, t2 = R.sample(list(JAM), 2)
    why = R.choice(['会議が あります','病院に 行きます','先約が あります','仕事で 出かけます'])
    F = ['女', '男'] if R.random() < .5 else ['男', '女']
    a, b = F
    return dict(intro=R.choice(['会社で 同僚が 話しています。','学校で 先生と 学生が 話しています。']),
      lines=[(a, f'来週、打ち合わせを したいんですが。{d1}の {t1}か、{d2}の {t2}は どうですか。'), (b, f'{d1}は {why}。{d2}の {t2}なら 大丈夫です。'), (a, f'じゃあ、{d2}の {t2}に しましょう。')],
      q='二人は いつ 打ち合わせを しますか。', ok=(f'{d2}の {t2}', f'{hid(d2)} {jam_id(t2)}', f'{d1}は 用事。{d2}の {t2}で 決まった'),
      ng=[(f'{d1}の {t1}', f'{hid(d1)} {jam_id(t1)}', '用事が あって 断った'), (f'{d1}の {t2}', f'{hid(d1)} {jam_id(t2)}', '曜日と 時間の 組み合わせが 違う'), (f'{d2}の {t1}', f'{hid(d2)} {jam_id(t1)}', '時間が 違う')],
      n=f'{d1}は 都合が わるい → {d2}の {t2}.')
SHINA = [('りんご',120),('みかん',80),('パン',150),('ぎゅうにゅう',180),('たまご',230),('ジュース',110),('おにぎり',130),('ノート',160),('ペン',90),('せっけん',200)]
def g_keisan(R):
    (a, pa), (b, pb) = R.sample(SHINA, 2); n1, n2 = R.sample([2, 3, 4], 2)
    tot = n1*pa + n2*pb; ngs = [n1*pa + pb, pa + n2*pb, (n1+n2)*pa]
    if len({tot, *ngs}) < 4: return None
    return dict(intro=R.choice(['店で 客と 店員が 話しています。','スーパーで 話しています。']),
      lines=[('女', f'すみません、{a}は いくらですか。'), ('男', f'{a}は 一つ {pa}円です。{b}は 一つ {pb}円です。'), ('女', f'じゃあ、{a}を {n1}つと、{b}を {n2}つ ください。')],
      q='全部で いくらですか。', ok=(f'{tot}円', f'{tot} yen', f'{pa}×{n1} + {pb}×{n2} = {tot}'),
      ng=[(f'{x}円', f'{x} yen', 'hitungan salah') for x in ngs], n=f'{pa}×{n1}+{pb}×{n2}={tot}.')
RUMAH = [('せんたく',['せんざいを 入れる','ふたを しめる','スイッチを 押す','ふくを たたむ']),('りょうり',['手を あらう','ざいりょうを 切る','なべに 水を 入れる','お皿を ならべる']),('そうじ',['まどを あける','ゆかを はく','ぞうきんで ふく','ごみを すてる']),('でかける じゅんび',['まどを しめる','電気を けす','かぎを かける','くつを はく'])]
def g_mazu(R):
    nm, st = R.choice(RUMAH); s = st[:]; 
    s1, s2, s3 = s[0], s[1], s[2]; other = s[3]
    return dict(intro=R.choice(['家で 話しています。','うちで 親子が 話しています。']),
      lines=[('男', f'{nm}、手伝おうか。{s2}から 始める？'), ('女', f'ううん、まず {s1}の。そのあとで {s2}。それから {s3}よ。'), ('男', 'わかった。')],
      q='まず 何を しますか。', ok=(s1, s1, 'まず と 言って いる'),
      ng=[(s2, s2, '二番目'), (s3, s3, '三番目'), (other, other, '話に 出て いない')], n=f'まず {s1}.')
MICHI = [('ぎんこう','銀行'),('こうえん','公園'),('コンビニ','コンビニ'),('びょういん','病院'),('学校','学校'),('スーパー','スーパー'),('ゆうびんきょく','郵便局')]
def g_michi(R):
    lm = R.sample([m[1] for m in MICHI], 3); dr = R.choice([('右','左'),('左','右')]); t = R.choice(['駅','図書館','ホテル','市役所'])
    return dict(intro='道で 人に 聞いて います。',
      lines=[('女', f'すみません、{t}は どう 行きますか。'), ('男', f'この 道を まっすぐ 行って、{lm[0]}の ところを {dr[0]}に 曲がって ください。{lm[1]}の 前に あります。'), ('女', f'{lm[0]}を {dr[0]}ですね。ありがとうございます。')],
      q=f'どこで 曲がりますか。', ok=(f'{lm[0]}の ところを {dr[0]}', f'belok {"kanan" if dr[0]=="右" else "kiri"} di {lm[0]}', '案内の とおり'),
      ng=[(f'{lm[0]}の ところを {dr[1]}', 'arah terbalik', '方向が 逆'), (f'{lm[1]}の ところを {dr[0]}', 'di tempat tujuan', f'{lm[1]}は 着く 場所'), (f'{lm[2]}の ところを {dr[0]}', 'tempat yang tidak disebut', '話に 出て いない')],
      n=f'{lm[0]}で {dr[0]}.')
def g_henkou(R):
    t = R.sample(list(JAM), 3); ev = R.choice(['会議','説明会','面接','試験']); why = R.choice(['部屋の 予約が 変わった','担当の 人の 都合が 変わった','会場の 都合が 変わった','全体の 予定が 変わった'])
    return dict(intro='会社で 話しています。',
      lines=[('男', f'{ev}は {t[0]}に 行けば いいですか。'), ('女', f'いいえ、{why}ので、{t[1]}に 変わりました。'), ('男', 'わかりました。')],
      q=f'男の人は 何時に 行きますか。', ok=(t[1], jam_id(t[1]), '変更後'), ng=[(t[0], jam_id(t[0]), '変更前'), (t[2], jam_id(t[2]), '話に 出て いない'), ('もう 行かない', 'tidak jadi pergi', '行かない とは 言って いない')], n=f'{t[0]}→{t[1]}.')
KAI = [('りんご','くだもの'),('牛乳','飲み物'),('パン','主食'),('卵','たんぱく質'),('トマト','野菜'),('さかな','魚'),('とうふ','豆'),('お茶','飲み物')]
def g_bunta(R):
    x, y, z = R.sample([k[0] for k in KAI], 3)
    return dict(intro='家で 話しています。',
      lines=[('女', f'スーパーに 行く ついでに、{x}を 買って きて。'), ('男', f'{x}だね。{y}も 買おうか。'), ('女', f'ううん、{y}は うちに あるから いらない。{z}を お願い。'), ('男', f'わかった。{x}と {z}だね。')],
      q='男の人は 何を 買いますか。', ok=(f'{x}と {z}', f'{x} dan {z}', '最後の 確認の とおり'),
      ng=[(f'{x}と {y}', f'{x} dan {y}', f'{y}は いらないと 言った'), (f'{y}と {z}', f'{y} dan {z}', f'{x}を 忘れて いる'), (f'{x}、{y}、{z}の 三つ', 'ketiganya', f'{y}は 買わない')], n=f'{y}は いらない → {x}と {z}.')
EKI = ['新宿','渋谷','東京','上野','池袋','品川','大宮']
def g_noriba(R):
    A, B = R.sample(EKI, 2); n1, n2 = R.sample(range(1, 8), 2)
    return dict(intro='駅の 案内所で 話しています。',
      lines=[('女', f'すみません、{A}まで 行きたいんですが。'), ('男', f'{B}で 乗りかえて ください。{B}では、{n1}番線の 電車に 乗って ください。{n2}番線は 反対の 方向です。'), ('女', f'{n1}番線ですね。')],
      q='女の人は 何番線の 電車に 乗りますか。', ok=(f'{n1}番線', f'peron {n1}', '案内の とおり'),
      ng=[(f'{n2}番線', f'peron {n2}', '反対方向'), (f'{[k for k in range(1, 9) if k not in (n1, n2)][0]}番線', 'peron lain', '話に 出て いない'), ('どの 電車でも いい', 'kereta apa pun', '番線が 決まって いる')], n=f'{B}で {n1}番線.')
TEN = [('雨','かさ'),('雪','てぶくろ'),('とても 暑い','ぼうし'),('とても 寒い','コート')]
def g_tenki(R):
    (w1, i1), (w2, i2) = R.sample(TEN, 2); mor = R.random() < .5
    when = '午前' if mor else '午後'; ok = i1 if mor else i2
    rest = [i for _, i in TEN if i != ok]
    return dict(intro='家で 話しています。',
      lines=[('男', f'あしたの 天気は、午前は {w1}で、午後は {w2}だって。'), ('女', f'私が 出かけるのは {when}だから、{ok}を 持って 行く。')] ,
      q='女の人は 何を 持って 行きますか。', ok=(ok, ok, f'{when}の 天気に 合う'), ng=[(i, i, '時間帯が 違う / 関係ない') for i in rest[:3]], n=f'{when}は {w1 if mor else w2}.')
def g_riyuu(R):
    rs = R.sample([('熱が ある','demam'),('仕事が 残って いる','pekerjaan tersisa'),('友だちが 来る','teman datang'),('雨が ひどい','hujan lebat'),('お金が ない','tidak punya uang')], 4)
    ok, o2, o3, o4 = rs; ev = R.choice(['食事会','山登り','映画','カラオケ'])
    return dict(intro='会社で 同僚が 話しています。',
      lines=[('女', f'あした、{ev}に 行きませんか。'), ('男', f'{o2[0]}のも 少し 心配ですが、本当は {ok[0]}ので、行けないんです。'), ('女', 'そうですか。残念です。')],
      q='男の人は なぜ 行けませんか。', ok=(ok[0], ok[1], '「ので」の 前が 理由'), ng=[(o[0], o[1], 'ほんとうの 理由では ない' if o is o2 else '話に 出て いない') for o in (o2, o3, o4)], n=f'{ok[0]}ので.')
def g_ninzu(R):
    n = R.randint(8, 14); k = R.randint(2, 4); m = R.randint(1, 3)
    if len({n-k+m, n-k, n+m, n-k-m}) < 4: return None
    return dict(intro='会社で 話しています。',
      lines=[('女', 'パーティーに 何人 来ますか。'), ('男', f'はじめは {n}人でしたが、{k}人が 来られなく なりました。でも、{m}人 増えました。'), ('女', 'わかりました。')],
      q='今、何人 来ますか。', ok=(f'{n-k+m}人', f'{n-k+m} orang', f'{n}-{k}+{m}'), ng=[(f'{x}人', f'{x} orang', 'hitungan salah') for x in (n-k, n+m, n-k-m)], n=f'{n}-{k}+{m}={n-k+m}.')
def g_eigyou(R):
    d = R.choice(['金曜日','土曜日','日曜日']); h = R.sample([('午前9時','午後5時'),('午前10時','午後6時'),('午前11時','午後7時')], 1)[0]; ho = R.choice(['月曜日','水曜日','火曜日'])
    t1, t2 = h; alt = [x for x in JAM if x not in h]
    return dict(intro='店の アナウンスです。',
      lines=[('女', f'お知らせです。当店は、{d}は {t1}から {t2}まで 営業して います。{ho}は お休みです。')],
      q=f'{d}は 何時まで 営業して いますか。', ok=(t2, jam_id(t2), '営業の 終わり'), ng=[(t1, jam_id(t1), '開く 時間'), (R.choice(alt), 'jam lain', '言って いない'), ('一日中 休み', 'libur seharian', f'休みは {ho}')], n=f'{d}: {t1}〜{t2}.')
def g_dengon(R):
    nm = R.choice(['田中','山田','佐藤','鈴木']); tb = R.choice(['午後2時','午後3時','午後4時']); tr = R.choice(['午後5時','午後6時','午後7時'])
    return dict(intro='会社の 電話で 話しています。',
      lines=[('男', f'{nm}さんは いらっしゃいますか。'), ('女', f'{nm}は 今 外出して います。{tb}ごろ 戻ります。'), ('男', f'それでは、{tr}に また お電話します。'), ('女', 'かしこまりました。')],
      q='男の人は いつ また 電話しますか。', ok=(tr, jam_id(tr), '「また お電話します」'), ng=[(tb, jam_id(tb), '戻る 時間'), ('今 すぐ', 'sekarang juga', '今は 外出中'), ('あした', 'besok', '言って いない')], n=f'{tr}に 電話.')
GOMI = [('ペットボトル','ふたを とって','ふたを つけたまま'),('びん','ふたを はずして','ふたを つけたまま'),('かん','水で あらって','あらわないで'),('しんぶん','ひもで しばって','ばらばらの まま')]
def g_gomi(R):
    gm, c1, c2 = R.choice(GOMI); d1, d2 = R.sample(['月曜日','火曜日','水曜日','木曜日','金曜日'], 2)
    return dict(intro='ごみおき場で 話しています。',
      lines=[('女', f'{gm}は いつ 出しますか。'), ('男', f'{d1}の 朝です。{c1}、出して ください。'), ('女', f'{d2}では ないんですね。'), ('男', f'はい、{d2}は ほかの ごみの 日です。')],
      q=f'{gm}は どう しますか。', ok=(f'{c1}、{d1}に 出す', f'{c1} lalu buang hari {hid(d1)}', '案内の とおり'),
      ng=[(f'{c2}、{d1}に 出す', 'cara salah', '出し方が 違う'), (f'{c1}、{d2}に 出す', 'hari salah', '曜日が 違う'), (f'{c2}、{d2}に 出す', 'cara & hari salah', '両方 違う')], n=f'{d1}、{c1}.')
def g_shimekiri(R):
    d1, d2, d3 = R.sample(HARI[:5], 3); why = R.choice(['先生が 出張なので','システムの 点検が あるので','部屋が 使えないので'])
    return dict(intro='学校で 先生と 学生が 話しています。',
      lines=[('女', 'レポートは いつまでに 出せば いいですか。'), ('男', f'本当は {d1}までですが、{why}、{d2}まで 待ちます。'), ('女', f'{d2}ですね。わかりました。')],
      q='いつまでに 出せば いいですか。', ok=(f'{d2}まで', f'sampai {hid(d2)}', '変更後'), ng=[(f'{d1}まで', f'sampai {hid(d1)}', '本当の 予定。変更された'), (f'{d3}まで', f'sampai {hid(d3)}', '言って いない'), ('今日 中', 'hari ini', '言って いない')], n=f'{d1}→{d2}.')
def g_heya(R):
    a, b = R.sample([60000, 65000, 70000, 75000, 80000], 2); ma, mb = R.sample([5, 8, 12, 15], 2)
    crit = R.choice(['やすさ', 'ちかさ'])
    if crit == 'やすさ': pick = 'A' if a < b else 'B'; sent = '私は 安いほうが いいです。'
    else: pick = 'A' if ma < mb else 'B'; sent = '私は 駅に 近いほうが いいです。'
    ok = ('この 部屋' if pick == 'A' else 'あの 部屋')
    ng = ('あの 部屋' if pick == 'A' else 'この 部屋')
    return dict(intro='不動産屋で 話しています。',
      lines=[('女', f'この 部屋は {a}円で、駅から 歩いて {ma}分です。あの 部屋は {b}円で、{mb}分です。'), ('男', sent), ('女', 'では、それに しますか。'), ('男', 'はい、それに します。')],
      q='男の人は どちらの 部屋に しますか。', ok=(ok, ok, f'{"安さ" if crit=="やすさ" else "駅からの 近さ"}で 選ぶ'),
      ng=[(ng, ng, '基準に 合わない'), ('両方 借りる', 'sewa keduanya', '言って いない'), ('借りない', 'tidak menyewa', 'それに しますと 言った')], n=f'{crit}で {ok}.')
GEN = [g_jadwal, g_keisan, g_mazu, g_michi, g_henkou, g_bunta, g_noriba, g_tenki, g_riyuu, g_ninzu, g_eigyou, g_dengon, g_gomi, g_shimekiri, g_heya]
def make(R, n, G=None):
    G = set() if G is None else G
    """12 soal listening untuk paket ke-n (rotasi tipe)."""
    order = [GEN[(n * 3 + i) % len(GEN)] for i in range(12)]
    out, seen = [], set()
    for g in order:
        for _ in range(60):
            x = g(R)
            if not x: continue
            key = x['q'] + '|'.join(t for _, t in x['lines'])
            if key in seen or key in G: continue
            if len({x['ok'][0], *[o[0] for o in x['ng']]}) != 4: continue
            seen.add(key); G.add(key); out.append(x); break
        else:
            for _ in range(60):
                x = g(R)
                if x and len({x['ok'][0], *[o[0] for o in x['ng']]}) == 4: out.append(x); break
    return out
