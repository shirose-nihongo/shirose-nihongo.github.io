"""Render peta: python peta.py <folder-keluaran> <kota|pasar|pelabuhan|sekolah|sendagi|sudou> [sampel] [skala]"""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import benda as b
import rakit as r
import ruang
from rakit import G, Tanah, kain, rng
from sendagi import sendagi, sudou


def tepi_hutan(titik, jenis=("daun", "matsu", "daun")):
    for x, y in titik:
        k = jenis[int(rng.integers(len(jenis)))]
        s = rng.uniform(.95, 1.25)
        b.matsu(x, y, s) if k == "matsu" else b.pohon(x, y, k, s)


def kota():
    t = Tanah()
    t.poli("air", [(-5, 76), (8, 78), (20, 80.5), (31, 85), (40, 91), (46, 105), (31, 105), (28, 98), (20, 92), (8, 89), (-5, 87)])
    t.jalan("batu", [(12, 55.5), (30, 55.5), (50, 55.5), (70, 55.5), (88, 55.5), (104, 55.5)], 5.2)
    t.jalan("batu", [(29.5, 26), (29.5, 55), (28.5, 66), (22, 74), (15, 79), (15, 82)], 4)
    t.jalan("batu", [(70.5, 26), (70.5, 55), (70.5, 76), (74, 88), (80, 104)], 4)
    for y in (27.5, 77):
        t.jalan("batu", [(84, y), (77, y), (70.5, y)], 3)
    t.jalan("batu", [(16, 27.5), (24, 27.5), (29.5, 27.5)], 3), t.jalan("batu", [(17, 76), (22, 75)], 3)
    t.jalan("tanah", [(15, 92), (14.5, 97), (14, 106)], 5)
    t.poli("ubin", [(46.4, 33), (53.6, 33), (53.6, 56), (46.4, 56)])
    t.elips("ubin", 50, 55.5, 10.5, 12)
    t.poli("kerikil", [(32, 7), (68, 7), (68, 35), (32, 35)])
    t.poli("ubin", [(47.4, 26), (52.6, 26), (52.6, 36), (47.4, 36)])
    t.jalan("ubin", [(54.5, 88), (54.5, 96), (62, 97), (72, 95), (77, 94)], 3.4)
    t.poli("kerikil", [(47, 74), (69, 74), (69, 92), (47, 92)])
    t.poli("ubin", [(52.8, 86), (56.2, 86), (56.2, 96), (52.8, 96)])
    t.bangun()
    # istana (gosho) + tembok keliling + gerbang
    b.tembok(32, 7, 68, 7), b.tembok(32, 36, 32, 7), b.tembok(68, 36, 68, 7)
    b.tembok(32, 36, 45.6, 36), b.tembok(54.4, 36, 68, 36)
    b.gerbang(50, 36, 9.4, 7.2, atap="hiwada", H=4.2)
    b.balai(50, 24.5, 30, 12, atap="hiwada", H=7.5, tiang="merah", papan="御所")
    b.balai(36.8, 22, 9, 7, atap="hiwada", H=4.4, tiang="merah", s=.8, karahafu=False)
    b.balai(63.2, 22, 9, 7, atap="hiwada", H=4.4, tiang="merah", s=.8, karahafu=False)
    b.pohon(40, 32.5, "sakura", .72), b.pohon(60, 32.5, "ginkgo", .72), b.matsu(35, 33, .7), b.matsu(65, 33, .7)
    # barisan machiya kiri & kanan
    b.balai(16, 24.5, 20, 10, H=5.8, papan="道場", s=.86, dinding="plester")
    b.machiya(5.6, 49.5, 12, 10, "#7a5230", lantai=2)
    b.machiya(17.5, 49.5, 19, 10.5, "#7b3f8f", "呉服", "呉服屋")
    b.machiya(16.5, 73, 18, 10, "#fff3e0", "", "髪結")
    b.machiya(5.2, 72.2, 11, 9.5, "#2f5d50")
    b.machiya(82, 24.5, 19, 10.5, "#23456b", "書", "図書館", lampu="lampionk")
    b.machiya(94.3, 24.5, 12, 10, "#8a3b2f")
    b.balai(84, 48.5, 21, 10, H=6, papan="学問所", s=.86, dinding="plester")
    b.machiya(82.5, 74, 19, 10.5, "#c2452d", "遊", "遊技場")
    b.machiya(95, 74, 12, 10, "#2c5aa0")
    # kuil hafalan: aula, pagoda, torii
    b.balai(54.5, 86, 15, 9, H=5.4, tiang="merah", papan="神社", s=.8)
    b.pagoda(64.3, 88, s=.8)
    b.torii(54.5, 93.5, .86)
    for x in (50.5, 58.6):
        b.lentera(x, 91.5, .8)
    b.pohon(47.6, 80, "momiji", .85), b.pohon(69.5, 82, "sakura", .8), b.pohon(47.5, 92, "sakura", .8)
    b.jembatan(15, 92.5, 9, 20.5, 2.2)
    # plaza: lentera besar, bangku teh, sakura
    b.lentera(50, 57, 1.35)
    for x, y in ((40.5, 47), (59.5, 47), (40, 69), (60.3, 69), (34, 47), (66, 47)):
        b.pohon(x, y, "sakura", rng.uniform(.82, .98))
    b.payung(36.8, 65.5), b.payung(64.4, 65.5)
    for x, y in ((45, 39.5), (55, 39.5), (34, 51), (66, 51), (34, 61), (66, 61), (26.7, 60.5), (73.5, 51)):
        b.lentera(x, y, .82)
    tepi_hutan([(2, 5), (7, 3), (26.5, 6), (28.5, 14), (72, 6), (73, 15), (98, 5), (3, 16), (1.5, 26), (98.6, 33), (28, 3), (73, 24)], ("daun", "matsu", "sakura"))
    for x, y, m in ((2, 99, "daun"), (6.5, 96, "sakura"), (24, 99.5, "sakura"), (36, 82, "sakura"), (42, 87, "matsu"), (92, 88, "sakura"), (97.5, 97, "daun"), (87, 97, "matsu"),
                    (95, 58.8 + 6, "sakura"), (26, 90 + 9, "daun"), (68, 100, "sakura"), (33, 76, "matsu"), (24.6, 41, "matsu"), (75.6, 40, "sakura"), (1.5, 58.5, "sakura"), (98.5, 47, "matsu")):
        b.matsu(x, y, .9) if m == "matsu" else b.pohon(x, y, m, .9)
    for x, y in ((8.5, 93.5), (22, 96), (39, 79), (36, 72), (62, 73), (90, 83), (77.5, 62), (24, 32), (76, 33)):
        b.semak(x, y, .85, "sakura" if x > 30 else "bungak")
    for x, y in ((10, 77.2), (25, 79.5), (34.5, 98), (3, 91.5)):
        b.batu(x, y, .9)
    b.gerobak(39.5, 60.5), b.peti(73.8, 28, .7, 2), b.peti(9.6, 53, .7, 1), b.peti(91, 77.5, .7, 0)


def pasar():
    t = Tanah()
    t.poli("lumpur", [(-3, -3), (18, -3), (17, 20), (-3, 24)]), t.poli("lumpur", [(-3, 80), (15.5, 83), (17, 104), (-3, 104)])
    for q in ([(-3, -3), (8, -3), (7.6, 9), (-3, 10)], [(8.7, -3), (17, -3), (16.4, 8), (8.4, 9)], [(-3, 11.5), (7.6, 10.5), (7.4, 21), (-3, 22.5)], [(8.4, 10.5), (16.3, 9.6), (16, 18.7), (8.2, 20.6)],
              [(-3, 81.5), (6.6, 83), (7, 92), (-3, 91)], [(7.6, 83.2), (14.6, 84.3), (15.3, 93), (8, 92.2)], [(-3, 92.6), (7, 93.5), (7.4, 104), (-3, 104)], [(8, 93.8), (15.5, 94.6), (16.2, 104), (8.4, 104)]):
        t.poli("air", q, 120)
    t.jalan("tanah", [(-4, 50.5), (15, 50.5), (30, 51), (50, 52), (68, 51), (76, 46)], 7)
    t.elips("tanah", 50, 52, 19, 15)
    t.jalan("tanah", [(24, 34), (25, 42), (28, 50)], 4), t.jalan("tanah", [(56, 29), (54, 38), (51, 46)], 4.4)
    t.jalan("tanah", [(27, 52), (26, 66), (25, 76), (30, 92), (52, 94), (54, 80), (51, 60)], 4.4)
    t.jalan("tanah", [(12, 73), (20, 73), (25, 74)], 3.4), t.jalan("tanah", [(62, 58), (67, 66), (74, 71)], 3.6)
    t.jalan("tanah", [(30, 92), (31, 105)], 4), t.jalan("tanah", [(52, 92), (52, 105)], 4)
    t.poli("gelap", [(72, -4), (104, -4), (104, 36), (90, 38), (82, 34), (76, 24)])
    t.jalan("batu", [(70, 50), (76, 45), (82, 36), (88, 27), (88, 20)], 5.4)
    t.elips("air", 82, 82, 12.5, 13)
    t.bangun(8000)
    # padi
    g = G(50, 50, kelas="hias")
    for x0, x1, y0, y1 in ((-1, 7.2, 0, 9), (9, 16, 0, 7.8), (-1, 7, 12.5, 20), (8.8, 15.8, 11, 18.5), (-1, 6.4, 83.5, 90), (8.2, 14.4, 85, 91.6), (-1, 6.8, 94.5, 101), (8.6, 15.4, 95.6, 101)):
        for x in np.arange(x0, x1, .72):
            for y in np.arange(y0, y1, 1.35):
                X, Y = r.dunia(x + rng.uniform(-.08, .08), y)
                for k in range(5):
                    a = k * 1.26
                    g.mesh("daunm", [(X - .08, Y, -1), (X + .08, Y, -1), (X + math.cos(a) * .4, Y + math.sin(a) * .4, .75)], [(0, 1, 2)])
    g.selesai()
    b.rumah_jerami(24, 29)
    b.pagar(12, 41, 21, 41), b.pagar(12, 30, 12, 41)
    k = G(16.5, 38, kelas="occ", jari=(3.4, 2))
    for i in range(3):
        k.kotak("tanahgelap", 0, i * 1.9, 0, 9, 1.1, .4)
        for j in range(7):
            k.gumpal("sayur", -3.9 + j * 1.3, i * 1.9, .6, .5, .8, .1, 5)
    k.selesai()
    # onsen
    b.balai(58, 24, 18, 10, H=6, papan="湯", s=.88, dinding="plester")
    k = G(43.5, 24)
    k.tiang("airpanas", 0, 3.4, .25, 5, .15, n=26)
    for i in range(19):
        a = i / 19 * 2 * math.pi
        k.gumpal("batu", math.cos(a) * 5.4, 3.4 + math.sin(a) * 4.9, .4, rng.uniform(.9, 1.35), .8, .15, 7)
    k.tabung("bambu", [(-6, 7, 2.4), (-3, 5, 1.8)], .3), k.tiang("bambu", -5.4, 6.6, 0, .26, 2.8)
    k.selesai()
    b.pagar(36, 12, 49, 12), b.pagar(36, 27, 36, 12)
    for x in (35, 38.5, 42, 46):
        b.bambu(x, 10, 10)
    # toko
    b.machiya(12, 70, 19, 10.5, "#23456b", "本", "本屋", lampu="lampionk", yaw=7)
    b.machiya(30, 89, 19, 10.5, "#2f7a5a", "万", "万屋", yaw=-5)
    b.machiya(52, 90, 18, 10, "#c2342d", "ラーメン", "", lantai=1, yaw=6)
    # pasar: dua baris lapak mengapit jalan
    for x, y, w, isi in ((37, 42.5, "#c8402f", "sayur"), (45.2, 41, "#e08a2a", "buah"), (58.6, 41, "#2f7d5b", "gerabah"), (66.4, 42.5, "#7b3f8f", "kain"),
                         (36.4, 66.5, "#2c5aa0", "ikan"), (44.6, 68.5, "#e08a2a", "sayur"), (59, 68.5, "#c8402f", "buah")):
        b.kios(x, y, w, isi, yaw=(50 - x) * .55, s=1.12)
    b.sumur(50.5, 53.5)
    b.nobori(32, 43, "#c8402f", "市場"), b.nobori(70.8, 44, "#2c5aa0", "安い"), b.nobori(43.8, 92, "#c2342d", "うまい"), b.nobori(40.6, 71, "#2f7d5b", "野菜")
    b.gerobak(33, 58.5), b.peti(56.6, 57, .7, 1), b.peti(41, 47.5, .65, 0), b.peti(63, 46.5, .65, 2), b.peti(20.4, 73.5, .7, 0), b.peti(39.6, 91.5, .7, 1)
    b.bangku(58.5, 93.8), b.payung(64.6, 95)
    # gerbang oni (Rashomon) di tebing gelap
    for x, y, s in ((74, 9, 3), (78, 14, 2.6), (98.5, 22, 3.4), (99, 33, 2.6), (75.5, 19, 2), (81, 3, 3.2), (95, 4, 3.6), (100, 11, 3)):
        g = G(x, y)
        g.gumpal("batugelap", 0, 0, 1.4, 2.1 * s, 1.15, .22, 10)
        g.selesai()
    b.gerbang(88, 20, 13, 7.6, merah=True, H=5, papan="羅生門", tingkat=2, s=.92)
    for x in (81.6, 94.4):
        g = G(x, 24, kelas="occ", jari=(1.1, .9))
        g.tiang("besi", 0, 0, 0, .2, 3), g.tiang("besi", 0, 0, 3, .6, .8, 1.1)
        for k in range(5):
            g.gumpal("apioni", rng.uniform(-.4, .4), rng.uniform(-.3, .3), 4 + k * .4, .62 - k * .1, 1.3, .2, 6)
        g.selesai()
    b.torii(80.5, 39.5, .8), b.torii(85, 32.5, .8)
    b.lentera(72.5, 43, .85), b.lentera(80, 47, .85)
    # kolam pancing + dermaga + gubuk
    g = G(74.5, 81, kelas="lantai")
    for i in range(21):
        g.kotak("papan", 0, i * .82 - 3, .35, 5.2, .74, .25)
    for a in (-2.6, 2.6):
        for q in (-3, 4, 11):
            g.tiang("kayu", a, q, -2, .3, 3.4)
    g.selesai()
    b.machiya(90, 96, 11, 8, "#7a5230", "釣", "", lantai=1, atap="jerami", s=.85)
    g = G(82, 82, kelas="hias")
    for _ in range(11):
        x, y = rng.uniform(-10, 15), rng.uniform(-9, 9)
        g.tiang("daun", x, y, -.7, rng.uniform(.7, 1.1), .06, n=12)
        if rng.random() < .5:
            g.gumpal("bunga", x, y, -.45, .34, .8, .2, 5)
    g.selesai()
    for x, y, m, s in ((31.5, 20, "sakura", 1), (12.5, 25.5, "sakura", .95), (34.5, 32, "momiji", .9), (68.5, 23, "ginkgo", 1), (68, 12, "daun", 1), (22, 9, "daun", 1), (29, 6, "daunm", 1),
                       (92, 50, "sakura", 1.1), (97.5, 45, "daun", 1.1), (97, 58, "momiji", 1.1), (90.5, 62, "ginkgo", .95), (98, 71, "daun", 1), (69, 98, "momiji", 1), (66.5, 80, "sakura", 1), (40.5, 80, "sakura", .95),
                       (3, 45, "matsu", .9), (2.5, 72, "sakura", .9), (20.5, 97, "sakura", .9), (98, 90, "matsu", .9), (6, 32, "ginkgo", 1), (2, 37, "daun", 1), (72.5, 60, "matsu", .9)):
        b.matsu(x, y, s) if m == "matsu" else b.pohon(x, y, m, s)
    for x, y in ((8, 44.5), (19, 58.5), (66, 56.5), (84, 56), (76.5, 65), (92, 68), (43, 98), (63, 86), (47.5, 32), (88, 47), (30, 73)):
        b.semak(x, y, .85, "sakura" if x > 40 else "bungak")
    for x, y in ((69.5, 74), (86.5, 69.3), (94.3, 79), (71, 91)):
        b.batu(x, y, .95)
    for x in (71.5, 79.5):
        b.bambu(x, 97 if x > 75 else 71.5, 4, .42)


WARNA_KAPAL = ["#d8372c", "#a51d2d", "#ee6f22", "#f0902a", "#ecc62e", "#f3d62c", "#7fb92f", "#2f8f45", "#1e6b4a", "#3fae92",
               "#35b9bd", "#66a9de", "#2c5bb8", "#2b3f92", "#7a3fae", "#b445b4", "#ec7fae", "#d8372c", "#2f6fc0", "#e0b52a"]


def pelabuhan():
    t = Tanah("ubin")
    t.poli("air", [(-5, -5), (105, -5), (105, 59.2), (60, 59.2), (56, 57.6), (44, 57.6), (40, 59.2), (-5, 59.2)])
    t.poli("batu", [(45.4, 56), (54.6, 56), (54.6, 104), (45.4, 104)])
    t.poli("kerikil", [(-3, 80), (9, 80), (15, 104), (-3, 104)]), t.poli("kerikil", [(91, 80), (103, 80), (103, 104), (85, 104)])
    t.bangun()
    # dermaga lurus: garis tengah y=48 seperti KAPAL di dunia.js
    g = G(50, 52.2, kelas="lantai")
    p = 8.6 * .9 / r.SIN
    for i in range(230):
        g.kotak("papan", -86 + i * .75, p / 2, .55, .68, p, .35)
    for yy in (0, p):
        g.kotak("kayutua", 0, yy, .2, 175, .5, .75)
        for i in range(34):
            g.tiang("kayu", -82.5 + i * 5, yy, -2.6, .42, 4.6 if yy == 0 else 4)
    g.selesai()
    for x, w in ((17, 11.5), (50, 11.5), (83, 11.5)):   # titian ke daratan
        b.jembatan(x, 61.2, w, 12.4, .5, merah=x == 50)
    for i in range(19):   # jeti di antara kapal
        x = (50 + i * 65.5 + 32.7) / 13.44
        if i % 2 == 0:
            g = G(x, 43.6, kelas="hias")
            for j in range(9):
                g.kotak("papan", 0, j * .8 + .4, .45, 1.9, .72, .28)
            for a in (-1, 1):
                g.tiang("kayu", a, 7.2, -2, .26, 3.8)
            g.selesai()
    for i, w in enumerate(WARNA_KAPAL):
        b.kapal((50 + i * 65.5) / 13.44, 41.8, w, garis=i >= 17, yaw=rng.uniform(-4, 4))
    # laut: pulau-pulau kecil & torii laut
    for x, y, s in ((8, 8, 3.4), (91, 9, 3.8), (29, 6, 2.2), (72, 5, 2)):
        g = G(x, y, kelas="hias", z=-1)
        g.gumpal("tanahgelap", 0, 0, 0, 2.7 * s, .28, .16, 12), g.gumpal("rumput", 0, .3, .6, 2.4 * s, .42, .14, 12)
        g.selesai()
        for _ in range(int(s * 1.6)):
            b.matsu(x + rng.uniform(-1, 1) * s * .75, y + rng.uniform(-.6, .6) * s * .7 - 1.4, .62)
    b.torii(50, 17, 1.35), b.batu(42, 18, 1.1), b.batu(58.5, 13.5, .9)
    for x, y, w in ((20, 16, "#fff6e6"), (80, 17, "#fff6e6"), (62.5, 8, "#e9dcc0")):
        b.kapal(x, y, w, s=.62, yaw=60 if x < 50 else -70)
    # gudang kura, kios, barang
    b.kura(5, 77, 16, 11, papan="蔵"), b.kura(95, 77, 16, 11, papan="港")
    b.kios(15.5, 72, "#e08a2a", "ikan", s=.9), b.kios(84.5, 72, "#2c5aa0", "ikan", s=.9)
    b.kios(8, 90, "#2f7d5b", "gerabah", s=.9), b.kios(92, 90, "#c8402f", "kain", s=.9)
    for x, y, s, j in ((23.5, 65.5, 1, 0), (28, 65, .9, 2), (73, 65, 1, 1), (77.5, 66, .9, 0), (24, 93, .9, 2), (29.5, 93, .9, 0), (71, 93, .9, 1), (76, 93, .9, 2)):
        b.peti(x, y, s, j)
    b.gerobak(20, 82), b.gerobak(79, 83)
    for x, y in ((43.6, 62), (56.4, 62), (37, 91), (63, 91), (43.6, 76), (56.4, 76)):
        b.lentera(x, y, 1)
    b.tembok(-2, 99, 43.2, 99), b.tembok(56.8, 99, 102, 99)
    b.gerbang(50, 97, 13.5, 8, H=4.8, papan="港", d=5)
    for x, y in ((15, 97.6), (85, 97.6), (2.5, 97.5), (97.5, 97.5), (33.5, 97.8), (66.5, 97.8)):
        b.pohon(x, y, "sakura", .95)
    b.payung(33, 78), b.payung(67, 78), b.nobori(13, 86, "#2c5aa0", "魚"), b.nobori(86, 86, "#c8402f", "船")


def sekolah():
    """sekolah kayu era Meiji (gaya giyofu): sayap dua lantai + menara lonceng segi delapan"""
    t = Tanah()
    t.poli("tanah", [(14, 46), (86, 46), (89, 83), (11, 83)])
    t.poli("ubin", [(46.6, 46), (53.4, 46), (53.4, 104), (46.6, 104)])
    t.poli("batu", [(-4, 95.5), (104, 95.5), (104, 106), (-4, 106)])
    t.jalan("tanah", [(4, 90), (4, 60), (6, 40)], 3)
    t.elips("air", 90, 38, 6, 6)
    t.bangun()
    g = G(50, 45)
    d, h = 12, 5.6

    def jendela(x, y, z, w=2.5, t=3.1):
        g.kotak("kaca", x, y - .1, z, w, .2, t)
        g.kotak("kayu", x, y - .2, z - .25, w + .7, .4, .28), g.kotak("kayu", x, y - .2, z + t, w + .7, .4, .32)
        for a in (-w / 2, 0, w / 2):
            g.kotak("putih", x + a, y - .2, z, .2, .22, t)
        for q in (1 / 3, 2 / 3):
            g.kotak("putih", x, y - .2, z + t * q, w, .22, .14)

    for sx in (-1, 1):   # dua sayap
        cx, w = sx * 27, 38
        g.kotak("batu", cx, d / 2 + 1, 0, w + .8, d + .8, 1.1)
        g.kotak("putih", cx, d / 2 + 1, 1.1, w, d, h * 2 + 1)
        g.kotak("papan", cx, .95, 1.1, w, .2, 1.3)
        g.kotak("kayu", cx, .9, 1.1 + h, w + .3, .4, .5)
        for a in np.linspace(-w / 2, w / 2, 8):
            g.kotak("kayu", cx + a, .9, 1.1, .45, .4, h * 2 + 1)
        for a in np.linspace(-w / 2, w / 2, 8)[:-1]:
            for z in (2.7, 2.7 + h):
                jendela(cx + a + w / 14, .9, z)
        g.atap("limas", w + 4, d + 4, 5.6, h * 2 + 2, x=cx, y=d / 2 + 1, naik=.8)
    W, D = 17, 15   # badan tengah menonjol
    g.kotak("batu", 0, D / 2 - 2, 0, W + .8, D + .8, 1.1)
    g.kotak("putih", 0, D / 2 - 2, 1.1, W, D, h * 2 + 1.8)
    for a in (-W / 2, W / 2):
        for k in range(9):
            g.kotak("batu", a, -2, 1.1 + k * 1.35, 1.1 if k % 2 else .8, .5, 1.2)
    g.kotak("kayu", 0, -2.1, 1.1 + h, W + .3, .4, .5)
    for a in (-5.6, 5.6):
        jendela(a, -2.05, 2.7)
    for a in (-5.6, 0, 5.6):
        jendela(a, -2.05, 2.9 + h, 2.7, 3)
    g.atap("irimoya", W + 5, D + 4.5, 6, h * 2 + 2.8, y=D / 2 - 2, naik=1.1)
    zc = h * 2 + 8   # menara lonceng
    c = D / 2 - 2
    g.tiang("putih", 0, c, zc - 2, 3.1, 6.4, n=8)
    for k in range(8):
        a = (k + .5) * math.pi / 4
        g.tiang("kayu", math.cos(a) * 3.05, c + math.sin(a) * 3.05, zc - 1, .24, 5.4, n=6)
        if math.sin(a) < 0:
            q = k * math.pi / 4
    for a in (-math.pi / 2, -math.pi / 4, -3 * math.pi / 4):
        g.kotak("kaca", math.cos(a) * 2.9, c + math.sin(a) * 2.9, zc + 1, 1.5, .25, 2.4, rot=a + math.pi / 2)
    g.tiang("merah", 0, c, zc + 4.3, 3.5, .35, n=8)
    g.tiang("genteng", 0, c, zc + 4.6, 4.3, 3.4, .3, 8)
    g.tiang("emas", 0, c, zc + 7.8, .18, 3), g.gumpal("emas", 0, c, zc + 9.2, .5, 1, 0, 6)
    # serambi masuk beratap lengkung
    for a in (-4.4, 4.4):
        g.tiang("batu", a, -7, 0, .7, .8), g.tiang("putih", a, -7, .6, .42, 5.8)
    g.kotak("kayu", 0, -7, 6, 10, .6, .7)
    g.atap("pelana", 11.4, 7.4, 3.2, 6.6, x=0, y=-5.2, naik=.3, putar=False, m="genteng")
    g.kotak("kayutua", 0, -2.15, 1.1, 5.4, .3, 4.6)
    for a in (-1.3, 1.3):
        g.kotak("kaca", a, -2.35, 2.2, 1.9, .2, 3)
    g.kotak("batumuda", 0, -5, 0, 10, 6, .55)
    g.kotak("kayutua", 0, -9.1, 6.4, 15.6, .3, 2.5), g.kotak("kayumuda", 0, -9.26, 6.6, 15.2, .2, 2.1)
    g.tulis("SHIROSE NIHONGO", 0, -9.4, 7.65, 1.75)
    g.selesai()
    # pagar tembok + gerbang
    b.tembok(-2, 93.5, 43.8, 93.5), b.tembok(56.2, 93.5, 102, 93.5)
    b.gerbang(50, 93.5, 12, 7.6, H=4.2, papan="学校", d=5)
    # halaman: jalan sakura, tiang bendera, sumur, ayunan bangku
    for x in (42.6, 57.4):
        for y in (63, 74, 85.5):
            b.pohon(x, y, "sakura", .95)
        for y in (57.5, 68.5, 80):
            b.lentera(x, y, .8)
    b.payung(30, 66), b.payung(70, 66), b.bangku(24, 78), b.bangku(76, 78), b.sumur(20, 61)
    g = G(78, 60, kelas="occ", jari=(.5, .5))
    g.tiang("batu", 0, 0, 0, .8, .6), g.tiang("kayumuda", 0, 0, 0, .18, 15)
    g.kotak("putih", 2.5, 0, 11.4, 4.8, .06, 3.2)
    g.tabung("merah", [(2.5, -.06, 13), (2.5, .06, 13)], .95, 20)
    g.selesai()
    # kebun sekolah + kolam koi
    for x0 in (11.5, 18):
        k = G(x0, 87.5, kelas="occ", jari=(2.6, 1.4))
        for i in range(2):
            k.kotak("tanahgelap", 0, i * 1.9, 0, 7.4, 1.1, .4)
            for j in range(6):
                k.gumpal("sayur" if x0 < 15 else "jeruk", -3.1 + j * 1.25, i * 1.9, .6, .5, .8, .1, 5)
        k.selesai()
    g = G(90, 38, kelas="hias")
    for _ in range(9):
        x, y = rng.uniform(-6, 6), rng.uniform(-4.5, 4.5)
        g.gumpal(["jeruk", "putih", "merah"][int(rng.integers(3))], x, y, -.72, .55, .25, 0, 5)
    g.selesai()
    for x, y in ((84, 40), (96, 42), (90, 31.5), (85, 33)):
        b.batu(x, y, .9)
    # hutan & kota di belakang
    b.pagoda(80, 24, s=.72), b.machiya(15, 24, 17, 10, "#7b3f8f", s=.85), b.machiya(27, 21, 15, 10, "#23456b", s=.85)
    b.machiya(66, 19.5, 17, 10, "#8a3b2f", s=.85), b.machiya(39, 18, 13, 9, "#2f5d50", s=.85)
    tepi_hutan([(3, 8), (10, 5), (18, 9), (26, 5), (34, 8), (42, 5), (58, 5), (66, 8), (74, 5), (82, 9), (90, 5), (97, 9), (2, 20), (8, 17), (92, 19), (98.5, 22), (7, 29), (1.5, 33), (97.5, 32), (22, 13), (78, 13)], ("daun", "matsu", "sakura", "daun"))
    for x, y, m in ((9.5, 45, "sakura"), (3, 48, "daun"), (10, 58, "momiji"), (9, 72, "sakura"), (90, 52, "sakura"), (97, 55, "matsu"), (93, 66, "ginkgo"), (92, 79, "sakura"), (98, 88, "daun"), (1.5, 74, "matsu"), (84, 88, "sakura"), (1.5, 90, "sakura"), (26, 88, "sakura"), (74, 88, "sakura")):
        b.matsu(x, y, .95) if m == "matsu" else b.pohon(x, y, m, .95)
    for x in list(np.arange(18, 44, 3.4)) + list(np.arange(57.5, 84, 3.4)):
        b.semak(float(x), 47.5, .72, "sakura")


if __name__ == "__main__":
    keluar, nama = os.path.abspath(sys.argv[1]), sys.argv[2]
    r.siap()
    {"kota": kota, "pasar": pasar, "pelabuhan": pelabuhan, "sekolah": sekolah, "sendagi": sendagi, "sudou": sudou, "halaman": ruang.halaman, "kamar": ruang.kamar, "konbini": ruang.konbini}[nama]()
    assert len(r.GRUP) < 255, "terlalu banyak benda untuk id 8-bit"
    with open(os.path.join(keluar, nama + (r.MUSIM and "-" + r.MUSIM) + ".json"), "w") as f:
        json.dump(r.GRUP, f)
    r.render(keluar, nama, int(sys.argv[3]) if len(sys.argv) > 3 else 96, float(sys.argv[4]) if len(sys.argv) > 4 else 1, **({"langit": "#ffd9bd", "surya": 3.4} if nama in ("sendagi", "sudou") else {}))
