"""Peta Tokyo Skytree Town dari denah asli, satu peta berisi area wisata: Taman Sumida di kiri, Skytree &
Solamachi di tengah-kanan, sungai Kitajukken membentang di depannya, stasiun Tokyo Skytree dan Oshiage.

Utara di atas (tidak diputar). Jalan, rel, taman, dan tapak bangunan dari skytree-nyata.json (dibuat dari
keluaran nyata.py; sungai diluruskan dan dilebarkan dengan tangan):
(c) OpenStreetMap contributors, Overture Maps Foundation (ODbL). Ikon sengaja dibesarkan."""
import json
import math
import os

import numpy as np

import benda as b
import rakit
from rakit import Tanah, bahan, dunia, rng
from sendagi import bahan_kota, cakram, halte, pohon_musim, stasiun

MX, MY = 14.0, 7.8      # meter per persen
X0_M, Y0_M = 0, 12      # meter di tepi kiri dan atas
FOLDER = os.path.dirname(os.path.abspath(__file__))

# sungai, meter
SUMIDA = [(185, -60), (440, -60), (300, 87), (200, 180), (100, 267), (-60, 400), (-60, 225), (0, 175)]
KITAJUKKEN = [(55, 330), (130, 362), (215, 395), (300, 422), (385, 462), (500, 508), (620, 552), (720, 586), (850, 590), (990, 580), (1110, 550), (1165, 548), (1240, 590), (1345, 632), (1480, 680), (1580, 720)]


def P(x, y):
    return (x - X0_M) / MX, (y - Y0_M) / MY


def G(x, y, skala=1, kelas="solid", jari=None, yaw=0):
    """benda di titik meter"""
    return rakit.G(*P(x, y), yaw, skala, kelas, jari and tuple(j * skala for j in jari))


def lampu(x, y, z, daya, warna=(1, .72, .42)):
    X, Y = dunia(*P(x, y))
    rakit.LAMPU.append((X, Y, z, daya, warna))


def jarak_garis(q, garis):
    q, a = np.array(q, float), np.array(garis, float)
    p, v = a[:-1], a[1:] - a[:-1]
    t = np.clip(((q - p) * v).sum(1) / np.maximum((v * v).sum(1), 1e-9), 0, 1)
    return np.linalg.norm(p + v * t[:, None] - q, axis=1).min()


def dalam(q, poli):
    x, y = q
    ada = False
    for i in range(len(poli)):
        (x1, y1), (x2, y2) = poli[i - 1], poli[i]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            ada = not ada
    return ada


def segmen(g, m, A, C, lebar, z, h, geser=0.0):
    """balok dari titik meter A ke C (g berpusat di titik meter 0,0)"""
    O = np.array(dunia(*P(0, 0)))
    a, c = np.array(dunia(*P(*A))) - O, np.array(dunia(*P(*C))) - O
    v = c - a
    L = np.linalg.norm(v)
    if L < .02:
        return
    n = np.array([-v[1], v[0]]) / L * geser
    g.kotak(m, *((a + c) / 2 + n), z, L + .25, lebar, h, rot=math.atan2(v[1], v[0]))


# ------------------------------------------------------------- tanah, jalan, rel
LEBAR = {"trunk": 22, "primary": 18, "secondary": 15, "tertiary": 13, "unclassified": 9, "residential": 9, "pedestrian": 9, "footway": 6, "path": 5}
SETAPAK = ("pedestrian", "footway", "path")
HIJAU = [  # Taman Sumida dan taman tepi sungai Oshinari
    [(300, 95), (420, 20), (440, 120), (385, 225), (330, 330), (300, 400), (120, 335), (90, 300), (200, 195)],
]
PLAZA = [[(690, 440), (1105, 420), (1120, 530), (1000, 560), (850, 572), (720, 568), (690, 520)],
         [(1105, 500), (1190, 500), (1200, 570), (1110, 525)]]


def tanah(d):
    t = Tanah("rumput")
    t.polos = True
    ke = lambda q: [P(*p) for p in q]
    for q in d["taman"] + HIJAU:
        t.poli("rumput", ke(q))
    for q in d["plaza"] + PLAZA:
        t.poli("ubin", ke(q))
    for jenis, q in d["jalan"]:
        if jenis not in SETAPAK:
            t.jalan("trotoar", ke(q), (LEBAR.get(jenis, 8) + 7) / MX)
    for jenis, q in d["jalan"]:
        t.jalan("ubin" if jenis in SETAPAK else "aspal", ke(q), LEBAR.get(jenis, 8) / MX)
    t.jalan("ubin", ke(KITAJUKKEN), 58 / MX)   # tepian sungai
    t.poli("ubin", ke(SUMIDA))
    t.poli("air", ke([(x - 5, y) for x, y in SUMIDA]))
    t.jalan("air", ke(KITAJUKKEN), 34 / MX)
    t.bangun(1800)


def rel(d):
    """viaduk Tobu: dek beton di atas pilar, dua batang rel; di atas Sumida jadi jembatan + River Walk"""
    g = G(0, 0, kelas="hias")
    for q in d["rel"]:
        for a, c in zip(q, q[1:]):
            if max(a[0], c[0]) > 1230 and min(a[1], c[1]) < 420:
                segmen(g, "batugelap", a, c, 1, .02, .15)
            else:
                segmen(g, "dakabu", a, c, 1.05, 1.5, .35)
            z = .17 if max(a[0], c[0]) > 1230 and min(a[1], c[1]) < 420 else 1.85
            for s in (-.28, .28):
                segmen(g, "besi", a, c, .11, z, .12, s)
        jarak = 0
        for a, c in zip(q, q[1:]):
            L = math.dist(a, c)
            while jarak < L:
                p = tuple(np.array(a) + (np.array(c) - a) * jarak / L)
                if p[0] < 1230 or p[1] > 420:
                    segmen(g, "batumuda", p, (p[0] + 5, p[1]), .7, 0, 1.5)
                jarak += 38
            jarak -= L
    g.selesai()


def sumida_river_walk():
    """jalur pejalan kaki kayu di samping jembatan rel, lengkung baja di atas Sungai Sumida"""
    g = G(0, 0, kelas="hias")
    A, C = (-20, 268), (150, 352)
    segmen(g, "kayumuda", A, C, 1.6, 1.5, .35, -1.7)
    for s in (-2.45, -.95):
        segmen(g, "nasi", A, C, .12, 2.5, .14, s)
    for i in range(11):
        p = tuple(np.array(A) + (np.array(C) - A) * i / 10)
        segmen(g, "nasi", p, (p[0] + 2, p[1] + 1), .14, 1.8, .8, -2.45)
    g.selesai()
    g = G(0, 0, kelas="hias")
    O = np.array(dunia(*P(0, 0)))
    for geser in (-2.6, 1):
        titik = []
        for i in range(17):
            u = i / 16
            p = np.array(dunia(*P(*(np.array((-10, 273)) + (np.array((130, 342)) - (-10, 273)) * u)))) - O
            titik.append((p[0], p[1] + geser, .2 + 3.6 * math.sin(math.pi * u)))
        g.tabung("birumuda", titik, .24, 7)
    g.selesai()


def kereta(x, y, yaw):
    """kereta Tobu putih bergaris di atas viaduk"""
    g = G(x, y, 1, "hias", None, yaw)
    for i in range(3):
        a = (i - 1) * 6.4
        g.kotak("nasi", a, 0, 2.15, 6.1, 1.7, 1.9), g.kotak("birutua", a, 0, 4.05, 5.9, 1.5, .25)
        g.kotak("kaca", a, -.88, 2.9, 5.1, .08, .75), g.kotak("jingga", a, -.88, 2.4, 6.1, .08, .22)
    g.gumpal("nasi", -9.6, 0, 3, 1.1, .85, 0, 8), g.gumpal("nasi", 9.6, 0, 3, 1.1, .85, 0, 8)
    g.selesai()


def arah(A, C):
    """sudut (derajat) garis meter A-C di dunia"""
    a, c = np.array(dunia(*P(*A))), np.array(dunia(*P(*C)))
    return math.degrees(math.atan2(*(c - a)[::-1]))


# ------------------------------------------------------------- gedung biasa
DINDING = ("dindingputih", "krempucat", "dindingabu", "cokelatmuda", "salem", "krem", "dindingputih")
ATAP = ("dakabu", "dakterang", "dakhijau", "genterabu", "atapbata")


def gedung_kota(d, kosong):
    """tapak asli diekstrusi rendah; tidak boleh menutupi ikon, sungai, taman, dan jalan"""
    g = G(0, 0)
    OX, OY = dunia(*P(0, 0))
    ada = []
    for i, (q, lantai) in enumerate(d["gedung"]):
        c = np.mean(q, 0)
        if any(dalam(c, k) for k in kosong) or jarak_garis(c, KITAJUKKEN) < 40 or dalam(c, SUMIDA) or any(dalam(c, h) for h in HIJAU):
            continue
        if not (-40 < c[0] < 1440 and 0 < c[1] < 850) or any(jarak_garis(c, w) < 24 for w in d["rel"]):
            continue
        ada.append(tuple(c))
        Q = np.array([dunia(*P(*p)) for p in q]) - (OX, OY)
        g.M = rakit.Matrix.Translation((OX, OY, 0))
        if sum(Q[j - 1][0] * Q[j][1] - Q[j][0] * Q[j - 1][1] for j in range(len(Q))) < 0:
            Q = Q[::-1]
        H = min(3.6, max(1.2, (lantai or 2 + i % 3) * .55))
        if 590 < c[1] < 760 and 620 < c[0] < 1100:   # deretan depan dibuat rendah agar sungai terlihat
            H = min(H, 2)
        m = len(Q)
        g.mesh(DINDING[i * 7 % len(DINDING)], [(*p, 0) for p in Q] + [(*p, H) for p in Q], [(j, (j + 1) % m, (j + 1) % m + m, j + m) for j in range(m)])
        g.mesh(ATAP[i * 3 % 5], [(*p, H) for p in Q], [tuple(range(m))])
        for j in range(m):
            a, e = Q[j], Q[(j + 1) % m]
            v = e - a
            L = np.linalg.norm(v)
            if L < 1 or v[0] / L < .35:
                continue
            o = np.array([v[1], -v[0]]) / L * .06
            for z in np.arange(.4, H - .4, .75):
                g.kotak("terang" if rng.random() < .22 else "kaca", *((a + e) / 2 + o), z, L - .35, .06, .34, rot=math.atan2(v[1], v[0]))
    g.selesai()
    return ada


def pohon(x, y, m, s=.55):
    if m == "matsu":
        b.matsu(*P(x, y), s)
    else:
        b.pohon(*P(x, y), pohon_musim(m), s)


def pohon_taman(d, n, hindar, kosong, seed=5):
    r = np.random.default_rng(seed)
    ada = []
    for _ in range(40000):
        if len(ada) >= n:
            break
        q = r.uniform((0, 10), (1400, 820))
        if any(dalam(q, k) for k in kosong) or dalam(q, SUMIDA) or jarak_garis(q, KITAJUKKEN) < 40:
            continue
        if any(math.dist(q, h) < 24 for h in hindar) or any(math.dist(q, a) < 26 for a in ada):
            continue
        if any(jarak_garis(q, w) < 11 for _, w in d["jalan"]) or any(jarak_garis(q, w) < 20 for w in d["rel"]):
            continue
        ada.append(tuple(q))
        pohon(*q, ("daun", "daun", "sakura", "ginkgo", "matsu", "daun")[int(r.integers(6))], r.uniform(.4, .55))


# ------------------------------------------------------------- Skytree
def menara(x, y):
    """634 m: kaki segitiga yang berubah bulat, rangka diagrid putih kebiruan, dek pandang (350 m), galeri (450 m), antena"""
    g = G(x, y, 1, "occ", (4.6, 2.6))
    R0, DEK, GAL, PUNCAK, H = 6.4, 29.5, 38.6, 42.5, 55
    z_rangka = lambda z: 2.2 + (R0 - 2.2) * max(0, 1 - z / DEK) ** 1.5 if z <= DEK else 2.2 - .75 * (z - DEK) / (PUNCAK - DEK)

    def titik(th, z, k=1.0):
        w = max(0, 1 - z / 24)   # 1 = segitiga, 0 = lingkaran
        phi = (th + math.pi / 2) % (2 * math.pi / 3)
        r = z_rangka(z) * k * (w * .5 / math.cos(phi - math.pi / 3) * 1.25 + (1 - w))
        return (math.cos(th) * r, math.sin(th) * r, z)

    g.tabung("intisky", [(0, 0, 0), (0, 0, DEK), (0, 0, PUNCAK)], [1.7, 1.15, .9], 16)
    zs = np.linspace(0, PUNCAK, 48)
    for i in range(12):
        for s in (-1, 1):
            g.tabung("menarasky", [titik(i * math.pi / 6 + s * z * .075, z) for z in zs], .17, 5)
    for z in np.arange(1.6, PUNCAK, 2.7):
        g.tabung("menarasky", [titik(t, z) for t in np.linspace(0, 2 * math.pi, 37)], .11, 5)
    for i in range(3):   # tiga tiang sudut kaki
        a = -math.pi / 2 + i * 2 * math.pi / 3
        g.tabung("menarasky", [titik(a, z) for z in np.linspace(0, DEK, 24)], [.62 - .32 * t for t in np.linspace(0, 1, 24)], 9)
        g.kotak("batumuda", *titik(a, 0)[:2], 0, 1.9, 1.9, .8)
    kaca = "strip" if rakit.MALAM else "kacakota"

    def dek(z, lapis):
        """tumpukan cakram: (tinggi, jari bawah, jari atas, bahan)"""
        for h, r1, r2, m in lapis:
            g.tiang(m, 0, 0, z, r1, h, r2, 36)
            if m == kaca:
                for k in range(24):
                    a = k * math.pi / 12
                    g.tabung("nasi", [(math.cos(a) * r1, math.sin(a) * r1, z), (math.cos(a) * r2, math.sin(a) * r2, z + h)], .07, 4)
            z += h

    dek(DEK - 1.8, ((1.8, 2.1, 4.2, "menarasky"), (.35, 4.35, 4.35, "nasi"), (1.25, 4.25, 4.75, kaca), (.35, 4.95, 4.95, "nasi"), (1.15, 4.6, 5.0, kaca), (.45, 5.15, 4.9, "nasi"), (1.0, 3.9, 2.0, "menarasky")))
    dek(GAL - .9, ((.9, 1.6, 2.9, "menarasky"), (.25, 3.0, 3.0, "nasi"), (1.3, 2.85, 3.2, kaca), (.3, 3.4, 3.3, "nasi"), (.8, 2.6, 1.5, "menarasky")))
    # lorong spiral galeri (Tembo Galleria)
    g.tabung("strip" if rakit.MALAM else "kacabening", [(math.cos(a) * 3.35, math.sin(a) * 3.35, GAL - 1.2 + 2.9 * (a / (2 * math.pi))) for a in np.linspace(-math.pi * 1.4, math.pi * .45, 30)], .34, 8)
    g.tiang("menarasky", 0, 0, PUNCAK - .4, 1.75, .8, 1.75, 16)
    g.tiang("intisky", 0, 0, PUNCAK, 1.0, 5, .75, 12), g.tiang("menarasky", 0, 0, PUNCAK + 5, .55, H - PUNCAK - 5, .3, 8)
    for z in np.arange(PUNCAK + 1.2, H - .5, 1.5):
        g.tiang("menarasky", 0, 0, z, 1.15 if z < PUNCAK + 5 else .75, .3, n=12)
    g.gumpal("lampumerah", 0, 0, H + .25, .42, 1, 0, 6)
    g.selesai()
    X, Y = dunia(*P(x, y))
    for z, p in ((5, 900), (14, 900), (23, 900), (31, 1600), (40, 900), (49, 500)):
        rakit.LAMPU.append((X, Y - 9, z, p, (.45, .62, 1)))


def penanda(x, y):
    g = G(x, y, 1, "occ", (5.6, .9))
    g.kotak("batumuda", 0, 0, 0, 12.4, 1.6, .5), g.kotak("nasi", 0, 0, .5, 11.8, 1.1, 2.7)
    g.tulis("東京スカイツリー", 0, -.6, 2.3, 1.25, "birutua", tebal=.03), g.tulis("TOKYO SKYTREE  634m", 0, -.6, 1.05, .74, "biru", tebal=.03)
    g.selesai()


# ------------------------------------------------------------- Solamachi
def sayap(x, y, w, H, d=8):
    """blok Solamachi: dasar batu krem, lantai atas kaca bergaris putih, taman atap berundak"""
    g = G(x, y)
    g.kotak("krem", 0, d / 2, 0, w, d, 2.6)
    g.kotak("terang" if rakit.MALAM else "kacakota", 0, -.04, .2, w - .8, .14, 1.9)
    g.kotak("kacabiru", 0, d / 2 + .3, 2.6, w - .6, d - .6, H - 2.6)
    for z in np.arange(2.6, H + .1, 1.35):
        g.kotak("nasi", 0, d / 2 + .25, z, w, d, .28)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, int(w / 1.5) + 1):
        g.kotak("nasi", a, .24, 2.6, .18, .18, H - 2.6)
    g.kotak("dakterang", 0, d / 2 + .3, H + .28, w - .4, d - .8, .25)
    for a in np.linspace(-w / 2 + 1.2, w / 2 - 1.2, max(2, int(w / 3))):
        g.gumpal("daunm", a, d * .72, H + .95, .9, .7, .2, 6)
    for i in range(int(w / 2.4)):   # kanopi toko warna-warni
        a = -w / 2 + 1.3 + i * 2.4
        g.atap("pelana", 2.1, 1.3, .35, 2.05, x=a, y=-.55, m=("tomat", "nasi", "hijautoko", "kuningcat")[i % 4], rusuk=0, naik=0, nok="nasi", tebal=.14)
    g.selesai()


def papan_gedung(g, teks, x, y, z, u, latar="birutua", huruf="nasi"):
    g.kotak(latar, x, y, z, len(teks) * u + .7, .2, u + .55), g.tulis(teks, x, y - .14, z + (u + .55) / 2, u, huruf)


def solamachi():
    sayap(762, 488, 13.4, 7.4)    # West Yard
    sayap(990, 482, 11.2, 7.4)    # East Yard
    g = G(762, 486, kelas="occ", jari=(.5, .5))
    papan_gedung(g, "東京ソラマチ", 0, -.25, 5.6, 1.3)
    g.selesai()
    # East Tower: menara kantor 31 lantai
    g = G(1072, 465)
    g.kotak("kacakota", 0, 3, 0, 6.6, 6, 18)
    for z in np.arange(1.2, 18, 1.25):
        g.kotak("terang" if rakit.MALAM and int(z) % 3 == 0 else "dakterang", 0, 3, z, 6.8, 6.2, .22)
    for a in (-3.3, 0, 3.3):
        g.kotak("nasi", a, -.1, 0, .35, .3, 18)
    g.kotak("nasi", 0, 3, 18, 7.2, 6.6, .5), g.kotak("dakabu", 0, 3.4, 18.5, 4, 3.4, 1.2)
    g.selesai()


def akuarium(x, y):
    """Sumida Aquarium: jendela tangki biru berisi ubur-ubur dan ikan, penguin di depan"""
    g = G(x, y, 1, "occ", (5, 1.6))
    g.kotak("birutua", 0, .6, 0, 10, 1.2, 5.6)
    g.kotak("airtangki", 0, -.05, .5, 9, .14, 3.4)
    for a, z in ((-3.2, 3), (-1.4, 2.2), (3.1, 2.8)):   # ubur-ubur
        g.gumpal("nasi", a, -.3, z, .55, .6, 0, 8)
        for k in (-.25, 0, .25):
            g.tabung("nasi", [(a + k, -.3, z - .25), (a + k * 1.5, -.3, z - .7), (a + k, -.3, z - 1.2)], .05, 4)
    for a, z, m in ((1, 1.6, "jingga"), (.2, 3.2, "kuningcat"), (-3.6, 1.2, "tomat")):
        g.gumpal(m, a, -.25, z, .38, .55, 0, 8), g.kotak(m, a - .45, -.25, z - .18, .28, .1, .36)
    g.kotak("nasi", 0, -.1, 4.15, 9.2, .2, 1.25), g.tulis("すみだ水族館", 0, -.24, 4.77, .95, "birutua")
    g.selesai()
    for i, dx in enumerate((-40, 44)):
        g = G(x + dx, y + 20, 1.15, "occ", (1, .7))
        g.kotak("batumuda", 0, 0, 0, 1.9, 1.4, .5), g.gumpal("karet", 0, 0, 1.7, .8, 1.5, 0, 10), g.gumpal("nasi", 0, -.4, 1.55, .58, 1.5, 0, 10)
        g.gumpal("karet", 0, -.05, 3.05, .58, 1, 0, 10), g.gumpal("jingga", 0, -.66, 2.95, .18, .8, 0, 6)
        for s in (-1, 1):
            g.gumpal("nasi", s * .24, -.52, 3.22, .12, 1, 0, 6), g.gumpal("karet", s * .24, -.62, 3.22, .06, 1, 0, 5)
            g.tabung("karet", [(s * .65, 0, 2.2), (s * 1.15, -.1, 1.3)], [.22, .08], 6), g.gumpal("jingga", s * .36, -.5, .6, .28, .4, 0, 6)
        g.selesai()


def planetarium(x, y):
    """kubah planetarium Tenku di atap East Yard"""
    g = G(x, y, 1, "hias")
    z = 7.6
    g.tiang("birutua", 0, 0, z, 3.4, .7, n=28), g.gumpal("birutua", 0, 0, z + .6, 3.2, .85, 0, 20)
    for i in range(26):
        a, e = rng.uniform(math.pi, 2 * math.pi), rng.uniform(.15, 1.2)
        g.gumpal("emas", math.cos(a) * math.cos(e) * 3.25, math.sin(a) * math.cos(e) * 3.25, z + .6 + math.sin(e) * 2.75, rng.uniform(.09, .18), 1, 0, 4)
    papan_gedung(g, "プラネタリウム天空", 0, -3.6, z + .1, .62, "nasi", "birutua")
    g.selesai()


def st_skytree(x, y):
    """stasiun Tobu Tokyo Skytree di bawah viaduk"""
    g = G(x, y, 1, "solid")
    g.kotak("dindingputih", 0, 2, 0, 13, 4, 3.4), g.kotak("birumuda", 0, 1.8, 3.4, 13.8, 4.8, .45)
    for a in np.linspace(-5.4, 5.4, 7):
        g.kotak("terang" if rakit.MALAM else "kaca", a, -.06, .2, 1.4, .12, 2.1)
    g.kotak("birutua", 0, -.2, 3.9, 13, .25, 1.5), g.tulis("とうきょうスカイツリー駅", 0, -.36, 4.65, 1.0, "nasi")
    g.selesai()


# ------------------------------------------------------------- sungai dan taman
def jembatan(x, y, m="batumuda", rel="merah", nama=""):
    """jembatan utara-selatan melintasi Kitajukken"""
    p = abs(dunia(*P(x, y - 32))[1] - dunia(*P(x, y + 32))[1])
    g = G(x, y, 1, "lantai")
    g.kotak(m, 0, 0, -.15, 4, p, .55)
    for s in (-1, 1):
        g.kotak(rel, s * 1.9, 0, 1.35, .24, p, .22)
        for q in np.linspace(-p / 2 + .3, p / 2 - .3, int(p / 1.1)):
            g.kotak(rel, s * 1.9, q, .4, .14, .14, 1)
        for q in (-p / 2, p / 2):
            g.tiang("batumuda", s * 1.9, q, 0, .3, 2), g.gumpal("terang", s * 1.9, q, 2.25, .3, 1, 0, 6)
    g.selesai()
    if nama:
        g = G(x + 40, y + 36, 1, "occ", (.4, .4))
        w = len(nama) * .9 + .8
        g.tiang("kayutua", 0, 0, 0, .15, 1.6), g.kotak("kayumuda", 0, 0, 1.5, w, .25, 1.4), g.tulis(nama, 0, -.18, 2.2, .85, "hitam")
        g.selesai()


def perahu(x, y, s=1.0, yaw=0, yakata=False):
    g = G(x, y, s, "hias", None, yaw)
    g.gumpal("kayutua" if yakata else "nasi", 0, 0, .1, 2.6, .35, .02, 12)
    g.kotak("kayumuda" if yakata else "kacakota", 0, 0, .6, 3.4, 1.4, 1), g.kotak("merah" if yakata else "biru", 0, 0, 1.6, 3.9, 1.8, .25)
    if yakata:
        for a in np.linspace(-1.7, 1.7, 5):
            g.gumpal("lampion", a, -.95, 1.35, .22, 1.2, 0, 6)
    g.selesai()


def kuil_ushijima(x, y):
    """Ushijima Jinja: torii tiga gerbang, aula beratap hijau tembaga, sapi batu berbaring yang dielus pengunjung"""
    g = G(x, y - 30, 1, "solid")
    g.kotak("batumuda", 0, 3, 0, 10, 7, .6), g.kotak("putih", 0, 3, .6, 8, 5, 3.4)
    for a in (-4, -1.4, 1.4, 4):
        g.tiang("kayutua", a, .4, .6, .24, 3.4)
    g.kotak("shoji", 0, .42, .8, 2.4, .1, 2.6)
    g.atap("irimoya", 11.6, 8.6, 2.8, 4, y=3, m="hijautoko", naik=.9, nok="emas")
    g.kotak("kayutua", 0, -1.5, 4.1, 4.2, .15, 1.1), g.tulis("牛嶋神社", 0, -1.62, 4.65, .8, "emas")
    g.selesai()
    g = G(x, y + 22, 1, "occ", (5, .8))
    for a, h in ((-4.2, 2.6), (-1.9, 3.8), (1.9, 3.8), (4.2, 2.6)):
        g.tiang("batu", a, 0, 0, .3, h)
    for cx, w, h in ((0, 5.2, 3.8), (-3.1, 3.2, 2.6), (3.1, 3.2, 2.6)):
        g.kotak("batu", cx, 0, h - .1, w, .55, .4), g.kotak("batu", cx, 0, h - .85, w - .6, .3, .25)
    g.selesai()
    g = G(x + 55, y + 14, 1.1, "occ", (1.8, 1))
    g.kotak("batu", 0, 0, 0, 3.6, 2, .6), g.gumpal("besi", .1, 0, 1.25, 1.35, .6, .04, 10), g.gumpal("besi", -1.25, -.25, 1.75, .68, .9, .03, 9)
    for s in (-1, 1):
        g.tabung("nasi", [(-1.3 + s * .35, -.3, 2.2), (-1.3 + s * .8, -.3, 2.45), (-1.3 + s * .85, -.3, 2.8)], [.13, .09, .03], 5)
    g.kotak("tomat", -1.2, -.85, 1.15, .7, .12, .55)
    g.selesai()


def mizumachi():
    """Tokyo Mizumachi: deretan toko di kolong viaduk bata, menghadap sungai"""
    A, C = np.array((180, 373.)), np.array((338, 434.))
    for i, (nama, m) in enumerate((("カフェ", "hijautoko"), ("パン", "jingga"), ("雑貨", "biru"), ("食堂", "tomat"))):
        g = G(*(A + (C - A) * i / 3), 1, "solid")
        g.kotak("batamerah", 0, 1.4, 0, 4.4, 2.8, 2.8), g.kotak("terang" if rakit.MALAM else "kaca", 0, -.05, .15, 2.8, .12, 1.7)
        g.kotak(m, 0, -.5, 1.95, 3.6, 1.1, .2), g.kotak("nasi", 0, -.08, 2.25, 3.4, .14, 1.15), g.tulis(nama, 0, -.2, 2.82, .9, m)
        g.selesai()


def papan(x, y, teks, uk=1.5, warna="biru", z=2):
    g = G(x, y, 1, "occ", (.4, .4))
    w = len(teks) * uk + .9
    for a in (-w / 2 + .4, w / 2 - .4):
        g.tiang("kayutua", a, 0, 0, .17, z)
    g.kotak(warna, 0, 0, z, w, .3, uk + .6), g.tulis(teks, 0, -.2, z + uk / 2 + .3, uk, "nasi")
    g.selesai()


def spot_foto(x, y):
    """titik foto Skytree terbalik di 西十間橋"""
    g = G(x, y, 1, "occ", (.7, .6))
    g.tiang("logam", 0, 0, 0, .14, 2.6), g.kotak("karet", 0, 0, 2.6, 1.8, .7, 1.2), cakram(g, "kacabening", 0, -.35, 3.2, .42, .2), g.kotak("karet", .5, 0, 3.8, .5, .4, .3)
    g.selesai()
    papan(x + 30, y + 24, "逆さスカイツリー", .9, "birutua", 1.4)


def skytree_nyata():
    bahan_kota()
    m = rakit.MALAM
    bahan("menarasky", "#b4ccf2" if m else "#dfe9f6", .5, .03, nyala=.35 if m else 0)
    bahan("intisky", "#7f97c8" if m else "#93a7c4", .6, .03, nyala=.25 if m else 0)
    for n, w in (("kacakota", "#4f86ab"), ("kacabiru", "#79abd0"), ("birutua", "#1f3f78"), ("birumuda", "#6f9fd0"), ("airtangki", "#2f8fc4")):
        bahan(n, w, .25, .04)
    bahan("strip", "#bfe9ff", .6, 0, nyala=2), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4), bahan("lampion", "#ff6a3c", .6, 0, nyala=1.1)
    with open(os.path.join(FOLDER, "skytree-nyata.json")) as f:
        d = json.load(f)
    tanah(d)
    rel(d)
    sumida_river_walk()

    kosong = [[(665, 350), (1130, 350), (1140, 545), (665, 570)],          # Skytree Town
              [(690, 545), (1150, 520), (1150, 630), (690, 640)],          # tepian depan menara
              [(280, 130), (420, 130), (420, 270), (280, 270)],            # kuil
              [(160, 340), (370, 390), (370, 450), (160, 400)],            # Mizumachi
              [(1115, 590), (1260, 590), (1260, 720), (1115, 720)],        # pintu Oshiage
              [(1260, 650), (1380, 660), (1380, 750), (1260, 740)]]        # spot foto
    gedung = gedung_kota(d, kosong)

    menara(877, 500)
    solamachi()
    planetarium(990, 492)
    akuarium(762, 522)
    st_skytree(640, 452)
    penanda(877, 545)
    mizumachi()
    kuil_ushijima(345, 205)
    stasiun(*P(1185, 668), nama="押上駅")
    halte(*P(990, 665), .55, tujuan="浅草・錦糸町")
    kereta(520, 478, arah((480, 472), (560, 482)))
    kereta(1160, 415, arah((1100, 450), (1220, 385)))

    jembatan(310, 426, rel="birutua", nama="源森橋")
    jembatan(650, 566, "kayumuda", "nasi")
    jembatan(1050, 565, "kayumuda", "nasi", "おしなり橋")
    jembatan(1330, 628, "batumuda", "biru")
    spot_foto(1290, 690)
    perahu(520, 515, .9, arah((500, 508), (620, 552)))
    perahu(790, 590, .9, 0, True)
    perahu(150, 215, 1.3, arah((100, 267), (200, 180)), True)
    perahu(255, 75, 1.2, arah((200, 130), (300, 35)))

    papan(215, 262, "隅田公園", 1.4, "hijautoko")
    papan(100, 390, "リバーウォーク", .95, "birutua")
    papan(575, 592, "北十間川", 1.2)
    papan(1125, 520, "おしなり公園", .95, "hijautoko")

    # sakura: Taman Sumida, tepi sungai, halaman menara
    sakura = [(300 - i * 29, 112 + i * 29) for i in range(8)] + [(352 - i * 28, 262 + i * 14) for i in range(5)]
    sakura += [(x, float(np.interp(x, *zip(*KITAJUKKEN))) + s) for x, s in ((430, -36), (475, -36), (520, -36), (565, -36), (455, 38), (545, 38), (640, 40), (700, 40), (750, 38), (840, 40), (930, 40), (985, 38), (1100, 40), (1250, -36), (1400, 38))]
    for q in sakura:
        pohon(*q, "sakura", .56)
    for x in (700, 766, 988, 1100):
        y = float(np.interp(x, *zip(*KITAJUKKEN))) - 24
        b.lentera(*P(x, y), .5), lampu(x, y, 3, 420)
    for x, y in ((812, 556), (942, 556), (520, 525)):
        b.bangku(*P(x, y), 0)
    ikon = [(877, 500), (345, 205), (640, 452), (1185, 668), (990, 665), (1290, 690), (1185, 630), (1320, 710), (215, 262), (100, 390), (575, 592), (1045, 570)]
    pohon_taman(d, 105, ikon + sakura + gedung, kosong)
    for q, z, p in (((762, 530), 6, 1600), ((990, 530), 6, 1400), ((700, 475), 5, 900), ((877, 545), 4, 900), ((345, 230), 5, 1000), ((1185, 690), 6, 900), ((265, 430), 4, 800), ((1072, 500), 10, 900)):
        lampu(*q, z, p)
