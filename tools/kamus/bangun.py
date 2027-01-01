"""bangun.py <jitendex-jp-id.zip> [folder_keluar]: kamus Yomitan → potongan kecil untuk js/kamus-cari.js

Keluaran (semua .json.gz, dibuka di browser dengan DecompressionStream):
  b/N  baris daftar hasil  [tulisan, bacaan, arti ringkas, umum?]        N = id // 2000
  d/N  rincian entri       {f, r, p, s, k, c}                            N = id // 1000
  j/N  kunci Jepang        {tulisan|bacaan (hiragana): [id]}             N = bucket(2 karakter awal)
  i/N  kata Indonesia      {kata: [[id arti persis], [id lain]]}         N = bucket(3 huruf awal)
id diurutkan dari kata paling umum, jadi id kecil = lebih atas di hasil.
"""
import gzip, json, os, re, shutil, sys, unicodedata, zipfile

PER_BARIS, PER_RINCI, N_J, N_I, MAKS_ID = 2000, 1000, 256, 256, 300


def telusuri(n):
    if isinstance(n, list):
        for x in n:
            yield from telusuri(x)
    elif isinstance(n, dict):
        yield n
        yield from telusuri(n.get("content"))


def teks(n):
    if isinstance(n, str):
        return n
    if isinstance(n, list):
        return "".join(teks(x) for x in n)
    if isinstance(n, dict) and n.get("tag") != "rt":
        return teks(n.get("content"))
    return ""


def cari_isi(n, nama):
    return [x for x in telusuri(n) if (x.get("data") or {}).get("content") == nama]


def hira(s):
    s = unicodedata.normalize("NFKC", s).lower()
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)


def bucket(s, n, k=2):   # harus sama dengan bucket() di js/kamus-cari.js
    h = 0
    for c in s[:k]:
        h = (h * 31 + ord(c)) & 0xFFFFFFFF
    return h % n


def urai(defs):
    """structured-content → (kelas kata, arti per makna, konsep, contoh)"""
    pos, makna, konsep, contoh = [], [], "", []
    for d in defs:
        for n in telusuri(d):
            isi = (n.get("data") or {}).get("content")
            if isi == "info-gloss-content":
                konsep = teks(n)
            elif isi in ("part-of-speech-info", "field-info", "misc-info", "dialect-info"):
                t = teks(n).replace("\xa0", " ")
                if t not in pos:
                    pos.append(t)
            elif isi == "sense":
                g = [teks(li) for ul in cari_isi(n, "glossary") for li in telusuri(ul) if li.get("tag") == "li"]
                cat = " ".join(teks(x) for x in cari_isi(n, "sense-note-content"))
                if g:
                    makna.append([g, cat] if cat else [g])
            elif isi == "example-sentence":
                a, b = cari_isi(n, "example-sentence-a"), cari_isi(n, "example-sentence-b")
                if a and b and len(contoh) < 2:
                    contoh.append([teks(a[0]), teks(b[0])])
    return pos, makna, konsep, contoh


def baca_zip(path):
    z = zipfile.ZipFile(path)
    nama = sorted((n for n in z.namelist() if re.fullmatch(r"term_bank_\d+\.json", n)),
                  key=lambda n: int(re.findall(r"\d+", n)[0]))
    assert nama, "zip tidak berisi term_bank_*.json"
    entri, urut_alih = {}, []
    for n in nama:
        for expr, baca, tag_def, _rules, skor, defs, seq, tag_term in json.loads(z.read(n)):
            baca = baca or expr
            if seq < 0:                       # entri pengalihan (ejaan lain)
                urut_alih.append((expr, baca, -seq))
                continue
            pos, makna, konsep, contoh = urai(defs)
            if not makna:
                continue
            kunci = (seq, json.dumps([m[0] for m in makna], ensure_ascii=False))
            e = entri.get(kunci)
            if not e:
                e = entri[kunci] = {"seq": seq, "f": [], "r": [], "p": pos, "s": makna,
                                    "k": konsep, "c": contoh, "skor": -999, "umum": False}
            usang = "lama" in tag_term or "jarang" in tag_term or "beraturan" in tag_term or "usang" in tag_term
            if expr not in e["f"]:
                e["f"].insert(0, expr) if skor > e["skor"] else e["f"].append(expr)
            if baca not in e["r"]:
                e["r"].append(baca)
            e["skor"] = max(e["skor"], skor)
            e["umum"] = e["umum"] or ("★" in tag_def + tag_term and not usang)
    return entri, urut_alih, json.loads(z.read("index.json"))


def tulis(dasar, sub, nomor, data):
    os.makedirs(os.path.join(dasar, sub), exist_ok=True)
    raw = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()
    with open(os.path.join(dasar, sub, f"{nomor}.json.gz"), "wb") as f:
        f.write(gzip.compress(raw, 9, mtime=0))   # mtime=0: hasil sama bila sumber sama


def main(zip_path, keluar):
    entri, alih, meta = baca_zip(zip_path)
    urut = sorted(entri.values(), key=lambda e: (not e["umum"], -e["skor"], len(e["r"][0]), e["r"][0], e["seq"]))
    seq_id = {}
    for i, e in enumerate(urut):
        seq_id.setdefault(e["seq"], []).append(i)

    jp = {}
    for i, e in enumerate(urut):
        for k in {hira(x) for x in e["f"] + e["r"]}:
            jp.setdefault(k, []).append(i)
    for expr, baca, seq in alih:               # ejaan lain ikut bisa dicari
        for i in seq_id.get(seq, []):
            for k in (hira(expr), hira(baca)):
                l = jp.setdefault(k, [])
                if i not in l:
                    l.append(i)

    kata_id = {}
    for i, e in enumerate(urut):
        persis, semua = {}, set()          # persis: arti → 0 bila arti utama (makna pertama), 1 bila makna lain
        for n, m in enumerate(e["s"]):
            for g in m[0]:
                g = g.lower()
                inti = re.sub(r"\([^)]*\)", " ", g).strip()
                for bag in re.split(r"[;,/]", inti):
                    if re.fullmatch(r"[a-z][a-z' -]*", bag.strip()):
                        persis.setdefault(" ".join(bag.split()), 0 if n == 0 else 1)
                semua.update(re.findall(r"[a-z][a-z'-]+", g))
        for p, tingkat in persis.items():
            if len(p) <= 30 and p.count(" ") <= 2:
                kata_id.setdefault(p, [[], []])[0].append((tingkat, i))
        for w in semua - persis.keys():
            kata_id.setdefault(w, [[], []])[1].append(i)
    for v in kata_id.values():
        v[0] = [i for _, i in sorted(v[0])][:MAKS_ID]
        v[1] = v[1][:max(0, MAKS_ID - len(v[0]))]

    shutil.rmtree(keluar, ignore_errors=True)
    for n in range(0, len(urut), PER_BARIS):
        baris = []
        for e in urut[n:n + PER_BARIS]:
            arti = "; ".join(", ".join(m[0][:3]) for m in e["s"][:3])
            baris.append([e["f"][0], e["r"][0], arti[:140], 1 if e["umum"] else 0])
        tulis(keluar, "b", n // PER_BARIS, baris)
    for n in range(0, len(urut), PER_RINCI):
        tulis(keluar, "d", n // PER_RINCI, [
            {k: e[k] for k in ("f", "r", "p", "s", "k", "c") if e[k]} for e in urut[n:n + PER_RINCI]])
    for nomor, data, awal, banyak in (("j", jp, 2, N_J), ("i", kata_id, 3, N_I)):
        bag = [{} for _ in range(banyak)]
        for k, v in data.items():
            bag[bucket(k, banyak, awal)][k] = v
        for x, d in enumerate(bag):
            tulis(keluar, nomor, x, d)

    with open(os.path.join(keluar, "meta.json"), "w", encoding="utf-8") as f:
        json.dump({"judul": meta["title"], "revisi": meta["revision"], "url": meta["url"],
                   "atribusi": meta["attribution"], "entri": len(urut),
                   "perBaris": PER_BARIS, "perRinci": PER_RINCI, "nJ": N_J, "nI": N_I}, f, ensure_ascii=False, indent=1)
    print(len(urut), "entri,", len(jp), "kunci Jepang,", len(kata_id), "kata Indonesia")


if __name__ == "__main__":
    akar = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else os.path.join(akar, "data", "kamus"))
