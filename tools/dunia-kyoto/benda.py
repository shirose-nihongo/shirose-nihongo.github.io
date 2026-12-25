"""Bangunan, pohon, dan properti Kyoto tempo dulu. Semua fungsi menerima posisi dalam persen peta (dasar depan benda)."""
import math

import numpy as np

from rakit import G, dunia, kain, rng

pi = math.pi


# ---------------------------------------------------------------- pohon
def pohon(x, y, m="sakura", s=1.0):
    g = G(x, y, rng.uniform(0, 360), s, "occ", (1.0 * s, .9 * s))
    g.tabung("batang", [(0, 0, -.3), (.1, 0, 1.6), (-.2, .2, 3.6), (.1, 0, 5.4)], [.95, .62, .5, .4])
    pusat, jari = [(0, 0, 8.3)], [2.7]
    for k in range(6):
        a = k * pi / 3 + rng.uniform(-.3, .3)
        r, h = rng.uniform(2.2, 3.1), rng.uniform(6.3, 8.2)
        p = (math.cos(a) * r, math.sin(a) * r, h)
        g.tabung("batang", [(-.1, .1, 3.4), (p[0] * .5, p[1] * .5, 5), p], [.38, .27, .12], 6)
        pusat.append(p)
        jari.append(rng.uniform(1.7, 2.3))
    m2 = {"sakura": "sakuram", "daun": "daunm"}.get(m, m)
    for p, r in zip(pusat, jari):
        g.gumpal(m, *p, r * .84, .75, .1, 6)
    g.daun(m, pusat, jari, 1900, .3)
    g.daun(m2, np.array(pusat) + [0, 0, .35], jari, 1500, .28)
    return g.selesai()


def matsu(x, y, s=1.0):
    """pinus bonsai: batang meliuk + bantalan daun pipih"""
    g = G(x, y, rng.uniform(-40, 40), s, "occ", (1.0 * s, .9 * s))
    P = [(0, 0, -.3), (.8, 0, 2), (-.5, .2, 4.2), (.6, 0, 6.4), (0, 0, 8.6)]
    g.tabung("batang", P, [.8, .6, .46, .33, .18])
    pusat, jari = [(0, 0, 9)], [1.9]
    for px, pz, r in ((3, 4.3, 1.9), (-3.1, 5.2, 2), (2.8, 6.9, 1.8), (-2.2, 7.7, 1.6), (.3, 5.7, 1.5)):
        py = rng.uniform(-1, 1)
        g.tabung("batang", [(0, 0, pz - .8), (px, py, pz)], [.26, .12], 6)
        pusat.append((px, py, pz + .2))
        jari.append(r)
    for p, r in zip(pusat, jari):
        g.gumpal("matsu", *p, r * .95, .34, .1, 6)
    g.daun("matsu", pusat, jari, 1500, .26, .4)
    return g.selesai()


def bambu(x, y, n=9, s=1.0):
    g = G(x, y, 0, s, "occ", (1.6 * s, 1.0 * s))
    ps = []
    for _ in range(n):
        a, b, h = rng.uniform(-2.2, 2.2), rng.uniform(-1, 1), rng.uniform(9, 14)
        dx = rng.uniform(-1.3, 1.3)
        g.tabung("bambu", [(a, b, 0), (a + dx * .3, b, h * .6), (a + dx, b, h)], [.2, .17, .07], 6)
        ps += [(a + dx * t, b, h * t) for t in (.6, .74, .88, 1)]
    g.daun("daunm", ps, [1.0] * len(ps), 1300, .33, .8)
    return g.selesai()


def semak(x, y, s=1.0, bunga=None):
    g = G(x, y, 0, s, "occ", (1.1 * s, .8 * s))
    p, r = [(0, 0, .8), (1.3, .2, .6), (-1.2, .3, .6)], [1.3, 1, 1]
    for a, b in zip(p, r):
        g.gumpal("daun", *a, b * .88, .8, .08, 6)
    g.daun("daun", p, r, 650, .22)
    if bunga:
        g.daun(bunga, np.array(p) + [0, 0, .15], r, 130, .2)
    return g.selesai()


def batu(x, y, s=1.0):
    g = G(x, y, rng.uniform(0, 360), s, "occ", (1.1 * s, .8 * s))
    g.gumpal("batu", 0, 0, .4, 1.4, .7, .14)
    g.gumpal("batu", 1.7, -.4, .2, .8, .7, .14)
    return g.selesai()


# ---------------------------------------------------------------- properti
def lentera(x, y, s=1.0):
    g = G(x, y, 0, s, "occ", (.7 * s, .6 * s))
    for z, r, h in ((0, 1, .5), (.5, .42, 2.2), (2.7, .85, .35)):
        g.tiang("batu", 0, 0, z, r, h, n=6)
    g.kotak("lampionk", 0, 0, 3.05, .85, .85, .9)
    for a in (-1, 1):
        for b in (-1, 1):
            g.kotak("batu", a * .45, b * .45, 3.05, .2, .2, .9)
    g.tiang("batu", 0, 0, 3.95, 1.25, .75, .25, 6)
    g.gumpal("batu", 0, 0, 4.85, .28, 1.2, 0, 5)
    return g.selesai()


def lampion(g, x, y, z, m="lampion", r=.55):
    g.gumpal(m, x, y, z, r, 1.3, 0, 6)
    for a in (-1, 1):
        g.tiang("hitam", x, y, z + a * r * 1.2 - .08, r * .5, .16)


def torii(x, y, s=1.0, yaw=0):
    g = G(x, y, yaw, s, "occ", "tiang")
    for a in (-1, 1):
        g.tabung("merah", [(a * 3.7, 0, 0), (a * 3.4, 0, 8.4)], [.46, .4])
        g.tiang("hitam", a * 3.7, 0, 0, .58, 1)
    g.kotak("merah", 0, 0, 6.3, 8.8, .5, .7)
    g.kotak("merah", 0, -.05, 7, .7, .4, 1.4)
    n = 14
    for i in range(n):
        u = (i + .5) / n * 2 - 1
        g.kotak("merah", u * 5.3, 0, 8.3 + .75 * abs(u) ** 3, 10.8 / n + .05, .75, .6)
        g.kotak("hitam", u * 5.5, 0, 8.9 + .8 * abs(u) ** 3, 11.2 / n + .05, 1.05, .45)
    g.blok = [g.di(a * 3.7, 0) for a in (-1, 1)]
    from rakit import GRUP
    GRUP[g.id - 1][3] = {"tiang": g.blok, "r": [.7, .7]}
    return g.selesai()


def pagar(x1, y1, x2, y2, m="bambu", kelas="solid"):
    """pagar bambu sepanjang garis"""
    (X1, Y1), (X2, Y2) = dunia(x1, y1), dunia(x2, y2)
    L, a = math.hypot(X2 - X1, Y2 - Y1), math.degrees(math.atan2(Y2 - Y1, X2 - X1))
    g = G(x1, y1, a, 1, kelas)
    for i in range(int(L / .75) + 1):
        g.tiang(m, min(L, i * .75), 0, 0, .17, 2.3, n=6)
    for z in (.7, 1.8):
        g.tabung(m, [(0, -.2, z), (L, -.2, z)], .14, 6)
    return g.selesai()


def tembok(x1, y1, x2, y2, h=3.6):
    """tsuiji: tembok plester beratap genteng"""
    (X1, Y1), (X2, Y2) = dunia(x1, y1), dunia(x2, y2)
    L, a = math.hypot(X2 - X1, Y2 - Y1), math.degrees(math.atan2(Y2 - Y1, X2 - X1))
    g = G(x1, y1, a)
    g.kotak("batu", L / 2, 0, 0, L, 1.5, .9)
    g.kotak("plester", L / 2, 0, .9, L, 1.1, h - .9)
    for k in range(3):
        g.kotak("putih", L / 2, 0, 1.4 + k * .65, L, 1.16, .12)
    for i in range(int(L / 5) + 1):
        g.kotak("kayu", min(L - .1, i * 5 + .1), 0, .9, .35, 1.3, h - .9)
    g.atap("pelana", L + .6, 3, 1.1, h, x=L / 2, naik=0, tebal=.3)
    return g.selesai()


def peti(x, y, s=1.0, jenis=0):
    g = G(x, y, rng.uniform(-14, 14), s, "occ", (1.7 * s, 1.1 * s))

    def kot(a, b, z, u):
        g.kotak("kayumuda", a, b, z + .04, u - .12, u - .1, u - .1)
        for q in (-1, 1):
            g.kotak("kayu", a + q * u * .43, b - .04, z, u * .14, u + .1, u + .04)
            g.kotak("kayu", a, b - .04, z + (u - u * .14) * (q > 0), u, u + .1, u * .14)

    def tong(a, b, r=1, h=2.1):
        g.tabung("papan", [(a, b, 0), (a, b, h * .5), (a, b, h)], [r * .85, r, r * .85], 12)
        for z in (.35, h - .45):
            g.tiang("besi", a, b, z, r * .98, .16, n=12)
        g.tiang("kayumuda", a, b, h, r * .7, .05, n=12)
    if jenis == 0:
        kot(-1.2, 0, 0, 2.1), kot(1.2, .2, 0, 2), kot(-.1, .1, 2.1, 1.8)
    elif jenis == 1:
        tong(-1.3, .1), tong(1, .3), tong(0, -1.1, .8, 1.7)
    else:   # karung beras (komedawara)
        for a, z in ((-1.4, .75), (0, .75), (1.4, .75), (-.7, 2), (.7, 2), (0, 3.2)):
            g.tabung("anyam", [(a, -1.3, z), (a, -1.1, z), (a, 1.1, z), (a, 1.3, z)], [.4, .72, .72, .4], 12)
            for b in (-.7, .7):
                g.tabung("kayumuda", [(a, b - .08, z), (a, b + .08, z)], .77, 12)
    return g.selesai()


def kios(x, y, warna, isi="sayur", yaw=0, s=1.0):
    """lapak pasar: meja miring penuh dagangan + tenda kain"""
    g = G(x, y, yaw, s, "occ", (3.0 * s, 2.0 * s))
    k = kain(warna)
    putih = kain("#fff6e6")
    for a in (-3.2, 3.2):
        g.tiang("kayu", a, 0, 0, .2, 5.4), g.tiang("kayu", a, 4, 0, .2, 6.6)
    g.kotak("kayu", 0, 1.5, 0, 6.6, 2.4, 1.7)
    for i in range(9):
        g.kotak("kayumuda", -2.95 + i * .74, .28, .1, .1, .1, 1.5)
    n = 8
    for i in range(n):   # tenda bergaris, melendut
        for j in range(5):
            u, w = (i + .5) / n * 2 - 1, j / 5
            g.mesh(k if i % 2 else putih, [(-4 + i, -1.3 + 6 * w, 5 + 1.9 * w - .5 * math.sin(w * pi)), (-3 + i, -1.3 + 6 * w, 5 + 1.9 * w - .5 * math.sin(w * pi)),
                                            (-3 + i, -.1 + 6 * w, 5 + 1.9 * (w + .2) - .5 * math.sin((w + .2) * pi)), (-4 + i, -.1 + 6 * w, 5 + 1.9 * (w + .2) - .5 * math.sin((w + .2) * pi))], [(0, 1, 2, 3)])
        g.kotak(k if i % 2 else putih, -3.5 + i, -1.32, 4.25, .98, .08, .8)
    for i in range(3):
        a = -2.1 + i * 2.1
        g.kotak("anyam", a, 1.2, 1.7, 1.9, 2, .35)
        if isi == "kain":
            for j in range(4):
                g.tabung(kain(["#c8485a", "#3f6fa8", "#e0a13a", "#6f9f5f"][(i + j) % 4]), [(a - .75, .5 + j * .45, 2.3), (a + .75, .5 + j * .45, 2.3)], .27, 8)
        elif isi == "gerabah":
            for j in range(4):
                g.gumpal(["gerabah", "nila", "putih"][(i + j) % 3], a - .45 + .9 * (j % 2), .7 + .95 * (j // 2), 2.35, .42, 1.1, 0, 6)
        elif isi == "ikan":
            for j in range(5):
                g.gumpal("ikan", a, .45 + j * .38, 2.15, .62, .3, .0, 5)
        else:
            m = ["tomat", "sayur", "jeruk"][(i + (isi == "buah")) % 3]
            for j in range(16):
                g.gumpal(m, a - .65 + .43 * (j % 4), .55 + .43 * (j // 4), 2.2 + rng.uniform(0, .2), .3, .9, .05, 4)
    lampion(g, -3.4, -1.3, 3.9), lampion(g, 3.4, -1.3, 3.9)
    return g.selesai()


def nobori(x, y, warna, teks):
    g = G(x, y, 0, 1, "occ", (.4, .4))
    g.tiang("bambu", 0, 0, 0, .13, 8.4, n=6)
    g.kotak(kain(warna), .95, 0, 2.2, 1.6, .07, 5.8)
    g.kotak("bambu", .9, 0, 8, 1.9, .12, .12)
    for i, t in enumerate(teks):
        g.tulis(t, .95, -.08, 7 - i * 1.5, 1.4, "putih")
    return g.selesai()


def sumur(x, y):
    g = G(x, y, 0, 1, "occ", (2.0, 1.7))
    n = 14
    for k in range(n):
        for z in range(3):
            a = 2 * pi * (k + .5 * (z % 2)) / n
            g.kotak("batu", math.cos(a) * 2, math.sin(a) * 2, z * .65, .84, .7, .6, rot=a + pi / 2)
    g.tiang("air", 0, 0, .9, 1.7, .02, n=16)
    for a in (-2.3, 2.3):
        g.kotak("kayu", a, 0, 0, .4, .4, 6.2)
    g.tabung("kayu", [(-2.3, 0, 5), (2.3, 0, 5)], .18)
    g.tiang("kayumuda", 0, 0, 2.6, .4, .8, .5)
    g.tabung("anyam", [(0, 0, 3.4), (0, 0, 5)], .06, 5)
    g.atap("pelana", 6.8, 5, 1.7, 5.9, m="hiwada", rusuk=0, naik=.3, tebal=.3)
    return g.selesai()


def bangku(x, y, yaw=0):
    g = G(x, y, yaw, 1, "occ", (1.7, .8))
    g.kotak(kain("#c83a3a"), 0, 0, 1.1, 4, 1.6, .2)
    for a in (-1.6, 1.6):
        for b in (-.5, .5):
            g.kotak("kayu", a, b, 0, .25, .25, 1.1)
    return g.selesai()


def payung(x, y):
    """nodate-gasa: payung merah besar + bangku teh"""
    g = G(x, y, 0, 1, "occ", (1.8, .9))
    g.kotak(kain("#c83a3a"), 0, 0, 1.1, 4.4, 1.8, .2)
    for a in (-1.8, 1.8):
        g.kotak("kayu", a, 0, 0, .3, 1.4, 1.1)
    g.tiang("kayumuda", 0, 1.2, 0, .14, 8)
    g.tiang("merah", 0, 1.2, 6.5, 3.9, 1.6, .15, 24)
    g.tiang("putih", 0, 1.2, 6.42, 3.95, .12, n=24)
    return g.selesai()


def gerobak(x, y):
    """daihachi-guruma"""
    g = G(x, y, 18, 1, "occ", (2.6, 1.3))
    g.kotak("papan", 0, 0, 1.6, 6.4, 3, .25)
    for b in (-1.75, 1.75):
        g.tabung("kayu", [(math.cos(t) * 1.5, b, 1.5 + math.sin(t) * 1.5) for t in np.linspace(0, 2 * pi, 19)], .17, 6)
        for t in np.linspace(0, pi, 5)[:-1]:
            g.tabung("kayu", [(math.cos(t) * 1.5, b, 1.5 + math.sin(t) * 1.5), (-math.cos(t) * 1.5, b, 1.5 - math.sin(t) * 1.5)], .09, 5)
        g.tabung("kayu", [(3.2, b * .7, 1.7), (6, b * .7, 1.2)], .14, 6)
    for a in (-1.8, 0, 1.8):
        g.tabung("anyam", [(a, -1.2, 2.55), (a, -1, 2.55), (a, 1, 2.55), (a, 1.2, 2.55)], [.4, .72, .72, .4], 12)
    return g.selesai()


# ---------------------------------------------------------------- rumah kota
def noren(g, x, y, z, w, h, warna, teks=""):
    n = max(3, round(w / 1.3))
    for i in range(n):
        g.kotak(kain(warna), x - w / 2 + (i + .5) * w / n, y, z - h, w / n - .1, .08, h)
    g.tabung("kayumuda", [(x - w / 2 - .3, y, z), (x + w / 2 + .3, y, z)], .1, 6)
    if teks:
        g.tulis(teks, x, y - .09, z - h * .52, h * .8, "putih")


def machiya(x, y, w=19, d=11, warna="#3d3f7a", teks="", papan="", pintu=0, s=1.0, yaw=0, lampu="lampion", atap="genteng", lantai=2, kiri=None):
    """rumah toko Kyoto: kisi kayu (koshi), noren, atap pent, jendela mushiko di lantai atas"""
    g = G(x, y, yaw, s)
    h1, h2 = 6.4, 4.4 if lantai == 2 else 0
    g.kotak("batu", 0, d / 2, 0, w + .8, d + .8, .35)
    g.kotak("plester", 0, d / 2, .35, w, d, h1 + h2)
    for a in np.linspace(-w / 2, w / 2, max(3, round(w / 4.6)) + 1):
        g.kotak("kayutua", a, -.05, .35, .42, .42, h1 + h2)
    for z in (.35, h1 - .2, h1 + h2 - .1):
        g.kotak("kayutua", 0, -.05, z, w + .3, .4, .35)
    for sisi in (-1, 1):
        for b in (0, d / 2, d):
            g.kotak("kayutua", sisi * w / 2, b, .35, .3, .42, h1 + h2)
        g.kotak("papan", sisi * w / 2, d / 2, .4, .16, d, 2.6)
    # lantai dasar: kisi + pintu geser di balik noren
    g.kotak("shoji", 0, -.02, .8, w - .8, .12, h1 - 1.6)
    lp = 4.4
    n = int(w / .5)
    for i in range(n):
        a = -w / 2 + (i + .5) * w / n
        if abs(a - pintu) > lp / 2:
            g.kotak("kayu", a, -.2, .4, .2, .2, h1 - .9)
    for z in (.4, 2, h1 - .8):
        for p, q in ((-w / 2, pintu - lp / 2), (pintu + lp / 2, w / 2)):
            if q - p > .4:
                g.kotak("kayu", (p + q) / 2, -.22, z, q - p, .24, .3)
    for i in range(5):
        g.kotak("kayu", pintu - 1.8 + i * .9, -.12, .4, .12, .16, h1 - 1)
    for z in (1.6, 2.8, 4):
        g.kotak("kayu", pintu, -.12, z, 3.7, .16, .12)
    g.kotak("batumuda", pintu, -1.1, 0, lp, 1.6, .3)
    noren(g, pintu, -1.35, h1 - .35, lp + .6, 2.0, warna, teks)
    # atap pent depan
    g.atap("pelana", w + 1.8, 4.6, 1.2, h1 - .1, y=0, naik=.25, nok=None, m=atap)
    if lantai == 2:
        g.kotak("plester", 0, d / 2 + .1, h1, w - .3, d - .3, h2)
        for q in np.linspace(-w / 2 + 3.2, w / 2 - 3.2, max(2, round(w / 7))):   # mushiko-mado
            g.kotak("shoji", q, .0, h1 + 1.5, 3.6, .3, 1.7)
            for j in range(8):
                g.kotak("kayutua", q - 1.6 + j * .46, -.15, h1 + 1.5, .17, .3, 1.7)
            for z in (1.35, 3.15):
                g.kotak("kayutua", q, -.15, h1 + z, 4, .34, .18)
    g.atap("pelana", w + 2.2, d + 2.6, 4.6, h1 + h2 + .1, y=d / 2, naik=.5, m=atap)
    if papan:
        L = max(3.2, len(papan) * 1.9 + 1)
        zz = h1 + (1.35 if lantai == 2 else .9)
        g.kotak("kayutua", pintu, -1.7, zz, L + .4, .3, 2.2)
        g.kotak("kayumuda", pintu, -1.84, zz + .18, L, .14, 1.84)
        g.tulis(papan, pintu, -1.94, zz + 1.1, 1.6)
    for a in (pintu - lp / 2 - .7, pintu + lp / 2 + .7):
        if abs(a) < w / 2 + 1:
            lampion(g, a, -1.9, h1 - 1.1, lampu)
    return g.selesai()


def rumah_jerami(x, y, w=20, d=12):
    """minka beratap jerami tebal"""
    g = G(x, y, 6)
    g.kotak("batu", 0, d / 2, 0, w + 1, d + 1, .5)
    g.kotak("plester", 0, d / 2, .5, w, d, 5)
    g.kotak("papan", 0, d / 2, .5, w + .1, d + .1, 1.8)
    for a in np.linspace(-w / 2, w / 2, 6):
        g.kotak("kayutua", a, 0, .5, .5, .5, 5)
    for a in (-5.8, 5.8):
        g.kotak("shoji", a, -.1, 1.6, 5.2, .2, 3)
        for i in range(6):
            g.kotak("kayu", a - 2.5 + i, -.2, 1.6, .14, .16, 3)
        for z in (1.6, 2.6, 3.6, 4.5):
            g.kotak("kayu", a, -.2, z, 5.2, .16, .14)
    g.kotak("kayutua", 0, -.05, .5, 3.6, .2, 4.4)
    g.kotak("papan", 0, -1.5, 0, w - 1, 2.6, .9)
    g.kotak("batu", 0, -3.4, 0, 3.4, 1.2, .45)
    g.atap("irimoya", w + 6, d + 7, 8.6, 5, y=d / 2, m="jerami", rusuk=0, naik=0, lekuk=.1, nok="hiwada", tebal=1.5)
    for a in np.linspace(-6, 6, 6):
        for q in (-1, 1):
            g.tabung("kayu", [(a, d / 2 - q * 1.9, 12), (a, d / 2 + q * .5, 14.9)], .2, 6)
    return g.selesai()


def balai(x, y, w=26, d=13, atap="genteng", H=7, tiang="kayu", dinding="putih", papan="", yaw=0, s=1.0, kelas="solid", h=6.6, karahafu=True):
    """aula beratap irimoya di atas panggung, bertangga: istana, kuil, akademi, dojo"""
    g = G(x, y, yaw, s, kelas)
    g.kotak("batumuda", 0, d / 2, 0, w + 5, d + 4.4, 1)
    g.kotak("papan", 0, d / 2, 1, w + 3, d + 2.8, .7)
    g.kotak(dinding, 0, d / 2 + .3, 1.7, w - .6, d - .6, h)
    m = max(4, round(w / 4.2))
    P = np.linspace(-w / 2, w / 2, m + (m % 2 == 0) + 1)
    for a in P:
        g.tiang(tiang, a, 0, 1.6, .36, h), g.tiang(tiang, a, -1.4, 1.6, .26, h - .3)
    for a, b in zip(P[:-1], P[1:]):
        c, L = (a + b) / 2, b - a - .8
        g.kotak("shoji", c, .55, 2.2, L, .2, h - 2.4)
        for i in range(5):
            g.kotak(tiang, c - L / 2 + i * L / 4, .4, 2.2, .13, .18, h - 2.4)
        for z in np.linspace(2.2, h - .2, 5):
            g.kotak(tiang, c, .4, z, L, .18, .13)
    for z in (1.7, h - .1, h + 1.1):
        g.kotak(tiang, 0, -.05, z, w + .5, .5, .45)
    for a in P[:-1]:   # pagar beranda
        if abs(a + (P[1] - P[0]) / 2) > 3.4:
            for z in (2.4, 3.1):
                g.kotak(tiang, a + (P[1] - P[0]) / 2, -1.45, z, P[1] - P[0], .16, .16)
    for i in range(4):
        g.kotak("batumuda" if i > 2 else "papan", 0, -1.9 - i * .75, 0, 6.6, .8, 1.7 - i * .42)
    g.atap("irimoya", w + 7.6, d + 7.6, H, h + 1.3, y=d / 2, m=atap, naik=1.5, rusuk=.9 if atap == "genteng" else .42, lekuk=.55)
    if karahafu:   # pelana kecil menghadap depan di atas tangga
        g.atap("pelana", 7, 9, 2.6, h + .7, x=0, y=-1.2, m=atap, naik=.2, putar=True, lekuk=.6)
        g.kotak("plester", 0, -4, h + .5, 5.4, .2, 1.4)
        g.kotak("emas", 0, -4.7, h + 1.5, .9, .3, .9)
        for a in (-3, 3):
            g.tiang(tiang, a, -4, 0, .32, h + .8)
    if papan:
        L = len(papan) * 1.7 + 1
        g.kotak("emas", 0, -4.95 if karahafu else -1.8, h - 1.3, L + .4, .2, 2.2)
        g.kotak("kayutua", 0, -5.05 if karahafu else -1.9, h - 1.1, L, .2, 1.8)
        g.tulis(papan, 0, (-5.2 if karahafu else -2.05), h - .2, 1.45, "emas")
    return g.selesai()


def pagoda(x, y, tingkat=5, s=1.0):
    """goju-no-to"""
    g = G(x, y, 0, s)
    c = 5
    g.kotak("batumuda", 0, c, 0, 12.4, 12.4, 1.2)
    z = 1.2
    for i in range(tingkat):
        w = 7.6 - i * .78
        h = 3.7 if i == 0 else 2.6
        g.kotak("putih", 0, c, z, w - .3, w - .3, h)
        for a in np.linspace(-w / 2, w / 2, 4):
            g.tiang("merah", a, c - w / 2, z, .24, h), g.tiang("merah", w / 2, c + a, z, .24, h), g.tiang("merah", -w / 2, c + a, z, .24, h)
        g.kotak("kayutua", 0, c - w / 2 - .02, z, w / 3 - .3, .2, h - .5)
        for zz in (z, z + h - .35):
            g.kotak("merah", 0, c, zz, w + .5, w + .5, .32)
        if i:
            g.kotak("merah", 0, c, z - .1, w + 1.7, w + 1.7, .2)
            g.kotak("merah", 0, c - w / 2 - .8, z + .75, w + 1.7, .14, .14)
        g.atap("limas", w + 6.2, w + 6.2, 2.4 if i < tingkat - 1 else 3.4, z + h, y=c, naik=1.0, rusuk=.7, tebal=.45)
        z += h + 1.75
    z += 1.7
    g.tiang("emas", 0, c, z - .5, .2, 6.4)
    for k in range(7):
        g.tiang("emas", 0, c, z + .9 + k * .56, .72 - k * .05, .16, n=14)
    g.gumpal("emas", 0, c, z + 6, .42, 1.2, 0, 6)
    return g.selesai()


def gerbang(x, y, w=11, h=8, merah=False, atap="genteng", s=1.0, d=6, H=4.4, kelas="occ", papan="", tingkat=1):
    """gerbang yang bisa dilewati: hanya tiangnya yang menghalangi"""
    g = G(x, y, 0, s, kelas)
    k = "merah" if merah else "kayu"
    for a in (-w / 2, w / 2):
        for b in (0, d * .6):
            g.tiang("batu", a, b, 0, .85, .5), g.tiang(k, a, b, .4, .6, h)
    for z in (h - 1.6, h - .2):
        g.kotak(k, 0, 0, z, w + 2.6, .7, .8), g.kotak(k, 0, d * .6, z, w + 2.6, .7, .8)
    g.kotak("putih", 0, 0, h - .9, w, .4, .8)
    for a in np.linspace(-w / 2, w / 2, 7):
        g.kotak(k, a, -.5, h + .4, .5, 1.6, .6)
    z = h + .7
    if tingkat == 2:
        g.atap("limas", w + 8, d + 7, 2.4, z, y=d * .3, naik=1, m=atap)
        g.kotak("putih", 0, d * .3, z + 1.3, w + 1, d - 1, 4.4)
        for a in np.linspace(-w / 2 - .5, w / 2 + .5, 6):
            g.tiang(k, a, .3 - .2, z + 1.4, .32, 4.4)
        g.kotak(k, 0, .0, z + 2.6, w + 3, .25, .25), g.kotak(k, 0, .1, z + 1.7, w + 2.4, 1, .3)
        z += 5.7
    g.atap("irimoya", w + 7.6, d + 6.4, H, z, y=d * .3, naik=1.2, m=atap, lekuk=.55)
    if papan:
        L = len(papan) * 1.9 + 1
        zp = h - 1.2 if tingkat == 1 else h + 3.6
        g.kotak("emas", 0, -.75, zp - .15, L + .4, .2, 2.4), g.kotak("kayutua", 0, -.86, zp, L, .2, 2.1)
        g.tulis(papan, 0, -1, zp + 1.05, 1.65, "emas")
    from rakit import GRUP
    GRUP[g.id - 1][3] = {"tiang": [g.di(a, b) for a in (-w / 2, w / 2) for b in (0, d * .6)], "r": [.75 * s, .8 * s]}
    return g.selesai()


def jembatan(x, y, w=11, p=20, naik=2.4, yaw=0, merah=True):
    """soribashi membentang utara-selatan; asal = ujung selatan"""
    g = G(x, y, yaw, 1, "lantai")
    n = 26
    zz = lambda t: .25 + naik * math.sin(pi * t)
    k = "merah" if merah else "kayu"
    for i in range(n):
        t = (i + .5) / n
        g.kotak("papan", 0, t * p, zz(t) - .4, w, p / n - .06, .4)
    for a in (-w / 2, w / 2):
        for hh, r in ((2.3, .22), (1.4, .13)):
            g.tabung(k, [(a, t * p, zz(t) + hh) for t in np.linspace(0, 1, 15)], r)
        g.tabung("kayu", [(a, t * p, zz(t) - .7) for t in np.linspace(0, 1, 15)], .4)
        for t in np.linspace(0, 1, 7):
            g.tiang(k, a, t * p, zz(t) - .3, .28, 2.9), g.gumpal("emas", a, t * p, zz(t) + 2.75, .34, 1.3, 0, 5)
        for t in (.3, .7):
            g.tiang("kayu", a * .9, t * p, -2.4, .4, 2.4 + zz(t))
    return g.selesai()


def kura(x, y, w=16, d=12, s=1.0, yaw=0, papan=""):
    """gudang pelabuhan berdinding namako"""
    g = G(x, y, yaw, s)
    g.kotak("batu", 0, d / 2, 0, w + .6, d + .6, .6)
    g.kotak("putih", 0, d / 2, .6, w, d, 9.4)
    g.kotak("hitam", 0, d / 2, .6, w + .15, d + .15, 3.4)
    n = int(w / 1.3)
    for i in range(n + 1):   # garis silang namako
        a = -w / 2 + i * w / n
        for q in (-1, 1):
            b = a + q * 1.7
            if abs(b) <= w / 2:
                g.tabung("putih", [(a, -.12, .7), ((a + b) / 2, -.12, 2.3), (b, -.12, 3.9)], .1, 5)
    g.kotak("kayutua", 0, -.2, .6, 4.6, .3, 5.4)
    for a in (-1.1, 1.1):
        g.kotak("putih", a, -.35, .8, 2, .2, 4.9)
    for a in (-w / 3, w / 3):
        g.kotak("kayutua", a, -.12, 6.4, 2.4, .3, 2.1)
        for i in range(4):
            g.kotak("besi", a - .8 + i * .53, -.25, 6.5, .13, .2, 1.9)
    g.atap("pelana", w + 2.4, d + 3, 5, 9.7, y=d / 2, naik=.5)
    if papan:
        g.tulis(papan, 0, -.2, 7.4, 2.2)
    return g.selesai()


def kapal(x, y, warna, garis=False, s=1.0, yaw=0):
    """bezaisen kecil: haluan ke dermaga (selatan), layar kotak berwarna"""
    g = G(x, y, yaw, s, "hias")
    L, n = 13, 14
    ts = np.linspace(0, 1, n)
    lebar = [2.35 * math.sin(pi * (.12 + .74 * t)) ** .7 * (1 if t > .15 else .45 + t * 3.6) for t in ts]
    atas = [2.3 + 1.7 * (1 - t) ** 3 + 1.2 * t ** 3 for t in ts]
    v, f = [], []
    for t, b, z in zip(ts, lebar, atas):
        yy = t * L
        v += [(-b, yy, z), (-b * .8, yy, z * .35), (0, yy, -1.2 + (1 - t) ** 4 * 1.8), (b * .8, yy, z * .35), (b, yy, z), (b * .8, yy, 1.25), (-b * .8, yy, 1.25)]
    for i in range(n - 1):
        for k in range(7):
            q = (k + 1) % 7
            f.append((i * 7 + k, (i + 1) * 7 + k, (i + 1) * 7 + q, i * 7 + q))
    f += [tuple(range(7)), tuple(range((n - 1) * 7, n * 7))[::-1]]
    g.mesh("papan", v, f)
    for q in (-1, 1):
        g.tabung("kayutua", [(q * b, t * L, z) for t, b, z in zip(ts, lebar, atas)], .2, 6)
    for t in (.3, .5, .72):
        g.kotak("kayumuda", 0, t * L, 1.7, 3.6, .7, .2)
    g.tabung("kayutua", [(0, .1, 3.6), (0, -.9, 5)], [.3, .2], 6)
    my = 7.4
    g.tiang("kayu", 0, my, 0, .26, 13.4)
    g.tabung("kayu", [(-3.1, my, 12.4), (3.1, my, 12.4)], .18, 6), g.tabung("kayu", [(-2.9, my - .3, 4.9), (2.9, my - .3, 4.9)], .14, 6)
    k, p = kain(warna), kain("#fffaf0")
    kol, bar = 6, 8
    for i in range(kol):
        v, f = [], []
        for j in range(bar + 1):
            for a in (i, i + 1):
                u, w = a / kol * 2 - 1, j / bar
                v.append((u * 2.9, my - .3 - 1.5 * math.sin(pi * w) * (1 - .5 * u * u), 4.9 + 7.4 * w))
        for j in range(bar):
            f.append((j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2))
        g.mesh(p if garis and i % 2 else k, v, f)
    g.mesh(k, [(0, my, 13.3), (0, my, 14.6), (2, my - .3, 14)], [(0, 1, 2)])
    return g.selesai()
