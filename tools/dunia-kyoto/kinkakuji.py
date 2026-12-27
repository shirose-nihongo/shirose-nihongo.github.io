"""Kinkakuji (金閣寺 / 鹿苑寺), Kyoto: paviliun emas tiga lantai berburung phoenix di tepi utara kolam cermin Kyōko-chi (鏡湖池),
pulau-pulau kecil berpinus dan batu di kolam, jalan taman mengitari kolam, gerbang masuk dengan tembok putih di depan,
rumah teh beratap jerami (seperti Sekka-tei) di bukit kanan atas, lumut dan pohon momiji.

Denah dipadatkan dan diputar supaya pemandangan klasik (dari tepi selatan kolam ke paviliun) menghadap kamera.
Halte bus di kiri bawah (16, 90). Tanpa logo asli."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
from nezu import papan_kayu
from rakit import Tanah, bahan, dunia, kain, rng
from sendagi import pohon_musim

HB = 8.   # tinggi bukit di tepi atas
KOLAM = (46, 54, 38, 12.5)   # pusat x, y, jari x, jari y


def tinggi(x, y):
    t = min(1, max(0, (27 - y) / 24))
    return HB * t * t * (3 - 2 * t)


def momiji():
    """momiji: hijau muda di musim semi"""
    return "daunm" if rakit.MUSIM == "semi" else pohon_musim("momiji")


def kinkaku(x, y, s=1.0):
    """paviliun emas: lantai 1 kayu dan shoji, lantai 2-3 berlapis emas, atap kulit kayu, phoenix emas di puncak"""
    g = rakit.G(x, y, 0, s)
    w, d = 13, 10
    g.kotak("batu", 0, d / 2, -1.2, w + 1.6, d + 1.6, 1.4)          # fondasi batu di air
    g.kotak("kayutua", 0, d / 2, .2, w + .8, d + .8, .5)
    # lantai 1 (Hōsui-in): kayu alami, shoji, beranda terbuka
    z = .7
    g.kotak("plester", 0, d / 2 + .8, z, w - 2, d - 2, 3.6)
    for a in np.linspace(-w / 2, w / 2, 7):
        g.kotak("kayutua", a, 0, z, .36, .36, 3.8)
    for a, c in zip(np.linspace(-w / 2, w / 2, 7)[:-1], np.linspace(-w / 2, w / 2, 7)[1:]):
        g.kotak("shoji", (a + c) / 2, .8, z + .3, c - a - .5, .12, 2.8)
    z += 3.8
    g.atap("irimoya", w + 3, d + 3, 1.3, z, y=d / 2, m="hiwada", naik=.6, lekuk=.5, rusuk=.5, tebal=.3)
    # lantai 2 (Chōon-dō): emas, beranda berpagar
    z += 1.1
    g.kotak("emasdaun", 0, d / 2, z, w - 1, d - 1, 3.8)
    g.kotak("emasdaun", 0, -.2, z, w + .4, .5, .25), g.kotak("emasdaun", 0, -.2, z + 1.1, w + .4, .14, .14)
    for a in np.linspace(-w / 2 - .1, w / 2 + .1, 12):
        g.kotak("emasdaun", a, -.2, z, .12, .12, 1.1)
    for a in np.linspace(-w / 2 + 2, w / 2 - 2, 4):
        g.kotak("kayutua", a, .45, z + .8, 1.6, .1, 2)
    z += 3.8
    g.atap("irimoya", w + 2, d + 2, 1.3, z, y=d / 2, m="hiwada", naik=.6, lekuk=.5, rusuk=.5, tebal=.3)
    # lantai 3 (Kukkyō-chō): emas, jendela lonceng
    z += 1.1
    w3 = 7.4
    g.kotak("emasdaun", 0, d / 2, z, w3, w3, 3)
    for a in (-1.8, 1.8):
        g.kotak("kayutua", a, d / 2 - w3 / 2 - .05, z + .7, 1.3, .1, 1.5), g.gumpal("kayutua", a, d / 2 - w3 / 2 - .06, z + 2.2, .66, .1, 0, 8)
    z += 3
    g.atap("limas", w3 + 2.6, w3 + 2.6, 3, z, y=d / 2, m="hiwada", naik=.6, lekuk=.55, rusuk=.5, tebal=.3)
    # phoenix
    zp = z + 3.6
    g.tiang("emasdaun", 0, d / 2, z + 2.8, .3, 1.2)
    g.gumpal("emasdaun", 0, d / 2, zp + .5, .5, .9, .05, 7), g.gumpal("emasdaun", 0, d / 2 - .55, zp + 1.05, .26, 1, 0, 6)
    for sx in (-1, 1):
        g.tabung("emasdaun", [(sx * .3, d / 2, zp + .6), (sx * 1.3, d / 2 + .2, zp + 1.3), (sx * 1.8, d / 2 + .4, zp + 1.1)], [.22, .3, .05], 5)
    g.tabung("emasdaun", [(0, d / 2 + .4, zp + .4), (0, d / 2 + 1.4, zp + 1.4)], [.25, .05], 5)
    # Sosei: dek pancing kecil di sisi kanan
    g.kotak("kayutua", w / 2 + 2.6, 1.5, -.6, 4, 3.4, .9), g.kotak("kayutua", w / 2 + 2.6, 1.5, .3, 3.6, 3, 2.6)
    g.atap("irimoya", 5.4, 4.6, 1.2, 2.9, x=w / 2 + 2.6, y=1.5, m="hiwada", naik=.4, rusuk=.5, tebal=.3)
    g.selesai()
    X, Y = dunia(x, y)
    for a, zz, p in ((-11, 16, 1500), (11, 16, 1500), (0, 22, 900)):
        rakit.LAMPU.append((X + a, Y - 3, zz, p, (1, .82, .5)))


def pulau_pinus(x, y, s=1.0, n_batu=3):
    """pulau kecil di kolam: tumpukan batu, lumut, satu pinus bonsai"""
    g = rakit.G(x, y, 0, s, "hias")
    g.gumpal("lumut", 0, 0, -.6, 2.4, .35, .2, 9)
    for i in range(n_batu):
        a = i * 2.1
        g.gumpal("batu", math.cos(a) * 1.8, math.sin(a) * 1.1, -.4, rng.uniform(.6, 1), .8, .25, 7)
    g.selesai()
    b.matsu(x, y - .3, .62 * s)


def batu_kolam(x, y, s=1.0):
    g = rakit.G(x, y, rng.uniform(0, 360), s, "hias")
    g.gumpal("batu", 0, 0, -.5, 1.1, .7, .25, 7), g.gumpal("batu", 1, .3, -.6, .6, .8, .25, 6)
    g.selesai()


def loket(x, y):
    """loket tiket kayu kecil 拝観受付"""
    g = rakit.G(x, y, 0, 1, "occ", (2, 1))
    g.kotak("batu", 0, 1.5, 0, 6, 3.6, .3), g.kotak("kayu", 0, 1.5, .3, 5.4, 3, 3.6)
    g.kotak("terang", 0, -.02, 1.4, 3.4, .1, 1.4), g.kotak("putih", 0, -.06, 3, 4.4, .1, .8), g.tulis("拝観受付", 0, -.12, 3.4, .55, "hitam", tebal=.02)
    g.atap("pelana", 7.2, 5, 1.3, 3.9, y=1.5, m="genteng", naik=.2, tebal=.3)
    g.selesai()


def kinkakuji():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("emasdaun", "#e9b638" if not m else "#f2c250", .25, .06, nyala=0 if not m else .35, logam=.55)
    bahan("lumut", "#5e8f3a", .95, .25, .8)
    rakit.TINGGI = tinggi
    t = Tanah("rumput")
    cx, cy, rx, ry = KOLAM
    t.elips("air", cx, cy, rx, ry), t.elips("air", 58, 44, 19, 9), t.elips("air", 20, 50, 13, 9), t.elips("air", 76, 58, 12, 8)
    t.elips("air", 38, 55, 7.5, 3.8, 0)     # pulau Ashiwara
    t.elips("air", 60, 39, 11, 3.8, 0)      # tepi tempat paviliun berdiri
    t.elips("kerikil", 60, 38.6, 9, 3)
    # jalan taman mengitari kolam: masuk dari gerbang kiri bawah, pandang di tepi selatan, naik ke kiri, belakang paviliun, rumah teh, turun kanan
    t.jalan("kerikil", [(22, 104), (22, 84), (24, 76), (36, 72.5), (50, 72), (64, 72.5), (78, 74), (90, 77), (94, 86), (94, 104)], 4.2)
    t.jalan("kerikil", [(24, 76), (6, 64), (4, 46), (10, 34), (28, 31), (50, 31), (66, 32)], 3.4)
    t.jalan("kerikil", [(66, 32), (74, 28), (82, 26), (92, 30), (95, 44), (95, 62), (90, 77)], 3.4)
    t.poli("trotoar", [(-5, 86), (105, 86), (105, 105), (-5, 105)])
    t.bangun(5000)

    # kolam: paviliun emas, pulau, batu
    kinkaku(60, 42.4, 1.5)
    pulau_pinus(38, 55.3, 1.6, 5), pulau_pinus(20, 48, .9), pulau_pinus(70, 56, .9), pulau_pinus(80, 50, .8)
    b.matsu(34, 54, .7), b.matsu(43, 56.5, .55)
    for x, y in ((29, 61), (52, 63), (66, 62), (14, 55), (82, 60), (30, 49)):
        batu_kolam(x, y, rng.uniform(.8, 1.2))
    # bukit belakang: hutan, rumah teh beratap jerami
    b.rumah_jerami(84, 22, 14, 9)
    papan_kayu(76, 28, "夕佳亭", .8)
    for y in np.arange(1, 26, 5):
        for x in np.arange(2, 100, 7):
            x_, y_ = x + rng.uniform(-2, 2) + (y % 2) * 3.5, y + rng.uniform(-1.2, 1.2)
            if (74 < x_ < 94 and y_ > 8) or y_ > 25 or (46 < x_ < 72 and y_ > 14):
                continue
            r = rng.random()
            b.matsu(x_, y_, rng.uniform(.9, 1.05)) if r < .35 else b.pohon(x_, y_, momiji() if r < .7 else pohon_musim("daun"), rng.uniform(.8, .95))
    # tepi kolam: momiji, pinus, lentera, sakura
    for x, y, j in ((10, 40, "momiji"), (2, 74, "matsu"), (12, 72, "momiji"), (30, 69, "matsu"), (68, 70, "momiji"), (86, 68, "sakura"), (100, 52, "momiji"),
                    (100, 34, "matsu"), (20, 30, "sakura"), (38, 29, "momiji"), (76, 36, "matsu")):
        b.matsu(x, y, .85) if j == "matsu" else b.pohon(x, y, momiji() if j == "momiji" else pohon_musim(j), .82)
    for x, y in ((42, 69.5), (58, 69.5), (8, 52), (93, 54), (70, 31)):
        b.lentera(x, y, .8)
    for x, y in ((44, 76.5), (62, 76.5), (78, 78), (12, 64)):
        b.semak(x, y, .8, "azalea")
    b.pagar(28, 69.8, 46, 69.8), b.pagar(54, 69.8, 72, 69.8)
    papan_kayu(50, 77.5, "鏡湖池", .85)
    # gerbang masuk, tembok putih, loket
    b.tembok(-5, 84, 18.6, 84, 2.8), b.tembok(25.4, 84, 90.6, 84, 2.8), b.tembok(97.4, 84, 105, 84, 2.8)
    b.gerbang(22, 84.5, w=5, h=5.6, merah=False, atap="genteng", s=.9, d=4, H=3.4, papan="鹿苑寺")
    for x, y in ((10, 80), (34, 80.5), (66, 81), (84, 81.5)):
        b.pohon(x, y, momiji() if x % 2 else pohon_musim("sakura"), .75)
    # depan: halte
    kota.SKALA = 1.25
    kota.halte(12, 90, .85, tujuan="金閣寺道・京都駅")
    kota.mesin_minum(31, 89, "hijautoko")
    kota.SKALA = 1.0
    for x, y in ((50, 96), (70, 96), (82, 94)):
        b.semak(x, y, .85, "azalea")
    b.pohon(58, 98, pohon_musim("sakura"), .7), b.pohon(4, 97, pohon_musim("daun"), .7)
    kota.lampu_taman(((40, 88), (64, 88), (86, 88), (4, 88)))
    for x, y, z, p in ((22, 86, 6, 900), (84, 24, HB + 4, 700), (50, 72, 4, 600)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y - 2, z, p, (1, .7, .4)))
