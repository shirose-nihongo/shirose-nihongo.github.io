#!/usr/bin/env python3
"""Terapkan kalimat contoh orisinal dari tools/contoh_baru/n1/*.txt (posisi|contoh|arti).

Hanya field contoh dan arti_contoh yang diubah; pembanding "kalimat lama" diambil
dari git HEAD. Furigana otomatis lewat tools/n3_contoh.py (fugashi + unidic-lite).

    python tools/contoh_baru/terapkan_n1.py --cek   # laporan saja
    python tools/contoh_baru/terapkan_n1.py         # tulis data/kosakata-n1.json
"""
import glob
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from n3_contoh import furigana, hira, tagger  # noqa: E402

DATA = os.path.join(ROOT, "data", "kosakata-n1.json")
KANJI = "一-鿿々〆ヶ"
AKHIR = "るうくすつむぶぐぬいなとにだ"
# Salah baca unidic yang muncul di kalimat-kalimat ini.
KOREKSI = {
    "生温[なまぬり]": "生温[なまぬる]",
    "私[わたくし]": "私[わたし]", "日本[にっぽん]列島": "日本[にほん]列島", "明日[あす]": "明日[あした]",
}


def polos(s):
    return re.sub(r"\[[^\]]*\]| ", "", s)


def bentuk(e):
    """Bentuk yang boleh muncul di kalimat: tulisan, varian, dan kana."""
    kata = re.sub(r"\[[^\]]*\]|[。]", "", e["kata"])
    for k in re.split(r"[・,、]", kata) + re.split(r"[・,、]", e["kana"]):
        yield k
        if k.endswith("する"):
            yield k[:-2]
        if len(k) > 1 and k[-1] in AKHIR:
            yield k[:-1]


def muncul(e, teks):
    baca = "".join(hira(getattr(w.feature, "kana", None) or w.surface) for w in tagger()(teks))
    lemma = {getattr(w.feature, "orthBase", None) for w in tagger()(teks)}
    return any(b and (b in teks or hira(b) in baca or b in lemma) for b in bentuk(e))


def beri_furigana(teks):
    hasil = furigana(teks)
    for a, b in KOREKSI.items():
        hasil = hasil.replace(a, b)
    # format entri lama: spasi sebelum kelompok berfurigana di tengah kalimat
    return re.sub(rf"(?<=[^\s、。「」（）{KANJI}])(?=[{KANJI}]+\[)", " ", hasil)


def main():
    data = json.load(open(DATA, encoding="utf-8"))
    lama = json.loads(subprocess.check_output(["git", "-C", ROOT, "show", "HEAD:data/kosakata-n1.json"]))
    assert len(data) == len(lama)
    baru, err = {}, []
    for f in sorted(glob.glob(os.path.join(HERE, "n1", "*.txt"))):
        for s in open(f, encoding="utf-8").read().splitlines():
            no, ct, arti = s.split("|")
            if int(no) in baru:
                err.append(f"{no}: ganda")
            baru[int(no)] = (ct, arti)
    lama_ja = {polos(e["contoh"]) for e in lama}
    lama_id = {e["arti_contoh"] for e in lama}
    terpakai = set()
    for no, e in enumerate(data, 1):
        if no not in baru:
            err.append(f"{no}: belum diisi")
            continue
        ct, arti = baru[no]
        if not muncul(e, polos(ct)):
            err.append(f"{no}: kata {e['kata']} tidak muncul: {ct}")
        if polos(ct) in lama_ja or arti in lama_id:
            err.append(f"{no}: sama dengan kalimat lama")
        if ct in terpakai:
            err.append(f"{no}: kalimat ganda")
        if re.search(rf"[{KANJI}ぁ-ゖ]", arti):
            err.append(f"{no}: terjemahan memuat huruf Jepang")
        terpakai.add(ct)
        e["contoh"], e["arti_contoh"] = beri_furigana(ct), arti
    lain = lambda d: [{k: v for k, v in e.items() if k not in ("contoh", "arti_contoh")} for e in d]
    assert lain(data) == lain(lama), "field lain berubah"
    print(f"entri {len(data)} · baru {len(baru)} · masalah {len(err)}")
    print("\n".join(err))
    if "--cek" not in sys.argv and all("belum diisi" in x for x in err):
        with open(HERE + "/../../data/kosakata-n1.json", "w", encoding="utf-8") as out:
            out.write(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + akhir)
        print("ditulis")
    return 1 if err else 0


akhir = "\n" if open(DATA, "rb").read().endswith(b"\n") else ""

if __name__ == "__main__":
    sys.exit(main())
