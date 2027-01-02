"""19 pulau bidang SSW (bidang penerbangan memakai peta Haneda, haneda.py) + arena bos. Satu kerangka (laut, pantai, dermaga, gedung lobi di tengah), isi berbeda tiap bidang.
Pintu lobi selalu di (50, 45) dan dermaga di bawah (50, 96): cocok dengan `pulau()` di js/dunia.js."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as s
from rakit import Tanah, rng

PINTU = 45
BESAR = 1.65   # benda cukup besar supaya detailnya terbaca di HP


def G(x, y, yaw=0, skala=1, kelas="solid", jari=None, z=0):
    return rakit.G(x, y, yaw, skala * BESAR, kelas, jari, z)


# ------------------------------------------------------------ alat bantu
def isi(x, y, fn, yaw=0, s_=1, kelas="solid", jari=None):
    g = G(x, y, yaw, s_, kelas, jari)
    fn(g)
    g.selesai()


def gedung(w, d, h, warna, papan, atap="datar", m="genteng", pintu=8, aksen="hijautoko", ekstra=None):
    """gedung lobi: pintu lebar di tengah, papan nama, jendela di kiri kanan"""
    g = rakit.G(50, PINTU - 3, 0, 1.45)
    g.kotak("batu", 0, d / 2, 0, w + 1.6, d + 1.6, .5), g.kotak(warna, 0, d / 2, .5, w, d, h)
    g.kotak(aksen, 0, d / 2, .5, w + .15, d + .15, 1.1)
    g.kotak("kayutua", 0, -.1, .5, pintu + .8, .3, 5.6), g.kotak("terang", 0, -.25, .6, pintu, .2, 5)
    for a in np.linspace(-pintu / 2, pintu / 2, 5):
        g.kotak("kayu", a, -.4, .5, .25, .15, 5.2)
    n = max(1, int((w - pintu - 3) / 2 / 4.2))
    for sisi in (-1, 1):
        for i in range(n):
            a = sisi * (pintu / 2 + 2.6 + i * 4.2)
            for z in ([2.4, h - 2.8] if h > 9.5 else [2.6]):
                g.kotak("putih", a, -.1, z - .2, 3.2, .25, 2.7), g.kotak("kaca", a, -.2, z, 2.7, .2, 2.3), g.kotak("putih", a, -.3, z, .15, .15, 2.3)
    g.kotak(aksen, 0, -1.3, 6.2, pintu + 2.4, 2.8, .4)
    L = len(papan) * 2.3 + 1.6
    q, z = (-.5, h - 1.6) if h > 12 and atap == "datar" else (-2.8, 8)   # di bawah atap yang menjorok, papan berdiri di atas kanopi
    g.kotak("kayutua", 0, q, z - 1.4, L, .4, 2.8), g.kotak("emas", 0, q - .1, z - 1.55, L + .3, .3, .2), g.tulis(papan, 0, q - .3, z, 2.1, "putih")
    if atap == "datar":
        s.atap_datar(g, w, d, h + .5), g.kotak("logam", -w / 4, d * .6, h + .6, 4, 3, 1.6), g.kotak("logam", w / 4, d * .6, h + .6, 3, 3, 1.2)
    elif atap == "gergaji":
        for i in range(4):
            a, l = -w / 2 + w / 8 + i * w / 4, w / 8
            g.mesh(m, [(a - l, 0, h + .5), (a + l, 0, h + .5), (a + l, 0, h + 4.4), (a - l, d, h + .5), (a + l, d, h + .5), (a + l, d, h + 4.4)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)])
            g.kotak("kaca", a + l - .1, d / 2, h + 1.2, .3, d - 1, 2.6)
    else:
        g.atap(atap, w + 4, d + 4, 5.5, h + .4, y=d / 2, m=m)
    if ekstra:
        ekstra(g, w, d, h)
    g.selesai()


def bola(g, m, x, y, z, r, p=1, n=9):
    g.gumpal(m, x, y, z, r, p, 0, n)


def hewan(x, y, badan="putih", bercak="hitam", yaw=0, k=1):
    def f(g):
        g.tabung(badan, [(-2, 0, 2.5), (-1.5, 0, 2.6), (1.5, 0, 2.6), (2, 0, 2.7)], [.7, 1.25, 1.25, .8], 12)
        bola(g, badan, 2.9, -.1, 3.6, .85, .9), bola(g, "salem", 3.6, -.15, 3.35, .5, .8)
        for q in (-.6, .6):
            g.kotak("hitam", 3.3, q - .1, 3.8, .2, .15, .25), g.kotak(badan, 2.6, q * 1.5, 4, .3, .7, .3)
            for a in (-1.4, 1.4):
                g.tiang(badan, a, q, 0, .32, 2)
        for a, q, z, r in ((-.8, -1, 3, .7), (.7, -.95, 2.5, .6), (.2, .1, 3.6, .7)):
            bola(g, bercak, a, q, z, r, .7)
    isi(x, y, f, yaw, k, "occ", (2.4 * k, 1.4))


def truk(x, y, warna="biru", muatan="putih", yaw=0, k=1):
    def f(g):
        g.kotak("karet", 0, 2.4, 1, 15, 4.4, .7), g.kotak(muatan, -2, 2.4, 1.7, 10.6, 5, 6), g.kotak(warna, -2, -.13, 3.6, 10.7, .1, 1)
        g.kotak(warna, 5.8, 2.4, 1.4, 4, 4.8, 2.6), g.kotak(warna, 5.4, 2.4, 4, 3.2, 4.6, 2), g.kotak("kaca", 5.7, 0, 4.1, 2.2, .3, 1.6), g.kotak("kaca", 7.05, 2.4, 4.1, .2, 4, 1.6)
        for a in (-5.4, -2.8, 5.4):
            s.roda(g, a, 0, 1.15)
        g.kotak("terang", 7.85, .8, 2, .2, .9, .6)
    isi(x, y, f, yaw, k)


def peti_kemas(x, y, warna, w=11, yaw=0):
    def f(g):
        for k, c in enumerate(warna):
            g.kotak(c, 0, 2.2, k * 4.4, w, 4.4, 4.2)
            for a in np.arange(-w / 2 + .6, w / 2, .95):
                g.kotak(c, a, -.08, k * 4.4 + .3, .4, .3, 3.6)
            for z in (0, 4.05):
                g.kotak("besi" if not z else c, 0, 2.2, k * 4.4 + z, w + .15, 4.55, .25)
    isi(x, y, f, yaw)


def balok(x, y, m="papan", n=5, w=8, yaw=0, bulat=True):
    def f(g):
        for i in range(n):
            for j in range(n - i):
                q, z = (j - (n - i - 1) / 2) * 1.5, .75 + i * 1.3
                if bulat:
                    g.tabung("batang", [(-w / 2, q + 2, z), (w / 2, q + 2, z)], .74, 10), g.tabung("kayumuda", [(w / 2, q + 2, z), (w / 2 + .1, q + 2, z)], .6, 10), g.tabung("kayumuda", [(-w / 2 - .1, q + 2, z), (-w / 2, q + 2, z)], .6, 10)
                else:
                    g.kotak(m, 0, q + 2, z - .7, w, 1.35, 1.1)
    isi(x, y, f, yaw)


def tumpuk(x, y, m, k=1, nx=4, nz=3):
    """balok rapi di atas palet: bata, bal daur ulang, kardus"""
    def f(g):
        g.kotak("kayu", 0, 1.6, 0, nx * 1.6 + .4, 3.6, .4)
        for i in range(nx):
            for z in range(nz):
                for q in (0, 1):
                    g.kotak(m[(i + z + q) % len(m)], (i - (nx - 1) / 2) * 1.6, .8 + q * 1.7, .4 + z * 1.35, 1.5, 1.6, 1.25)
    isi(x, y, f, rng.uniform(-6, 6), k)


def drum(x, y, warna=("biru", "tomat", "hijautoko")):
    def f(g):
        for i, (a, q) in enumerate(((-1.6, .6), (1.6, .7), (0, -.7))):
            g.tiang(warna[i % len(warna)], a, q, 0, 1.2, 3.2, n=16)
            for z in (1, 2.1, 3.1):
                g.tiang("besi", a, q, z, 1.25, .14, n=16)
    isi(x, y, f, 0, 1, "occ", (2.6, 1.5))


def kerucut(*titik):
    for x, y in titik:
        isi(x, y, lambda g: (g.kotak("jingga", 0, 0, 0, 1.6, 1.6, .2), g.tiang("jingga", 0, 0, .2, .6, 2.2, .1, 12), g.tiang("putih", 0, 0, 1, .42, .5, .3, 12)), 0, .9, "occ", (.7, .5))


def meja_payung(x, y, warna="tomat"):
    def f(g):
        s.cakram(g, "kayumuda", 0, -.0, 2.2, 1.9), g.tiang("kayumuda", 0, 0, 2, 1.9, .25, n=18), g.tiang("kayu", 0, 0, 0, .18, 6.4)
        g.tiang(warna, 0, 0, 5.8, 3.4, 1.5, .1, 12), g.tiang("putih", 0, 0, 5.75, 3.45, .15, n=12)
        for a in (-2.8, 2.8):
            g.tiang("kayu", a, -.2, 0, .75, 1.3, n=12)
        for a in (-.7, .7):
            g.tiang("putih", a, -.4, 2.25, .5, .3, .65, 12), bola(g, "jeruk", a, -.4, 2.6, .36, .5)
    isi(x, y, f, 0, 1.05, "occ", (3, 1.6))


def pagar_kayu(titik):
    s.pagar_gelondong(titik)


def silo(x, y, warna="logam", k=1):
    def f(g):
        g.tiang(warna, 0, 2, 0, 2.5, 11, n=20), bola(g, "tomat", 0, 2, 11, 2.55, .55, 16)
        for z in (2.5, 5.5, 8.5):
            g.tiang("dakabu", 0, 2, z, 2.58, .25, n=20)
        for q in np.arange(1, 11, .9):
            g.kotak("besi", 0, -.65, q, 1, .12, .12)
    isi(x, y, f, 0, k)


def ladang(x, y, m, baris=4, kolom=7, w=13):
    """petak sayur: guludan tanah + tanaman, bisa dilewati di sela-selanya"""
    def f(g):
        g.kotak("kayu", 0, 3.4, 0, w + .8, 8.6, .3), g.kotak("tanahgelap", 0, 3.4, .3, w, 8, .2)
        for j in range(baris):
            g.kotak("batang", 0, .6 + j * 1.9, .4, w - .6, .95, .3)
            for i in range(kolom):
                a = (i - (kolom - 1) / 2) * (w - 2) / (kolom - 1)
                g.gumpal("sayur", a, .6 + j * 1.9, .95, .6, .8, .2, 6)
                if m != "sayur":
                    g.gumpal(m, a + .1, .35 + j * 1.9, 1.35, .33, 1, 0, 6)
    isi(x, y, f)


def mesin(x, y, warna="hijautoko", k=1):
    """mesin pabrik: badan, panel lampu, cerobong pendek"""
    def f(g):
        g.kotak("besi", 0, 2, 0, 9, 4.4, .5), g.kotak(warna, -1.4, 2, .5, 5.4, 4, 4.4), g.kotak("logam", 2.8, 2, .5, 3, 3.6, 2.8)
        g.kotak("hitam", -1.4, -.1, 2.8, 3, .2, 1.4), g.tiang("logam", -2.6, 2.6, 4.9, .6, 2.4, n=12)
        for a, m in ((-2.4, "tomat"), (-1.4, "bungak"), (-.4, "sayur")):
            bola(g, m, a, -.25, 3.5, .32)
        g.tabung("logam", [(.6, 2, 4), (2.8, 2, 4.8), (2.8, 2, 3.3)], .4, 8)
    isi(x, y, f, 0, k)


def ban_berjalan(x, y, barang, w=17):
    def f(g):
        g.kotak("besi", 0, 1.4, 1.4, w, 2.8, .7), g.kotak("karet", 0, 1.4, 2.1, w - .3, 2.2, .15)
        for a in np.linspace(-w / 2 + 1, w / 2 - 1, 5):
            g.kotak("besi", a, .3, 0, .4, .4, 1.4), g.kotak("besi", a, 2.5, 0, .4, .4, 1.4)
        for i, a in enumerate(np.linspace(-w / 2 + 1.6, w / 2 - 1.6, 6)):
            m = barang[i % len(barang)]
            g.kotak(m, a, 1.4, 2.25, 1.6, 1.5, 1.3)
    isi(x, y, f)


def jemuran(x, y, w=14):
    def f(g):
        for a in (-w / 2, w / 2):
            g.tiang("kayu", a, 0, 0, .25, 7), g.kotak("kayu", a, 0, 6.6, .3, 2.4, .3)
        for q in (-1, 1):
            g.tabung("kayumuda", [(-w / 2, q, 6.9), (w / 2, q, 6.9)], .1, 5)
            n = 4
            for i in range(n):
                a = (i - (n - 1) / 2) * w / n
                g.kotak(("putih", "#", "putih", "#")[(i + (q > 0)) % 4].replace("#", "nila" if q < 0 else "fuji"), a, q, 2.4, w / n - .5, .12, 4.4)
    isi(x, y, f, 0, 1, "occ", (w * .55, .9))


def bak(x, y, warna, huruf=""):
    def f(g):
        g.kotak(warna, 0, 1.3, .4, 3, 2.6, 3.8), g.kotak("besi", 0, 1.2, 4.2, 3.3, 2.9, .4), g.kotak("putih", 0, -.05, 1.8, 1.8, .1, 1.4)
        if huruf:
            g.tulis(huruf, 0, -.2, 2.5, 1.2, "hitam")
        for a in (-1, 1):
            s.cakram(g, "karet", a, .2, .45, .45)
    isi(x, y, f, 0, 1, "occ", (1.7, 1.2))


def crane(x, y, warna="kuningcat"):
    def f(g):
        g.kotak("karet", 0, 2.5, 0, 9, 1.8, 1.8), g.kotak("karet", 0, -.8, 0, 9, 1.8, 1.8), g.kotak(warna, 0, .9, 1.8, 7.4, 4.6, 2.6), g.kotak("kaca", 2.2, -1.2, 4.2, 2.6, .4, 2), g.kotak(warna, 2.2, .4, 4.2, 3, 3, 2.4)
        for q in (-.7, .7):
            g.tabung(warna, [(2.4, q + .8, 5), (13, q + .8, 19)], .24, 6)
        for t in np.linspace(.05, .95, 10):
            g.tabung(warna, [(2.4 + 10.6 * t, .1, 5 + 14 * t), (2.4 + 10.6 * min(1, t + .08), 1.5, 5 + 14 * min(1, t + .08))], .13, 5)
        g.tabung("karet", [(13, .8, 19), (13, .8, 9)], .1, 5), g.kotak("tomat", 13, .8, 7.8, 1, 1, 1.4), g.tabung("karet", [(-2, .8, 4.6), (13, .8, 19.2)], .1, 5)
    isi(x, y, f)


def perancah(g, w, d, h):
    """perancah besi menutup muka gedung, pintu tetap terbuka"""
    for a in np.linspace(-w / 2 - .8, w / 2 + .8, 8):
        if abs(a) > 5:
            g.tiang("logam", a, -2, 0, .16, h + 3), g.tiang("logam", a, -.5, 0, .16, h + 3)
    for z in (4.6, 8.6, h + 1.4):
        g.kotak("papan", 0, -1.3, max(z, 7.4 if z < 7 else z), w + 2, 1.7, .25) if z > 7 else None
        for a, l in ((-w / 4 - 2, w / 2 - 4), (w / 4 + 2, w / 2 - 4)):
            g.kotak("logam", a, -2, z + 1.2, l, .16, .16)
    for a in (-w / 2 + 2.2, w / 2 - 2.2):
        g.kotak("biru", a, -2.15, h - 1.8, 4.6, .1, 3.8)


def rangka_rumah(x, y):
    def f(g):
        g.kotak("dakabu", 0, 4, 0, 13, 9, .6)
        for a in (-6, -2, 2, 6):
            for q in (0, 8):
                g.kotak("kayumuda", a, q, .6, .5, .5, 7)
        for q in (0, 8):
            g.kotak("kayumuda", 0, q, 7.4, 12.8, .6, .6), g.kotak("kayumuda", 0, q, 3.6, 12.8, .35, .35)
        for a in (-6, -2, 2, 6):
            g.kotak("kayumuda", a, 4, 7.4, .5, 8.6, .5)
            g.tabung("kayumuda", [(a, -.4, 7.8), (a, 4, 11), (a, 8.4, 7.8)], .28, 5)
        g.tabung("kayumuda", [(-6.4, 4, 11), (6.4, 4, 11)], .3, 5)
    isi(x, y, f)


def kereta(x, y, warna="hijautoko", n=2):
    def f(g):
        for i in range(n):
            a = (i - (n - 1) / 2) * 18.6
            g.kotak("besi", a, 2.6, .8, 16.4, 4.4, .8), g.kotak("logam", a, 2.6, 1.6, 18, 5.4, 6), g.kotak(warna, a, 2.6, 2.4, 18.1, 5.5, 1.3), g.kotak("putih", a, 2.6, 7.6, 17, 4.8, .5), g.kotak("besi", a, 2.6, 8.1, 6, 3, .6)
            for k in range(6):
                q = a - 7.2 + k * 2.9
                g.kotak("kaca", q, -.18, 4.2 if k % 3 != 1 else 2, 2.1, .15, 2.4 if k % 3 != 1 else 5)
            for q in (-5.6, 5.6):
                s.cakram(g, "karet", a + q, .1, .9, .9)
        g.kotak("kaca", (n * 18.6) / 2 - .25, 2.6, 4, .2, 4.4, 2.6), g.kotak("terang", (n * 18.6) / 2 - .2, 1, 2.6, .2, .8, .5)
    isi(x, y, f)


def rel(y, x0=16, x1=84):
    g = G(50, y, kelas="lantai")
    a0, a1 = (x0 - 50) * 1.6 / BESAR, (x1 - 50) * 1.6 / BESAR
    for a in np.arange(a0, a1, 1.7):
        g.kotak("kayutua", a, 1.6, .05, .8, 5, .22)
    for q in (.1, 3.1):
        g.kotak("logam", (a0 + a1) / 2, q, .27, a1 - a0, .3, .3)
    g.selesai()


def lambung(x, y):
    """kapal besar di galangan, disangga balok, dengan perancah"""
    def f(g):
        L, n = 34, 18
        v, F = [], []
        for t in np.linspace(0, 1, n):
            w = 5.2 * min(1, (1 - t) * 3.2 + .02) ** .6
            a = -L / 2 + t * L
            for yy, z in ((-w, 11), (-w * .92, 6), (-w * .5, 2.2), (w * .5, 2.2), (w * .92, 6), (w, 11)):
                v.append((a + (z - 2) * .32 * (t > .6) * (t - .6) * 2.5, yy + 5, z + 1.4 * max(0, t - .7) * 3 * (z > 10)))
        for i in range(n - 1):
            for k in range(6):
                q = (k + 1) % 6
                F.append((i * 6 + k, (i + 1) * 6 + k, (i + 1) * 6 + q, i * 6 + q))
        F += [tuple(range(6)), tuple(range((n - 1) * 6, n * 6))[::-1]]
        g.mesh("tomat", v, F)
        g.kotak("putih", -8, 5, 11, 9, 7, 4.4), g.kotak("putih", -9, 5, 15.4, 6, 5.6, 3), g.kotak("jingga", -11, 5, 18.4, 2.2, 2.6, 3.6), g.kotak("nila", -11, 5, 20.6, 2.3, 2.7, .8)
        for k in range(4):
            g.kotak("kaca", -11 + k * 2, 1.45, 12.4, 1.3, .2, 1.3)
        g.kotak("kaca", -9, 2.15, 16.4, 5, .2, 1.2)
        for a in np.linspace(-14, 12, 7):
            g.kotak("kayu", a, 5, 0, 1.4, 6, 2.4), g.tiang("logam", a, -1.6, 0, .17, 11.5), g.kotak("logam", a, .4, 7.4, .16, 4, .16)
        for z in (4, 8):
            g.kotak("papan", -1, -1.2, z, 27, 1.5, .25)
    isi(x, y, f, 0, .8)


def portal(x, y, w=20, h=17):
    def f(g):
        for a in (-w / 2, w / 2):
            for q in (0, 5):
                g.tabung("kuningcat", [(a, q, 0), (a, 2.5, h)], .45, 6)
            g.kotak("besi", a, 2.5, 0, 1.4, 7, .8)
        g.kotak("kuningcat", 0, 2.5, h, w + 5, 1.6, 1.7), g.kotak("tomat", 2, 2.5, h - 1.2, 2.6, 2.4, 1.2), g.tabung("karet", [(2, 2.5, h - 1), (2, 2.5, h - 7)], .12, 5), g.kotak("besi", 2, 2.5, h - 8, 1.2, 1, 1.2)
    isi(x, y, f, 0, 1, "occ", {"tiang": [(x - w / 3.2 * BESAR, y), (x + w / 3.2 * BESAR, y)], "r": [1.3, 1.5]})


def mercusuar(x, y):
    def f(g):
        g.tiang("batu", 0, 2, 0, 3.4, 1, n=20)
        for i in range(5):
            g.tiang("tomat" if i % 2 else "putih", 0, 2, 1 + i * 3.2, 2.5 - i * .24, 3.2, 2.26 - i * .24, 20)
        g.tiang("besi", 0, 2, 17, 2.2, .4, n=20), g.tiang("lampionk", 0, 2, 17.4, 1.1, 2, n=14), g.tiang("tomat", 0, 2, 19.4, 1.9, 1.7, .1, 16)
    isi(x, y, f)


def traktor(x, y, yaw=0):
    def f(g):
        g.kotak("tomat", 1.6, 1.6, 1.6, 5, 2.2, 2), g.kotak("tomat", -2, 1.6, 1.8, 3, 2.8, 1.2), g.kotak("hitam", -2.2, 1.6, 3, 1.6, 1.6, .5), g.kotak("tomat", -2, 1.6, 6.6, 3.8, 3.4, .3)
        for a in (-3.6, -.4):
            for q in (.2, 3):
                g.tiang("besi", a, q, 3, .1, 3.6)
        s.roda(g, -2.2, -.3, 1.9), s.roda(g, 2.9, .1, 1.05), g.tiang("besi", 2.8, 1.2, 3.6, .16, 1.8), g.kotak("bungak", 4.15, 1.6, 2.4, .1, 1.6, .7)
    isi(x, y, f, yaw, 1, "occ", (3.8, 1.8))


def rumah_kaca(x, y):
    def f(g):
        n = 9
        for i in range(n):
            a = -7 + i * 1.75
            g.tabung("putih", [(a, 4 + 3.6 * math.cos(t), 4.6 * math.sin(t)) for t in np.linspace(0, math.pi, 12)], .12, 5)
        v = [(a, 4 - 3.5 * math.cos(t), 4.5 * math.sin(t)) for a in (-7, 7) for t in np.linspace(0, math.pi, 12)]
        g.mesh("kacabening", v, [(i, i + 1, i + 13, i + 12) for i in range(11)] + [tuple(range(12)), tuple(range(12, 24))])
        g.kotak("kayu", 0, 4, 0, 14.4, 7.4, .5)
    isi(x, y, f)


def forklift(x, y, warna="jingga"):
    def f(g):
        g.kotak(warna, -.8, 1.4, .8, 4.4, 2.6, 1.8), g.kotak("hitam", -1, 1.4, 2.6, 1.4, 1.6, .5), g.kotak(warna, -1, 1.4, 6, 3.2, 2.6, .25)
        for a in (-2.4, .5):
            for q in (.3, 2.5):
                g.tiang("besi", a, q, 2.6, .1, 3.4)
        for q in (.7, 2.1):
            g.kotak("besi", 1.8, q, .3, .3, .3, 6.4), g.kotak("besi", 3.2, q, .5, 2.8, .4, .15)
        g.kotak("kayumuda", 3.4, 1.4, .7, 2.4, 2.4, 2)
        s.roda(g, -2, 0, .75), s.roda(g, .9, 0, .85)
    isi(x, y, f, 0, 1.05, "occ", (3.4, 1.4))


def ember_pel(x, y):
    def f(g):
        g.tiang("kuningcat", 0, 0, .4, 1.25, 2.2, 1.55, 14), g.tiang("putih", 0, 0, 2.3, 1.35, .1, n=14), g.tabung("kayumuda", [(.3, 0, 1.4), (2.2, .2, 8)], .14, 6), g.tabung("biru", [(2, .2, 7.3), (2.2, .2, 8)], .2, 6)
        g.kotak("jingga", -3.2, 0, 0, 1.9, .2, 3.2), g.kotak("putih", -3.2, -.12, 1.2, 1.2, .1, 1.2)
        for a in (-.8, .8):
            s.cakram(g, "karet", a, -1, .4, .4)
        for a, q, r in ((1.8, -1, .5), (2.6, -.6, .35), (1.2, -1.4, .3)):
            bola(g, "putih", a, q, .3, r)
    isi(x, y, f, 0, 1, "occ", (2.4, 1.2))


def kolam_onsen(x, y):
    def f(g):
        g.tiang("batumuda", 0, 0, 0, 6.6, .5, n=22), g.tiang("airpanas", 0, 0, .5, 5.8, .12, n=22)
        for t in np.linspace(0, 2 * math.pi, 17)[:-1]:
            g.gumpal("batu", 6.2 * math.cos(t), 6.2 * math.sin(t), .7, rng.uniform(.85, 1.35), .7, .2, 7)
        g.tabung("bambu", [(-5.6, 4.6, 0), (-5.6, 4.6, 3.6), (-3, 3, 3)], .3, 8)
        g.kotak("kayumuda", 2, -1, .62, 1.6, 1.4, .5)
    isi(x, y, f)


def rak_ikan(x, y):
    def f(g):
        for a in (-4.5, 4.5):
            g.tabung("kayu", [(a, -1.2, 0), (a, .6, 6)], .2, 6), g.tabung("kayu", [(a, 2.4, 0), (a, .6, 6)], .2, 6)
        for z, q in ((5.8, .6), (4, 0), (4, 1.3)):
            g.tabung("kayumuda", [(-4.8, q, z), (4.8, q, z)], .13, 6)
            for a in np.linspace(-3.9, 3.9, 8):
                g.tabung("ikan", [(a, q - .1, z), (a, q - .1, z - .9), (a, q - .1, z - 1.5), (a, q - .1, z - 1.8)], [.06, .3, .12, .34], 6)
    isi(x, y, f, 0, 1, "occ", (4.4, 1.2))


def jerami(x, y):
    def f(g):
        for a, z in ((-1.8, 1.25), (1.2, 1.25), (-.3, 3.5)):
            g.tabung("jerami", [(a, -1.2, z), (a, 1.6, z)], 1.35, 14), s.cakram(g, "kayumuda", a, -1.24, z, .5)
    isi(x, y, f, 0, 1, "occ", (2.8, 1.4))


def tunggul(x, y):
    def f(g):
        g.tiang("batang", 0, 0, 0, 1.3, 1.6, 1.1, 12), g.tiang("kayumuda", 0, 0, 1.6, 1, .08, n=12), g.tabung("kayumuda", [(.2, -.1, 1.9), (1.7, -.2, 4.4)], .13, 6), g.kotak("logam", .3, -.1, 1.6, 1.3, .25, .9)
    isi(x, y, f, 0, 1, "occ", (1.2, .8))


def meja_gergaji(x, y):
    def f(g):
        g.kotak("besi", 0, 1.6, 0, 8, 3.4, 2.4), g.kotak("logam", 0, 1.6, 2.4, 8.6, 4, .3), s.cakram(g, "logam", .6, 1.2, 2.9, 1.7, .12, 22), g.kotak("papan", -2, 1.9, 2.7, 6.4, 1.2, .4)
        for i in range(6):
            bola(g, "kayumuda", rng.uniform(-3, 4), -.7, .15, .4, .5, 6)
    isi(x, y, f)


def ban_mobil(x, y):
    def f(g):
        for a, n in ((-1.7, 4), (1.7, 3)):
            for k in range(n):
                g.tiang("karet", a, 0, k * .95, 1.45, .85, n=18), g.tiang("logam", a, 0, k * .95 + .86, .7, .03, n=14)
    isi(x, y, f, 0, 1, "occ", (2.7, 1.2))


def dongkrak(x, y, warna):
    def f(g):
        for a in (-4.6, 4.6):
            g.kotak("kuningcat", a, 2, 0, .9, 1.2, 8)
        g.kotak("besi", 0, 2, 3, 9, .8, .5)
    isi(x, y, f)
    isi(x, y, lambda g: (g.kotak(warna, 0, 2, 4.2, 8.4, 4, 1.7), g.kotak(warna, -.6, 2, 5.9, 5.6, 3.6, 1.7), g.kotak("putih", -.6, 2, 7.6, 5.2, 3.3, .2), *[g.kotak("kaca", a, .15, 6.1, 2.4, .1, 1.3) for a in (-2, .8)], *[s.roda(g, a, -.05, .85) or 0 for a in ()]))


def mesin_cuci(x, y):
    def f(g):
        for i in range(4):
            a = (i - 1.5) * 3.7
            g.kotak("putih", a, 1.6, 0, 3.4, 3.2, 4.6), g.kotak("logam", a, 1.6, 4.6, 3.45, 3.3, .2), s.cakram(g, "logam", a, -.1, 2.1, 1.25, .1, 20), s.cakram(g, "kaca", a, -.2, 2.1, .95, .1, 20)
            g.kotak("biru", a - .8, -.08, 3.8, 1.2, .1, .4), bola(g, "sayur", a + 1, -.1, 4, .16)
    isi(x, y, f)


def robot(x, y):
    def f(g):
        g.kotak("besi", 0, 0, 0, 3.4, 3.4, .7), g.tiang("jingga", 0, 0, .7, 1.3, 1.6, 1.1, 14), g.tabung("jingga", [(0, 0, 2.2), (-1.6, 0, 6.4)], .75, 10), bola(g, "hitam", -1.6, 0, 6.6, .95), g.tabung("jingga", [(-1.6, 0, 6.6), (3.4, 0, 7.6)], .55, 10), bola(g, "hitam", 3.4, 0, 7.6, .7), g.tabung("logam", [(3.4, 0, 7.6), (3.8, 0, 5.6)], .3, 8)
        for q in (-.5, .5):
            g.kotak("besi", 3.8 + q, 0, 4.6, .25, .8, 1.1)
    isi(x, y, f, 0, 1, "occ", (2, 1.4))


def roda_gigi(x, y):
    def f(g):
        for a, z, r, m in ((0, 3.4, 2.7, "kuningcat"), (4.6, 2.4, 1.8, "biru")):
            s.cakram(g, m, a, 0, z, r, .7, 24), s.cakram(g, "besi", a, -.15, z, r * .35, .8, 14)
            for t in np.linspace(0, 2 * math.pi, 11)[:-1]:
                g.kotak(m, a + (r + .25) * math.cos(t), .2, z - .45 + (r + .25) * math.sin(t), .9, .7, .9)
        g.kotak("besi", 1.8, .3, 0, 9, 2, .6)
    isi(x, y, f, 0, 1, "occ", (3.6, 1))


def taman_roda(x, y):
    """kursi roda"""
    def f(g):
        g.kotak("nila", 0, 0, 2, 2.2, 1.9, .4), g.kotak("nila", -1.1, 0, 2.2, .3, 1.9, 2.6), g.kotak("logam", 1.6, 0, .6, .8, 1.6, .15)
        for q in (-1.1, 1.1):
            s.cakram(g, "karet", -.3, q, 1.5, 1.5, .16, 20), s.cakram(g, "logam", -.3, q - .06, 1.5, 1.2, .2, 20), s.cakram(g, "karet", 1.4, q, .45, .45), g.kotak("besi", 0, q, 3.4, 2, .2, .2)
    isi(x, y, f, 0, 1, "occ", (1.7, 1))


def rambu_kereta(x, y):
    def f(g):
        g.tiang("kuningcat", 0, 0, 0, .25, 8)
        for t in (-.7, .7):
            g.kotak("kuningcat", 0, -.2, 7.4, 4, .2, .7, 0, t)
        for a in (-1, 1):
            g.tiang("hitam", a, -.2, 4.8, .1, .1), s.cakram(g, "hitam", a, -.3, 5.2, .8), s.cakram(g, "apioni", a, -.45, 5.2, .5)
    isi(x, y, f, 0, 1, "occ", (.8, .6))


# ------------------------------------------------------------ lapangan latihan
def ekskavator(x, y, k=.8):
    def f(g):
        for a in (-1.7, 1.7):
            g.kotak("karet", 0, a, 0, 6.4, 1.1, 1.3)
        g.kotak("kuningcat", -.6, 0, 1.3, 4.6, 3.6, 1.6), g.kotak("kuningcat", -1.3, .4, 2.9, 2.4, 2.4, 2.4), g.kotak("kaca", -1.3, -.85, 3.4, 2, .15, 1.6)
        g.tabung("kuningcat", [(1.2, -.4, 2.6), (3.4, -.4, 6), (5.8, -.4, 4)], [.5, .45, .32], 6)
        g.tabung("besi", [(5.8, -.4, 4), (6.1, -.4, 1.4)], .22, 5), g.kotak("besi", 6.3, -.4, .2, 1.8, 1.8, 1.1)
    isi(x, y, f, 0, k)


def pasir(x, y, m="tanahgelap", r=2.2):
    def f(g):
        g.gumpal(m, 0, 0, .2, r, .55, .25, 10)
    isi(x, y, f, 0, 1, "hias")


def kursi_roda(x, y):
    def f(g):
        g.kotak("biru", 0, 0, 1.4, 1.8, 1.6, .25), g.kotak("biru", 0, .8, 1.6, 1.8, .25, 1.8)
        for a in (-1.05, 1.05):
            s.cakram(g, "karet", a, 0, 1.1, 1.1), s.cakram(g, "logam", a, -.15, 1.1, .75)
    isi(x, y, f, 0, .9, "occ", (1.4, 1))


# benda khas di pojok lapangan: dua benda per bidang, ditaruh di pojok supaya tengahnya lega
LATIHAN = {
    "konstruksi": lambda a, b_: (ekskavator(*a), pasir(*b_)),
    "makanan": lambda a, b_: (ban_berjalan(a[0], a[1], ("kayumuda", "jeruk", "putih"), 9), b.peti(*b_, 1, 0)),
    "pertanian": lambda a, b_: (ladang(a[0], a[1], "sayur", 3, 4, 8), ladang(b_[0], b_[1], "tomat", 3, 4, 8)),
    "kebersihan": lambda a, b_: (ember_pel(*a), bak(*b_, "hijautoko", "燃")),
    "kaigo": lambda a, b_: (kursi_roda(*a), b.bangku(*b_)),
    "restoran": lambda a, b_: (meja_payung(*a), b.peti(*b_, 1, 0)),
    "akomodasi": lambda a, b_: (b.lentera(*a, 1), b.payung(*b_)),
    "peternakan": lambda a, b_: (jerami(*a), hewan(b_[0], b_[1], k=.9)),
    "perikanan": lambda a, b_: (rak_ikan(*a), b.peti(*b_, 1, 1)),
    "mobil": lambda a, b_: (ban_mobil(*a), dongkrak(b_[0], b_[1], "biru")),
    "industri": lambda a, b_: (robot(*a), roda_gigi(*b_)),
    "kayu": lambda a, b_: (meja_gergaji(*a), balok(b_[0], b_[1], n=3, w=6)),
    "angkutan": lambda a, b_: (kerucut(a, (a[0] + 3, a[1] + 2)), b.peti(*b_, 1.1, 0)),
    "hutan": lambda a, b_: (tunggul(*a), balok(b_[0], b_[1], n=3, w=6)),
    "linen": lambda a, b_: (mesin_cuci(*a), jemuran(b_[0], b_[1], 8)),
    "kereta": lambda a, b_: (rambu_kereta(*a), b.peti(*b_, 1, 0)),
    "perkapalan": lambda a, b_: (drum(*a), tumpuk(b_[0], b_[1], ("logam", "besi"), 1, 3, 2)),
    "logistik": lambda a, b_: (forklift(*a), b.peti(*b_, 1.2, 0)),
    "daurulang": lambda a, b_: (bak(a[0], a[1], "biru", "紙"), bak(b_[0], b_[1], "tomat", "缶")),
}


def lapangan(nama):
    g = rakit.G(50, 70, kelas="lantai")   # garis putih keliling
    mx, my = rakit.dunia(50, 70)
    (x0, y0), (x1, y1) = rakit.dunia(36.5, 61.5), rakit.dunia(63.5, 79.5)
    w, h = x1 - x0, y0 - y1
    for q in (y0 - my, y1 - my):
        g.kotak("putih", (x0 + x1) / 2 - mx, q, .06, w, .45, .05)
    for q in (x0 - mx, x1 - mx):
        g.kotak("putih", q, (y0 + y1) / 2 - my, .06, .45, h, .05)
    g.selesai()
    for x, y in ((36.5, 61.5), (63.5, 61.5), (36.5, 79.5), (63.5, 79.5)):
        kerucut((x, y))

    def papan(g):
        for a in (-2.6, 2.6):
            g.tiang("kayutua", a, 0, 0, .25, 6)
        g.kotak("hijautoko", 0, 0, 3.6, 6, .3, 2.6), g.tulis("研修", 0, -.25, 4.9, 1.9, "putih")
    isi(39.5, 62, papan, 0, .85, "occ", (2.6, .6))
    LATIHAN[nama]((60, 64.5), (40, 72.5))


# ------------------------------------------------------------ kerangka pulau
BIDANG = {}


def bidang(nama, benih, jalan="tanah", pohon=("daun", "sakura")):
    def bungkus(fn):
        BIDANG[nama] = (fn, benih, jalan, pohon)
        return fn
    return bungkus


def pulau(nama):
    fn, benih, jalan, pohon = BIDANG[nama]
    s.bahan_kota()
    r = np.random.default_rng(benih)
    fase = r.uniform(0, 6.3, 4)

    def garis(k):
        out = []
        for a in np.linspace(0, 2 * math.pi, 90)[:-1]:
            q = 1 + sum(c * math.sin(n * a + f) for c, n, f in zip((.035, .03, .022, .015), (2, 3, 5, 8), fase))
            c, d = math.cos(a), math.sin(a)
            out.append((50 + 45.5 * k * q * abs(c) ** .72 * np.sign(c), 48 + 43 * k * q * abs(d) ** .8 * np.sign(d)))
        return out
    t = Tanah("pasir")
    t.poli("air", [(-5, -5), (105, -5), (105, 105), (-5, 105)]), t.poli("air", garis(1), 0), t.poli("air", [(40, 74), (60, 74), (60, 91), (40, 91)], 0)
    t.poli("rumput", garis(.9))
    t.jalan(jalan, [(50, 94), (50, 80), (50, 62), (50, 46)], 9), t.elips(jalan, 50, 60, 26, 15), t.jalan(jalan, [(50, 47), (40, 48), (30, 51), (24, 58)], 5), t.jalan(jalan, [(50, 47), (60, 48), (70, 51), (76, 58)], 5)
    # lapangan latihan 研修: alas sendiri di tengah, jalur dermaga-lobi (x 45-55) tetap kosong
    t.poli("ubin" if jalan == "kerikil" else "kerikil", [(36, 61), (64, 61), (64, 80), (36, 80)])
    t.bangun(1500)
    # dermaga: lurus ke bawah, tiang kayu dan tali
    g = rakit.G(50, 104, kelas="lantai")
    for i in range(26):
        g.kotak("papan", 0, i * 1.02, .42, 17, .94, .35)
    g.selesai()
    g = rakit.G(50, 104, kelas="hias")
    for a in (-8.9, 8.9):
        g.kotak("kayutua", a, 13, .1, .7, 27, .55)
        for q in (3, 10, 17, 24.5):
            g.tiang("kayu", a, q, -2.4, .6, 6), g.tiang("anyam", a, q, 2.3, .68, .5)
        for q in (3, 10, 17):
            g.tabung("anyam", [(a, q + 7.2 * u, 2.7 - 3.2 * u * (1 - u)) for u in np.linspace(0, 1, 8)], .13, 5)
    g.selesai()
    b.kapal(34, 101, ("#c8402f", "#2c5aa0", "#e0a030", "#3a7d5b")[benih % 4], garis=benih % 3 == 0, s=.95, yaw=64)
    # batu karang dan buih di tepi laut
    for a in r.uniform(0, 6.3, 9):
        x, y = 50 + 49 * math.cos(a), 48 + 47.5 * math.sin(a)
        if abs(x - 50) > 18 or y < 50:
            b.batu(x, y, r.uniform(.8, 1.7))
    # pepohonan melingkar di belakang dan samping
    for x, y in ((20, 24), (29, 16.5), (40, 13), (60, 13), (71, 16.5), (80, 24), (13.5, 40), (86.5, 40), (13.5, 62), (86.5, 62), (24, 82), (76, 82)):
        k = pohon[int(r.integers(len(pohon)))]
        x, y, u = 50 + (x - 50) * 1.1 + r.uniform(-1.2, 1.2), 48 + (y - 48) * 1.05 + r.uniform(-1, 1), r.uniform(.95, 1.25)
        b.matsu(x, y, u) if k == "matsu" else b.pohon(x, y, k, u)
    for x, y in ((38, 71), (62, 71), (18, 71), (82, 71), (33, 85), (67, 85), (16, 50), (84, 50)):
        b.semak(x, y, 1, ("azalea", "bungak", "bunga")[int(r.integers(3))])
    fn()
    lapangan(nama)


@bidang("kebersihan", 1, "ubin")
def _():
    gedung(30, 11, 14, "dindingputih", "清掃", aksen="biru", ekstra=lambda g, w, d, h: (g.kotak("kuningcat", 9.4, -1.5, 8.6, 6, 1.8, 1.4), *[g.tabung("karet", [(a, -1.5, 9.8), (a, -1.2, h + 1)], .08, 4) for a in (6.8, 12)]))
    truk(25, 63, "biru", "dindingputih"), ember_pel(40, 74), ember_pel(66, 60), bak(72, 62, "hijautoko", "燃"), bak(76.5, 62, "biru", "缶"), bak(81, 62, "tomat", "瓶"), ember_pel(72, 76), s.mesin_minum(33, 49)


@bidang("kaigo", 2, "ubin", ("sakura", "daun"))
def _():
    gedung(32, 12, 10, "krem", "介護", "pelana", "atapbata", aksen="salem")
    s.mobil(25, 63, "putih"), taman_roda(37, 58), taman_roda(66, 57), b.bangku(74, 62), b.bangku(26, 76), b.bangku(74, 77)
    for x, y in ((66, 66), (71, 69), (32, 72)):
        s.bak_bunga(x, y)
    meja_payung(79, 71, "salem")


@bidang("makanan", 3, "beton")
def _():
    gedung(32, 12, 10, "krempucat", "食品", "gergaji", "atapbata", aksen="jingga")
    silo(21, 46), silo(26.5, 46), ban_berjalan(26, 64, ("kayumuda", "jeruk", "tomat")), mesin(76, 60, "jingga"), b.peti(68, 73, 1.2, 0), b.peti(75, 75, 1.2, 0), tumpuk(33, 77, ("kayumuda", "krem")), forklift(79, 70)


@bidang("restoran", 4, "ubin", ("sakura", "momiji"))
def _():
    gedung(32, 11, 9.4, "krem", "食堂", "irimoya", "genteng", aksen="merah", ekstra=lambda g, w, d, h: [b.lampion(g, a, -1.8, 5, "lampion", .8) for a in (-13, -9.6, 9.6, 13)] and None)
    meja_payung(25, 61), meja_payung(31, 72, "jingga"), meja_payung(75, 61, "hijautoko"), meja_payung(69, 72), b.kios(20, 74, "#c8402f", "ikan"), b.kios(80, 74, "#e08a2a", "sayur"), b.nobori(36, 50, "#c8402f", "味"), b.nobori(64, 50, "#2c5aa0", "麺")


@bidang("pertanian", 5, "tanah", ("daun", "ginkgo"))
def _():
    gedung(26, 12, 9.4, "tomat", "農業", "pelana", "genterabu", aksen="putih")
    ladang(25, 66, "tomat"), ladang(24, 53, "jeruk", 3), rumah_kaca(76, 54), ladang(75, 68, "sayur"), traktor(37, 73), b.peti(64, 74, 1.1, 2), jerami(68, 46)


@bidang("konstruksi", 6, "tanah", ("daun", "matsu"))
def _():
    gedung(30, 11, 14, "dindingabu", "建設", aksen="kuningcat", ekstra=perancah)
    crane(20, 50), rangka_rumah(26, 70), tumpuk(38, 76, ("bata", "batamerah")), tumpuk(72, 58, ("bata", "batamerah")), balok(78, 68, "kayumuda", 4, 9, 0, False), drum(68, 74), kerucut((42, 54), (58, 54), (64, 65), (61, 78)), b.gerobak(80, 77)


@bidang("akomodasi", 7, "kerikil", ("sakura", "momiji", "matsu"))
def _():
    gedung(34, 12, 13, "putih", "旅館", "irimoya", "genteng", aksen="kayu")
    kolam_onsen(25, 64), kolam_onsen(77, 70), b.lentera(41, 50, 1.2), b.lentera(59, 50, 1.2), b.payung(70, 58), b.payung(35, 76), b.bambu(17, 54), b.bambu(83, 55), b.nobori(66, 47, "#6a4c93", "湯")


@bidang("peternakan", 8, "tanah", ("daun",))
def _():
    gedung(26, 13, 9.4, "batamerah", "畜産", "pelana", "genteng", aksen="putih")
    silo(69, 44), pagar_kayu([(15, 57), (22, 54), (31, 55), (36, 60)]), pagar_kayu([(15, 78), (24, 79), (32, 77)])
    for x, y, m, k, a in ((22, 63, "putih", "hitam", 0), (30, 68, "putih", "batang", 160), (21, 73, "krem", "kayu", 10), (74, 64, "putih", "hitam", 180), (80, 73, "putih", "batang", 0), (68, 75, "salem", "salem", 20)):
        hewan(x, y, m, k, a, 1.1)
    jerami(77, 55), jerami(36, 79)


@bidang("perikanan", 9, "kerikil", ("matsu", "daun"))
def _():
    gedung(30, 11, 9.4, "dindingputih", "漁業", "pelana", "biru", aksen="biru")
    mercusuar(18, 47), rak_ikan(26, 64), rak_ikan(30, 75), b.kios(76, 58, "#2c5aa0", "ikan"), b.kios(80, 71, "#2f7d5b", "ikan"), b.peti(68, 71, 1.1, 1), b.peti(71, 78, 1.1, 0)
    b.kapal(7, 74, "#c8402f", s=.8, yaw=40), b.kapal(93, 78, "#fff6e6", s=.8, yaw=-40)


@bidang("mobil", 10, "beton")
def _():
    gedung(32, 12, 10, "dindingabu", "整備", aksen="tomat", pintu=10)
    dongkrak(25, 61, "tomat"), s.mobil(74, 61, "biru"), s.mobil(79, 73, "kuningcat"), ban_mobil(35, 73), ban_mobil(66, 71), drum(21, 74), kerucut((62, 57), (30, 79)), ban_mobil(33, 50)


@bidang("industri", 11, "beton", ("daun", "matsu"))
def _():
    gedung(34, 12, 10, "dindingabu", "工業", "gergaji", "genterabu", aksen="biru", ekstra=lambda g, w, d, h: [(g.tiang("bata", a, d - 2, h, 1.3, 9, 1, 14), g.tiang("putih", a, d - 2, h + 7, 1.12, 1, 1.08, 14)) for a in (-13, -8.6)] and None)
    mesin(24, 60), mesin(76, 60, "biru"), robot(34, 73), robot(68, 73), roda_gigi(22, 74), drum(80, 74), b.peti(62, 77, 1, 0)


@bidang("kayu", 12, "tanah", ("matsu", "daun", "matsu"))
def _():
    gedung(30, 12, 9.4, "papan", "木材", "pelana", "hiwada", aksen="kayutua")
    balok(23, 57), balok(26, 70, n=4), meja_gergaji(75, 59), balok(76, 70, "kayumuda", 4, 9, 0, False), tunggul(36, 75), tunggul(66, 76), balok(18, 45, n=3), forklift(66, 66)


@bidang("angkutan", 13, "aspal")
def _():
    gedung(34, 12, 10, "dindingputih", "運送", aksen="hijautoko", pintu=10)
    s.bus(24, 61, .85), truk(76, 60, "jingga", "putih"), s.mobil(24, 74, "kuningcat"), truk(77, 74, "biru", "krem"), kerucut((40, 53), (60, 53), (38, 76), (62, 76)), s.halte(16.5, 50, .8)


@bidang("hutan", 14, "tanah", ("matsu", "matsu", "daun"))
def _():
    gedung(24, 11, 9, "papan", "林業", "pelana", "jerami", aksen="kayu")
    for x, y in ((17, 32), (24, 34), (30, 26), (76, 34), (83, 31), (70, 26), (19, 55), (81, 55), (72, 41), (28, 43)):
        b.matsu(x, y, float(rng.uniform(1.1, 1.45)))
    balok(26, 71), tunggul(37, 74), tunggul(66, 60), tunggul(72, 76), traktor(76, 67), balok(63, 78, n=3, w=6)


@bidang("linen", 15, "ubin", ("sakura", "daun"))
def _():
    gedung(32, 12, 10, "putih", "洗濯", aksen="biru")
    jemuran(25, 60), jemuran(27, 72), mesin_cuci(75, 60), jemuran(76, 73), b.peti(38, 77, 1, 2), b.peti(62, 77, 1, 2), ember_pel(66, 67)


@bidang("kereta", 16, "kerikil", ("sakura", "ginkgo"))
def _():
    gedung(34, 11, 10, "krem", "駅", "pelana", "genteng", aksen="hijautoko")
    rel(61.5), rel(72), kereta(27, 63, "hijautoko", 1), kereta(75, 73.5, "tomat", 1), rambu_kereta(42, 57), rambu_kereta(58, 67), b.bangku(33, 49), b.bangku(67, 49), s.mesin_minum(37, 48)


@bidang("perkapalan", 17, "beton", ("matsu", "daun"))
def _():
    gedung(26, 11, 9.4, "dindingabu", "造船", aksen="tomat")
    lambung(24, 69), portal(77, 66), drum(70, 77), tumpuk(77, 65, ("logam", "besi")), balok(82, 77, "logam", 3, 8, 0, False), kerucut((42, 58), (40, 76), (60, 58))


@bidang("logistik", 18, "beton")
def _():
    gedung(36, 13, 10, "dindingputih", "物流", aksen="jingga", pintu=11)
    peti_kemas(22, 58, ("tomat", "biru")), peti_kemas(24, 70, ("hijautoko",)), peti_kemas(78, 57, ("kuningcat", "tomat")), truk(77, 71, "tomat", "putih"), forklift(36, 66), forklift(63, 75), tumpuk(36, 78, ("kayumuda", "krem")), kerucut((62, 58), (40, 56))


@bidang("daurulang", 19, "beton", ("daun", "ginkgo"))
def _():
    gedung(32, 12, 10, "dakhijau", "再生", "gergaji", "genterterang", aksen="hijautoko")
    ban_berjalan(26, 60, ("tomat", "logam", "biru", "hijautoko")), tumpuk(23, 72, ("biru", "tomat", "logam")), tumpuk(33, 76, ("hijautoko", "putih"))
    for i, (w, h) in enumerate((("biru", "紙"), ("tomat", "缶"), ("hijautoko", "瓶"), ("kuningcat", "布"))):
        bak(68 + i * 4.6, 60, w, h)
    truk(76, 74, "hijautoko", "dakhijau"), drum(64, 72)


# ------------------------------------------------------------ arena bos
def arena():
    """benteng Oni di atas lava: lingkaran duel di tengah, gerbang topeng Oni di belakang"""
    s.bahan_kota()
    rakit.bahan("lava", "#f0480c", .7, .55, .16, nyala=.62)
    rakit.bahan("kristal", "#9a4dff", .2, .1, nyala=.75)
    rakit.bahan("runa", "#ff4a3a", .6, 0, nyala=.9)
    rakit.bahan("tembokoni", "#6d6377", .9, .25, .4)
    rakit.bahan("tembokgelap", "#4b4256", .9, .2, .4)
    t = Tanah("gelap")
    t.polos = True   # tanpa kelopak bunga
    t.poli("air", [(-5, 45), (9, 50), (13, 64), (10, 78), (22, 90), (30, 105), (-5, 105)]), t.poli("air", [(105, 45), (91, 50), (87, 64), (90, 78), (78, 90), (70, 105), (105, 105)])
    t.elips("batu", 50, 57, 33, 27), t.elips("ubin", 50, 57, 23.5, 19), t.jalan("batu", [(50, 72), (50, 90), (50, 106)], 15), t.jalan("batu", [(50, 40), (50, 30)], 12)
    t.bangun(0)
    g = rakit.G(50, 50, kelas="air")   # lava menutup permukaan air
    g.kotak("lava", 0, 0, -.72, 180, 180, .02), g.selesai()
    # lingkaran runa
    g = rakit.G(50, 57, kelas="lantai")
    for R in (20, 27.5, 34):
        P = [(R * math.cos(a), R * .98 * math.sin(a), .12) for a in np.linspace(0, 2 * math.pi, 73)]
        g.tabung("runa", P, .24, 5)
    for k in range(2):
        P = [(20 * math.cos(a + k * math.pi / 3 + math.pi / 2), 20 * math.sin(a + k * math.pi / 3 + math.pi / 2), .12) for a in np.linspace(0, 2 * math.pi, 4)]
        g.tabung("runa", P, .22, 5)
    for i, c in enumerate("炎闇雷氷毒力死竜"):
        a = i * math.pi / 4 + math.pi / 8
        g.tulis(c, 30.8 * math.cos(a), 30.8 * math.sin(a), .1, 3.6, "runa", 0)
    g.selesai()
    # tembok melengkung + menara
    for i, a in enumerate(np.linspace(math.pi * 1.03, math.pi * 1.97, 15)):
        x, y = 50 + 47 * math.cos(a), 52 + 30 * math.sin(a)
        if abs(x - 50) < 9:
            continue
        g = rakit.G(x, y, 0)
        if i % 3 == 0:
            g.tiang("tembokoni", 0, 3, 0, 4.6, 19, 4.2, 8), g.tiang("tembokgelap", 0, 3, 19, 5.2, 1.2, n=8)
            for q in np.linspace(0, 2 * math.pi, 9)[:-1]:
                g.kotak("tembokoni", 4.4 * math.cos(q), 3 + 4.4 * math.sin(q), 20.2, 1.8, 1.8, 1.8)
            g.kotak("tomat", 0, -1.5, 8, 3.6, .2, 8), g.tulis("鬼", 0, -1.7, 12.4, 2.4, "hitam")
        else:
            g.kotak("tembokoni", 0, 3, 0, 12.5, 4, 14), g.kotak("tembokgelap", 0, 3, 14, 13, 4.8, .8), g.kotak("tembokgelap", 0, 1, 0, 12.7, .6, 2)
            for q in (-4.6, -1.5, 1.6, 4.7):
                g.kotak("tembokoni", q, 1.4, 14.8, 1.8, 1.4, 1.8)
            for z in range(1, 6):
                g.kotak("tembokgelap", 0, .96, z * 2.4, 12.6, .1, .16)
        g.selesai()
    # gerbang topeng Oni
    g = rakit.G(50, 25)
    g.kotak("tembokoni", 0, 5, 0, 26, 8, 19), g.kotak("tembokgelap", 0, 5, 19, 27, 9, 1.2)
    bola(g, "batamerah", 0, 1.5, 15, 8.4, .95, 20)
    for q in (-1, 1):
        g.tabung("putih", [(q * 4.6, .5, 20.5), (q * 7.4, 0, 24), (q * 7.2, -.6, 28.4)], [1.7, 1.2, .1], 12)
        g.tabung("tembokgelap", [(q * 1.2, -6.4, 16.8), (q * 5, -5.6, 19)], [.7, .9], 8)
        bola(g, "bungak", q * 3.1, -6, 16.2, 1.35, .7, 12), bola(g, "lava", q * 3.1, -7, 16.1, .7, .8, 10)
        g.tabung("putih", [(q * 3, -5.8, 9.6), (q * 3.6, -6.6, 12.4)], [1, .08], 10)
    bola(g, "bata", 0, -7, 13.8, 1.5, .8, 12)
    g.kotak("hitam", 0, -5.4, 8.6, 9, 1.4, 2.4), g.kotak("hitam", 0, .9, 0, 8, .4, 8)
    for a in np.linspace(-3.4, 3.4, 6):
        g.tabung("putih", [(a, -6.3, 11.2), (a, -6.4, 9.6)], [.6, .1], 8)
    g.selesai()
    # singgasana
    g = rakit.G(50, 34)
    g.kotak("tembokgelap", 0, 2.4, 0, 12, 6, .9), g.kotak("tembokoni", 0, 2.6, .9, 9, 5, .9), g.kotak("tomat", 0, 2, 1.8, 4.4, 3, 1.8), g.kotak("hitam", 0, 3.6, 1.8, 5.2, .9, 8)
    for q in (-1, 1):
        g.kotak("emas", q * 2.6, 2, 1.8, .8, 3.2, 3), g.tabung("emas", [(q * 2.3, 3.6, 9.6), (q * 3.4, 3.6, 12.4)], [.6, .08], 8)
    g.kotak("tomat", 0, 3.05, 4, 3.6, .2, 4.6), g.selesai()
    # pilar api, kristal, torii
    for x, y in ((21, 42), (79, 42), (15.5, 60), (84.5, 60), (24, 78), (76, 78)):
        g = rakit.G(x, y, 0, 1.15, "occ", (2.4, 1.7))
        g.kotak("tembokgelap", 0, 0, 0, 5, 4.6, 1.2), g.tiang("tembokoni", 0, 0, 1.2, 1.6, 9, 1.4, 12), g.kotak("tembokgelap", 0, 0, 10.2, 4.4, 4, 1), g.tiang("besi", 0, 0, 11.2, 1.2, 1.2, 2.1, 12)
        for a, z, r in ((0, 13.2, 1.5), (-.7, 12.8, 1), (.7, 12.9, 1)):
            g.tabung("apioni", [(a, 0, z - 1), (a, 0, z), (a * 1.3, 0, z + 2.6)], [r * .8, r, .08], 9)
        g.selesai()
        X, Y = rakit.dunia(x, y)
        rakit.LAMPU.append((X, Y - 2, 17, 5200, (1, .5, .2)))
    for x, y, u in ((37, 33, 1.2), (63, 33, 1.2), (28, 38, .9), (72, 38, .9), (12, 47, .8), (88, 47, .8)):
        g = rakit.G(x, y, 0, u, "occ", (2, 1.2))
        for a, h, k in ((0, 6.4, 0), (-1.6, 4, -.9), (1.6, 4.4, .9), (.7, 2.8, 1.6)):
            g.tabung("kristal", [(a, 0, 0), (a + k * .6, 0, h * .7), (a + k, 0, h)], [.7, .95, .06], 6)
        g.selesai()
        X, Y = rakit.dunia(x, y)
        rakit.LAMPU.append((X, Y - 2, 4, 1100, (.7, .35, 1)))
    b.torii(50, 91, 1.5)
    for x, y in ((6, 58), (94, 57), (5, 80), (95, 82), (18, 95), (82, 95), (9, 92), (92, 95)):
        g = rakit.G(x, y, 0, 1, "hias")
        g.gumpal("tembokgelap", 0, 0, 0, float(rng.uniform(4, 6)), .9, .35, 9), g.selesai()
    for x, y in ((6, 68), (94, 70), (12, 84), (88, 86), (50, 38)):
        X, Y = rakit.dunia(x, y)
        rakit.LAMPU.append((X, Y, 9, 4200, (1, .42, .14)))
