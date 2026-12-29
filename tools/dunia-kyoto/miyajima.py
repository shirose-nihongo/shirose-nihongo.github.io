"""Miyajima / Kuil Itsukushima (宮島・厳島神社): torii merah raksasa berdiri di laut, aula kuil di atas tiang di air dengan koridor merah panjang,
dermaga feri di kiri bawah, jalan tepi laut dengan rusa dan lentera batu, jalan belanja Omotesandō (表参道) dengan toko momiji manjū, tiram bakar,
nasi belut laut dan centong raksasa, serta pagoda lima tingkat di bukit kanan.

Denah dipadatkan dan dibengkokkan: laut di kiri atas, Omotesandō menjadi jalan paling bawah. Aslinya torii berdiri tepat di depan aula (arah barat laut);
di sini digeser ke kiri supaya aula bisa menghadap kamera dan torii tetap terlihat utuh di laut. Nama toko rekaan. Dermaga feri di (15, 92)."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, rng

PANTAI = 50.5          # garis pantai (persen y) di x 7-74
KOR = (33, 71, 34, 50.5)   # koridor kuil: x kiri, x kanan, y utara, y selatan


def lampu(x, y, z, daya, warna=(1, .72, .45)):
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y, z, daya, warna))


def ootorii(x, y, s=2.05):
    """torii besar bergaya ryōbu: dua tiang utama, empat kaki penopang, berdiri di air"""
    g = rakit.G(x, y, 0, s, "solid", z=-.75)
    for a in (-1, 1):
        g.tabung("merah", [(a * 3.9, 0, -.5), (a * 3.6, 0, 9.5)], [.62, .52], 14), g.tiang("hitam", a * 3.9, 0, -.5, .7, 1, n=14)
        for q in (-1, 1):   # kaki penopang
            g.tiang("merah", a * 3.9, q * 1.9, -.5, .32, 6, n=10), g.tiang("hitam", a * 3.9, q * 1.9, -.5, .38, .7, n=10)
            g.kotak("merah", a * 3.9, q * .95, 4.6, .4, 1.9, .4)
        g.kotak("merah", a * 3.9, 0, 5.4, .4, 4.6, .45)
    g.kotak("merah", 0, 0, 7.1, 10.4, .55, .8)
    g.kotak("merah", 0, -.05, 7.9, .9, .45, 1.6), g.kotak("hitam", 0, -.3, 8.1, 2.4, .1, 1.3), g.tulis("嚴島神社", 0, -.4, 8.75, .36, "emas", tebal=.02)
    n = 16
    for i in range(n):
        u = (i + .5) / n * 2 - 1
        g.kotak("merah", u * 6.3, 0, 9.4 + .9 * abs(u) ** 3, 12.8 / n + .05, .85, .7)
        g.kotak("hitam", u * 6.5, 0, 10.1 + 1 * abs(u) ** 3, 13.2 / n + .05, 1.2, .5)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 6, 6, 2200, (1, .62, .36))), rakit.LAMPU.append((X, Y - 4, 15, 1400, (1, .62, .36)))


def koridor(titik, w=3.2):
    """kairō: koridor merah beratap kulit kayu di atas tiang di air; titik persen berurutan"""
    for (x0, y0), (x1, y1) in zip(titik, titik[1:]):
        (A, B), (C, D) = dunia(x0, y0), dunia(x1, y1)
        L, a = math.hypot(C - A, D - B), math.degrees(math.atan2(D - B, C - A))
        g = rakit.G(x0, y0, a, 1, "lantai")
        g.kotak("papan", L / 2, 0, -.05, L + w, w, .35)
        for q in np.arange(0, L + .1, 2.6):
            for s in (-1, 1):
                g.tiang("merah", q, s * w / 2, .3, .16, 3.2, n=6), g.tiang("kayutua", q, s * w / 2 * .8, -2.4, .2, 2.4, n=6)
        for s in (-1, 1):
            g.kotak("merah", L / 2, s * w / 2, 3.4, L + .4, .25, .4), g.kotak("merah", L / 2, s * w / 2, 1, L, .14, .14)
        for q in np.arange(1.3, L, 5.2):
            b.lampion(g, q, 0, 2.7, "lampionk", .28)
        g.atap("pelana", L + w + .6, w + 2, 1.3, 3.8, x=L / 2, m="hiwada", naik=0, rusuk=.42, lekuk=.2, tebal=.25)
        g.selesai()


def panggung(x, y, w, d):
    """hirabutai: lantai kayu terbuka di atas air dengan pagar merah, panggung tari kecil di tengah"""
    g = rakit.G(x, y, 0, 1, "lantai")
    g.kotak("papan", 0, d / 2, -.05, w, d, .35)
    for a in np.linspace(-w / 2, w / 2, 9):
        for q in (0, d * .5, d):
            g.tiang("kayutua", a, q, -2.4, .2, 2.4, n=6)
    for a in np.linspace(-w / 2, w / 2, 13):
        g.tiang("merah", a, 0, .3, .1, 1.1, n=5)
    g.kotak("merah", 0, 0, 1.3, w, .14, .14)
    g.kotak("hitam", 0, d / 2, .3, 7, 6, .9), g.kotak("papan", 0, d / 2, 1.2, 6.6, 5.6, .12)
    for a in (-3.4, 3.4):
        for q in (d / 2 - 2.9, d / 2 + 2.9):
            g.tiang("merah", a, q, 1.2, .12, .9, n=5)
    for a in (-1, 1):   # lentera perunggu di tepi panggung
        g.tiang("perunggu", a * (w / 2 - 1.2), .6, .3, .12, 2.2, n=6), g.kotak("perunggu", a * (w / 2 - 1.2), .6, 2.5, .8, .8, .9), g.kotak("lampionk", a * (w / 2 - 1.2), .6, 2.6, .55, .55, .6)
    g.selesai()


def shika(x, y, yaw=0, s=1.):
    """rusa Miyajima"""
    g = rakit.G(x, y, yaw, s, "occ", (.7, .4))
    g.gumpal("rusa", 0, 0, 2.1, 1.25, .62, .04, 9)
    for a in (-.7, .7):
        for q in (-.3, .3):
            g.tiang("rusa", a, q, 0, .12, 2, .09, 5)
    g.tabung("rusa", [(1, 0, 2.3), (1.4, 0, 3.2)], [.3, .22], 7), g.gumpal("rusa", 1.65, 0, 3.4, .38, .8, 0, 7), g.gumpal("hitam", 2.02, 0, 3.32, .1, 1, 0, 5)
    for q in (-.25, .25):
        g.gumpal("rusa", 1.45, q, 3.75, .14, 1.6, 0, 5)
    for k in range(7):
        g.gumpal("nasi", -.8 + k * .26, -.55 + (k % 2) * .2, 2.45 + (k % 3) * .1, .09, .5, 0, 4)
    g.gumpal("nasi", -1.2, 0, 2.2, .22, 1, 0, 6)
    g.selesai()


def feri(x, y):
    """kapal feri di dermaga kiri, haluan ke utara"""
    g = rakit.G(x, y, 0, 1, "solid", z=-.75)
    L, w = 22, 7
    v = []
    for t in np.linspace(0, 1, 12):
        q = t * L
        c = w / 2 * (1 if t < .75 else max(.1, 1 - ((t - .75) / .25) ** 2))
        v += [(-c, q, 2.2), (-c * .85, q, -.6), (c * .85, q, -.6), (c, q, 2.2)]
    g.mesh("biru", v, [(j * 4 + k, (j + 1) * 4 + k, (j + 1) * 4 + k + 1, j * 4 + k + 1) for j in range(11) for k in range(3)] + [(0, 1, 2, 3), (47, 46, 45, 44)])
    g.kotak("nasi", 0, L * .4, 2.2, w - 1, L * .55, 2.6), g.kotak("kacakota", 0, L * .4, 3.3, w - .9, L * .55 - .2, .9)
    g.kotak("nasi", 0, L * .45, 4.8, w - 2.2, L * .3, 1.6), g.tulis("みやじま", -w / 2 + .45, L * .4, 3, .9, "biru", 90, .02)
    g.selesai()


def dermaga(x, y):
    """bangunan kecil dermaga feri beratap rendah"""
    g = rakit.G(x, y, 0, 1.1, "occ", (5.2, .9))
    for a in (-7, 0, 7):
        g.tiang("logam", a, 1.4, 0, .2, 5.4)
    g.kotak("putih", 0, 2.6, 0, 14, 1.2, 3.6), g.kotak("terang", 0, 1.95, .5, 12, .1, 2.6)
    g.kotak("biru", 0, .9, 5.4, 16, 3.6, .45), g.kotak("putih", 0, -.95, 5.1, 16, .2, 1.3), g.tulis("宮島桟橋 フェリーのりば", 0, -1.1, 5.75, .95, "biru")
    g.selesai()
    g = rakit.G(x - 6.5, y - 2.2, 0, 1, "lantai")   # titian ke kapal
    g.kotak("logam", -4, 0, 0, 9, 2.4, .3)
    g.selesai()


def shamoji(x, y):
    """centong nasi kayu raksasa, oleh-oleh khas Miyajima"""
    g = rakit.G(x, y, 0, 1, "occ", (1.4, .6))
    g.kotak("kayutua", 0, .6, 0, 3.4, 2, .6)
    v = [(math.cos(t) * 1.6, 0, 4.4 + math.sin(t) * 2) for t in np.linspace(0, 2 * math.pi, 24, endpoint=False)]
    g.mesh("kayumuda", [(a, q, z) for q in (-.15, .15) for a, _, z in v], [tuple(range(24)), tuple(range(24, 48))[::-1]] + [(i, (i + 1) % 24, (i + 1) % 24 + 24, i + 24) for i in range(24)])
    g.kotak("kayumuda", 0, 0, .6, .9, .3, 2)
    g.tulis("宮島", 0, -.2, 4.6, .9, "hitam", tebal=.02)
    g.selesai()


def miyajima():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("rusa", "#a8743f", .85, .12), bahan("perunggu", "#5d6b63", .45, .12, logam=.3), bahan("kacakota", "#4f86ab", .12, .08)
    bahan("merah", "#e04a2c" if not m else "#ff5a34", .55, .08, nyala=.35 if m else 0)
    t = Tanah("rumput")
    t.poli("air", [(-5, -5), (105, -5), (105, 14), (90, 15), (78, 20), (74, 30), (74, PANTAI), (7, PANTAI), (7, 105), (-5, 105)])
    t.poli("batu", [(7, PANTAI), (74, PANTAI), (76, 58), (7, 58)])   # jalan tepi laut
    t.poli("pasir", [(30, PANTAI - .5), (72, PANTAI - .5), (72, PANTAI + .5), (30, PANTAI + .5)])
    for x0, x1 in ((36, 41), (58.5, 63.5)):   # gang ke Omotesandō
        t.poli("batu", [(x0, 57), (x1, 57), (x1, 87), (x0, 87)])
    t.poli("batu", [(78, 25), (98, 25), (98, 40), (78, 40)]), t.jalan("batu", [(80, 87), (82, 70), (86, 52), (88, 40)], 3.4)
    t.poli("ubin", [(7, 86.5), (105, 86.5), (105, 105), (7, 105)])
    t.bangun(4000)

    # laut: torii besar, kuil di atas air
    ootorii(17, 27)
    x0, x1, yn, ys = KOR
    koridor([(x0, ys + .3), (x0, yn), (x1, yn), (x1, ys + .3)])
    b.balai(52, 37.5, 20, 9, atap="hiwada", H=5.8, tiang="merah", dinding="putih", papan="厳島神社", s=.9)
    panggung(52, 49.5, 22, 7)
    for x in (39.5, 64.5):   # aula samping di atas panggung kecil
        panggung(x, 45, 9, 4)
        b.balai(x, 40.5, 8, 5, atap="hiwada", H=3.6, tiang="merah", dinding="putih", s=.62, karahafu=False)
    for x in (40, 50, 56, 64):   # lentera batu di jalan tepi laut
        b.lentera(x - 4, 57.5, .85)
    # dermaga feri
    feri(2.5, 92)
    dermaga(16, 92)
    # rusa
    for x, y, a in ((13, 55, 20), (24, 62, 200), (45, 56, 160), (68, 63, -20), (90, 92, 180), (40, 95, 10), (79, 57, 90), (30, 54.5, 120)):
        shika(x, y, a, .95)
    # Omotesandō: deret toko menghadap jalan paling bawah
    b.machiya(29.5, 86.5, 16, 10, "#c2452d", "もみじ饅頭", "もみじ饅頭", lantai=2)
    b.machiya(48, 86.5, 15, 10, "#2f5d50", "あなご飯", "あなごめし", lantai=1)
    b.machiya(71.5, 86.5, 15, 10, "#7a5230", "焼がき", "焼がき", lantai=1)
    b.kios(51, 69, "#2c5aa0", "ikan", s=1.15), b.nobori(45.5, 68.5, "#2c5aa0", "焼がき"), b.nobori(36.5, 86, "#c2452d", "もみじ"), b.nobori(64.5, 86, "#7a5230", "かき")
    shamoji(56.5, 86)
    # bukit kanan: pagoda lima tingkat
    b.pagoda(88, 34, s=.95)
    for x, y, j in ((80, 22, "daun"), (97, 22, "sakura"), (78, 44, "sakura"), (97, 46, "daun"), (93, 56, "sakura"), (78, 64, "sakura"), (97, 70, "daun")):
        b.pohon(x, y, kota.pohon_musim(j), 1)
    for x, y in ((10, 66), (21, 70), (31, 64), (68, 70)):
        b.pohon(x, y, kota.pohon_musim("sakura"), .95)
    b.matsu(12, 54, .8), b.matsu(73, 54, .8)
    for x, y in ((15, 63), (57, 73), (74, 76)):
        b.bangku(x, y)
    kota.lampu_taman(((24, 87.5), (42, 87.5), (64, 87.5), (90, 87), (98, 87), (84, 60)))
    for x, y, z, p in ((52, 46, 6, 2000), (40, 44, 4, 900), (64, 44, 4, 900), (40, 37, 4, 700), (64, 37, 4, 700), (88, 38, 8, 1500), (88, 38, 18, 1100),
                       (29.5, 89, 5, 900), (48, 89, 5, 800), (71.5, 89, 5, 800), (16, 94, 5, 900)):
        lampu(x, y, z, p)
