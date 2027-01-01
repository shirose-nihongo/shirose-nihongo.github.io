"""Tsukiji (築地), letaknya mengikuti denah asli (c) OpenStreetMap contributors, dilihat dari barat laut (atas gambar = tenggara):
Shin-Ohashi-dori mendatar di depan, kuil Tsukiji Hongwanji di kiri, Harumi-dori lurus ke Jembatan Kachidoki di atas Sungai Sumida,
Pasar Luar (場外市場) di kanan dengan lorong-lorongnya, Namiyoke-dori di kanan menuju Kuil Namiyoke berkepala singa.

Dipadatkan: hanya ikon yang dibuat mirip; nama kedai rekaan, tanpa logo asli."""
import math

import numpy as np

import ameyoko as am
import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
import taman
import ueno
from rakit import G, Tanah, bahan, dunia, kain, persen, rng
from sendagi import cakram, pohon_musim
from shibuya import HANGAT, bahan_neon, gedung_kota, lampu_lalin, zebra


def dagangan(g, jenis, x, y, z, w):
    """dagangan khas Tsukiji di atas meja selebar w; jenis lain diteruskan ke ameyoko.barang"""
    xs = np.linspace(x - w / 2 + .6, x + w / 2 - .6, max(3, int(w / 1.1)))
    if jenis == "tamago":   # balok telur dadar kuning bertumpuk
        for i, a in enumerate(xs):
            for k in range(2):
                g.kotak("kuningtelur", a, y + .7 + k * .5, z + k * .35, .9, .5, .45)
    elif jenis == "tuna":   # balok tuna merah dan potongan berlemak
        g.kotak("putih", x, y + 1, z, w, 2, .25)
        for i, a in enumerate(xs):
            g.kotak("tuna" if i % 3 else "salem", a, y + .5 + .5 * (i % 2), z + .25, .9, .6, .45)
    elif jenis == "pisau":   # bilah pisau dipajang tegak di papan
        g.kotak("kayutua", x, y + 1.6, z, w, .3, 2.2)
        for i, a in enumerate(np.linspace(x - w / 2 + .5, x + w / 2 - .5, int(w / .55))):
            g.kotak("logam", a, y + 1.4, z + .9, .22, .06, 1.1), g.kotak("kayutua" if i % 2 else "hitam", a, y + 1.4, z + .3, .12, .1, .6)
    elif jenis == "kerang":   # panggangan arang dengan kerang hotate dan asap
        g.kotak("besi", x, y + 1, z, w, 1.8, .4)
        for i, a in enumerate(xs):
            g.gumpal("kerang", a, y + .7 + .5 * (i % 2), z + .5, .45, .3, .05, 8), g.gumpal("jeruk", a, y + .7 + .5 * (i % 2), z + .62, .2, .5, 0, 5)
        for k in range(4):
            g.gumpal("asap", x + math.sin(k * 1.7) * .8, y + 1, z + 1.4 + k * .6, .5 + k * .12, .8, .1, 7)
    elif jenis == "tiram":   # tiram di atas es
        g.kotak("putih", x, y + 1, z, w, 2, .25)
        for i, a in enumerate(xs):
            g.gumpal("batu", a, y + .6 + .5 * (i % 2), z + .35, .5, .35, .25, 6), g.gumpal("nasi", a, y + .6 + .5 * (i % 2), z + .5, .25, .4, .1, 5)
    elif jenis == "stroberi":
        for i, a in enumerate(xs):
            g.kotak("putih", a, y + .9, z, .9, .9, .3)
            for k in range(4):
                g.gumpal("tomat", a - .2 + .4 * (k % 2), y + .7 + .4 * (k // 2), z + .45, .2, 1, .1, 5)
    elif jenis == "teh":   # kaleng teh hijau
        for i, a in enumerate(xs):
            g.tiang(("hijautoko", "nasi", "kayutua")[i % 3], a, y + .9, z, .35, 1.1, n=10)
    elif jenis == "sushi":   # piring sushi di atas konter kayu putih
        g.kotak("kayumuda", x, y + 1, z, w, 1.8, .15)
        for i, a in enumerate(xs):
            g.kotak("hitam", a, y + .9, z + .15, .9, .7, .1)
            for k in range(3):
                g.kotak("nasi", a - .25 + k * .25, y + .9, z + .25, .2, .45, .2), g.kotak(("tuna", "salem", "kuningtelur")[(i + k) % 3], a - .25 + k * .25, y + .9, z + .45, .22, .5, .1)
    else:
        am.barang(g, jenis, x, y, z, w)


def W(X, Y):
    """titik dunia -> persen"""
    return persen((X, Y, 0))[:2]


def cahaya(X, Y, z, daya, warna=HANGAT):
    rakit.LAMPU.append((X, Y, z, daya, warna))


def kedai(X, Y, w, jenis, nama, warna, noren=None, lantai=1):
    """kedai pasar kecil: lantai dasar terbuka dengan meja dagangan, papan nama, lantai atas berjendela"""
    x, y = W(X, Y)
    d, H = 8, 5.8 + 3.6 * (lantai - 1)
    g = G(x, y)
    g.kotak("dakabu", 0, d / 2, 0, w + .4, d + .4, .3)
    g.kotak("krempucat" if lantai > 1 else "dindingabu", 0, d / 2 + .6, .3, w, d - 1.2, H)
    g.kotak("terang", 0, 1.15, .3, w - 1, .2, 4.4)   # sisi depannya 0,15 di depan dinding gedung (dulu rata di 1,2 dan berkedip di mode 3D)
    kota.atap_datar(g, w, d, H + .3)
    if jenis == "sushi":   # konter dengan bangku bundar
        g.kotak("kayumuda", 0, .2, 0, w - 1.2, 1.4, 1.5)
        dagangan(g, "sushi", 0, -.8, 1.5, w - 1.6)
        for a in np.linspace(-w / 2 + 1.2, w / 2 - 1.2, 4):
            g.tiang("merah", a, -1.6, 0, .4, 1, n=10)
    else:
        g.kotak("papan", 0, .4, 0, w - 1, 1.8, 1.3)
        dagangan(g, jenis, 0, -.5, 1.3, w - 1.4)
        am.harga(g, -w / 4, -.6, .4, ("1000円", "500円", "800円")[len(nama) % 3])
    if noren:
        b.noren(g, 0, -.15, 5.3, w - 1.2, 1.4, noren)
    else:
        kota.kanopi(g, 0, -.1, 5.2, w - .3, 1.6, am.WARNA.get(warna, "#2f67a8"))
    g.kotak("karet", 0, -.2, 5.4, w - .4, .4, 1.9), g.kotak(warna, 0, -.3, 5.5, w - .8, .3, 1.7)
    g.tulis(nama, 0, -.5, 6.35, min(1.25, (w - 1.4) / len(nama)), "nputih")
    if lantai > 1:
        for a in np.linspace(-w / 4, w / 4, 2):
            kota.jendela(g, a, 0, 8.1, 2, 1.3, None, rng.random() < .4)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 3, 4.6, 650, HANGAT))


def stupa(g, x, y, z, r):
    """menara kecil berkubah stupa bertingkat di ujung sayap kuil"""
    g.kotak("batukrem", x, y, z, r * 2.5, r * 2.5, 1)
    g.tiang("batuhong", x, y, z + 1, r, 2.2, n=20), g.tiang("batumuda", x, y, z + 3.2, r * 1.18, .45, n=20)
    for a in range(8):
        q = a * math.pi / 4 + .39
        g.kotak("batugelap", x + math.cos(q) * r, y + math.sin(q) * r, z + 1.3, .5, .5, 1.5, rot=q)
    zs = np.linspace(0, 1, 11)
    g.tabung("tembaga", [(x, y, z + 3.6 + t * r * 1.25) for t in zs], [r * 1.02 * math.sqrt(max(.01, 1 - t * t)) for t in zs], 20)
    g.kotak("batukrem", x, y, z + 3.5 + r * 1.2, .9, .9, .7)
    for k in range(4):
        g.tiang("emas", x, y, z + 4.3 + r * 1.2 + k * .5, .6 - k * .13, .22, n=10)
    g.tiang("emas", x, y, z + 4 + r * 1.2, .1, 3, .03, 6)


LENGKUNG = ((8.6, 0), (9.5, 1.6), (9.7, 3.2), (9, 5.2), (7.4, 7.2), (5, 8.9), (2.6, 10.2), (1, 11.5), (0, 13.2))   # setengah muka atap: daun teratai


def hongwanji(X, Y):
    """Tsukiji Hongwanji: batu abu-krem bergaya India kuno; muka tengah beratap lengkung daun teratai, dua sayap berjendela lengkung, menara stupa di ujung"""
    g = G(*W(X, Y), 0, .94)
    w, d, h = 62, 15, 9.5
    g.kotak("batu", 0, d / 2, 0, w + 3, d + 3, 1.2), g.kotak("batuhong", 0, d / 2, 1.2, w, d, h)
    for z in (1.2, 5.6, h + .7):   # pita batu
        g.kotak("batukrem", 0, d / 2, z, w + .7, d + .7, .5)
    for a in np.linspace(-w / 2, w / 2, 33):   # pagar batu atap
        g.kotak("batumuda", a, .1, h + 1.2, .7, .5, 1.1)
    g.kotak("batumuda", 0, .1, h + 2.3, w + .6, .6, .3), g.kotak("dakabu", 0, d / 2, h + 1.2, w - 1.4, d - 1.4, .2)
    for s in (-1, 1):
        for a in np.linspace(13.5, 23.5, 5):   # jendela lengkung dua tingkat berjajar pilar
            for z, t in ((1.9, 2.3), (6.3, 2)):
                g.kotak("batumuda", s * a, -.1, z - .1, 1.75, .25, t + .1), cakram(g, "batumuda", s * a, -.1, z + t, .87, .25, 16)
                g.kotak("kacatua", s * a, -.24, z, 1.25, .2, t), cakram(g, "kacatua", s * a, -.24, z + t, .62, .2, 16)
            g.tiang("batukrem", s * (a + 1.25), -.2, 1.7, .22, h - .9, n=8)
        # menara ujung
        g.kotak("batuhong", s * 28, 1.4, 1.2, 6.8, 7, h + 1.8), g.kotak("batukrem", s * 28, 1.4, h + 3, 7.4, 7.6, .5)
        g.kotak("batumuda", s * 28, -2.15, 2, 3, .2, 3.4), cakram(g, "batumuda", s * 28, -2.15, 5.4, 1.5, .2, 18), g.kotak("kacatua", s * 28, -2.3, 2, 2.3, .2, 3.4), cakram(g, "kacatua", s * 28, -2.3, 5.4, 1.15, .2, 18)
        cakram(g, "batukrem", s * 28, -2.2, 9, 1.1, .2, 18), cakram(g, "emas", s * 28, -2.35, 9, .55, .1, 14)
        stupa(g, s * 28, 1.4, h + 3.5, 2.5)
    # muka tengah
    g.kotak("batuhong", 0, 3.6, 1.2, 19, 12, 8.4), g.kotak("batukrem", 0, 3.6, 9.4, 20.4, 12.8, .7)
    for a in (-7.8, -4.7, -1.6, 1.6, 4.7, 7.8):   # enam pilar bundar
        g.tiang("batukrem", a, -3.4, 1.2, .62, 7.4, .52, 14), g.kotak("batumuda", a, -3.4, 8.4, 1.6, 1.5, .9), g.kotak("batumuda", a, -3.4, 1.2, 1.6, 1.5, .5)
    g.kotak("batugelap", 0, -2.45, 1.3, 16, .2, 6.9)
    for a in (-6.2, -3.1, 0, 3.1, 6.2):   # pintu kaca menyala
        g.kotak("terang", a, -2.6, 1.4, 2, .15, 4.6), g.kotak("kayutua", a, -2.7, 1.4, .18, .12, 4.6), g.kotak("kayutua", a, -2.7, 4.6, 2.1, .12, .25)
    g.kotak("karet", 0, -4.3, 8.2, 8.6, .3, 1.5), g.tulis("築地本願寺", 0, -4.5, 8.95, 1.35, "emas", gemuk=.03)
    # atap lengkung daun teratai
    z0, y0, y1 = 10.1, -3.1, 13
    muka = [(a, c) for a, c in LENGKUNG] + [(-a, c) for a, c in LENGKUNG[-2::-1]]
    n = len(muka)
    def busur(m, k, ya, yb, geser=0):
        V = [(a * k, yy, z0 + c * k + geser) for yy in (ya, yb) for a, c in muka]
        g.mesh(m, V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)])
    busur("tembaga", 1, y0 + .5, y1), busur("batumuda", 1.045, y0 - .1, y0 + .9), busur("batuhong", .9, y0 - .35, y0), busur("batukrem", .74, y0 - .5, y0 - .3, .2), busur("batugelap", .66, y0 - .6, y0 - .45, .4)
    cakram(g, "batukrem", 0, y0 - .75, z0 + 3.5, 2.7, .25, 26), cakram(g, "emas", 0, y0 - .95, z0 + 3.5, 1, .2, 18)   # teratai bundar
    for k in range(12):
        q = k * math.pi / 6
        g.gumpal("batumuda", math.cos(q) * 1.85, y0 - .95, z0 + 3.5 + math.sin(q) * 1.85, .5, 1, 0, 7)
    g.kotak("batumuda", 0, 0, z0 + 12.6, 1.5, 1.5, 1), g.tiang("emas", 0, 0, z0 + 13.6, .32, 3.2, .05, 10), g.gumpal("emas", 0, 0, z0 + 14.3, .6, .8, 0, 10)
    # tangga lebar dan singa batu
    for i in range(6):
        g.kotak("batumuda", 0, -4.6 - i * .85, 0, 18, .9, 1.2 - i * .2)
    for s in (-1, 1):
        g.kotak("batu", s * 10.3, -7.4, 0, 2.2, 5, 1.7), g.gumpal("batumuda", s * 10.3, -8, 2.7, .95, 1, .05, 9), g.gumpal("batumuda", s * 10.3, -8.8, 3.9, .75, .95, .08, 9), g.gumpal("batumuda", s * 10.3, -6.9, 2.3, .9, .7, .05, 8)
    g.selesai()
    for a, z, p in ((0, 5, 1700), (-20, 4, 900), (20, 4, 900), (0, 17, 900)):
        cahaya(X + a, Y - 9, z, p)


def kachidoki(X, Y, yaw=21):
    """Jembatan Kachidoki: dua lengkung baja hijau-abu mengapit bentang angkat di tengah dengan pos jaga berkubah"""
    g = G(*W(X, Y), yaw, kelas="lantai")
    L, l, z = 124, 11, 2.2   # membentang ke +x lokal sampai seberang
    g.kotak("aspal_", L / 2, 0, z, L, l - 2.6, .5), g.kotak("jembatan_", L / 2, 0, z - .9, L, l, .9)
    for s in (-1, 1):
        g.kotak("trotoar_", L / 2, s * (l / 2 - .7), z, L, 1.4, .75)
        for a in np.arange(.5, L, 1.9):
            g.kotak("jembatan_", a, s * (l / 2 - .1), z + .6, .18, .18, 1.3)
        g.kotak("jembatan_", L / 2, s * (l / 2 - .1), z + 1.8, L, .28, .22)
        for a0, a1 in ((3, 29), (47, 73)):   # lengkung
            tz = lambda a: z + 1 + 9.6 * (1 - ((a - (a0 + a1) / 2) / ((a1 - a0) / 2)) ** 2)
            g.tabung("jembatan_", [(a, s * (l / 2 - 1.3), tz(a)) for a in np.linspace(a0, a1, 25)], .62, 8)
            for a in np.linspace(a0, a1, 10)[1:-1]:
                g.kotak("jembatan_", a, s * (l / 2 - 1.3), z, .3, .3, tz(a) - z)
    for a0, a1 in ((3, 29), (47, 73)):
        for a in np.linspace(a0, a1, 7)[2:-2]:
            g.kotak("jembatan_", a, 0, z + 1 + 9.6 * (1 - ((a - (a0 + a1) / 2) / ((a1 - a0) / 2)) ** 2), .5, l - 2.6, .4)
    for a in (31, 45):   # pilar dan pos jaga berkubah
        g.kotak("batu", a, 0, -2, 4.4, l + 3, 3.9)
        for s in (-1, 1):
            g.kotak("batukrem", a, s * (l / 2 + .6), z - .4, 2.8, 2.4, 4.6), g.kotak("kacatua", a, s * (l / 2 + .6), z + 1.9, 2.9, 2.5, 1.2), g.gumpal("tembaga", a, s * (l / 2 + .6), z + 4.2, 1.6, .8, 0, 10)
    g.kotak("kuningcat", 38, 0, z + .5, .2, l - 3, .05)
    g.selesai()


def namiyoke(X, Y):
    """Kuil Namiyoke Inari: torii batu, aula beratap tembaga hijau, dua kepala singa besar (merah dan hitam) di kiri-kanannya, tugu telur"""
    b.balai(*W(X, Y + 9), 13, 8, atap="tembaga", H=5, tiang="kayu", dinding="kayumuda", papan="波除神社", s=.9)
    b.torii(*W(X, Y - 3), .78)
    for s, m, rb in ((-1, "merahtoko", "emas"), (1, "hitam", "emas")):
        g = G(*W(X + s * 9.4, Y - 1), 0, 1.25, "occ", (2, 1.3))
        g.kotak("batumuda", 0, 2, 0, 5.4, 4.6, 1)
        g.gumpal(m, 0, 2, 3.3, 1.9, .95, .03, 14), g.gumpal(m, 0, .6, 2.7, 1.2, .7, .02, 12)   # kepala dan moncong
        g.kotak("nasi", 0, -.45, 2.35, 1.9, .2, .35), g.kotak("nmerah", 0, -.4, 1.9, 1.7, .2, .4), g.gumpal(rb, 0, -.5, 3.2, .36, .8, 0, 8)
        for q in (-.85, .85):
            g.gumpal("emas", q, .35, 3.9, .52, 1, 0, 10), g.gumpal("nasi", q, 0, 3.9, .38, 1, 0, 9), g.gumpal("hitam", q, -.3, 3.9, .2, 1, 0, 7), g.gumpal(m, q * 1.9, 1.6, 4.7, .55, 1.1, .05, 7)
            g.tabung("emas", [(q * 1.5, .2, 4.6), (q * .3, .1, 4.5)], .14, 5)
        g.selesai()
    b.lentera(*W(X - 5, Y - 1), .65), b.lentera(*W(X + 5, Y - 1), .65)
    b.pohon(*W(X + 11, Y + 12), pohon_musim("ginkgo"), .95), b.pohon(*W(X - 12, Y + 12), pohon_musim("sakura"), .8)
    cahaya(X, Y + 3, 6, 1100), cahaya(X - 8.6, Y, 4, 500), cahaya(X + 8.6, Y, 4, 500)


def arkade(x0, x1, Y):
    """atap arkade panjang di deret depan menghadap jalan raya, bertuliskan nama pasar"""
    g = G(*W((x0 + x1) / 2, Y), kelas="occ", jari={"tiang": [W(a, Y - 3.2) for a in np.linspace(x0 + .5, x1 - .5, 5)], "r": (.3, .3)})
    w = x1 - x0
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 5):
        g.tiang("logam", a, -3.2, 0, .18, 7)
    g.kotak("dakterang", 0, -1.6, 7, w, 4.2, .3)
    for k, a in enumerate(np.arange(-w / 2 + .9, w / 2, 1.8)):
        g.kotak("biru" if k % 2 else "nasi", a, -3.8, 6.1, 1.8, .2, 1)
    g.kotak("birutua", 0, -3.75, 7.1, min(w - 1, 20), .3, 2.1), g.tulis("築地場外市場", 0, -3.98, 8.15, 1.7, "nputih", gemuk=.03)
    g.selesai()


def gerbang_pasar(X, Y):
    g = G(*W(X, Y), 0, 1, "occ", {"tiang": [W(X - 4, Y), W(X + 4, Y)], "r": (.7, .8)})
    for a in (-4, 4):
        g.kotak("batumuda", a, 0, 0, 1.5, 1.5, .8), g.kotak("biru", a, 0, .8, .9, .9, 8.4)
    g.kotak("biru", 0, 0, 8.6, 11, .9, 3), g.kotak("nasi", 0, -.5, 8.9, 10.4, .1, 2.4), g.tulis("築地 場外", 0, -.64, 10.1, 1.75, "merahtoko", gemuk=.04)
    g.gumpal("ikan", 0, 0, 12.9, 1.9, .55, .02, 12), g.mesh("ikan", [(1.5, 0, 12.9), (3.1, 0, 14), (3.1, 0, 11.8)], [(0, 1, 2), (2, 1, 0)]), g.gumpal("hitam", -1.15, -1.1, 13.1, .2, 1, 0, 6)   # ikan di puncak
    g.selesai(), cahaya(X, Y - 3, 6, 800)


def pasar_ikan(X, Y):
    """Tsukiji Uogashi: gedung pasar memanjang di sisi kanan Namiyoke-dori"""
    g = G(*W(X, Y))
    w, d, h = 13, 18, 8
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .3), g.kotak("dindingputih", 0, d / 2, .3, w, d, h), g.kotak("dakterang", 0, d / 2, h + .3, w + .5, d + .5, .5)
    g.kotak("terang", 0, -.05, .5, w - 2, .2, 4), g.kotak("birutua", 0, -.4, 4.8, w + .3, .8, 2.4), g.tulis("築地魚河岸", -1, -.88, 6.05, 1.75, "nputih", gemuk=.03)
    for a in (-4, 0, 4):
        b.noren(g, a, -.2, 4.6, 3.4, 1.3, "#2f67a8")
    for q in np.arange(5, d - 3, 6):
        kota.ac(g, -3, q, h + .8), g.kotak("kacabiru", 3.4, q, h + .8, 4, 2.6, .4)
    g.selesai(), cahaya(X, Y - 3, 5, 900)


def tsukiji():
    bahan_neon(), ueno.bahan_ueno()
    bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("kacakota", "#4f86ab", .12, .08)
    for n, w in (("kuningtelur", "#f4c430"), ("tuna", "#c8283a"), ("kerang", "#f0e2cc"), ("batuhong", "#d3cabb"), ("asap", "#f1f0ee"), ("jembatan_", "#8fb3ae"), ("aspal_", "#6a6578"), ("trotoar_", "#cdbfae")):
        bahan(n, w, .8, .1)
    t = Tanah("beton")
    P = lambda *p: [W(*k) for k in p]
    t.poli("trotoar", P((-120, -90), (120, -90), (120, 50), (-120, 50)))
    def ganti(jenis, *q):   # ubin dan kerikil digambar di bawah trotoar: trotoarnya dilubangi dulu
        t.poli("trotoar", P(*q), 0), t.poli(jenis, P(*q))
    ganti("kerikil", (-95, -28), (-17, -28), (-17, 2), (-95, 2)), ganti("batu", (-55, -32), (-41, -32), (-41, 2), (-55, 2))   # pelataran kuil
    for X0, X1 in ((-88, -58), (-38, -19)):
        t.elips("kerikil", *W((X0 + X1) / 2, -17), (X1 - X0) * .31, 4, 0), t.elips("rumput", *W((X0 + X1) / 2, -17), (X1 - X0) * .31, 4)
    ganti("ubin", (1, -31), (94, -31), (94, 48), (1, 48))   # lantai lorong pasar
    t.poli("aspal", P((-120, -47), (120, -47), (120, -34.5), (-120, -34.5))), t.poli("aspal", P((-13, -40), (-2, -40), (-2, 52), (-13, 52)))   # Shin-Ohashi-dori, Harumi-dori
    t.poli("aspal", P((61.4, -40), (68, -40), (68, 31), (61.4, 31)))   # Namiyoke-dori
    kota.garis_putus(t, P((-95, -40.7), (-16, -40.7))), kota.garis_putus(t, P((1, -40.7), (95, -40.7))), kota.garis_putus(t, P((-7.5, -30), (-7.5, 46)))
    zebra(t, W(-15.5, -46.6), W(-15.5, -35), 4.4), zebra(t, W(25, -46.6), W(25, -35), 5), zebra(t, W(-12.6, -31), W(-2.4, -31), 4)
    t.poli("trotoar", P((-120, 48), (120, 48), (120, 52), (-120, 52)))
    for j in ("beton", "trotoar", "aspal"):
        t.poli(j, P((-130, 52), (130, 52), (130, 93), (-130, 93)), 0)
    t.poli("air", P((-130, 52), (130, 52), (130, 93), (-130, 93)))   # Sungai Sumida
    t.bangun(2500)

    # seberang sungai: menara tinggi Kachidoki
    for i, X in enumerate(np.arange(-104, 112, 13)):
        teluk.menara(*W(X, 95), 11, 6, (11, 14, 10, 16, 12, 18, 13, 15, 11, 17)[i % 10], ("beton2", "dindingputih", "krempucat", "beton3", "salem")[i % 5], 0)
    kachidoki(-7.5, 49)
    for i, X in enumerate((-92, -78, -64, -50, -36, -22)):   # belakang kuil
        teluk.menara(*W(X, 37), 11, 6, (8, 6.5, 7.5, 6, 8, 6.5)[i], ("beton2", "krempucat", "dindingputih", "salem", "beton3", "krempucat")[i], 0)
    hongwanji(-47.4, 2)
    for X, Y, j in ((-84, -10, "sakura"), (-60, -11, "sakura"), (-36, -11, "sakura"), (-18.5, -6, "daun"), (-74, -25, "daun"), (-63, -26, "sakura"), (-32, -26, "sakura"), (-20, -25, "sakura")):
        b.pohon(*W(X, Y), pohon_musim(j), .74)
    for X in (-57.5, -38.5):
        b.lentera(*W(X, -14), .9), b.lentera(*W(X, -28), .9)
    for X in (-72, -28):
        b.bangku(*W(X, -19))
    # Pasar Luar: deret depan berarkade, lalu dua deret di belakang; lorong tegak di X 24 dan 48
    for Y, isi in ((-27, ((6.5, 10, "tamago", "玉子焼", "kuningtoko", "#f4c430"), (17, 10, "tuna", "鮪 まぐろ", "merahtoko", None), (33, 10, "sushi", "寿司", "karet", "#2b2b33"), (43.2, 9.6, "kerang", "帆立焼", "jingga", None), (55.5, 9, "pisau", "包丁", "birutua", None))),
                   (-3, ((6.5, 10, "sushi", "海鮮丼", "biru", "#2f67a8"), (17, 10, "tiram", "牡蠣", "biru", None), (33, 10, "stroberi", "いちご", "merahtoko", None), (43.2, 9.6, "ikan", "鮮魚", "biru", None), (55.5, 9, "teh", "お茶", "hijautoko", None))),
                   (22, ((6.5, 10, "kering", "鰹節", "jingga", None), (17, 10, "rempah", "漬物", "hijautoko", None), (33, 10, "sushi", "すし処", "karet", "#2b2b33"), (43.2, 9.6, "kering", "乾物", "kayutua", None), (55.5, 9, "permen", "和菓子", "magenta", None)))):
        for X, w, *q in isi:
            kedai(X, Y, w - .3, *q, lantai=2 if Y == 22 else 1)
    arkade(31, 48, -27), gerbang_pasar(25, -32)
    pasar_ikan(76.5, 4), namiyoke(74, 37)
    for X, Y, w, t_ in ((23, -9, "#c8402f", "鮮魚"), (50, -9, "#2f67a8", "寿司"), (24, 15, "#e0a13a", "玉子")):
        b.nobori(*W(X, Y), w, t_)
    for X, Y, j in ((11.8, -9, 0), (38, -8.6, 1), (72, -4, 0), (12, 15.6, 1), (40, 15.6, 0)):
        b.peti(*W(X, Y), .62, j)
    b.gerobak(*W(50, 12.5))
    for X, Y in ((-16.5, -33.4), (.6, -33.4), (60, -33.4)):
        lampu_lalin(*W(X, Y))
    kota.SKALA = 1.25
    kota.halte(13, 93, .85, tujuan="築地・銀座"), kota.mesin_minum(90, 91, "biru")
    kota.SKALA = 1.0
    kota.lampu_taman([W(X, -49.5) for X in (-28, 4, 34, 58)] + [W(-15, 10), W(-15, 36), W(0, 12)])
    for X in (16, 46):
        b.bangku(*W(X, -54))
    for X, Y in ((-24, -53), (70.5, -24), (62, -55), (12, 42), (30, 43), (48, 42)):
        b.pohon(*W(X, Y), pohon_musim("sakura"), .7)
