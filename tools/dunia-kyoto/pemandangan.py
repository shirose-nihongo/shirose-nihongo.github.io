"""Panorama 360° dari dek Tokyo Tower: gambar peta semua tempat Tokyo dijejer menurut arah sebenarnya dari menara,
di atas kota generik (gedung kecil makin jauh makin pudar), Gunung Fuji di barat, Teluk Tokyo di tenggara.
python pemandangan.py <akar-repo> [lihat]   -> assets/dunia/pemandangan/kota-{siang,malam}[-kecil].webp, lalu cetak data titik untuk js/dunia-pemandangan.js
(lihat = juga simpan pratinjau /tmp/pemandangan-*.jpg)"""
import json
import math
import os
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

repo = sys.argv[1]
lihat = "lihat" in sys.argv[2:]
peta = os.path.join(repo, "assets/dunia/sendagi")
out = os.path.join(repo, "assets/dunia/pemandangan")
W, H = 7168, 1152
HOR = .40   # garis cakrawala (bagian tinggi gambar)
MENARA = (35.6586, 139.7454)
# [id scene, lintang, bujur]; kira-kira pusat tempat aslinya (Sekolah & Pelabuhan Shirose rekaan: ditaruh sesuai peta rute)
TEMPAT = [
    ("ikebukuro", 35.7295, 139.7109), ("sudou", 35.7255, 139.7598), ("sekolah", 35.7318, 139.7286), ("kerajaan", 35.7230, 139.7629),
    ("nezu", 35.7202, 139.7607), ("ueno", 35.7141, 139.7774), ("asakusa", 35.7148, 139.7967), ("yushima", 35.7079, 139.7681),
    ("ameyoko", 35.7101, 139.7745), ("skytree", 35.7101, 139.8107), ("ochanomizu", 35.6990, 139.7650), ("akihabara", 35.6984, 139.7731),
    ("otemachi", 35.6812, 139.7671), ("shinjuku", 35.6896, 139.7006), ("harajuku", 35.6702, 139.7027), ("shibuya", 35.6580, 139.7016),
    ("tsukiji", 35.6655, 139.7707), ("taman1", 35.6329, 139.8804), ("odaiba", 35.6272, 139.7757), ("pelabuhan", 35.6140, 139.8230),
    ("haneda", 35.5494, 139.7798), ("kamakura", 35.3192, 139.5467), ("yokohama", 35.4437, 139.6380),
]
FUJI = (35.3606, 138.7274)


def arah(lat, lon):   # sudut kompas (0 = utara, searah jarum jam) & jarak km dari menara
    dy = (lat - MENARA[0]) * 111.0
    dx = (lon - MENARA[1]) * 111.0 * math.cos(math.radians(MENARA[0]))
    return math.degrees(math.atan2(dx, dy)) % 360, math.hypot(dx, dy)


def gambar(id, malam):
    for akhir in (("-semi-malam", "-malam") if malam else ("-semi", "-siang")):
        f = os.path.join(peta, id + akhir + ".webp")
        if os.path.exists(f):
            return Image.open(f).convert("RGB")
    raise FileNotFoundError(id)


# --- tata letak: urutan menurut arah asli, jarak antartempat dirapikan supaya tidak menumpuk ---
data = []
for id, lat, lon in TEMPAT:
    sudut, km = arah(lat, lon)
    data.append({"id": id, "sudut": sudut, "km": km})
for i, d in enumerate(sorted(data, key=lambda d: d["km"])):   # kedalaman: separuh peringkat jarak, separuh log jarak (supaya yang berdekatan tidak satu baris)
    lg = min(1, max(0, math.log(d["km"] / 2.2) / math.log(45 / 2.2)))
    d["t"] = .5 * i / (len(data) - 1) + .5 * lg   # 0 dekat .. 1 jauh
    d["lebar"] = W * (.1 - .05 * d["t"])
data.sort(key=lambda d: d["sudut"])
n = len(data)
x = np.array([d["sudut"] / 360 * W for d in data])
for _ in range(2000):   # dorong pasangan bersebelahan yang terlalu rapat (melingkar), urutan arah tetap
    for i, k in ((i, k) for i in range(n) for k in (1, 2, 3)):
        j = (i + k) % n
        a, b = data[i], data[j]
        if k > 1 and abs(a["t"] - b["t"]) >= .14:
            continue
        jarak = (x[j] - x[i] + W / 2) % W - W / 2
        sama = abs(a["t"] - b["t"]) < .14   # sebaris: tidak boleh banyak menumpuk
        perlu = (a["lebar"] + b["lebar"]) * (.42 if sama else .16)
        if jarak < perlu:
            g = (perlu - jarak) / 2 * .5
            x[i] -= g
            x[j] += g
    x += (np.array([d["sudut"] / 360 * W for d in data]) - x) * .002   # tarikan lemah ke arah aslinya
x %= W
for d, xi in zip(data, x):
    d["x"] = xi


def kex(sudut):   # sudut kompas -> x panorama, diinterpolasi lewat tempat-tempat yang sudah dirapikan
    s = [d["sudut"] for d in data]
    xs = [d["x"] for d in data]
    for i in range(len(s)):
        a, b = i, (i + 1) % len(s)
        sa, sb = s[a], s[b] + (360 if b == 0 else 0)
        xa, xb = xs[a], xs[b] + (W if xs[b] < xs[a] else 0)
        sq = sudut + (360 if sudut < sa else 0)
        if sa <= sq <= sb:
            return (xa + (sq - sa) / (sb - sa) * (xb - xa)) % W
    return sudut / 360 * W


KABUT = {False: np.array([226, 220, 210]), True: np.array([66, 56, 92])}
LAUT = (kex(95), kex(200))   # Teluk Tokyo: tenggara sampai selatan


def dilaut(x):   # seberapa jauh x masuk ke teluk: 0 di tepi .. 1 sesudah 220 px (tepi pantai tidak lurus)
    a, b = LAUT
    lebar = (b - a) % W
    d = (x - a) % W
    return 0 if d > lebar else min(1, d / 220, (lebar - d) / 220)


def langit(malam):
    y = np.linspace(0, 1, H)[:, None, None]
    if malam:
        atas, bawah = np.array([10, 16, 44]), np.array([70, 58, 96])
    else:
        atas, bawah = np.array([112, 166, 214]), np.array([240, 226, 206])
    c = atas + (bawah - atas) * np.clip(y / HOR, 0, 1) ** 1.6
    c = np.where(y > HOR, KABUT[malam] * .55 + np.array([150, 146, 140] if not malam else [30, 28, 46]) * .45, c)   # tanah kota di bawah cakrawala
    im = np.broadcast_to(c, (H, W, 3)).copy()
    rng = np.random.default_rng(3)
    if malam:   # bintang
        for _ in range(900):
            sx, sy = rng.integers(0, W), int(rng.random() ** 2 * H * HOR * .85)
            im[sy, sx] = 150 + rng.integers(0, 100)
    im = Image.fromarray(im.astype("u1")).convert("RGBA")
    if not malam:   # awan tipis
        lap = Image.new("RGBA", (W, H))
        dr = ImageDraw.Draw(lap)
        for _ in range(26):
            cx, cy, r = rng.random() * W, H * HOR * (.25 + .6 * rng.random()), 60 + 140 * rng.random()
            for k in range(7):
                ox, oy = (rng.random() - .5) * r * 2.4, (rng.random() - .5) * r * .35
                dr.ellipse([cx + ox - r, cy + oy - r * .32, cx + ox + r, cy + oy + r * .32], fill=(255, 255, 255, 34))
        im.alpha_composite(lap.filter(ImageFilter.GaussianBlur(18)))
    return im


def fuji(im, malam):
    cx, w, h = kex(arah(*FUJI)[0]), 1100, 250
    yb = int(H * HOR) + 4
    lap = Image.new("RGBA", (W, H))
    dr = ImageDraw.Draw(lap)
    gunung, salju = ((44, 46, 86), (120, 126, 166)) if malam else ((150, 168, 198), (246, 248, 252))
    for dx in (-W, 0, W):
        c = cx + dx
        dr.polygon([(c - w / 2, yb), (c - 300, yb - h * .45), (c - 110, yb - h + 16), (c - 60, yb - h), (c + 60, yb - h), (c + 110, yb - h + 16), (c + 300, yb - h * .45), (c + w / 2, yb)], fill=gunung + (255,))
        dr.polygon([(c - 170, yb - h + 92), (c - 110, yb - h + 16), (c - 60, yb - h), (c + 60, yb - h), (c + 110, yb - h + 16), (c + 170, yb - h + 92),
                    (c + 120, yb - h + 72), (c + 70, yb - h + 98), (c + 20, yb - h + 68), (c - 30, yb - h + 102), (c - 90, yb - h + 70)], fill=salju + (255,))
    lap = lap.filter(ImageFilter.GaussianBlur(1.6))
    a = np.asarray(lap, float)
    kaki = np.clip((np.arange(H)[:, None] - (yb - h * .5)) / (h * .5), 0, 1)   # kaki gunung tenggelam dalam kabut
    a[..., 3] *= 1 - .75 * kaki
    im.alpha_composite(Image.fromarray(a.astype("u1"), "RGBA"))
    return [cx - w / 2, yb - h, w, h]


def laut(im, malam):
    m = Image.new("L", (W, H))
    dr = ImageDraw.Draw(m)
    a, b = LAUT
    y0, y1 = int(H * HOR) - 2, int(H * (HOR + .13))
    for dx in (-W, 0, W):
        dr.rectangle([a + dx, y0, (b if b > a else b + W) + dx, y1], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(40))
    warna = Image.new("RGBA", (W, H), (30, 42, 84, 255) if malam else (120, 170, 204, 255))
    warna.putalpha(m)
    im.alpha_composite(warna)


def potongan(d, malam):
    """gambar peta tempat itu, dilihat miring dari menara: dipipihkan, tepi atas lebih sempit, dikaburkan sesuai jarak"""
    g = gambar(d["id"], malam)
    w = int(d["lebar"])
    h = int(w * 9 / 16 * .78)
    g = g.resize((w, h), Image.LANCZOS)
    k = .1 * w
    g = g.transform((w, h), Image.QUAD, (-k, 0, 0, h, w, h, w + k, 0), Image.BICUBIC)
    pudar = .06 + .5 * d["t"]
    a = np.asarray(g, float) * (1 - pudar) + KABUT[malam] * pudar
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h * .55) / (h * .6)) ** 2)
    alfa = np.clip((1.02 - r) / .2, 0, 1) * 255
    yb = H * (HOR + .1 + .5 * (1 - d["t"]) ** 1.2)
    return {"lap": Image.fromarray(np.dstack([a, alfa]).astype("u1"), "RGBA"), "x": d["x"], "w": w, "h": h, "yb": yb, "y0": int(yb - h), "id": d["id"]}


def kota(im, malam, rng, tempat):
    """gedung kecil generik, baris demi baris dari jauh ke dekat; tiap tempat ditempel pada kedalamannya,
    dan gedung di depannya tidak boleh menutup bagian tengahnya"""
    dr = ImageDraw.Draw(im)
    kabut = KABUT[malam]
    antre = sorted(tempat, key=lambda p: p["yb"])
    sudah = []
    for baris in range(80):
        u = baris / 79   # 0 jauh .. 1 dekat
        yb = H * (HOR + .012 + .6 * u ** 1.7)
        while antre and antre[0]["yb"] <= yb:
            p = antre.pop(0)
            for dx in (-W, 0, W):
                x0 = int(p["x"] - p["w"] / 2 + dx)
                if x0 + p["w"] > 0 and x0 < W:
                    im.alpha_composite(p["lap"], (max(0, x0), p["y0"]), (max(0, -x0), 0))
            sudah.append(p)
        s = 4 + 60 * u ** 1.5   # lebar gedung (px)
        x = rng.random() * s
        while x < W:
            w = s * (.7 + rng.random() * .8)
            h = s * (.5 + rng.random() * 1.6 + (1.8 if rng.random() < .08 else 0))
            x0, y0 = x, yb - h
            x += w + s * (.25 + rng.random() * .5)
            if u < .25 and yb < H * (HOR + .13) and rng.random() < dilaut(x0):
                continue   # air teluk
            if any(abs((x0 + w / 2 - p["x"] + W / 2) % W - W / 2) < p["w"] * .36 + w / 2 and y0 < p["yb"] - p["h"] * .12 for p in sudah):
                continue   # jangan menutupi tempat yang sudah ditempel
            if malam:
                dasar = np.array([34, 36, 66]) + rng.integers(0, 22)
            else:
                pilih = rng.random()
                dasar = np.array([234, 232, 228]) if pilih < .55 else np.array([196, 214, 234]) if pilih < .8 else np.array([228, 208, 182]) if pilih < .93 else np.array([206, 118, 98])
                dasar = dasar - rng.integers(0, 24)
            pudar = .8 * (1 - u) ** 1.3
            depan = (dasar * (1 - pudar) + kabut * pudar).astype(int)
            atas = np.clip(depan + (8 if malam else 20), 0, 255)
            sisi = (depan * .82).astype(int)
            dr.rectangle([x0, y0, x0 + w, yb], fill=tuple(depan))
            dr.rectangle([x0 + w, y0 + s * .12, x0 + w + s * .22, yb], fill=tuple(sisi))
            dr.polygon([(x0, y0), (x0 + s * .22, y0 - s * .12), (x0 + w + s * .22, y0 - s * .12), (x0 + w, y0)], fill=tuple(atas))
            if s > 9:   # jendela
                kx, ky = max(3, s * .16), max(3, s * .2)
                for wy in np.arange(y0 + ky * .8, yb - ky * .6, ky):
                    for wx in np.arange(x0 + kx * .6, x0 + w - kx * .6, kx):
                        if not malam:
                            c = np.array([122, 162, 202]) * (1 - pudar) + kabut * pudar
                        elif rng.random() < .35:
                            c = np.array([255, 214, 130]) * (.55 + .45 * rng.random()) * (1 - pudar * .6) + kabut * pudar * .6
                        else:
                            continue
                        dr.rectangle([wx, wy, wx + kx * .45, wy + ky * .4], fill=tuple(c.astype(int)))
    return {p["id"]: [p["x"] - p["w"] / 2, p["y0"], p["w"], p["h"]] for p in sudah}


def buat(malam):
    rng = np.random.default_rng(7)
    im = langit(malam)
    kotak = {"fuji": fuji(im, malam)}
    laut(im, malam)
    kotak.update(kota(im, malam, rng, [potongan(d, malam) for d in data]))
    a = np.asarray(im.convert("RGB"), float)
    y = np.linspace(0, 1, H)[:, None, None]
    a *= 1 - np.clip((y - .9) / .1, 0, 1) * .3   # sedikit gelap di bawah: dekat pagar dek
    return Image.fromarray(a.astype("u1")), kotak


os.makedirs(out, exist_ok=True)
for malam in (False, True):
    im, kotak = buat(malam)
    nama = "malam" if malam else "siang"
    im.save(os.path.join(out, f"kota-{nama}.webp"), quality=82, method=6)
    im.resize((W // 2, H // 2), Image.LANCZOS).save(os.path.join(out, f"kota-{nama}-kecil.webp"), quality=80, method=6)
    if lihat:
        im.resize((W // 4, H // 4), Image.LANCZOS).save(f"/tmp/pemandangan-{nama}.jpg", quality=85)
        for i in range(4):
            im.crop((i * W // 4, 0, (i + 1) * W // 4, H)).resize((W // 8, H // 2)).save(f"/tmp/pemandangan-{nama}-{i}.jpg", quality=85)
# data untuk js: [id, x, y, lebar, tinggi] dalam persen gambar, urut dari jauh ke dekat; arah mata angin dalam persen x
titik = [[k, *(round(v / s * 100, 2) for v, s in zip(r, (W, H, W, H)))] for k, r in kotak.items()]
print("const KOTAK = " + json.dumps(titik, separators=(",", ":")) + ";")
print("const ANGIN = " + json.dumps({m: round(kex(s) / W * 100, 2) for m, s in (("北", 0), ("東", 90), ("南", 180), ("西", 270))}, ensure_ascii=False, separators=(",", ":")) + ";")
ARAH = {d["id"]: [round(d["sudut"]), round(d["km"], 1)] for d in data}
ARAH["fuji"] = [round(v) for v in arah(*FUJI)]
print("const ARAH = " + json.dumps(ARAH, separators=(",", ":")) + ";   // [sudut kompas, km]")
print("urutan x:", " ".join(f'{d["id"]}:{d["sudut"]:.0f}' for d in sorted(data, key=lambda d: d["x"])), file=sys.stderr)
