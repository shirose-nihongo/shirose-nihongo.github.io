"""Peta Shinjuku: susunan asli (osm.py, data (c) OpenStreetMap contributors), hanya tempat wisata, ikonnya dibesarkan seperti peta wisata.
Barat rel: menara Balai Kota (都庁) + Cocoon Tower di belakang, Omoide Yokocho di depan. Rel JR membujur utara-selatan, Yasukuni-dori lewat di bawahnya.
Timur rel, utara Yasukuni-dori: gerbang Kabukicho, bioskop berkepala kaiju, Golden Gai, Hanazono Jinja.
Timur rel, selatan: layar kucing 3D, Studio Alta, dan gedung Stasiun Shinjuku pintu timur."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
from rakit import G, Tanah, bahan, dunia, persen, rng
from sendagi import ac, atap_datar, garis_putus, lampu_taman, pohon_musim
from shibuya import BIRU, HANGAT, MERAH, PINK, UNGU, bahan_neon, gedung_kota, gerbong, lampu_lalin, lebar_teks, neon, papan, pintu_masuk, pos_polisi, tegak, zebra

REL = (34 - 50) * 1.6   # x dunia sumbu rel layang (dalam persen gambar garisnya agak miring karena perspektif)
Z_REL = 5.4


def bahan_shinjuku():
    bahan_neon()
    for n, w in (("kaiju", "#7558b8"), ("kaijutua", "#4d3a80"), ("kaijuperut", "#f2c98a"), ("mulut", "#8c2f34"), ("abukucing", "#b9c0cf"), ("lorengkucing", "#56617d"), ("granit", "#c9c6c2"), ("granittua", "#a7a3a4")):
        bahan(n, w, .85, .08)
    bahan("mata", "#2fd6a0", .5, 0, nyala=1.2)
    bahan("kristal", "#4fe0e8", .3, 0, nyala=1.4)


# ---------------------------------------------------------------- ikon
def balai_kota(x, y):
    """Gedung Pemerintah Metropolitan Tokyo: badan lebar yang pecah jadi menara kembar bermahkota serong"""
    g = G(x, y)
    g.kotak("dakabu", 0, 6, 0, 27, 13, .3), g.kotak("granit", 0, 6, .3, 25, 12, 16)
    for z in np.arange(5, 16, 1.5):
        g.kotak("kacatua", 0, -.03, z, 23.6, .16, .8)
    for a in np.linspace(-12.2, 12.2, 15):
        g.kotak("granit", a, -.15, .3, .55, .3, 16)
    g.kotak("terang", 0, -.35, .4, 9, .2, 3.6), g.kotak("granittua", 0, -1.2, 4.2, 12, 2.6, .5)
    g.kotak("granittua", 0, 6, 16.3, 9, 8, 6), g.kotak("kacatua", 0, 1.96, 17.5, 7, .16, 3.4)
    for s in (-1, 1):
        a = s * 8
        g.kotak("granit", a, 6, 16, 9, 9, 16)
        for z in np.arange(17, 31.5, 1.45):
            g.kotak("kacatua", a, 1.46, z, 8, .16, .72)
        for q in (-4.25, -1.5, 1.5, 4.25):
            g.kotak("granit", a + q, 1.3, 16, .5, .35, 16)
        g.kotak("granittua", a, 6, 32, 9.6, 9.6, .6)
        g.kotak("granit", a, 6, 32.6, 6.6, 6.6, 6, rot=math.pi / 4)   # mahkota diputar 45 derajat
        for z in (33.6, 35.4, 37.2):
            g.kotak("kacatua", a, 6, z, 6.8, 6.8, .75, rot=math.pi / 4)
        g.kotak("granittua", a, 6, 38.6, 7.2, 7.2, .5, rot=math.pi / 4)
        g.tiang("granit", a, 6, 39.1, 2.2, 1.6, 1.4, 8), g.tiang("putih", a, 6, 40.5, .16, 3, .06), g.gumpal("nmerah", a, 6, 43.6, .3, 1, 0, 5)
    papan(g, 0, -1.6, 5.4, "東京都庁", 2.2, "birutua", "nputih")
    g.selesai()
    neon(x, y, HANGAT, 900, 6), neon(x, y, BIRU, 900, 19, 8)


def kepompong(x, y, R=5.4, H=37):
    """Mode Gakuen Cocoon Tower: kaca lonjong berjalin pita putih"""
    g = G(x, y)
    n = 40
    r = lambda z: R * (.8 + .2 * math.sin(math.pi * min(1, z / H * 1.25))) * max(.12, 1 - max(0, (z / H - .62) / .38) ** 2.2)
    zs = np.linspace(0, H, 31)
    v = [(math.cos(2 * math.pi * k / n) * r(z), R + math.sin(2 * math.pi * k / n) * r(z), z) for z in zs for k in range(n)]
    g.mesh("kacatua", v, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(30) for k in range(n)] + [tuple(range(30 * n, 31 * n))])
    for arah in (-1, 1):
        for k in range(12):
            a0 = k * math.pi / 6
            g.tabung("nasi", [(math.cos(a0 + arah * z * .075) * (r(z) + .06), R + math.sin(a0 + arah * z * .075) * (r(z) + .06), z) for z in np.linspace(0, H, 34)], .2, 5)
    g.tiang("dakabu", 0, R, 0, R + 1, .4, n=32), g.kotak("terang", 0, .6, .4, 4.4, .6, 3.2)
    g.selesai()
    neon(x, y, BIRU, 600, 5)


def bioskop_kaiju(x, y):
    """gedung bioskop Kabukicho: teras di atas bioskop tempat kaiju muncul, menara hotel di belakang"""
    g = G(x, y)
    w = 21
    g.kotak("dakabu", 0, 6, 0, w + .6, 12.6, .3), g.kotak("dindingabu", 0, 6, .3, w, 12, 12.7)
    g.kotak("terang", 0, -.05, .4, w - 2, .2, 3.6)
    for a in np.linspace(-w / 2 + .8, w / 2 - .8, 8):
        g.kotak("logam", a, -.2, .3, .25, .25, 3.8)
    g.kotak("nmerah", 0, -.6, 4.2, w + .3, 1.4, .4), g.kotak("tanda", 0, -.5, 4.6, w, 1.1, 2.4), g.tulis("映画館 SHIROSE CINEMA", 0, -1.12, 5.8, 1.6, "merahtoko")
    for i, m in enumerate(("lpink", "lbiru", "lkuning", "lhijau")):
        a = -7.5 + i * 5
        g.kotak("karet", a, -.1, 7.6, 3.9, .24, 4.6), g.kotak(m, a, -.24, 7.8, 3.5, .1, 4.2), g.gumpal("lputih", a, -.3, 10.3, .85, 1, .02, 9)
    g.kotak("granit", 0, 6, 13, w + 1, 13, .7)   # lantai teras
    g.kotak("granit", 6.6, 9.5, 13.7, 8, 6, 21)   # menara hotel
    for z in np.arange(15, 33, 2.4):
        for a in (3.9, 6.6, 9.3):
            g.kotak("terang" if rng.random() < .45 else "kacatua", a, 6.44, z, 2, .16, 1.4)
    atap_datar(g, 8, 6, 34.7)
    tegak(g, 9.4, 5.9, 20, "ホテル", 2.2, "birutua", "nputih")
    g.selesai()
    kaiju(x, y)
    neon(x, y, MERAH, 1100, 9, 6), neon(x, y, HANGAT, 800, 4.5), neon(x, y, (.5, .8, 1), 1400, 30, 10)


def kaiju(x, y):
    """monster rancangan sendiri (Kaiju Shirose): kepala bulat ungu bertanduk melengkung, berparuh, bersirip bola kristal"""
    X, Y = dunia(x, y)
    g = G(*persen((X - 2.6, Y + 2.6, 0)), 30, 1.18, z=13.4)
    k, q, t = "kaiju", "kaijutua", "kaijuperut"
    g.tabung(k, [(0, 4.5, 0), (0, 3, 3.6), (0, .8, 7)], [4.2, 2.8, 2.6], 16)   # leher ramping
    g.gumpal(k, 0, 0, 9.6, 4.8, .9, .02, 20)   # kepala bulat
    g.tabung(t, [(0, -3.4, 8.6), (0, -5.8, 8), (0, -7.4, 6.6)], [2.5, 1.6, .2], 14)   # paruh atas berkait
    g.tabung(t, [(0, -2.6, 6), (0, -4.8, 4.9), (0, -5.9, 4.9)], [1.9, 1, .2], 12)   # paruh bawah
    g.gumpal("mulut", 0, -3.2, 6.9, 1.7, .6, 0, 12)
    for s in (-1, 1):
        g.gumpal("nputih", s * 2.3, -3.7, 10.5, 1.35, 1, 0, 14), g.gumpal("mata", s * 2.4, -4.85, 10.4, .75, 1, 0, 12), g.gumpal("karet", s * 2.43, -5.5, 10.4, .34, 1, 0, 9)
        g.tabung("nkuning", [(s * 2.8, .2, 12.8), (s * 5.4, .6, 14.6), (s * 6, -.4, 17), (s * 4.6, -1.4, 18.2)], [1.1, .85, .5, .08], 10)   # tanduk melengkung
        for i in range(3):   # jumbai pipi
            g.tabung(q, [(s * 3.8, -.6 + i * .5, 8.6 - i * 1.1), (s * (6.4 - i * .5), -.4 + i * .6, 8.4 - i * 1.6)], [.8, .06], 8)
        g.tabung(k, [(s * 3.4, 3, 1.6), (s * 4.8, .4, 2), (s * 4.8, -1.8, 1)], [1.5, 1.15, 1], 10)
        for c in (-1, 0, 1):
            g.gumpal(t, s * 4.8 + c * .85, -2.3, .7, .55, .9, 0, 9)   # jari bulat mencengkeram tepi teras
    for c, z, r in ((.2, 14.5, 1.2), (2.9, 13.2, 1.05), (4.4, 10.6, .95), (5, 7.6, .85), (5.9, 4.8, .75)):   # bola kristal di punggung
        g.gumpal("kristal", 0, c, z, r, 1.1, 0, 10)
    g.selesai()


def gapura_kabukicho(x, y):
    """gerbang lengkung merah Kabukicho Ichiban-gai; lorong di tengahnya terbuka"""
    w, h = 24, 11
    X, Y = dunia(x, y)
    tiang = [persen((X + a, Y, 0)) for a in (-w / 2, w / 2)]
    g = G(x, y, 0, 1, "occ", {"tiang": tiang, "r": (1.1, 1.3)})
    P = [(a, 0, h + 6.4 - 3.2 * (a / (w / 2)) ** 2) for a in np.linspace(-w / 2, w / 2, 25)]
    for a in (-w / 2, w / 2):
        g.kotak("batumuda", a, 0, 0, 2.6, 2.2, .9), g.kotak("merahtoko", a, 0, .9, 1.7, 1.5, h + 2.4)
        for z in np.arange(1.8, h + 2.6, 1.05):
            g.gumpal("nputih", a, -.85, z, .26, 1, 0, 5)
        g.gumpal("nkuning", a, 0, h + 4.1, 1.05, 1, 0, 10)
    n = len(P)
    g.mesh("merahtoko", [(a, c, z) for c in (-.7, .7) for a, _, z in P] + [(a, c, h - .9) for c in (-.7, .7) for a, _, z in P],
           [(i, i + 1, i + 2 * n + 1, i + 2 * n) for i in range(n - 1)] + [(i + n, i + n + 1, i + 3 * n + 1, i + 3 * n) for i in range(n - 1)]
           + [(i, i + 1, i + n + 1, i + n) for i in range(n - 1)] + [(i + 2 * n, i + 2 * n + 1, i + 3 * n + 1, i + 3 * n) for i in range(n - 1)])
    g.tabung("nmerah", [(a, -.75, z + .2) for a, _, z in P], .42, 8)
    for a, _, z in P:
        g.gumpal("nputih", a, -1.05, z - .45, .3, 1, 0, 6), g.gumpal("nputih", a, -.95, h - .45, .3, 1, 0, 6)
    g.tulis("歌舞伎町一番街", 0, -.9, h + 2.3, 2.9, "nputih", gemuk=.06)
    g.selesai()
    neon(x, y, MERAH, 1500, h - 2, 3)


def layar_kucing(x, y):
    """Cross Shinjuku Vision: layar lengkung raksasa di sudut, kucing loreng rancangan sendiri keluar dari layar"""
    g = G(x, y)
    w, d, H = 25, 9, 29
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("dindingputih", 0, d / 2 + 1.5, .3, w, d - 3, H)
    g.kotak("dindingputih", 0, d / 2, .3, w, d, 9.4)
    g.kotak("terang", 0, -.05, .4, w - 1, .2, 3.6), g.kotak("birutua", 0, -.35, 4.3, w + .3, .9, 2), g.tulis("クロス新宿ビジョン", 0, -.86, 5.3, 1.7, "nputih")
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 9):
        g.kotak("logam", a, -.2, .3, .25, .25, 3.9)
    for a in np.linspace(-9.6, 9.6, 7):
        g.kotak("kacatua", a, -.05, 6.9, 2.4, .16, 2)
    g.kotak("karet", 0, 1.4, 9.7, w - .4, 3, .4)
    g.kotak("lbiru", 0, 2.9, 10.1, w - 1.6, .2, 17.8), g.kotak("lputih", 0, 2.76, 10.1, w - 1.6, .1, 4.6)
    for a in (-1, 1):
        g.kotak("karet", a * (w / 2 - .5), 1.5, 9.7, 1, 3, 18.8), g.kotak("nbiru", a * (w / 2 - .5), -.05, 10, .35, .1, 18)
    g.kotak("karet", 0, 1.5, 27.9, w, 3, 1.1), g.kotak("nbiru", 0, -.05, 28.3, w - .6, .1, .35)
    atap_datar(g, w, d, H + .3)
    for a in (-7, 0, 7):
        ac(g, a, 6, H + .5)
    g.selesai()
    X, Y = dunia(x, y)
    g = G(*persen((X - 1.9, Y - .4, 0)), 0, 1.64, z=-3)
    p, j = "abukucing", "lorengkucing"   # kucing abu-abu loreng, syal merah berlonceng
    g.gumpal(p, 2.6, 1.3, 11.9, 3.5, .82, .02, 18), g.gumpal(j, 3.9, 1.1, 13, 2.5, .8, .02, 16), g.gumpal(j, 5.2, 1.2, 11.9, 1.5, .85, .02, 12)
    g.gumpal(p, -2.4, -.2, 14.7, 3.05, .88, .01, 22), g.gumpal(j, -3.8, -.25, 15.9, 1.75, .85, .01, 14), g.gumpal(j, -1, -.25, 16, 1.65, .8, .01, 14)
    for a, m, s in ((-4.4, j, -1), (-.4, j, 1)):
        g.tabung(m, [(a, -.2, 16.5), (a + s * .35, -.3, 19.1)], [1.15, .1], 9), g.tabung("lpink", [(a, -.95, 16.8), (a + s * .28, -.75, 18.4)], [.58, .06], 7)
    for a in (-3.65, -1.15):
        g.gumpal("lkuning", a, -2.8, 15.1, .64, 1.1, 0, 12), g.gumpal("karet", a, -3.38, 15.1, .25, 1.9, 0, 9), g.gumpal("lputih", a + .2, -3.56, 15.45, .12, 1, 0, 6)
    g.gumpal(p, -2.9, -2.8, 13.7, .8, .75, 0, 10), g.gumpal(p, -1.9, -2.8, 13.7, .8, .75, 0, 10), g.gumpal("lpink", -2.4, -3.45, 14.2, .28, .7, 0, 8)
    for s in (-1, 1):
        for c in (-.14, .12, .38):
            g.tabung("karet", [(-2.4 + s * 1.2, -3.2, 13.75 + c * .6), (-2.4 + s * 3.5, -2.9, 13.75 + c * 2)], .05, 4)
    g.tabung("tomat", [(-2.4 + math.cos(k) * 2.7, -.2 + math.sin(k) * 2.5, 12.3) for k in np.linspace(0, 2 * math.pi, 25)], .45, 8)
    g.gumpal("nkuning", -2.4, -3, 11.5, .7, 1, 0, 10)
    for a in (-4.5, -.5):   # dua kaki depan menjulur keluar layar
        g.tabung(p, [(a, .8, 11.6), (a, -1, 10.2), (a, -1.8, 9)], [1, .9, .82], 12), g.gumpal(p, a, -2, 8.5, 1.05, .75, 0, 12)
        for c in (-.36, 0, .36):
            g.gumpal("lpink", a + c, -2.98, 8.45, .14, 1, 0, 6)
    g.tabung(j, [(5.6, 1, 11), (7, .4, 10.4), (7.4, -.4, 11.9), (6.8, -.6, 13.4)], [.55, .5, .45, .3], 9)
    g.selesai()
    neon(x, y, BIRU, 2200, 17, 8), neon(x, y, HANGAT, 600, 4.5)


def studio_alta(x, y):
    """Studio Alta: gedung bata dengan layar besar di muka, penanda pintu timur"""
    g = G(x, y)
    w, d, H = 16, 9, 23
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("bata", 0, d / 2, .3, w, d, H)
    g.kotak("terang", 0, -.05, .4, w - 1.4, .2, 3.6)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 6):
        g.kotak("logam", a, -.2, .3, .22, .22, 3.8)
    g.kotak("karet", 0, -.35, 4.3, w + .3, .9, 1.9), g.tulis("スタジオアルタ", 0, -.86, 5.25, 1.55, "nputih")
    g.kotak("karet", 0, -.2, 7.2, w - 1.4, .4, 9.6), g.kotak("lgelap", 0, -.45, 7.7, w - 2.4, .1, 8.6)
    for i in range(11):
        h = 1.4 + 3.6 * abs(math.sin(i * 1.7 + .6))
        g.kotak(("lpink", "lkuning", "lhijau", "lbiru")[i % 4], -5.5 + i * 1.1, -.55, 8.1, .75, .08, h)
    g.tulis("ALTA VISION", 0, -.62, 14.4, 1.7, "lputih")
    papan(g, 0, -.4, 18, "ALTA", 3.6, "tanda", "merahtoko", w - 2)
    atap_datar(g, w, d, H + .3)
    for a in (-4, 3):
        ac(g, a, 6, H + .5)
    g.selesai()
    neon(x, y, PINK, 900, 11, 6), neon(x, y, HANGAT, 420, 4.5)


def plang_besar(x, y, teks, uk, latar, huruf, z, tiang=True):
    """papan nama besar di atas dua tiang: penanda gang; tiangnya boleh dilewati"""
    g = G(x, y, 0, 1, "occ", [])
    L = lebar_teks(teks, uk) + 2
    if tiang:
        for a in (-L / 2 + .6, L / 2 - .6):
            g.tiang("kayutua", a, 0, 0, .35, z)
    papan(g, 0, 0, z, teks, uk, latar, huruf, L, .6)
    for a in np.linspace(-L / 2 + .8, L / 2 - .8, int(L / 2.2)):
        b.lampion(g, a, -.3, z - 1.1, "lampion", .6)
    g.selesai()


def deret_warung(x, y, n, nama, lebar=5.4, s=1):
    """deret warung mungil: tiap petak beda warna, ber-noren dan berlampion"""
    g = G(x, y, 0, s)
    W = n * lebar
    for i in range(n):
        a = -W / 2 + (i + .5) * lebar
        teks, latar = nama[i % len(nama)]
        h = 7 + (i * 7 % 3) * .6
        g.kotak(("kayutua", "gelapkayu", "kayu", "bata")[i % 4], a, 3, 0, lebar - .15, 6, h)
        g.kotak("terang", a, -.04, 1.2, lebar - 1.2, .16, 2.3), g.kotak("kayumuda", a, -.4, .9, lebar - .8, .8, .25)
        for c in np.linspace(-lebar / 2 + .8, lebar / 2 - .8, 5):
            g.kotak("kayutua", a + c, -.14, 1.2, .1, .1, 2.3)
        for c in range(4):
            g.kotak(rakit.kain(latar), a - (lebar - 1.4) / 2 + (c + .5) * (lebar - 1.4) / 4, -.5, 2.8, (lebar - 1.4) / 4 - .08, .08, 1.1)
        g.kotak("tanda", a, -.2, 4.4, lebar - .6, .3, 1.7), g.tulis(teks, a, -.4, 5.25, min(1.35, (lebar - .9) / lebar_teks(teks, 1)), "hitam")
        g.mesh("gentergelap", [(a - lebar / 2, -.6, h - .1), (a + lebar / 2, -.6, h - .1), (a + lebar / 2, 6.2, h + 1), (a - lebar / 2, 6.2, h + 1)], [(0, 1, 2, 3)])
        g.kotak("kayutua", a, -.6, h - .3, lebar, .15, .3)
        b.lampion(g, a - lebar / 2 + .45, -.8, 3.7, "lampion", .6)
    b.lampion(g, W / 2 - .2, -.8, 3.7, "lampion", .6)
    g.selesai()
    X, Y = dunia(x, y)
    for i in range(0, n, 2):
        neon(*persen((X + (-W / 2 + (i + 1) * lebar) * s, Y, 0)), (1, .52, .26), 380, 3.4, 2)


def kereta_membujur(y0, y1, mulai, jumlah=3, garis="keretajingga"):
    """gerbong sejajar rel (arah utara-selatan); y0 < y1 persen gambar"""
    A, B = dunia(50, y1, 0)[1], dunia(50, y0, 0)[1]
    for i in range(jumlah):
        c = A + (B - A) * mulai + 19 * i + 9.5
        g = G(*persen((REL, c, 0)), 90, kelas="occ", jari=None)
        gerbong(g, -9.5, 19, 0, Z_REL + 1.2, garis, -1 if i == 0 else 0)
        g.selesai()
        rakit.GRUP[g.id - 1][2] = 99


def rel(potongan):
    """jalan kereta layang membujur; potongan = [(y0, y1, tembus)] persen; tembus = orang bisa lewat di bawahnya"""
    d = 9
    for y0, y1, tembus in potongan:
        A, B = dunia(50, y1, 0)[1], dunia(50, y0, 0)[1]
        g = G(*persen((REL, (A + B) / 2, 0)), 90, kelas="occ" if tembus else "solid")
        L = B - A
        g.kotak("peron", 0, 0, Z_REL, L, d, 1.1)
        for s in (-1, 1):
            g.kotak("dakterang", 0, s * (d / 2 - .2), Z_REL + 1, L, .35, 1.1)
            for c in (1, 3):
                g.kotak("rel", 0, s * c, Z_REL + 1.1, L, .2, .2)
        if tembus:
            for a in (-L / 2 + .8, L / 2 - .8):
                for s in (-3, 3):
                    g.kotak("dakabu", a, s, 0, 1.4, 1.2, Z_REL)
        else:
            g.kotak("dakabu", 0, 0, 0, L, d - 1.6, Z_REL)
            for a in np.arange(-L / 2 + 2.5, L / 2 - 1, 5):   # kios di kolong rel
                for s in (-1, 1):
                    g.kotak("terang", a, s * (d / 2 - .75), .5, 2.8, .16, 2.8)
        g.selesai()
        if tembus:
            rakit.GRUP[g.id - 1][2] = 99


# ---------------------------------------------------------------- peta
def shinjuku():
    kota.SKALA = 1.0
    bahan_shinjuku()
    t = Tanah("beton")
    rx = lambda y: persen((REL, dunia(50, y, 0)[1], 0))[0]   # x persen sumbu rel di baris y
    t.poli("trotoar", [(-4, -4), (104, -4), (104, 104), (-4, 104)])
    t.poli("kerikil", [(rx(-4) - 3.4, -4), (rx(-4) + 3.4, -4), (rx(104) + 3.8, 104), (rx(104) - 3.8, 104)])   # lahan rel
    t.poli("ubin", [(57, 83), (104, 84), (104, 104), (57, 104)])   # alun-alun pintu timur
    t.poli("ubin", [(rx(96) - 4, 95.5), (104, 95.5), (104, 100), (rx(96) - 4, 100)])
    t.poli("ubin", [(48, 58), (56, 58), (60, 104), (52, 104)])
    t.poli("ubin", [(47.5, -4), (55.5, -4), (55.5, 51), (46.5, 51)])   # Ichiban-gai
    t.poli("ubin", [(57.5, 36), (72, 36), (70, 51), (58, 51)])   # Central Road + pelataran bioskop
    t.poli("ubin", [(-4, 72), (rx(77) - 3, 72), (rx(84) - 3, 84), (-4, 84)])   # gang Omoide
    t.poli("kerikil", [(89.4, 27), (104, 27), (104, 48), (89.4, 48)])   # halaman Hanazono
    t.poli("ubin", [(92.3, 28), (96.3, 28), (96.3, 51), (92.3, 51)])
    UTAMA = [(-5, 55), (25, 55), (50, 55), (75, 55), (105, 55)]
    t.jalan("ubin", UTAMA, 6.6), t.jalan("aspal", UTAMA, 4.6)   # Yasukuni-dori
    garis_putus(t, [(-3, 55), (25, 55), (48, 55)]), garis_putus(t, [(56, 55), (80, 55), (102, 55)])
    for x in (27, 51.5, 64):
        zebra(t, (x, 51.6), (x, 58.4), 5 if x != 27 else 3.6)
    t.bangun(300)

    rel([(-6, 47.6, False), (47.6, 61, True), (61, 86, False), (86, 112, True)])
    kereta_membujur(60, 98, .02, 3)
    kereta_membujur(2, 30, 0, 2, "keretahijau")

    # Nishi-Shinjuku (barat rel, di belakang)
    balai_kota(11.6, 49)
    kepompong(25.6, 39)
    gedung_kota(23.6, 12, 11, 8, 6, "dindinggelap", "kaca")
    gedung_kota(2.6, 20, 9, 8, 5, "dindingabu", "pita")

    # Kabukicho: gerbang, pachinko, klub, bioskop kaiju, Golden Gai, Hanazono
    gapura_kabukicho(51.5, 49.6)
    gedung_kota(40.8, 49.4, 10, 7, 3, "dindinggelap", "kaca", ("パチンコ", "nungu", "nkuning"))
    gedung_kota(43, 31, 11, 7, 4, "dindinggelap", "pita", ("クラブ DISCO", "ungutoko", "nputih"), [(-1, "クラブ", "nungu", "nputih")])
    gedung_kota(44, 11, 10, 7, 4, "bata", "pita", ("カラオケ", "nungu", "nputih"))
    gedung_kota(59.4, 13, 9, 7, 5, "krempucat", "kotak", ("居酒屋", "merahtoko", "nputih"))
    bioskop_kaiju(66.5, 37)
    gedung_kota(87, 14, 12, 7, 4, "dindinggelap", "kaca", ("ビリヤード", "hijautoko", "nputih"))
    gedung_kota(75.4, 22, 11, 7, 3, "kuningtoko", "kotak", ("激安の殿堂", "karet", "nkuning"), rak=True)
    deret_warung(84.4, 35.6, 4, (("BAR 花", "#2f7d5b"), ("酒場", "#c8402f"), ("BAR 月", "#5a3b7a"), ("スナック", "#b8315f")), 5.4)
    deret_warung(84.4, 45, 4, (("BAR 猫", "#2f4a8a"), ("スナック", "#b8315f"), ("BAR 月", "#5a3b7a"), ("酒場", "#c8402f")), 5.4)
    plang_besar(84.4, 28.6, "ゴールデン街", 2.3, "karet", "nkuning", 12)
    b.torii(94.3, 46.5, 1.06)
    b.balai(94.3, 28, 15, 8, atap="hiwada", H=5.4, tiang="merah", papan="花園神社", s=.82)
    for x in (91, 97.8):
        b.lentera(x, 39.5, .75), b.lentera(x, 33.5, .75)

    # barat rel, depan: Omoide Yokocho
    deret_warung(14.6, 71.4, 8, (("やきとり", "#c8402f"), ("もつ焼き", "#2f4a8a"), ("おでん", "#c8402f"), ("酒", "#5a3b7a"), ("うなぎ", "#2f7d5b"), ("そば", "#2f7d5b"), ("寿司", "#c8402f"), ("焼き鳥", "#c8402f")), 5)
    deret_warung(13.6, 92, 7, (("焼き鳥", "#c8402f"), ("餃子", "#d9822b"), ("立ち飲み", "#2f4a8a"), ("寿司", "#c8402f"), ("そば", "#2f7d5b")), 4.8, .92)
    plang_besar(14.6, 72.2, "思い出横丁", 3, "nasi", "merahtoko", 12.2, tiang=False)
    for x in (2.2, 27.4):
        b.lentera(x, 80, .7)

    # selatan Yasukuni-dori: toko, Studio Alta, layar kucing, stasiun
    gedung_kota(42.6, 72, 13, 7, 3, "salem", "kotak", ("本 BOOKS", "birutua", "nputih"))
    gedung_kota(50.6, 70, 9, 6, 2, "krempucat", "kotak", ("ドラッグストア", "hijautoko", "nputih"), rak=True)
    gedung_kota(57.6, 70, 9, 6, 2, "bata", "kotak", ("らーめん", "merahtoko", "nputih"))
    layar_kucing(70, 87.4)
    studio_alta(86, 84)
    gedung_kota(96.4, 82, 12, 7, 4, "dindingputih", "pita", ("カメラ", "kuningtoko", "merahtoko"), [(-1, "家電", "nmerah", "nputih")], rak=True)

    g = G(47.4, 93.6)
    w, d = 23, 10
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("krempucat", 0, d / 2, .3, w, d, 10)
    for a in np.linspace(-w / 2 + 1.8, w / 2 - 1.8, 8):
        g.kotak("kacatua", a, -.05, 8.4, 2, .16, 1.5)
    g.kotak("keretajingga", 0, -.3, 7.4, w + .3, .7, .45), g.kotak("birutua", 0, -.3, 4.8, w + .3, .8, 2.6)
    g.tulis("新宿駅 東口", 0, -.76, 6.1, 2.2, "nputih")
    pintu_masuk(g, 0, 13, 4)
    atap_datar(g, w, d, 10.3)
    papan(g, 0, 2, 10.8, "SHIROSE EST", 2, "tanda", "merahtoko")
    for a in (-9, 9):
        ac(g, a, 6, 10.6)
    g.selesai()
    neon(47.4, 93.6, HANGAT, 900, 4.4)

    # alun-alun pintu timur
    pos_polisi(62, 97.6)
    g = G(75.6, 96, kelas="occ", jari=(3, 2.2), skala=.85)
    g.tiang("batumuda", 0, 2, 0, 4.2, .9, n=24), g.tiang("airpanas", 0, 2, .9, 3.7, .06, n=24), g.tiang("batumuda", 0, 2, .6, .6, 2, .45), g.tiang("batumuda", 0, 2, 2.6, 1.8, .35, 2, 18), g.gumpal("airpanas", 0, 2, 3.2, 1.1, .6, .05, 10)
    for k in range(8):
        a = k * math.pi / 4
        g.tabung("kacabening", [(math.cos(a) * .5, 2 + math.sin(a) * .5, 3.6), (math.cos(a) * 1.8, 2 + math.sin(a) * 1.8, 3.7), (math.cos(a) * 2.7, 2 + math.sin(a) * 2.7, 1)], .11, 5)
    g.selesai()
    kota.halte(87.5, 96, .7, tujuan="千駄木・渋谷")

    for x, y, m, s in ((81, 98.6, "sakura", .6), (97.6, 93, "ginkgo", .7), (69, 99, "sakura", .55), (38.8, 60.5, "ginkgo", .55), (24.5, 49, "ginkgo", .55), (2, 49.6, "sakura", .6), (31, 20, "sakura", .55), (29.4, 44, "sakura", .55),
                       (90, 27, "sakura", .7), (99, 26, "momiji", .75), (99.4, 45, "sakura", .6), (89, 66, "ginkgo", .65), (99, 64, "sakura", .65), (79.4, 62, "sakura", .6), (26, 99, "sakura", .6), (2, 99, "ginkgo", .65)):
        b.pohon(x, y, pohon_musim(m), s)
    for x, y in ((68.6, 99), (81.5, 96), (95, 99)):
        b.bangku(x, y)
    for x, y in ((47.2, 51), (56, 51), (60, 59), (30, 51)):
        lampu_lalin(x, y)
    kota.SKALA = .72
    for x, y, c in ((40, 60.6, "tomat"), (27.5, 66, "hijautoko")):
        kota.mesin_minum(x, y, c)
    for x, y, c in ((92, 62, "tomat"), (4, 97, "kuningcat")):
        kota.sepeda(x, y, c)
    kota.SKALA = 1.0
    kota.papan_lipat(46, 38, ("飲み放題",)), kota.papan_lipat(57, 30, ("カラオケ",), True), kota.papan_lipat(57, 96.5, ("待合せ",))
    b.nobori(29.4, 83, "#c8402f", "やきとり"), b.nobori(78.2, 49.6, "#5b3a8c", "BAR")
    lampu_taman(((46.6, 22), (56.4, 22), (46.4, 42), (57.5, 97), (79, 89), (97, 99), (29, 60), (88.6, 60), (2, 60)))
