#!/usr/bin/env python3
"""Rapikan notasi rumus di data/bunpou-*.json: "KK bentuk て" → "KKて", "[KK-て] ＋" → "KKて + ", "V-nai" → "KKない". Idempoten, struktur file tetap."""
import json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
GANTI = [
    (r"KK (?:transitif )?bentuk ます dicoret", "KKます (buang ます)"), (r"KK transitif bentuk て", "KK transitif て"),
    (r"KK (bentuk )?volisional(?: \(意[^)]*\))?", "KKよう (bentuk ajakan)"), (r"KK bentuk potensial", "KK potensial"),
    (r"KK bentuk pasif", "KK pasif"), (r"KK bentuk biasa", "KK biasa"), (r"KK bentuk kamus", "KKる"),
    (r"KK bentuk ている", "KKている"), (r"KK bentuk (なくて|ない|られない|ば|ようになる|る|て|た|なる|たい|ます)", r"KK\1"),
    (r"(KS(?:い|な)?) bentuk (ない|て|ば|なる|く|かろう)", r"\1 bentuk \2"),
    (r"(KS(?:い|な)?) bentuk biasa", r"\1 biasa"), (r"(KB|KSい|KSな|KK / KS(?:い)?) bentuk biasa", r"\1 biasa"),
    (r"KS bentuk て", "KSて"),
]
JFT = [(r"\[KK-([ぁ-ん]+)\]", r"KK\1"), (r"\[KK-ます([^\]]*)\]", r"KKます\1"), (r"\[KK 普通形\]", "KK biasa"), (r"\[KK kamus\]", "KKる"), (r"\[KK kamus／ない\]", "KKる／KKない"),
       (r"\[(KB\d?|KSい|KSな|KS|KK)\]", r"\1"), (r"\s*＋\s*", " + "), (r"（buang ます）", " (buang ます)")]
BJT = [(r"V-nai\(tanpa ない\)", "KKない (buang ない)"), (r"V-nai", "KKない"), (r"V-masu", "KKます (buang ます)"), (r"V-辞書形", "KKる"), (r"V-biasa", "KK biasa"), (r"V・A biasa", "KK / KSい biasa"),
       (r"V-te|V-て", "KKて"), (r"V-ta|V-た", "KKた"), (r"な-adj", "KSな"), (r"い-adj", "KSい"), (r"\bN\b", "KB"), (r"\bV\b", "KK"), (r"\bA\b(?= biasa)", "KSい")]
def rapi(t, aturan):
    for a, b in aturan: t = re.sub(a, b, t)
    return t
n = 0
for lv in ["n5", "n4", "n3", "n2", "n1", "ir0", "bjt"]:
    f = f"data/bunpou-{lv}.json"; raw = open(f, encoding="utf-8").read(); d = json.loads(raw)
    at = BJT if lv == "bjt" else JFT + GANTI if lv == "ir0" else GANTI
    for x in d:
        lama = x["rumus"]
        # furigana 意向形 dibuang dulu supaya notasinya seragam
        baru = [rapi(r, at) for r in lama] if isinstance(lama, list) else rapi(lama, at)
        if baru != lama: x["rumus"] = baru; n += 1
    ind = 1 if raw.startswith("[\n {") else 2 if raw.startswith("[\n  {") else None
    out = json.dumps(d, ensure_ascii=False, indent=ind) if ind else json.dumps(d, ensure_ascii=False, separators=(",", ":") if '":"' in raw[:200] else (", ", ": "))
    open(f, "w", encoding="utf-8").write(out + ("\n" if raw.endswith("\n") else ""))
print("rumus dirapikan:", n)
