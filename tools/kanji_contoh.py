"""Isi contoh kalimat kanji (field `kal`) yang masih kosong / tidak memuat katanya.

Dipakai detail kanji di menu Kanji DAN Silabus (JLPT N5-N1 + JFT).
Sumber, berurutan: tools/kanji_contoh/*.txt (ditulis tangan) → contoh kosakata/bunpou → bank soal silabus.
Baris berkas tulis tangan: kata|kalimat, furigana 漢字[かんじ] minimal untuk katanya|arti Indonesia
Pakai: pip install sudachipy sudachidict_core; python3 tools/kanji_contoh.py [--tulis] [--sisa] [level ...]
"""
import functools, glob, json, re, sys
from sudachipy import dictionary

LV = ["n5", "n4", "n3", "n2", "n1"]
KJ = r"[\u3400-\u9fff々]"
L = lambda p: json.load(open(p, encoding="utf-8"))
@functools.lru_cache(None)
def polos(s):
    return re.sub(r"\[[^\]]*\]", "", s or "").replace(" ", "")
hira = lambda s: "".join(chr(ord(c) - 96) if "ァ" <= c <= "ヶ" else c for c in s)
tok = dictionary.Dictionary().tokenizer()


def bentuk(k):
    """Bentuk yang dicari di kalimat: kata utuh tanpa tempelan, lalu batang kata berubah (太る → 太ら/太り/太っ)."""
    k = re.sub(r"[（(][^）)]*[）)]|[〜~～○！!\s]", "", k)
    out = []
    for p in re.split(r"[／/]", k):
        p = re.sub(r"(する|な)$", "", p) if re.search(KJ + r"(する|な)$", p) else p
        if not re.search(KJ, p):
            continue
        ub = {"る": "らりるれろっ", "う": "わいうえおっ", "く": "かきくけこい", "ぐ": "がぎぐげごい", "す": "さしすせそ", "つ": "たちつてとっ",
              "む": "まみむめもん", "ぶ": "ばびぶべぼん", "ぬ": "なにぬねのん", "い": "いくかけさ"}
        m = re.search(KJ + r"[ぁ-ん]*([るうくぐすつむぶぬい])$", p)
        if m:
            batang = re.escape(p[:-1])
            ichidan = m.group(1) == "る" and re.search(r"[いきしちにひみりぎじびえけせてねへめれげぜでべ]る$", p)
            out.append(batang + ("" if ichidan else f"[{ub[m.group(1)]}]"))
        else:
            out.append(re.escape(p))
    return out


@functools.lru_cache(None)
def pola(k):
    satu = re.fullmatch(KJ, re.sub(r"[〜（）\s]", "", k))   # kata satu huruf (竹, 弓) harus berdiri sendiri, bukan potongan kata majemuk
    return re.compile("|".join(rf"(?<!{KJ}){b}(?!{KJ})" if satu else b for b in bentuk(k)) or r"(?!)")


def cocok(k, s):
    return bool(pola(k).search(polos(s)))


# Bacaan kamus yang kurang lazim untuk kata yang berdiri sendiri.
BIASA = {"私": "わたし", "日本": "にほん", "米": "こめ", "業": "ぎょう", "界": "かい", "帝": "てい"}


def furi(kal, kata="", kana=""):
    """Kalimat polos → berfurigana. Kata target memakai bacaan dari data, sisanya dari kamus Sudachi."""
    out = []
    def pasang(teks, baca):
        m = re.fullmatch(rf"([^\u3400-\u9fff々]*)(.*?)([ぁ-んァ-ヶー]*)", teks)
        aw, inti, ak = m.groups()
        b = hira(baca)
        if not inti or (aw and not b.startswith(hira(aw))) or (ak and not b.endswith(hira(ak))):
            return None
        b = b[len(aw):len(b) - len(ak) if ak else None]
        if re.fullmatch(KJ + "+", inti):
            return f"{aw}{inti}[{b}]{ak}" if b else None
        m = re.fullmatch(rf"({KJ}+)([ぁ-んァ-ヶー]+)({KJ}+)", inti)   # 取り替
        mb = m and re.fullmatch(f"(.+?){hira(m[2])}(.+)", b)
        return f"{aw}{m[1]}[{mb[1]}]{m[2]}{m[3]}[{mb[2]}]{ak}" if mb else None
    bagian = re.split(f"({re.escape(kata)})", kal) if kata and kana else [kal]
    for b in bagian:
        if b == kata and kana and re.search(KJ, kata):
            p = pasang(kata, kana)
            if p:
                out.append(p); continue
        for t in tok.tokenize(b):
            s = t.surface()
            out.append(s if not re.search(KJ, s) else (pasang(s, BIASA.get(s, t.reading_form())) or s))
    return "".join(out)


def korpus():
    """{lv: [(kalimat, arti)]} berfurigana dari kosakata & bunpou."""
    out = {}
    for lv in LV + ["ir0"]:
        o = out[lv] = []
        for f in ("bunpou", "kosakata"):
            for x in L(f"data/{f}-{lv}.json"):
                for j, a in [(x.get("contoh"), x.get("arti_contoh"))] + [(c.get("jp"), c.get("id")) for c in x.get("contoh_lain") or []]:
                    if j and a and 6 <= len(polos(j)) <= 45:
                        o.append((j, a))
    return out


def soal():
    """{kata: (kalimat polos, arti)} dari bank soal silabus (soal cara baca)."""
    out = {}
    for lv in LV:
        for f in sorted(glob.glob(f"data/silabus/{lv}-soal-*.json")):
            for qs in L(f).values():
                for q in qs:
                    m = re.search(r"<u>(.*?)</u>", q.get("q", ""))
                    if q["tipe"] == "yomi" and m and q["ex"].get("terjemahan"):
                        out.setdefault(m[1], (re.sub(r"</?u>", "", q["q"]), q["ex"]["terjemahan"], q["opts"][q["ans"]]))
    return out


def tangan(lv):
    out = {}
    for f in sorted(glob.glob(f"tools/kanji_contoh/{lv}*.txt")):
        for b in open(f, encoding="utf-8"):
            if b.strip():
                k, j, a = b.rstrip("\n").split("|")
                # Bagian yang sudah berbacaan dipertahankan, kanji lain diberi bacaan dari kamus.
                j = "".join(b if "[" in b else furi(b) for b in re.split(rf"({KJ}+\[[^\]]+\])", j))
                out.setdefault(k, []).append({"j": j, "a": a})
    # Kalimat kedua dari Jitendex (Tatoeba, CC BY 2.0 FR), diterjemahkan ke Indonesia; "t" = tampilkan kredit.
    for b in open("tools/kanji_contoh/jitendex.tsv", encoding="utf-8"):
        l, k, j, a = b.rstrip("\n").split("|")
        if l == lv and k in out:
            j = "".join(x if "[" in x else furi(x) for x in re.split(rf"({KJ}+\[[^\]]+\])", j))
            out[k].append({"j": j, "a": a, "t": 1})
    return out


def main():
    K, S = korpus(), soal()
    lvs = [x for x in LV + ["ir0"] if x in sys.argv] or LV + ["ir0"]
    for lv in lvs:
        p = f"data/kanji-{lv}.json" if lv == "ir0" else f"data/kanji-kata-{lv}.json"
        d, T = L(p), tangan(lv)
        urut = ["ir0", "n5", "n4", "n3"] if lv == "ir0" else LV[:LV.index(lv) + 1][::-1]
        pool = [s for l in urut for s in K[l]]
        st = {"tetap": 0, "tangan": 0, "korpus": 0, "soal": 0}; sisa = []
        for x in d:
            if x.get("pindah"):
                continue
            k = x["k"]
            if k in T: x["kal"] = T[k]; st["tangan"] += 1; continue
            if lv == "ir0":   # JFT: kanji satuan → kalimat yang memuat kata contohnya, kata paling mudah dulu
                if x.get("kal"): st["tetap"] += 1; continue
                hasil, pakai = [], set()
                for c in (x.get("c") or []) + [{"k": k}]:
                    for j, a in pool:
                        if j not in pakai and (cocok(c["k"], j) if c["k"] != k or "r" in c else k in polos(j)):
                            hasil.append({"j": j, "a": a}); pakai.add(j); break
                    if len(hasil) == 3: break
                if hasil: x["kal"] = hasil; st["korpus"] += 1
                else: sisa.append(x)
                continue
            lama = x.get("kal") or []
            ok = (lambda s: k in polos(s)) if x.get("satuan") else (lambda s: cocok(k, s))
            if any(ok(s["j"]) for s in lama): st["tetap"] += 1; continue
            h = [{"j": j, "a": a} for j, a in pool if ok(j)][:2]
            if h: x["kal"] = h; st["korpus"] += 1; continue
            if k in S:
                j, a, r = S[k]
                x["kal"] = [{"j": furi(j, k, r), "a": a}]; st["soal"] += 1; continue
            sisa.append(x)
        print(lv, st, "sisa", len(sisa), file=sys.stderr)
        if "--sisa" in sys.argv:
            print(" ".join(f"{x['k']}({x.get('kana', '')})" for x in sisa))
        if "--tulis" in sys.argv:
            rapat = ":" in open(p, encoding="utf-8").read(20) and '": ' not in open(p, encoding="utf-8").read(40)
            json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":") if rapat else None)


if __name__ == "__main__":
    main()
