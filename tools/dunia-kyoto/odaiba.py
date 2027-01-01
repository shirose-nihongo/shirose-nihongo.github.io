"""Odaiba (お台場), letaknya mengikuti denah asli (c) OpenStreetMap contributors, dilihat dari tenggara (atas gambar = barat laut, teluk dan Shibaura):
Rainbow Bridge menapak di kanan lalu menyerong ke seberang, pulau benteng lama Daiba di depannya, pantai melengkung dengan Patung Liberty di ujung kiri,
dua mal panjang di tepi pantai, jalur kereta layang otomatis, gedung stasiun TV berbola, lalu mal dengan robot raksasa di plazanya.

Dipadatkan; nama usaha rekaan, robot rancangan sendiri, tanpa logo asli. Bianglala aslinya dibongkar tahun 2022; dipertahankan karena jadi wahana permainan."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, persen, rng
from sendagi import pohon_musim
import taman


def W(X, Y):
    """titik dunia -> persen"""
    return persen((X, Y, 0))[:2]


def cahaya(X, Y, z, daya, warna=(1, .78, .55)):
    rakit.LAMPU.append((X, Y, z, daya, warna))


def tiang_blok(g, titik, r=(.9, .7)):
    """grup occ: hanya tiang-tiang di titik lokal ini yang menghalangi"""
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(x, y) for x, y in titik], "r": list(r)}


def jembatan_pelangi():
    """jembatan gantung putih dua lantai; menapak di daratan kanan, menyerong ke seberang lalu keluar peta di kiri"""
    X, Y, yaw = 14, 47, 170
    g = rakit.G(*W(X, Y), yaw, kelas="hias")
    X0, X1 = -66, 112
    A, B = -34, 40   # dua menara
    zd, H, lebar = 6.4, 23, 6
    L = X1 - X0
    g.kotak("dakabu", (X0 + X1) / 2, 0, zd - 1.8, L, lebar - .6, 1.6)          # lantai bawah (rel + jalan kaki)
    g.kotak("jpputih", (X0 + X1) / 2, 0, zd - .2, L, lebar, .9)               # lantai atas (jalan tol)
    for a in np.arange(X0 + 1, X1, 2.2):   # rangka di antara lantai
        g.kotak("jpputih", a, -lebar / 2 + .1, zd - 1.9, .25, .2, 1.8), g.kotak("jpputih", a, lebar / 2 - .1, zd - 1.9, .25, .2, 1.8)
    for s in (-1, 1):
        g.kotak("jpputih", (X0 + X1) / 2, s * (lebar / 2 - .1), zd - 1.9, L, .2, .3), g.kotak("strip", (X0 + X1) / 2, s * (lebar / 2 + .02), zd + .5, L, .1, .2)
    for a in (A, B):   # menara: dua kaki, palang, kepala
        for s in (-1, 1):
            g.kotak("jpputih", a, s * 2.7, -1, 1.5, 1.3, H + 1)
        for z in (zd - 2.6, 14, H - 1.2):
            g.kotak("jpputih", a, 0, z, 1.3, 6.6, 1.1)
        g.kotak("dakabu", a, 0, -1.4, 3.6, 8.4, 1.5)
        for s in (-1, 1):
            g.kotak("lampumerah", a, s * 2.7, H, .5, .5, .4)
    z_kabel = lambda x: (H - 2 - (H - 2 - 8.5) * (1 - ((x - (A + B) / 2) / ((B - A) / 2)) ** 2)) if A <= x <= B else \
        (zd + 1 + (H - 3 - zd) * ((x - X0) / (A - X0)) ** 1.6 if x < A else zd + 1 + (H - 3 - zd) * ((X1 + 12 - x) / (X1 + 12 - B)) ** 1.6)
    xs = np.linspace(X0, X1, 70)
    for s in (-1, 1):
        g.tabung("kabel", [(x, s * 2.7, z_kabel(x)) for x in xs], .22, 6)
        for x in np.arange(X0 + 2, X1, 2.4):
            if abs(x - A) > 1 and abs(x - B) > 1 and z_kabel(x) > zd + 1.3:
                g.tabung("kabel", [(x, s * 2.7, zd + .7), (x, s * 2.7, z_kabel(x))], .06, 4)
    g.kotak("beton2", X0 + 2.5, 1, -1, 9, 9, zd + .6)   # angkur di daratan
    g.selesai()
    c, q = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    for x in np.linspace(X0, X1 - 14, 8):
        cahaya(X + x * c, Y + x * q - 4, zd + 3, 330, (.85, .9, 1))
    for k, a in enumerate((A, B)):   # malam: menara bermandikan cahaya
        cahaya(X + a * c, Y + a * q - 4, H - 4, 750, ((1, .35, .65), (.3, .6, 1))[k]), cahaya(X + a * c, Y + a * q - 4, 11, 500, ((1, .7, .3), (.3, 1, .6))[k])


def liberty(x, y, s=1.15):
    """replika Patung Liberty di atas alas batu, menghadap pantai"""
    g = rakit.G(x, y, 0, s, "occ", (1.3, 1))
    g.kotak("batumuda", 0, 0, 0, 4.4, 4.4, 1), g.kotak("batumuda", 0, 0, 1, 3.4, 3.4, 4.2), g.kotak("batu", 0, 0, 5.2, 3.8, 3.8, .5)
    g.kotak("tembaga", 0, 0, 5.7, 2.4, 2.4, .6)
    g.tabung("tembaga", [(0, 0, 6.3), (0, 0, 7.6), (0, 0, 9.4), (0, 0, 11), (0, 0, 12.3)], [1.15, 1.05, .9, .78, .62], 12)
    g.tabung("tembaga", [(0, 0, 12.2), (0, 0, 12.7)], [.35, .32], 8)
    g.gumpal("tembaga", 0, 0, 13.25, .6, 1.1, .04, 8)
    for i in range(7):   # mahkota tujuh sinar
        a = math.radians(-150 + i * 20)
        g.tabung("tembaga", [(math.cos(a) * .5, math.sin(a) * .5, 13.6), (math.cos(a) * 1.3, math.sin(a) * 1.1, 14.3)], [.12, .03], 4)
    g.tabung("tembaga", [(.6, 0, 11.9), (.85, -.1, 13.8), (.95, -.1, 15.4)], [.26, .22, .2], 6)   # lengan kanan terangkat
    g.tiang("emas", .95, -.1, 15.4, .26, .7, .34, 8), g.gumpal("api", .95, -.1, 16.4, .38, 1.5, .1, 6)
    g.tabung("tembaga", [(-.6, 0, 11.8), (-.9, -.5, 10.6)], .22, 6), g.kotak("tembaga", -.9, -.7, 9.9, .8, .3, 1.3)   # lengan kiri memeluk prasasti
    for i in range(5):   # lipatan jubah
        g.kotak("tembagatua", -.8 + i * .4, -1.05 + abs(i - 2) * .05, 6.4, .12, .12, 4.6)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 3, 5, 900, (1, .82, .55))), rakit.LAMPU.append((X + 1, Y, 19 * s, 400, (1, .7, .3)))


def gedung_tv(X, Y):
    """gedung stasiun TV: menara media (kanan) dan kantor (kiri) berkisi logam, tiga jembatan udara, bola titanium di kanan atas, tangga raksasa di muka (nama rekaan)"""
    g = rakit.G(*W(X, Y))
    d, H = 12, 24
    g.kotak("beton2", 0, d / 2, 0, 42, d + 2, .4)
    kaca = "kacatv" if rakit.MALAM else "kacakota"
    g.kotak("tvputih", 0, d / 2, .4, 39, d, 4.4), g.kotak("terang", 0, -.1, .7, 37, .2, 3)   # badan bawah
    for c, w in ((-13, 13), (14, 11)):
        g.kotak(kaca, c, d / 2, 4.8, w - .6, d - .6, H - 4.4)
        for a in np.linspace(c - w / 2, c + w / 2, 8):
            g.kotak("tvputih", a, -.1, 4.8, .5, .5, H - 4.4)
        for a in np.linspace(0, d, 6):
            for e in (-1, 1):
                g.kotak("tvputih", c + e * w / 2, a, 4.8, .45, .45, H - 4.4)
        for z in np.arange(6.8, H + .5, 2.15):
            g.kotak("tvputih", c, -.1, z, w + .7, .74, .42)
            for e in (-1, 1):
                g.kotak("tvputih", c + e * w / 2, d / 2, z, .7, d, .38)
        for a in np.linspace(c - w / 2 + 1, c + w / 2 - 1, 7):   # jendela menyala
            for z in np.arange(7.5, H - 1, 2.15):
                if rng.random() < (.5 if rakit.MALAM else .08):
                    g.kotak("terang", a, .12, z, 1.1, .2, 1.1)
        g.kotak("tvputih", c, d / 2, H + .4, w + .6, d + .6, .7)
    for z in (8, 13.6, 20.6):   # jembatan udara
        g.kotak("tvputih", 1, d / 2, z, 17, 6, 2.2), g.kotak("terang" if rakit.MALAM else "kacakota", 1, d / 2 - 3.05, z + .5, 15, .1, 1.2)
    for a in np.linspace(-5.4, 7.4, 5):
        g.kotak("tvputih", a, 3.2, 4.8, .5, .5, H - 4.4), g.kotak("tvputih", a, d - 1, 4.8, .5, .5, H - 4.4)
    g.kotak("tvputih", 1, d / 2, H - .3, 17, d - 3, .8)
    g.gumpal("bola", 3.6, 1.6, H - 3.6, 4.7, 1, 0, 24), g.tabung("tvputih", [(3.6 + math.cos(t) * 4.75, 1.6 + math.sin(t) * 4.75, H - 3.6) for t in np.linspace(0, 2 * math.pi, 33)], .3, 6)
    g.tiang("tvputih", -13, 6, H + 1, .35, 7, .1, 8), g.kotak("lampumerah", -13, 6, H + 8, .5, .5, .5)
    # tangga raksasa dari plaza ke lantai atas
    for i in range(14):
        g.kotak("batumuda", -4, -7.6 + i * .55, .1, 9, .6, .35 + i * .34)
    for a in (-8.7, .7):
        g.tabung("logam", [(a, -7.8, 1.6), (a, 0, 6.4)], .14, 6)
    g.kotak("biru", 12.5, -.5, 4.2, 13, .5, 2), g.tulis("うみかぜテレビ", 12.5, -.8, 5.2, 1.4, "nasi", tebal=.02)
    g.selesai()
    for a, z, p in ((3, H - 2, 600), (-13, 12, 260), (14, 12, 260), (0, 4, 650)):
        cahaya(X + a, Y - 6, z, p)


def mal_pantai(X, Y, w, nama, warna, dinding):
    """mal panjang di tepi pantai: teras kafe bertingkat menghadap dek, pintu kaca menghadap jalan"""
    g = rakit.G(*W(X, Y))
    d, h = 9, 7
    g.kotak("dakabu", 0, d / 2, 0, w + .8, d + .8, .3), g.kotak(dinding, 0, d / 2, .3, w, d, h)
    for z in (.6, 4.3):
        g.kotak("terang", 0, -.06, z, w - 1.4, .2, 2.4)
        for a in np.linspace(-w / 2 + .7, w / 2 - .7, int(w / 2.6)):
            g.kotak(dinding, a, -.16, z, .45, .3, 2.5)
    g.kotak("kacakota", 0, -.4, .3, 6, 1, h + 1.6), g.kotak("tvputih", 0, -.4, h + 1.9, 6.6, 1.4, .4)
    for a in (-2, 0, 2):
        g.kotak("tvputih", a, -.95, .3, .2, .1, h + 1.6)
    g.kotak(warna, 0, -1, 3.1, w * .62, .4, 1.7), g.tulis(nama, 0, -1.25, 3.95, 1.25, "nasi", gemuk=.03)
    g.kotak("dakterang", 0, d / 2, h + .3, w + .5, d + .5, .4)
    for a in np.linspace(-w / 2 + 3, w / 2 - 3, 4):
        if abs(a) > 3.4:
            kota.ac(g, a, d * .62, h + .7)
    for a in np.linspace(-w / 2 + 1.5, w / 2 - 1.5, 7):
        g.gumpal("daunm", a, 1, h + 1, .6, .8, .12, 6)
    g.selesai(), cahaya(X, Y - 5, 4, 1000)


def mal_robot(X, Y):
    """mal besar di belakang robot: dinding abu muda berpanel, layar lebar, pintu kaca tinggi"""
    g = rakit.G(*W(X, Y))
    w, d, h = 34, 12, 11
    g.kotak("dakabu", 0, d / 2, 0, w + .8, d + .8, .3), g.kotak("beton2", 0, d / 2, .3, w, d, h)
    for a in np.linspace(-w / 2 + 2, w / 2 - 2, 13):
        g.kotak("beton3", a, -.08, 5.4, .16, .2, h - 5.2)
    g.kotak("terang", 0, -.1, .5, w - 2, .2, 3.6)
    for a in np.linspace(-w / 2 + 1, w / 2 - 1, 13):
        g.kotak("logam", a, -.24, .3, .3, .3, 4)
    g.kotak("tomat", 0, -.3, 4.4, w, .6, .5)
    for a, t, m in ((-10.6, "ショッピング", "biru"), (10.6, "フードコート", "jingga")):
        g.kotak(m, a, -.35, 6.4, 9.6, .5, 2.6), g.tulis(t, a, -.65, 7.7, 1.25, "nasi", gemuk=.03)
    g.kotak("dakterang", 0, d / 2, h + .3, w + .5, d + .5, .5)
    g.kotak("kacatv", 0, -.35, 4.9, 9.4, .6, h - 2.6), g.kotak("beton3", 0, -.3, h + 2.2, 10.4, 1, .5)   # kaca gelap di belakang robot
    for a in (-3.1, 0, 3.1):
        g.kotak("beton3", a, -.7, 4.9, .2, .1, h - 2.6)
    for a in (-12, -7, 7, 12):
        kota.ac(g, a, 7, h + .8)
    g.selesai()
    cahaya(X - 9, Y - 5, 5, 900), cahaya(X + 9, Y - 5, 5, 900)


def robot(X, Y, s=1.0):
    """robot putih raksasa bertanduk tunggal di atas panggung, rangka dalam menyala merah muda (rancangan sendiri)"""
    g = rakit.G(*W(X, Y), 0, s, "occ", (3.6, 2.2))
    k = g.kotak
    k("beton3", 0, 0, 0, 9.6, 7, .7), k("tvputih", 0, 0, .7, 8.4, 5.8, .25), k("strip", 0, -3.55, .3, 9, .06, .16)
    for a in (-1, 1):   # kaki
        k("robot", a * 1.75, -.5, .95, 1.9, 3.2, .8), k("robotabu", a * 1.75, -1.7, .95, 1.5, 1, .55)
        k("robot", a * 1.7, 0, 1.8, 1.8, 2, 3.3), k("nyalapink", a * 1.7, -1.03, 2.4, .32, .08, 2.3), k("robotabu", a * 1.6, 0, 5, 1.2, 1.4, .8)
        k("robot", a * 1.6, -1, 4.7, 1.5, .5, 1.5), k("robot", a * 1.45, 0, 5.6, 1.7, 1.8, 2.6), k("nyalapink", a * 1.45, -.93, 6, .28, .08, 1.7)
        k("robot", a * 1.5, -.9, 7.9, 1.5, .5, 1.5)   # pelindung pinggul
        # bahu, lengan, tangan
        k("robot", a * 3.7, 0, 11.2, 2, 2.2, 2.2), k("nyalapink", a * 3.7, -1.13, 11.9, 1.4, .08, .28), k("robotabu", a * 3.7, 0, 9.9, 1, 1.1, 1.4)
        k("robot", a * 3.8, -.1, 7.2, 1.45, 1.6, 2.9), k("nyalapink", a * 3.8, -.93, 7.6, .25, .08, 2), k("robotabu", a * 3.8, -.1, 6.4, .9, 1, .9)
        k("robotabu", a * 1.2, 1.5, 10.2, 1, 1, 3.2)   # pendorong punggung
    k("robotabu", 0, 0, 7.9, 1.6, 1.5, 1.4), k("robot", 0, 0, 9, 2.4, 1.8, 1.1)
    k("robot", 0, 0, 10, 4.9, 2.3, 2.8), k("robotabu", 0, -1.2, 10.9, 1.2, .2, 1.3), k("nyalapink", -1.5, -1.19, 11, .9, .08, .3), k("nyalapink", 1.5, -1.19, 11, .9, .08, .3)
    k("kuningcat", 0, -1.3, 10.3, .7, .2, .4), k("nyalapink", 0, -.95, 9.2, .5, .1, .7)
    k("robotabu", 0, 0, 12.8, .9, .9, .5), k("robot", 0, -.05, 13.2, 1.5, 1.6, 1.5), k("robotabu", 0, -.87, 13.4, .9, .1, .55), k("hijaumata", -.3, -.92, 14, .36, .08, .18), k("hijaumata", .3, -.92, 14, .36, .08, .18)
    k("nyalapink", 0, -.93, 13.25, .5, .08, .14)
    for a in (-1, 1):   # tanduk terbelah
        g.mesh("kuningcat", [(a * .1, -.95, 14.3), (a * .25, -.95, 14.75), (a * 1.7, -.9, 16.4)], [(0, 1, 2), (2, 1, 0)])
        k("robot", a * .85, 0, 13.6, .25, .9, .9)
    k("robot", 0, 0, 14.7, .5, 1, .4)
    g.selesai()
    cahaya(X, Y - 7, 7, 420, (1, .8, .9)), cahaya(X, Y - 6, 15 * s, 170, (1, .5, .7))


def rel_layang(y, x0, x1, z=7.4, stasiun_x=None, kereta_x=30):
    """jalur kereta layang tanpa masinis (ban karet), tiang beton; kereta putih bergaris biru"""
    xc = (x0 + x1) / 2
    g = rakit.G(xc, y, kelas="occ")
    X0, X1 = dunia(x0, y)[0] - dunia(xc, y)[0], dunia(x1, y)[0] - dunia(xc, y)[0]
    L = X1 - X0
    g.kotak("beton2", (X0 + X1) / 2, 0, z, L, 6, 1.3), g.kotak("dakterang", (X0 + X1) / 2, -2.8, z + 1.3, L, .4, .9), g.kotak("dakterang", (X0 + X1) / 2, 2.8, z + 1.3, L, .4, .9)
    g.kotak("strip", (X0 + X1) / 2, -3.02, z + .5, L, .06, .14)
    tiang = []
    for a in np.arange(X0 + 4, X1, 15):
        if stasiun_x is not None and abs(a - (dunia(stasiun_x, y)[0] - dunia(xc, y)[0])) < 7:
            continue
        g.kotak("beton2", a, 0, 0, 1.8, 1.8, z), g.kotak("beton2", a, 0, z - 1.2, 3.4, 4.6, 1.2)
        tiang.append((a, 0))
    # kereta tiga gerbong
    k0 = dunia(kereta_x, y)[0] - dunia(xc, y)[0]
    for i in range(3):
        a = k0 + i * 8.6
        g.kotak("nasi", a, 0, z + 1.6, 8.2, 3.8, 3.4)
        g.kotak("kacakota" if not rakit.MALAM else "terang", a, -1.92, z + 2.9, 7.2, .1, 1.3)
        g.kotak("biru", a, -1.94, z + 2.1, 8.2, .1, .5), g.kotak("hijautoko", a, -1.95, z + 2.6, 8.2, .1, .18)
        g.kotak("dakterang", a, 0, z + 5, 7, 3, .3)
    g.tabung("nasi", [(k0 - 4.1, 0, z + 3.3), (k0 - 5.4, 0, z + 3.1)], [1.75, .9], 10)   # moncong depan
    g.kotak("kacakota", k0 - 4.6, 0, z + 3.2, .9, 3, 1.3, 0, -.5)
    if stasiun_x is not None:   # peron beratap kaca + tangga turun ke depan
        s = dunia(stasiun_x, y)[0] - dunia(xc, y)[0]
        w = 18
        for a in (s - w / 2, s + w / 2):
            for q in (-3.4, 3.4):
                g.kotak("beton2", a, q, 0, 1.4, 1.4, z)
            g.kotak("logam", a, -3.6, z + 1.3, .3, .3, 5.4), g.kotak("logam", a, 3.6, z + 1.3, .3, .3, 5.4)
        tiang += [(s - w / 2, -3.4), (s + w / 2, -3.4)]
        g.kotak("beton2", s, 0, z, w + 1, 9, 1.3)
        g.kotak("kacabening", s, -3.6, z + 1.3, w, .1, 2.2)
        v = [(s + u * (w / 2 + 1), q * 4.6, z + 6.6 + .9 * math.cos(q * math.pi / 2)) for u in (-1, 1) for q in np.linspace(-1, 1, 9)]
        g.mesh("jpputih", v, [(i, i + 1, i + 10, i + 9) for i in range(8)])
        g.kotak("biru", s, -4.8, z + 5.2, 15.6, .3, 1.8), g.tulis("お台場海浜公園駅", s, -5, z + 6.1, 1.2, "nasi", tebal=.02)
        for i in range(15):   # tangga ke arah kamera
            g.kotak("beton2", s - 3, -4.6 - i * .7, z - .5 - i * .5, 4, .75, .5)
        g.kotak("logam", s - 5.1, -9.5, 0, .2, 10.4, 1, 0, 0)
        g.kotak("dakabu", s - 3, -9.6, 0, 4, 10, .3)
    tiang_blok(g, tiang)
    g.selesai()
    X, Y = dunia(xc, y)
    for a in np.arange(X0 + 8, X1, 22):
        rakit.LAMPU.append((X + a, Y - 4, z + 1, 500, (.9, .95, 1)))
    if stasiun_x is not None:
        rakit.LAMPU.append((X + s, Y - 3, z + 5, 1500, (1, .85, .65)))


def yakatabune(x, y, s=1.0, yaw=0):
    """perahu pesta beratap dengan deretan lampion merah"""
    g = rakit.G(x, y, yaw, s, "hias")
    L, w = 16, 4.4
    g.kotak("kayutua", 0, 0, -.8, L, w, 1.6), g.kotak("nasi", 0, -w / 2 - .02, .3, L, .1, .3)
    g.tabung("kayutua", [(L / 2, 0, -.2), (L / 2 + 2.2, 0, .8)], [1.6, .3], 8)
    g.kotak("kayu", -.6, 0, .8, L - 4, w - .6, 2.4), g.kotak("terang", -.6, -w / 2 + .25, 1.2, L - 4.4, .1, 1.5)
    g.kotak("genteng", -.6, 0, 3.2, L - 3, w + .3, .4)
    for a in np.linspace(-L / 2 + 2, L / 2 - 3, 7):
        b.lampion(g, a, -w / 2 - .1, 2.6, "lampion", .32)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 2, 3, 500, (1, .55, .3)))


def kapal_bus(x, y, s=1.0):
    """bus air putih ramping dengan kubah kaca"""
    g = rakit.G(x, y, 0, s, "hias")
    g.tabung("nasi", [(-9, 0, -.4), (-5, 0, -.2), (4, 0, -.2), (9, 0, -.4)], [.8, 2.4, 2.4, .5], 12)
    g.tabung("kacakota", [(-6, 0, 1.6), (-3, 0, 2.3), (3, 0, 2.3), (6, 0, 1.6)], [.4, 1.7, 1.7, .4], 12)
    g.kotak("biru", 0, -2.3, -.2, 14, .1, .3)
    g.selesai()


def palem(x, y, s=1.0):
    """pohon palem di dek pantai"""
    g = rakit.G(x, y, rng.uniform(0, 360), s, "occ", (.6, .5))
    g.tabung("batangpalem", [(0, 0, 0), (.3, 0, 3), (.7, .1, 6), (.9, .1, 8.6)], [.5, .42, .36, .3], 8)
    for i in range(9):
        a = i * 2 * math.pi / 9
        g.tabung("daunpalem", [(.9, .1, 8.6), (.9 + math.cos(a) * 2.2, .1 + math.sin(a) * 2.2, 9.2), (.9 + math.cos(a) * 3.8, .1 + math.sin(a) * 3.8, 7.6)], [.18, .55, .08], 5)
    g.selesai()


def odaiba():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("jpputih", "#f4f3ee" if not m else "#e8ecf6", .6, .03, nyala=0 if not m else .05), bahan("tvputih", "#f4f3ee" if not m else "#dfe2ee", .6, .03), bahan("kabel", "#eeeeea" if not m else "#dfe9ff", .5, .02, nyala=0 if not m else .45)
    bahan("tembaga", "#6fae96", .7, .1), bahan("tembagatua", "#4f8c78", .7, .1), bahan("api", "#ffc54a", .5, 0, nyala=1.6 if m else .6)
    bahan("bola", "#c9ccd3", .22, .05, logam=.7), bahan("kacatv", "#3b5874", .2, .05), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6 if m else .3)
    bahan("langit", "#8fc8ee", .5, .06), bahan("batangpalem", "#8a6a45", .9, .2), bahan("daunpalem", "#4d8f3a", .9, .2, .5)
    bahan("robot", "#f3f4f6", .45, .05), bahan("robotabu", "#6c7480", .6, .1, logam=.2), bahan("nyalapink", "#ff5f9e", .5, 0, nyala=2.2 if m else .9), bahan("hijaumata", "#58ffb0", .5, 0, nyala=2.4)
    taman.bahan_taman()
    P = lambda *p: [W(*k) for k in p]
    t = Tanah("rumput")
    pantai = [(-130, 34), (-84, 30), (-66, 22), (-52, 17), (-30, 19), (-8, 22.5), (14, 23), (36, 20.5), (54, 17), (68, 17.5), (76, 25), (84, 40), (130, 44)]
    t.poli("air", P(*pantai, (130, 92), (-130, 92)))
    t.poli("beton", P((-130, 92), (130, 92), (130, 130), (-130, 130)))
    t.poli("rumput", P((-130, 92), (130, 92), (130, 130), (-130, 130)), 0)
    pasir = [(-52, 17), (-30, 19), (-8, 22.5), (14, 23), (36, 20.5), (54, 17), (54, 10), (-52, 10)]
    t.poli("tanah", P(*pasir))   # pantai pasir
    def petak(jenis, *q):   # rumput digambar paling bawah
        t.poli(jenis, P(*q))
    petak("ubin", (-100, 3), (110, 3), (110, 11), (-100, 11))   # dek kayu tepi pantai
    petak("beton", (54, -60), (110, -60), (110, 18), (54, 18))
    petak("ubin", (-60, -50.5), (-48, -50.5), (-48, 11), (-60, 11))   # promenade
    petak("ubin", (-48, -50.5), (74, -50.5), (74, 3), (-48, 3))
    petak("aspal", (-120, -13.5), (120, -13.5), (120, -20.5), (-120, -20.5))   # jalan di bawah rel
    kota.garis_putus(t, P((-100, -17), (100, -17)))
    from shibuya import zebra
    zebra(t, W(-54, -20), W(-54, -14), 5), zebra(t, W(-13.5, -20), W(-13.5, -14), 4), zebra(t, W(28.4, -20), W(28.4, -14), 4)
    petak("trotoar", (-120, -50), (120, -50), (120, -100), (-120, -100))
    # pulau benteng lama
    t.poli("air", P((24, 29), (42, 29), (42, 41), (24, 41)), 0), t.poli("rumput", P((24, 29), (42, 29), (42, 41), (24, 41)))
    t.bangun(3000)

    # kota Tokyo di seberang teluk
    for i, X in enumerate(np.arange(-98, 106, 12.5)):
        teluk.menara(*W(X, 95), 9, 6, (10, 13, 8, 12, 9.5, 14)[i % 6], ("beton2", "dindingputih", "langit", "krempucat", "beton3", "kacakota")[i % 6], 2 if i % 4 == 1 else 0)
    jembatan_pelangi()
    # pulau Daiba: tanggul batu persegi, pohon pinus
    g = rakit.G(*W(33, 29), kelas="solid")
    for a, c, w, d in ((0, 0, 19, 1.2), (0, 12, 19, 1.2), (-9, 6, 1.2, 12), (9, 6, 1.2, 12)):
        g.kotak("batu", a, c, -1, w, d, 2.2)
    g.selesai()
    for X, Y in ((27, 32), (38.5, 33), (30, 38), (36, 38.6)):
        b.matsu(*W(X, Y), .62)
    yakatabune(*W(-34, 32), .85, 6), yakatabune(*W(3, 33), .8, -8), kapal_bus(*W(-8, 43), .8)
    liberty(*W(-65, 11), 1.25)
    teluk.bianglala(89, 44, 12)
    # mal tepi pantai, rel, gedung TV, mal robot
    mal_pantai(-31, -10, 29, "アクアモール", "biru", "krempucat"), mal_pantai(40, -10, 21, "シーサイドデッキ", "jingga", "dindingputih")
    rel_layang(W(0, -25)[1], -8, 108, stasiun_x=W(-43, -25)[0], kereta_x=W(-18, -25)[0])
    gedung_tv(7, -42), mal_robot(50, -42), robot(49, -51, .98)
    # dek pantai
    for X in (-46, -24, -2, 20, 46):
        palem(*W(X, 11), .85)
    for X in (-35, -13, 9, 33):
        b.bangku(*W(X, 5))
    for X, Y in ((-37, 14), (-13, 16), (9, 17)):
        b.payung(*W(X, Y))
    for X in (-56, 27, 60):
        teluk.lampu(*W(X, 6))
    for X, Y, j in ((-72, 2, "sakura"), (-66, -8, "daun"), (-76, -12, "sakura"), (-64, -26, "sakura"), (-70, -36, "daun"), (-63, -42, "sakura"), (-78, -28, "sakura"), (-76, 20, "daun")):
        b.pohon(*W(X, Y), pohon_musim(j), .72)
    for X, Y in ((-68, -1), (-62, -33), (-72, -20)):
        b.semak(*W(X, Y), .85, "azalea")
    # depan: halte, mesin minum, kios
    kota.SKALA = 1.25
    kota.halte(16, 90, .85, tujuan="お台場・東京テレポート")
    kota.mesin_minum(29, 88.5, "biru")
    kota.SKALA = 1.0
    b.kios(*W(-26, -44), "#2c8fc8", "buah", s=.95), b.nobori(*W(-20, -44), "#2c8fc8", "かき氷")
    b.kios(*W(28.4, -50), "#e0559a", "kain", s=.9), b.nobori(*W(34, -50), "#e0559a", "おみやげ")
    for X, Y in ((-14, -61), (20, -61), (57, -61), (-62, -60)):
        b.pohon(*W(X, Y), pohon_musim("sakura"), .68)
    for X in (2, 38):
        b.bangku(*W(X, -60))
    kota.lampu_taman([W(X, Y) for X, Y in ((-46.5, -44), (-15, -48), (19, -54), (62, -52), (-58.6, -8), (-34, -52))])
    for X in (-30, 0, 30):
        cahaya(X, 12, 4, 700, (1, .72, .45))
