#!/usr/bin/env python3
"""Paket 21-30 (istilah & alat): dibuat dari vocab.json + alat.json -> p21.txt..p30.txt. Hasilnya dibaca build.py."""
import json, re, os, random, difflib, collections
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, "..", "..", "..", "data", "ssw", "building-cleaning")
V = json.load(open(os.path.join(D, "vocab.json"), encoding="utf-8"))["items"]
A = json.load(open(os.path.join(D, "alat.json"), encoding="utf-8"))["items"]
rnd = random.Random("bc-istilah-1")
KJ = re.compile(r"[一-鿿々]"); KATA = re.compile(r"^[ァ-ヺー・]+$")
SKIP = set()  # istilah yang dibuang setelah diperiksa manual
def furi(v):
    s, out, i = v["kata"], "", 0
    seg = sorted((x.split("|") for x in v.get("rb") or []), key=lambda x: -len(x[0]))
    while i < len(s):
        for k, r in seg:
            if s.startswith(k, i): out += "{%s|%s}" % (k, r); i += len(k); break
        else:
            if KJ.match(s[i]): return None
            out += s[i]; i += 1
    return out
STOP = set("yang dan atau di ke dari untuk dengan pada tidak orang hal ~ cara alat jenis bagian secara para saat itu ini agar bisa harus lain".split())
def stem(w):
    w = re.sub(r"^(meng|meny|mem|men|me|peng|peny|pem|pen|pe|ber|ter|di|se)(?=\w{4})", "", w)
    return re.sub(r"(kan|an|nya|i)$", "", w) if len(w) > 5 else w
def kunci(a): return {stem(w) for w in re.findall(r"[a-z]+", a.lower()) if w not in STOP and len(w) > 2} or {a.lower()}
def beda(x, y):
    """False bila dua istilah berisiko sama-sama benar."""
    if x["kata"] == y["kata"] or x["kana"] == y["kana"]: return False
    if x["kata"] in y["kata"] or y["kata"] in x["kata"]: return False
    a, b = kunci(x["arti"]), kunci(y["arti"])
    return bool(a and b) and not (a & b)
pool, seen_k, seen_a = [], set(), set()
for v in V:
    if v["cat"].startswith("Bunpou") or v["cat"].startswith("Hiragana") or "〜" in v["kata"] or "～" in v["kata"] or v["kata"] in SKIP: continue
    if not (KJ.search(v["kata"]) or KATA.match(v["kata"])) or len(v["arti"]) > 70: continue
    if (KJ.search(v["kata"]) and len(KJ.findall(v["kata"])) < 2) or (KATA.match(v["kata"]) and len(v["kata"]) < 3): continue  # buang kata umum 1 kanji / potongan
    f = furi(v); a = v["arti"].lower().strip()
    if f is None or v["kata"] in seen_k or a in seen_a: continue
    seen_k.add(v["kata"]); seen_a.add(a); v["f"] = f; pool.append(v)
def mirip(x, y, mode):
    s = len(set(KJ.findall(x["kata"])) & set(KJ.findall(y["kata"]))) * 2.0
    s += difflib.SequenceMatcher(None, x["kana"], y["kana"]).ratio() * (2.5 if mode == "baca" else 1.0)
    s += (x["cat"] == y["cat"]) * 0.6 + (x["bab"] == y["bab"]) * 0.4 + (bool(KJ.search(x["kata"])) == bool(KJ.search(y["kata"]))) * 1.0
    return s - abs(len(x["kana"]) - len(y["kana"])) * 0.12
def pengecoh(v, mode, n=3):
    c = [y for y in pool if beda(v, y) and (mode != "baca" or KJ.search(y["kata"]))]
    c.sort(key=lambda y: (-mirip(v, y, mode), y["id"])); out = []
    for y in c:
        if all(beda(y, z) for z in out): out.append(y)
        if len(out) == n: return out
    raise SystemExit("kurang pengecoh " + v["kata"])
# istilah domain dulu, kata umum belakangan
prio = lambda v: (v["cat"] == "Istilah materi", not KJ.search(v["kata"]))
rnd.shuffle(pool); urut = sorted(pool, key=prio)
kanji = [v for v in urut if KJ.search(v["kata"])]
alat_ok = [x for x in A]
rnd.shuffle(alat_ok)
pakai = set()
def ambil(n, syarat=lambda v: True):
    out = []
    for v in urut:
        if v["id"] not in pakai and syarat(v):
            out.append(v); pakai.add(v["id"])
            if len(out) == n: return out
    raise SystemExit("istilah habis")
N = 10
# per paket: 4 alat, 9 arti->istilah, 8 istilah->arti, 9 cara baca, 12 B/S arti, 8 B/S cara baca
need = N * (9 + 8 + 9 + 12 + 8)
terpilih = ambil(need)
rnd.shuffle(terpilih)
punya_kanji = [v for v in terpilih if KJ.search(v["kata"])]; tanpa = [v for v in terpilih if not KJ.search(v["kata"])]
assert len(punya_kanji) >= N * 17, (len(punya_kanji), len(tanpa))
bacaQ = punya_kanji[:N * 17]; sisa = punya_kanji[N * 17:] + tanpa; rnd.shuffle(sisa)
def blok(head, q, qj, e, ej, opts=()):
    return "\n".join([head, "Q " + q, "QJ " + qj] + [f"{s} {i} ~ {j}" for s, i, j in opts] + ["E " + e, "EJ " + ej])
def jelas(v): return (v["kata"] if v["kata"] == v["kana"] else f"{v['kata']} ({v['kana']})") + f" = {v['arti']}."
for p in range(N):
    out = [f"; Paket {21+p} (istilah & alat) - dibuat oleh gen_istilah.py, jangan edit manual"]
    baca = bacaQ[p*17:(p+1)*17]; umum = sisa[p*29:(p+1)*29]
    # alat: 4 per paket, tiap alat dipakai sekali
    for x in alat_ok[p*4:(p+1)*4]:
        kandidat = [y for y in A if y["id"] != x["id"]]
        kandidat.sort(key=lambda y: (-(len(set(x["arti"].lower().split()) & set(y["arti"].lower().split())) + difflib.SequenceMatcher(None, x["jp"], y["jp"]).ratio()), y["id"]))
        ganti = {"タオル": ["自在ぼうき", "バケツ", "スクレーパー"], "湿式モップ（ワンタッチモップ）": ["乾式モップ", "自在ぼうき", "モップ絞り器"]}
        if x["jp"] in ganti:
            kandidat = [next(y for y in A if y["jp"] == j) for j in ganti[x["jp"]]]
        def af(y):
            f = furi({"kata": y["jp"], "rb": next((v.get("rb") for v in V if v["id"] == y.get("vid")), None)})
            if f: return f
            k = re.sub(r"[（(].*", "", y["kana"]); j = re.sub(r"[（(].*", "", y["jp"])
            if not KJ.search(j): return y["jp"]
            a_, b_ = j.split("・"), k.split("・")
            m = "・".join("{%s|%s}" % t for t in zip(a_, b_)) if len(a_) == len(b_) else "{%s|%s}" % (j, k)
            return m + y["jp"][len(j):].replace("型", "{型|がた}")
        opts = [("+", x["jp"], af(x))] + [("-", y["jp"], af(y)) for y in kandidat[:3]]
        out.append(blok("@PG bab3", f"Alat mana yang sesuai dengan keterangan ini? “{x['fungsi']}”", f"{{次|つぎ}}の{{説明|せつめい}}に{{合|あ}}う{{道具|どうぐ}}はどれですか。「{x['fungsi']}」",
                        f"{x['jp']} = {x['arti']}. {x['fungsi']}", f"{af(x)}です。", opts))
    for v in umum[:9]:
        o = [("+", v["kata"], v["f"])] + [("-", y["kata"], y["f"]) for y in pengecoh(v, "kata")]
        out.append(blok(f"@PG {v['bab']}", f"Istilah Jepang mana yang artinya “{v['arti']}”?", f"「{v['arti']}」という{{意味|いみ}}の{{言葉|ことば}}はどれですか。", jelas(v), f"{v['f']}です。", o))
    for v in umum[9:17]:
        o = [("+", v["arti"], v["arti"])] + [("-", y["arti"], y["arti"]) for y in pengecoh(v, "arti")]
        out.append(blok(f"@PG {v['bab']}", f"Apa arti istilah 「{v['kata']}」?", f"「{v['f']}」の{{意味|いみ}}はどれですか。", jelas(v), f"{v['f']}の{{意味|いみ}}です。", o))
    for v in baca[:9]:
        o, ada = [("+", v["kana"], v["kana"])], {v["kana"]}
        for y in pengecoh(v, "baca", 3):
            o.append(("-", y["kana"], y["kana"])); ada.add(y["kana"])
        out.append(blok(f"@PG {v['bab']}", f"Bagaimana cara membaca 「{v['kata']}」 ({v['arti']})?", f"「{v['kata']}」の{{読|よ}}み{{方|かた}}はどれですか。", jelas(v), f"{v['f']}です。", o))
    benar = [True]*4 + [False]*6 + [True]*5 + [False]*5; rnd.shuffle(benar)
    for k, v in enumerate(umum[17:29]):
        b = benar[k]; y = v if b else pengecoh(v, "arti", 1)[0]
        out.append(blok(f"@MB {v['bab']} {'B' if b else 'S'}", f"Istilah 「{v['kata']}」 artinya “{y['arti']}”.", f"「{v['f']}」は「{y['arti']}」という{{意味|いみ}}である。",
                        ("Benar. " if b else "Salah. ") + jelas(v) + ("" if b else f" Arti “{y['arti']}” milik {y['kata']}."), ("○。" if b else "×。") + f"{v['f']}の{{意味|いみ}}を{{確認|かくにん}}しましょう。"))
    for k, v in enumerate(baca[9:17]):
        b = benar[12+k]; y = v if b else pengecoh(v, "baca", 1)[0]
        out.append(blok(f"@MB {v['bab']} {'B' if b else 'S'}", f"「{v['kata']}」 ({v['arti']}) dibaca “{y['kana']}”.", f"「{v['kata']}」の{{読|よ}}み{{方|かた}}は「{y['kana']}」である。",
                        ("Benar. " if b else "Salah. ") + jelas(v), ("○。" if b else "×。") + f"{v['f']}と{{読|よ}}みます。"))
    open(os.path.join(H, f"p{21+p}.txt"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print("pool", len(pool), "dipakai", len(pakai))
