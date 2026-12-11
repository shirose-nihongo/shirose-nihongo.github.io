"""Hotel (accommodation): pastikan semua kata di materi bisa dipencet.
1) tambah entri kamus untuk kata furigana yang belum ada; 2) tambah kosakata katakana yang belum ada;
3) hubungkan SEMUA kosakata ke subbab tempat katanya muncul (field src). Idempoten."""
import json, re, glob
from pathlib import Path
R = Path(__file__).resolve().parents[2]
RB = re.compile(r"\{([^|{}]+)\|[^{}]+\}")
KAMUS = {  # kata: [bacaan sesuai konteks teks, arti]
 "止まっ": ["どまっ", "berhenti (立ち止まる = berhenti sejenak di tempat)"],
 "視覚障がい": ["しかくしょうがい", "gangguan penglihatan (tamu tunanetra / penyandang disabilitas netra)"],
 "視覚障害": ["しかくしょうがい", "gangguan penglihatan"],
 "未然防止策": ["みぜんぼうしさく", "langkah pencegahan sebelum terjadi (mis. mencegah kecelakaan)"],
}
VOCAB_BARU = [  # kata, kana, romaji, arti, cat, bab, src
 ("ハウスキーピング", "はうすきーぴんぐ", "hausukīpingu", "Housekeeping (bagian kebersihan kamar & area dalam hotel)", "Housekeeping", "bab1", ["b1s1"]),
]
# 1) kamus
mp = R / "tools/ssw/kamus_manual.json"; txt = open(mp, encoding="utf8").read().rstrip()
man = json.loads(txt)
extra = [k for k in KAMUS if k not in man]
if extra:  # tambah di akhir tanpa memformat ulang file
    add = ",\n".join(json.dumps(k, ensure_ascii=False) + ":" + json.dumps(KAMUS[k], ensure_ascii=False) for k in extra)
    open(mp, "w", encoding="utf8").write(txt[:-1].rstrip() + ",\n" + add + "\n}\n")
kp = R / "data/ssw/kamus.json"; km = json.load(open(kp, encoding="utf8")); km.update(KAMUS)
json.dump(km, open(kp, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
# 2) vocab
vp = R / "data/ssw/accommodation/vocab.json"; V = json.load(open(vp, encoding="utf8")); items = V["items"]
have = {v["kata"] for v in items}; n0 = len(items)
nid = 1 + max([int(re.sub(r"\D", "", v["id"])) for v in items if v["id"].startswith("ac-x")] or [0])
for kata, kana, ro, arti, cat, bab, src in VOCAB_BARU:
    if kata in have: continue
    items.append({"id": f"ac-x{nid:03d}", "kata": kata, "kana": kana, "romaji": ro, "arti": arti, "cat": cat, "bab": bab, "src": src, "tek": 1, "auto": True}); nid += 1
# 3) src dari teks
def strs(o, acc):
    if isinstance(o, str): acc.append(o)
    elif isinstance(o, dict): [strs(v, acc) for v in o.values()]
    elif isinstance(o, list): [strs(v, acc) for v in o]
sub = {}
for f in sorted(glob.glob(str(R / "data/ssw/accommodation/bab*.json"))):
    d = json.load(open(f, encoding="utf8"))["bab"]
    for b in ([d] if "subs" in d else list(d.values())):
        for s in b["subs"]:
            acc = []; strs((s.get("full") or {}).get("jp"), acc); sub[s["id"]] = RB.sub(r"\1", "".join(acc))
added = 0
for v in items:
    k = re.sub(r"[（(].*?[）)]|[〜~]", "", v["kata"]).strip() or v["kata"]
    hit = [sid for sid, t in sub.items() if k and k in t]
    cur = list(v.get("src") or []); new = cur + [h for h in hit if h not in cur]
    if len(new) != len(cur): added += len(new) - len(cur); v["src"] = new
json.dump(V, open(vp, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print("vocab", n0, "->", len(items), "| tautan subbab +", added, "| tanpa src:", sum(1 for v in items if not v.get("src")))
