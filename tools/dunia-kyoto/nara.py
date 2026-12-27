"""Taman Nara & Tōdaiji (奈良公園・東大寺): rusa berkeliaran di rumput, jalan batu berlentera menuju gerbang kayu Nandaimon (南大門),
koridor merah dengan gerbang tengah, aula raksasa Daibutsuden (大仏殿) beratap ganda dengan hiasan emas dan lentera perunggu segi delapan,
kolam Kagami-ike di depan koridor, pagoda lima tingkat Kōfukuji (興福寺) di sisi kiri, dan lapak senbei rusa (鹿せんべい).

Denah dipadatkan: Kōfukuji aslinya beberapa ratus meter di barat daya taman; di sini di kiri tengah supaya muat satu layar.
Halte bus di kiri bawah (16, 90). Tanpa logo asli."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, kain, rng
from sendagi import cakram, pohon_musim


def daibutsuden(x, y, s=1.0):
    """aula Buddha Agung: kayu cokelat, dinding putih, atap bawah (mokoshi), jendela lengkung di tengah, atap limas besar bertanduk emas"""
    g = rakit.G(x, y, 0, s)
    w, d = 44, 22
    g.kotak("batumuda", 0, d / 2, 0, w + 7, d + 7, 1.4)
    for i in range(4):   # tangga depan
        g.kotak("batumuda", 0, -3.5 - i * .7, 0, 12, .8, 1.4 - i * .35)
    z = 1.4
    g.kotak("plester", 0, d / 2, z, w - 2, d - 2, 6.4)
    for a in np.linspace(-w / 2 + 1, w / 2 - 1, 11):
        g.kotak("kayu", a, 0, z, .8, .8, 6.6)
    for a, c in zip(np.linspace(-w / 2 + 1, w / 2 - 1, 11)[:-1], np.linspace(-w / 2 + 1, w / 2 - 1, 11)[1:]):
        g.kotak("kayu", (a + c) / 2, -.05, z + 4.4, c - a, .3, .4)
        if abs((a + c) / 2) < 3:
            g.kotak("kayutua", (a + c) / 2, -.1, z, c - a - 1, .2, 5)   # pintu kayu besar
        else:
            for q in np.linspace(a + .9, c - .9, 6):
                g.kotak("kayu", q, -.1, z + 1.4, .16, .14, 2.8)
    z += 6.6
    g.atap("limas", w + 4, d + 4, 2.4, z, y=d / 2, m="genteng", naik=.4, lekuk=.4, rusuk=.7, tebal=.45)
    z += 1.8
    g.kotak("plester", 0, d / 2, z, w - 7, d - 7, 5.2)
    for a in np.linspace(-w / 2 + 3.5, w / 2 - 3.5, 9):
        g.kotak("kayu", a, 3.4, z, .6, .6, 5.4)
    g.kotak("kayu", 0, 3.3, z + 4.6, w - 7, .5, .6), g.kotak("kayu", 0, 3.3, z + 1.8, w - 7, .4, .4)
    # karahafu: atap lengkung kecil di depan jendela tengah
    v, f = [], []
    for k, t in enumerate(np.linspace(-1, 1, 17)):
        zz = z + 3.4 + 1.6 * math.cos(t * math.pi / 2) ** 1.4 - .4 * abs(t) ** 3
        v += [(t * 6, -1.2, zz), (t * 6, 3.6, zz + .4)]
    f = [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(16)]
    g.mesh("genteng", v, f), g.mesh("genteng", [(p[0], p[1], p[2] - .35) for p in v], [q[::-1] for q in f])
    g.kotak("kayu", 0, 3.25, z + .4, 9.4, .3, 3), g.kotak("kayutua", 0, 3.18, z + .9, 5, .2, 2.2), g.kotak("emas", 0, 3.1, z + 2.9, 2.6, .1, .2)
    z += 5.4
    W, D, H = w + 2, d + 1, 9.5
    g.atap("limas", W, D, H, z, y=d / 2, m="genteng", naik=.9, lekuk=.45, rusuk=.8, tebal=.6)
    u = W / 2 - D / 2   # ujung bubungan: tanduk emas (shibi)
    for sx in (-1, 1):
        g.tabung("emas", [(sx * u, d / 2, z + H + .4), (sx * (u + .4), d / 2, z + H + 2.2), (sx * (u - .3), d / 2, z + H + 3.6), (sx * (u - 1.2), d / 2, z + H + 3.4)], [.9, .8, .55, .2], 10)
    g.selesai()
    X, Y = dunia(x, y)
    for a, zz, p in ((-16, 8, 1600), (16, 8, 1600), (0, 6, 1700), (0, 16, 1200)):
        rakit.LAMPU.append((X + a * s, Y - 6, zz * s, p, (1, .72, .42)))


def lentera_delapan(x, y):
    """lentera perunggu segi delapan di depan aula"""
    g = rakit.G(x, y, 0, 1.25, "occ", (.9, .7))
    g.tiang("batumuda", 0, 0, 0, 1.4, .6, 1.2, 8), g.tiang("perunggu", 0, 0, .6, .38, 3.2, .32, 8), g.tiang("perunggu", 0, 0, 3.8, 1, .4, 1.1, 8)
    g.tiang("perunggu", 0, 0, 4.2, .95, 2.2, n=8), g.tiang("lampionk", 0, 0, 4.4, .82, 1.8, n=8)
    g.tiang("perunggu", 0, 0, 6.4, 1.7, 1, .3, 8), g.gumpal("perunggu", 0, 0, 7.6, .4, 1.4, 0, 6)
    g.selesai()


def kairo(x0, x1, y, celah=None):
    """koridor beratap: tiang merah, dinding putih berjendela kisi hijau, atap genteng"""
    xc = (x0 + x1) / 2
    g = rakit.G(xc, y)
    X0, X1 = dunia(x0, y)[0] - dunia(xc, y)[0], dunia(x1, y)[0] - dunia(xc, y)[0]
    L = X1 - X0
    g.kotak("batumuda", (X0 + X1) / 2, 1.5, 0, L, 4.4, .5)
    g.kotak("plester", (X0 + X1) / 2, 2.6, .5, L, .5, 3.8)
    for a in np.arange(X0 + .3, X1, 2.6):
        g.tiang("merah", a, 0, .5, .26, 3.8), g.tiang("merah", a, 2.6, .5, .26, 3.8)
        g.kotak("hijautoko", a + 1.3, 2.32, 1.6, 1.4, .1, 1.4)
    g.kotak("merah", (X0 + X1) / 2, 0, 3.8, L, .35, .45)
    g.atap("pelana", L + 1.2, 5.6, 1.5, 4.3, x=(X0 + X1) / 2, y=1.3, m="genteng", naik=0, rusuk=.7, tebal=.3)
    g.selesai()


def pagoda_kofukuji(x, y, s=1.0):
    """pagoda lima tingkat kayu tua dan plester putih"""
    g = rakit.G(x, y, 0, s)
    c = 5
    g.kotak("batumuda", 0, c, 0, 12.4, 12.4, 1.2)
    z = 1.2
    for i in range(5):
        w = 7.6 - i * .78
        h = 3.7 if i == 0 else 2.6
        g.kotak("putih", 0, c, z, w - .3, w - .3, h)
        for a in np.linspace(-w / 2, w / 2, 4):
            g.tiang("kayutua", a, c - w / 2, z, .24, h)
        g.kotak("kayutua", 0, c - w / 2 - .02, z, w / 3 - .3, .2, h - .5)
        for zz in (z, z + h - .35):
            g.kotak("kayu", 0, c, zz, w + .5, w + .5, .32)
        if i:
            g.kotak("kayu", 0, c, z - .1, w + 1.7, w + 1.7, .2)
        g.atap("limas", w + 6.2, w + 6.2, 2.4 if i < 4 else 3.4, z + h, y=c, naik=1.0, rusuk=.7, tebal=.45)
        z += h + 1.75
    z += 1.7
    g.tiang("perunggu", 0, c, z - .5, .2, 6.4)
    for k in range(7):
        g.tiang("perunggu", 0, c, z + .9 + k * .56, .72 - k * .05, .16, n=14)
    g.gumpal("perunggu", 0, c, z + 6, .42, 1.2, 0, 6)
    g.selesai()
    X, Y = dunia(x, y)
    for zz in (8, 18):
        rakit.LAMPU.append((X, Y - 5, zz * s, 900, (1, .66, .36)))


def rusa(g, X, Y, yaw, pose="berdiri", s=1.0):
    """rusa sika Nara di koordinat lokal grup; pose: berdiri | makan | rebah"""
    c, n = math.cos(yaw), math.sin(yaw)
    P = lambda a, q, z: (X + (a * c - q * n) * s, Y + (a * n + q * c) * s, z * s)
    zb = 2.2 if pose != "rebah" else .7
    g.tabung("rusa", [P(-1.3, 0, zb), P(0, 0, zb + .1), P(1.2, 0, zb + .15)], [.55 * s, .68 * s, .6 * s], 9)
    if pose != "rebah":
        for a in (-1, .95):
            for q in (-.3, .3):
                g.tabung("rusa", [P(a, q, zb - .1), P(a, q, .9), P(a + .05, q, 0)], [.17 * s, .12 * s, .08 * s], 5)
    else:
        for q in (-.4, .4):
            g.tabung("rusa", [P(.9, q, .4), P(1.6, q, .2)], .14 * s, 5)
    leher = (P(1.3, 0, zb + .3), P(1.9, 0, zb + 1.2)) if pose != "makan" else (P(1.3, 0, zb + .1), P(2, 0, .9))
    g.tabung("rusa", list(leher), [.33 * s, .26 * s], 7)
    hx, hz = (2.15, zb + 1.5) if pose != "makan" else (2.25, .55)
    g.gumpal("rusa", *P(hx, 0, hz)[:2], P(0, 0, hz)[2], .38 * s, .9, .05, 7)
    g.tabung("rusa", [P(hx + .1, 0, hz - .05), P(hx + .65, 0, hz - .2)], [.22 * s, .12 * s], 6)
    g.gumpal("hitam", *P(hx + .7, 0, hz - .2)[:2], P(0, 0, hz - .2)[2], .08 * s, 1, 0, 4)
    for q in (-1, 1):
        g.tabung("rusa", [P(hx - .1, q * .2, hz + .25), P(hx - .25, q * .55, hz + .45)], [.13 * s, .03 * s], 4)
    g.gumpal("putih", *P(-1.4, 0, zb + .15)[:2], P(0, 0, zb + .15)[2], .22 * s, 1, 0, 5)   # ekor putih
    for k in range(5):   # bintik putih di punggung
        g.gumpal("putih", *P(-1 + k * .5, (-1) ** k * .3, zb + .5)[:2], P(0, 0, zb + .5)[2], .09 * s, .6, 0, 4)


def kawanan(titik):
    """sekelompok rusa (satu grup hias). titik: (x, y, arah derajat, pose)"""
    x0, y0 = titik[0][0], titik[0][1]
    g = rakit.G(x0, y0, kelas="hias")
    O = dunia(x0, y0)
    for x, y, a, p in titik:
        X, Y = dunia(x, y)
        rusa(g, X - O[0], Y - O[1], math.radians(a), p, rng.uniform(1.15, 1.3))
    g.selesai()


def lapak_senbei(x, y):
    """lapak kecil penjual kerupuk rusa: tumpukan senbei diikat kertas, papan 鹿せんべい"""
    g = rakit.G(x, y, 0, 1.05, "occ", (2, 1.1))
    g.kotak("kayu", 0, 1, 0, 5.4, 2.4, 2.6), g.kotak("kayumuda", 0, 1, 2.6, 5.8, 2.8, .25)
    for i in range(5):
        for k in range(4):
            cakram(g, "senbei", -2 + i * 1, .2 + (k % 2) * .9, 2.9 + k * .24, .42, .1, 12)
        g.kotak("putih", -2 + i, .2, 3.1, .2, .1, .5)
    g.kotak("putih", 0, -.25, .9, 4.4, .1, 1.2), g.tulis("鹿せんべい", 0, -.35, 1.5, .72, "merah", tebal=.02)
    for a in (-2.6, 2.6):
        g.tiang("kayutua", a, 2.1, 0, .14, 6)
    g.kotak(kain("#2f6b45"), 0, 1, 5.9, 6.4, 3.6, .2)
    g.selesai()


def nara():
    kota.bahan_kota()
    bahan("rusa", "#b8804f", .9, .15, .8), bahan("perunggu", "#5f5a48", .5, .1, logam=.3), bahan("senbei", "#d8b278", .9, .1)
    t = Tanah("rumput")
    t.poli("kerikil", [(14, 4), (86, 4), (86, 43), (14, 43)])                     # halaman aula
    t.poli("batu", [(46, 8), (54, 8), (54, 105), (46, 105)])                      # jalan batu utama
    t.elips("air", 31, 55, 11, 4.2), t.elips("air", 69, 55.5, 9, 3.6)             # kolam Kagami-ike
    t.jalan("tanah", [(46, 79), (30, 76), (18, 76)], 3.4)                          # setapak ke pagoda
    t.poli("kerikil", [(4, 64), (24, 64), (24, 76), (4, 76)])
    t.poli("trotoar", [(-5, 86), (105, 86), (105, 105), (-5, 105)])
    t.bangun(5000)

    # Tōdaiji: aula, lentera perunggu, koridor, gerbang tengah
    daibutsuden(50, 34, 1.0)
    lentera_delapan(50, 40)
    kairo(10, 45, 46), kairo(55, 90, 46)
    b.gerbang(50, 46.5, w=7, h=5.6, merah=True, atap="genteng", s=.85, d=4, H=3.4, papan="中門")
    # gerbang Nandaimon
    b.gerbang(50, 71, w=12, h=8, merah=False, atap="genteng", s=1.3, d=7, H=5, papan="東大寺", tingkat=2)
    for y in (52, 58, 76, 81, 86):
        for x in (44, 56):
            b.lentera(x, y, .82)
    # Kōfukuji
    pagoda_kofukuji(14, 71, 1.05)
    # pohon: sakura, pinus, hutan di tepi
    for x, y, j in ((5, 10, "daun"), (8, 24, "sakura"), (4, 40, "daun"), (95, 10, "daun"), (92, 24, "sakura"), (97, 40, "daun"), (8, 52, "sakura"), (92, 52, "sakura"),
                    (26, 63, "sakura"), (76, 64, "daun"), (32, 84, "sakura"), (68, 85, "sakura"), (88, 72, "daun"), (98, 64, "sakura"), (3, 84, "daun")):
        b.pohon(x, y, pohon_musim(j), .82)
    for x, y in ((40, 64), (60, 64), (84, 82), (20, 55), (80, 53), (20, 22), (80, 22), (24, 36), (76, 36)):
        b.matsu(x, y, .82)
    # lapak senbei
    lapak_senbei(38, 79), lapak_senbei(62, 79)
    b.nobori(34, 78.5, "#2f6b45", "鹿せんべい"), b.nobori(66, 78.5, "#2f6b45", "鹿せんべい")
    # rusa berkeliaran
    kawanan([(28, 68, 20, "makan"), (33, 71, 160, "berdiri"), (24, 63, -30, "rebah")])
    kawanan([(70, 68, 200, "berdiri"), (76, 71, -20, "makan"), (66, 72, 10, "rebah"), (82, 67, 170, "berdiri")])
    kawanan([(40, 84, 30, "berdiri"), (36, 88, 200, "makan"), (58, 85, 160, "berdiri"), (61, 88.5, -10, "makan"), (44, 81, 90, "berdiri")])
    kawanan([(14, 82, 0, "rebah"), (20, 85, 140, "makan"), (78, 87, 30, "rebah"), (88, 84, 190, "berdiri"), (74, 80, 0, "makan")])
    kawanan([(30, 49, 0, "makan"), (70, 50, 180, "berdiri"), (22, 38, 20, "berdiri"), (80, 38, 160, "makan")])
    kawanan([(30, 91, 10, "berdiri"), (60, 93, 170, "makan"), (82, 92, 0, "rebah")])
    # depan: halte
    kota.SKALA = 1.25
    kota.halte(16, 90, .85, tujuan="東大寺大仏殿・春日大社")
    kota.SKALA = 1.0
    for x, y in ((40, 97), (70, 97), (92, 95)):
        b.semak(x, y, .85, "azalea")
    b.pohon(96, 98, pohon_musim("sakura"), .7), b.pohon(4, 98, pohon_musim("daun"), .7)
    kota.lampu_taman(((4, 88), (40, 88), (60, 88), (96, 88)))
    for x, y, z, p in ((50, 73, 9, 1400), (50, 49, 6, 900), (38, 82, 4, 600), (62, 82, 4, 600), (50, 42, 6, 800)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y - 2, z, p, (1, .7, .4)))
