#!/usr/bin/env python3
"""Frekuensi kosakata/kanji/bunpou di korpus OCR JLPT, diukur per paket.

pip install fugashi unidic-lite
python3 tools/jlpt_frekuensi.py <folder-corpus>   # <level>-<tahun>-<bulan>/NN.txt
python3 tools/jlpt_frekuensi.py --self-check
Hanya lemma/kanji/pola + angka yang ditulis; teks korpus tidak disalin.
"""
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

import fugashi

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "jlpt-frekuensi"
MIN_PAKET = 2
SEP = "\x01"
KANJI = r"\u4e00-\u9fff々"
JP = rf"ぁ-ゖァ-ヺー{KANJI}"
ISI = {"名詞", "動詞", "形容詞", "形状詞", "副詞", "接続詞", "代名詞", "連体詞", "感動詞"}
tagger = fugashi.Tagger()


def tokenize(text):
    # OCR sering menyisipkan spasi di antara huruf Jepang
    text = re.sub(rf"(?<=[{JP}])[ \t　]+(?=[{JP}])", "", text)
    out = []
    for line in text.splitlines():
        for w in tagger(line):
            f = w.feature
            out.append((w.surface, f.orthBase or w.surface, (f.lemma or "").split("-")[0],
                        f.pos1, f.pos2, w.is_unk))
        out.append(("\n", "\n", "", "補助記号", "", False))
    return out


def kata_isi(tokens):
    """(lemma, bentuk_dasar) untuk kata isi yang lolos saringan noise."""
    for i, (s, base, lemma, p1, p2, unk) in enumerate(tokens):
        if unk or p1 not in ISI or p2 in ("固有名詞", "数詞") or not re.fullmatch(f"[{JP}]+", s):
            continue
        # satu huruf lepas hampir selalu sampah OCR; terima hanya bila diikuti partikel
        if len(s) == 1 and (not re.match(f"[{KANJI}]", s) or i + 1 >= len(tokens) or tokens[i + 1][3] != "助詞"):
            continue
        yield lemma or base, base


def load(kind, level):
    return json.loads((ROOT / "data" / f"{kind}-n{level}.json").read_text(encoding="utf-8"))


def kosakata_repo(level):
    """Bentuk yang sudah ada di level ini atau lebih mudah: (tulisan+lemma, kana)."""
    tulis, kana = set(), set()
    for lv in range(level, 6):
        for e in load("kosakata", lv):
            for field, target in (("kata", tulis), ("kana", kana)):
                for v in re.split(r"[／/・、]", re.sub(r"\[.*?\]|（.*?）|\(.*?\)|[～〜]", "", e[field])):
                    v = v.strip()
                    target.add(v)
                    target.add(re.sub(r"(する|な|に)$", "", v) or v)
                    toks = [t for t in tokenize(v) if t[0] != "\n"]
                    # entri satu kata (+する/な): samakan juga lewat lemma-nya
                    if toks and all(t[1] in ("為る", "する", "だ", "な") for t in toks[1:]):
                        target.add(toks[0][2])
    return tulis, kana


def ada(lemma, bases, tulis, kana):
    forms = {lemma} | set(bases)
    return bool(forms & tulis) or any(re.fullmatch("[ぁ-ゖァ-ヺー]+", b) and b in kana for b in bases)


def varian_pola(pola):
    """Daftar regex untuk satu pola; [] bila tidak bisa dicocokkan otomatis."""
    p = re.sub(r"[①②③]|（[^）]*）|\([^)]*\)", "", pola)
    p = re.sub(r"kata (kerja|benda|sifat)(\[(て|た|ない)\])?|KK(\[て\])?|KB", lambda m: m[3] or ("て" if m[4] else "〜"), p)
    # "が/と" = pilihan satu huruf di tengah pola, bukan dua pola; kalau dipecah, cocok di mana saja
    if re.search(r"(?<![ぁ-ゖ])[ぁ-ゖ][/／][ぁ-ゖ](?![ぁ-ゖ])", p):
        return []
    # dua bacaan: kanji apa adanya, dan diganti kana dari [..]
    ruby = rf"[{KANJI}]+\[([ぁ-ゖ]+)\]"
    out = []
    for teks in {re.sub(r"\[[ぁ-ゖ]+\]", "", p), re.sub(ruby, r"\1", p)}:
        for alt in re.split(r"[・/／、]|\s{2,}| / ", teks):
            alt = alt.replace("+", "").replace(" ", "").strip("〜～…")
            parts = [x for x in re.split(r"[〜～…]+", alt) if x]
            if not parts or not all(re.fullmatch(f"[{JP}]+", x) for x in parts):
                continue
            rx = []
            for x in parts:
                chars = [re.escape(c) for c in x]
                if x[0] == "て":
                    chars[0] = "[てで]"
                rx.append(SEP + f"{SEP}?".join(chars) + f"(?={SEP})")
            out.append((re.compile(rf"(?:[^\n。]{{0,40}}?)".join(rx)), len("".join(parts))))
    return out


def teks_pola(tokens):
    """Dua versi (permukaan, bentuk kamus) dengan batas token, agar pola tak cocok di tengah kata."""
    return [SEP + SEP.join(t[i] for t in tokens) + SEP for i in (0, 1)]


def analisis(corpus, level):
    pakets = sorted(d for d in corpus.glob(f"n{level}-*") if d.is_dir())
    kata, kanji, pola = Counter(), Counter(), Counter()
    bases = defaultdict(Counter)
    bunpou = {e["pola"]: varian_pola(e["pola"]) for e in load("bunpou", level)}
    for d in pakets:
        tokens = tokenize("\n".join(f.read_text(encoding="utf-8", errors="replace") for f in sorted(d.glob("*.txt"))))
        isi = list(kata_isi(tokens))
        for lemma, base in isi:
            bases[lemma][base] += 1
        kata.update({lemma for lemma, _ in isi})
        # kanji hanya dari kata yang lolos saringan yang sama
        kanji.update({c for _, base in isi for c in re.findall(f"[{KANJI}]", base) if c != "々"})
        teks = teks_pola(tokens)
        pola.update(p for p, rxs in bunpou.items() if any(r.search(t) for r, _ in rxs for t in teks))

    tulis, kana = kosakata_repo(level)
    kanji_ada = {e["k"] for lv in range(level, 6) for e in load("kanji", lv)}
    urut = lambda rows, key: sorted(rows, key=lambda r: (-r["paket"], r[key]))
    return {
        "level": f"N{level}",
        "paket_total": len(pakets),
        "kosakata": urut([{"kata": bases[w].most_common(1)[0][0], "paket": n,
                           "sudah_ada": ada(w, bases[w], tulis, kana)}
                          for w, n in kata.items() if n >= MIN_PAKET], "kata"),
        "kanji": urut([{"kanji": k, "paket": n, "sudah_ada": k in kanji_ada}
                       for k, n in kanji.items() if n >= MIN_PAKET], "kanji"),
        "bunpou": urut([{"pola": p, "paket": n, "sudah_ada": True,
                         # pola sangat pendek rawan salah cocok
                         "rawan": min(n for _, n in bunpou[p]) <= 2}
                        for p, n in pola.items() if n >= MIN_PAKET], "pola"),
        "bunpou_tak_otomatis": [p for p, r in bunpou.items() if not r],
        "bunpou_di_bawah_ambang": [p for p, r in bunpou.items() if r and pola[p] < MIN_PAKET],
    }


def ringkasan(hasil):
    md = ["# Frekuensi JLPT N5-N1", "",
          f"Dibuat oleh `tools/jlpt_frekuensi.py`. Angka = muncul di berapa paket (minimal {MIN_PAKET}).", "",
          "## Jumlah per level", "",
          "| Level | Paket | Kosakata (belum ada) | Kanji (belum ada) | Pola cocok / tak otomatis / di bawah ambang |",
          "|---|---|---|---|---|"]
    for h in hasil:
        def hitung(k):
            return f"{len(h[k])} ({sum(not r['sudah_ada'] for r in h[k])})"
        md.append(f"| {h['level']} | {h['paket_total']} | {hitung('kosakata')} | {hitung('kanji')} | "
                  f"{len(h['bunpou'])} / {len(h['bunpou_tak_otomatis'])} / {len(h['bunpou_di_bawah_ambang'])} |")
    for h in hasil:
        md += ["", f"## {h['level']}", ""]
        for judul, key, field in (("Kosakata", "kosakata", "kata"), ("Kanji", "kanji", "kanji")):
            top = [f"{r[field]} ({r['paket']})" for r in h[key] if not r["sudah_ada"]][:30]
            md += [f"**{judul}, 30 teratas yang belum ada:** " + ", ".join(top), ""]
        top = [f"{r['pola']} ({r['paket']})" for r in h["bunpou"] if not r["rawan"]][:30]
        md += ["**Bunpou repo, 30 teratas di korpus (tanpa pola rawan):** " + "; ".join(top)]
    md += ["", "## Keterbatasan", "",
           "- Sumbernya OCR tesseract yang berisik. Salah baca yang berulang bisa lolos ambang dan tampak sebagai kata atau kanji \"belum ada\". Periksa manual sebelum menambah data.",
           "- Kosakata dipotong per morfem (unidic-lite). Kata majemuk dan ungkapan tidak dihitung utuh, dan bagiannya bisa tampak \"belum ada\".",
           "- \"Sudah ada\" dicocokkan lewat tulisan, lemma, atau kana. Beda ejaan bisa lolos sebagai \"belum ada\"; homofon berejaan kana bisa dianggap \"sudah ada\".",
           "- Kata dari instruksi soal ikut terhitung. Furigana dan pilihan jawaban pengecoh (termasuk yang sengaja salah) juga ikut.",
           "- Satu huruf hanya dihitung bila kanji dan diikuti partikel, jadi sebagian kata atau kanji pendek terhitung terlalu rendah.",
           "- Choukai hanya terhitung sejauh teksnya tercetak di paket.",
           "- Bunpou dicocokkan dengan regex pada batas token. Ia tidak membedakan makna, jadi angkanya batas kasar. Pola bertanda `rawan` (sangat pendek) paling tidak bisa dipercaya.",
           "- Konjugasi yang tidak diturunkan dari bentuk kamus bisa terlewat. \"Di bawah ambang\" tidak berarti pola itu tidak pernah diujikan.",
           "- Jumlah paket tiap level berbeda, jadi angka antarlevel tidak bisa dibandingkan langsung. N5 dan N4 paketnya sedikit, jadi peringkatnya paling goyah.", "",
           "## Pola yang tidak bisa dicocokkan otomatis", ""]
    md += [f"- {h['level']}: " + ("; ".join(h["bunpou_tak_otomatis"]) or "-") for h in hasil]
    return "\n".join(md) + "\n"


def self_check():
    toks = tokenize("私 は 本 を 読んで いる。\nそれに違いないことにしました。")
    lemmas = {w for w, _ in kata_isi(toks)}
    assert {"本", "読む"} <= lemmas, lemmas
    cocok = lambda p: any(r.search(t) for r, _ in varian_pola(p) for t in teks_pola(toks))
    assert cocok("ている①") and cocok("ことにする") and cocok("に違[ちが]いない")
    assert not cocok("たい") and not cocok("いな"), "pola tak boleh cocok di tengah token"
    assert varian_pola("Passive") == [] and varian_pola("〜よう + が/と") == []
    assert not list(kata_isi(tokenize("條 よ 1 2")))
    assert ada("読む", ["読む"], *kosakata_repo(5))
    print("self-check lulus")


if __name__ == "__main__":
    if sys.argv[1:] == ["--self-check"]:
        self_check()
        sys.exit()
    if len(sys.argv) != 2 or not Path(sys.argv[1]).is_dir():
        sys.exit(__doc__)
    hasil = [analisis(Path(sys.argv[1]), lv) for lv in (5, 4, 3, 2, 1)]
    if not all(h["paket_total"] for h in hasil):
        sys.exit("ada level tanpa paket di folder corpus")
    OUT.mkdir(parents=True, exist_ok=True)
    for h in hasil:
        (OUT / f"{h['level'].lower()}.json").write_text(json.dumps(h, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (OUT / "RINGKASAN.md").write_text(ringkasan(hasil), encoding="utf-8")
    print(ringkasan(hasil))
