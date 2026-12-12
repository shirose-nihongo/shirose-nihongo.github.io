"""Dokkai 介護日本語 bergambar (tabel, jadwal, pamflet, pengumuman) + soal. Jawaban dihitung dari data (benar pasti). python3 kj_dokkai.py [per_tipe=20]
ORIGINAL LEARNING CONTENT Shirose; perlu review ahli. Format meniru bunsho di JFT/介護日本語 (membaca dokumen)."""
import json, random, re, sys, os
from PIL import Image, ImageDraw, ImageFont
PER = int(sys.argv[1]) if len(sys.argv) > 1 else 20
r = random.Random("kjd")
OUT = "assets/ssw/kaigo-jp/dokkai"; os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
FB = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", 30, index=0)
FR = ImageFont.truetype("/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf", 26)
FS = ImageFont.truetype("/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf", 22)
def rb(s): return re.sub(r"\[([^|\]]+)\|([^\]]+)\]", r"{\1|\2}", s)
def pl(s): return re.sub(r"\[([^|\]]+)\|[^\]]+\]", r"\1", s)
NM = [("[佐藤|さとう]", "佐藤"), ("[田中|たなか]", "田中"), ("[鈴木|すずき]", "鈴木"), ("[高橋|たかはし]", "高橋"), ("[山田|やまだ]", "山田"), ("[中村|なかむら]", "中村"), ("[小林|こばやし]", "小林"), ("[木村|きむら]", "木村"), ("[松本|まつもと]", "松本"), ("[井上|いのうえ]", "井上")]
DAYS = [("[月曜日|げつようび]", "月"), ("[火曜日|かようび]", "火"), ("[水曜日|すいようび]", "水"), ("[木曜日|もくようび]", "木"), ("[金曜日|きんようび]", "金")]
def canvas(h, title, color=(34, 120, 112)):
    im = Image.new("RGB", (900, h), (255, 255, 255)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 900, 64], fill=color); d.text((24, 14), title, font=FB, fill=(255, 255, 255)); return im, d
def table(d, x, y, cols, rows, head=True, cw=None, rh=52, fill_head=(226, 240, 238)):
    cw = cw or [int((900 - 2 * x) / len(cols))] * len(cols)
    yy = y
    if head:
        xx = x
        for c, w in zip(cols, cw):
            d.rectangle([xx, yy, xx + w, yy + rh], outline=(90, 90, 90), width=2, fill=fill_head); d.text((xx + 10, yy + 12), str(c), font=FS, fill=(0, 0, 0)); xx += w
        yy += rh
    for row in rows:
        xx = x
        for c, w in zip(row, cw):
            d.rectangle([xx, yy, xx + w, yy + rh], outline=(90, 90, 90), width=2); d.text((xx + 10, yy + 12), str(c), font=FS, fill=(0, 0, 0)); xx += w
        yy += rh
    return yy
ITEMS = []; N = [0]
def save(im, qs, tag):
    N[0] += 1; fn = f"d{N[0]:03d}.webp"; im.save(os.path.join(OUT, fn), "WEBP", quality=82)
    for (qj, ok, wr, ex) in qs:
        opts = [ok] + wr[:3]; idx = list(range(4)); r.shuffle(idx)
        ITEMS.append({"q": {"jp": rb(qj + "\n\n［[問題|もんだい]］[表|ひょう]を[見|み]て、[正|ただ]しいものを[選|えら]んでください。"), "id": pl(qj) + "\n\n［Soal］Lihat dokumen/tabel, lalu pilih jawaban yang benar."},
            "opts": [{"jp": rb(opts[i]), "id": pl(opts[i])} for i in idx], "a": idx.index(0), "exp": {"id": ex}, "img": {"src": f"./{OUT}/{fn}"}, "cat": "bn", "ref": tag})
def distract(ok, pool, n=3):
    c = [p for p in pool if p != ok]; r.shuffle(c); return c[:n]
ACTS = ["[体操|たいそう]", "[歌|うた]", "[散歩|さんぽ]", "[入浴|にゅうよく]", "[リハビリ|りはびり]", "[折|お]り[紙|がみ]", "[園芸|えんげい]", "[映画|えいが]", "[習字|しゅうじ]", "[買|か]い[物|もの]", "[脳|のう]トレ", "[カラオケ|からおけ]"]
PLAIN = lambda s: pl(s)
EV = [("[夏祭|なつまつ]り", "[屋上|おくじょう]"), ("[誕生日会|たんじょうびかい]", "[食堂|しょくどう]"), ("[音楽会|おんがくかい]", "[ホール|ほーる]"), ("[お花見|おはなみ]", "[中庭|なかにわ]"), ("[防災訓練|ぼうさいくんれん]", "[玄関|げんかん]"), ("[健康講座|けんこうこうざ]", "[会議室|かいぎしつ]")]
THING = ["[帽子|ぼうし]", "[タオル|たおる]", "[飲|の]み[物|もの]", "[上着|うわぎ]", "[名札|なふだ]", "[靴|くつ]"]
MED = ["[白|しろ]い[薬|くすり]", "[青|あお]い[薬|くすり]", "[粉薬|こなぐすり]", "[目薬|めぐすり]", "[胃|い]の[薬|くすり]", "[血圧|けつあつ]の[薬|くすり]", "[痛|いた]み[止|ど]め", "[ビタミン|びたみん]"]
FOOD = [("[主食|しゅしょく]", "ごはん"), ("[主菜|しゅさい]", "さかな"), ("[副菜|ふくさい]", "やさい"), ("[汁物|しるもの]", "みそ[汁|しる]")]
# ---- v2: soal sedang-sulit (hitung, bandingkan, syarat), bukan sekadar cari angka ----
def nums(ok, lo, hi, n=3, fmt="{}"):
    c = [x for x in range(lo, hi + 1) if x != ok]; r.shuffle(c); return [fmt.format(x) for x in c[:n]]
def t1():
    am = r.sample(ACTS, 5); pm = r.sample([a for a in ACTS if a not in am], 5)
    for must in ("[散歩|さんぽ]", "[園芸|えんげい]"):
        if must not in am + pm and r.random() < .8:
            (am if r.random() < .5 else pm)[r.randrange(5)] = must
    allv = am + pm
    im, d = canvas(64 + 52 * 3 + 120, "デイサービス　週間予定表")
    table(d, 30, 90, ["", "月", "火", "水", "木", "金"], [["午前"] + [pl(a) for a in am], ["午後"] + [pl(a) for a in pm]], cw=[100, 150, 150, 150, 150, 150])
    d.text((30, 90 + 52 * 3 + 20), "※　雨の日は、散歩・園芸はありません。", font=FS, fill=(120, 0, 0))
    cnt = sum(1 for a in allv if a in ("[散歩|さんぽ]", "[園芸|えんげい]"))
    q1 = ("[雨|あめ]の[日|ひ]に、できなくなる[活動|かつどう]は、1[週間|しゅうかん]で[全部|ぜんぶ]で[何回|なんかい]ありますか。", f"{cnt}[回|かい]", nums(cnt, 0, 4, 3, "{}[回|かい]"), "表で「散歩」と「園芸」の数を数えます。")
    k = r.randrange(5)
    ok = f"[午前|ごぜん]：{am[k]}、[午後|ごご]：{pm[k]}"
    wr = [f"[午前|ごぜん]：{pm[k]}、[午後|ごご]：{am[k]}", f"[午前|ごぜん]：{am[(k+1)%5]}、[午後|ごご]：{pm[(k+1)%5]}", f"[午前|ごぜん]：{am[k]}、[午後|ごご]：{pm[(k+2)%5]}"]
    q2 = (f"{DAYS[k][0]}の[予定|よてい]として、[正|ただ]しいものは、どれですか。", ok, wr, f"{DAYS[k][1]}曜日の列で、午前と午後を見ます。")
    save(im, [q1, q2], "週間予定表")
def t2():
    ev, pl_ = r.choice(EV); mo = r.randint(1, 12); day = r.randint(10, 27); wd = r.choice(DAYS); h = r.choice([10, 13, 14, 15]); thing = r.choice(THING); due = day - r.randint(3, 8); gather = r.choice([30, 20, 40])
    im, d = canvas(520, "お知らせ", (200, 90, 60))
    L = [f"{pl(ev)}を　します。", "", f"日にち：{mo}月{day}日（{wd[1]}）　{h}時から", f"集合　：はじまる{gather}分前に　{pl(pl_)}に　あつまってください。", f"持ち物：{pl(thing)}（ない人は　かします）", f"申し込み：{mo}月{due}日までに　スタッフに　言ってください。", "※　雨の日は　中止です。中止のときは　前の日に　お知らせします。"]
    for i, t in enumerate(L): d.text((40, 90 + i * 54), t, font=FR if i < 6 else FS, fill=(0, 0, 0) if i < 6 else (120, 0, 0))
    mm = h * 60 - gather; gt = f"{mm // 60}[時|じ]{mm % 60:02d}[分|ふん]" if mm % 60 else f"{mm // 60}[時|じ]"
    wrs = []
    for dm in (gather + 10, gather - 10 if gather > 10 else gather + 20, 60):
        m2 = h * 60 - dm; wrs.append(f"{m2 // 60}[時|じ]{m2 % 60:02d}[分|ふん]" if m2 % 60 else f"{m2 // 60}[時|じ]")
    wrs = [x for x in wrs if x != gt][:3]
    q1 = (f"{pl(ev)}で、{pl(pl_)}に[集合|しゅうごう]する[時間|じかん]は、[何時|なんじ]ですか。", gt, wrs, "開始時刻から集合の分数を引きます。")
    gap = day - due
    q2 = (f"[申|もう]し[込|こ]みは、{pl(ev)}の[何日前|なんにちまえ]までですか。", f"{gap}[日前|にちまえ]", nums(gap, 1, 10, 3, "{}[日前|にちまえ]"), "行事の日にちから申し込みの日にちを引きます。")
    save(im, [q1, q2], "お知らせ")
def t3():
    pp = r.sample(NM, 6); rows = []; temps = []
    for n in pp:
        t = round(r.uniform(35.8, 38.2), 1)
        temps.append(t); rows.append([n[1] + "さん", f"{t}", f"{r.randint(105,165)}/{r.randint(60,95)}", str(r.randint(58, 95))])
    im, d = canvas(64 + 52 * 7 + 70, "バイタル記録（朝）")
    table(d, 30, 90, ["お名前", "体温（℃）", "血圧", "脈拍（回/分）"], rows, cw=[220, 200, 220, 200])
    d.text((30, 90 + 52 * 7 + 14), "※　体温が37.5℃以上の人は、看護師に報告します。", font=FS, fill=(120, 0, 0))
    rep = [pp[i] for i in range(6) if temps[i] >= 37.5]
    cnt = len(rep)
    q1 = ("[看護師|かんごし]に[報告|ほうこく]する[人|ひと]は、[何人|なんにん]ですか。", f"{cnt}[人|にん]", nums(cnt, 0, 5, 3, "{}[人|にん]"), "体温が37.5℃以上の人を数えます。")
    sy = [int(row[2].split("/")[0]) for row in rows]; mx = max(sy)
    if sy.count(mx) == 1:
        w = pp[sy.index(mx)]
        q2 = ("[血圧|けつあつ]の[上|うえ]の[数字|すうじ]が[一番|いちばん][高|たか]い[人|ひと]は、[誰|だれ]ですか。", w[0] + "さん", [n[0] + "さん" for n in pp if n != w], "血圧の左の数字を比べます。")
    else:
        i = r.randrange(6); q2 = (f"{pp[i][0]}さんの[脈拍|みゃくはく]は、[1[分間|ぷんかん]に[何回|なんかい]ですか。".replace("[1[分間", "1[分間"), f"{rows[i][3]}[回|かい]", nums(int(rows[i][3]), 55, 96, 3, "{}[回|かい]"), "脈拍の列を見ます。")
    save(im, [q1, q2], "バイタル記録")
def t4():
    n = r.choice(NM); meds = r.sample(MED, 6)
    sched = {"朝": meds[0:2], "昼": meds[2:3], "夜": meds[3:6]}
    when = {m: r.choice(["食前", "食後", "食後"]) for m in meds}
    im, d = canvas(64 + 52 * 4 + 100, f"{n[1]}さんの　お薬　一覧")
    rows = [[k, "、".join(f"{pl(m)}（{when[m]}）" for m in v)] for k, v in sched.items()]
    table(d, 30, 90, ["時間", "薬（のむ　とき）"], rows, cw=[140, 700])
    d.text((30, 90 + 52 * 4 + 16), "※　食前＝ごはんの　前、食後＝ごはんの　あと", font=FS, fill=(90, 90, 90))
    af = sum(1 for m in meds if when[m] == "食後")
    q1 = ("[食後|しょくご]に[飲|の]む[薬|くすり]は、[1日|いちにち]に[全部|ぜんぶ]で[何種類|なんしゅるい]ですか。", f"{af}[種類|しゅるい]", nums(af, 0, 6, 3, "{}[種類|しゅるい]"), "（食後）と書いてある薬を数えます。")
    tgt = r.choice(meds); slot = [k for k, v in sched.items() if tgt in v][0]; sj = {"朝": "[朝|あさ]", "昼": "[昼|ひる]", "夜": "[夜|よる]"}
    ws = [sj[x] + "、" + ("[食前|しょくぜん]" if when[tgt] == "食後" else "[食後|しょくご]") for x in ("朝", "昼", "夜")]
    ok = sj[slot] + "、" + ("[食前|しょくぜん]" if when[tgt] == "食前" else "[食後|しょくご]")
    q2 = (f"{tgt}を[飲|の]むのは、いつですか。", ok, [x for x in [sj[o] + "、" + ("[食前|しょくぜん]" if when[tgt] == "食前" else "[食後|しょくご]") for o in ("朝", "昼", "夜") if o != slot]] + [ws[0]], "薬の名前を探して、時間と（食前/食後）を見ます。")
    save(im, [q1, q2], "お薬一覧")
def t5():
    pp = r.sample(NM, 6); days = ["月", "水", "金"]; asg = [days[i % 3] for i in range(6)]; r.shuffle(asg)
    ch = r.randrange(6); newd = r.choice([x for x in days if x != asg[ch]]); cur = list(asg); cur[ch] = newd
    im, d = canvas(64 + 52 * 7 + 90, "入浴　予定表")
    rows = [[n[1] + "さん"] + ["○" if asg[i] == dd else "" for dd in days] for i, n in enumerate(pp)]
    table(d, 30, 90, ["お名前", "月", "水", "金"], rows, cw=[260, 160, 160, 160])
    d.text((30, 90 + 52 * 7 + 14), f"※　{pl(pp[ch][0])}さんは　今週だけ　{newd}曜日に　かわりました。", font=FS, fill=(120, 0, 0))
    dn = {"月": "[月曜日|げつようび]", "水": "[水曜日|すいようび]", "金": "[金曜日|きんようび]"}
    w = r.choice(days); c = cur.count(w)
    q1 = (f"[今週|こんしゅう]、{dn[w]}に[入浴|にゅうよく]する[人|ひと]は、[何人|なんにん]ですか。", f"{c}[人|にん]", nums(c, 0, 6, 3, "{}[人|にん]"), "表の○を数えてから、注意書き（変更）を考えます。")
    ok = dn[newd]
    q2 = (f"{pp[ch][0]}さんが[今週|こんしゅう][入浴|にゅうよく]するのは、[何曜日|なんようび]ですか。", ok, [v for k, v in dn.items() if k != newd][:2] + ["[火曜日|かようび]"], "注意書きに、今週だけの変更が書いてあります。")
    save(im, [q1, q2], "入浴予定表")
def t6():
    n = r.choice(NM); meals = ["朝", "昼", "夕"]; data = {m: [r.choice([2, 4, 5, 6, 8, 10]) for _ in FOOD] for m in meals}
    im, d = canvas(64 + 52 * 5 + 80, f"{n[1]}さんの　食事記録（食べた　わりあい）")
    rows = [[m] + [f"{v}割" for v in data[m]] for m in meals]
    table(d, 30, 90, ["", "主食", "主菜", "副菜", "汁物"], rows, cw=[120, 175, 175, 175, 175])
    d.text((30, 90 + 52 * 4 + 14), "※　10割＝ぜんぶ　食べた", font=FS, fill=(90, 90, 90))
    m = r.choice(meals); mt = {"朝": "[朝|あさ]ごはん", "昼": "[昼|ひる]ごはん", "夕": "[夕|ゆう]ごはん"}[m]
    mx, mn = max(data[m]), min(data[m]); diff = mx - mn
    q1 = (f"{n[0]}さんの{mt}で、[一番|いちばん][多|おお]く[食|た]べたものと[一番|いちばん][少|すく]なく[食|た]べたものの[差|さ]は、[何割|なんわり]ですか。", f"{diff}[割|わり]", nums(diff, 0, 9, 3, "{}[割|わり]"), "一番大きい数と、一番小さい数の差を出します。")
    j = r.randrange(4); tot = sum(data[mm][j] for mm in meals)
    q2 = (f"{n[0]}さんが[1日|いちにち]に{FOOD[j][0]}を[食|た]べた[割合|わりあい]の[合計|ごうけい]は、[何割|なんわり]ですか。", f"{tot}[割|わり]", nums(tot, 4, 30, 3, "{}[割|わり]"), "朝・昼・夕の同じ列をたします。")
    save(im, [q1, q2], "食事記録")
def t7():
    price = r.choice([800, 900, 1000, 1200]); fee = r.choice([100, 150, 200]); times = r.choice([2, 3, 4]); rest = r.choice(["[日曜日|にちようび]", "[水曜日|すいようび]", "[土曜日|どようび]"])
    im, d = canvas(470, "デイサービス　ひまわり　ご利用　案内", (240, 150, 40))
    L = ["営業時間：9時～17時", f"お休み　：{pl(rest)}", f"食事代　：1回　{price}円", f"送迎　　：かたみち　{fee}円", "※　送迎を　つかうと　きに　お金が　かかります。", "※　おむかえは　8時30分から　です。"]
    for i, t in enumerate(L): d.text((40, 90 + i * 52), t, font=FR if i < 4 else FS, fill=(0, 0, 0) if i < 4 else (120, 0, 0))
    tot = times * (price + fee * 2)
    q1 = (f"1[週間|しゅうかん]に{times}[回|かい]、[食事|しょくじ]と[送迎|そうげい]（[行|い]きも[帰|かえ]りも）を[使|つか]います。[全部|ぜんぶ]でいくらですか。", f"{tot}[円|えん]", nums(tot, tot - 1000, tot + 1000, 3, "{}[円|えん]") if False else [f"{x}[円|えん]" for x in list(dict.fromkeys(x for x in (times * (price + fee), times * price + fee * 2, (times + 1) * (price + fee * 2), tot + price, tot - fee * 2, tot + fee * 2 * times) if x != tot))[:3]], "1回の金額（食事代＋送迎の往復）に回数をかけます。")
    q2 = ("この[施設|しせつ]について、[正|ただ]しいものは、どれですか。", f"お[休|やす]みの[日|ひ]は{rest}です", ["[送迎|そうげい]はむりょうです", "[営業|えいぎょう][時間|じかん]は10[時|じ]からです", "[食事|しょくじ][代|だい]は[月|つき]に1[回|かい]です"], "案内の文字をひとつずつ確かめます。")
    save(im, [q1, q2], "利用案内")
def t8():
    pp = r.sample(NM, 6); dd = ["月", "火", "水", "木", "金"]; rows = []; sh = {}
    for n in pp:
        pat = [r.choice(["早", "日", "遅", "休"]) for _ in dd]; sh[n] = pat; rows.append([n[1]] + pat)
    im, d = canvas(64 + 52 * 7 + 70, "介護スタッフ　シフト表")
    table(d, 30, 90, ["", *dd], rows, cw=[200, 130, 130, 130, 130, 130])
    d.text((30, 90 + 52 * 7 + 12), "早＝7時～16時　日＝9時～18時　遅＝12時～21時　休＝おやすみ", font=FS, fill=(90, 90, 90))
    k = r.randrange(5); at17 = [n for n in pp if sh[n][k] in ("日", "遅")]
    q1 = (f"{DAYS[k][0]}の17[時|じ]に[働|はたら]いている[人|ひと]は、[何人|なんにん]ですか。", f"{len(at17)}[人|にん]", nums(len(at17), 0, 6, 3, "{}[人|にん]"), "17時に仕事中なのは「日」と「遅」です。「早」は16時までです。")
    n = r.choice(pp); work = sum(1 for x in sh[n] if x != "休")
    q2 = (f"{n[0]}さんは、この1[週間|しゅうかん]に[何日|なんにち][働|はたら]きますか。", f"{work}[日|にち]", nums(work, 0, 5, 3, "{}[日|にち]"), "「休」ではない日を数えます。")
    save(im, [q1, q2], "シフト表")

for fn in (t1, t2, t3, t4, t5, t6, t7, t8):
    for _ in range(PER): fn()
# unique & write
seen, out = set(), []
for it in ITEMS:
    k = (it["img"]["src"], it["q"]["id"].split("\n")[0])
    if k in seen: continue
    seen.add(k); out.append(it)
P = "data/ssw/kaigo-jp/quiz.json"; q = json.load(open(P, encoding="utf8"))
for b in q["bab"]: q["bab"][b] = [p for p in q["bab"][b] if not p["id"].startswith(("xk-bn", "xd-"))]
r.shuffle(out)
for j in range(0, len(out), 10):
    q["bab"]["bab3"].append({"id": f"xd-{j//10+1}", "title": {"id": f"Dokkai bergambar (tabel / pamflet) {j//10+1}", "jp": f"{{読解|どっかい}}（{{表|ひょう}}・チラシ）{j//10+1}"}, "items": out[j:j+10]})
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":")); print("dokkai", len(out), "gambar", N[0])
