#!/usr/bin/env python3
"""Terapkan hasil audit kosakata SSW (tools/ssw/audit_kosakata.tsv).

TSV: kata, kana_lama, arti_lama, kana_baru, arti_baru. kana_baru "HAPUS" = entri dibuang
(potongan kata). Aman dijalankan ulang, mis. setelah pembangun data di tools/ssw dijalankan.
"""
import collections, glob, json, os, re

AKAR = os.path.join(os.path.dirname(__file__), "..", "..")
ROMA = dict(zip(
    "あいうえおかきくけこがぎぐげごさしすせそざじずぜぞたちつてとだぢづでどなにぬねのはひふへほばびぶべぼぱぴぷぺぽまみむめもやゆよらりるれろわをんゔ",
    "a i u e o ka ki ku ke ko ga gi gu ge go sa shi su se so za ji zu ze zo ta chi tsu te to da ji zu de do na ni nu ne no ha hi fu he ho ba bi bu be bo pa pi pu pe po ma mi mu me mo ya yu yo ra ri ru re ro wa o n vu".split()))


def romaji(kana):
    s = "".join(chr(ord(c) - 96) if "ァ" <= c <= "ヶ" else c for c in kana)
    out, ganda, i = "", False, 0
    while i < len(s):
        c, n = s[i], s[i + 1] if i + 1 < len(s) else ""
        if c == "っ":
            ganda, i = True, i + 1
            continue
        if c == "ー":
            out, i = out + out[-1:], i + 1
            continue
        r = ROMA.get(c, c)
        if n and n in "ゃゅょ":
            y = {"ゃ": "a", "ゅ": "u", "ょ": "o"}[n]
            r, i = r[:-1] + (y if r in ("shi", "chi", "ji") else "y" + y), i + 1
        elif n and n in "ぁぃぅぇぉ":
            r, i = r[:-1] + "aiueo"["ぁぃぅぇぉ".index(n)], i + 1
        if ganda:
            r, ganda = r[0] + r, False
        out, i = out + r, i + 1
    return out


def muat_tsv():
    with open(os.path.join(AKAR, "tools/ssw/audit_kosakata.tsv"), encoding="utf-8") as f:
        return [b.rstrip("\n").split("\t") for b in f if b.strip() and not b.startswith("#")]


def tulis(path, data, asli):
    for kw in (dict(separators=(",", ":")), {}, dict(indent=1), dict(indent=2)):
        if json.dumps(json.loads(asli), ensure_ascii=False, **kw) == asli.rstrip("\n"):
            break
    baru = json.dumps(data, ensure_ascii=False, **kw) + ("\n" if asli.endswith("\n") else "")
    if baru != asli:
        with open(path, "w", encoding="utf-8") as f:
            f.write(baru)


def main():
    ubah, kana_peta = {}, {}
    for kata, kana, arti, kb, ab in muat_tsv():
        ubah[(kata, kana, arti)] = (kb, ab)
        if kb != kana:
            kana_peta[(kata, kana)] = kb
    hit = collections.Counter()
    berkas = sorted(glob.glob(AKAR + "/data/ssw/*/vocab.json")) + [AKAR + "/data/kosakata-ssw-bc.json"]
    for path in berkas:
        asli = open(path, encoding="utf-8").read()
        data = json.loads(asli)
        daftar = data["items"] if isinstance(data, dict) else data
        sisa = []
        for v in daftar:
            kata, kana, arti = v["kata"], v.get("kana", ""), v.get("arti", "")
            kb, ab = ubah.get((kata, kana, arti), (kana_peta.get((kata, kana), kana), arti))
            if kb == "HAPUS":
                hit["hapus"] += 1
                continue
            if ab != arti:
                v["arti"] = ab
                v.pop("arti_src", None)
                hit["arti"] += 1
            if kb != kana:
                v["kana"] = kb
                if v.get("romaji"):
                    v["romaji"] = romaji(kb)
                if "rb" in v:
                    v["rb"] = [f"{kata}|{kb}" if x == f"{kata}|{kana}" else x for x in v["rb"]]
                hit["kana"] += 1
            sisa.append(v)
        daftar[:] = sisa
        tulis(path, data, asli)
    for path in sorted(glob.glob(AKAR + "/data/ssw/*/kanji-kartu.json")):
        asli = open(path, encoding="utf-8").read()
        data = json.loads(asli)
        arti_peta = {(k, r, a): b for (k, r, a), (_, b) in ubah.items() if b != a}
        for kartu in data["items"]:
            sisa = []
            for c in kartu.get("c", []):
                kunci = (c["k"], c["r"], c["a"])
                kb = kana_peta.get((c["k"], c["r"]), c["r"])
                if kb == "HAPUS":
                    hit["kartu"] += 1
                    continue
                if kunci in arti_peta or kb != c["r"]:
                    c["a"], c["r"] = arti_peta.get(kunci, c["a"]), kb
                    hit["kartu"] += 1
                sisa.append(c)
            if "c" in kartu:
                kartu["c"] = sisa
        tulis(path, data, asli)
    print(dict(hit))


if __name__ == "__main__":
    main()
