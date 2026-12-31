"""Data peta asli (c) OpenStreetMap contributors (ODbL), untuk dipakai pembuat peta Dunia.

  python3 nyata.py ambil <folder kerja> <nama>...  -> unduh dari api.openstreetmap.org lalu ringkas ke nyata/<nama>.json.gz
  python3 nyata.py denah ueno <keluar.png>      -> gambar denah untuk dicocokkan
Koordinat: meter dari PUSAT, x ke timur, y ke utara."""
import glob, gzip, json, math, os, sys
import xml.etree.ElementTree as ET

DI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "nyata")
# (lintang, bujur) pusat tiap kawasan
PUSAT = {"ueno": (35.71450, 139.77350), "asakusa": (35.71250, 139.79650), "skytree": (35.71000, 139.81070), "akihabara": (35.70000, 139.77200),
         "ameyoko": (35.70900, 139.77470), "shibuya": (35.65930, 139.70100), "shinjuku": (35.69250, 139.70100), "harajuku": (35.67250, 139.70250),
         "tokyotower": (35.65800, 139.74650), "tsukiji": (35.66550, 139.77050), "ikebukuro": (35.73000, 139.71300), "odaiba": (35.62750, 139.77600),
         "ochanomizu": (35.70050, 139.76500), "yushima": (35.70780, 139.76850), "nezu": (35.72050, 139.76200), "otemachi": (35.68200, 139.76400)}
SETENGAH = (450, 350)   # setengah lebar dan tinggi kotak unduhan, meter
KUNCI = ("building", "highway", "railway", "natural", "water", "waterway", "leisure", "tourism", "amenity", "historic", "man_made", "barrier", "shop", "landuse")
SIMPAN = KUNCI + ("name", "name:en", "name:ja", "height", "building:levels", "bridge", "tunnel", "layer", "area", "species", "genus", "leaf_type", "artwork_type", "religion")


def ringkas(folder, nama):
    lat0, lon0 = PUSAT[nama]
    kx = 111320 * math.cos(math.radians(lat0))
    titik, jalur, rel = {}, {}, {}
    for f in glob.glob(os.path.join(folder, "*.osm")):
        for e in ET.parse(f).getroot():
            tag = {t.get("k"): t.get("v") for t in e.findall("tag")}
            if e.tag == "node":
                titik[e.get("id")] = ([round((float(e.get("lon")) - lon0) * kx, 1), round((float(e.get("lat")) - lat0) * 110950, 1)], tag)
            elif e.tag == "way":
                jalur[e.get("id")] = ([n.get("ref") for n in e.findall("nd")], tag)
            elif e.tag == "relation":
                rel.setdefault(e.get("id"), (set(), tag))[0].update((m.get("ref"), m.get("role")) for m in e.findall("member") if m.get("type") == "way")

    def saring(tag):
        return {k: v for k, v in tag.items() if k in SIMPAN}

    def pts(ids):
        return [titik[i][0] for i in ids if i in titik]

    keluar = []
    for p, tag in titik.values():
        if any(k in tag for k in KUNCI):
            keluar.append({"t": saring(tag), "titik": p})
    for ids, tag in jalur.values():
        if any(k in tag for k in KUNCI):
            keluar.append({"t": saring(tag), "garis": pts(ids)})
    for anggota, tag in rel.values():
        if tag.get("type") == "multipolygon" and any(k in tag for k in KUNCI):
            for peran in ("outer", "inner"):
                for cincin in sambung([list(jalur[w][0]) for w, r in sorted(anggota) if w in jalur and (r or "outer") == peran]):
                    keluar.append({"t": saring(tag), "garis": pts(cincin), "peran": peran})
    os.makedirs(DI, exist_ok=True)
    with gzip.GzipFile(os.path.join(DI, nama + ".json.gz"), "wb", mtime=0) as g:
        g.write(json.dumps(keluar, ensure_ascii=False, separators=(",", ":")).encode())
    print(len(keluar), "benda")


def sambung(potongan):
    """Sambung potongan jalur relasi jadi cincin."""
    hasil = []
    while potongan:
        a = potongan.pop()
        while a[0] != a[-1]:
            for i, b in enumerate(potongan):
                if b[0] in (a[0], a[-1]) or b[-1] in (a[0], a[-1]):
                    potongan.pop(i)
                    if a[-1] not in (b[0], b[-1]):
                        a.reverse()
                    a += (b if b[0] == a[-1] else b[::-1])[1:]
                    break
            else:
                break
        hasil.append(a)
    return hasil


def muat(nama):
    """Daftar {t: tag, garis: [[x, y]...]} atau {t: tag, titik: [x, y]}."""
    with gzip.open(os.path.join(DI, nama + ".json.gz"), "rt") as g:
        return json.load(g)


# kotak tiap peta dalam meter: (x barat, x timur, y selatan, y utara); rasio 16:9 seperti gambar peta
KOTAK = {"ueno": (-420, 200, -440, -91), "uenokoen": (-300, 400, 66, 460)}


def persen(peta, p):
    """meter -> persen gambar peta (yang dipakai rakit.Tanah dan sendagi.G); y persen ke bawah = selatan"""
    x0, x1, y0, y1 = KOTAK[peta]
    return (p[0] - x0) / (x1 - x0) * 100, (y1 - p[1]) / (y1 - y0) * 100


def ambil(kerja, nama, ubin=2):
    import subprocess, time
    lat0, lon0 = PUSAT[nama]
    dx, dy = SETENGAH[0] / (111320 * math.cos(math.radians(lat0))), SETENGAH[1] / 110950
    folder = os.path.join(kerja, nama)
    os.makedirs(folder, exist_ok=True)
    for i in range(ubin):
        for j in range(ubin):
            bb = ",".join(f"{v:.5f}" for v in (lon0 - dx + 2 * dx * i / ubin, lat0 - dy + 2 * dy * j / ubin, lon0 - dx + 2 * dx * (i + 1) / ubin, lat0 - dy + 2 * dy * (j + 1) / ubin))
            for coba in range(4):
                if subprocess.run(["curl", "-sSf", "-m", "120", "-A", "map-fetch/1.0", "https://api.openstreetmap.org/api/0.6/map?bbox=" + bb, "-o", f"{folder}/u{i}{j}.osm"]).returncode == 0:
                    break
                time.sleep(15 * (coba + 1))
            else:
                if ubin < 8:
                    return ambil(kerja, nama, ubin * 2)
                raise SystemExit(f"{nama}: gagal mengunduh {bb}")
            time.sleep(1)
    ringkas(folder, nama)


def denah(nama, keluar, skala=1.6):
    from PIL import Image, ImageDraw, ImageFont
    data = muat(nama)
    W, H = int(1200 * skala), int(1620 * skala)
    im = Image.new("RGB", (W, H), "#e8e4da")
    d = ImageDraw.Draw(im)
    P = lambda p: (W / 2 + p[0] * skala, H / 2 - p[1] * skala)

    def isi(syarat, warna):
        for o in data:
            if len(o.get("garis", [])) > 2 and syarat(o["t"]):
                d.polygon([P(p) for p in o["garis"]], fill=warna)

    isi(lambda t: t.get("leisure") in ("park", "garden"), "#b9d79a")
    isi(lambda t: t.get("natural") == "water" or "water" in t, "#86bfe0")
    for o in data:
        t = o["t"]
        if "garis" in o and len(o["garis"]) > 1 and ("highway" in t or "railway" in t):
            d.line([P(p) for p in o["garis"]], fill="#444" if "railway" in t else "#fff", width=2 if "railway" in t else 4)
    isi(lambda t: "building" in t, "#b7896c")
    font = ImageFont.load_default(14)
    try:
        font = ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", 15)
    except OSError:
        pass
    sudah = set()
    for o in data:
        t = o["t"]
        n = t.get("name")
        if n and n not in sudah and any(k in t for k in ("tourism", "historic", "amenity", "leisure", "building", "man_made")) and t.get("amenity") not in ("restaurant", "cafe", "bar", "fast_food", "pharmacy", "dentist", "clinic", "bank", "parking") and t.get("tourism") != "hotel":
            if t.get("tourism") or t.get("historic") or t.get("amenity") == "place_of_worship" or t.get("leisure"):
                sudah.add(n)
                pts = o.get("garis") or [o["titik"]]
                x, y = P((sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)))
                d.ellipse((x - 3, y - 3, x + 3, y + 3), fill="#c0203a")
                d.text((x + 4, y - 8), n, fill="#111", font=font, stroke_width=2, stroke_fill="#fff")
    im.save(keluar)


if __name__ == "__main__":
    if sys.argv[1] == "ambil":
        for n in sys.argv[3:]:
            print(n, end=" ", flush=True)
            ambil(sys.argv[2], n)
    else:
        denah(sys.argv[2], sys.argv[3])
