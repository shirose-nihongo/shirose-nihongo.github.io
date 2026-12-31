"""Peta Ueno dari denah asli, satu peta berisi area wisata saja: Kolam Shinobazu di kiri, museum di kanan.

Peta diputar: utara ke KANAN, timur ke BAWAH, supaya muat di layar lebar; letak antar tempat tetap asli.
Jalan, kolam, rel, dan tapak bangunan dari ueno-*.json (dibuat dari keluaran nyata.py):
(c) OpenStreetMap contributors, Overture Maps Foundation (ODbL). Ikon sengaja dibesarkan."""
import json
import math
import os

import numpy as np

import benda as b
import rakit
from rakit import Tanah, bahan, dunia, rng
from sendagi import bahan_kota, halte, pohon_musim

MX, MY = 11.5, 10.06   # meter per persen
X0_M, Y0_M = 150, -100  # meter di tepi kiri dan atas
FOLDER = os.path.dirname(os.path.abspath(__file__))
# batas area wisata, meter (timur, selatan) sebelum diputar
WISATA = [(40, 540), (250, 470), (420, 300), (560, 40), (800, 100), (810, 500), (800, 960), (700, 1010), (610, 1150), (520, 1140), (470, 1060), (380, 1210), (130, 1260), (20, 1100), (10, 800)]


def R(e, s):
    """(timur, selatan) asli -> meter di peta yang diputar"""
    return 1343 - s, e


def P(x, y):
    return (x - X0_M) / MX, (y - Y0_M) / MY


def G(x, y, skala=1, kelas="solid", jari=None, yaw=0):
    """benda di titik meter"""
    return rakit.G(*P(x, y), yaw, skala, kelas, jari and tuple(j * skala for j in jari))


def lampu(x, y, z, daya, warna=(1, .72, .42)):
    X, Y = dunia(*P(x, y))[:2]
    rakit.LAMPU.append((X, Y, z, daya, warna))


def dalam(q, poli):
    x, y = q
    ada = False
    for i in range(len(poli)):
        (x1, y1), (x2, y2) = poli[i - 1], poli[i]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            ada = not ada
    return ada


def jarak_garis(q, garis):
    q, a = np.array(q, float), np.array(garis, float)
    p, v = a[:-1], a[1:] - a[:-1]
    t = np.clip(((q - p) * v).sum(1) / np.maximum((v * v).sum(1), 1e-9), 0, 1)
    return np.linalg.norm(p + v * t[:, None] - q, axis=1).min()


def baca():
    """dua potongan denah digabung (potongan selatan mulai s >= 672), diputar, hanya area wisata"""
    d = {k: [] for k in ("gedung", "jalan", "rel", "air", "plaza", "taman")}
    for nama, de, ds, pakai in (("selatan", 0, 633, lambda s: s >= 672), ("utara", 36, 0, lambda s: s < 672)):
        with open(os.path.join(FOLDER, f"ueno-{nama}.json")) as f:
            x = json.load(f)
        asli = lambda q: [(a + de, c + ds) for a, c in q]
        ya = lambda q: pakai(np.mean([c for _, c in q]))
        putar = lambda q: [R(*p) for p in q]
        for q, lantai in x["gedung"]:
            if ya(asli(q)):
                d["gedung"].append((putar(asli(q)), lantai, tuple(np.mean(asli(q), 0))))
        for jenis, q in x["jalan"]:
            q = asli(q)
            if ya(q) and (jenis in ("trunk", "primary", "secondary", "tertiary") or any(dalam(p, WISATA) for p in q)):
                d["jalan"].append((jenis, putar(q)))
        d["rel"] += [putar(asli(q)) for q in x["rel"] if ya(asli(q))]
        d["air"] += [(putar(asli(q)), [putar(asli(h)) for h in lubang]) for q, lubang in x["air"] if ya(asli(q))]
        for k in ("plaza", "taman"):
            d[k] += [putar(asli(q)) for q in x[k] if ya(asli(q))]
    return d


LEBAR = {"motorway": 15, "trunk": 19, "primary": 15, "secondary": 13, "tertiary": 10, "unclassified": 7.5, "residential": 7.5, "service": 6, "pedestrian": 9, "footway": 5, "path": 4, "steps": 6}
SETAPAK = ("pedestrian", "footway", "path", "steps")


def tanah(d, hijau):
    t = Tanah("rumput")
    t.polos = True
    ke = lambda q: [P(*p) for p in q]
    for q in d["taman"] + hijau:
        t.poli("rumput", ke(q))
    for q in d["plaza"]:
        t.poli("ubin", ke(q))
    for jenis, q in d["jalan"]:
        if jenis not in SETAPAK:
            t.jalan("trotoar", ke(q), (LEBAR.get(jenis, 7) + 5) / MX)
    for jenis, q in d["jalan"]:
        t.jalan("ubin" if jenis in SETAPAK else "aspal", ke(q), LEBAR.get(jenis, 7) / MX)
    for q in d["rel"]:
        t.jalan("gelap", ke(q), 6 / MX)
    for q, lubang in d["air"]:
        t.poli("air", ke(q))
        for h in lubang:
            t.poli("air", ke(h), 0), t.poli("rumput", ke(h))
    for jenis, q in d["jalan"]:   # setapak di atas kolam = pematang/jembatan
        if jenis in SETAPAK:
            t.jalan("air", ke(q), 7 / MX, 0)
    t.bangun(2500)
    g = G(X0_M, Y0_M, kelas="hias")   # rel: dua batang terang
    for q in d["rel"]:
        for a, c in zip(q, q[1:]):
            A, C = (np.array(dunia(*P(*p))[:2]) for p in (a, c))
            v = C - A
            L = np.linalg.norm(v)
            if L < .01:
                continue
            n = np.array([-v[1], v[0]]) / L * .28
            x0, y0 = dunia(0, 0)[:2]
            for s in (-1, 1):
                m = (A + C) / 2 + n * s - (x0, y0)
                g.kotak("logam", *m, .05, L, .14, .12, rot=math.atan2(v[1], v[0]))
    g.selesai()


DINDING = ("dindingputih", "krempucat", "dindingabu", "cokelatmuda", "bata", "salem", "krem", "dindingputih")


def gedung_kota(d, kosong, ramai):
    """tapak asli diekstrusi: hanya fasilitas besar di area wisata dan ruko di sekitar `ramai`; `kosong` = tempat ikon"""
    g = G(X0_M, Y0_M)
    OX, OY = dunia(0, 0)[:2]
    ada = []
    for i, (q, lantai, asli) in enumerate(d["gedung"]):
        c = np.mean(q, 0)
        if any(math.dist(c, (x, y)) < r for x, y, r in kosong) or not (130 < c[0] < 1320 and -100 < c[1] < 900):
            continue
        luas = abs(sum(q[j - 1][0] * q[j][1] - q[j][0] * q[j - 1][1] for j in range(len(q)))) / 2
        dekat = any(math.dist(c, (x, y)) < r for x, y, r in ramai)
        if not (dekat or (dalam(asli, WISATA) and luas > 450)):
            continue
        ada.append(tuple(c))
        Q = np.array([dunia(*P(*p))[:2] for p in q]) - (OX, OY)
        g.M = rakit.Matrix.Translation((OX, OY, 0))
        if sum(Q[j - 1][0] * Q[j][1] - Q[j][0] * Q[j - 1][1] for j in range(len(Q))) < 0:
            Q = Q[::-1]
        H = min(6, max(1.3, (lantai or 2 + i % 3) * .55))
        m = len(Q)
        g.mesh(DINDING[i * 7 % len(DINDING)], [(*p, 0) for p in Q] + [(*p, H) for p in Q], [(j, (j + 1) % m, (j + 1) % m + m, j + m) for j in range(m)])
        g.mesh(("dakabu", "dakterang", "dakhijau", "genterabu", "atapbata")[i * 3 % 5], [(*p, H) for p in Q], [tuple(range(m))])
        for j in range(m):
            a, c_ = Q[j], Q[(j + 1) % m]
            v = c_ - a
            L = np.linalg.norm(v)
            if L < 1 or v[0] / L < .35:
                continue
            o = np.array([v[1], -v[0]]) / L * .06
            for z in np.arange(.4, H - .4, .7):
                g.kotak("terang" if rng.random() < .2 else "kaca", *((a + c_) / 2 + o), z, L - .35, .06, .34, rot=math.atan2(v[1], v[0]))
    g.selesai()
    return ada


def pohon_taman(d, n, hindar, seed=3, jenis=("sakura", "daun", "sakura", "ginkgo", "matsu", "daun", "momiji")):
    """pohon mengisi semua tanah kosong, termasuk yang di luar area wisata"""
    r = np.random.default_rng(seed)
    air = [q for q, _ in d["air"]]
    ada = []
    for _ in range(40000):
        if len(ada) >= n:
            break
        q = r.uniform((160, -90), (1290, 890))
        if any(dalam(q, t) for t in air) or any(math.dist(q, (x, y)) < h for x, y, h in hindar) or any(math.dist(q, a) < 24 for a in ada):
            continue
        if any(jarak_garis(q, w) < 11 for _, w in d["jalan"]) or any(jarak_garis(q, w) < 16 for w in d["rel"]) or any(jarak_garis(q, a) < 10 for a in air):
            continue
        ada.append(tuple(q))
        pohon(*q, jenis[int(r.integers(len(jenis)))], r.uniform(.4, .55))


def pohon(x, y, m, s=.55):
    if m == "matsu":
        b.matsu(*P(x, y), s)
    else:
        b.pohon(*P(x, y), pohon_musim(m), s)


def papan(x, y, teks, uk=1.7, warna="biru", z=2.2):
    g = G(x, y, kelas="occ", jari=(.4, .4))
    w = len(teks) * uk + 1
    for a in (-w / 2 + .4, w / 2 - .4):
        g.tiang("kayutua", a, 0, 0, .18, z)
    g.kotak(warna, 0, 0, z, w, .3, uk + .7), g.tulis(teks, 0, -.2, z + uk / 2 + .35, uk, "nasi")
    g.selesai()


# ------------------------------------------------------------- ikon selatan
def bentendo(x, y):
    """aula segi delapan beratap hijau tembaga, tiang merah"""
    g = G(x, y, 1.3, "occ", (6.6, 5))
    g.tiang("batumuda", 0, 3, 0, 6, .9, n=8), g.tiang("putih", 0, 3, .9, 4.3, 4, n=8)
    for i in range(8):
        a = math.pi / 8 + i * math.pi / 4
        g.tiang("merah", math.cos(a) * 4.45, 3 + math.sin(a) * 4.45, .9, .3, 4.1)
    g.kotak("shoji", 0, -1.02, 1.1, 2.6, .1, 3)
    for a in (-1.3, 0, 1.3):
        g.kotak("merah", a, -1.1, 1.1, .16, .1, 3)
    g.tiang("merah", 0, 3, 4.9, 5.2, .4, n=8)
    g.tiang("hijautoko", 0, 3, 5.3, 7, 2.2, 2.6, 8), g.tiang("hijautoko", 0, 3, 7.5, 2.6, 2, .4, 8), g.gumpal("emas", 0, 3, 10, .7, 1.3, 0, 8)
    g.kotak("kayutua", 0, -2.3, 5, 3.6, .14, 1.2), g.tulis("弁天堂", 0, -2.42, 5.6, .9, "emas")
    for i in range(3):
        g.kotak("batumuda", 0, -2.7 - i * .6, 0, 3.6, .7, .7 - i * .22)
    g.selesai()


def kiyomizu(x, y):
    """aula merah berpanggung di lereng, dan pinus bulan yang melingkar"""
    g = G(x, y, 1.1)
    for a in np.linspace(-4.5, 4.5, 5):
        for c in (0, 2.6):
            g.tiang("merah", a, c, 0, .22, 3)
    g.kotak("merah", 0, 1.3, 1.6, 10, .3, .3), g.kotak("kayumuda", 0, 3.2, 3, 11, 8, .4)
    for a in np.linspace(-5.3, 5.3, 9):
        g.tiang("merah", a, -.6, 3.4, .14, 1.1)
    g.kotak("merah", 0, -.6, 4.4, 10.9, .25, .25)
    g.kotak("merah", 0, 4.2, 3.4, 7.4, 5, 3.6)
    for a in (-2.4, 0, 2.4):
        g.kotak("shoji", a, 1.66, 3.5, 1.7, .08, 2.6)
    g.atap("irimoya", 11.6, 9.4, 3, 7, y=4.2, naik=1, rusuk=.7)
    g.kotak("kayutua", 0, -.1, 6, 6.2, .14, 1), g.tulis("清水観音堂", 0, -.22, 6.5, .9, "emas")
    g.selesai()
    g = G(x - 55, y + 14, 1.1, "occ", (1.4, 1))
    g.tabung("batang", [(1.6, 0, 0), (1.1, 0, 1.6), (0, 0, 2.2)], [.5, .4, .32], 8)
    lingkar = [(2.2 * math.sin(a), 0, 4.4 - 2.2 * math.cos(a)) for a in np.linspace(0, 2 * math.pi, 26)]
    g.tabung("batang", lingkar, .26, 7)
    for p in lingkar[::2]:
        g.gumpal("daun", p[0], p[1], p[2] + .1, .55, .8, .2, 5)
    g.selesai()


def saigo(x, y):
    """patung pria gempal berkimono pendek bersama anjingnya"""
    g = G(x, y, 1.5, "occ", (3, 2.2))
    g.kotak("batu", 0, 1.8, 0, 5, 3.8, .7), g.kotak("batumuda", 0, 1.8, .7, 3.6, 2.8, 3), g.kotak("besi", 0, .34, 1.7, 1.8, .1, .9), g.tulis("西郷隆盛", 0, .26, 2.15, .38, "emas")
    for a in (-.55, .2):
        g.tiang("besi", a, 1.8, 3.7, .28, 1.1)
    g.tiang("besi", -.18, 1.8, 4.6, 1, 1.7, .7, 10), g.gumpal("besi", -.18, 1.8, 6.4, .98, 1, .02, 9), g.gumpal("besi", -.18, 1.7, 7.8, .6, 1.05, .02, 9)
    for s in (-1, 1):
        g.tabung("besi", [(-.18 + s * .8, 1.7, 6.6), (-.18 + s * 1.3, 1.3, 5.6), (-.18 + s * .95, .9, 5)], .24, 7)
    g.gumpal("besi", 1.55, 1.2, 4.4, .55, .8, .02, 8), g.gumpal("besi", 2, 1, 5, .34, 1, .02, 7), g.tiang("besi", 1.4, 1.2, 3.7, .26, .5), g.tiang("besi", 1.9, 1.1, 3.7, .22, .8)
    g.selesai()


def stasiun_ueno(x, y):
    """fasad krem 1932: simetris, jendela tinggi berderet, jam di tengah, kanopi"""
    g = G(x, y, 1)
    w, H = 22, 9
    g.kotak("krem", 0, 3.5, 0, w, 7, H), g.kotak("krempucat", 0, 3.5, H, w + .8, 7.8, .5), g.kotak("krem", 0, 2.2, H + .5, 8, 4, 2)
    for i in range(10):
        a = -w / 2 + 1.3 + i * (w - 2.6) / 9
        g.kotak("kaca", a, -.08, 3.4, 1.3, .12, 4.6), g.kotak("krempucat", a, -.14, 8.1, 1.6, .12, .3), g.kotak("kaca", a, -.08, .2, 1.5, .1, 2.2)
    g.kotak("gelapkayu", 0, -1, 2.6, w - 2, 2, .3)
    g.tiang("nasi", 0, -.1, H + .7, .1, .1)
    g.kotak("gelapkayu", 0, .1, H + .5, 2.1, .2, 1.9), g.kotak("nasi", 0, -.04, H + .7, 1.6, .06, 1.5), g.kotak("karet", 0, -.1, H + 1.4, .1, .05, .65), g.kotak("karet", .22, -.1, H + 1.38, .5, .05, .1)
    g.kotak("nasi", 0, -2.05, 2.95, 7.4, .14, 1.5), g.tulis("上野駅", 0, -2.16, 3.7, 1.25, "hitam")
    g.selesai()


def ameyoko_gerbang(x, y):
    g = G(x, y, 1, "occ", (.5, .5))
    for a in (-4, 4):
        g.tiang("logam", a, 0, 0, .3, 6.4)
    g.kotak("tomat", 0, 0, 4.6, 9, .5, 2), g.tulis("アメ横", 0, -.32, 5.6, 1.6, "nasi")
    g.kotak("kuningcat", 0, 0, 6.6, 9.4, .7, .35), g.kotak("kuningcat", 0, 0, 4.2, 9.4, .7, .35)
    g.selesai()
    for i, (dx, dy) in enumerate(((-30, 26), (-52, -22), (-86, 24), (-108, -24), (-140, 22), (-164, -20))):
        b.kios(*P(x + dx, y + dy), ("#c8402f", "#2f6a8a", "#e0912b", "#2f7d5b")[i % 4], ("sayur", "buah")[i % 2], 0, .75)
        lampu(x + dx, y + dy + 12, 4, 450)


def perahu(x, y, m):
    g = G(x, y, .95, "hias")
    g.gumpal("nasi", 0, 0, .1, 1.9, .5, .03, 14), g.kotak(m, .2, 0, .8, 1.7, 1.5, .3), g.kotak(m, .3, 0, 2.5, 2, 1.8, .16)
    for p in (-.6, 1.1):
        for q in (-.7, .7):
            g.tiang("logam", p, q, 1, .06, 1.5)
    g.tabung("nasi", [(-1.6, 0, .6), (-2.1, 0, 1.6), (-1.8, 0, 2.5), (-2.2, 0, 2.9)], [.42, .28, .24, .32], 9)
    g.tiang("jingga", -2.65, 0, 2.7, .16, .24, .05, 8), g.gumpal("karet", -2.3, -.28, 3, .07, 1, 0, 5)
    g.selesai()


def dermaga(x, y):
    """loket sewa perahu di tepi kolam perahu"""
    g = G(x, y, 1, "occ", (4.4, 2))
    g.kotak("kayumuda", -1.4, 1.5, .1, 9, 4, .3)
    g.kotak("krem", 1, 2.4, .4, 4.4, 2.4, 3.2), g.kotak("karet", 1, 1.15, 1.6, 3, .1, 1.2), g.kotak("tomat", 1, 2, 3.6, 5.2, 3.8, .3), g.kotak("nasi", 1, .05, 3, 3.6, .1, .8), g.tulis("貸ボート", 1, -.05, 3.4, .68, "biru")
    g.selesai()


def teratai(d, pusat, rx, ry, n):
    g = G(*pusat, kelas="hias")
    X0, Y0 = dunia(*P(*pusat))[:2]
    air = d["air"]
    for _ in range(n * 3):
        q = (pusat[0] + rng.uniform(-rx, rx), pusat[1] + rng.uniform(-ry, ry))
        if not any(dalam(q, a) and not any(dalam(q, h) for h in lubang) for a, lubang in air) or any(jarak_garis(q, w) < 6 for _, w in d["jalan"]):
            continue
        X, Y = dunia(*P(*q))[:2]
        r = rng.uniform(.45, .95)
        daun = "daunbeku" if rakit.MUSIM == "dingin" else "daun"
        if rakit.MUSIM == "dingin":
            g.tiang("kayumuda", X - X0, Y - Y0, -.8, .07, rng.uniform(.6, 1.6)), g.tiang("kayumuda", X - X0 + .4, Y - Y0, -.55, r * .5, .06, n=9)
        else:
            g.tiang(daun, X - X0, Y - Y0, rng.uniform(-.6, -.35), r, .08, n=12)
        if rng.random() < .25 and rakit.MUSIM == "panas":
            g.gumpal("sakura", X - X0, Y - Y0, -.05, .38, .9, .2, 7)
    g.selesai()


# ------------------------------------------------------------- ikon utara
def air_mancur(x, y):
    g = G(x, y, 1, "hias")
    for i in range(-3, 4):
        px, py = i * 1.0, i * 2.2
        h = 5.5 - abs(i) * .9
        g.tiang("batumuda", px, py, -.7, .45, .9)
        g.tabung("kacabening", [(px, py, 0), (px, py, h * .7), (px, py, h)], [.22, .14, .34], 7), g.gumpal("salju", px, py, h, .45, .8, .3, 6)
        for a in range(5):
            t = a * 1.26
            g.tabung("kacabening", [(px, py, h), (px + math.cos(t) * .7, py + math.sin(t) * .7, h - .4), (px + math.cos(t) * 1.2, py + math.sin(t) * 1.2, h - 1.6)], .08, 5)
    g.selesai()


def honkan(x, y):
    """gedung batu simetris dengan atap genteng Jepang besar"""
    g = G(x, y, 1.05)
    for a in (-10.5, 10.5):
        g.kotak("krempucat", a, 4, 0, 11, 7, 6.4)
        g.atap("irimoya", 12.6, 8.6, 2.4, 6.4, x=a, y=4, m="gentercokelat", naik=.6)
    g.kotak("krempucat", 0, 3.5, 0, 11, 9, 8.4)
    g.atap("irimoya", 14, 11.4, 4.6, 8.4, y=3.5, m="gentercokelat", naik=1.2, lekuk=.55)
    for a in np.linspace(-14.6, 14.6, 15):
        if abs(a) > 3:
            g.kotak("kaca", a, .42 if abs(a) > 5.5 else -1.06, 1, 1, .12, 1.7), g.kotak("kaca", a, .42 if abs(a) > 5.5 else -1.06, 3.8, 1, .12, 1.7)
    g.kotak("gelapkayu", 0, -1.1, 0, 3.6, .2, 3.8), g.atap("pelana", 6, 4, 1.8, 4.4, y=-2, m="gentercokelat", putar=True, naik=.2)
    for a in (-2.4, 2.4):
        g.tiang("batumuda", a, -3.2, 0, .35, 4.4)
    g.kotak("kayutua", 0, -1.14, 6.2, 9.6, .14, 1.3), g.tulis("東京国立博物館", 0, -1.26, 6.85, 1.1, "nasi")
    g.selesai()


def seni_barat(x, y):
    """kotak beton hijau-abu melayang di atas pilar, patung Pemikir di depan"""
    bahan("kerikilhijau", "#8a9383", .9, .25)
    g = G(x, y, 1)
    for a in np.linspace(-5.6, 5.6, 6):
        for c in (0, 3.5, 7):
            g.tiang("dindingabu", a, c, 0, .3, 3.2)
    g.kotak("kaca", 0, 4.5, 0, 9, 5, 3.2), g.kotak("kerikilhijau", 0, 3.5, 3.2, 13, 9, 4.4), g.kotak("dindingabu", 0, 3.5, 7.6, 13.4, 9.4, .35)
    for i in range(12):
        g.kotak("dindingabu", -6 + i * 1.09, -1.02, 3.3, .09, .08, 4.2)
    g.kotak("nasi", 0, -1.06, 5.2, 8.4, .1, 1.5), g.tulis("国立西洋美術館", 0, -1.16, 5.95, 1, "hitam")
    g.selesai()
    g = G(x - 42, y + 30, 1.1, "occ", (1.2, .9))
    g.kotak("batumuda", 0, .6, 0, 1.6, 1.6, 2.2)
    g.gumpal("besi", .2, .8, 2.9, .65, .9, .03, 8), g.gumpal("besi", -.1, .5, 3.9, .34, 1, .02, 8), g.tabung("besi", [(.3, .7, 3.4), (-.5, .1, 3), (-.15, .3, 3.7)], .17, 6), g.tabung("besi", [(.2, .4, 2.6), (-.5, -.1, 2.9), (-.4, -.1, 2.1)], .2, 6)
    g.selesai()


def museum_sains(x, y):
    """gedung ubin cokelat berkubah, dan paus biru menukik di sampingnya"""
    bahan("bataharu", "#9a6a4f", .85, .2), bahan("paus", "#4f6f8f", .55, .1), bahan("perutpaus", "#b9c9d6", .6, .06)
    g = G(x - 12, y, .95)
    g.kotak("bataharu", 0, 4, 0, 15, 8, 6), g.kotak("krempucat", 0, 4, 6, 15.6, 8.6, .5)
    g.kotak("bataharu", 0, 3, 0, 5.4, 9, 7.4), g.tiang("krempucat", 0, 3, 7.4, 2.6, 1.2, n=12), g.gumpal("dakhijau", 0, 3, 8.6, 2.6, .75, 0, 12)
    for a in np.linspace(-6.4, 6.4, 9):
        if abs(a) > 2.6:
            for z in (.9, 3.4):
                g.kotak("kaca", a, -.06, z, .9, .12, 1.7), g.kotak("krempucat", a, -.1, z + 1.7, 1.2, .12, .2)
    g.kotak("gelapkayu", 0, -1.56, 0, 2.2, .1, 2.8), g.kotak("nasi", 0, -1.62, 4.6, 5, .1, 1), g.tulis("科学博物館", 0, -1.7, 5.1, .85, "hitam")
    g.selesai()
    g = G(x + 58, y + 22, 1.15, "occ", (2, 1.2))
    g.kotak("batumuda", 0, 0, 0, 3.4, 2.4, .6), g.tiang("logam", 1.3, .4, .6, .25, 5.4)
    titik = [(-2.4, -.5, 1.2), (-2, -.3, 2.3), (-1.1, 0, 3.8), (.2, .2, 5.4), (1.6, .4, 6.8), (2.9, .4, 7.8), (3.9, .4, 8.4)]
    g.tabung("paus", titik, [.35, 1, 1.55, 1.45, 1, .5, .22], 12)
    g.tabung("perutpaus", [(px, py - .5, pz - .25) for px, py, pz in titik[1:5]], [.5, 1.1, 1, .6], 10)
    for s in (-1, 1):
        g.tabung("paus", [(3.9, .4, 8.4), (4.4 + s * .5, .4, 8.9 - s * .5), (4.6 + s * 1.3, .4, 9.3 - s * 1.1)], [.25, .34, .06], 6)
    g.tabung("paus", [(-.9, -.9, 3.6), (-.2, -1.8, 2.9), (.5, -2.3, 2.6)], [.4, .3, .05], 6), g.gumpal("karet", -1.9, -1.15, 2.5, .15, 1, 0, 6)
    g.selesai()


def gerbang_zoo(x, y):
    g = G(x, y, 1, "occ", (6, .8))
    for a in (-7, -3.4, 3.4, 7):
        g.kotak("dindingputih", a, 0, 0, 1.1, 1.2, 4.4)
    g.kotak("hijautoko", 0, 0, 4.4, 16.4, 2, 1.9), g.tulis("上野動物園", 0, -1.06, 5.35, 1.45, "nasi")
    for a in (-5.2, 5.2):
        g.kotak("krem", a, .3, 0, 2.4, 1.6, 2.8), g.kotak("kaca", a, -.54, 1, 1.6, .08, 1.2)
    for a in (-7, 7):   # hiasan panda (patung)
        g.gumpal("nasi", a, 0, 7.1, .85, .95, 0, 10)
        for s in (-1, 1):
            g.gumpal("karet", a + s * .65, 0, 7.8, .32, 1, 0, 7), g.gumpal("karet", a + s * .32, -.75, 7.2, .22, 1.2, 0, 6)
        g.gumpal("karet", a, -.84, 6.9, .1, 1, 0, 5)
    g.selesai()


def toshogu(x, y):
    """gerbang karamon serba emas di depan aula, barisan lentera batu"""
    bahan("emaskilap", "#d4a530", .35, .1, logam=.45)
    g = G(x, y - 24, 1, "solid")
    g.kotak("batumuda", 0, 2.5, 0, 10, 6.4, .7), g.kotak("emaskilap", 0, 2.5, .7, 8, 4.6, 3.6)
    for a in np.linspace(-3.4, 3.4, 5):
        g.kotak("gelapkayu", a, .16, 1, 1, .08, 2.6)
    g.atap("irimoya", 11, 7.8, 2.8, 4.3, y=2.5, m="gentergelap", naik=.8, nok="emaskilap")
    g.selesai()
    g = G(x, y + 14, 1.1, "occ", (3.4, 1))
    for a in (-2.3, -1.2, 1.2, 2.3):
        g.tiang("emaskilap", a, 0, 0, .27, 3.8)
    g.kotak("emaskilap", -1.8, 0, .2, 1.1, .3, 2.8), g.kotak("emaskilap", 1.8, 0, .2, 1.1, .3, 2.8), g.kotak("merah", 0, 0, 3.5, 5.4, .5, .4)
    g.atap("pelana", 4.6, 6.8, 1.9, 4, m="gentergelap", putar=True, naik=.3, lekuk=.7, nok="emaskilap")
    g.kotak("emaskilap", 0, -2.2, 3.9, 2.8, .2, .9), g.tulis("東照宮", 0, -2.33, 4.35, .65, "hitam")
    g.selesai()
    for i in range(4):
        for s in (-1, 1):
            b.lentera(*P(x + 26 + i * 24, y + 20 + s * 17), .6)


def ueno():
    """satu peta wisata Ueno"""
    bahan_kota()
    d = baca()
    tanah(d, [])
    S = lambda e, y: R(e, y + 633)     # titik di denah selatan
    U = lambda e, y: R(e + 36, y)      # titik di denah utara
    bn, ky, sg, st, am = S(232, 300), S(447, 245), S(505, 350), S(722, 285), S(556, 436)
    af, hk, sb, ms, gz, ts, pg = U(548, 411), U(678, 185), U(596, 583), U(690, 490), U(356, 505), U(148, 585), U(255, 556)
    dm, hl = S(163, 296), S(420, 440)
    ikon = [(*bn, 90), (*ky, 65), (*sg, 60), (*st, 105), (*am, 45), (*dm, 40), (*hl, 40), (*af, 55), (*hk, 140), (*sb, 80), (*ms, 110), (*gz, 60), (*ts, 75), (*pg, 50)]
    gedung = gedung_kota(d, ikon, [(*am, 170), (*st, 190)])
    bentendo(*bn), kiyomizu(*ky), saigo(*sg), stasiun_ueno(*st), ameyoko_gerbang(*am)
    air_mancur(*af), honkan(*hk), seni_barat(*sb), museum_sains(*ms), gerbang_zoo(*gz), toshogu(*ts)
    b.pagoda(*P(*pg), s=.68)
    dermaga(*dm), halte(*P(*hl), .55)
    b.torii(*P(bn[0] - 52, bn[1] + 6), .65)
    for dy in (-30, 34):
        b.lentera(*P(bn[0] - 48, bn[1] + dy), .7), b.kios(*P(bn[0] - 80, bn[1] + dy), "#c8402f", "buah", 0, .55)
    for e, y, m in ((80, 300, "nasi"), (120, 390, "sakura"), (95, 450, "kuningcat"), (60, 260, "sakura")):
        perahu(*S(e, y), m)
    teratai(d, S(265, 450), 110, 85, 200), teratai(d, S(270, 200), 50, 80, 70)
    papan(*S(100, 215), "不忍池", 1.4), papan(*S(455, 385), "上野公園", 1.3, "hijautoko")
    sakura = [S(e, y) for e, y in ((470, 165), (468, 200), (462, 232), (492, 180), (488, 215), (482, 255), (456, 300), (482, 310))] + [U(430 + i * 24, 590 - i * 42) for i in range(7)]
    for q in sakura:
        pohon(*q, "sakura", .62)
    for q in (U(655, 255), U(700, 285)):
        pohon(*q, "ginkgo", .7)
    pohon_taman(d, 170, ikon + [(*q, 45) for q in gedung] + [(*q, 22) for q in sakura] + [(*U(480, 470), 60)])
    for q in (S(380, 250), S(385, 330), S(392, 410), S(370, 505), S(180, 580), S(80, 600), S(505, 380), U(380, 640), U(470, 530), U(600, 470), U(520, 350), U(320, 560), U(200, 600), U(560, 620)):
        b.lentera(*P(*q), .5), lampu(*q, 3, 420)
    for q in (U(470, 430), U(600, 390), U(400, 600)):
        b.bangku(*P(*q), 0)
    for q, z, p in ((bn, 9, 1800), (st, 8, 1500), (ky, 7, 900), (am, 6, 900), (hk, 10, 1900), (gz, 6, 900), (ts, 7, 1100), (pg, 9, 1200), (ms, 8, 1100), (sb, 8, 900)):
        lampu(*q, z, p)
    lampu(*af, 6, 1400, (.7, .85, 1))
