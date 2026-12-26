"""Akihabara: deretan gedung bertabur papan nama, jalan khusus pejalan kaki, jembatan kereta hijau di ujung jalan, halte bus di depan.
Pintu game center di (18.5, 58), menara radio (67, 58), kafe maid (79.5, 58), stasiun (92.5, 58), halte (18, 92): cocok dengan scene `akihabara` di js/dunia.js.
Semua papan dan gambar rekaan sendiri, tanpa logo merek."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import Tanah, bahan, rng

DEPAN = 57   # garis muka gedung (persen y)
PAPAN = {"merah2": "#e02d2a", "kuning2": "#ffc72e", "biru2": "#1f6fd6", "toska2": "#13a8a0", "pink2": "#ff5fa2", "ungu2": "#7a4fd0", "hijau2": "#1f9a52", "jingga2": "#ff8128", "putih2": "#fff8ea", "hitam2": "#24222e"}


def tegak(g, teks, x, z, w, h, latar, huruf, y=0.0, tebal=1.0):
    """papan nama tegak: satu huruf per baris; z = tepi bawah"""
    g.kotak("logam", x, y - tebal / 2 + .06, z - .16, w + .32, tebal, h + .32), g.kotak(latar, x, y - tebal / 2 - .1, z, w, tebal, h)
    n = len(teks)
    for i, t in enumerate(teks):
        g.tulis("｜" if t == "ー" else t, x, y - tebal - .16, z + h - (i + .5) * h / n, min(w * .82, h / n * .92), huruf, gemuk=.035)


def datar(g, teks, x, z, w, h, latar, huruf, y=0.0, tebal=.7):
    """papan nama mendatar"""
    g.kotak("logam", x, y - tebal / 2 + .06, z - .16, w + .32, tebal, h + .32), g.kotak(latar, x, y - tebal / 2 - .1, z, w, tebal, h)
    g.tulis(teks, x, y - tebal - .16, z + h / 2, min(h * .8, (w - .6) / len(teks) * .98), huruf, gemuk=.035)


def gambar(g, jenis, x, z, w, h, latar, y=0.0):
    """papan bergambar: kucing, bintang, atau stik game dari bentuk sederhana"""
    g.kotak("logam", x, y - .3, z - .2, w + .4, .7, h + .4), g.kotak(latar, x, y - .42, z, w, .7, h)
    c, k, q = z + h / 2, min(w, h) / 2, y - .8
    bulat = lambda m, a, e, r, lapis=0: kota.cakram(g, m, x + a * k, q - lapis * .07, c + e * k, r * k, .06, 24)
    segi = lambda m, titik, lapis=0: g.mesh(m, [(x + a * k, q - lapis * .07 - .06, c + e * k) for a, e in titik], [tuple(range(len(titik)))])
    if jenis == "kucing":
        for s in (-1, 1):
            segi("putih2", [(s * .62, .1), (s * .56, .86), (s * .1, .5)][::s]), segi("pink2", [(s * .5, .3), (s * .5, .68), (s * .26, .5)][::s], 1)
        bulat("putih2", 0, -.08, .68)
        for s in (-1, 1):
            bulat("hitam2", s * .27, 0, .12, 2), bulat("putih2", s * .27 + .04, .05, .04, 3), bulat("pink2", s * .44, -.24, .1, 2)
        bulat("pink2", 0, -.16, .06, 2), segi("hitam2", [(-.14, -.3), (.14, -.3), (0, -.4)], 2)
    elif jenis == "bintang":
        t = [(math.cos(math.pi / 2 + i * math.pi / 5) * (.8 if i % 2 == 0 else .36), math.sin(math.pi / 2 + i * math.pi / 5) * (.8 if i % 2 == 0 else .36)) for i in range(10)]
        segi("kuning2", t)
        for s in (-1, 1):
            bulat("hitam2", s * .16, .02, .07, 1)
        segi("merah2", [(-.13, -.16), (.13, -.16), (0, -.3)], 1)
    else:   # stik game
        segi("putih2", [(-.55, -.34), (.55, -.34), (.55, .32), (-.55, .32)])
        for s in (-1, 1):
            bulat("putih2", s * .55, -.05, .38)
        segi("hitam2", [(-.7, -.08), (-.32, -.08), (-.32, .06), (-.7, .06)], 1), segi("hitam2", [(-.58, -.2), (-.44, -.2), (-.44, .18), (-.58, .18)], 1)
        for a, e, m in ((.4, 0, "merah2"), (.64, 0, "biru2"), (.52, .13, "kuning2"), (.52, -.13, "hijau2")):
            bulat(m, a, e, .08, 1)


def gedung(x, w, h, m, d=11, bawah="kaca", atas=6.2, kosong=()):
    """badan gedung: lantai toko terbuka, jendela tiap lantai, atap bermesin. kosong = rentang (x0, x1, z0, z1) yang tertutup papan"""
    g = rakit.G(x, DEPAN)
    g.kotak("beton2", 0, d / 2, 0, w + .4, d + .4, .35), g.kotak(m, 0, d / 2, .35, w, d, h)
    n, k = int((h - atas - 1) / 2.7), max(3, int(w / 2.4))
    for i in range(n):
        z = atas + 1 + i * 2.7
        g.kotak("beton3", 0, -.08, z - .45, w + .1, .3, .22)
        for j in range(k):
            a = -w / 2 + (j + .5) * w / k
            if any(p < a < q and r < z + .8 < t for p, q, r, t in kosong):
                continue
            g.kotak("terang" if rng.random() < (.7 if rakit.MALAM else .2) else "kacakota", a, -.06, z, w / k * .74, .16, 1.7)
    kota.atap_datar(g, w, d, h + .5)
    for a in (-w / 4, w / 9):
        kota.ac(g, a, d * .6, h + .7)
    g.tiang("logam", w / 3, d * .6, h + .6, 1.2, 1.9, n=14), g.tiang("biru", w / 3, d * .6, h + 2.5, 1.25, .3, .5, 14)
    if bawah == "kaca":
        g.kotak("terang", 0, -.05, .5, w - 1, .2, 4.4)
        for a in np.linspace(-w / 2 + .4, w / 2 - .4, max(4, int(w / 2.6))):
            g.kotak("logam", a, -.22, .4, .22, .2, 4.6)
        g.kotak("karet", 0, -.28, .4, 4.6, .14, 4.3)
        for a in (-1.1, 1.1):
            g.kotak("terang", a, -.4, .5, 1.95, .1, 4)
    X, Y = rakit.dunia(x, DEPAN)
    for a in (-w / 4, w / 4):
        rakit.LAMPU.append((X + a, Y - 6, 6, 330, (1, .78, .55)))
    return g


def rak_dagangan(g, a, b_, z=.35):
    """meja etalase penuh kotak warna-warni di depan toko"""
    for x in np.arange(a + .9, b_ - .5, 1.9):
        g.kotak("nasi", x, -1.1, z, 1.75, 1.3, 1.2)
        for i in range(3):
            g.kotak(("biru2", "merah2", "kuning2", "toska2", "pink2", "ungu2")[int(rng.integers(6))], x - .55 + i * .55, -1.2, z + 1.2, .46, .5, rng.uniform(.5, 1))


def game_center():
    w, h = 26, 23
    g = gedung(18.5, w, h, "merah2", bawah="", kosong=((-13, 13, 6, 30),))
    # lantai dasar terbuka: deretan mesin capit
    g.kotak("putih2", 0, -.02, .4, w - 1, .2, 5), g.kotak("karet", 0, -.14, .4, 4.4, .1, 4.8)
    for i, a in enumerate((-10.6, -7.6, -4.6, 4.6, 7.6, 10.6)):
        c = ("pink2", "toska2", "kuning2", "ungu2", "jingga2", "biru2")[i]
        g.kotak(c, a, -1.1, .35, 2.5, 2, 1.5), g.kotak("kacabening", a, -.9, 1.85, 2.3, 1.5, 2.1), g.kotak(c, a, -1.1, 3.95, 2.5, 2, .7)
        g.kotak("terang", a, -2.14, 4.1, 2, .06, .4)
        for q in range(5):
            g.gumpal(("putih2", "kuning2", "pink2", "toska2")[(i + q) % 4], a - .8 + q * .4, -1.72, 2.15 + .25 * (q % 2), .3, 1, 0, 6)
        g.tiang("logam", a + .2, -1.5, 3.2, .07, .8, n=6), g.gumpal("logam", a + .2, -1.5, 3.2, .2, .7, 0, 6)
    kota.kanopi(g, 0, -.1, 6.5, w - .2, 2.6, "#e02d2a")
    datar(g, "ゲームセンター", 0, 6.9, w - 2, 3.2, "kuning2", "merah2", y=-.3)
    for z in (6.75, 10.3):   # deretan bohlam
        for a in np.linspace(-w / 2 + 1, w / 2 - 1, 17):
            g.gumpal("bohlam", a, -1.25, z, .2, 1, 0, 5)
    gambar(g, "kucing", -4.4, 11.4, 13.5, 10.6, "toska2")
    tegak(g, "クレーン", 5, 11.4, 3, 10.6, "putih2", "merah2")
    tegak(g, "ゲーム", 9.6, 11.4, 4.2, 10.6, "biru2", "putih2")
    datar(g, "GAME", 0, h + 1.4, 15, 4, "ungu2", "kuning2", y=.6)
    for a in (-6, 6):
        g.kotak("logam", a, .9, h + .5, .3, .3, 1.2)
    g.selesai()


def menara_radio():
    w, h = 22, 25
    g = gedung(67, w, h, "putih2", kosong=((-11, 11, 6, 9.6), (5, 11, 6, 30), (-11, -4.6, 9, 22)))
    datar(g, "ラジオ・電子部品", -2.7, 6.2, 15.6, 2.6, "biru2", "putih2", y=-.2)
    tegak(g, "世界の無線会館", 8, 6.4, 4.4, 20.4, "kuning2", "hitam2", tebal=1.4)
    gambar(g, "bintang", -7.6, 10.2, 5.6, 8.4, "biru2")
    datar(g, "パソコン", -2.4, 20.4, 14.4, 3, "merah2", "putih2")
    rak_dagangan(g, -10.6, -3), rak_dagangan(g, 3, 6)
    for a in (-6, -2):   # antena
        g.tiang("logam", a, 5, h + .5, .12, 5, n=6)
        for q in range(3):
            g.kotak("logam", a, 5, h + 2.6 + q, 2.4 - q * .5, .1, .1)
    g.selesai()


def kafe_maid():
    w, h = 16, 18.5
    g = gedung(79.5, w, h, "sakura", kosong=((-8, 8, 6, 9.8), (3, 8, 6, 30)))
    kota.kanopi(g, 0, -.1, 6.4, w - .3, 2.2, "#ff5fa2")
    datar(g, "メイド喫茶", 0, 6.8, 13.6, 2.7, "putih2", "pink2", y=-.2)
    tegak(g, "カフェ", 5.8, 10.4, 3, 8, "pink2", "putih2")
    gambar(g, "kucing", -2.4, h + 1, 8, 6, "pink2", y=1)
    for a in (-6.4, 6.4):
        kota.pot(g, a, -1.6, .95, "azalea")
    g.selesai()


def stasiun():
    w, h = 23, 10.5
    g = rakit.G(92.8, DEPAN)
    d = 12
    g.kotak("beton2", 0, d / 2, 0, w + .6, d + .6, .4), g.kotak("nasi", 0, d / 2, .4, w, d, h), g.kotak("terang" if rakit.MALAM else "kacakota", 0, -.04, 7.4, w - 1, .2, 3)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 10):
        g.kotak("nasi", a, -.18, 7.3, .25, .2, 3.2)
    g.kotak("karet", 0, -.06, .4, 13, .2, 4.8)
    for i, a in enumerate(np.linspace(-5.2, 5.2, 6)):   # gerbang tiket
        g.kotak("logam", a, -.7, .4, .6, 1.6, 1.7), g.kotak("strip", a, -1.52, 1.5, .4, .06, .3)
    for a in (-9, 9):
        g.kotak("terang", a, -.1, 1.2, 3.4, .2, 3.4)
    g.kotak("hijau2", 0, -1.7, 5.5, w + 1, 3.4, .4)
    datar(g, "秋葉原駅", -4.6, 5.5, 12.6, 2.2, "putih2", "hitam2", y=-3.2, tebal=.4), datar(g, "電気街口", 6.2, 5.5, 8, 2.2, "kuning2", "hitam2", y=-3.2, tebal=.4)
    kota.atap_datar(g, w, d, h + .5)
    kota.cakram(g, "nasi", 0, -.3, 9.4, 1.3, .3, 24), kota.cakram(g, "hitam2", 0, -.62, 9.4, .14, .05, 10)   # jam
    g.kotak("hitam2", 0, -.64, 9.4, .14, .05, .9), g.kotak("hitam2", .3, -.64, 9.34, .7, .05, .14)
    g.selesai()
    X, Y = rakit.dunia(92.8, DEPAN)
    rakit.LAMPU.append((X, Y - 6, 6, 520, (1, .88, .7)))


def rel(y=30):
    """jembatan baja hijau selebar peta + kereta bergaris kuning"""
    g = rakit.G(50, y)
    g.kotak("bajahijau", 0, 3.5, 6.2, 210, 8, 2.4), g.kotak("bajatua", 0, -.6, 6, 210, .4, .5), g.kotak("bajatua", 0, -.6, 8.4, 210, .4, .4)
    for a in np.arange(-100, 101, 4):
        g.kotak("bajatua", a, -.6, 6.2, .3, .3, 2.4)
    for a in (-92, -76, -60, -44, -28, -13.4, 13.4, 28, 44, 60, 76, 92):
        for q in (.6, 6.4):
            g.tiang("bajahijau", a, q, 0, .7, 6.3, n=12), g.kotak("beton3", a, q, 0, 2, 2, .8)
    datar(g, "秋葉原電気街", 0, 5.6, 17, 3, "putih2", "bajahijau", y=-.75, tebal=.4)
    for i in range(5):   # gerbong
        a = -62 + i * 27
        g.kotak("perak", a, 3.5, 9.3, 26, 5, 5), g.kotak("dakterang", a, 3.5, 14.3, 25.4, 4.4, .5), g.kotak("kuning2", a, 3.5, 10.2, 26.06, 5.06, .7), g.kotak("logam", a + 4, 3.5, 14.8, 6, 3, .6)
        for q in np.linspace(-10.5, 10.5, 7):
            g.kotak("terang" if rakit.MALAM or i % 2 else "kaca", a + q, .96, 11.5, 2.4, .1, 1.7)
        for q in (-7, 0, 7):
            g.kotak("logam", a + q, .94, 9.6, .12, .1, 4)
    for a in np.arange(-96, 97, 24):   # tiang listrik kereta
        g.kotak("bajatua", a, 7.4, 8.6, .4, .4, 9.6), g.kotak("bajatua", a, 4, 17.6, .3, 7, .3)
    g.tabung("karet", [(-105, 3.5, 17.4), (105, 3.5, 17.4)], .07, 4)
    g.selesai()


def gacha(x, y, n=4):
    """deretan mesin kapsul dua tingkat"""
    g = rakit.G(x, y, 0, 1.15, "occ", {"kotak": [n * 1.35, 1.8]})
    for i in range(n):
        for z in (0, 2.3):
            a, c = -(n - 1) * .95 + i * 1.9, ("merah2", "toska2", "kuning2", "pink2", "biru2", "ungu2")[(i + int(z)) % 6]
            g.kotak(c, a, .8, z, 1.75, 1.5, 1), g.kotak("kacabening", a, .85, z + 1, 1.55, 1.3, 1.15), g.kotak(c, a, .8, z + 2.1, 1.75, 1.5, .2)
            kota.cakram(g, "putih2", a, .04, z + .55, .32, .1, 12), g.kotak("logam", a, -.1, z + .48, .4, .1, .14)
            for q in range(6):
                g.gumpal(("putih2", "merah2", "kuning2", "biru2", "hijau2")[(i + q) % 5], a - .45 + .45 * (q % 3), .34, z + 1.25 + .4 * (q // 3), .22, 1, 0, 5)
    g.selesai()


def pembatas(x, y):
    """papan jalan khusus pejalan kaki"""
    g = rakit.G(x, y, 0, 1.6, "occ", (2.4, .6))
    for a in (-1.7, 1.7):
        g.kotak("kuning2", a, 0, 0, .3, 1.2, 1.7)
    for i in range(6):
        g.kotak("hitam2" if i % 2 else "kuning2", -1.75 + i * .7, 0, 1, .7, .2, .6)
    g.kotak("putih2", 0, 0, 1.8, 5, .24, 1.5), g.tulis("歩行者天国", 0, -.2, 2.55, .82, "biru2", gemuk=.02)
    g.selesai()


def huruf_akiba(x, y):
    g = rakit.G(x, y, 0, 1, "occ", {"kotak": [11, 2]})
    g.kotak("hitam2", 0, 1, 0, 17.5, 2.6, .5)
    for i, (t, m) in enumerate(zip("AKIBA", ("pink2", "kuning2", "toska2", "jingga2", "ungu2"))):
        g.tulis(t, (-6.4, -3, 0, 3, 6.4)[i], 1, 2.75, 5, m, 90, .5, .14)
    g.selesai()


def taksi(x, y, warna, yaw=0):
    kota.mobil(x, y, warna, yaw, 1)
    g = rakit.G(x, y, yaw, kota.SKALA, "hias")
    g.kotak("terang", -.6, 2, 4.3, 1.6, .8, .7)
    g.selesai()


def akihabara():
    kota.bahan_kota()
    for n, w in PAPAN.items():   # papan menyala; "putih2" dan "hitam2" lebih redup supaya hurufnya tetap terbaca
        bahan(n, w, .6, .02, nyala=0 if n == "hitam2" else (.13 if rakit.MALAM else .2) if n == "putih2" else .2 if rakit.MALAM else .25)
    bahan("bohlam", "#ffe08a", .5, 0, nyala=2.2), bahan("bajahijau", "#1f8a55", .55, .06), bahan("bajatua", "#176b43", .55, .06), bahan("perak", "#d5dade", .4, .04)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6), bahan("langit", "#8fc8ee", .5, .06)
    t = Tanah("beton")
    t.poli("aspal", [(-4, 33), (104, 33), (104, 41), (-4, 41)])
    t.poli("trotoar", [(38, 24), (62, 24), (63, 62), (37, 62)]), t.poli("aspal", [(43.6, 24), (56.4, 24), (57.4, 66), (42.6, 66)])
    kota.garis_putus(t, [(50, 32), (50, 60)])
    t.poli("trotoar", [(-4, 54), (42.6, 54), (42.6, 64.5), (-4, 64.5)]), t.poli("trotoar", [(57.4, 54), (104, 54), (104, 64.5), (57.4, 64.5)])
    t.poli("aspal", [(-4, 64.5), (104, 64.5), (104, 81), (-4, 81)])   # jalan khusus pejalan kaki
    kota.garis_putus(t, [(-2, 72.8), (40, 72.8)]), kota.garis_putus(t, [(60, 72.8), (102, 72.8)])
    for i in range(10):   # zebra cross besar
        t.poli("marka", [(43.4 + i * 1.36, 65.5), (44.2 + i * 1.36, 65.5), (44.2 + i * 1.36, 80), (43.4 + i * 1.36, 80)])
    t.poli("trotoar", [(-4, 81), (104, 81), (104, 92.5), (-4, 92.5)]), t.poli("kuning", [(-4, 90.9), (104, 90.9), (104, 91.7), (-4, 91.7)])
    t.poli("aspal", [(-4, 92.5), (104, 92.5), (104, 104), (-4, 104)]), kota.garis_putus(t, [(-2, 98), (102, 98)])
    t.bangun(0)
    # kota di belakang rel
    for i, x in enumerate(np.arange(1, 101, 8.2)):
        teluk.menara(x, 12, 11, 6, (9, 11, 7.5, 10.5, 8.5, 11)[i % 6], ("beton2", "dindingputih", "langit", "krempucat", "beton3")[i % 5], 0)
    for i, x in enumerate((4, 13, 22, 31, 40, 50, 60, 69, 78, 87, 96)):
        teluk.menara(x, 22, 13, 6, (13, 10, 14.5, 11, 13, 9, 13.5, 10.5, 14, 11, 13)[i], ("biru", "krempucat", "dindinggelap", "salem", "dindingputih", "beton2", "krem", "biru", "dindingputih", "dindinggelap", "salem")[i], 2 if i % 4 == 2 else 0)
    rel(31)
    kota.SKALA = 1.1
    kota.mobil(46.6, 40, "tomat", 90, .8), kota.mobil(30, 39, "biru", 0, .75), kota.mobil(72, 39, "nasi", 180, .75)
    kota.SKALA = 1.0
    # deretan gedung
    g = gedung(4.8, 15.5, 20, "biru", kosong=((-8, 8, 6, 9.8), (3, 8, 6, 30)))
    datar(g, "家電・免税店", .6, 6.4, 13.4, 2.8, "putih2", "merah2", y=-.2), tegak(g, "家電", 5.4, 10.4, 4, 9.4, "merah2", "putih2"), gambar(g, "stik", 1.4, 21, 9, 5.6, "jingga2", y=1), rak_dagangan(g, -7.4, -2.6), rak_dagangan(g, 2.6, 7.4)
    g.selesai()
    game_center()
    g = gedung(33.6, 19.5, 21, "dindinggelap", kosong=((-10, 10, 6, 9.8), (-10, -4, 6, 30), (5, 10, 6, 30)))
    datar(g, "漫画・アニメ", 0, 6.4, 17, 2.8, "hijau2", "putih2", y=-.2), tegak(g, "フィギュア", -7, 10.2, 4, 11, "toska2", "putih2"), tegak(g, "カラオケ", 7.3, 10.2, 3.8, 11, "jingga2", "putih2"), gambar(g, "bintang", 0, 22, 9, 6, "pink2", y=1)
    rak_dagangan(g, -9.4, -2.8), rak_dagangan(g, 2.8, 9.4)
    g.selesai()
    menara_radio(), kafe_maid(), stasiun()
    # papan tegak yang menjorok ke jalan di celah antargedung dan di sudut jalan besar
    for x, teks, latar, huruf, z, h in ((10.3, "薬", "putih2", "hijau2", 8, 3.6), (26.9, "本", "kuning2", "hitam2", 8, 3.6), (40.6, "ラーメン", "merah2", "kuning2", 7, 12), (59.1, "カレー", "jingga2", "putih2", 7, 10), (74.4, "買取", "kuning2", "merah2", 8, 7), (85.2, "酒場", "merah2", "putih2", 6.4, 7)):
        g = rakit.G(x, DEPAN)
        tegak(g, teks, 0, z, 2.6, h, latar, huruf, y=-.6, tebal=1.2)
        g.kotak("logam", 0, -.2, z + h * .8, .3, 1.6, .3), g.kotak("logam", 0, -.2, z + h * .2, .3, 1.6, .3)
        g.selesai()
    for x, w in ((40.6, "#c8402f"), (59.1, "#e08a2a")):   # kedai sudut di bawah papannya
        g = rakit.G(x, DEPAN)
        g.kotak("kayu", 0, 3, 0, 3.4, 7, 6.6), g.kotak("terang", 0, -.55, 1, 2.8, .1, 3.4), b.noren(g, 0, -.8, 5, 3.4, 1.6, w), b.lampion(g, 0, -1.5, 5.6, "lampion", .6)
        g.selesai()
    # sisi jalan
    gacha(8, 62.6, 5), gacha(29.5, 62.6, 4)
    b.kios(68, 86, "#e02d2a", "buah", s=1.2), b.kios(81, 86, "#13a8a0", "sayur", s=1.2)
    b.nobori(74, 85, "#e02d2a", "たこ焼"), b.nobori(87.2, 85, "#13a8a0", "アイス")
    kota.SKALA = 1.2
    for x, c in ((58.8, "tomat"), (61.2, "biru")):
        kota.mesin_minum(x, 61.4, c)
    kota.halte(18, 91, .85, tujuan="千駄木・浅草"), kota.sepeda(31, 91, "tomat"), kota.sepeda(34, 91, "biru")
    kota.SKALA = 1.25
    taksi(66, 97.4, "kuning2"), taksi(86, 101.6, "hijautoko", 180), taksi(34, 101.6, "tomat", 180)
    kota.SKALA = 1.0
    pembatas(5.5, 74), pembatas(94.5, 74), pembatas(33, 74), pembatas(67, 74)
    huruf_akiba(50, 87)
    for x in (39.5, 60.5):
        b.bangku(x, 88, 0)
    for x, y in ((5, 88), (28, 85.5), (96, 89), (38.8, 50), (61.4, 50)):
        b.pohon(x, y, "daun", 1.05)
    for x, y in ((11.5, 88.5), (43.5, 90.3), (56.5, 90.3), (90.5, 89)):
        kota.bak_bunga(x, y)
    kota.lampu_taman(((25.5, 64.3), (41.2, 64.3), (58.8, 65), (73.4, 64.3), (86.5, 64.3), (14, 83), (36, 83), (63.5, 83), (92, 83)))
    X, Y = rakit.dunia(50, 73)   # pantulan neon di jalan
    for a, w in ((-58, (1, .4, .6)), (-26, (.4, .8, 1)), (8, (1, .5, .75)), (34, (1, .75, .35)), (62, (.5, 1, .8))):
        rakit.LAMPU.append((X + a, Y + 8, 9, 1500, w))
