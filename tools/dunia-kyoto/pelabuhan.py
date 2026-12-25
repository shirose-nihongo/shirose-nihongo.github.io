"""Pelabuhan modern (Dunia King SSW): teluk kota dengan gedung kaca & bianglala, dermaga beton berlampu, terminal kaca,
derek kontainer, dan 20 kapal modern (10 di utara, 10 di selatan dermaga) yang muatannya sesuai bidang SSW.
Letak kapal harus cocok dengan KAPAL_X dan KAPAL di js/dunia.js."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
from rakit import Tanah, bahan, kain, rng

ATAS, BAWAH, DARAT = 37, 49, 68   # tepi dermaga utara & selatan, tepi daratan (persen)
KAPAL_X = [6.5 + i * 9.667 for i in range(10)]
TITIAN = (21.0, 50.0, 79.0)
U = .9 / rakit.SIN   # 1 persen-y dalam satuan dunia


# ------------------------------------------------------------ muatan tiap bidang: f(g, y, z) di sekitar (0, y), alas z
def clean(g, y, z):
    for a, m in ((-2.2, "kuningcat"), (2.2, "biru")):
        g.tiang(m, a, y, z, .9, 1.7, 1.15, 16), g.gumpal("nasi", a, y, z + 1.8, 1, .5, .1, 8)
    g.tabung("kayumuda", [(-.4, y + 1, z), (.5, y + 1.6, z + 5)], .16, 6), g.kotak("nasi", -.4, y + .9, z, 1.6, .7, .7)


def kaigo(g, y, z):
    g.kotak("nasi", 0, y + .6, z, 5, 3, 2.6), g.kotak("sakura", 0, y - .95, z + .3, 5.05, .1, .5)
    for s in (-1, 1):
        g.gumpal("tomat", s * .42, y - 1, z + 1.75, .6, 1, 0, 8)
    g.mesh("tomat", [(-.95, y - 1.35, z + 1.6), (.95, y - 1.35, z + 1.6), (0, y - 1.35, z + .75)], [(0, 1, 2)])


def makanan(g, y, z):
    for a in (-1.9, 1.9):
        g.tiang("logam", a, y + .5, z, 1.5, 3.4, n=20), g.gumpal("tomat", a, y + .5, z + 3.4, 1.5, .5, 0, 12)
    g.kotak("jingga", 0, y - 1.7, z, 4.4, 1.2, 1)


def restoran(g, y, z):
    g.tiang("tomat", 0, y, z, 1.5, 1.9, 2.7, 24), g.tiang("nasi", 0, y, z + 1.85, 2.5, .08, n=24), g.tiang("kuningcat", 0, y, z + 1.9, 2.2, .1, n=24)
    g.tabung("kayutua", [(-1, y, z + 2), (2.6, y + 1.6, z + 4.4)], .14, 6), g.tabung("kayutua", [(-.4, y - .4, z + 2), (3, y + 1, z + 4.4)], .14, 6), g.kotak("hijautoko", 1, y - .9, z + 1.95, 1.1, .7, .2)


def pertanian(g, y, z):
    g.kotak("gentercokelat", 0, y, z, 5.6, 4.6, .5)
    for i in range(3):
        for j in range(4):
            g.gumpal("sayur", -2 + j * 1.35, y - 1.5 + i * 1.5, z + .8, .62, .9, .2, 6), g.gumpal(("tomat", "kuningcat", "jingga")[i], -2 + j * 1.35, y - 1.8 + i * 1.5, z + 1.25, .28, 1, 0, 6)


def konstruksi(g, y, z):
    g.kotak("kuningcat", 0, y, z, 3, 3, 2.2), g.kotak("kaca", 0, y - 1.52, z + 1, 2.2, .08, .9)
    g.tabung("kuningcat", [(0, y, z + 2), (2.6, y - .6, z + 7.4)], .34, 6), g.tabung("karet", [(2.6, y - .6, z + 7.4), (2.6, y - .6, z + 4)], .09, 5), g.kotak("tomat", 2.6, y - .6, z + 3.2, 1.1, 1.1, .8)
    for i in range(3):
        g.tabung("logam", [(-2.7, y - 2, z + .3 + i * .5), (-2.7, y + 2, z + .3 + i * .5)], .26, 8)


def hotel(g, y, z):
    g.kotak("airjernih", 0, y - .2, z, 4.6, 3.8, .3), g.kotak("nasi", 0, y - .2, z - .02, 5.6, 4.8, .2)
    for a in (-2.2, 2.2):
        g.tiang("logam", a, y + 2, z, .1, 2.8), g.tiang("tomat" if a < 0 else "kuningcat", a, y + 2, z + 2.6, 1.3, .7, .1, 12)


def ternak(g, y, z):
    for a, q in ((-1.5, .8), (1.4, -.4)):
        g.gumpal("nasi", a, y + q, z + 1.5, 1.15, .8, .02, 10), g.gumpal("karet", a - .4, y + q - .5, z + 1.8, .55, .8, 0, 7), g.gumpal("nasi", a + 1, y + q - .5, z + 2, .62, 1, 0, 8), g.gumpal("salem", a + 1.1, y + q - 1, z + 1.8, .34, .8, 0, 7)
        for p in (-.6, .6):
            g.tiang("nasi", a + p, y + q - .3, z, .2, 1)
    for q in (-2.2, 2.2):
        g.kotak("kayumuda", 0, y + q, z + .9, 5.6, .16, .24)


def ikan(g, y, z):
    g.gumpal("langit", -.3, y, z + 1.5, 1.9, .6, .02, 12), g.mesh("biru", [(1.3, y, z + 1.5), (3, y, z + 2.7), (3, y, z + .3)], [(0, 1, 2)]), g.gumpal("karet", -1.4, y - 1.35, z + 1.8, .2, 1, 0, 6)
    g.tabung("logam", [(-2.8, y + 1.6, z), (-2.8, y + 1.6, z + 5), (2.8, y + 1.6, z + 5), (2.8, y + 1.6, z)], .14, 6)


def mobil(g, y, z, m="tomat"):
    g.kotak(m, 0, y, z + .5, 5.4, 2.8, 1.2), g.kotak(m, -.3, y, z + 1.7, 3.4, 2.5, 1.2), g.kotak("kaca", -.3, y - 1.27, z + 1.85, 2.9, .08, .85), g.kotak("nasi", -.3, y, z + 2.9, 3.2, 2.3, .1)
    for a in (-1.7, 1.7):
        kota.cakram(g, "karet", a, y - 1.3, z + .65, .65, .25), kota.cakram(g, "logam", a, y - 1.56, z + .65, .32, .05)


def industri(g, y, z):
    for a, h, r, m in ((-1.1, 1.9, 1.75, "kuningcat"), (1.7, 1.4, 1.15, "biru")):
        kota.cakram(g, m, a, y, z + h, r, .7, 22), kota.cakram(g, "logam", a, y - .72, z + h, r * .42, .1, 14)
        for k in range(10):
            t = k * math.pi / 5
            g.kotak(m, a + math.cos(t) * r * 1.08, y - .35, z + h + math.sin(t) * r * 1.08 - .2, .4, .7, .4)


def kayu(g, y, z):
    for i in range(3):
        for j in range(3 - i):
            a = (j - (2 - i) / 2) * 1.6
            g.tabung("kayumuda", [(a, y - 2.2, z + .8 + i * 1.35), (a, y + 2.2, z + .8 + i * 1.35)], .78, 12), kota.cakram(g, "krem", a, y - 2.2, z + .8 + i * 1.35, .55, .06, 12)


def angkutan(g, y, z):
    g.kotak("nasi", -.9, y, z + .6, 3.8, 2.6, 3), g.kotak("jingga", -.9, y - 1.32, z + 1.6, 3.8, .06, .7), g.kotak("biru", 2, y, z + .6, 1.8, 2.5, 2.2), g.kotak("kaca", 2.1, y - 1.27, z + 1.7, 1.3, .08, .8)
    for a in (-2, 0, 2):
        kota.cakram(g, "karet", a, y - 1.25, z + .6, .6, .22)


def hutan(g, y, z):
    for a, q, s in ((-1.7, .8, 1), (1.6, .9, 1.1), (0, -1, .85)):
        g.tiang("batang", a, y + q, z, .28 * s, 1.2 * s)
        for k in range(3):
            g.tiang("daunzamrud", a, y + q, z + (1 + k * 1.05) * s, (1.5 - k * .35) * s, 1.4 * s, .08, 12)


def linen(g, y, z):
    for i, a in enumerate((-1.6, 1.6)):
        g.kotak("nasi", a, y, z, 2.8, 2.6, 3), kota.cakram(g, "logam", a, y - 1.3, z + 1.4, .98, .1, 20), kota.cakram(g, "langit", a, y - 1.4, z + 1.4, .72, .06, 20)
        for k, m in enumerate(("#8fc0e4", "#fff6e6", "#f7a8c4")):
            g.kotak(kain(m), a, y, z + 3 + k * .42, 2, 1.7, .4)


def kereta(g, y, z):
    g.kotak("nasi", -.3, y, z + .5, 5, 2.6, 2.8), g.kotak("hijautoko", -.3, y - 1.33, z + 1, 5, .06, .5), g.tabung("nasi", [(2.2, y, z + 1.7), (3.2, y, z + 1.2)], [1.4, .5], 12)
    for a in (-2, -.6, .8):
        g.kotak("kaca", a, y - 1.35, z + 1.9, 1.05, .06, .9)
    for q in (-.9, .9):
        g.kotak("besi", 0, y + q, z, 6, .2, .4)


def galangan(g, y, z):
    g.kotak("biru", 0, y + .5, z, .8, .8, 4.8), g.kotak("biru", 0, y - .3, z + 4.8, .8, 4.6, .7), g.tabung("karet", [(0, y - 2, z + 4.8), (0, y - 2, z + 2.4)], .1, 5)
    g.tabung("emas", [(-1.4, y - 2, z + 1.4), (-1, y - 2, z + .5), (0, y - 2, z + .2), (1, y - 2, z + .5), (1.4, y - 2, z + 1.4)], .26, 8), g.tabung("emas", [(0, y - 2, z + .2), (0, y - 2, z + 2.6)], .22, 8)


def logistik(g, y, z):
    for i, (a, q, h, m) in enumerate(((-1.5, 1.2, 0, "tomat"), (1.5, 1.2, 0, "biru"), (-1.5, 1.2, 1.7, "kuningcat"), (1.5, 1.2, 1.7, "hijautoko"), (0, -1.4, 0, "jingga"))):
        g.kotak(m, a, y + q, z + h, 2.8, 2.3, 1.6)
        for k in range(5):
            g.kotak(m, a - 1.1 + k * .55, y + q - 1.18, z + h + .15, .22, .1, 1.3)


def daurulang(g, y, z):
    for a, m in ((-1.9, "hijautoko"), (0, "biru"), (1.9, "jingga")):
        g.kotak(m, a, y, z, 1.6, 1.8, 2.4), g.kotak("besi", a, y, z + 2.4, 1.75, 1.95, .25), g.kotak("nasi", a, y - .93, z + 1, 1, .05, .8), g.gumpal(m, a, y - .97, z + 1.4, .24, 1, 0, 6)


def udara(g, y, z):
    g.tiang("besi", 0, y, z, 2.9, .12, n=28), g.tiang("kuningcat", 0, y, z + .05, 2.6, .1, n=28), g.tiang("besi", 0, y, z + .08, 2.3, .1, n=28)
    heli(g, 0, y, z + .2, .72)


def heli(g, x, y, z, k=1, m="nasi"):
    g.gumpal(m, x, y, z + 1.7 * k, 1.6 * k, .85, 0, 12), g.gumpal("kaca", x - .8 * k, y - .5 * k, z + 1.8 * k, 1.05 * k, .85, 0, 10)
    g.tabung(m, [(x + 1 * k, y, z + 1.9 * k), (x + 4.4 * k, y, z + 2.4 * k)], [.6 * k, .18 * k], 8), g.kotak("tomat", x + 4.4 * k, y, z + 2 * k, .5 * k, .2 * k, 1.6 * k)
    g.tiang("besi", x, y, z + 3 * k, .14 * k, .7 * k)
    for t in (.4, 1.97):
        g.kotak("besi", x, y, z + 3.7 * k, 7.6 * k, .36 * k, .1 * k, rot=t)
    for q in (-.9, .9):
        g.tabung("logam", [(x - 1.5 * k, y + q * k, z + .15), (x + 1.5 * k, y + q * k, z + .15)], .12 * k, 6), g.tiang("logam", x, y + q * k, z + .15, .1 * k, .8 * k)


# (papan, warna lambung, muatan), urutan = KAPAL di dunia.js
KAPAL = (("清掃", "#35b9bd", clean), ("介護", "#ec7fae", kaigo), ("食品", "#ee6f22", makanan), ("外食", "#d8372c", restoran), ("農業", "#7fb92f", pertanian),
         ("建設", "#f0b83a", konstruksi), ("宿泊", "#7a3fae", hotel), ("畜産", "#8a5a3c", ternak), ("漁業", "#2c5bb8", ikan), ("整備", "#c92f3c", mobil),
         ("工業", "#4a5568", industri), ("木材", "#a8672e", kayu), ("運送", "#2f6fc0", angkutan), ("林業", "#1e6b4a", hutan), ("洗濯", "#66a9de", linen),
         ("鉄道", "#2f8f45", kereta), ("造船", "#2b3f92", galangan), ("物流", "#d9541e", logistik), ("再生", "#3fae6a", daurulang), ("航空", "#2f3f66", udara))


def kapal(x, y, i, d):
    """satu kapal bersandar tegak lurus dermaga; d = 1 haluan ke utara, -1 haluan ke selatan"""
    papan, warna, isi = KAPAL[i]
    cat = kain(warna)
    g = rakit.G(x, y, 0, 1, "hias" if d > 0 else "occ")
    L, w, n = 21.5, 9.6, 26
    ts = np.linspace(0, 1, n)
    lebar = [w / 2 * min(1, .86 + t * 1.2) * (1 if t < .62 else max(.02, 1 - ((t - .62) / .38) ** 2.1) ** .72) for t in ts]
    atas = [2.7 + 1.5 * max(0, (t - .55) / .45) ** 1.7 for t in ts]
    Y = [d * (1 + t * L) for t in ts]
    v, f = [], []
    for yy, c, z in zip(Y, lebar, atas):
        v += [(-c, yy, z), (-c * .84, yy, -1.2), (c * .84, yy, -1.2), (c, yy, z)]
    for j in range(n - 1):
        f += [(j * 4 + k, (j + 1) * 4 + k, (j + 1) * 4 + k + 1, j * 4 + k + 1) for k in range(3)]
    g.mesh(cat, v, f + [(0, 1, 2, 3), tuple(range((n - 1) * 4, n * 4))[::-1]])
    v = [p for yy, c, z in zip(Y, lebar, atas) for p in ((-c, yy, z - .4), (c, yy, z - .4))]
    g.mesh("dakterang", v, [(j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2) for j in range(n - 1)])
    for s in (-1, 1):
        g.tabung("nasi", [(s * c, yy, z) for yy, c, z in zip(Y, lebar, atas)], .24, 6)
        g.tabung("strip", [(s * c * .985, yy, z - .75) for yy, c, z in zip(Y, lebar, atas)], .1, 5)
    g.kotak("nasi", 0, Y[0], 2.5, lebar[0] * 2, .4, .45)
    # anjungan kaca bertingkat; muatan selalu di sisi yang dekat kamera
    ya, ym = d * 13 if d > 0 else -6.2, 6.4 if d > 0 else -14.2
    z = 2.3
    for k, (l, p, t) in enumerate(((7.4, 6, 2.5), (6.2, 4.8, 2.2), (4.6, 3.4, 1.8))):
        g.kotak("nasi", 0, ya, z, l, p, t), g.kotak("kacakota", 0, ya, z + t * .36, l + .08, p + .08, t * .4), g.kotak(cat if k == 2 else "nasi", 0, ya, z + t, l + .7, p + .7, .22)
        z += t + .22
    g.tulis(papan, 0, ya - .1, z + .06, 2.1, "nasi", 0, .02)
    g.tiang("logam", 1.9, ya + 1.2, z, .1, 2.6), g.kotak("nasi", 1.9, ya + 1.2, z + 1.6, 1.7, .22, .3), g.gumpal("tomat", 1.9, ya + 1.2, z + 2.7, .2, 1, 0, 6), g.gumpal("nasi", -1.9, ya + 1.1, z + .5, .62, 1, 0, 9)
    isi(g, ym, 2.35)
    g.selesai()


# ------------------------------------------------------------ kota di seberang teluk
def menara(x, y, w, d, h, m, puncak=0):
    g = rakit.G(x, y)
    g.kotak(m, 0, d / 2, 0, w, d, h), g.kotak("dakterang", 0, d / 2, h, w + .3, d + .3, .4), g.kotak("logam", w * .1, d * .55, h + .4, w * .4, d * .4, 1)
    n, k = max(2, int(h / 1.55)), max(2, int(w / 1.7))
    for i in range(n):
        for j in range(k):
            terang = rng.random() < (.62 if rakit.MALAM else .16)
            g.kotak("terang" if terang else "kacakota", -w / 2 + (j + .5) * w / k, -.05, .7 + i * 1.55, w / k * .76, .12, 1.1)
    if puncak:
        g.tiang("logam", 0, d / 2, h, .16, puncak), g.gumpal("tomat", 0, d / 2, h + puncak, .32, 1, 0, 7)
    g.selesai()


def bianglala(x, y, r=8.2):
    g = rakit.G(x, y)
    zc = r + 2.6
    c = lambda t, q, j: (math.cos(t) * j, q, zc + math.sin(t) * j)
    for q in (-.8, .8):
        g.tabung("nasi", [c(t, q, r) for t in np.linspace(0, 2 * math.pi, 49)], .22, 6), g.tabung("strip", [c(t, q - .1, r * .9) for t in np.linspace(0, 2 * math.pi, 49)], .12, 5)
        for s in (-1, 1):
            g.tabung("logam", [(s * 4.4, q * 2, 0), (0, q * 1.4, zc)], .34, 7)
    for i in range(16):
        t = i * math.pi / 8
        g.tabung("nasi", [(0, 0, zc), c(t, 0, r)], .1, 5)
        a, _, z = c(t, 0, r + .2)
        m = ("tomat", "jingga", "kuningcat", "hijautoko", "langit", "biru", "fuji", "sakura")[i % 8]
        g.kotak(m, a, 0, z - 1.5, 1.6, 1.5, 1.4), g.kotak("kaca", a, -.78, z - 1.05, 1.2, .06, .6)
    kota.cakram(g, "kuningcat", 0, -1, zc, 1.1, .4, 20), kota.cakram(g, "nasi", 0, -1.4, zc, .6, .1, 16)
    g.selesai()


def menara_pelabuhan(x, y):
    """menara pandang merah berpinggang ramping"""
    g = rakit.G(x, y)
    H, jari = 9.6, lambda z: 1 + 1.3 * ((z / 9.6 - .55) / .55) ** 2
    for i in range(14):
        for s in (-1, 1):
            g.tabung("tomat", [(math.cos(i * math.pi / 7 + s * z * .09) * jari(z), math.sin(i * math.pi / 7 + s * z * .09) * jari(z), z) for z in np.linspace(0, H, 9)], .13, 5)
    g.tiang("nasi", 0, 0, 0, .7, H, n=14), g.tiang("nasi", 0, 0, H, 2.5, .3, n=24), g.tiang("strip", 0, 0, H + .3, 2.1, .9, n=24), g.tiang("tomat", 0, 0, H + 1.2, 2.5, .4, n=24), g.tiang("logam", 0, 0, H + 1.6, .14, 1.6)
    g.selesai()


# ------------------------------------------------------------ daratan
def terminal(x, y):
    """terminal penumpang: dinding kaca, atap bergelombang, papan nama"""
    g = rakit.G(x, y)
    w, d, h = 44, 11, 6.4
    g.kotak("beton2", 0, d / 2, 0, w + 1.4, d + 1.4, .4), g.kotak("terang" if rakit.MALAM else "kacakota", 0, d / 2, .4, w, d, h)
    for a in np.linspace(-w / 2, w / 2, 17):
        g.kotak("nasi", a, -.1, .4, .3, .3, h)
    for z in (2.9, 5):
        g.kotak("nasi", 0, -.08, z, w, .2, .16)
    n = 45
    v = [(a, q, h + .9 + 1.15 * math.cos((a / w) * 6 * math.pi) + z) for z in (0, .55) for a in np.linspace(-w / 2 - 1.6, w / 2 + 1.6, n) for q in (-2.6, d + 1)]
    F = []
    for j in range(n - 1):
        p = j * 2
        F += [(p, p + 1, p + 3, p + 2), (p + 2 * n, p + 2 + 2 * n, p + 3 + 2 * n, p + 1 + 2 * n), (p, p + 2, p + 2 + 2 * n, p + 2 * n)]
    g.mesh("nasi", v, F)
    g.kotak("biru", 0, -2.9, 6, 25, .4, 2.3), g.tulis("SHIROSE PORT TERMINAL", 0, -3.14, 7.15, 1.75, "nasi"), g.kotak("strip", 0, -2.95, 5.75, 25, .3, .16)
    for a in (-2.4, 0, 2.4):
        g.kotak("karet", a, -.3, .4, 2.2, .15, 3.6), g.kotak("terang", a, -.4, .5, 1.9, .08, 3.3)
    g.selesai()


def derek(x, y, w=30, h=13):
    """derek gantry di atas tumpukan kontainer"""
    g = rakit.G(x, y, 0, 1, "occ", {"tiang": [(x - w / 3.2, y), (x + w / 3.2, y)], "r": [1.1, 1.4]})
    for a in (-w / 2, w / 2):
        for q in (0, 6):
            g.kotak("biru", a, q, .8, 1, 1, h), g.kotak("karet", a, q, 0, 1.8, 1.5, .9)
        g.kotak("biru", a, 3, .8, .8, 6, .8), g.kotak("kuningcat", a, 3, h * .55, .5, 6, .5)
    for q in (0, 6):
        g.kotak("biru", 0, q, h + .4, w + 3, 1, 1.5), g.kotak("nasi", 0, q - .52, h + .8, w + 3, .06, .5)
    g.kotak("tomat", 4, 3, h - .4, 3.2, 5, 1.3), g.kotak("nasi", 4, .3, h - 2.4, 2, 1.8, 1.9), g.kotak("kaca", 4, -.62, h - 2, 1.6, .08, 1.1)
    g.kotak("nasi", -6, -.8, h + .1, 9.4, .3, 2.3), g.tulis("SHIROSE", -6, -1, h + 1.25, 1.7, "biru")
    for a in (2.6, 5.4):
        g.tabung("karet", [(a, 3, h - .4), (a, 3, h - 4)], .09, 5)
    g.selesai()


def kontainer(x, y, warna, w=8.6):
    g = rakit.G(x, y, 0, 1, "occ", {"kotak": [w / 1.6, 3.4 / U]})
    for k, m in enumerate(warna):
        g.kotak(m, 0, 1.7, k * 3, w, 3.4, 2.9)
        for a in np.arange(-w / 2 + .4, w / 2, .72):
            g.kotak(m, a, -.06, k * 3 + .2, .32, .16, 2.5)
        g.kotak("nasi", w / 2 - 1.5, -.16, k * 3 + 1.7, 1.8, .05, .6)
    g.selesai()


def lampu(x, y, tinggi=6.6):
    g = rakit.G(x, y, 0, 1, "occ", (.45, .4))
    g.tiang("besi", 0, 0, 0, .34, .4), g.tiang("nasi", 0, 0, .4, .13, tinggi), g.kotak("nasi", 0, 0, tinggi + .4, 3.4, .5, .22), g.kotak("strip", 0, 0, tinggi + .24, 3, .4, .16)
    g.selesai()
    X, Y = rakit.dunia(x, y)
    rakit.LAMPU.append((X, Y - 1, tinggi + 2.5, 1500, (1, .9, .72)))


def pagar_kaca(x0, x1, y):
    g = rakit.G((x0 + x1) / 2, y, 0, 1, "occ", {"kotak": [x1 - x0, .5]})
    l = (x1 - x0) * 1.6
    for a in np.linspace(-l / 2, l / 2, max(2, int(l / 3.4)) + 1):
        g.kotak("logam", a, 0, 0, .18, .18, 2.2)
    g.kotak("kacabening", 0, 0, .3, l, .06, 1.6), g.kotak("logam", 0, 0, 2.1, l, .26, .16)
    g.selesai()


def pohon_pot(x, y):
    g = rakit.G(x, y, 0, 1, "hias")
    g.kotak("nasi", 0, 0, 0, 4, 4, .9), g.kotak("gentercokelat", 0, 0, .7, 3.5, 3.5, .3), g.kotak("strip", 0, -2.02, .1, 3.8, .06, .14)
    g.selesai()
    b.pohon(x, y, "daun", .95)


def pelabuhan():
    rakit.KAMERA = rakit.RENDAH
    dalam = lambda y0, y1: rakit.dunia(50, y0)[1] - rakit.dunia(50, y1)[1]   # jarak ke belakang antara dua garis layar, satuan dunia
    kota.bahan_kota()
    bahan("langit", "#8fc8ee", .5, .06), bahan("airjernih", "#6cc4dc", .03, .1, .5)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6)
    t = Tanah("trotoar")
    t.poli("air", [(-5, 13), (105, 13), (105, DARAT), (-5, DARAT)])
    t.poli("beton", [(-3, DARAT), (103, DARAT), (103, 74), (-3, 74)])
    t.poli("aspal", [(64, 78), (103, 78), (103, 104), (64, 104)])
    t.poli("ubin", [(43, 72), (57, 72), (57, 104), (43, 104)])
    for a in (66, 99):
        t.poli("kuning", [(a, 79), (a + .4, 79), (a + .4, 99), (a, 99)])
    t.bangun(0)
    # kota di seberang
    for x, w, d, h, m, p in ((2, 8, 6, 9, "dindingputih", 0), (8.5, 7, 6, 10.6, "biru", 0), (32, 8, 6, 10, "beton2", 0), (38.5, 7, 6, 11, "dindinggelap", 0), (45, 9, 6, 8.5, "salem", 0), (51.5, 7.4, 6, 10.8, "beton2", 0), (57.6, 8, 6, 9.4, "fuji", 0),
                             (64, 7, 6, 11, "biru", 0), (70, 7.6, 6, 8.6, "dindingputih", 0), (84.6, 8, 6, 10.4, "beton2", 0), (91.4, 7.4, 6, 11, "dindinggelap", 0), (97.8, 8, 6, 9, "jingga", 0)):
        menara(x, 13.4, w, d, h, m, p)
    bianglala(20, 13.6, 5.9), menara_pelabuhan(77.4, 13.2)
    g = rakit.G(50, 15, kelas="hias")   # tembok laut + lampu garis
    g.kotak("beton3", 0, 0, -1.4, 204, 1.6, 1.9), g.kotak("strip", 0, -.86, .1, 204, .1, .2)
    g.selesai()
    # dermaga utama
    p = dalam(ATAS, BAWAH)
    g = rakit.G(50, BAWAH, kelas="lantai")
    g.kotak("beton3", 0, p / 2, -1.6, 204, p, 1.9)
    for i in range(51):
        for j in range(3):
            g.kotak("beton2" if (i + j) % 2 else "dakterang", -100 + i * 4, (j + .5) * p / 3, .3, 3.94, p / 3 - .06, .16)
    for q in (.35, p - .35):
        g.kotak("kuningcat", 0, q, .3, 204, .5, .2)
    g.kotak("strip", 0, -.04, -.2, 204, .1, .22)
    g.selesai()
    g = rakit.G(50, BAWAH, kelas="hias")
    for x in KAPAL_X:
        for s in (-1, 1):
            for q in (.8, p - .8):
                a = rakit.dunia(x, BAWAH)[0] + s * 3.4
                g.tiang("besi", a, q, .4, .34, .6, .28, 10), g.tiang("besi", a, q, 1, .5, .22, n=10)
            g.tabung("karet", [(rakit.dunia(x, BAWAH)[0] + s * 4.9, -.2, -.3), (rakit.dunia(x, BAWAH)[0] + s * 4.9, -.2, .3)], .5, 10)
    g.selesai()
    for x in TITIAN:   # titian kaca ke daratan
        l = dalam(BAWAH, DARAT) + 1.4
        g = rakit.G(x, DARAT + .5, kelas="lantai")
        g.kotak("beton3", 0, l / 2, -.4, 5.4, l, .5)
        for i in range(int(l / 1.6)):
            g.kotak("dakterang" if i % 2 else "beton2", 0, .8 + i * 1.6, .1, 5, 1.54, .16)
        for s in (-1, 1):
            g.kotak("strip", s * 2.6, l / 2, .12, .16, l, .2)
        g.selesai()
        g = rakit.G(x, DARAT + .5, kelas="hias")
        for s in (-1, 1):
            g.kotak("kacabening", s * 2.75, l / 2, .3, .08, l, 1.6), g.kotak("logam", s * 2.75, l / 2, 1.9, .2, l, .16)
        g.selesai()
    for i, x in enumerate(KAPAL_X):
        kapal(x, ATAS, i, 1)
    for i, x in enumerate(KAPAL_X):
        kapal(x, BAWAH, i + 10, -1)
    for x in (11.4, 30.7, 40.3, 59.7, 69.4, 88.7):
        lampu(x, 42.2)
    # daratan: pagar kaca, alun-alun, terminal, helipad, kontainer
    for x0, x1 in ((-1, 18.6), (23.4, 47.6), (52.4, 76.6), (81.4, 101)):
        pagar_kaca(x0, x1, DARAT + 1.6)
    g = rakit.G(50, 84, kelas="lantai")
    for m, r, z in (("biru", 7.4, 0), ("nasi", 6.8, .03), ("langit", 5.6, .06), ("nasi", 3.6, .09)):
        g.tiang(m, 0, 0, z, r, .06, n=48)
    g.tulis("港", 0, 0, .18, 4.2, "biru", 0)
    for s in (-1, 1):
        g.kotak("strip", s * 10.4, 0, .02, .3, 34, .1)
    g.selesai()
    terminal(20.5, 93)
    g = rakit.G(68, 85, kelas="lantai")
    g.tiang("beton3", 0, 0, 0, 5.4, .12, n=40), g.tiang("kuningcat", 0, 0, .06, 4.8, .1, n=40), g.tiang("beton3", 0, 0, .1, 4.4, .1, n=40)
    g.selesai()
    g = rakit.G(68, 85, kelas="occ", jari=(3, 2))
    heli(g, 0, 0, .2, 1.1, "jingga")
    g.selesai()
    for x, y, m in ((75, 86.6, ("tomat", "biru")), (81.2, 86.6, ("hijautoko", "kuningcat")), (87.4, 86.6, ("jingga",)), (75, 92.6, ("fuji",)), (81.2, 92.6, ("biru", "tomat")), (87.4, 92.6, ("kuningcat", "hijautoko"))):
        kontainer(x, y, m)
    derek(82, 94.6)
    kota.mobil(94.5, 84, "tomat", 0, .9), kota.mobil(61, 96.8, "kuningcat", 0, .9), kota.mobil(39.5, 96.8, "biru", 0, .9)
    for x, y in ((41, 76), (59.6, 76), (41, 88), (60.4, 88), (4, 76), (97, 75.6)):
        pohon_pot(x, y)
    for x, y in ((12, 76), (30, 76), (54.6, 72.6)):
        g = rakit.G(x, y, 0, 1, "occ", {"kotak": [4.4, 1.2]})
        g.kotak("nasi", 0, .8, 0, 6.6, 1.6, 1.3), g.kotak("kayumuda", 0, .8, 1.3, 6.8, 1.9, .3), g.kotak("strip", 0, -.03, .1, 6.4, .06, .14)
        g.selesai()
    for x, y in ((44.4, 78), (44.4, 95), (55.6, 78), (55.6, 95), (22, 74.4), (35.6, 74.4), (64, 74.4), (90, 74.4)):
        lampu(x, y)
