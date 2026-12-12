"""Soal kaiwa (会話) & bunsho (文書) tambahan untuk 介護日本語. python3 kj_gen.py [nKw=170] [nBn=170]. ORIGINAL LEARNING CONTENT Shirose; perlu review ahli. Format & tingkat mengikuti soal contoh di modul."""
import json, random, re, sys, itertools
nkw = int(sys.argv[1]) if len(sys.argv) > 1 else 170; nbn = int(sys.argv[2]) if len(sys.argv) > 2 else 170
r = random.Random("kj")
P = "data/ssw/kaigo-jp/quiz.json"; q = json.load(open(P, encoding="utf8"))
for b in q["bab"]: q["bab"][b] = [p for p in q["bab"][b] if not p["id"].startswith("xk-")]
def rb(s): return re.sub(r"\[([^|\]]+)\|([^\]]+)\]", r"{\1|\2}", s)   # [漢字|かな] -> ruby
def plain(s): return re.sub(r"\[([^|\]]+)\|[^\]]+\]", r"\1", s)
NAMES = [("[佐藤|さとう]", "さん"), ("[田中|たなか]", "さん"), ("[鈴木|すずき]", "さん"), ("[高橋|たかはし]", "さん"), ("[山田|やまだ]", "さん"), ("[中村|なかむら]", "さん"), ("[小林|こばやし]", "さん"), ("[木村|きむら]", "さん"), ("[松本|まつもと]", "さん"), ("[井上|いのうえ]", "さん")]
# (kegiatan: 〜をしましょうか, ya→pernyataan, tidak→alasan/alternatif)
ACT = [
 ("[散歩|さんぽ]", "[散歩|さんぽ]に[行|い]きます", "[今日|きょう]は[散歩|さんぽ]に[行|い]きません", "[部屋|へや]で[休|やす]みます"),
 ("[入浴|にゅうよく]", "[入浴|にゅうよく]します", "[今日|きょう]は[入浴|にゅうよく]しません", "[足浴|そくよく]だけします"),
 ("[体操|たいそう]", "[体操|たいそう]をします", "[体操|たいそう]はしません", "[座|すわ]ったまま[手|て]を[動|うご]かします"),
 ("[着替|きが]え", "[自分|じぶん]で[着替|きが]えます", "[着替|きが]えを[手伝|てつだ]ってもらいます", "[上着|うわぎ]だけ[自分|じぶん]で[着|き]ます"),
 ("[血圧|けつあつ]の[測定|そくてい]", "[血圧|けつあつ]を[測|はか]ります", "[血圧|けつあつ]は[後|あと]で[測|はか]ります", "[食事|しょくじ]のあとで[測|はか]ります"),
 ("[歯磨|はみが]き", "[歯|は]を[磨|みが]きます", "[歯磨|はみが]きは[後|あと]でします", "[口|くち]をゆすぐだけにします"),
 ("[トイレ|といれ]の[介助|かいじょ]", "[介助|かいじょ]を[お願|ねが]いします", "[一人|ひとり]で[行|い]きます", "[手|て]すりにつかまって[行|い]きます"),
 ("[朝|あさ]ごはん", "[食堂|しょくどう]で[食|た]べます", "[部屋|へや]で[食|た]べます", "[少|すこ]しだけ[食|た]べます"),
 ("[薬|くすり]", "[薬|くすり]を[飲|の]みます", "[薬|くすり]は[食後|しょくご]に[飲|の]みます", "[水|みず]がないと[飲|の]めません"),
 ("[車|くるま]いすへの[移乗|いじょう]", "[車|くるま]いすに[移|うつ]ります", "[歩|ある]いて[行|い]きます", "[介助|かいじょ]してもらって[移|うつ]ります"),
 ("[リハビリ|りはびり]", "[リハビリ|りはびり]をします", "[今日|きょう]は[休|やす]みます", "[少|すこ]しだけやります"),
 ("[爪切|つめき]り", "[爪|つめ]を[切|き]ります", "[爪切|つめき]りは[明日|あした]にします", "[手|て]だけ[切|き]ります"),
 ("[水分|すいぶん]", "[お茶|おちゃ]を[飲|の]みます", "[水|みず]を[飲|の]みます", "[水分|すいぶん]はとろみをつけて[飲|の]みます"),
 ("[昼寝|ひるね]", "[昼寝|ひるね]をします", "[昼寝|ひるね]はしません", "[少|すこ]し[横|よこ]になります"),
 ("[外|そと]の[空気|くうき]", "[庭|にわ]に[出|で]ます", "[外|そと]は[寒|さむ]いので[出|で]ません", "[窓|まど]を[開|あ]けて[空気|くうき]を[入|い]れます"),
 ("[洗顔|せんがん]", "[顔|かお]を[洗|あら]います", "[顔|かお]は[拭|ふ]くだけにします", "[温|あたた]かいタオルで[拭|ふ]きます"),
]
def kaiwa(n, a, i):
    nm, hon = n; nameR = nm + hon
    act, ya, no, alt = a
    mode = i % 3
    lines = [f"[介護職|かいごしょく]：{nameR}、{act}の[時間|じかん]ですね。{rb_act(act)}をしましょうか。"]
    return None
def rb_act(a): return a
def make_kaiwa(i):
    n = NAMES[i % len(NAMES)]; a = ACT[(i // len(NAMES) + i) % len(ACT)]
    nm = n[0] + n[1]; act, ya, no, alt = a
    if i % 2 == 0:
        reply = ya; true = f"{nm}は、{ya}。"; truedesc = ya
        wrong = [f"{nm}は、{no}。", f"{nm}は、{alt}。", f"{nm}は、[介護職|かいごしょく]に[何|なに]も[言|い]いませんでした。"]
        ask = f"{act}をしましょうか。"
        follow = "わかりました。[準備|じゅんび]をしますから、[少|すこ]し[待|ま]ってくださいね。"
        reply_line = f"{nm}：はい、{ya}。"
    else:
        reply = no; true = f"{nm}は、{no}。"
        wrong = [f"{nm}は、{ya}。", f"{nm}は、{alt}。", f"{nm}は、[介護職|かいごしょく]に[何|なに]も[言|い]いませんでした。"]
        ask = f"{act}をしませんか。"
        follow = "わかりました。ではまた[後|あと]で[声|こえ]をかけますね。"
        reply_line = f"{nm}：いいえ、{no}。"
    # kalimat benar tidak boleh sama dengan salah
    dlg = f"[介護職|かいごしょく]：{nm}、[体調|たいちょう]はどうですか。\n{nm}：[大丈夫|だいじょうぶ]です。\n[介護職|かいごしょく]：{ask}\n{reply_line}\n[介護職|かいごしょく]：{follow}"
    qjp = rb(dlg + "\n\n［[問題|もんだい]］[会話|かいわ]の[内容|ないよう]で、[正|ただ]しいものを[選|えら]んでください。")
    qid = plain(dlg) + "\n\n［Soal］会話の内容で、正しいものを選んでください。"
    opts = [true] + wrong; idx = list(range(4)); r.shuffle(idx)
    return {"q": {"jp": qjp, "id": qid}, "opts": [{"jp": rb(opts[k]), "id": plain(opts[k])} for k in idx], "a": idx.index(0), "exp": {"id": "Perhatikan jawaban " + plain(nm) + " pada percakapan (はい/いいえ) dan pilih pernyataan yang sesuai."}, "cat": "kw"}
# bunsho: catatan/pengumuman dengan satu fakta; pilihan menukar fakta
ITEMS = [("[体温|たいおん]", ["36.5[度|ど]", "37.2[度|ど]", "38.0[度|ど]", "35.8[度|ど]"], "{n}の[体温|たいおん]は{v}でした。"),
 ("[血圧|けつあつ]", ["120/80", "140/90", "100/60", "160/100"], "{n}の[血圧|けつあつ]は{v}でした。"),
 ("[食事|しょくじ]の[量|りょう]", ["[全部|ぜんぶ]", "[半分|はんぶん]", "[三割|さんわり]", "[八割|はちわり]"], "{n}は[昼|ひる]ごはんを{v}[食|た]べました。"),
 ("[入浴|にゅうよく]", ["[午前|ごぜん]", "[午後|ごご]", "[夕方|ゆうがた]", "[朝|あさ]"], "{n}は{v}に[入浴|にゅうよく]しました。"),
 ("[散歩|さんぽ]の[時間|じかん]", ["10[分|ぷん]", "20[分|ぷん]", "30[分|ぷん]", "5[分|ふん]"], "{n}は{v}[散歩|さんぽ]しました。"),
 ("[睡眠|すいみん]", ["[夜|よる]よく[眠|ねむ]れました", "[夜|よる]あまり[眠|ねむ]れませんでした", "[昼|ひる]だけ[眠|ねむ]りました", "[一晩中|ひとばんじゅう][起|お]きていました"], "{n}は、{v}。"),
 ("[排便|はいべん]", ["[朝|あさ]にありました", "[昨日|きのう]からありません", "[夜|よる]にありました", "[今日|きょう]は2[回|かい]ありました"], "{n}は、{v}。"),
 ("[移動|いどう]", ["[歩行器|ほこうき]を[使|つか]って[歩|ある]きました", "[車|くるま]いすで[移動|いどう]しました", "[杖|つえ]を[使|つか]って[歩|ある]きました", "[介助|かいじょ]なしで[歩|ある]きました"], "{n}は、{v}。"),
 ("[服薬|ふくやく]", ["[朝|あさ]の[薬|くすり]を[飲|の]みました", "[朝|あさ]の[薬|くすり]を[飲|の]みませんでした", "[昼|ひる]の[薬|くすり]を[飲|の]みました", "[夜|よる]の[薬|くすり]を[飲|の]みました"], "{n}は、{v}。"),
 ("[水分|すいぶん]", ["[午前|ごぜん]に500ml[飲|の]みました", "[午前|ごぜん]に200ml[飲|の]みました", "[午後|ごご]に500ml[飲|の]みました", "[一日|いちにち]に1000ml[飲|の]みました"], "{n}は、{v}。"),
]
LEAD = ["[介護記録|かいごきろく]", "[申|もう]し[送|おく]り", "[連絡|れんらく]ノート", "[今日|きょう]の[記録|きろく]"]
def make_bunsho(i):
    n = NAMES[(i * 3 + i // 7) % len(NAMES)]; nm = n[0] + n[1]
    kind = ITEMS[i % len(ITEMS)]; lead = LEAD[(i // len(ITEMS)) % len(LEAD)]
    name, vals, tpl = kind
    k = (i // len(ITEMS) + i) % len(vals); v = vals[k]
    body = tpl.format(n=nm, v=v)
    others = [x for j, x in enumerate(vals) if j != k]
    stmts = [tpl.format(n=nm, v=x) for x in others[:3]]
    txt = f"{lead}\n{body}\n{[ '[特|とく]に[変|か]わった[様子|ようす]はありません。', '[職員|しょくいん]に[報告|ほうこく]しました。', '[明日|あした]もようすを[見|み]ます。'][i % 3]}"
    qjp = rb(txt + "\n\n［[問題|もんだい]］[文|ぶん]の[内容|ないよう]で、[正|ただ]しいものを[選|えら]んでください。")
    qid = plain(txt) + "\n\n［Soal］文の内容で、正しいものを選んでください。"
    opts = [body] + stmts; idx = list(range(4)); r.shuffle(idx)
    return {"q": {"jp": qjp, "id": qid}, "opts": [{"jp": rb(opts[t]), "id": plain(opts[t])} for t in idx], "a": idx.index(0), "exp": {"id": f"Dalam teks tertulis: {plain(body)}"}, "cat": "bn"}
def uniq(gen, n):
    out, seen, i = [], set(), 0
    while len(out) < n and i < n * 20:
        it = gen(i); i += 1
        k = it["q"]["id"]
        if k in seen: continue
        seen.add(k); out.append(it)
    return out
kws = uniq(make_kaiwa, nkw); bns = uniq(make_bunsho, nbn)
def put(bab, pre, its):
    for j in range(0, len(its), 10):
        q["bab"][bab].append({"id": f"xk-{pre}-{j//10+1}", "title": {"id": f"Latihan {'percakapan' if pre=='kw' else 'membaca teks'} tambahan {j//10+1}", "jp": f"{'会話' if pre=='kw' else '文書'}れんしゅう {j//10+1}"}, "items": its[j:j+10]})
put("bab2", "kw", kws); put("bab3", "bn", bns)
json.dump(q, open(P, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":")); print("kw", len(kws), "bn", len(bns))
