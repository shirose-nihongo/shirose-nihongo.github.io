"""Odaiba (お台場): pantai Odaiba Kaihin Koen dengan dek kayu, Rainbow Bridge putih melintasi teluk dengan gedung Tokyo di seberang,
replika Patung Liberty di ujung barat pantai, gedung stasiun TV berbola (nama rekaan) dan bianglala di timur, jalur kereta layang otomatis (nama rekaan) di depan.

Denah dipadatkan: atas = utara (teluk, Shibaura), kiri = barat (ujung jembatan, patung), kanan = timur (gedung TV, bianglala; bianglala aslinya lebih ke tenggara).
Halte bus di kiri bawah (16, 91). Tanpa patung robot raksasa, tanpa logo asli."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, rng
from sendagi import pohon_musim

JY = 24.5      # garis jembatan (persen y)


def tiang_blok(g, titik, r=(.9, .7)):
    """grup occ: hanya tiang-tiang di titik lokal ini yang menghalangi"""
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(x, y) for x, y in titik], "r": list(r)}


def jembatan_pelangi():
    """jembatan gantung putih dua lantai; menapak di daratan kiri, lanjut keluar peta di kanan"""
    xc = 50
    g = rakit.G(xc, JY, kelas="hias")
    X0, X1 = dunia(4, JY)[0] - dunia(xc, JY)[0], dunia(108, JY)[0] - dunia(xc, JY)[0]
    A, B = X0 + (X1 - X0) * .27, X0 + (X1 - X0) * .66   # dua menara
    zd, H, lebar = 6.4, 27, 6
    L = X1 - X0
    g.kotak("dakabu", (X0 + X1) / 2, 0, zd - 1.8, L, lebar - .6, 1.6)          # lantai bawah (rel + jalan kaki)
    g.kotak("jpputih", (X0 + X1) / 2, 0, zd - .2, L, lebar, .9)               # lantai atas (jalan tol)
    for a in np.arange(X0 + 1, X1, 2.2):   # rangka di antara lantai
        g.kotak("jpputih", a, -lebar / 2 + .1, zd - 1.9, .25, .2, 1.8), g.kotak("jpputih", a, lebar / 2 - .1, zd - 1.9, .25, .2, 1.8)
    g.kotak("jpputih", (X0 + X1) / 2, -lebar / 2 + .1, zd - 1.9, L, .2, .3)
    g.kotak("strip", (X0 + X1) / 2, -lebar / 2 - .02, zd + .5, L, .1, .2)
    for a in (A, B):   # menara: dua kaki, palang, kepala
        for s in (-1, 1):
            g.kotak("jpputih", a, s * 2.7, -1, 1.5, 1.3, H + 1)
        for z in (zd - 2.6, 15, 22, H - 1.2):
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
    g.kotak("beton2", X0 + 2.5, 1, -1, 9, 9, zd + .6)   # angkur di daratan barat
    g.selesai()
    X, Y = dunia(xc, JY)
    for x in np.linspace(X0, X1, 9):
        rakit.LAMPU.append((X + x, Y - 4, zd + 3, 900, (.85, .9, 1)))
    for a in (A, B):
        rakit.LAMPU.append((X + a, Y - 3, H - 4, 1200, (.9, .92, 1)))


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


def gedung_tv(x, y):
    """gedung stasiun TV: dua menara berkisi putih disambung jembatan udara, bola titanium di puncak (nama rekaan)"""
    g = rakit.G(x, y)
    w, d, H, celah = 10, 12, 24, 7
    g.kotak("beton2", 0, d / 2, 0, 2 * w + celah + 2, d + 2, .4)
    for c in (-(w + celah) / 2, (w + celah) / 2):
        g.kotak("kacakota" if not rakit.MALAM else "kacatv", c, d / 2, .4, w - .6, d - .6, H)
        for a in np.linspace(c - w / 2, c + w / 2, 6):
            g.kotak("jpputih", a, -.1, .4, .45, .45, H + .3)
            g.kotak("jpputih", c - w / 2, a - c + d / 2, .4, .45, .45, H + .3)
        for z in np.arange(3, H + 1, 3):
            g.kotak("jpputih", c, -.1, z, w + .4, .5, .45), g.kotak("jpputih", c - w / 2, d / 2, z, .5, d, .45)
        g.kotak("jpputih", c, d / 2, H + .4, w + .6, d + .6, .6)
    for z, l in ((8.5, 2), (14.5, 2), (20.5, 2.3)):   # jembatan udara
        g.kotak("jpputih", 0, d / 2, z, celah + 1, d - 3, l), g.kotak("terang" if rakit.MALAM else "kacakota", 0, d / 2 - (d - 3) / 2 - .05, z + .5, celah, .1, l - 1)
    g.kotak("jpputih", 0, d / 2, H - .4, celah + 1, d, .9)
    g.gumpal("bola", 0, 2.5, H - 3.4, 4.6, 1, 0, 18)   # bola di antara menara
    g.tiang("jpputih", 0, 2.5, H - 8.6, .5, 1.5)
    # lobi: kaca dan papan nama
    g.kotak("terang", 0, -.3, .4, celah + 2 * w - 2, .2, 3)
    g.kotak("biru", 0, -.6, 3.6, 16, .4, 1.5), g.tulis("うみかぜテレビ", 0, -.85, 4.35, 1.05, "nasi", tebal=.02)
    g.selesai()
    X, Y = dunia(x, y)
    for a, z, p in ((0, H - 3, 1600), (-8.5, 10, 900), (8.5, 10, 900), (0, 3, 1100)):
        rakit.LAMPU.append((X + a, Y - 5, z, p, (1, .78, .55)))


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
    bahan("jpputih", "#f4f3ee" if not m else "#e8ecf6", .6, .03, nyala=0 if not m else .25), bahan("kabel", "#eeeeea" if not m else "#dfe9ff", .5, .02, nyala=0 if not m else .9)
    bahan("tembaga", "#6fae96", .7, .1), bahan("tembagatua", "#4f8c78", .7, .1), bahan("api", "#ffc54a", .5, 0, nyala=1.6 if m else .6)
    bahan("bola", "#c9ccd3", .22, .05, logam=.7), bahan("kacatv", "#3b5874", .2, .05), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6 if m else .3)
    bahan("langit", "#8fc8ee", .5, .06), bahan("batangpalem", "#8a6a45", .9, .2), bahan("daunpalem", "#4d8f3a", .9, .2, .5)
    t = Tanah("rumput")
    t.poli("beton", [(-5, -5), (105, -5), (105, 12), (-5, 12)])                   # Shibaura di seberang
    t.poli("air", [(-5, 12.5), (105, 12.5), (105, 35), (80, 35), (70, 37.5), (60, 39), (45, 39.5), (32, 39), (22, 37.5), (16, 34), (14, 26), (8, 21), (-5, 20)])
    t.poli("tanah", [(15, 37), (22, 38.5), (32, 40), (45, 40.6), (60, 40), (70, 38.6), (76, 36.5), (80, 36), (82, 45), (15, 45)], 200)   # pantai pasir
    t.poli("ubin", [(-5, 45), (105, 45), (105, 51), (-5, 51)])                    # dek tepi pantai
    t.poli("beton", [(-5, 20.5), (8, 21.5), (14, 27), (15.5, 35), (15, 45), (-5, 45)])
    t.poli("beton", [(80, 35.5), (105, 35.5), (105, 45), (80, 45)])
    t.poli("ubin", [(58, 51), (98, 51), (98, 70), (58, 70)])                      # alun-alun gedung TV
    t.jalan("ubin", [(10, 51), (14, 60), (22, 70)], 3.4), t.jalan("ubin", [(40, 51), (40, 70)], 3.4)
    t.poli("ubin", [(-5, 68), (105, 68), (105, 86), (-5, 86)])                    # dek di bawah rel layang
    t.poli("trotoar", [(-5, 86), (105, 86), (105, 105), (-5, 105)])
    t.bangun(3000)

    # kota Tokyo di seberang teluk
    for i, x in enumerate(np.arange(1, 101, 7.4)):
        teluk.menara(x, 7.5, 9, 6, (10, 13, 8, 12, 9.5, 14)[i % 6], ("beton2", "dindingputih", "langit", "krempucat", "beton3", "kacakota")[i % 6], 2 if i % 4 == 1 else 0)
    for i, x in enumerate(np.arange(4., 100, 9)):
        teluk.menara(x, 11.8, 8, 5, (7, 9, 6, 8.5)[i % 4], ("dindingputih", "beton3", "krem", "salem")[i % 4], 0)
    jembatan_pelangi()
    yakatabune(36, 32.5, .9, 4), yakatabune(58, 34, .9, -6), kapal_bus(78, 29, .85)
    # daratan barat: ujung jembatan, pohon
    for x, y in ((3, 30), (9, 38), (4, 41), (11, 31.5)):
        b.pohon(x, y, pohon_musim("daun"), .8)
    liberty(16.5, 47.5, 1.4)
    # timur: bianglala dan gedung TV
    teluk.bianglala(89, 44, 12)
    gedung_tv(73, 64)
    # dek pantai: palem, lampu, bangku
    for x in (24, 38, 52, 66):
        palem(x, 45.6, .95)
    for x in (31, 45, 59):
        b.bangku(x, 50)
    for x, y in ((30, 42), (54, 42.4)):
        b.payung(x, y)
    teluk.lampu(8, 50.6), teluk.lampu(73, 50.6), teluk.lampu(96, 50.6)
    # taman di antara dek dan rel
    for x, y, j in ((4, 60, "sakura"), (27, 57, "daun"), (32, 64, "sakura"), (50, 57.5, "sakura"), (52, 64.5, "daun"), (6, 66, "daun"), (100, 64, "sakura")):
        b.pohon(x, y, pohon_musim(j), .78)
    for x, y in ((20, 55), (46, 55), (34, 55), (24, 66), (60, 56)):
        b.semak(x, y, .85, "azalea")
    for x in (30, 46):
        b.bangku(x, 61)
    rel_layang(73, -6, 106, stasiun_x=36, kereta_x=5)
    # depan: halte, mesin minum, kios
    kota.SKALA = 1.25
    kota.halte(16, 90, .85, tujuan="お台場・東京テレポート")
    kota.mesin_minum(29, 88.5, "biru")
    kota.SKALA = 1.0
    b.kios(62, 83, "#2c8fc8", "buah", s=1.1), b.nobori(67.5, 82.5, "#2c8fc8", "かき氷")
    b.kios(80, 83, "#e0559a", "kain", s=1.1), b.nobori(85.5, 82.5, "#e0559a", "おみやげ")
    for x, y, j in ((4, 83, "sakura"), (99, 83, "daun"), (6, 98, "sakura"), (94, 98, "sakura")):
        b.pohon(x, y, pohon_musim(j), .7)
    for x, y in ((40, 96), (60, 96), (75, 95), (47, 82), (24, 82)):
        b.semak(x, y, .85, "azalea")
    for x in (52, 72):
        b.bangku(x, 90)
    kota.lampu_taman(((12, 80), (32, 80), (56, 80), (92, 80), (8, 88), (38, 88), (66, 88), (90, 88)))
    for x, y, z, p in ((30, 44, 4, 700), (45, 44, 4, 700), (60, 44, 4, 700)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y, z, p, (1, .72, .45)))
