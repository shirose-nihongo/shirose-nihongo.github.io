#!/usr/bin/env python3
"""Buku 2 (Bunpou) — generator PDF. Tema sakura (pink), ukuran & susunan mengikuti Buku 1.
Pakai: python3 tools/buku2/build.py   -> tools/buku2/out/Bunpou-JFT-Buku2.pdf
Butuh: pykakasi, playwright (chromium)."""
import json, re, html, os, sys, glob
import pykakasi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
SCR = "/tmp/claude-0/s/863417933887/scratchpad"
OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)

bp = json.load(open(f"{ROOT}/data/bunpou-ir0.json"))
book = json.load(open(f"{ROOT}/data/buku1/book.json"))["units"]
urut = json.load(open(f"{ROOT}/data/buku1/bunpou-urut.json"))
DASAR = urut["dasar"]
ALL = bp + DASAR
order = json.load(open(f"{HERE}/order.json"))
order_old = json.load(open(f"{HERE}/order_old.json"))
N2I = {o["n"]: o["i"] for o in order_old}

# ---------- contoh (3 per pola) ----------
EXI = {}
for f in sorted(glob.glob(f"{HERE}/ex0*.txt")):
    for ln in open(f, encoding="utf-8"):
        ln = ln.rstrip("\n")
        if not ln.strip(): continue
        n, jp, idn = ln.split("|", 2)
        EXI.setdefault(N2I[int(n)], []).append((jp, idn))
assert all(len(EXI.get(o["i"], [])) == 3 for o in order)
EX = {o["n"]: EXI[o["i"]] for o in order}

# ---------- furigana ----------
kks = pykakasi.kakasi()
KJ = re.compile(r"[㐀-鿿々〆]")
RULES = [  # (pola kanji, bacaan) — koreksi pykakasi; urutan = prioritas
    (r"三十分", "さんじゅっぷん"), (r"十分(?=かかり)", "じゅっぷん"), (r"一日(?=に)", "いちにち"), (r"日本人", "にほんじん"), (r"日本語", "にほんご"),
    (r"日本", "にほん"), (r"今日", "きょう"), (r"明日", "あした"), (r"昨日", "きのう"), (r"今朝", "けさ"), (r"市場", "いちば"),
    (r"辛(?=[いくそか])", "から"), (r"厳(?=し)", "きび"), (r"小(?=さ)", "ちい"), (r"金(?!曜)", "かね"), (r"飯", "はん"),
    (r"入(?=[っるりれ])", "はい"), (r"乗(?=[っりる])", "の"), (r"着(?=いた|いて|く)", "つ"), (r"着(?=ま|る|て|た|な)", "き"),
    (r"開(?=いて)", "ひら"), (r"開(?=[けきく])", "あ"), (r"止(?=[まめ])", "と"), (r"高(?=[くか])", "たか"),
    (r"何(?=です|の|曜|時|円|番|月|日|度|号|人|回|歳|枚|個|つ|で)", "なん"), (r"何", "なに"),
    (r"一(?=か月)", "いっ"), (r"(?<=か)月", "げつ"),
]
_RX = re.compile("|".join(f"(?P<r{i}>{p})" for i, (p, _) in enumerate(RULES)))
def _esc(s): return html.escape(s, quote=False)
def _kks_html(text):
    toks = kks.convert(text); res = []
    for t in toks:
        o, h = t["orig"], t["hira"]
        if not KJ.search(o): res.append(_esc(o)); continue
        pre = ""
        while o and h and o[0] == h[0] and not KJ.match(o[0]): pre += o[0]; o = o[1:]; h = h[1:]
        suf = ""
        while o and h and o[-1] == h[-1] and not KJ.match(o[-1]): suf = o[-1] + suf; o = o[:-1]; h = h[:-1]
        res.append(_esc(pre) + (f"<ruby>{_esc(o)}<rt>{_esc(h)}</rt></ruby>" if o else "") + _esc(suf))
    return "".join(res)
def rb(text):
    """teks Jepang -> HTML ber-ruby (furigana di atas kanji)."""
    if re.search(r"[\u3400-\u9fff々〆]\[[\u3040-\u309f]+\]", text):  # format data lama: 漢字[かな]
        return re.sub(r"([\u3400-\u9fff々〆]+)\[([\u3040-\u309f・ー]+)\]", r"<ruby>\1<rt>\2</rt></ruby>", _esc(text))
    out, pos = [], 0
    for m in _RX.finditer(text):
        out.append(_kks_html(text[pos:m.start()]))
        i = int(m.lastgroup[1:]); out.append(f"<ruby>{_esc(m.group())}<rt>{RULES[i][1]}</rt></ruby>"); pos = m.end()
    out.append(_kks_html(text[pos:]))
    return "".join(out)

def rbx(t):  # teks campur (placeholder 【】 & Indonesia): ruby hanya untuk bagian Jepang berkanji
    return rb(t)

# ---------- data tambahan: tabel konsep dasar (★) ----------
def T(j, h, r, c=""): return {"j": j, "h": h, "r": r, "c": c}
TB = {
 0: [T("Cara kerja 3 jenis kata", ["", "Kata sifat い (高い)", "Kata sifat な (静か)", "Kata benda (学生)"], [
    ["Biasa (+)", "高い", "静かだ", "学生だ"], ["Sopan (+)", "高いです", "静かです", "学生です"],
    ["Biasa (−)", "高くない", "静かじゃない", "学生じゃない"], ["Sopan (−)", "高くないです", "静かじゃないです", "学生じゃないです"],
    ["Lampau biasa", "高かった", "静かだった", "学生だった"], ["Lampau sopan", "高かったです", "静かでした", "学生でした"],
    ["Lampau (−) sopan", "高くなかったです", "静かじゃなかったです", "学生じゃなかったです"],
    ["Sebelum benda", "高い本", "静かな町", "学生の本"], ["Menyambung", "高くて", "静かで", "学生で"]])],
 1: [T("Tiga kelompok kata kerja", ["Kelompok", "Ciri", "Contoh"], [
    ["Gol.1 (五段)", "Akhir bentuk kamus: う・く・ぐ・す・つ・ぬ・ぶ・む・る", "書く　飲む　話す　買う　待つ　遊ぶ　行く"],
    ["Gol.2 (一段)", "Berakhir る, huruf sebelum る berbunyi い／え", "食べる　見る　起きる　寝る　教える　着る"],
    ["Gol.3 (不規則)", "Hanya dua kata kerja tak beraturan", "する（勉強する）　来る"]],
    "Waspada: 帰る・入る・走る・切る・知る tampak seperti Gol.2 tetapi termasuk Gol.1.")],
 2: [T("Membuat bentuk ます dari bentuk kamus", ["Kelompok", "Aturan", "Kamus → ます"], [
    ["Gol.1", "u → i + ます", "書く → 書きます　飲む → 飲みます　話す → 話します　買う → 買います"],
    ["Gol.2", "る → ます", "食べる → 食べます　見る → 見ます　起きる → 起きます"],
    ["Gol.3", "tak beraturan", "する → します　来る → 来ます"]]),
    T("Empat bentuk dasar ます", ["", "Sopan"], [["(+)", "食べます"], ["(−)", "食べません"], ["Lampau (+)", "食べました"], ["Lampau (−)", "食べませんでした"]])],
 3: [T("Bentuk kamus (辞書形／る形)", ["Kelompok", "ます → kamus", "Contoh"], [
    ["Gol.1", "i → u", "書きます → 書く　飲みます → 飲む"], ["Gol.2", "ます → る", "食べます → 食べる　見ます → 見る"],
    ["Gol.3", "tak beraturan", "します → する　来ます → 来る"]], "Bentuk ini ada di kamus dan menjadi dasar bentuk ない・た・て.")],
 4: [T("Bentuk ない (negatif biasa)", ["Kelompok", "Aturan", "Contoh"], [
    ["Gol.1", "u → a + ない (う → わ)", "書く → 書かない　飲む → 飲まない　買う → 買わない"],
    ["Gol.2", "る → ない", "食べる → 食べない　見る → 見ない"],
    ["Gol.3", "tak beraturan", "する → しない　来る → 来ない"], ["Khusus", "ある → ない", "ある → ない（bukan あらない）"]])],
 5: [T("Bentuk た (lampau biasa)", ["Kelompok", "Akhiran kamus", "Contoh"], [
    ["Gol.1", "く → いた（行く → 行った）", "書く → 書いた"], ["Gol.1", "ぐ → いだ", "泳ぐ → 泳いだ"],
    ["Gol.1", "す → した", "話す → 話した"], ["Gol.1", "う・つ・る → った", "買う → 買った　待つ → 待った　帰る → 帰った"],
    ["Gol.1", "ぬ・ぶ・む → んだ", "死ぬ → 死んだ　遊ぶ → 遊んだ　飲む → 飲んだ"],
    ["Gol.2", "る → た", "食べる → 食べた　見る → 見た"], ["Gol.3", "tak beraturan", "する → した　来る → 来た"]])],
 6: [T("Bentuk て", ["Kelompok", "Akhiran kamus", "Contoh"], [
    ["Gol.1", "く → いて（行く → 行って）", "書く → 書いて"], ["Gol.1", "ぐ → いで", "泳ぐ → 泳いで"],
    ["Gol.1", "す → して", "話す → 話して"], ["Gol.1", "う・つ・る → って", "買う → 買って　待つ → 待って　帰る → 帰って"],
    ["Gol.1", "ぬ・ぶ・む → んで", "死ぬ → 死んで　遊ぶ → 遊んで　飲む → 飲んで"],
    ["Gol.2", "る → て", "食べる → 食べて　見る → 見て"], ["Gol.3", "tak beraturan", "する → して　来る → 来て"]])],
 7: [T("Tabel utama partikel", ["Partikel", "Fungsi", "Contoh"], [
    ["は", "topik (\"adapun…\"), kontras", "私は学生です。"], ["が", "subjek／info baru; wajib dengan あります・好き・できる・わかる・ほしい", "だれが来ましたか。"],
    ["も", "juga (menggantikan は／が／を)", "私も行きます。"], ["を", "objek; jalur yang dilewati; titik berangkat", "パンを食べます／空を飛びます／バスを降ります"],
    ["に／へ", "に: waktu・tujuan・lokasi ada・penerima・hasil perubahan・tujuan pergi・frekuensi. へ: arah gerak", "7時に起きます。／学校へ行きます。"],
    ["で", "tempat aksi・alat／cara・bahan・sebab・jumlah total", "駅で会います。"], ["と", "bersama／\"dan\" (lengkap)／kutipan", "友だちと食べます。"],
    ["や", "\"dan\" (sebagian, masih ada lainnya)", "りんごやバナナを買います。"], ["の", "milik・penjelas benda・pengganti benda", "日本語の先生"],
    ["から", "dari (tempat／waktu); karena", "9時から働きます。"], ["まで", "sampai", "5時まで働きます。"], ["より", "dibandingkan", "バスより電車が速いです。"],
    ["か", "tanya; \"atau\"", "コーヒーですか。"], ["ね", "minta persetujuan／empati", "いい天気ですね。"], ["よ", "memberi tahu info", "駅は右ですよ。"],
    ["だけ／しか～ない", "hanya／cuma (しか selalu + negatif)", "水だけ飲みます。／水しか飲みません。"],
    ["でも", "…pun／misalnya", "お茶でも飲みませんか。"], ["ずつ", "masing-masing", "一人2個ずつ"],
    ["ぐらい／ごろ", "kira-kira (jumlah／titik waktu)", "3時間ぐらい／7時ごろ"], ["など／とか", "\"dan lain-lain\"", "パンとか果物とか"]]),
    T("Partikel を — tiga jenis", ["Jenis", "Arti", "Contoh"], [
    ["Objek", "yang dikenai aksi", "ごはんを食べます"], ["Jalur／lintasan", "tempat yang dilewati", "空を飛びます／道を歩きます／橋を渡ります"],
    ["Titik berangkat", "tempat yang ditinggalkan", "バスを降ります／家を出ます／電車を乗り換えます"]],
    "Kunci: に = menuju titik, を = melewati／meninggalkan titik. 家に帰る (pulang ke rumah) vs 家を出る (keluar dari rumah)."),
    T("に／へ vs で vs を (tempat)", ["", "Dipakai untuk", "Contoh"], [
    ["に／へ", "tujuan・arah; に juga lokasi ada・titik sampai", "学校に(へ)行く／机の上にある／席に座る"],
    ["で", "tempat melakukan aksi", "学校で勉強する"], ["を", "lintasan・titik berangkat", "学校を出る／道を歩く"]]),
    T("Perbandingan lain", ["Pasangan", "Perbedaan", "Contoh"], [
    ["は vs が", "は: topik diketahui／kontras; が: info baru, jawaban siapa／apa", "私は学生です／だれが来ましたか"],
    ["と vs や", "と: lengkap; や: contoh sebagian", "犬と猫（hanya itu）／犬や猫（dll.）"],
    ["だけ vs しか", "しか selalu + negatif, nuansa \"cuma\"", "水だけ飲みます／水しか飲みません"],
    ["に vs で (lokasi)", "に: ada／tinggal／duduk; で: aksi lain", "机の上に本があります／机の上で本を読みます"],
    ["から／まで／より", "titik awal・titik akhir・pembanding", "9時から5時まで／バスより電車"]])],
}

_t=TB[7][0]; TB[7][0:1]=[T("Tabel utama partikel (1/2)",_t["h"],_t["r"][:11]),T("Tabel utama partikel (2/2)",_t["h"],_t["r"][11:])]
from extra_tables import XT
PJ={16:'Kata tanya 5W+1H: apa, siapa, di mana, kapan, kenapa, bagaimana. Di akhir kalimat tambah か (ですか). Kata tanya yang jadi subjek memakai が (だれが来ましたか). Selain itu ada kata tanya pilihan, jumlah, dan pola 何か／何も／何でも (lihat rumus di bawah).'}; AR={16:'apa / siapa / di mana / kapan / kenapa / bagaimana?'}
LINES={
16:["Pilihan: どれ (yang mana, ≥3)／どの＋KB／どちら (2 pilihan)／どんな＋KB (seperti apa)",
   "Jumlah: いくつ (benda／umur)・いくら (harga)・何人・何歳 (おいくつ)・何時・何曜日・何回・どのくらい (lama／jarak)",
   "＋か = \"sesuatu\": 何か食べます／だれか来ます／どこか行きます",
   "＋も～ない = \"tidak … pun\": 何も食べません／だれも来ません／どこにも行きません",
   "＋でも = \"… saja\": 何でもいいです／だれでもいいです／いつでもいいです",
   "Sopan: だれ→どなた／どこ→どちら／何歳→おいくつ／どう→いかが"],
3:["曜日: 日(にち)月(げつ)火(か)水(すい)木(もく)金(きん)土(ど)＋曜日",
    "Tanggal khusus: 1日 ついたち・2日 ふつか・3日 みっか・4日 よっか・5日 いつか・6日 むいか・7日 なのか・8日 ようか・9日 ここのか・10日 とおか・14日 じゅうよっか・20日 はつか・24日 にじゅうよっか"],
110:["い-adj: い→く＋なります（寒くなりました）／な-adj: な→に＋なります（静かになりました）／KB＋に＋なります（春になりました）",
    "なる = berubah sendiri; する = mengubah（部屋を大きくします）"],
116:["Langkah: 書く → 書かない → 書かなければ → 書かなければなりません／いけません",
     "Santai: 書かなきゃ／書かなくちゃ。Lawan: 書かなくてもいいです (tidak perlu)"]}
TITLE={10:"これ／それ／あれ（は）～です（か）", 65:"KB を KK-ません", 73:"【waktu】に KK-ます"}
AR.update({10:"Ini / itu / yang di sana adalah …", 65:"Tidak (melakukan) … KB"})
PJ.update({10:"これ／それ／あれ menunjuk benda tanpa menyebut namanya, tergantung jarak benda dari pembicara dan lawan bicara. Kata di belakangnya bebas: bisa nama benda (本です), kata tanya (何ですか), atau harga (いくらですか); いくら hanya salah satu contoh.",
 65:"Negatif kata kerja sopan: ます → ません. Kata benda yang tadinya を tetap pakai を (パンを食べません); boleh diganti は untuk menegaskan (パンは食べません), tapi を adalah bentuk dasarnya.",
 73:"Titik waktu yang tepat ditandai に (7時に起きます). Untuk waktu kira-kira, tambahkan ごろ／ぐらい di belakang jam tanpa に — itu opsional dan tidak perlu dihafal sebagai pola tersendiri (7時ごろ起きます)."})
LINES.update({10:["Contoh isi kalimat: これは本です／それは何ですか／あれはいくらですか — bebas",
   "Kata benda: この／その／あの KB (pola berikut). Tempat: ここ／そこ／あそこ, arah／sopan: こちら／そちら／あちら (pola ここは～です)"],
 21:["Arah／sopan: こちら (sini)・そちら・あちら・どちら; こちらは～です = \"Ini adalah …\" (memperkenalkan)"],
 64:["Arti を: (1) objek — パンを食べます = makan roti; (2) lintasan — 道を歩きます = berjalan di jalan; (3) titik berangkat — 家を出ます = keluar dari rumah",
   "Urutan keterangan boleh bolak-balik, asal kata kerja di akhir: 毎朝パンを食べます = パンを毎朝食べます"],
 70:["で = alat／cara (バスで来ます); に = naik (バスに乗ります); を = titik berangkat (バスを降ります)"]})
KEEP={16:1,37:1,3:0,73:1,110:0,116:0}; REPL={16,10}
# ---------- komponen HTML ----------
def pola_html(t):
    t = re.sub(r"^\s+|\s+$", "", t)
    return rb(t)

def tabel_html(tb):
    h = f'<div class="tb"><div class="tbj">{rb(tb["j"])}</div><table><tr>' + "".join(f"<th>{rb(x)}</th>" for x in tb["h"]) + "</tr>"
    for r in tb["r"]: h += "<tr>" + "".join(f"<td>{rb(x)}</td>" for x in r) + "</tr>"
    h += "</table>" + (f'<div class="tbc">{rb(tb["c"])}</div>' if tb.get("c") else "") + "</div>"
    return h

def card_html(o):
    i = o["i"]; x = ALL[i]; star = i >= 208
    base = (TB[i - 208] if star else x.get("tabel", []))
    xs = XT.get(o["i"], []); keep = KEEP.get(o["i"], len(xs))
    if o["i"] in REPL: base = []
    rl = list(x.get("rumus", []))
    rl += LINES.get(o["i"], [])
    rum = "".join(f"<div>▸ {rb(r)}</div>" for r in rl if r)
    tl = [tabel_html(t) for t in (base + xs[:keep])]
    exs = "".join(f'<div class="s"><span class="e">{k+1}</span><div><div class="jp">{rb(j)}</div><div class="id">{_esc(d)}</div></div></div>' for k, (j, d) in enumerate(EX[o["n"]]))
    note = f'<div class="note">{rb(x["note"])}</div>' if x.get("note") and not star else ""
    head = (f'<div class="ch"><span class="no">{o["n"]}</span><div class="pt">{pola_html(TITLE.get(o["i"], x["pola"]))}</div>'
            f'{"<span class=kons>KONSEP DASAR</span>" if star else ""}</div>'
            f'<div class="ar">{_esc(AR.get(o["i"], x["arti"]))}</div><p class="pn">{_esc(PJ.get(o["i"], x["penjelasan"]))}</p>'
            f'{"<div class=rm>"+rum+"</div>" if rum else ""}')
    exh = f'<div class="ex">{exs}</div>'
    cls = "card star" if star else "card"
    if len(tl) == 1 and o["i"] == 16:
        return [f'<div class="{cls}" data-n="{o["n"]}">{head}{tl[0]}</div>', f'<div class="{cls}">{note}{exh}</div>']
    if len(tl) <= 1:
        return [f'<div class="{cls}" data-n="{o["n"]}">{head}{"".join(tl)}{note}{exh}</div>']
    parts = [f'<div class="{cls}" data-n="{o["n"]}">{head}{tl[0]}</div>']
    for t in tl[1:-1]: parts.append(f'<div class="{cls}">{t}</div>')
    parts.append(f'<div class="{cls}">{tl[-1]}{exh}</div>')
    return parts

units = []
for u in book:
    cs = [o for o in order if o["u"] == u["u"]]
    cards, cn = [], []
    for o in cs:
        ps = card_html(o); cards += ps; cn += [o["n"]] + [0] * (len(ps) - 1)
    units.append({"u": u["u"], "b": u["b"], "h": u["h"], "j": u["j"], "bj": u["bj"], "lv": u["lv"],
                  "kc": ", ".join(f"{k} {len(v)}" for k, v in u["v"].items()),
                  "cards": cards, "cn": cn, "ns": [o["n"] for o in cs],
                  "pola": [re.sub(r"\[[^\]]*\]", "", TITLE.get(o["i"], ALL[o["i"]]["pola"])) for o in cs]})

# daftar isi / indeks dikirim sebagai data, halaman diisi JS
data = {"units": units}
open(f"{OUT}/data.json", "w").write(json.dumps(data, ensure_ascii=False))

# contoh untuk halaman "Cara membaca"
sample_o = [o for o in order if o["i"] == 59][0]
sample_card = card_html(sample_o)[0]
tpl = open(f"{HERE}/template.html", encoding="utf-8").read()
tpl = tpl.replace("/*DATA*/", "const DATA=" + json.dumps(data, ensure_ascii=False) + ";")
tpl = tpl.replace("<!--SAMPLE-->", sample_card)
tpl = tpl.replace("ASSETDIR", HERE + "/assets")
open(f"{OUT}/book.html", "w", encoding="utf-8").write(tpl)
print("html ok", len(tpl))
