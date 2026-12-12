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
# T1 jadwal mingguan
ACTS = ["[体操|たいそう]", "[歌|うた]", "[散歩|さんぽ]", "[入浴|にゅうよく]", "[リハビリ|りはびり]", "[折|お]り[紙|がみ]", "[園芸|えんげい]", "[映画|えいが]", "[習字|しゅうじ]", "[買|か]い[物|もの]", "[脳|のう]トレ", "[カラオケ|からおけ]"]
PLAIN = lambda s: pl(s)
def t1():
    am = r.sample(ACTS, 5); pm = r.sample([a for a in ACTS if a not in am], 5)
    im, d = canvas(64 + 52 * 3 + 120, "デイサービス　週間予定表")
    table(d, 30, 90, ["", "月", "火", "水", "木", "金"], [["午前"] + [pl(a) for a in am], ["午後"] + [pl(a) for a in pm]], cw=[100, 150, 150, 150, 150, 150])
    d.text((30, 90 + 52 * 3 + 20), "※　雨の日は、散歩・園芸はありません。", font=FS, fill=(120, 0, 0))
    k = r.randrange(5); j = r.randrange(5)
    q1 = (f"{DAYS[k][0]}の[午前|ごぜん]は、なにをしますか。", am[k], distract(am[k], am + pm), f"表の{DAYS[k][1]}曜日・午前の欄を見ます。")
    q2 = (f"[午後|ごご]に{pm[j]}があるのは、[何曜日|なんようび]ですか。", DAYS[j][0], [x[0] for x in DAYS if x[0] != DAYS[j][0]], f"午後の行で{pl(pm[j])}を探します。")
    save(im, [q1, q2], "週間予定表")
# T2 お知らせ
EV = [("[夏祭|なつまつ]り", "[屋上|おくじょう]"), ("[誕生日会|たんじょうびかい]", "[食堂|しょくどう]"), ("[音楽会|おんがくかい]", "[ホール|ほーる]"), ("[お花見|おはなみ]", "[中庭|なかにわ]"), ("[防災訓練|ぼうさいくんれん]", "[玄関|げんかん]"), ("[健康講座|けんこうこうざ]", "[会議室|かいぎしつ]")]
THING = ["[帽子|ぼうし]", "[タオル|たおる]", "[飲|の]み[物|もの]", "[上着|うわぎ]", "[名札|なふだ]", "[靴|くつ]"]
def t2():
    ev, pl_ = r.choice(EV); mo = r.randint(1, 12); day = r.randint(3, 27); wd = r.choice(DAYS); h = r.choice([10, 13, 14]); thing = r.choice(THING); due = day - r.randint(2, 7)
    im, d = canvas(430, "お知らせ", (200, 90, 60))
    L = [f"{pl(ev)}を　します。", "", f"日にち：{mo}月{day}日（{wd[1]}）", f"時間　：{h}時から", f"場所　：{pl(pl_)}", f"持ち物：{pl(thing)}", f"申し込み：{mo}月{max(due,1)}日までに　スタッフに　言ってください。"]
    for i, t in enumerate(L): d.text((40, 90 + i * 46), t, font=FR, fill=(0, 0, 0))
    q1 = ("このお[知|し]らせで、[持|も]ってくるものは[何|なに]ですか。", thing, distract(thing, THING), "「持ち物」の行を見ます。")
    dd = max(due, 1); q2 = (f"{pl(ev)}の[申|もう]し[込|こ]みは、いつまでですか。", f"{mo}[月|がつ]{dd}[日|にち]", [f"{mo}[月|がつ]{x}[日|にち]" for x in r.sample([y for y in range(1, 28) if y != dd], 3)], "「申し込み」の日にちを見ます。")
    save(im, [q1, q2], "お知らせ")
# T3 vital
def t3():
    pp = r.sample(NM, 5); rows = []; temps = []
    for n in pp:
        t = round(r.uniform(35.8, 37.9), 1)
        while t in temps: t = round(r.uniform(35.8, 37.9), 1)
        temps.append(t); rows.append([n[1] + "さん", f"{t}", f"{r.randint(105,150)}/{r.randint(60,90)}", str(r.randint(58, 92))])
    im, d = canvas(64 + 52 * 6 + 70, "バイタル記録（朝）")
    table(d, 30, 90, ["お名前", "体温（℃）", "血圧", "脈拍（回/分）"], rows, cw=[220, 200, 220, 200])
    hi = temps.index(max(temps)); j = r.randrange(5)
    q1 = ("[体温|たいおん]が[一番|いちばん][高|たか]い[人|ひと]は[誰|だれ]ですか。", pp[hi][0] + "さん", [n[0] + "さん" for n in pp if n != pp[hi]], "体温の列で一番大きい数を探します。")
    pulses = [row[3] for row in rows]
    q2 = (f"{pp[j][0]}さんの[脈拍|みゃくはく]は[いくつ|いくつ]ですか。", f"{rows[j][3]}[回|かい]", [f"{x}[回|かい]" for x in r.sample([p for p in range(55, 96) if str(p) != rows[j][3]], 3)], "脈拍の列で名前の行を見ます。")
    save(im, [q1, q2], "バイタル記録")
# T4 服薬
MED = ["[白|しろ]い[薬|くすり]", "[青|あお]い[薬|くすり]", "[粉薬|こなぐすり]", "[目薬|めぐすり]", "[胃|い]の[薬|くすり]", "[血圧|けつあつ]の[薬|くすり]", "[痛|いた]み[止|ど]め", "[ビタミン|びたみん]"]
def t4():
    n = r.choice(NM); sl = ["[朝|あさ]", "[昼|ひる]", "[夜|よる]"]; meds = r.sample(MED, 5)
    sched = {"朝": [meds[0], meds[1]], "昼": [meds[2]], "夜": [meds[3], meds[4]]}
    when = {m: r.choice(["食前", "食後"]) for m in meds}
    im, d = canvas(64 + 52 * 4 + 90, f"{n[1]}さんの　お薬　一覧")
    rows = [[k, "、".join(pl(m) for m in v), "/".join(sorted({when[m] for m in v}))] for k, v in sched.items()]
    table(d, 30, 90, ["時間", "薬", "のむ　とき"], rows, cw=[140, 480, 220])
    d.text((30, 90 + 52 * 4 + 16), "※　食前＝ごはんの　前、食後＝ごはんの　あと", font=FS, fill=(90, 90, 90))
    slot = r.choice(["朝", "夜"]); sj = {"朝": "[朝|あさ]", "夜": "[夜|よる]"}[slot]; ok = "、".join(sched[slot])
    wrong = ["、".join(sched[o]) for o in ("朝", "昼", "夜") if o != slot] + ["、".join([meds[0], meds[4]])]
    q1 = (f"{n[0]}さんが{sj}に[飲|の]む[薬|くすり]は、どれですか。", ok, wrong[:3], f"{slot}の行を見ます。")
    nonpm = [m for m in meds if when[m] == "食前"]
    tgt = r.choice(meds); okw = "[食前|しょくぜん]" if when[tgt] == "食前" else "[食後|しょくご]"; bw = "[食後|しょくご]" if when[tgt] == "食前" else "[食前|しょくぜん]"
    q2 = (f"{tgt}は、いつ[飲|の]みますか。", okw, [bw, "[寝|ね]る[前|まえ]", "[食事|しょくじ]の[間|あいだ]"], "「のむ とき」の列を見ます。" ) if len({when[m] for m in sched[[k for k, v in sched.items() if tgt in v][0]]}) == 1 else None
    save(im, [x for x in (q1, q2) if x], "お薬一覧")
# T5 入浴
def t5():
    pp = r.sample(NM, 5); plan = {}
    days = ["月", "水", "金"]
    asg = [days[i % 3] for i in range(5)]; r.shuffle(asg)
    im, d = canvas(64 + 52 * 6 + 70, "入浴　予定表")
    rows = [[n[1] + "さん"] + ["○" if asg[i] == dd else "" for dd in days] for i, n in enumerate(pp)]
    table(d, 30, 90, ["お名前", "月", "水", "金"], rows, cw=[260, 160, 160, 160])
    dn = {"月": "[月曜日|げつようび]", "水": "[水曜日|すいようび]", "金": "[金曜日|きんようび]"}
    j = r.randrange(5); ok = dn[asg[j]]
    q1 = (f"{pp[j][0]}さんが[入浴|にゅうよく]するのは、[何曜日|なんようび]ですか。", ok, [v for v in dn.values() if v != ok] + ["[火曜日|かようび]"], "名前の行の○を探します。")
    cnt = {x: asg.count(x) for x in days}; mx = max(cnt, key=lambda x: cnt[x]); ok2 = dn[mx]
    if list(cnt.values()).count(cnt[mx]) == 1:
        q2 = ("[入浴|にゅうよく]する[人|ひと]が[一番|いちばん][多|おお]い[日|ひ]は[何曜日|なんようび]ですか。", ok2, [v for v in dn.values() if v != ok2] + ["[火曜日|かようび]"], "○の数を列ごとに数えます。")
    else:
        w = r.choice(days); who = [pp[i][0] + "さん" for i in range(5) if asg[i] == w]
        q2 = (f"{dn[w]}に[入浴|にゅうよく]する[人|ひと]は、[何人|なんにん]ですか。", f"{len(who)}[人|にん]", [f"{x}[人|にん]" for x in r.sample([y for y in range(0, 6) if y != len(who)], 3)], "その列の○の数を数えます。")
    save(im, [q1, q2], "入浴予定表")
# T6 食事記録
FOOD = [("[主食|しゅしょく]", "ごはん"), ("[主菜|しゅさい]", "さかな"), ("[副菜|ふくさい]", "やさい"), ("[汁物|しるもの]", "みそ[汁|しる]")]
def t6():
    n = r.choice(NM); meals = ["朝", "昼", "夕"]; data = {m: [r.choice([2, 4, 5, 6, 8, 10]) for _ in FOOD] for m in meals}
    im, d = canvas(64 + 52 * 5 + 80, f"{n[1]}さんの　食事記録（食べた　わりあい）")
    rows = [[m] + [f"{v}割" for v in data[m]] for m in meals]
    table(d, 30, 90, ["", "主食", "主菜", "副菜", "汁物"], rows, cw=[120, 175, 175, 175, 175])
    d.text((30, 90 + 52 * 4 + 14), "※　10割＝ぜんぶ　食べた", font=FS, fill=(90, 90, 90))
    m = r.choice(meals); i = r.randrange(4); mj = {"朝": "[朝|あさ]", "昼": "[昼|ひる]", "夕": "[夕|ゆう]ごはん"}[m]
    mtxt = {"朝": "[朝|あさ]ごはん", "昼": "[昼|ひる]ごはん", "夕": "[夕|ゆう]ごはん"}[m]
    ok = f"{data[m][i]}[割|わり]"
    q1 = (f"{n[0]}さんは、{mtxt}の{FOOD[i][0]}を[何割|なんわり][食|た]べましたか。", ok, [f"{x}[割|わり]" for x in r.sample([y for y in range(1, 11) if y != data[m][i]], 3)], "食事の行と、食べ物の列が交わる所を見ます。")
    totals = {mm: sum(data[mm]) for mm in meals}; mn = min(totals, key=lambda k: totals[k])
    if list(totals.values()).count(totals[mn]) == 1:
        nm = {"朝": "[朝|あさ]ごはん", "昼": "[昼|ひる]ごはん", "夕": "[夕|ゆう]ごはん"}
        q2 = (f"{n[0]}さんが[一番|いちばん][少|すく]なく[食|た]べたのは、いつの[食事|しょくじ]ですか。", nm[mn], [v for k, v in nm.items() if k != mn] + ["[おやつ|おやつ]"], "割合をたして、一番小さい行を探します。")
    else: q2 = None
    save(im, [x for x in (q1, q2) if x], "食事記録")
# T7 利用案内
def t7():
    open_h = r.choice([8, 9]); close_h = r.choice([16, 17]); rest = r.sample(["[日曜日|にちようび]", "[水曜日|すいようび]", "[土曜日|どようび]", "[木曜日|もくようび]"], 1)[0]; price = r.choice([800, 900, 1000, 1200, 1500]); bus = r.choice(["あります", "ありません"])
    im, d = canvas(430, "デイサービス　ひまわり　ご利用　案内", (240, 150, 40))
    L = [f"営業時間：{open_h}時～{close_h}時", f"お休み　：{pl(rest)}", f"食事代　：1回　{price}円", f"送迎　　：{bus}", "持ち物　：タオル、くすり、ノート", "電話　　：0120-123-456"]
    for i, t in enumerate(L): d.text((40, 90 + i * 50), t, font=FR, fill=(0, 0, 0))
    q1 = ("この[施設|しせつ]のお[休|やす]みは、[何曜日|なんようび]ですか。", rest, [x for x in ["[日曜日|にちようび]", "[水曜日|すいようび]", "[土曜日|どようび]", "[木曜日|もくようび]", "[火曜日|かようび]"] if x != rest][:3], "「お休み」の行を見ます。")
    q2 = ("[食事|しょくじ][代|だい]は、1[回|かい]いくらですか。", f"{price}[円|えん]", [f"{x}[円|えん]" for x in r.sample([y for y in (500, 600, 700, 800, 900, 1000, 1200, 1500) if y != price], 3)], "「食事代」の行を見ます。")
    save(im, [q1, q2], "利用案内")
# T8 シフト表
def t8():
    pp = r.sample(NM, 5); dd = ["月", "火", "水", "木", "金"]; rows = []; sh = {}
    for n in pp:
        pat = [r.choice(["早", "日", "遅", "休"]) for _ in dd]; sh[n] = pat; rows.append([n[1]] + pat)
    im, d = canvas(64 + 52 * 6 + 70, "介護スタッフ　シフト表")
    table(d, 30, 90, ["", *dd], rows, cw=[200, 130, 130, 130, 130, 130])
    d.text((30, 90 + 52 * 6 + 12), "早＝7時～16時　日＝9時～18時　遅＝12時～21時　休＝おやすみ", font=FS, fill=(90, 90, 90))
    k = r.randrange(5); who = [n for n in pp if sh[n][k] == "休"]
    day = DAYS[k]
    if len(who) == 1: q1 = (f"{day[0]}にお[休|やす]みなのは、[誰|だれ]ですか。", who[0][0] + "さん", [n[0] + "さん" for n in pp if n != who[0]], "その曜日の列で「休」を探します。")
    else: q1 = (f"{day[0]}にお[休|やす]みの[人|ひと]は、[何人|なんにん]ですか。", f"{len(who)}[人|にん]", [f"{x}[人|にん]" for x in r.sample([y for y in range(0, 6) if y != len(who)], 3)], "その曜日の列で「休」を数えます。")
    n = r.choice(pp); j = r.randrange(5); code = sh[n][j]; cm = {"早": "7[時|じ]から16[時|じ]まで", "日": "9[時|じ]から18[時|じ]まで", "遅": "12[時|じ]から21[時|じ]まで", "休": "[休|やす]み"}
    q2 = (f"{n[0]}さんは{DAYS[j][0]}、いつ[働|はたら]きますか。", cm[code], [v for kk, v in cm.items() if kk != code], "表の記号と、下の説明を見ます。")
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
