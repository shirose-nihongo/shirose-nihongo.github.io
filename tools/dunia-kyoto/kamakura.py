"""Kamakura (鎌倉): Buddha Agung perunggu Kōtoku-in (鎌倉大仏) duduk di atas alas batu di tengah, dengan gerbang Niōmon (仁王門)
dan tungku dupa di depannya; Tsurugaoka Hachimangū (鶴岡八幡宮) merah di atas bukit kiri dengan tangga batu panjang (大石段),
torii besar dan jalan toko Komachi-dōri (小町通り: matcha, es krim lembut, senbei, shirasu-don); semak ajisai di sepanjang jalan;
rel trem hijau-krem jalur pantai dengan dua perlintasan; sepotong laut Shōnan di kanan; stasiun Kamakura dan halte bus di kiri bawah.

Denah dipadatkan: aslinya Daibutsu di Hase (barat, beberapa stasiun trem dari Kamakura) dan Hachimangū di utara stasiun ujung Komachi-dōri;
laut di selatan. Di sini Hachimangū kiri atas, Komachi-dōri di bawahnya, Daibutsu di tengah, laut di tepi kanan, rel trem melintang di bawah.
Nama toko dan operator trem rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
from nara import kairo
from nezu import papan_kayu
from rakit import Tanah, bahan, dunia, rng
from sendagi import cakram, pohon_musim

H, TEPI, XK = 7., 21., 40.   # bukit Hachimangu: tinggi, tepi atas tebing (persen y), bukit habis di x ini
REL = 79.5                  # tepi depan rel trem (persen y)


def tinggi(x, y):
    pita = rakit.persen((0, 0, 0))[1] - rakit.persen((0, 0, H))[1]
    return H * min(1, max(0, (TEPI + pita - y) / pita)) * min(1, max(0, (XK - x) / 4))


def tebing(tx, tw):
    """dinding batu bukit kuil, terputus di tangga (x persen, lebar satuan)"""
    pita = rakit.persen((0, 0, 0))[1] - rakit.persen((0, 0, H))[1]
    g = rakit.G(20, 50)
    for k in range(-5, int(XK)):
        if abs(k - tx) < tw / 3.2:
            continue
        h = H * min(1, (XK - k) / 4)
        X, Y = dunia(k, TEPI + pita)
        for z in range(4):
            g.kotak(("batu", "batumuda", "dakabu")[int(rng.integers(3))], X + (z % 2) * .8, Y + .7 + rng.uniform(-.14, .14), z * h / 4, 1.54, 1.6, h / 4 - .08)
        g.kotak("lumut", X, Y + .8, h, 1.62, 1.9, .5)
    g.selesai()
    return pita


def oishidan(x, w, n, run, pita):
    """tangga batu besar dari dataran kuil turun ke jalan, dengan tiang batu di kedua sisi"""
    X, Y = dunia(x, TEPI + pita)
    g, p = rakit.G(50, 50, kelas="lantai"), rakit.G(50, 50)
    for k in range(n):
        g.kotak("dakabu" if k % 2 else "dakterang", X, Y + .5 - k * run / 2, 0, w, 1.6 + k * run, H - k * H / n)
        for a in (-1, 1):
            p.kotak("batu", X + a * (w / 2 + .5), Y + .8 - (k + .5) * run, 0, 1.1, run, H + .9 - k * H / n)
    g.selesai(), p.selesai()


def daibutsu(x, y, s=1.0):
    """Buddha Agung perunggu duduk bermeditasi (dhyāna mudrā), patina hijau kelabu, tanpa lingkaran cahaya"""
    g = rakit.G(x, y, 0, s)
    c, P, zh = 6, "perunggu", .6
    g.kotak("batu", 0, c, 0, 22, 18, 1.2), g.kotak("batumuda", 0, c, 1.2, 18, 15, .8)
    g.tiang(P, 0, c, 2, 8, 1, 8.4, 20)                       # alas teratai
    for k in range(11):
        a = math.pi * (1.05 + k * .09)
        g.gumpal(P, 8.2 * math.cos(a), c + 6.4 * math.sin(a), 2.6, 1.2, .5, .08, 7)
    g.gumpal(P, 0, c - .4, 3.8, 7.2, .3, .04, 14)             # pangkuan, kaki bersila
    for a in (-1, 1):
        g.gumpal(P, a * 4.8, c - 3.2, 3.6, 2.4, .6, .05, 9)    # lutut
    g.tabung(P, [(0, c + .8, 4.2), (0, c + .5, 8), (0, c + .3, 9.9), (0, c + .2, 11), (0, c + .1, 11.5)], [4.7, 4.3, 3.9, 2.9, 1.6], 18)   # badan dan bahu landai
    for a in (-1, 1):
        g.tabung(P, [(a * 3.7, c + .1, 10), (a * 4.8, c - .5, 7.6), (a * 4.3, c - 2.3, 5.6), (a * 1.6, c - 3.4, 5.1)], [1.45, 1.4, 1.2, 1], 14)
    g.gumpal(P, 0, c - 3.7, 5.2, 1.9, .55, .05, 9)            # tangan bertumpu di pangkuan
    g.tiang(P, 0, c - .3, 10.8, 1.45, 2.2)
    g.gumpal(P, 0, c - .8, 13.6 + zh, 2.7, 1.12, .03, 16)          # kepala condong ke depan
    for i, (zz, rr, n) in enumerate(((15.1 + zh, 2.45, 13), (16.2 + zh, 1.95, 11), (16.9 + zh, 1.2, 7))):   # rambut ikal (rahotsu)
        for k in range(n):
            a = math.pi * (.95 + 1.1 * k / (n - 1)) + i * .12
            g.gumpal(P, rr * math.cos(a), c - .8 + rr * math.sin(a) * .95, zz, .42, .9, .1, 5)
    g.gumpal(P, 0, c - .7, 17.2 + zh, 1.5, .8, .06, 9)             # ushnisha
    for a in (-1, 1):
        g.tabung(P, [(a * 2.6, c - .6, 14.4 + zh), (a * 2.9, c - .4, 12.6 + zh), (a * 2.7, c - .4, 11.6 + zh)], [.55, .5, .4], 6)   # telinga panjang
        g.kotak("perunggugelap", a * .95, c - 3.42, 13.75 + zh, 1.05, .14, .13, a * .12)   # mata terpejam
        g.kotak("perunggugelap", a * 1, c - 3.35, 14.3 + zh, 1.3, .14, .1, -a * .1)        # alis
    g.gumpal(P, 0, c - 3.5, 13.1 + zh, .38, 1.3, .02, 6), g.gumpal(P, 0, c - 3.42, 14.75 + zh, .17, 1, 0, 4)
    g.kotak("perunggugelap", 0, c - 3.32, 12.45 + zh, .8, .14, .1)
    g.selesai()
    X, Y = dunia(x, y)
    for a, zz, p in ((-12, 8, 1400), (12, 8, 1400), (0, 4, 1600), (0, 20, 900)):
        rakit.LAMPU.append((X + a * s, Y - 8, zz * s, p, (1, .76, .5)))


def koro(x, y):
    """tungku dupa perunggu beratap di depan Daibutsu, asap tipis"""
    g = rakit.G(x, y, 0, 1.1, "occ", (1.4, .9))
    g.kotak("batu", 0, 0, 0, 4.4, 4.4, .6)
    for a in (-1, 1):
        for q in (-1, 1):
            g.tiang("perunggu", a * 1.2, q * 1.2, .6, .25, 1.2)
    g.tiang("perunggu", 0, 0, 1.6, 1.9, 1.6, 2.3, 16), g.tiang("perunggugelap", 0, 0, 3.15, 2.1, .2, n=16)
    for a in (-1, 1):
        g.tiang("perunggu", a * 1.6, 0, 3.3, .14, 1.6)
    g.atap("limas", 4.6, 4.6, 1.6, 4.9, m="perunggu", naik=.6, rusuk=.4, tebal=.2), g.gumpal("perunggu", 0, 0, 6.7, .35, 1.2, 0, 6)
    for k in range(2):
        g.gumpal("asap", rng.uniform(-.5, .5), rng.uniform(-.4, .4), 6.9 + k * .7, .3 + k * .1, 1.6, .2, 5)
    g.selesai()


def es_krim(x, y, krim="krimmatcha"):
    """papan es krim lembut raksasa di depan toko"""
    g = rakit.G(x, y, 0, 1, "occ", (.6, .5))
    g.tiang("batu", 0, 0, 0, .6, .4), g.tiang("logam", 0, 0, .4, .1, 2)
    g.tabung("wafer", [(0, 0, 2.3), (0, 0, 4.4)], [.1, .75], 10)
    for k in range(4):
        g.gumpal(krim, 0, 0, 4.6 + k * .55, .8 - k * .17, .6, .05, 9)
    g.selesai()


def komachi_mon(x, y):
    """gerbang merah bergaya torii di ujung Komachi-dori dengan papan 小町通り"""
    g = rakit.G(x, y, 0, .85, "occ")
    for a in (-1, 1):
        g.tiang("merah", a * 4, 0, 0, .35, 7.4), g.tiang("hitam", a * 4, 0, 0, .45, .8)
    g.kotak("merah", 0, 0, 6.2, 9.6, .4, .5), g.kotak("merah", 0, 0, 7.4, 11, .6, .6), g.kotak("hitam", 0, 0, 8, 11.6, .8, .3)
    g.kotak("hitam", 0, -.3, 3.9, 6.2, .2, 2), g.tulis("小町通り", 0, -.42, 4.9, 1.35, "putih", tebal=.03)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a * 4, 0) for a in (-1, 1)], "r": [.5, .5]}
    g.selesai()


def stasiun(x, y):
    """stasiun Kamakura kecil: dinding krem, atap pelana merah bata, menara jam (seperti jam stasiun lama), papan nama"""
    g = rakit.G(x, y, 0, 1)
    w, d = 14, 7
    g.kotak("batu", 0, d / 2, 0, w + .6, d + .6, .3), g.kotak("krem", 0, d / 2, .3, w, d, 4.6)
    g.kotak("kaca", 0, -.05, .3, 5, .12, 3.2), g.kotak("terang", 0, -.1, .6, 4.4, .1, 2.6)
    for a in (-4.6, 4.6):
        g.kotak("kaca", a, -.05, 1.6, 2.2, .12, 1.8)
    g.atap("pelana", w + 1.6, d + 1.8, 2.8, 4.9, y=d / 2, m="atapbata", naik=.2, tebal=.3, putar=True)
    g.kotak("krem", 0, d / 2, 7, 2.4, 2.4, 3.2), g.atap("limas", 3.2, 3.2, 1.6, 10.2, y=d / 2, m="atapbata", naik=.2, tebal=.2)
    cakram(g, "putih", 0, d / 2 - 1.25, 8.8, .85, .1, 20), g.kotak("hitam", 0, d / 2 - 1.4, 8.8, .1, .08, .7), g.kotak("hitam", .25, d / 2 - 1.4, 8.8, .55, .08, .1)
    g.kotak("putih", 0, -.3, 3.9, 6.4, .2, 1.1), g.tulis("鎌倉駅", 0, -.42, 4.45, .95, "hitam", tebal=.02)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 2, 4, 900, (1, .8, .55)))


def peron(x0, x1):
    """peron trem kecil di sisi utara rel dengan atap pendek dan papan stasiun"""
    xc = (x0 + x1) / 2
    g = rakit.G(xc, REL - 3.3)
    L = (x1 - x0) * 1.6
    g.kotak("dakabu", 0, 1.4, 0, L, 2.8, .9), g.kotak("kuningcat", 0, .1, .9, L, .3, .02)
    for a in np.linspace(-L / 2 + 1.5, L / 2 - 1.5, 4):
        g.tiang("logam", a, 1.9, .9, .14, 3.6)
    g.kotak("hijautram", 0, 1.6, 4.5, L - 1, 2.6, .25)
    g.kotak("putih", 0, 1.4, 2.4, 4.4, .12, 1.1), g.tulis("鎌倉", 0, 1.3, 3, .75, "hitam", tebal=.02), g.tulis("しおかぜ電鉄", 0, 1.3, 2.55, .32, "hijautram", tebal=.01)
    g.selesai()


def rel(x0, x1):
    g = rakit.G(50, REL, kelas="lantai")
    a0, a1 = (x0 - 50) * 1.6, (x1 - 50) * 1.6
    for a in np.arange(a0, a1, 1.5):
        g.kotak("kayutua", a, 2.2, .02, .6, 3.8, .16)
    for q in (1.1, 3.3):
        g.kotak("logam", (a0 + a1) / 2, q, .18, a1 - a0, .2, .22)
    g.selesai()


def trem(x, n=2):
    """trem dua gerbong hijau tua di bawah, krem di atas, pantograf di atap"""
    g = rakit.G(x, REL)
    L = 12
    for i in range(n):
        a = (i - (n - 1) / 2) * (L + .6)
        g.kotak("besi", a, 2.2, .3, L - 2, 3, .8)
        g.kotak("hijautram", a, 2.2, 1, L, 3.8, 2.2), g.kotak("krem", a, 2.2, 3.2, L, 3.8, 1.9), g.kotak("hijautram", a, 2.2, 5.1, L, 3.8, .35)
        g.kotak("abu", a, 2.2, 5.45, L - .6, 3.4, .4)
        for k in range(5):
            g.kotak("kaca", a - 4.4 + k * 2.2, .26, 3.5, 1.6, .1, 1.3)
        g.kotak("kuningcat", a, .28, 2.95, L, .08, .14)
        for q in (-3.6, 3.6):
            cakram(g, "karet", a + q, .25, .7, .55)
    for sx in (-1, 1):
        e = sx * (n * (L + .6) / 2 - .3)
        g.kotak("kaca", e, 2.2, 3.4, .14, 3, 1.5), g.kotak("terang", e, 1, 1.6, .14, .5, .35), g.kotak("terang", e, 3.4, 1.6, .14, .5, .35)
    g.kotak("hitam", -n * (L + .6) / 2 + .2, 2.2, 4.95, .15, 2, .45), g.tulis("鎌倉", -n * (L + .6) / 2 + .05, 2.2, 5.15, .32, "putih", tebal=.01)
    for p in ([(-2, 1.2, 5.9), (0, 2.2, 7.4), (2, 1.2, 5.9)], [(-2, 3.2, 5.9), (0, 2.2, 7.4), (2, 3.2, 5.9)]):
        g.tabung("besi", p, .07, 4)
    g.kotak("besi", 0, 2.2, 7.4, .3, 3, .12)
    g.selesai()


def fumikiri(x, y, kanan=False):
    """tiang perlintasan: tiang belang, tanda silang, dua lampu merah, palang terangkat"""
    g = rakit.G(x, y, 0, 1, "occ", (.5, .4))
    g.tiang("batu", 0, 0, 0, .45, .3)
    for k in range(8):
        g.tiang("kuningcat" if k % 2 else "hitam", 0, 0, .3 + k * .6, .14, .6)
    for r in (.6, -.6):
        g.kotak("kuningcat", 0, -.2, 5.5, 2.6, .1, .4, 0, r), g.kotak("hitam", 0, -.22, 5.5, 2.6, .1, .14, 0, r)
    g.kotak("hitam", 0, -.15, 4.1, 2.4, .12, .4)
    for a in (-.85, .85):
        cakram(g, "lampumerah", a, -.24, 4.3, .36, .1, 14)
    sx = 1 if kanan else -1
    g.kotak("besi", sx * .5, .1, 1.2, .7, .5, .9)
    for k in range(6):
        g.kotak("kuningcat" if k % 2 else "hitam", sx * .5, .4, 2 + k * .9, .18, .18, .9)
    g.selesai()


def ajisai(x, y, s=.95, pink=False):
    b.semak(x, y, s, "ajisaim" if pink else "ajisai")


def kamakura():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("perunggu", "#71877a", .5, .16, .4, logam=.3), bahan("perunggugelap", "#3e4a44", .6, .1, logam=.2)
    bahan("lumut", "#5e8f3a", .95, .25, .8), bahan("asap", "#eceae4", .9, .05)
    bahan("ajisai", "#6f86d6", .9, .2, .5), bahan("ajisaim", "#c77fc0", .9, .2, .5), bahan("senbei", "#d8b278", .9, .1)
    bahan("hijautram", "#2f6a43", .55, .05), bahan("wafer", "#d9a45c", .85, .1), bahan("krimmatcha", "#a9c77a", .7, .04)
    bahan("lampumerah", "#d8261e", .5, 0, nyala=1.2 if m else .1)
    rakit.TINGGI = tinggi
    pita = rakit.persen((0, 0, 0))[1] - rakit.persen((0, 0, H))[1]
    t = Tanah("rumput")
    # dataran Hachimangu, jalan batu ke tangga, torii, Komachi-dori
    t.poli("kerikil", [(-5, 6), (36, 6), (36, TEPI + 1), (-5, TEPI + 1)])
    t.jalan("batu", [(19.5, TEPI + pita + 1), (19.5, 60)], 4.6)
    t.poli("ubin", [(-5, 60), (46, 60), (46, 75), (-5, 75)])
    # halaman Kotoku-in: kerikil, jalan batu ke Daibutsu
    t.poli("kerikil", [(45, 12), (79, 12), (79, 73), (45, 73)])
    t.jalan("batu", [(61, 75), (61, 50)], 5)
    t.poli("ubin", [(45, 73), (79, 73), (79, 76.2), (45, 76.2)])
    # laut Shonan dan pantai di kanan
    t.poli("tanah", [(84, 20), (105, 16), (105, 76.5), (84, 76.5)], 200)
    t.poli("air", [(90, 20), (105, 16), (105, 74), (93, 74), (90, 50)])
    # rel trem (kerikil) dan perlintasan
    t.poli("kerikil", [(-5, REL - 3.4), (105, REL - 3.4), (105, REL + .4), (-5, REL + .4)])
    for x in (19.5, 61):
        t.poli("aspal", [(x - 3, REL - 3.4), (x + 3, REL - 3.4), (x + 3, REL + .4), (x - 3, REL + .4)])
        t.jalan("batu", [(x, REL + .4), (x, 87)], 5)
    t.poli("trotoar", [(-5, 86), (105, 86), (105, 105), (-5, 105)])
    t.bangun(5000)

    # Tsurugaoka Hachimangu: tebing, tangga besar, gerbang merah dua tingkat, koridor, aula utama
    tebing(19.5, 9)
    oishidan(19.5, 9, 12, 1.25, pita)
    b.balai(19.5, 9, 22, 9, atap="gentergelap", H=6, tiang="merah", dinding="merah", papan="八幡宮", s=.9)
    b.gerbang(19.5, 19.5, w=9, h=6.4, merah=True, atap="gentergelap", s=.85, d=5, H=3.4, papan="八幡宮", tingkat=2)
    kairo(1, 13.5, 19.5), kairo(25.5, 35, 19.5)
    for x in (12, 27):
        b.lentera(x, TEPI + pita + 2.5, .8)
    b.torii(19.5, 47, 1.05)
    papan_kayu(25.5, 47.5, "鶴岡八幡宮", .8)
    for x, y in ((2, 3), (9, 1), (31, 2), (38, 8), (38, 16), (-1, 15)):
        b.pohon(x, y, pohon_musim("daun") if x % 3 else pohon_musim("sakura"), .85)
    for x, y in ((4, 33), (11, 38), (30, 35), (37, 40), (41, 28), (42, 18), (3, 46), (34, 50)):
        b.pohon(x, y, pohon_musim("sakura") if y % 2 else pohon_musim("daun"), .8)
    for x, y in ((13, 44), (26, 42), (13, 54), (26, 55)):
        ajisai(x, y, .9, x > 20)
    # Komachi-dori: toko-toko di sisi utara, gerbang merah di ujung selatan
    kota.SKALA = 1.1
    kota.ruko(5.5, 59.5, 10, 2, "krem", ("senbei",), "せんべい", "#7a5230")
    kota.SKALA = 1.0
    b.machiya(13, 60, 10.5, 9, "#3e6b3a", "抹茶", "茶房", s=1.0)
    kota.SKALA = 1.1
    kota.ruko(26.5, 59.5, 10, 2, "krempucat", (), "ソフト", "#5e8f3a")
    kota.SKALA = 1.0
    b.machiya(36.5, 60, 12, 9, "#2f5f8a", "しらす", "しらす丼", s=1.0)
    es_krim(30.5, 61.5)
    b.nobori(9.6, 61.2, "#7a5230", "せんべい"), b.nobori(23, 61.2, "#5e8f3a", "抹茶ソフト"), b.nobori(42, 61.2, "#2f5f8a", "しらす丼"), b.nobori(17, 61.2, "#3e6b3a", "抹茶")
    komachi_mon(19.5, 74.5)
    for x in (6, 32):
        b.bangku(x, 72)
    # Kotoku-in: Daibutsu, tungku dupa, gerbang Niomon, tembok, lentera, ajisai
    daibutsu(61, 45, 1.55)
    koro(61, 56)
    b.gerbang(61, 71, w=10, h=6.2, merah=False, atap="genteng", s=.9, d=5, H=3.6, papan="高徳院")
    b.tembok(44, 71, 55.6, 71, 2.6), b.tembok(66.4, 71, 79, 71, 2.6)
    for y in range(16, 70, 6):   # pagar tanaman di sisi halaman
        b.semak(45.5, y, .8), b.semak(77.5, y + 3, .8)
    for x, y in ((53, 50), (69, 50), (53, 61), (69, 61)):
        b.lentera(x, y, .8)
    for y in (53, 58, 63, 68):
        ajisai(56, y, .9, y % 10 == 0), ajisai(66, y, .9, y % 10 != 0)
    papan_kayu(70.5, 74.5, "鎌倉大仏", .8)
    for x, y in ((48, 16), (55, 13), (67, 13), (74, 16), (49, 28), (74, 28), (48, 40), (75, 40), (49, 62), (74, 62)):
        b.matsu(x, y, .85) if (x + y) % 3 == 0 else b.pohon(x, y, pohon_musim("sakura" if y < 30 else "daun"), .85)
    # tepi kanan: bukit hutan, pantai, laut
    for x, y in ((83, 2), (92, 1), (100, 4), (86, 10), (96, 12), (81, 15)):
        b.pohon(x, y, pohon_musim("daun"), .85)
    for x, y in ((82, 40), (82, 58), (85, 70)):
        b.matsu(x, y, .85)
    for x, y in ((81, 30), (81, 50), (81, 66)):
        ajisai(x, y, .9, x % 2 == 0)
    # rel trem jalur pantai, peron, trem, perlintasan
    rel(-5, 105)
    peron(0, 13)
    trem(80)
    for x in (19.5, 61):
        fumikiri(x - 3.6, REL + 1.6), fumikiri(x + 3.6, REL - 3.2, True)
    # stasiun dan halte di kiri bawah
    stasiun(6, 86)
    kota.SKALA = 1.25
    kota.halte(18, 91, .85, tujuan="鎌倉駅・大仏・八幡宮")
    kota.mesin_minum(31, 85.5, "hijautoko")
    kota.SKALA = 1.0
    for x, y in ((25, 84), (38, 84), (50, 84), (72, 84), (80, 84), (92, 84)):
        ajisai(x, y, .75, x % 4 == 0)
    for x, y in ((44, 97), (78, 97), (98, 96)):
        b.semak(x, y, .8, "azalea")
    b.pohon(97, 84, pohon_musim("daun"), .7)
    kota.lampu_taman(((4, 92), (40, 89), (66, 89), (88, 89)))
    for x, y, z, p in ((19.5, 20, H + 9, 1500), (8, 20, H + 4, 600), (31, 20, H + 4, 600), (19.5, 46, 6, 700), (19.5, 72, 5, 700),
                       (5.5, 62, 5, 700), (13, 62, 5, 700), (26.5, 62, 5, 700), (36.5, 62, 5, 700), (61, 70, 6, 900), (61, 54, 4, 600)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y - 2, z, p, (1, .7, .42)))
