"""Data peta ASLI untuk satu atau beberapa kotak lat/lon -> JSON koordinat meter + PNG denah untuk diperiksa.

python nyata.py <folder-keluaran> <nama> <lat_selatan> <lon_barat> <lat_utara> <lon_timur> [<nama> ...4 angka]...
    [--rilis 2026-12-16.0] [--skala piksel-per-meter] [--tandai 'regex nama tempat']

Koordinat keluaran: meter, x ke timur dari tepi barat, y ke SELATAN dari tepi utara (sama dengan sendagi.py).
Kotak berukuran meter sama = peta berskala sama. Jalankan di luar repo keluarannya (butuh pyarrow, shapely, pillow).

Sumber: Overture Maps Foundation (overturemaps.org), sebagian besar berasal dari (c) OpenStreetMap contributors.
Tema buildings, transportation, dan base berlisensi ODbL 1.0; tema places berlisensi CDLA Permissive 2.0.
Peta turunan yang dipublikasikan wajib mencantumkan atribusi tersebut."""
import argparse
import io
import json
import math
import os
import re
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq
import shapely
from PIL import Image, ImageDraw, ImageFont
from shapely.geometry import box

S3 = "https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/"
SUMBER = "(c) OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation"
JENIS = {   # nama -> (tema/type, kolom yang dipakai)
    "gedung": ("buildings/type=building", ["names", "class", "subtype", "height", "num_floors", "is_underground"]),
    "jalur": ("transportation/type=segment", ["names", "class", "subtype", "road_flags", "rail_flags"]),
    "air": ("base/type=water", ["names", "class", "subtype"]),
    "lahan": ("base/type=land_use", ["names", "class", "subtype"]),
    "alam": ("base/type=land", ["names", "class", "subtype"]),
    "sarana": ("base/type=infrastructure", ["names", "class", "subtype"]),
    "tempat": ("places/type=place", ["names", "categories", "confidence"]),
}


def ambil(url, rentang=None):
    q = urllib.request.Request(url, headers={"Range": "bytes=" + rentang} if rentang else {})
    for coba in range(5):
        try:
            with urllib.request.urlopen(q, timeout=90) as r:
                return r.read(), r.headers
        except OSError:
            if coba == 4:
                raise


def daftar(awalan, pemisah=""):
    """isi bucket di bawah satu awalan (berkas, atau folder kalau pemisah='/')"""
    hasil, lanjut = [], ""
    while True:
        q = {"list-type": "2", "prefix": awalan, "delimiter": pemisah}
        if lanjut:
            q["continuation-token"] = lanjut
        xml = ambil(S3 + "?" + urllib.parse.urlencode(q))[0].decode()
        hasil += re.findall(r"<CommonPrefixes><Prefix>([^<]+)" if pemisah else r"<Key>([^<]+)", xml)
        m = re.search(r"<NextContinuationToken>([^<]+)", xml)
        if not m:
            return hasil
        lanjut = m[1]


class Jauh(io.RawIOBase):
    """berkas S3 yang dibaca per rentang byte"""

    def __init__(self, url, ukuran):
        self.url, self.n, self.pos = url, ukuran, 0

    def readable(self):
        return True

    def seekable(self):
        return True

    def tell(self):
        return self.pos

    def seek(self, p, dari=0):
        self.pos = p + (0, self.pos, self.n)[dari]
        return self.pos

    def read(self, k=-1):
        k = self.n - self.pos if k < 0 else min(k, self.n - self.pos)
        if k <= 0:
            return b""
        d = ambil(self.url, f"{self.pos}-{self.pos + k - 1}")[0]
        self.pos += len(d)
        return d


def cari(kunci, kotak, kolom):
    """baris satu berkas parquet yang bbox-nya memotong kotak; hanya row group yang cocok yang diunduh"""
    w, s, e, n = kotak
    url = S3 + urllib.parse.quote(kunci)
    ekor, kepala = ambil(url, "-65536")
    ukuran = int(kepala["Content-Range"].split("/")[1])
    panjang = int.from_bytes(ekor[-8:-4], "little") + 8
    if panjang > len(ekor):
        ekor = ambil(url, f"-{panjang}")[0]
    meta = pq.read_metadata(pa.BufferReader(b"PAR1" + ekor[-panjang:]))
    g0 = meta.row_group(0)
    k = {g0.column(i).path_in_schema: i for i in range(g0.num_columns)}
    pilih = []
    for g in range(meta.num_row_groups):
        st = {x: meta.row_group(g).column(k["bbox." + x]).statistics for x in ("xmin", "xmax", "ymin", "ymax")}
        if st["xmin"].min <= e and st["xmax"].max >= w and st["ymin"].min <= n and st["ymax"].max >= s:
            pilih.append(g)
    if not pilih:
        return None
    f = pq.ParquetFile(Jauh(url, ukuran), metadata=meta, pre_buffer=True)
    ada = [c for c in kolom if c in f.schema_arrow.names]
    t = f.read_row_groups(pilih, columns=["id", "bbox", "geometry", *ada], use_threads=False)
    b = t["bbox"].combine_chunks()
    t = t.filter(pc.and_(pc.and_(pc.less_equal(b.field("xmin"), e), pc.greater_equal(b.field("xmax"), w)),
                         pc.and_(pc.less_equal(b.field("ymin"), n), pc.greater_equal(b.field("ymax"), s))))
    return t if t.num_rows else None


def unduh(rilis, kotak, folder):
    """semua jenis untuk kotak gabungan; hasilnya disimpan di <folder>/cache supaya bisa diulang tanpa internet"""
    os.makedirs(os.path.join(folder, "cache"), exist_ok=True)
    hasil = {}
    for jenis, (tema, kolom) in JENIS.items():
        simpan = os.path.join(folder, "cache", f"{rilis}-{jenis}-" + "_".join(f"{v:.5f}" for v in kotak) + ".json")
        if os.path.exists(simpan):
            with open(simpan) as f:
                hasil[jenis] = json.load(f)
            continue
        berkas = [b for b in daftar(f"release/{rilis}/theme={tema}/") if b.endswith(".parquet")]
        assert berkas, "tidak ada berkas untuk " + tema
        with ThreadPoolExecutor(16) as kolam:
            tabel = [t for t in kolam.map(lambda b: cari(b, kotak, kolom), berkas) if t is not None]
        baris = [r for t in tabel for r in t.to_pylist()]
        for r in baris:
            r["geometry"] = shapely.from_wkb(r["geometry"]).wkt
            del r["bbox"]
        with open(simpan, "w") as f:
            json.dump(baris, f, ensure_ascii=False)
        hasil[jenis] = baris
        print(jenis, len(baris), "dari", len(berkas), "berkas", flush=True)
    return hasil


def nama_dari(r):
    """nama Jepang (utama) dan nama Inggris/Latin bila ada"""
    n = r.get("names") or {}
    umum = dict(n.get("common") or [])
    return n.get("primary"), umum.get("en") or umum.get("ja-Latn")


def susun(mentah, s, w, n, e, rilis):
    """satu kotak -> kamus JSON berkoordinat meter"""
    rad = math.radians((s + n) / 2)
    mx = 111412.84 * math.cos(rad) - 93.5 * math.cos(3 * rad)   # meter per derajat (elipsoid)
    my = 111132.92 - 559.82 * math.cos(2 * rad) + 1.175 * math.cos(4 * rad)
    L, T = (e - w) * mx, (n - s) * my
    bingkai = box(0, 0, L, T)
    xy = lambda c: [[round(float(x), 1), round(float(y), 1)] for x, y in c]
    d = {"sumber": SUMBER, "rilis": rilis, "kotak": [s, w, n, e], "lebar": round(L, 1), "tinggi": round(T, 1),
         **{k: [] for k in ("gedung", "jalan", "rel", "air", "taman", "lahan", "pohon", "sarana", "tempat")}}

    def bentuk(r):
        g = shapely.transform(shapely.from_wkt(r["geometry"]), lambda a: (a - (w, n)) * (mx, -my))
        return g if g.intersects(bingkai) else None

    def catat(kunci, r, g, **lain):
        """pecah geometri menjadi titik, garis, atau poligon (dengan lubang)"""
        nama, latin = nama_dari(r)
        for p in getattr(g, "geoms", [g]):
            if p.is_empty:
                continue
            o = {k: v for k, v in {"nama": nama, "latin": latin, "jenis": r.get("class") or r.get("subtype"), **lain}.items() if v not in (None, False)}
            if p.geom_type == "Polygon":
                o["p"] = xy(p.exterior.coords[:-1])
                if p.interiors:
                    o["lubang"] = [xy(i.coords[:-1]) for i in p.interiors]
            elif p.geom_type == "LineString":
                o["p"] = xy(p.coords)
            else:
                o["x"], o["y"] = xy(p.coords)[0]
            d[kunci].append(o)

    for r in mentah["gedung"]:
        g = bentuk(r)
        if g is not None and not r.get("is_underground"):   # tapak gedung dibiarkan utuh walau melewati tepi
            catat("gedung", r, g, h=r.get("height"), lantai=r.get("num_floors"))
    for r in mentah["jalur"]:
        g = bentuk(r)
        if g is None or r.get("subtype") not in ("road", "rail"):
            continue
        # flag bisa hanya berlaku di sebagian ruas; dicatat untuk seluruh ruas
        flag = {v for f in (r.get("road_flags") or r.get("rail_flags") or []) for v in (f.get("values") or [])}
        catat("jalan" if r["subtype"] == "road" else "rel", r, g.intersection(bingkai), jembatan="is_bridge" in flag, terowongan="is_tunnel" in flag)
    for jenis, kunci in (("air", "air"), ("lahan", "lahan"), ("alam", "pohon"), ("sarana", "sarana")):
        for r in mentah[jenis]:
            g = bentuk(r)
            if g is None or (jenis == "alam" and r.get("class") not in ("tree", "tree_row", "wood", "forest", "shrub")):
                continue
            k = "taman" if kunci == "lahan" and (r.get("subtype") in ("park", "horticulture") or r.get("class") in ("park", "garden", "zoo")) else kunci
            catat(k, r, g.intersection(bingkai))
    for r in mentah["tempat"]:
        g = bentuk(r)
        if g is not None:
            catat("tempat", {**r, "class": (r.get("categories") or {}).get("primary")}, g, yakin=round(r.get("confidence") or 0, 2))
    d["tempat"].sort(key=lambda o: -o["yakin"])
    return d


IKON = r"museum|temple|shrine|zoo|statue|monument|landmark|fountain|pagoda|station"


def gambar(d, ke, sk, tandai):
    S = 2   # anti-gerigi
    k = sk * S
    W, H = round(d["lebar"] * k), round(d["tinggi"] * k)
    im = Image.new("RGB", (W, H), "#eeeae0")
    a = ImageDraw.Draw(im)
    pt = lambda p: [(x * k, y * k) for x, y in p]
    huruf = next((f for f in ("/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf", "/usr/share/fonts/truetype/fonts-japanese-gothic.ttf") if os.path.exists(f)), None)
    font = lambda u: ImageFont.truetype(huruf, u * S) if huruf else ImageFont.load_default(u * S)

    def poli(o, warna, tepi=None):
        if "p" in o:
            a.polygon(pt(o["p"]), fill=warna, outline=tepi)
            for i in o.get("lubang", []):
                a.polygon(pt(i), fill="#eeeae0")

    luas = lambda o: -abs(shapely.Polygon(o["p"]).area) if len(o.get("p", [])) > 2 else 0
    for o in sorted(d["taman"], key=luas):
        poli(o, "#cfe3b4")
    for o in d["lahan"]:
        if o.get("jenis") in ("pedestrian", "plaza", "religious", "grass", "flowerbed"):
            poli(o, {"grass": "#c2dca0", "flowerbed": "#e6c9d8"}.get(o["jenis"], "#e4ddcb"))
    for o in d["air"]:
        if "lubang" in o or len(o.get("p", [])) > 2 and o["p"][0] != o["p"][-1]:
            poli(o, "#8fc4e8", "#4a86b0")
        elif "p" in o:
            a.line(pt(o["p"]), fill="#8fc4e8", width=round(3 * k))
    lebar = {"motorway": 16, "trunk": 16, "primary": 16, "secondary": 12, "tertiary": 9, "residential": 6, "service": 3.5, "pedestrian": 6, "footway": 2.2, "path": 2.2, "steps": 2.5, "cycleway": 2}
    for o in d["jalan"]:
        if "p" in o and not o.get("terowongan"):
            kaki = o.get("jenis") in ("footway", "path", "steps", "pedestrian", "cycleway")
            a.line(pt(o["p"]), fill="#c98a5b" if o.get("jenis") == "steps" else "#d9c79c" if kaki else "#9a9a9a", width=max(1, round(lebar.get(o.get("jenis"), 5) * k)), joint="curve")
    for o in d["gedung"]:
        h = o.get("h") or (o.get("lantai") or 0) * 3.4
        c = int(190 - min(h, 40) * 2.6)
        poli(o, (c, c - 12, c - 18), "#5a4a44")
    for o in d["rel"]:
        if "p" in o:
            a.line(pt(o["p"]), fill="#b9a9c9" if o.get("terowongan") else "#4b3b63", width=round((.8 if o.get("terowongan") else 1.6) * k))
    for o in d["pohon"]:
        if "x" in o:
            a.ellipse([(o["x"] - 2) * k, (o["y"] - 2) * k, (o["x"] + 2) * k, (o["y"] + 2) * k], fill="#6f9e4c")

    isi = []   # kotak label yang sudah dipakai, supaya tidak bertumpuk

    def label(x, y, teks, u=11, warna="#1d1d1d", titik=False):
        if not (0 <= x <= d["lebar"] and 0 <= y <= d["tinggi"]):
            return
        if titik:
            a.ellipse([x * k - 4 * S, y * k - 4 * S, x * k + 4 * S, y * k + 4 * S], fill=warna, outline="white")
        f = font(u)
        kotak = a.textbbox((x * k, y * k + (8 * S if titik else 0)), teks, font=f, anchor="mm")
        if any(kotak[0] < q[2] and kotak[2] > q[0] and kotak[1] < q[3] and kotak[3] > q[1] for q in isi):
            return
        isi.append(kotak)
        a.text((x * k, y * k + (8 * S if titik else 0)), teks, font=f, anchor="mm", fill=warna, stroke_width=2 * S, stroke_fill="white")

    if tandai:   # tempat penting didahulukan; satu titik per kata kunci
        for kunci in tandai.split("|"):
            for o in (o for kl in ("gedung", "sarana", "air", "tempat", "lahan", "taman") for o in d[kl]):
                if re.search(kunci, f"{o.get('nama', '')} {o.get('latin', '')}", re.I):
                    x, y = (o["x"], o["y"]) if "x" in o else shapely.Polygon(o["p"]).representative_point().coords[0] if len(o["p"]) > 2 else o["p"][0]
                    label(x, y, o.get("nama") or o.get("latin"), 15, "#c01020", True)
                    break
    for kl, warna in (("air", "#155a86"), ("gedung", "#1d1d1d"), ("taman", "#35691f")):
        for o in sorted((o for o in d[kl] if o.get("nama") and len(o.get("p", [])) > 2), key=luas):
            p = shapely.Polygon(o["p"])
            if p.area > 500:
                label(*p.representative_point().coords[0], o["nama"], 11, warna)
    for o in d["tempat"]:
        if o.get("nama") and o["yakin"] > .8 and re.search(IKON, o.get("jenis") or ""):
            label(o["x"], o["y"], o["nama"], 10, "#7a3b00", True)
    for x in range(0, int(d["lebar"]) + 1, 100):
        a.text((x * k + 3, 3), str(x), font=font(9), fill="#555"), a.line([(x * k, 0), (x * k, 8 * S)], fill="#555")
    for y in range(100, int(d["tinggi"]) + 1, 100):
        a.text((3, y * k), str(y), font=font(9), fill="#555"), a.line([(0, y * k), (8 * S, y * k)], fill="#555")
    a.text((W - 6 * S, H - 6 * S), f"{d['lebar']:.0f} x {d['tinggi']:.0f} m, utara di atas | {SUMBER}", font=font(10), anchor="rb", fill="#222", stroke_width=2 * S, stroke_fill="white")
    im.resize((W // S, H // S), Image.LANCZOS).save(ke)


def utama():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("folder")
    p.add_argument("peta", nargs="+", help="nama lat_selatan lon_barat lat_utara lon_timur (boleh diulang)")
    p.add_argument("--rilis", help="rilis Overture; kosong = terbaru")
    p.add_argument("--skala", type=float, default=2, help="piksel per meter di PNG")
    p.add_argument("--tandai", default="", help="nama tempat yang diberi label merah, dipisah |")
    a = p.parse_args()
    if len(a.peta) % 5:
        p.error("tiap peta butuh: nama lat_selatan lon_barat lat_utara lon_timur")
    peta = [(a.peta[i], *map(float, a.peta[i + 1:i + 5])) for i in range(0, len(a.peta), 5)]
    for nama, s, w, n, e in peta:
        if not (s < n and w < e):
            p.error(f"{nama}: urutan kotak salah (selatan < utara, barat < timur)")
    rilis = a.rilis or sorted(daftar("release/", "/"))[-1].split("/")[1]
    gabung = (min(q[2] for q in peta), min(q[1] for q in peta), max(q[4] for q in peta), max(q[3] for q in peta))
    mentah = unduh(rilis, gabung, a.folder)
    for nama, s, w, n, e in peta:
        d = susun(mentah, s, w, n, e, rilis)
        with open(os.path.join(a.folder, nama + ".json"), "w") as f:
            json.dump(d, f, ensure_ascii=False, separators=(",", ":"))
        gambar(d, os.path.join(a.folder, nama + ".png"), a.skala, a.tandai)
        print(nama, f"{d['lebar']:.0f}x{d['tinggi']:.0f} m", {k: len(v) for k, v in d.items() if isinstance(v, list) and k != "kotak"})


if __name__ == "__main__":
    utama()
