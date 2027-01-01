#!/usr/bin/env python3
"""Buat data/bunpou-latih-<lv>.json dari data/bunpou-<lv>.json + kosakata: kalimat rumpang, tabel bentuk, kosakata contoh, kalimat tanya.

  pip install fugashi unidic-lite && python3 tools/bunpou-latih/build.py [--tampil]

Hasil per indeks bunpou (kunci = posisi di berkas bunpou):
  r: [[sebelum, jawaban, sesudah, arti, [pengecoh...]]]       rumpang pola ("／" = dua tempat kosong, sebelum berisi "＿＿" pertama)
  b: [[sebelum, jawaban, sesudah, arti, [pengecoh...], kamus]] rumpang bentuk kata kerja
  t: [[rumus, [[asal, hasil]...]]]                            rumus dipasang ke kata kerja / sifat contoh
  k: [[kata, kana, arti, level]]                              kosakata di kalimat contoh
  q: [[pernyataan, pertanyaan, arti]]                         kalimat biasa → kalimat tanya
Perbaikan manual: manual.json (rumpang, kosakata, tanya). rumpang[lv][indeks] = "regex|opsi1,opsi2,opsi3"
({..} = bagian yang dikosongkan, ~ = jarak bebas) atau ["kalimat dengan {jawaban}", "arti", [opsi]].
Sesudahnya jalankan node tools/test-bunpou-latih.mjs dan naikkan V di js/bunpou-latih.js.
"""
import json, os, random, re, sys
import fugashi
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(os.path.join(H, "..", ".."))
MAN = json.load(open(os.path.join(H, "manual.json"), encoding="utf-8"))
LVS = ["n5", "n4", "n3", "n2", "n1", "ir0"]
T = fugashi.Tagger()
J = lambda f: json.load(open(f, encoding="utf-8"))
RUBY = re.compile(r"([㐀-鿿々〆ヶ]+)\[([^\]]+)\]")
polos = lambda t: re.sub(r"[ 　]", "", RUBY.sub(r"\1", t or ""))

KEMBAR = (("それ", "あれ"), ("その", "あの"), ("そこ", "あそこ"), ("そちら", "あちら"))

# ---------- kosakata ----------
KOS = {}
for lv in LVS:
    for x in J(f"data/kosakata-{lv}.json"):
        k = re.sub(r"[\[［][^\]］]*[\]］]", "", x["kata"]); a = re.sub(r"^\d+\.\s*", "", x["arti"])
        for w in re.split(r"[／/]", k):
            w = re.sub(r"[（(].*?[）)]", "", w).strip(" 〜～")
            if w and not x.get("pindah"): KOS.setdefault(w, []).append([w, re.sub(r"[（(\[［].*?[）)\]］]|[／/].*", "", x["kana"]).strip(), a, lv])
            if w.endswith("する") and len(w) > 2 and not x.get("pindah"): KOS.setdefault(w[:-2], []).append([w[:-2], re.sub(r"する$", "", x["kana"]), a, lv])
for lv in LVS[:5]:   # cadangan: kata berkanji dari menu Kanji
    for x in J(f"data/kanji-kata-{lv}.json"):
        w = re.sub(r"[\[［(（].*", "", x.get("kt") or x["k"]) if isinstance(x.get("kt") or x["k"], str) else x["k"]
        if w not in KOS and not x.get("pindah"): KOS[w] = [[w, x.get("kana") or "", x["a"], lv]]
def arti_pendek(a):
    a = re.split(r"[;；]", a)[0].strip().rstrip(".")
    return a if len(a) <= 60 else a[:60].rsplit(" ", 1)[0] + "…"
hira = lambda s: "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s or "")

KOSONG = {"する", "ある", "いる", "なる", "こと", "もの", "の", "よう", "ため", "ところ", "とき", "それ", "これ", "あれ", "さん", "とおり", "ほう", "くる", "いく", "できる", "そう", "う", "ない", "てる", "ちゃう", "られる", "せる"}
def kosakata(jp, tambahan, blok):
    c = polos(jp); ws = T(c); baca = {m[0]: m[1] for m in RUBY.findall(jp or "")}
    out, hilang, i = [], [], 0
    while i < len(ws):
        n = 0
        for m in range(min(5, len(ws) - i), 0, -1):
            g = ws[i:i + m]; s = "".join(w.surface for w in g)
            dasar = "".join(w.surface for w in g[:-1]) + (g[-1].feature.orthBase or g[-1].surface)
            if m > 1 and (g[0].feature.pos1 in ("助詞", "助動詞", "補助記号") or g[-1].feature.pos1 in ("助詞", "助動詞", "補助記号")): continue
            if m == 1 and g[0].feature.pos1 in ("助詞", "助動詞", "補助記号", "記号", "空白", "接頭辞", "接尾辞", "感動詞"): break
            if m == 1 and g[0].feature.pos2 in ("数詞", "固有名詞"): break
            ada = None
            for w in dict.fromkeys([s, dasar] if g[-1].feature.pos1 == "名詞" else [dasar, s] + ([g[-1].feature.lemma] if m == 1 and g[0].feature.pos1 == "動詞" and re.search("[一-鿿]", g[0].surface) else [])):
                if w in KOS and w not in KOSONG:
                    es = KOS[w]; kb = hira(g[0].feature.kanaBase) if m == 1 else ""
                    r = baca.get(s)
                    ada = next((e for e in es if r and e[1] == r), None) or next((e for e in es if hira(e[1]) == kb), None) or es[0]; break
            if ada: out.append(ada); n = m; break
            if m == 1 and dasar not in KOSONG and not (len(dasar) == 1 and not RUBY.search(dasar + "[a]")):
                if dasar in MAN["kosakata"]: a = MAN["kosakata"][dasar]; out.append([dasar, a[0], a[1], ""])
                elif g[0].feature.pos1 in ("名詞", "動詞", "形容詞", "形状詞", "副詞"): hilang.append(dasar)
        i += n or 1
    hasil, lihat = [], set()
    for e in tambahan + out:
        if e[0] in lihat or e[0] in blok: continue
        lihat.add(e[0]); hasil.append([e[0], e[1] if e[1] != e[0] else "", arti_pendek(e[2]), e[3]])
    return hasil[:8], hilang

# ---------- cari pola di kalimat ----------
def kandidat(x):
    k = polos(x["kata"]); k = re.sub(r"[①②③\d]+$", "", k)
    m = re.search(r"（([ぁ-ん・]+)）$", k)
    if m and len(m[1]) > 2: k = k[:m.start()]
    k = re.sub(r"kata benda|kata kerja|Kata tanya|KSな|KSい|KB\d?|KK(?:ます|て|た|ない|る|ば)?|satuan|[A-Za-z()]{3,}", "", k); out = []
    for v in re.split(r"[・/／+]", k):
        v = v.strip("〜～~ -")
        if v: out += [re.sub(r"[（(]([^）)]*)[）)]", r"\1", v), re.sub(r"[（(][^）)]*[）)]", "", v)]
    return [o for o in dict.fromkeys(out) if o]
EKOR = [("る", "った って り ら れ ます ました ない なかった ません".split()), ("い", ["く", "かった", "くて"]), ("だ", ["です", "な", "だった", "でした", ""]), ("です", ["だ", "でした"]),
        ("する", "します した して しました".split()), ("う", ["った", "って", "います"]), ("く", ["いた", "いて", "きます"]), ("す", ["した", "して", "します"]), ("ない", ["ません", "なく"])]
def satu(c, v, pos):
    vs = [v] + ([{"て": "で", "た": "だ"}[v[0]] + v[1:]] if v[0] in "てた" and len(v) > 1 else [])
    for a in list(vs):
        for e, rs in EKOR:
            if a.endswith(e) and len(a) > 2: vs += [a[:-len(e)] + r for r in rs]
    for a in vs:
        i = c.find(a, pos) if a else -1
        if i >= 0: return [i, i + len(a)]
def cari(c, v):
    pos, r = 0, []
    for p in [p for p in re.split(r"[〜～~]", v) if p]:
        s = satu(c, p, pos)
        if not s: return None
        r.append(s); pos = s[1]
    return r or None

# ---------- potong kalimat ber-furigana ----------
def huruf(jp):
    """[(karakter, id-ruby, bacaan)] tanpa spasi."""
    out, i, rid = [], 0, 0
    jp = re.sub(r"[ 　]", "", jp)
    while i < len(jp):
        m = RUBY.match(jp, i)
        if m: rid += 1; out += [(ch, rid, m[2], len(m[1])) for ch in m[1]]; i = m.end()
        else: out.append((jp[i], 0, "", 1)); i += 1
    return out
def susun(hs):
    s, i = "", 0
    while i < len(hs):
        ch, rid, b, n = hs[i]
        if rid and i + n <= len(hs) and all(hs[i + j][1] == rid for j in range(n)): s += "".join(h[0] for h in hs[i:i + n]) + f"[{b}]"; i += n
        else: s += ch; i += 1
    return s

# ---------- konjugasi ----------
BARIS = {"う": "わいうえお", "く": "かきくけこ", "ぐ": "がぎぐげご", "す": "さしすせそ", "つ": "たちつてと", "ぬ": "なにぬねの", "ぶ": "ばびぶべぼ", "む": "まみむめも", "る": "らりるれろ"}
ON = {"う": "っ", "つ": "っ", "る": "っ", "む": "ん", "ぶ": "ん", "ぬ": "ん", "く": "い", "ぐ": "い", "す": "し"}
def konjugasi(d, tipe):
    if "サ行変格" in tipe or d.endswith("する"):
        p = d[:-2] if d.endswith("する") else d[:-1]; z = lambda x: p + x
        return dict(jisho=z("する"), masu=z("し"), te=z("して"), ta=z("した"), nai=z("しない"), ba=z("すれば"), ikou=z("しよう"), kanou=z("できる"), ukemi=z("される"), a=z("し"), zu=z("せ"))
    if "カ行変格" in tipe:
        p = d[:-1]; z = lambda x: p + x
        return dict(jisho=d, masu=p, te=z("て"), ta=z("た"), nai=z("ない"), ba=z("れば"), ikou=z("よう"), kanou=z("られる"), ukemi=z("られる"), a=p, zu=p)
    p, e = d[:-1], d[-1]
    if "一段" in tipe:
        return dict(jisho=d, masu=p, te=p + "て", ta=p + "た", nai=p + "ない", ba=p + "れば", ikou=p + "よう", kanou=p + "られる", ukemi=p + "られる", a=p, zu=p)
    if e not in BARIS: return None
    b, o = BARIS[e], ("っ" if re.search(r"(行|い|ゆ|往)く$", d) else ON[e]); dk = e in "むぶぬぐ"
    nai = "ない" if d in ("ある", "有る") else p + b[0] + "ない"
    return dict(jisho=d, masu=p + b[1], te=p + o + ("で" if dk else "て"), ta=p + o + ("だ" if dk else "た"), nai=nai, ba=p + b[3] + "ば", ikou=p + b[4] + "う", kanou=p + b[3] + "る", ukemi=p + b[0] + "れる", a=p + b[0], zu=p + b[0])
VERB = [("書[か]く", "書く", "五段"), ("読[よ]む", "読む", "五段"), ("食[た]べる", "食べる", "下一段"), ("する", "する", "サ行変格"), ("来[く]る", "来る", "カ行変格")]
FURI = {"書": "か", "読": "よ", "食": "た"}
def furi_verb(s):
    s = re.sub(r"^([書読食])", lambda m: f"{m[1]}[{FURI[m[1]]}]", s)
    if s.startswith("来"): s = "来[" + ("く" if re.match(r"来(る|れ)", s) else "こ" if re.match(r"来(な|よ|ら|さ|ず|ん|ざ|ね|ぬ)", s) else "き") + "]" + s[1:]
    return s
AWAL = [(r"KKます \(buang ます\)", "masu"), (r"KKない \(buang い\)", "nai-"), (r"KKない \((?:ない ?→ ?|〜?ない→)(ず|ざる|ん|ぬ)\)", "zu"), (r"KKている", "teiru"), (r"KKて", "te"), (r"KKた(?! ?い)", "ta"),
        (r"KKない", "nai"), (r"KKば", "ba"), (r"KKよう(?! ?に)(?: \(bentuk ajakan\))?", "ikou"), (r"KK potensial negatif", "kanounai"), (r"KK potensial", "kanou"), (r"KK pasif", "ukemi"), (r"KK biasa", "biasa"), (r"KKる", "jisho")]
def ekor_jp(t):
    """Sisa rumus sesudah kata kerja → teks Jepang murni; berhenti di bagian yang bukan bahasa Jepang."""
    t = polos(t); t = re.sub(r"^\s*\+\s*", "", t); s = ""
    for p in t.split("+"):
        p = re.split(r"[/／¦]", p)[0]; p = re.sub(r"[（(][^）)]*[）)]", "", p).strip(" 〜～、")
        if not p or not re.fullmatch(r"[ぁ-んァ-ヶ一-鿿々ー、]+", p): break
        s += p
    return s
def tabel(x):
    out = []
    for r in x["rumus"] if isinstance(x["rumus"], list) else [x["rumus"]]:
        if re.match(r"例|Contoh|Cara|Bentuk|Mirip|Lawan|Beda|Lisan|Sama", polos(r)) or "→" in re.sub(r"\([^)]*\)", "", r): continue
        r = re.sub(r"^(Tujuan|Alasan|Sopan|Negatif|Biasa|Saran|Ajakan|Larangan)[^:]*:\s*", "", r)
        r = re.sub(r"^KK / KS(?:い|な)? biasa", "KK biasa", re.sub(r"^KKる / KKない", "KKる", re.sub(r"^KKる／KKない", "KKる", r)))
        for p, f in AWAL:
            m = re.match(p, r)
            if not m: continue
            sisa = r[m.end():]
            if re.match(r"\s*[/／、]", sisa): break
            sisa = re.sub(r"^\s*\([^)]*\)", "", sisa)
            ek = ekor_jp(sisa)
            if not ek or (f == "te" and ek in ("KK",)): break
            baris = []
            for tampil, d, tp in VERB:
                k = konjugasi(d, tp)
                inti = {"biasa": k["jisho"], "nai-": k["nai"][:-1], "teiru": k["te"] + "いる", "kanounai": k["kanou"][:-1] + "ない", "zu": k["zu"] + (m[1] if f == "zu" else "")}.get(f) or k.get(f)
                e2 = ek
                if f == "zu" and ek.startswith(m[1]): e2 = ek[len(m[1]):]
                baris.append([tampil, furi_verb(inti + e2)])
            nama = re.sub(r"\s+", " ", r[:m.end()] + " + " + ek)
            if nama not in [o[0] for o in out]: out.append([nama, baris])
            break
    return out[:3]

# ---------- kalimat tanya otomatis (kalimat sopan saja) ----------
def tanya(jp, arti):
    c = polos(jp); m = re.search(r"(です|ます|ました|ません|ませんでした|でした)。?$", c)
    if not m or re.search(r"[？?「」：:・→]|ください|私|僕|俺|ですが|だろう|でしょう|たぶん|どうぞ|すみません|ありがとう|ござい|ございます|からです", c) or len(c) > 34: return None
    if re.search(r"(何|どこ|だれ|誰|いつ|どう|どれ|なぜ|いくら|いくつ)", c): return None
    if re.match(r"(Mari|Tolong|Jangan|Saya|Aku|Kami|Kita)\b", arti) or re.search(r"\b(saya|aku|kami|kita|ku)\b", arti.lower()): return None
    nama = re.match(r"(Tom|Mary|Jepang|Tokyo|Tanaka|Pak|Bu|Osaka|Jakarta|Indonesia)", arti)
    a = (arti if nama else arti[0].lower() + arti[1:]).rstrip(".!").replace('"', "")
    bersih = re.sub(r"[ 　]", "", jp).rstrip("。")
    return [bersih + "。", bersih + "か。", f"Apakah {a}?"]

# ---------- utama ----------
def potong(jp, rentang):
    hs = huruf(jp); rentang = [list(r) for r in rentang]
    for r in rentang:   # tanda baca bukan bagian jawaban
        while r[1] - r[0] > 1 and hs[r[1] - 1][0] in "、。！？": r[1] -= 1
        while r[1] - r[0] > 1 and hs[r[0]][0] in "、。！？": r[0] += 1
    (a, b), *lain = rentang
    if lain:
        (c, d) = lain[-1]
        return susun(hs[:a]) + "＿＿" + susun(hs[b:c]), susun(hs[a:b]) + "／" + susun(hs[c:d]), susun(hs[d:])
    return susun(hs[:a]), susun(hs[a:b]), susun(hs[b:])
def dari_tanda(s):
    """'前{答え}後' → (kalimat, rentang)"""
    rent, h, i = [], "", 0
    for p in re.split(r"(\{[^}]*\})", s):
        if p.startswith("{"): n = len(polos(h)); h += p[1:-1]; rent.append([n, len(polos(h))])
        else: h += p
    return h, rent
def cocok(c, pola):
    """Pola manual: regex, {..} = bagian yang dikosongkan, ~ / 〜 = jarak bebas. Tanpa {} berarti semuanya dikosongkan."""
    if "{" not in pola: pola = "〜".join("{" + p + "}" if "(?=" not in p else "{" + p[:p.index("(?=")] + "}" + p[p.index("(?="):] for p in pola.split("〜"))
    m = re.search(re.sub(r"[~〜]", ".*?", pola.replace("{", "(").replace("}", ")")), c)
    return [list(m.span(g + 1)) for g in range(len(m.groups()))] if m else None
def furi_dari(o, jw):
    """Pengecoh manual ikut memakai furigana jawaban kalau kanjinya sama."""
    for k, b in RUBY.findall(jw): o = re.sub(re.escape(k) + r"(?!\[)", f"{k}[{b}]", o)
    return o
def bentuk(c, rent, x):
    """Kata kerja tepat sebelum pola → soal memilih bentuknya."""
    kk = [k for k in x.get("kk") or [] if k]
    if not kk: return None
    a = rent[0][0]; pos = 0; calon = None
    for w in T(c):
        if w.feature.pos1 == "動詞" and pos < a: calon = (pos, w)
        pos += len(w.surface)
    if not calon: return None
    p, w = calon
    if a - p > 7 or (w.feature.orthBase or "") in ("居る", "いる", "ある", "なる", "しまう", "有る"): return None
    k = konjugasi(w.feature.orthBase or "", w.feature.cType or "")
    if not k: return None
    ben = [(len(v), n, v) for n, v in k.items() if n not in ("a", "zu", "kanou", "ukemi") and v and c.startswith(v, p) and p + len(v) >= a]
    if not ben: return None
    # bentuk yang dituju pola didahulukan, lalu yang terpanjang
    L, n, v = max(ben, key=lambda b: (b[1] in kk, b[0]))
    if n not in kk: return None
    semua = {m: k[m] for m in ("jisho", "te", "ta", "nai", "masu", "ba", "ikou")}
    salah = [f for m, f in semua.items() if m not in kk and f != v]
    if n in ("masu",): salah = [f for f in salah if not f.startswith(v + "ます")]
    return ([p, p + L], list(dict.fromkeys(salah)), k["jisho"]) if len(set(salah)) >= 3 else None

def main():
    tampil = "--tampil" in sys.argv; hilang = {}; gagal = []
    for lv in LVS:
        D = J(f"data/bunpou-{lv}.json"); man = MAN["rumpang"].get(lv, {}); out = {}; permuk = {}
        grup = {}
        if lv != "ir0":
            for gi, g in enumerate(J(f"data/bunpou-grup-{lv}.json")):
                for m in g["anggota"]: grup.setdefault(m["i"], set()).add(gi)
        for i, x in enumerate(D):
            if x.get("pindah"): continue
            e = out[i] = {}
            contoh = [[x["contoh"], x["arti_contoh"]]] + [[c["jp"], c["id"]] for c in x.get("contoh_lain") or []]
            soal = []
            m = man.get(str(i))
            if m is not None:
                for s in m:
                    if isinstance(s, str):
                        pola, op = s.rsplit("|", 1); ada = [(jp, r, ar, op.split(",")) for jp, ar in contoh for r in [cocok(polos(jp), pola)] if r]
                        if not ada: gagal.append(f"{lv} {i} MANUAL {pola} | {' ¦ '.join(polos(c[0]) for c in contoh)}")
                        soal += ada
                    else: jp, rent = dari_tanda(s[0]); soal.append((jp, rent, s[1], s[2]))
            else:
                for jp, ar in contoh:
                    c = polos(jp)
                    for v in kandidat(x):
                        r = cari(c, v)
                        if r: soal.append((jp, r, ar, None)); break
            if not soal: gagal.append(f"{lv} {i} {polos(x['pola'])[:40]} | {' ¦ '.join(polos(c[0]) for c in contoh)}")
            e["_s"] = soal; permuk[i] = soal
            e["t"] = tabel(x)
            ks = []
            for jp, _ in contoh + [[s[0], s[2]] for s in soal]:
                a, h = kosakata(jp, [], {polos(x["kata"])})
                ks += [q for q in a if q[0] not in [z[0] for z in ks]]
                for w in h: hilang.setdefault(w, []).append(f"{lv}{i}")
            e["k"] = ks[:10]
            mq = MAN["tanya"].get(lv, {}).get(str(i))
            e["q"] = mq or [q for q in [tanya(*contoh[0])] if q and lv in ("n5", "n4", "ir0", "n3")]
        # pengecoh: bentuk permukaan pola lain yang penyambungnya mirip, beda kelompok, beda arti
        sambung = {i: next((f for p, f in AWAL for r in (D[i]["rumus"] if isinstance(D[i]["rumus"], list) else [D[i]["rumus"]])[:1] if re.match(p, r)), "") for i in out}
        for i, e in out.items():
            rnd = random.Random(f"{lv}-{i}"); arti_i = {w for w in re.findall(r"[a-z]{4,}", D[i]["arti"].lower())}; rum = polos(" ".join(D[i]["rumus"]))
            e["r"] = []; e["b"] = []
            for jp, rent, ar, pilih in e.pop("_s"):
                a, jw, z = potong(jp, rent); dua = "／" in jw; akhir = polos(z)[:1] in ("", "。", "？", "！", "」", "か", "よ", "ね"); pj = polos(jw)
                calon = []
                for j, ss in permuk.items():
                    if j == i or (grup.get(i, {0}) & grup.get(j, {1})) or str(j) in MAN["jangan"].get(lv, {}).get(str(i), []): continue
                    if arti_i & set(re.findall(r"[a-z]{4,}", D[j]["arti"].lower())): continue
                    for jp2, r2, _, pilih2 in ss[:1]:
                        if pilih2: continue   # jawaban tulisan tangan hanya cocok di soalnya sendiri
                        a2, j2, z2 = potong(jp2, r2); p2 = polos(j2)
                        if ("／" in j2) != dua or p2 == pj or p2 in rum or p2 in pj or pj in p2 or len(p2) > 12 or not re.search("[ぁ-ん一-鿿]", p2): continue
                        ak2 = polos(z2)[:1] in ("", "。", "？", "！", "」", "か", "よ", "ね")
                        if pj[0] in "てで" and p2[0] in "てで" and len(p2) > 1 and sambung[j] == "te": p2 = pj[0] + p2[1:]
                        skor = (sambung[j] == sambung[i]) * 3 + (ak2 == akhir) * 3 - abs(len(p2) - len(pj)) * .5 + bool(re.search("[一-鿿]", p2)) * (-.3) + rnd.random() * 1.5
                        calon.append((skor, p2 if not RUBY.search(j2) or p2 != polos(j2) else j2))
                calon.sort(reverse=True); op = list(dict.fromkeys(c[1] for c in calon))[:6]
                if pilih: op = [furi_dari(o, jw) for o in pilih]
                if dua and len(op) < 3: op = [o for o in MAN["dua"] if o != pj and o.split("／")[0] not in pj][:5]
                if len(op) >= 3: e["r"].append([a, jw, z, ar, op])
                b = bentuk(polos(jp), rent, D[i])
                if b:
                    a, jw, z = potong(jp, [b[0]]); e["b"].append([a, jw, z, ar, b[1], b[2]])
            if tampil: print(lv, i, polos(D[i]["pola"])[:22], *[f"| {polos(a)}【{polos(j)}】{polos(z)} <{','.join(polos(o) for o in op[:4])}>" for a, j, z, _, op in e["r"]], *[f"‖ {polos(j)}:{'/'.join(s[:4])}" for a, j, z, _, s, d in e["b"]])
            for k in [k for k, v in e.items() if not v]: del e[k]
        for e in out.values():
            for r in e.get("r", []):   # それ dan あれ sama-sama "itu": jangan jadi pengecoh satu sama lain
                for g in KEMBAR:
                    if r[1] in g:
                        r[4] = ["だれ" if x in g else x for x in r[4]]
        json.dump({str(i): e for i, e in out.items()}, open(f"data/bunpou-latih-{lv}.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        n = len(out); print(f"## {lv}: {n} pola · rumpang {sum('r' in e for e in out.values())} · bentuk {sum('b' in e for e in out.values())} · tabel {sum('t' in e for e in out.values())} · kosakata {sum('k' in e for e in out.values())} · tanya {sum('q' in e for e in out.values())}")
    print("\n".join(["-- tanpa rumpang:"] + gagal)); hs = sorted(hilang.items(), key=lambda z: -len(z[1])); print("-- tanpa arti:", len(hs), " ".join(f"{w}:{len(v)}" for w, v in hs))
if __name__ == "__main__": main()
