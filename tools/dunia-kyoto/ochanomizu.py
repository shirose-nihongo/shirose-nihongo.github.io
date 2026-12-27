"""Ochanomizu / Shin-Ochanomizu: jurang hijau Sungai Kanda membelah peta dari atas ke bawah, jembatan lengkung Hijiribashi menyeberanginya,
kereta di tepi sungai dan kereta merah melintas di jembatan baja, katedral berkubah hijau, deretan toko gitar, kampus di bukit.

Arah peta diputar: kiri = sisi Yushima (utara sungai), kanan = Surugadai menuju Otemachi. Jalan utama y 55-62 dari tepi kiri sampai tepi kanan.
Tata letak dipadatkan, semua nama toko rekaan, tanpa logo merek atau perusahaan kereta."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
import shibuya as sb
from mathutils import Vector
from rakit import Tanah, bahan, rng
from sendagi import cakram, pohon_musim

JU, JS = 55, 62           # tepi utara dan selatan jalan utama (persen y)
KIRI, KANAN = 19, 49      # bibir jurang (persen x)
D, REL, AIR = 8.5, 7.6, 8.05   # dasar sungai, alas rel, dan muka air di bawah tanah kota


def _ss(t):
    t = min(1., max(0., t))
    return t * t * (3 - 2 * t)


def tinggi(x, y):
    """jurang Sungai Kanda: lereng kiri, sungai, tanggul, alas rel, lereng kanan"""
    if x <= KIRI or x >= KANAN:
        return 0.
    if x < 25:
        return -D * _ss((x - KIRI) / 6)
    if x < 33:
        return -D
    if x < 33.6:
        return -D + (D - REL) * _ss((x - 33) / .6)
    if x < 43:
        return -REL
    return -REL * (1 - _ss((x - 43) / 6))


def lokal(g, x, y, z=None):
    """titik persen (di bidang setinggi z, bawaan permukaan tanah) -> koordinat lokal grup g"""
    z = rakit.tinggi(x, y) if z is None else z
    return tuple(g.M.inverted() @ Vector((*rakit.dunia(x, y, z), z)))


def pada(z, *a, **k):
    """grup yang titik asalnya di bidang setinggi z (bukan di tanah jurang)"""
    simpan, rakit.TINGGI = rakit.TINGGI, lambda x, y: z
    try:
        return rakit.G(*a, **k)
    finally:
        rakit.TINGGI = simpan


def gitar(g, x, y, z, s, m):
    """gitar tegak menghadap depan; z = ujung bawah"""
    cakram(g, m, x, y, z + .62 * s, .62 * s, .12, 16), cakram(g, m, x, y, z + 1.42 * s, .46 * s, .12, 16)
    cakram(g, "karet", x, y - .12, z + 1.12 * s, .17 * s, .04, 10)
    g.kotak("kayutua", x, y - .08, z + 1.6 * s, .16 * s, .08, 1.5 * s), g.kotak("kayutua", x, y - .08, z + 3.05 * s, .3 * s, .1, .45 * s)


# ------------------------------------------------------------ jurang dan sungai
def sungai():
    g = rakit.G(29, 50, kelas="air")
    g.mesh("air", [lokal(g, x, y, -AIR) for x, y in ((23, -8), (34.5, -8), (34.5, 108), (23, 108))], [(0, 1, 2, 3)])
    g.selesai()


def tebing():
    """semak lebat menutup kedua lereng + pagar besi di bibir jurang (tidak bisa dilewati)"""
    g = rakit.G(34, 50, kelas="solid")
    hijau = (pohon_musim("daun"), pohon_musim("daunm"), pohon_musim("matsu"))
    for x0, x1 in ((KIRI + .4, 24.6), (43.4, KANAN - .4)):
        for y in np.arange(-4, 106, 2.1):
            if JU - 3 < y < JS + 5:
                continue
            for x in np.arange(x0, x1, 1.15):
                q = rng.uniform(-.3, .3)
                p = lokal(g, x + q, y + rng.uniform(-.6, .6))
                g.gumpal(hijau[int(rng.integers(3))], *p[:2], p[2] + .3, rng.uniform(1.1, 1.7), .75, .2, 6)
    for x in (KIRI, KANAN):   # pagar sepanjang bibir jurang, terputus di jembatan
        for y0, y1 in ((-4, JU - 1.4), (JS + .2, 106)):
            for z in (.55, 1.15):
                g.tabung("pagarhijau", [lokal(g, x, y, z) for y in np.linspace(y0, y1, 24)], .09, 5)
            for y in np.arange(y0, y1, 1.6):
                a = lokal(g, x, y, 0)
                g.tiang("pagarhijau", a[0], a[1], a[2], .1, 1.3, n=5)
    g.selesai()


def sepanjang(xi, z, y0, y1, skala=1, kelas="solid"):
    """grup memanjang ke utara mengikuti garis persen-x tetap (di dunia garis lurus yang sedikit miring karena perspektif).
    Titik asal di (xi, y1), sumbu-x lokal ke utara; mengembalikan (g, panjang sampai y0)"""
    A, B = np.array(rakit.dunia(xi, y1, z)), np.array(rakit.dunia(xi, y0, z))
    v = B - A
    return pada(z, xi, y1, math.degrees(math.atan2(v[1], v[0])), skala, kelas), float(np.hypot(*v))


def rel_sungai():
    """dua jalur kereta di tepi sungai, peron samping, kereta jingga dan kuning"""
    g = rakit.G(38.3, 50, kelas="solid")
    g.mesh("balas", [lokal(g, x, y, -REL + .2) for x, y in ((33.5, -8), (43.4, -8), (43.4, 108), (33.5, 108))], [(0, 1, 2, 3)])
    g.selesai()
    for xi in (35.6, 40.4):
        g, L = sepanjang(xi, -REL, -8, 108)
        for a in np.arange(.5, L, 1.3):
            g.kotak("gentercokelat", a, 0, .2, .5, 3, .14)
        for s in (-.9, .9):
            g.kotak("rel", L / 2, s, .34, L, .2, .22)
        g.selesai()
    g, L = sepanjang(43, -REL, 21, JU - 2)   # peron samping di kanan, utara jembatan
    g.kotak("peron", L / 2, 0, .2, L, 2.4, 1.1), g.kotak("kuningcat", L / 2, 1, 1.3, L, .35, .03)
    for a in np.arange(2, L - 1, 7):
        g.tiang("logam", a, -.5, 1.3, .14, 3.6, n=6)
    g.kotak("dakhijau", L / 2, 0, 4.9, L, 3.4, .3)
    g.selesai()
    for xi, y1, garis, ujung in ((35.6, 101, "keretajingga", 1), (40.4, JU - 3, "kuningtoko", -1)):
        k, _ = sepanjang(xi, -REL, 0, y1, .85)
        for i in range(3):
            sb.gerbong(k, i * 19, 19, 0, .3, garis, ujung if i == (2 if ujung > 0 else 0) else 0)
            for s in (-2.35, 2.35):   # garis warna di tepi atap supaya terbaca dari atas
                k.kotak(garis, i * 19 + 9.5, s, 5.7, 18.2, .55, .3)
        k.selesai()


def jembatan_merah(y=27):
    """jembatan baja kereta bawah tanah yang muncul sebentar menyeberangi sungai"""
    zd = -1.5
    g = pada(zd, 34, y, kelas="solid")
    (ax, ay, _), (bx, _, _) = lokal(g, KIRI + .5, y, zd), lokal(g, KANAN - .5, y, zd)
    cx, W, dp = (ax + bx) / 2, bx - ax, 6
    g.kotak("beton2", cx, ay + dp / 2, -.5, W, dp, .5)
    g.kotak("birubaja", cx, ay + .2, -2.1, W, .5, 1.8), g.kotak("birubaja", cx, ay + dp - .2, -2.1, W, .5, 1.8)
    for a in np.arange(ax + 1, bx, 2.4):
        g.kotak("birutua", a, ay - .1, -2.1, .25, .3, 1.8)
    for xi in (29, 38):   # pilar di sungai dan di antara rel
        p = lokal(g, xi, y + 1.5)
        g.kotak("beton3", p[0], ay + dp / 2, p[2], 1.4, dp - 1, -p[2] - 2)
    for x in (KIRI + .5, KANAN - .5):   # mulut terowongan di kedua lereng
        p = lokal(g, x, y, 0)
        g.kotak("beton3", p[0], ay + dp / 2, -3, 3, dp + 2, 3.2), g.kotak("karet", p[0] + (1.55 if x < 30 else -1.55), ay + dp / 2, -.4, .1, 5, 4.6)
    for s in (-1.3, 1.3):
        g.kotak("rel", cx, ay + dp / 2 + s, 0, W, .2, .22)
    g.selesai()
    k = pada(zd, *rakit.persen((rakit.dunia(KIRI + 2.4, y, zd)[0], rakit.dunia(34, y, zd)[1] + dp / 2, zd)), 0, .85, "solid")
    for i in range(3):
        a = i * 18
        sb.gerbong(k, a, 18, 0, .1, "putih", 1 if i == 2 else 0)
        k.kotak("keretamerah", a + 9, 0, .78, 17.75, 5.3, 1.85), k.kotak("keretamerah", a + 9, 0, 4.6, 17.75, 5.3, 1.05)
    k.selesai()


def hijiribashi():
    """jembatan beton lengkung: lengkung besar di depan, tiang-tiang penyangga, pagar berlubang dan lampu"""
    g = pada(0, 34, JS, kelas="lantai")
    (ax, ay, _), (bx, _, _), by = lokal(g, KIRI - .2, JS, 0), lokal(g, KANAN + .2, JS, 0), lokal(g, 34, JU, 0)[1]
    cx, W, yc, dp = (ax + bx) / 2, bx - ax, (ay + by) / 2, by - ay
    g.kotak("betonjembatan", cx, yc, -1.4, W, dp, 1.4)
    g.kotak("aspaljembatan", cx, yc, 0, W, dp - 3.4, .06)
    for q in (ay + .85, by - .85):
        g.kotak("trotoarjembatan", cx, q, 0, W, 1.7, .14)
    g.selesai()
    g = pada(0, 34, JS, kelas="solid")
    zf, zc = -8.6, -2.3
    f0, f1 = lokal(g, 24.6, JS, 0)[0], lokal(g, 43.6, JS, 0)[0]
    m, h = (f0 + f1) / 2, (f1 - f0) / 2
    zl = lambda x: zf + (zc - zf) * (1 - ((x - m) / h) ** 2)
    xs = np.linspace(f0, f1, 25)
    for a, c in zip(xs, xs[1:]):   # cincin lengkung
        g.kotak("betonjembatan", (a + c) / 2, yc, (zl(a) + zl(c)) / 2 - .55, c - a + .2, dp - .4, 1.1, ry=-math.atan2(zl(c) - zl(a), c - a))
    for a in np.arange(f0 + 1.6, f1 - 1, 2.1):   # tiang penyangga di atas lengkung
        z = zl(a) + .4
        if -1.4 - z > .3:
            for q in (ay + .5, by - .5):
                g.kotak("betonjembatan", a, q, z, .7, .9, -1.4 - z)
    for xi in (21.6, 46.4):   # pilar bentang samping di lereng
        p = lokal(g, xi, JS + 2.5)
        g.kotak("betonjembatan", lokal(g, xi, JS, 0)[0], yc, p[2] - .5, 2, dp - .6, -1.4 - p[2] + .5)
    for q, s in ((ay + .25, -1), (by - .25, 1)):   # pagar beton berlubang persegi
        g.kotak("betonjembatan", cx, q, 0, W, .5, 1.25), g.kotak("dakterang", cx, q, 1.25, W + .2, .7, .2)
        for a in np.arange(ax + 1.2, bx - 1, 1.5):
            g.kotak("bayang", a, q + s * .27, .35, .8, .06, .6)
    for a in (ax + 1.3, bx - 1.3):   # tugu nama di ujung jembatan
        g.kotak("batumuda", a, ay + .5, 0, 2.6, 1.6, 3), g.kotak("batumuda", a, ay + .5, 3, 2.9, 1.9, .35)
    g.tulis("聖橋", ax + 1.3, ay - .32, 1.9, .95, "hitam"), g.tulis("ひじりばし", bx - 1.3, ay - .32, 1.9, .46, "hitam")
    for a in np.linspace(ax + 6, bx - 6, 4):   # lampu jembatan
        for q in (ay + .25, by - .25):
            g.tiang("besi", a, q, 1.45, .13, 4), g.kotak("besi", a, q, 5.4, .9, .9, .15), g.kotak("terang", a, q, 5.55, .7, .7, .9), g.tiang("besi", a, q, 6.45, .55, .3, .1, 8)
            rakit.LAMPU.append((g.M.translation.x + a, g.M.translation.y + q - 1, 6, 700, (1, .72, .45)))
    g.selesai()


# ------------------------------------------------------------ bangunan
def katedral(x, y):
    """katedral Ortodoks: menara lonceng beratap tenda di depan, kubah hijau besar di belakang"""
    g = rakit.G(x, y)
    g.kotak("batumuda", 0, 11, 0, 25, 23, .6)
    g.kotak("dindingkatedral", 0, 14, .6, 21, 13, 9), g.kotak("dindingkatedral", 0, 14, .6, 11, 19, 9)   # denah salib
    for s in (-1, 1):
        g.kotak("dindingkatedral", s * 7.5, 14, 9.6, 6, 13, .4), g.atap("pelana", 8, 13.4, 2.2, 9.6, x=s * 7.2, y=14, m="tembaga", putar=True, naik=.1, rusuk=0, nok="tembaga")
        for q in (9.5, 13, 16.5):
            g.kotak("kaca", s * 10.55, q, 3.2, .1, 1.3, 4.4)
    g.tiang("dindingkatedral", 0, 14, 9.6, 5.6, 5.2, n=24)   # drum dan kubah
    for i in range(12):
        a = i * math.pi / 6
        g.kotak("kaca", math.cos(a) * 5.55, 14 + math.sin(a) * 5.55, 10.8, .9, .9, 3, rot=a)
    g.tabung("tembaga", [(0, 14, 14.8 + 6.4 * math.sin(t)) for t in np.linspace(0, math.pi / 2, 9)], [6.1 * math.cos(t) + .05 for t in np.linspace(0, math.pi / 2, 9)], 28)
    g.tiang("dindingkatedral", 0, 14, 21, .9, 1.6, n=12), g.gumpal("tembaga", 0, 14, 22.9, .95, 1.3, 0, 10)
    salib(g, 0, 14, 23.8, 1.1)
    # menara lonceng di depan
    g.kotak("dindingkatedral", 0, 2.6, .6, 6.4, 6, 14.4)
    g.kotak("dindingkatedral", 0, -.6, .6, 4.4, .6, 4.4), g.kotak("kayutua", 0, -.95, .6, 2.4, .1, 3.4), cakram(g, "kayutua", 0, -.9, 4, 1.2, .1, 16)
    for z in (6, 10.4):
        for a in (-1.6, 1.6):
            g.kotak("kaca", a, -.42, z, .9, .1, 2.4), cakram(g, "kaca", a, -.42, z + 2.4, .45, .1, 10)
    g.kotak("dakterang", 0, 2.6, 15, 7, 6.6, .4)
    g.atap("limas", 6.8, 6.4, 4.6, 15.4, y=2.6, m="tembaga", naik=0, rusuk=0, nok="tembaga")
    g.tiang("tembaga", 0, 2.6, 19.6, .45, 1.2, n=10), g.gumpal("tembaga", 0, 2.6, 21.2, .75, 1.4, 0, 9)
    salib(g, 0, 2.6, 22, .85)
    g.selesai()
    X, Y = rakit.dunia(x, y)
    for a, z in ((-6, 4), (6, 4), (0, 16)):
        rakit.LAMPU.append((X + a, Y - 6, z, 900, (1, .82, .6)))


def salib(g, x, y, z, s):
    """salib Ortodoks emas: tiga palang, palang bawah miring"""
    g.kotak("emas", x, y, z, .22 * s, .22 * s, 3.2 * s)
    g.kotak("emas", x, y, z + 2.3 * s, 1.7 * s, .22 * s, .22 * s), g.kotak("emas", x, y, z + 2.85 * s, .8 * s, .22 * s, .18 * s)
    g.kotak("emas", x, y, z + .9 * s, 1.1 * s, .22 * s, .18 * s, rot=0, ry=math.radians(-22))


def stasiun_jr(x, y):
    """pintu stasiun kereta di ujung jembatan: kaca, kanopi, papan nama"""
    w, d, h = 17, 10, 7.6
    g = rakit.G(x, y)
    g.kotak("beton2", 0, d / 2, 0, w + .6, d + .6, .35), g.kotak("dindingputih", 0, d / 2, .35, w, d, h)
    g.kotak("terang" if rakit.MALAM else "kacakota", 0, -.05, 1, w - 1.4, .2, 5.6)
    for a in np.linspace(-w / 2 + .7, w / 2 - .7, 8):
        g.kotak("logam", a, -.2, .35, .22, .2, 6.4)
    for i, a in enumerate(np.linspace(-3.6, 3.6, 5)):   # gerbang tiket
        g.kotak("logam", a, -.8, .35, .5, 1.5, 1.5), g.kotak("strip", a, -1.58, 1.4, .36, .06, .26)
    g.kotak("dakhijau", 0, -1.6, 6.4, w + 1, 3.4, .35)
    sb.papan(g, -2.6, -3.35, 6.1, "御茶ノ水駅", 1.15, "nputih", "hitam")
    sb.papan(g, 5.4, -3.35, 6.1, "聖橋口", .95, "dakhijau", "putih")
    kota.atap_datar(g, w, d, h + .35)
    g.selesai()
    X, Y = rakit.dunia(x, y)
    rakit.LAMPU.append((X, Y - 5, 5, 700, (1, .9, .75)))


def toko_musik(x, y, w, lantai, warna, nama, tanda, latar, kain_, gitar_=(), atap_gitar=None, d=10):
    """toko alat musik: etalase penuh gitar, kanopi, papan nama dan papan tegak; gitar raksasa di atap"""
    g = rakit.G(x, y)
    H = 5.8 + 3.4 * (lantai - 1)
    g.kotak("beton2", 0, d / 2, 0, w + .5, d + .5, .35), g.kotak(warna, 0, d / 2, .35, w, d, H)
    for l in range(1, lantai):
        g.kotak("dakterang", 0, -.08, 5.8 + (l - 1) * 3.4 - .25, w + .1, .3, .22)
        g.kotak("terang" if rng.random() < (.75 if rakit.MALAM else .25) else "kacakota", 0, -.06, 5.8 + (l - 1) * 3.4 + .55, w - 1.2, .16, 2.1)
    g.kotak("terang", 0, -.05, .5, w - 1, .2, 4)
    for a in np.linspace(-w / 2 + .4, w / 2 - .4, max(4, int(w / 3))):
        g.kotak("logam", a, -.25, .4, .22, .2, 4.2)
    warna_g = gitar_ or ("kayumuda", "merah", "hitam", "kuningcat", "nasi", "biru")
    for i, a in enumerate(np.arange(-w / 2 + 1.3, w / 2 - .9, 1.55)):
        gitar(g, a, -.38, .8, .95, warna_g[i % len(warna_g)])
    kota.kanopi(g, 0, -.1, 5.4, w - .2, 1.6, kain_)
    sb.papan(g, -1.4, -.45, 5.75, nama, .95, latar, "nputih" if latar != "nputih" else "hitam")
    sb.tegak(g, w / 2 - 1, -1.1, 6.6, tanda, 1.05, latar, "nputih" if latar != "nputih" else "hitam")
    kota.atap_datar(g, w, d, H + .35)
    if atap_gitar:
        g.kotak("besi", -2, d * .5, H + .35, .3, .3, 2.2), g.kotak("besi", 2, d * .5, H + .35, .3, .3, 2.2)
        gitar(g, 0, d * .45, H + 1.4, 3.2, atap_gitar)
    else:
        kota.ac(g, -w / 4, d * .6, H + .55)
    g.selesai()
    X, Y = rakit.dunia(x, y)
    rakit.LAMPU.append((X, Y - 4, 4.5, 520, (1, .82, .58)))


def ochanomizu():
    sb.bahan_neon()
    rakit.TINGGI = tinggi
    for n, w in (("kacakota", "#4f86ab"), ("beton2", "#d6dade"), ("beton3", "#bcc3ca"), ("betonjembatan", "#d9d2c3"), ("aspaljembatan", "#6f6e75"), ("trotoarjembatan", "#c9ab88"), ("bayang", "#4a4650"),
                 ("balas", "#8a857f"), ("birubaja", "#55708a"), ("dindingkatedral", "#eadfc6"), ("keretamerah", "#d2312b"), ("pagarhijau", "#2f6e4f")):
        bahan(n, w, .8, .05)
    bahan("tembaga", "#5fae92", .6, .1), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6), bahan("langit", "#8fc8ee", .5, .06)
    for n, w in (("merah2", "#e02d2a"), ("biru2", "#1f6fd6"), ("hitam2", "#24222e")):
        bahan(n, w, .6, .02, nyala=0 if n == "hitam2" else .2)
    t = Tanah("rumput")
    for x0, x1 in ((-5, KIRI + .3), (KANAN - .3, 105)):
        t.poli("beton", [(x0, -5), (x1, -5), (x1, 24), (x0, 24)])
        t.poli("trotoar", [(x0, JU - 4), (x1, JU - 4), (x1, JS + 4.5), (x0, JS + 4.5)])
        t.poli("aspal", [(x0, JU), (x1, JU), (x1, JS), (x0, JS)])
        kota.garis_putus(t, [(x0 + 1, 58.5), (x1 - 1, 58.5)])
    t.poli("kerikil", [(1.5, 33), (17.5, 33), (17.5, JU - 4), (1.5, JU - 4)])
    t.poli("ubin", [(62, 41), (78, 41), (78, JU - 4), (62, JU - 4)])
    t.poli("trotoar", [(50.5, 24), (104, 24), (104, 30), (50.5, 30)])
    t.poli("ubin", [(KANAN - .3, JS + 4.5), (105, JS + 4.5), (105, 105), (KANAN - .3, 105)])
    t.poli("trotoar", [(KANAN - .3, 89.5), (105, 89.5), (105, 105), (KANAN - .3, 105)])
    t.poli("trotoar", [(-5, 89.5), (KIRI + .3, 89.5), (KIRI + .3, 105), (-5, 105)])
    t.poli("batu", [(32.6, -5), (33.8, -5), (33.8, 105), (32.6, 105)])
    sb.zebra(t, (70, JU + .3), (70, JS - .3), 4)
    t.bangun(5000)
    # kota di kejauhan
    for i, x in enumerate((3, 11.5, 55, 63, 71, 79, 87, 95.5)):
        teluk.menara(x, 13 + (i % 2), 11, 6, (9, 12, 10, 8, 12, 9.5, 11, 8.5)[i], ("beton2", "dindingputih", "langit", "krempucat", "beton3")[i % 5], 0)
    # jurang Sungai Kanda
    sungai(), rel_sungai(), jembatan_merah(), tebing(), hijiribashi()
    for x, y, j, s in ((21, 6, "sakura", 1.05), (22.4, 19, "daun", 1.1), (20.6, 33, "sakura", 1.05), (22.2, 45, "daun", 1), (21, 76, "sakura", 1.05), (22.5, 86, "daun", 1),
                       (46.6, 9, "daun", 1.1), (47.4, 17, "sakura", 1), (46.8, 37, "daun", 1.05), (47.6, 79, "sakura", 1.05), (46.2, 86.5, "daun", 1)):
        b.pohon(x, y, pohon_musim(j), s)
    # sisi Yushima: kampus rumah sakit, aula Konghucu
    g, H = kota.gedung_kampus(9.5, 27.5, 25, 10, 6, 3.4, "dindingputih", tiang=2.6, pintu=False)
    g.kotak("biru2", 0, -.4, H - 2.4, 17, .3, 2), g.tulis("湯島医科大学", 0, -.62, H - 1.4, 1.5, "putih")
    g.selesai()
    b.balai(9.5, 43, w=18, d=10, H=6, tiang="hitam", dinding="hitam", papan="大成殿", s=.78)
    for x in (4, 6.3, 12.7, 15):
        b.semak(x, JU - 4.6, .9, "azalea")
    b.matsu(2.6, 46, .85), b.matsu(16.4, 46, .85), b.pohon(3, 36, pohon_musim("ginkgo"), .9), b.pohon(16.2, 35.5, pohon_musim("ginkgo"), .9)
    # sisi Surugadai: stasiun, katedral, toko gitar, menara kampus
    g, H = kota.gedung_kampus(90.5, 40, 22, 10, 8, 3.4, "krempucat", tiang=2.2, pintu=False)
    g.kotak("dindinggelap", 0, -.4, H - 2.6, 15, .3, 2.2), g.tulis("駿河台大学", 0, -.62, H - 1.5, 1.6, "putih")
    g.selesai()
    stasiun_jr(56, JU - 4)
    katedral(70, 42)
    toko_musik(84.6, JU - 4, 14, 3, "dindinggelap", "弦楽堂", "ギター", "nmerah", "#d8322f", atap_gitar="merah2")
    toko_musik(95.2, JU - 4, 13, 4, "krem", "音の森", "楽器", "nbiru", "#1f6fd6")
    for x in (63, 77):
        b.pohon(x, 47, pohon_musim("sakura"), .95)
    for x in (66.2, 73.8):   # tiang gerbang halaman katedral
        g = rakit.G(x, JU - 4.2, 0, 1, "occ", (.5, .4))
        g.kotak("batumuda", 0, 0, 0, 1.2, 1.2, 3.2), g.kotak("dindingkatedral", 0, 0, 3.2, 1.5, 1.5, .4), g.gumpal("terang", 0, 0, 4, .45, 1, 0, 8)
        g.selesai()
    kota.SKALA = 1.0
    kota.stasiun(58.5, 75, "新御茶ノ水")
    X, Y = rakit.dunia(58.5, 75)
    rakit.LAMPU.append((X, Y - 4, 6, 600, (1, .9, .75)))
    toko_musik(73.5, 88, 15, 2, "salem", "ギター本舗", "中古", "nkuning", "#f0b83a", ("merah", "biru", "kayumuda"))
    toko_musik(90.5, 88, 15, 2, "dindingputih", "ドラム館", "ドラム", "nhijau", "#1fb870", ("hitam", "nasi", "merah"))
    kota.SKALA = 1.2
    kota.mesin_minum(52.4, 67.6, "tomat"), kota.mesin_minum(65.4, 69, "biru")
    kota.halte(9, 69, .8, tujuan="湯島・上野")
    kota.mesin_minum(17.2, 87, "biru")
    kota.SKALA = 1.0
    kota.konbini(8.5, 89, s=.6)
    for x, y in ((2.5, 79), (16, 77.5), (99, 76), (82, 74)):
        b.pohon(x, y, pohon_musim("daun" if x < 50 else "ginkgo"), .95)
    for x in (66, 98.5):
        b.bangku(x, 78, 0)
    kota.lampu_taman(((3, 66.6), (15.5, 66.6), (52, 66.8), (79, 66.6), (96.5, 66.6), (68, 86), (51.5, 88)))
    X, Y = rakit.dunia(50, 58)   # pantulan lampu toko di jalan
    for a, w in ((-60, (1, .78, .5)), (40, (1, .8, .55)), (62, (1, .5, .45)), (95, (.5, .7, 1))):
        rakit.LAMPU.append((X + a, Y + 2, 7, 900, w))
