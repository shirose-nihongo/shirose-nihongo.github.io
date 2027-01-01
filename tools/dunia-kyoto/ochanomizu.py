"""Ochanomizu (御茶ノ水), letaknya mengikuti denah asli (c) OpenStreetMap contributors, seperti pemandangan terkenal dari Jembatan Hijiribashi ke arah timur (atas gambar = timur, kiri = utara):
jurang hijau Sungai Kanda, kereta jingga dan kuning di tepi sungai, kereta merah menyeberang di atasnya, Jembatan Hijiribashi yang melengkung, lalu Jembatan Ochanomizu di barat.
Kiri: Kanda Myojin, Yushima Seido, rumah sakit kampus. Kanan: stasiun JR, katedral Nikolai, menara kaca dengan pintu Shin-Ochanomizu, dan jalan gitar Meidai-dori.

Dipadatkan (katedral aslinya di barat jalan Hongo-dori); semua nama toko rekaan, tanpa logo merek atau perusahaan kereta."""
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
from otemachi import menara_kaca

JU, JS = 55, 62           # tepi jalan Hongo-dori / Hijiribashi (persen y)
MU, MS = 89.5, 96.5       # tepi jalan Meidai-dori / Jembatan Ochanomizu
KIRI, KANAN = 19, 49      # bibir jurang (persen x)
D, REL, AIR = 12, 11.1, 11.55   # dasar sungai, alas rel, dan muka air di bawah tanah kota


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
            if JU - 3 < y < JS + 5 or MU - 2.5 < y < MS + 3:
                continue
            for x in np.arange(x0, x1, 1.15):
                q = rng.uniform(-.3, .3)
                p = lokal(g, x + q, y + rng.uniform(-.6, .6))
                g.gumpal(hijau[int(rng.integers(3))], *p[:2], p[2] + .3, rng.uniform(1.1, 1.7), .75, .2, 6)
    for x in (KIRI, KANAN):   # pagar sepanjang bibir jurang, terputus di jembatan
        for y0, y1 in ((-4, JU - 1.4), (JS + .2, MU - 1.2), (MS + .2, 106)):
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
    for xi, lb, y0, y1 in ((38, 2.6, JS + 8, 108), (43, 2.4, JS + 8, 108)):   # Stasiun Ochanomizu memanjang ke barat
        g, L = sepanjang(xi, -REL, y0, y1)
        g.kotak("peron", L / 2, 0, .2, L, lb, 1.1)
        for s in (-1, 1):
            g.kotak("kuningcat", L / 2, s * (lb / 2 - .25), 1.3, L, .3, .03)
        for a in np.arange(2, L - 1, 6):
            g.tiang("logam", a, 0, 1.3, .14, 3.6, n=6)
        g.kotak("dakhijau", L / 2 + 2, 0, 4.9, L - 4, lb + .6, .3)
        g.selesai()
    for xi, y1, garis, ujung, n in ((35.6, 101, "keretajingga", 1, 6), (40.4, JU - 3, "kuningtoko", -1, 3)):
        k, _ = sepanjang(xi, -REL, 0, y1, .85)
        for i in range(n):
            sb.gerbong(k, i * 19, 19, 0, .3, garis, ujung if i == (n - 1 if ujung > 0 else 0) else 0)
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
    zf, zc = -12, -2.3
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
def pelana(g, x, y, z, w, d, h, membujur=False):
    """atap pelana lurus bertutup tembaga dengan dinding segitiga; membujur = nok searah y"""
    a, c = w / 2, d / 2
    if membujur:
        v = [(x - a, y - c, z), (x + a, y - c, z), (x + a, y + c, z), (x - a, y + c, z), (x, y - c, z + h), (x, y + c, z + h)]
        g.mesh("tembaga", v, [(0, 4, 5, 3), (1, 2, 5, 4)]), g.mesh("dindingkatedral", v, [(0, 1, 4), (2, 3, 5)])
    else:
        v = [(x - a, y - c, z), (x + a, y - c, z), (x + a, y + c, z), (x - a, y + c, z), (x - a, y, z + h), (x + a, y, z + h)]
        g.mesh("tembaga", v, [(0, 1, 5, 4), (2, 3, 4, 5)]), g.mesh("dindingkatedral", v, [(1, 2, 5), (3, 0, 4)])


def jembatan_ochanomizu():
    """jembatan baja datar di barat stasiun: gelagar hijau, pilar beton, pagar besi"""
    g = pada(0, 34, MS, kelas="lantai")
    (ax, ay, _), (bx, _, _), by = lokal(g, KIRI - .2, MS, 0), lokal(g, KANAN + .2, MS, 0), lokal(g, 34, MU, 0)[1]
    cx, W, yc, dp = (ax + bx) / 2, bx - ax, (ay + by) / 2, by - ay
    g.kotak("beton2", cx, yc, -.8, W, dp, .8), g.kotak("aspaljembatan", cx, yc, 0, W, dp - 2.6, .06)
    for q in (ay + .65, by - .65):
        g.kotak("trotoarjembatan", cx, q, 0, W, 1.3, .14)
    g.selesai()
    g = pada(0, 34, MS, kelas="solid")
    for q in (ay + .1, by - .1):
        g.kotak("bajahijau", cx, q, -2.6, W, .4, 2.5)
        for a in np.arange(ax + .8, bx, 1.9):
            g.kotak("dakhijau", a, q, -2.6, .22, .6, 2.5), g.kotak("bajahijau", a, q, 0, .14, .14, 1.3)
        for z in (.55, 1.2):
            g.kotak("bajahijau", cx, q, z, W, .14, .12)
    for xi in (24.8, 33.3, 43.6):
        g.kotak("beton3", lokal(g, xi, MS, 0)[0], yc, -D - .5, 1.5, dp - .8, D - 2)
    for a in (ax + .8, bx - .8):
        g.kotak("batumuda", a, ay + .4, 0, 1.6, 1.3, 2.4), g.tiang("besi", a, ay + .4, 2.4, .14, 2), g.gumpal("terang", a, ay + .4, 4.7, .55, 1, 0, 8)
    g.tulis("お茶の水橋", cx, ay - .2, -1.35, 1.1, "nputih")
    g.selesai()


def konghucu(x, y):
    """patung perunggu Konfusius di Yushima Seido"""
    g = rakit.G(x, y, 0, 1, "occ", (1.2, .8))
    g.kotak("batumuda", 0, 0, 0, 2.6, 2.4, 1.1), g.kotak("batu", 0, 0, 1.1, 2, 1.8, .4)
    g.tiang("tembagatua", 0, 0, 1.5, 1, 2.6, .62, 10), g.gumpal("tembagatua", 0, -.05, 4.2, .85, .7, 0, 9)
    for s in (-1, 1):
        g.tabung("tembagatua", [(s * .75, 0, 4.1), (s * .95, -.45, 3.3), (0, -.95, 3.1)], .3, 7)
    g.gumpal("tembagatua", 0, -.05, 5.1, .48, 1.15, 0, 9), g.kotak("tembagatua", 0, .05, 5.5, .6, .6, .35), g.gumpal("tembagatua", 0, -.42, 4.65, .25, 1.6, 0, 6)
    g.selesai()


def katedral(x, y):
    """katedral Ortodoks: menara lonceng beratap tenda di depan, kubah hijau besar di belakang"""
    g = rakit.G(x, y)
    g.kotak("batumuda", 0, 11, 0, 25, 23, .6)
    g.kotak("dindingkatedral", 0, 14, .6, 21, 13, 9), g.kotak("dindingkatedral", 0, 14, .6, 11, 19, 9)   # denah salib
    for s in (-1, 1):
        pelana(g, s * 7.6, 14, 9.6, 6.6, 13.6, 3.2)
        for q in (9.5, 13, 16.5):
            g.kotak("kaca", s * 10.55, q, 3.2, .1, 1.3, 4.4)
    pelana(g, 0, 14, 9.6, 11.6, 19.6, 4, True)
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
    g.mesh("tembaga", [(-3.5, -.7, 15.4), (3.5, -.7, 15.4), (3.5, 5.9, 15.4), (-3.5, 5.9, 15.4), (0, 2.6, 20)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)])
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
    bahan("bajahijau", "#6fa39a", .5, .05, logam=.2), bahan("tembagatua", "#4f8f80", .6, .1), bahan("kacabiru", "#7aa7c4" if not rakit.MALAM else "#33506b", .1, .06, logam=.2)
    ginkgo = "daunm" if rakit.MUSIM == "semi" else pohon_musim("ginkgo")
    t = Tanah("rumput")
    for x0, x1 in ((-5, KIRI + .3), (KANAN - .3, 105)):
        t.poli("trotoar", [(x0, JU - 4), (x1, JU - 4), (x1, JS + 4.5), (x0, JS + 4.5)])
        t.poli("trotoar", [(x0, 83), (x1, 83), (x1, 105), (x0, 105)])
        for a, c in ((JU, JS), (MU, MS)):
            t.poli("aspal", [(x0, a), (x1, a), (x1, c), (x0, c)])
            kota.garis_putus(t, [(x0 + 1, (a + c) / 2), (x1 - 1, (a + c) / 2)])
    t.poli("beton", [(KANAN - .3, -5), (105, -5), (105, 33), (KANAN - .3, 33)])
    t.poli("trotoar", [(KANAN - .3, 19), (105, 19), (105, 33), (KANAN - .3, 33)])
    t.poli("batu", [(-5, -5), (KIRI, -5), (KIRI, 31), (-5, 31)])   # halaman Kanda Myojin
    t.poli("kerikil", [(.8, 36), (18, 36), (18, JU - 4), (.8, JU - 4)])
    t.poli("batu", [(8, 41), (11, 41), (11, JU - 4), (8, JU - 4)])
    t.poli("ubin", [(KANAN - .3, 33), (105, 33), (105, JU - 4), (KANAN - .3, JU - 4)])
    for x0, x1, y0, y1 in ((61.4, 65, 38, 49), (76, 79, 38, 49)):   # taman katedral
        t.poli("ubin", [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 0)
    t.poli("ubin", [(KANAN - .3, JS + 4.5), (105, JS + 4.5), (105, 83), (KANAN - .3, 83)])
    t.poli("batu", [(32.6, -5), (33.8, -5), (33.8, 105), (32.6, 105)])
    sb.zebra(t, (70, JU + .3), (70, JS - .3), 4), sb.zebra(t, (14.5, JU + .3), (14.5, JS - .3), 4)
    sb.zebra(t, (54, MU + .3), (54, MS - .3), 4), sb.zebra(t, (15.5, MU + .3), (15.5, MS - .3), 4)
    t.bangun(5000)
    # Akihabara dan menara Awajicho di kejauhan
    for x, y, w, h, kc in ((54, 15, 13, 17, "kacabiru"), (64, 9, 13, 30, "kacatua"), (76, 8, 15, 26, "kacabiru"), (87.5, 14, 13, 15, "kacatua"), (98, 10, 14, 28, "kacabiru")):
        menara_kaca(x, y, w, 9, h, kaca=kc)
    # jurang Sungai Kanda
    sungai(), rel_sungai(), jembatan_merah(), tebing(), hijiribashi(), jembatan_ochanomizu()
    for x, y, j, s in ((21, 6, "sakura", 1.05), (22.4, 19, "daun", 1.1), (20.6, 36, "sakura", 1.05), (22.2, 46, "daun", 1), (21, 74, "sakura", 1), (22.5, 82, "daun", .9),
                       (46.6, 9, "daun", 1.1), (47.4, 17, "sakura", 1), (46.8, 38, "daun", 1.05), (47.6, 73, "sakura", 1), (46.4, 82, "daun", .9)):
        b.pohon(x, y, pohon_musim(j), s)
    # Kanda Myojin: gerbang Zuishinmon merah, aula di belakangnya
    b.balai(9.5, 12.5, w=20, d=10, H=6, tiang="merah", dinding="putih", papan="神田明神", s=.85)
    b.gerbang(9.5, 29.5, w=11, h=8, merah=True, s=.88, papan="神田明神", tingkat=2)
    for x in (2.8, 16.2):
        b.pohon(x, 24, ginkgo, .8), b.lentera(x + (1.2 if x < 9 else -1.2), 31, .9)
    # Yushima Seido: aula hitam Taiseiden dan patung Konfusius
    b.balai(9.5, 45.5, w=18, d=9, H=6, tiang="hitam", dinding="hitam", papan="大成殿", s=.78)
    konghucu(16, 48.6)
    for x in (4, 6.3, 12.7):
        b.semak(x, JU - 4.4, .8, "azalea")
    b.matsu(2, 47.5, .8), b.matsu(17, 41, .75)
    # rumah sakit kampus di ujung Jembatan Ochanomizu, minimarket di lantai dasar
    g, H = kota.gedung_kampus(9, 86, 23, 8.5, 3, 3.4, "dindingputih", tiang=2.4, pintu=False)
    g.kotak("biru2", 0, -.4, H - 2.3, 16, .3, 1.9), g.tulis("湯島医科大学病院", 0, -.62, H - 1.35, 1.35, "putih")
    g.kotak("terang", 0, -.5, .5, 12, .3, 2.5), g.kotak("putih", 0, -.75, 3, 13, .5, 1.3), g.kotak("jingga", 0, -.78, 3, 13, .5, .25), g.kotak("dakhijau", 0, -.78, 4.1, 13, .5, .2), g.tulis("SHIROSE MART", 0, -1.05, 3.7, .85, "hitam")
    for a in np.linspace(-6, 6, 6):
        g.kotak("logam", a, -.7, .4, .2, .2, 2.6)
    g.selesai()
    # selatan sungai: stasiun JR, katedral, menara kaca dengan pintu kereta bawah tanah
    stasiun_jr(56, JU - 4)
    g, H = kota.gedung_kampus(56.5, 33.5, 17, 8, 4, 3.3, "krempucat", tiang=2.2, pintu=False)
    g.kotak("dindinggelap", 0, -.4, H - 2.4, 11, .3, 2), g.tulis("駿河台大学", 0, -.62, H - 1.4, 1.4, "putih")
    g.selesai()
    katedral(70.3, 43)
    for x, y, j in ((78.5, 29, "daun"), (81, 23, "sakura"), (99, 29, "daun"), (62.5, 22.5, "daun"), (70, 21, "sakura"), (91, 22, "daun")):
        b.pohon(x, y, pohon_musim(j), .8)
    menara_kaca(90, 38.5, 27, 10, 19, "駿河台シティ", kaca="kacabiru")
    for x in (63, 77.6):
        b.pohon(x, 47, pohon_musim("sakura"), .9)
    for x in (66.4, 74.2):   # tiang gerbang halaman katedral
        g = rakit.G(x, JU - 4.2, 0, 1, "occ", (.5, .4))
        g.kotak("batumuda", 0, 0, 0, 1.2, 1.2, 3.2), g.kotak("dindingkatedral", 0, 0, 3.2, 1.5, 1.5, .4), g.gumpal("terang", 0, 0, 4, .45, 1, 0, 8)
        g.selesai()
    kota.SKALA = 1.0
    kota.stasiun(87, JU - 3.6, "新御茶ノ水")
    for x in (80.5, 97):
        b.pohon(x, 48, ginkgo, .8)
    # Meidai-dori: deret toko alat musik
    toko_musik(56.2, 83, 15, 3, "dindinggelap", "弦楽堂", "ギター", "nmerah", "#d8322f", atap_gitar="merah2", d=9)
    toko_musik(68.3, 83, 14.5, 2, "krem", "音の森", "楽器", "nbiru", "#1f6fd6", d=9)
    toko_musik(80.6, 83, 15, 3, "salem", "ギター本舗", "中古", "nkuning", "#f0b83a", ("merah", "biru", "kayumuda"), atap_gitar="biru2", d=9)
    toko_musik(93, 83, 15, 2, "dindingputih", "ドラム館", "ドラム", "nhijau", "#1fb870", ("hitam", "nasi", "merah"), d=9)
    kota.SKALA = 1.2
    kota.mesin_minum(51, 87, "tomat"), kota.mesin_minum(16.8, 67.2, "biru")
    kota.halte(8, 67.4, .78, tujuan="湯島・上野")
    kota.SKALA = 1.0
    for x, y, j in ((60, 69.5, "ginkgo"), (73.5, 70, "ginkgo"), (87, 69.5, "ginkgo"), (98.5, 70, "ginkgo"), (62, 102, "ginkgo"), (78, 102, "ginkgo"), (94, 102, "ginkgo"), (5, 102, "ginkgo")):
        b.pohon(x, y, ginkgo if j == "ginkgo" else pohon_musim(j), .74)
    for x in (66.6, 80.4):
        b.bangku(x, 69.6, 0)
    kota.lampu_taman(((2.5, 66.4), (51.8, 65), (80, 65), (97, 65), (62.2, 88), (74.5, 88), (99, 88), (17.6, 88.6)))
    X, Y = rakit.dunia(50, 58)   # pantulan lampu toko di jalan
    for a, c, w in ((-60, 2, (1, .78, .5)), (40, 2, (1, .8, .55)), (62, 2, (1, .7, .5)), (14, -46, (1, .5, .45)), (34, -46, (.5, .7, 1)), (54, -46, (.5, 1, .7))):
        rakit.LAMPU.append((X + a, Y + c, 7, 700, w))
    for x, y, z, p, w in ((9.5, 33, 7, 1900, (1, .66, .36)), (9.5, 22, 6, 1500, (1, .66, .36)), (9.5, 52.5, 6, 1300, (1, .72, .44)), (67, 46, 15, 1300, (1, .84, .6)), (74, 46, 15, 1300, (1, .84, .6)),
                          (56.5, 37, 7, 700, (1, .84, .6)), (9, 90, 8, 700, (1, .9, .75)), (26, 72, -5, 700, (1, .74, .45)), (42, 72, -5, 700, (1, .74, .45)), (30, 32, 1, 900, (1, .74, .5))):
        X, Y = rakit.dunia(x, y)
        rakit.LAMPU.append((X, Y, z, p, w))
