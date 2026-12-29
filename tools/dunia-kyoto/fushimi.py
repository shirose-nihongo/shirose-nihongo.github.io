"""Fushimi Inari Taisha (伏見稲荷大社), Kyoto: stasiun kecil bergaya JR Inari di kiri bawah (operator rekaan), torii batu besar,
jalan toko oleh-oleh (inari-zushi, kitsune udon), gerbang Romon merah dengan dua patung rubah membawa kunci dan permata,
aula utama, lalu jalan setapak menaiki gunung Inari lewat terowongan Senbon Torii (dua baris rapat) di lereng berhutan,
dan gugusan kuil batu kecil (otsuka) dengan torii mini dan lentera di kiri atas.

Denah dipadatkan: aslinya stasiun di barat dan gunung di timur; di sini stasiun di bawah dan gunung di atas.
Nama toko rekaan, tanpa logo asli."""
import math

import numpy as np
from mathutils import Vector

import benda as b
import rakit
import sendagi as kota
from asakusa import omikuji
from nezu import papan_kayu
from rakit import Tanah, bahan, dunia, kain, rng
from sendagi import pohon_musim
from yushima import ema

HG = 14.     # tinggi gunung di tepi atas
A, B = (63, 37), (86, 6)   # kaki dan ujung atas terowongan Senbon Torii (persen)


def tinggi(x, y):
    """gunung Inari: rata di depan aula, naik ke tepi atas"""
    t = min(1, max(0, (35 - y) / 30))
    return HG * t * t * (3 - 2 * t)


def lokal(g, x, y, z=None):
    z = rakit.tinggi(x, y) if z is None else z
    return tuple(g.M.inverted() @ Vector((*dunia(x, y, z), z)))


def senbon(geser, n=58, potong=6):
    """satu baris terowongan torii rapat dari kaki ke atas; geser = jarak samping dari garis tengah (satuan dunia)"""
    P, Q = np.array(dunia(*A)), np.array(dunia(*B))
    d = (Q - P) / np.linalg.norm(Q - P)
    nx, ny = -d[1], d[0]
    rot = math.atan2(ny, nx)
    titik = [(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t) for t in np.linspace(0, 1, n)]
    for bag in np.array_split(np.arange(n), potong):
        x0, y0 = titik[bag[0]]
        g = rakit.G(x0, y0, 0, 1, "occ")
        tiang = []
        for i in bag:
            x, y = titik[i]
            cx, cy, cz = lokal(g, x, y)
            cx, cy = cx + geser * nx, cy + geser * ny
            for s in (-1.9, 1.9):
                px, py = cx + s * nx, cy + s * ny
                g.tiang("hitam", px, py, cz - .3, .3, .8), g.tiang("merah", px, py, cz + .5, .22, 4.2, .2, 8)
                tiang.append(g.di(px, py, cz))
            g.kotak("merah", cx, cy, cz + 3.6, 4.4, .26, .3, rot)
            g.kotak("merah", cx, cy, cz + 4.4, 5.2, .42, .34, rot), g.kotak("hitam", cx, cy, cz + 4.74, 5.6, .5, .22, rot)
        rakit.GRUP[g.id - 1][3] = {"tiang": tiang, "r": [.3, .28]}
        g.selesai()


def kitsune(x, y, cermin=1, gigit="kunci"):
    """patung rubah batu di atas alas, berbib merah, menggigit kunci (atau permata)"""
    g = rakit.G(x, y, -cermin * 12, 1.1, "occ", (1.4, 1))
    g.kotak("batumuda", 0, 0, 0, 3.4, 3, 1.2), g.kotak("batu", 0, 0, 1.2, 2.8, 2.4, 3), g.kotak("batumuda", 0, 0, 4.2, 3.2, 2.8, .5)
    z = 4.7
    g.gumpal("perunggu", 0, .3, z + 1.2, 1.05, 1.4, .05, 10)                     # badan duduk
    g.tabung("perunggu", [(0, -.1, z + 2), (0, -.4, z + 3)], [.6, .45], 8)        # leher
    g.gumpal("perunggu", 0, -.45, z + 3.4, .6, .95, .03, 9)
    g.tabung("perunggu", [(0, -.8, z + 3.3), (0, -1.6, z + 3.1)], [.36, .12], 7)   # moncong
    for s in (-1, 1):
        g.tabung("perunggu", [(s * .3, -.4, z + 3.8), (s * .42, -.3, z + 4.6)], [.2, .02], 5)
        g.tabung("perunggu", [(s * .5, -.3, z + .2), (s * .5, -.6, z + 1.6)], .18, 5)
    g.tabung("perunggu", [(0, 1.1, z + .6), (cermin * .6, 1.7, z + 2.4), (cermin * .3, 1.5, z + 4.2)], [.4, .7, .25], 8)   # ekor tegak
    g.tabung(kain("#d8372c"), [(0, -.3, z + 2.3), (0, -.75, z + 2.2)], [.75, .55], 10)   # bib merah
    if gigit == "kunci":
        g.tabung("emas", [(-.5, -1.4, z + 3), (.5, -1.4, z + 3)], .1, 5), g.kotak("emas", .6, -1.4, z + 2.75, .25, .1, .5)
    else:
        g.gumpal("emas", 0, -1.7, z + 3.05, .3, 1.2, 0, 7)
    g.selesai()


def kuil_batu(x, y, s=1.0):
    """otsuka: batu nisan doa, torii mini bertumpuk, lentera"""
    g = rakit.G(x, y, rng.uniform(-15, 15), s, "occ", (1.6 * s, .9 * s))
    g.kotak("batu", 0, .6, 0, 5, 3, .5)
    g.kotak("batugelap", 0, 1.2, .5, 1.6, .9, 3.4), g.gumpal("batugelap", 0, 1.2, 3.9, .6, .6, .1, 6)
    for i in range(9):   # torii mini persembahan
        a, q = -2 + (i % 5) * 1, -.2 + (i // 5) * .9 + .1 * (i % 2)
        h = rng.uniform(.9, 1.5)
        for t in (-.32, .32):
            g.tiang("merah", a + t, q, .5, .06, h, n=5)
        g.kotak("merah", a, q, .5 + h, .95, .1, .1), g.kotak("hitam", a, q, .62 + h, 1.05, .14, .07)
    g.kotak(kain("#d8372c"), 0, .7, .5, 1.8, .2, .9)
    g.selesai()


def stasiun_inari(x, y):
    """stasiun kecil bergaya lama: dinding putih, tiang dan lis merah, atap genteng, papan 稲荷駅"""
    g = rakit.G(x, y)
    w, d, h = 20, 8, 5.4
    g.kotak("batumuda", 0, d / 2, 0, w + 2, d + 2, .4), g.kotak("plester", 0, d / 2, .4, w, d, h)
    for a in np.linspace(-w / 2, w / 2, 7):
        g.kotak("merah", a, -.1, .4, .5, .5, h)
    g.kotak("merah", 0, -.1, h - .2, w + .4, .5, .5)
    g.kotak("terang", 0, -.06, .6, 6, .2, 3.6), g.kotak("kayutua", -6.5, -.06, 1.6, 3, .2, 2), g.kotak("kayutua", 6.5, -.06, 1.6, 3, .2, 2)
    g.atap("irimoya", w + 3, d + 3, 3.2, h + .3, y=d / 2, naik=.5, m="genteng")
    g.kotak("putih", 0, -1.1, h - 1.8, 8, .3, 1.6), g.tulis("稲荷駅", 0, -1.3, h - 1, 1.25, "hitam", tebal=.02)
    g.kotak("merah", 6, -1.1, h - 1.6, 4.4, .25, 1.1), g.tulis("シロセ線", 6, -1.25, h - 1.05, .7, "putih", tebal=.02)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 3, 4, 1100, (1, .75, .5)))


def sugi(x, y, s=1.0):
    """cemara jepang ramping untuk hutan gunung"""
    g = rakit.G(x, y, 0, s, "occ", (.7 * s, .6 * s))
    g.tiang("batang", 0, 0, -.3, .45, 4, .3, 8)
    for i, (z, r) in enumerate(((3, 2.5), (5.2, 2.1), (7.2, 1.6), (9, 1.1))):
        g.tiang("matsu", 0, 0, z, r, 2.6, .25, 10)
    g.selesai()


def fushimi():
    kota.bahan_kota()
    bahan("perunggu", "#8c8a80", .85, .12)
    rakit.TINGGI = tinggi
    t = Tanah("rumput")
    t.poli("tanah", [(4, 4), (30, 4), (32, 30), (8, 30)])                         # pelataran kuil batu
    t.poli("kerikil", [(28, 30), (72, 30), (72, 60), (28, 60)])                   # halaman kuil
    t.poli("batu", [(46, 34), (54, 34), (54, 105), (46, 105)])                    # sando
    t.jalan("batu", [(56, 36), (A[0], A[1] + 1), A, B, (B[0] + 2, -4)], 6.2)     # jalan setapak terowongan
    t.jalan("tanah", [(36, 33), (28, 26), (20, 18), (14, 8)], 3.4)                # setapak ke kuil batu
    t.poli("ubin", [(-5, 62), (105, 62), (105, 86), (-5, 86)], 0)
    t.poli("trotoar", [(-5, 86), (105, 86), (105, 105), (-5, 105)])
    t.poli("batu", [(20, 62), (80, 62), (80, 86), (20, 86)])
    t.bangun(4000)

    # gunung: hutan, terowongan Senbon Torii, kuil batu
    senbon(-3.4), senbon(3.4)
    papan_kayu(58, 39.5, "千本鳥居", .9)
    for x, y in ((10, 12), (20, 20), (26, 10)):
        kuil_batu(x, y, 1.3)
    for x, y in ((15, 17), (24, 24)):
        b.lentera(x, y, .8)
    for x, y in ((14.5, 22), (29, 29)):
        b.torii(x, y, .62)
    for y in np.arange(1, 34, 5.2):   # hutan gunung, kosong di jalur terowongan, aula, dan pelataran kuil batu
        for x in np.arange(1, 101, 6.4):
            x_, y_ = x + rng.uniform(-1.8, 1.8) + (y % 2) * 3, y + rng.uniform(-1.4, 1.4)
            u = (y_ - A[1]) / (B[1] - A[1])
            jalur = A[0] + (B[0] - A[0]) * u
            if abs(x_ - jalur) < 7.5 or (26 < x_ < 74 and y_ > 20) or (5 < x_ < 32 and 3 < y_ < 31):
                continue
            sugi(x_, y_, rng.uniform(.95, 1.15)) if rng.random() < .55 else b.pohon(x_, y_, pohon_musim("momiji" if rng.random() < .15 else "daun"), rng.uniform(.8, .95))
    for x, y in ((3, 8), (3, 26), (34, 8), (36, 18), (22, 1)):
        sugi(x, y, 1.05)
    # halaman: aula utama, gerbang Romon, rubah
    b.balai(50, 30.5, 26, 11, atap="hiwada", H=7, tiang="merah", dinding="putih", papan="伏見稲荷大社", s=.92)
    b.gerbang(50, 52, w=10, h=7, merah=True, atap="hiwada", s=.95, d=6, H=4.4, papan="楼門", tingkat=2)
    kitsune(42, 56, 1, "kunci"), kitsune(58, 56, -1, "tama")
    for x, y in ((40, 47), (60, 47), (38, 40), (62, 40)):
        b.lentera(x, y, .85)
    ema(35, 44), omikuji(66.5, 44)
    b.pohon(31, 36, pohon_musim("sakura"), .8), b.pohon(70, 54, pohon_musim("sakura"), .8)
    for x, y in ((24, 56), (77, 48), (28, 46)):
        b.matsu(x, y, .8)
    # jalan oleh-oleh: inari-zushi, kitsune udon, topeng rubah
    b.torii(50, 81, 1.35)
    b.machiya(29, 70, 18, 10, "#b8312f", "いなり寿司", "稲荷寿司", lantai=2)
    b.machiya(71, 70, 18, 10, "#c8842a", "きつねうどん", "うどん", lantai=2)
    b.machiya(9, 70, 15, 10, "#2f4f86", "お土産", "", lantai=1)
    b.machiya(91, 70, 15, 10, "#7a5230", "茶", "抹茶", lantai=1)
    b.kios(38, 79, "#c8342d", "kain", s=1), b.nobori(33, 78.5, "#c8342d", "きつね面")
    b.kios(62, 79, "#e8b740", "buah", s=1), b.nobori(67, 78.5, "#d8372c", "稲荷寿司")
    for x in (44, 56):
        b.lentera(x, 74, .9), b.lentera(x, 64, .9)
    b.nobori(44.5, 85, "#d8372c", "伏見稲荷"), b.nobori(55.5, 85, "#d8372c", "商売繁盛")
    # stasiun dan depan
    stasiun_inari(14, 86)
    kota.mesin_minum(29, 89, "tomat")
    for x, y, j in ((96, 96, "sakura"), (70, 97, "daun"), (2, 58, "sakura"), (98, 58, "daun")):
        b.pohon(x, y, pohon_musim(j), .72)
    for x, y in ((40, 96), (60, 96), (84, 93)):
        b.semak(x, y, .85, "azalea")
    kota.lampu_taman(((4, 88), (38, 88), (62, 88), (90, 88)))
    for x, y, z, p in ((50, 33, 9, 1800), (50, 54, 9, 1300), (29, 74, 5, 800), (71, 74, 5, 800), (50, 82, 8, 900), (12, 22, HG, 600), (24, 14, HG + 2, 500)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y, z + rakit.tinggi(x, y), p, (1, .62, .34)))
    for t_ in np.linspace(.08, .92, 6):   # terowongan torii bercahaya
        x, y = A[0] + (B[0] - A[0]) * t_, A[1] + (B[1] - A[1]) * t_
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y - 2, rakit.tinggi(x, y) + 4, 700, (1, .6, .32)))
