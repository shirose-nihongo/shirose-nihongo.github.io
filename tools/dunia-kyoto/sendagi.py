"""Denah jalan disederhanakan dari data (c) OpenStreetMap contributors (ODbL): wajib dicantumkan di game.

Peta Sendagi: asrama - klinik - bar - Taman Sudo - stasiun - konbini - halte bus ke kampus.
Terinspirasi suasana kawasannya; semua bangunan rancangan sendiri, nama usaha rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import rakit
from rakit import Tanah, bahan, dunia, kain, rng

SKALA = 1.0   # pembesaran semua benda di berkas ini, diatur per peta


def G(x, y, yaw=0, skala=1, kelas="solid", jari=None, z=0):
    return rakit.G(x, y, yaw, skala * SKALA, kelas, jari and tuple(j * SKALA for j in jari), z)


def bahan_kota():
    for n, w in (("krem", "#f6e3c3"), ("salem", "#eeb795"), ("hijautoko", "#1f7a68"), ("jingga", "#ee8a36"), ("biru", "#2f67a8"), ("magenta", "#b8315f"), ("bata", "#b7644a"),
                 ("gelapkayu", "#3a2830"), ("atapbata", "#b5563c"), ("abu", "#a9a5a8"), ("karet", "#2b2930"), ("kuningcat", "#f0b83a"), ("fuji", "#a98be0"), ("azalea", "#e0559a")):
        bahan(n, w, .75, .08)
    for n, w in (("batamerah", "#a8452f"), ("siar", "#c98a72"), ("genterabu", "#6b6f76"), ("gentergelap", "#43464e"), ("genterterang", "#a3a7ab"), ("gentercokelat", "#6a4d40"), ("atapkebun", "#7d6647"),
                 ("dakabu", "#b9b8b5"), ("dakterang", "#d9d8d3"), ("dakhijau", "#7fa58a"), ("dindingabu", "#c4c3bf"), ("dindingputih", "#ecebe5"), ("krempucat", "#ddd2bd"), ("cokelatmuda", "#b89b7e"), ("dindinggelap", "#6d6a69")):
        bahan(n, w, .85, .1)
    bahan("logam", "#c4c9cd", .38, .06, logam=.65)
    bahan("nasi", "#fffdf4", .8, .03)
    bahan("kacabening", "#cfeaf2", .08, 0)
    bahan("salju", "#f4f8ff", .7, .03)
    bahan("daunbeku", "#8fa893", .85, .2, .5)
    bahan("daunzamrud", "#3f8548", .9, .24, .5)
    bahan("momijitua", "#b93a26", .9, .22, .5)
    bahan("terang", "#ffe2a0", .6, 0, nyala=.75)
    bahan("neon", "#ff5f8f", .6, 0, nyala=1.6)
    bahan("tanda", "#fff6e2", .8, 0, nyala=.25)


def cakram(g, m, x, y, z, r, t=.1, n=16):
    """piringan menghadap depan"""
    g.tabung(m, [(x, y, z), (x, y - t, z)], r, n)


def jendela(g, x, y, z, w=3, h=3, gorden=None, terang=False, pot_bunga=False):
    g.kotak("putih", x, y - .06, z - .2, w + .5, .24, h + .4)
    g.kotak("terang" if terang else "kaca", x, y - .16, z, w, .14, h)
    if gorden:
        for s in (-1, 1):
            g.kotak(kain(gorden), x + s * w * .37, y - .25, z + .05, w * .24, .08, h - .1)
    g.kotak("putih", x, y - .28, z, .16, .12, h)
    g.kotak("putih", x, y - .28, z + h * .55, w, .12, .14)
    g.kotak("kayumuda", x, y - .4, z - .35, w + .8, .7, .25)
    if pot_bunga:
        for i in np.linspace(-w / 2 + .5, w / 2 - .5, 3):
            g.tiang("gerabah", x + i, y - .5, z - .1, .28, .5, .36, 8)
            g.gumpal("daunm", x + i, y - .5, z + .65, .42, .9, .15, 5)
            g.gumpal("sakura" if i < 0 else "bungak", x + i, y - .7, z + .9, .2, 1, 0, 4)


def ac(g, x, y, z):
    g.kotak("putih", x, y, z, 2.1, .9, 1.6)
    g.kotak("logam", x + .55, y - .5, z + .1, .7, .1, 1.4)
    cakram(g, "karet", x - .3, y - .46, z + .8, .6)
    cakram(g, "logam", x - .3, y - .56, z + .8, .2, .05, 8)


def pot(g, x, y, s=1, bunga=None):
    g.tiang("gerabah", x, y, 0, .45 * s, .9 * s, .6 * s, 10)
    g.gumpal("daun", x, y, 1.4 * s, .75 * s, 1, .2, 6)
    if bunga:
        for a in range(5):
            g.gumpal(bunga, x + math.cos(a * 1.3) * .5 * s, y + math.sin(a * 1.3) * .5 * s - .2, 1.8 * s, .2 * s, 1, 0, 4)


def kanopi(g, x, y, z, w, d, warna):
    n = max(4, round(w / 1.1))
    for i in range(n):
        m, a, l = "putih" if i % 2 else kain(warna), x - w / 2 + (i + .5) * w / n, w / n
        g.mesh(m, [(a - l / 2, y, z), (a + l / 2, y, z), (a + l / 2, y - d, z - 1.1), (a - l / 2, y - d, z - 1.1)], [(3, 2, 1, 0)])
        g.kotak(m, a, y - d, z - 1.7, l, .1, .62)


def atap_datar(g, w, d, z):
    g.kotak("abu", 0, d / 2, z, w - .6, d - .6, .15)
    for q, p, l, t in ((0, 0, w + .5, .5), (0, d, w + .5, .5), (-w / 2, d / 2, .5, d - .5), (w / 2, d / 2, .5, d - .5)):
        g.kotak("putih", q, p, z - .3, l, t, 1.1)


def asrama(x, y, s=1, yaw=0):
    """asrama internasional: titik awal pemain. Empat lantai berbalkon, lobi kaca, papan nama rekaan"""
    g = G(x, y, yaw, s)
    w, d, n = 21, 10, 4
    H = 5.6 + (n - 1) * 4.3
    g.kotak("batumuda", 0, d / 2, 0, w + .6, d + .6, .4)
    g.kotak("krem", 0, d / 2, .4, w, d, H)
    g.kotak("bata", 0, d / 2, .4, w + .1, d + .1, 5.2)
    for z in np.arange(.9, 5.4, .5):
        g.kotak("salem", 0, -.06, z, w, .06, .07)
    g.kotak("bata", 0, d / 2, 5.6, 3.4, d + .9, H - 3.3)   # menara tangga tengah
    atap_datar(g, w, d, H + .4)
    # lobi kaca + kanopi
    g.kotak("terang", 0, -.3, .5, 5.6, .2, 4.2)
    for a in (-2.8, -.95, .95, 2.8):
        g.kotak("logam", a, -.45, .5, .22, .2, 4.3)
    g.kotak("hijautoko", 0, -1.5, 4.8, 9, 3, .5)
    g.kotak("tanda", 0, -3.05, 4.5, 9, .15, 1.4)
    g.tulis("SHIROSE HOUSE", 0, -3.18, 5.2, 1.05, "hijautoko")
    for a in (-4, 4):
        g.tiang("logam", a, -2.7, 0, .2, 4.8)
    g.kotak("batumuda", 0, -1.8, 0, 7, 3.4, .35)
    for a in (-7.2, 7.2):
        jendela(g, a, 0, 1.7, 4, 2.6, "#e8a03c", a < 0, True)
    kain_jemur = ("#e4573d", "#4f8fc4", "#f0b83a", "#3e9c86", "#fff6e6", "#b8315f")
    for l in range(1, n):
        z = 5.6 + (l - 1) * 4.3
        g.kotak("kaca", 0, -.4, z + 1, 1.8, .14, 2.4)
        for k, a in enumerate((-8, -4.2, 4.2, 8)):
            jendela(g, a, 0, z + .5, 2.9, 2.9, ("#fff3da", "#e8a03c", "#9fd6c6")[(k + l) % 3], (k * 2 + l) % 3 == 0)
            g.kotak("putih", a, -.9, z, 3.6, 1.7, .25)
            for q in np.linspace(-1.7, 1.7, 9):
                g.kotak("putih", a + q, -1.7, z + .2, .12, .12, 1.2)
            g.kotak("kayumuda", a, -1.7, z + 1.4, 3.7, .25, .2)
            if (k + l) % 3 == 0:   # futon
                g.kotak(kain(kain_jemur[(k + l) % 6]), a, -1.8, z + .3, 1.7, .4, 1.35)
            elif (k + l) % 3 == 1:   # jemuran
                for q in range(3):
                    g.kotak(kain(kain_jemur[(k + l + q) % 6]), a - .9 + q * .9, -1.2, z + 1.7, .65, .07, 1.1)
            else:
                g.gumpal("daun", a + 1.1, -1.4, z + .9, .5, 1, .2, 6)
    ac(g, -6, 5.5, H + .7)
    ac(g, -3.2, 5.5, H + .7)
    g.tiang("logam", 6.5, 6, H + .6, 1.4, 2.3, n=16)
    g.tiang("biru", 6.5, 6, H + 2.9, 1.45, .35, .5, 16)
    for a in (-9.4, -5.2, 5.2, 9.4):
        pot(g, a, -1.5, .85, "azalea")
    g.selesai()


def klinik(x, y, s=1, yaw=0):
    g = G(x, y, yaw, s)
    w, d = 16, 10
    g.kotak("batumuda", 0, d / 2, 0, w + .6, d + .6, .5)
    g.kotak("putih", 0, d / 2, .5, w, d, 11)
    g.kotak("hijautoko", 0, -.05, 5.7, w + .2, .5, 1.9)
    g.tulis("クリニック", 0, -.4, 6.65, 1.5, "putih")
    atap_datar(g, w, d, 11.4)
    g.kotak("terang", 0, -.05, .7, 5, .2, 4.2)
    for a in (-2.6, 0, 2.6):
        g.kotak("logam", a, -.25, .7, .22, .2, 4.4)
    g.kotak("logam", 0, -.25, 5, 5.4, .2, .25)
    for a in (-5.4, 5.4):
        jendela(g, a, 0, 2, 3.2, 2.8, "#9fd6c6", True)
    for a in (-5.4, 0, 5.4):
        jendela(g, a, 0, 8.3, 3.4, 2.2, "#9fd6c6", a == 0)
    g.kotak("putih", 0, 1, 12.3, 4, .5, 3.8)
    g.kotak("hijautoko", 0, .7, 13.75, 3, .3, .9)
    g.kotak("hijautoko", 0, .68, 12.7, .9, .3, 3)
    ac(g, 5, 5, 11.7)
    ac(g, -5, 5.5, 11.7)
    g.kotak("batumuda", 0, -1.7, 0, 6, 3, .4)
    for a in (-6.6, -4.9, 4.9, 6.6):
        pot(g, a, -1.4, .85, "bunga")
    g.selesai()


def bar(x, y, s=1, yaw=0):
    g = G(x, y, yaw, s)
    w, d = 13, 10
    g.kotak("batu", 0, d / 2, 0, w + .5, d + .5, .5)
    g.kotak("gelapkayu", 0, d / 2, .5, w, d, 6)
    g.kotak("bata", 0, d / 2, 6.5, w, d, 5.3)
    for a in np.arange(-w / 2 + .3, w / 2, .65):
        g.kotak("kayutua", a, -.05, .5, .3, .2, 6)
    for z in np.arange(6.8, 11.7, .55):
        g.kotak("salem", 0, -.01, z, w, .06, .07)
    atap_datar(g, w, d, 11.7)
    g.kotak("magenta", -3.2, -.25, .6, 2.7, .3, 4.5)
    cakram(g, "terang", -3.2, -.38, 3.6, .65)
    g.kotak("kayumuda", 2, -.2, 2, 5.6, .25, 3)
    g.kotak("terang", 2, -.3, 2.2, 5.2, .2, 2.6)
    for i in range(9):   # botol di etalase
        g.tiang(("hijautoko", "bata", "kuningcat", "biru")[i % 4], -.1 + i * .53, -.5, 2.25, .16, 1 + .3 * (i % 3), .09, 6)
    kanopi(g, 0, -.1, 6.6, w - .4, 2.2, "#7c2347")
    g.kotak("karet", 0, -.2, 7.3, 11, .35, 2.3)
    g.tulis("BAR SHIROSE", 0, -.45, 8.45, 1.45, "neon")
    for z in (7.25, 9.55):
        g.kotak("neon", 0, -.42, z, 11, .1, .1)
    for a in (-3.4, 3.4):
        jendela(g, a, 0, 10.1, 2.4, 1.1, None, True)
    for a in (-5.6, 5.4):
        b.lampion(g, a, -1.4, 4.2, "lampion", .6)
    g.tiang("papan", 5.2, -1.8, 0, .85, 1.9, n=12)
    g.tiang("kayumuda", 5.2, -1.8, 1.9, .95, .15)
    pot(g, -5.6, -1.4, .85)
    g.selesai()


def papan_lipat(x, y, baris, gelap=False):
    g = G(x, y, 6, kelas="occ", jari=(.7, .5))
    g.kotak("kayu", 0, 0, 0, 2.1, .5, 2.8)
    g.kotak("karet" if gelap else "tanda", 0, -.26, .3, 1.8, .1, 2.2)
    for i, t in enumerate(baris):
        g.tulis(t, 0, -.36, 1.9 - i * .8, .55, "putih" if gelap else "hitam")
    g.selesai()


def konbini(x, y, yaw=0, s=1):
    g = G(x, y, yaw, s)
    w, d = 25, 11
    g.kotak("batumuda", 0, d / 2, 0, w + .6, d + .6, .35)
    g.kotak("putih", 0, d / 2, .35, w, d, 7.4)
    g.kotak("terang", 0, .02, .7, w - 1, .2, 4.5)
    for q in (-9.2, -5.2, 5.6, 9.6):   # rak terlihat dari luar
        for z in (.9, 2.2, 3.5):
            g.kotak("logam", q, -.12, z, 3.4, .2, .12)
            for i in range(7):
                g.kotak(("tomat", "jingga", "hijautoko", "kuningcat", "biru", "sakura")[int(rng.integers(6))], q - 1.45 + i * .48, -.2, z + .12, .38, .2, rng.uniform(.5, .95))
    for a in np.linspace(-w / 2 + .3, w / 2 - .3, 8):
        g.kotak("logam", a, -.4, .5, .25, .25, 4.9)
    for a in (-1.2, 1.2):
        g.kotak("kaca", a, -.3, .5, 2.2, .12, 4.4)
        g.kotak("logam", a * .2, -.45, 2, .14, .2, 1.2)
    g.kotak("hijautoko", 0, -.5, 5.3, w + .6, 1.1, .7)
    g.kotak("tanda", 0, -.5, 6, w + .6, 1.1, 1.8)
    g.kotak("jingga", 0, -.5, 7.8, w + .6, 1.1, .5)
    g.tulis("SHIROSE MART", 0, -1.12, 6.9, 1.7, "hijautoko")
    atap_datar(g, w, d, 8.2)
    for a in (-7, 0, 7):
        ac(g, a, 6, 8.5)
    g.kotak("kuningcat", 0, -1.5, .3, 5.4, 1.8, .1)
    for i, c in enumerate(("biru", "jingga", "hijautoko")):   # tempat sampah terpilah
        g.kotak(c, 7 + i * 1.5, -1.5, .3, 1.3, 1.1, 2)
        g.kotak("karet", 7 + i * 1.5, -2.06, 1.5, .8, .1, .35)
    g.selesai()


def mesin_minum(x, y, warna="tomat"):
    g = G(x, y, kelas="occ", jari=(1, .8))
    g.kotak(warna, 0, .6, .15, 2.7, 1.6, 5.1)
    g.kotak("terang", 0, -.25, 2.3, 2.3, .15, 2.6)
    for z in (2.45, 3.3, 4.1):
        for i in range(5):
            g.tiang(("biru", "hijautoko", "jingga", "tomat", "kuningcat")[(i + int(z * 2)) % 5], -.85 + i * .42, -.4, z, .15, .6, n=6)
        g.kotak("logam", 0, -.4, z - .1, 2.3, .3, .08)
    g.kotak("karet", -.2, -.26, .6, 1.7, .15, .7)
    g.kotak("logam", .95, -.26, 1.4, .35, .15, .6)
    g.selesai()


def sepeda(x, y, warna="biru"):
    g = G(x, y, float(rng.uniform(-12, 12)), 1, "occ", (1.1, .5))
    for a in (-1.25, 1.25):
        g.tabung("karet", [(a + math.cos(t) * .85, 0, .9 + math.sin(t) * .85) for t in np.linspace(0, 2 * math.pi, 17)], .11, 6)
        for t in np.linspace(0, math.pi, 5)[:-1]:
            g.tabung("logam", [(a + math.cos(t) * .8, 0, .9 + math.sin(t) * .8), (a - math.cos(t) * .8, 0, .9 - math.sin(t) * .8)], .03, 4)
    for p in ([(-1.25, 0, .9), (-.6, 0, 2.1), (.9, 0, 2.2), (1.25, 0, .9)], [(-.6, 0, 2.1), (-.1, 0, .8), (.9, 0, 2.2)], [(-1.25, 0, .9), (-.1, 0, .8)], [(.9, 0, 2.2), (.8, 0, 2.9)]):
        g.tabung(warna, p, .1, 6)
    g.kotak("kayutua", -.7, 0, 2.3, .8, .4, .2)
    g.tabung("karet", [(.8, -.6, 2.9), (.8, .6, 2.9)], .08, 6)
    g.kotak("anyam", 1.5, 0, 2.1, .9, .9, .75)
    g.selesai()


def stasiun(x, y, nama="シロセ千駄木"):
    """pintu masuk kereta bawah tanah: tangga turun beratap"""
    g = G(x, y)
    w, d = 12, 9
    g.kotak("batumuda", 0, d / 2, 0, w, d, .3)
    for a in (-w / 2, w / 2):
        g.kotak("putih", a, d / 2, .3, .8, d, 2.2)
        g.kotak("biru", a, d / 2, 2.5, .9, d, .35)
        for q in (.2, d / 2, d - .2):
            g.kotak("logam", a, q, .3, .45, .45, 7)
    g.kotak("krem", 0, d - .2, .3, w, .5, 6.6)
    for i in range(9):   # anak tangga makin gelap ke dalam
        g.kotak("batu" if i < 3 else "batugelap" if i < 6 else "karet", 0, .8 + i * .75, .32, w - 1.6, .72, .2 - .015 * i)
        g.kotak("kuningcat", 0, .47 + i * .75, .5, w - 1.6, .1, .06)
    g.kotak("karet", 0, 7.8, .4, w - 1.6, 1.1, 4)
    for a in (-w / 2 + 1, 0, w / 2 - 1):
        g.tabung("logam", [(a, .3, 1.8), (a, 7, 1.2)], .12, 6)
        g.tiang("logam", a, .3, .3, .12, 1.6)
    g.kotak("logam", 0, d / 2 + 1, 7.2, w + 1.4, d - .6, .35)
    g.kotak("biru", 0, 0, 6.6, w + 1.6, .5, 2.2)
    g.tulis(nama, -1.1, -.3, 7.75, 1.4 * min(1, 6 / len(nama)), "putih")
    cakram(g, "putih", 4.9, -.26, 7.7, .85, .1, 20)
    cakram(g, "hijautoko", 4.9, -.37, 7.7, .7, .06, 20)
    g.tulis("駅", 4.9, -.5, 7.7, .95, "putih")
    g.selesai()


def halte(x, y, s=1, yaw=0, tujuan="大学・上野公園"):
    g = G(x, y, yaw, s, "occ", (5.2 * s, .9 * s))
    for a in (-7, 0, 7):
        g.tiang("logam", a, 1.4, 0, .2, 6)
    g.kotak("kaca", 0, 1.5, 1, 13.6, .12, 4)
    g.kotak("hijautoko", 0, .9, 6, 16, 3, .4)
    g.kotak("putih", 0, -.65, 5.6, 16, .2, 1.3)
    g.tulis("のりば " + tujuan, 0, -.8, 6.25, 1.05, "hijautoko")
    g.kotak("kayumuda", -2, .6, 1.2, 8, 1.3, .25)
    for a in (-5.4, 1.4):
        g.kotak("logam", a, .6, 0, .3, 1, 1.2)
    g.kotak("tanda", 4.4, 1.3, 1.8, 3, .15, 2.7)
    for i in range(5):
        g.kotak("biru" if i == 0 else "abu", 4.4, 1.18, 4 - i * .45, 2.5, .08, .16)
    g.selesai()
    k = G(x + 6.8, y + .3, kelas="occ", jari=(.6, .5))
    k.tiang("logam", 0, 0, 0, .16, 6)
    k.tiang("batu", 0, 0, 0, .7, .35)
    cakram(k, "hijautoko", 0, .1, 6.6, 1.2, .2, 24)
    cakram(k, "putih", 0, -.12, 6.6, 1, .06, 24)
    k.tulis("バス", 0, -.26, 6.6, .9, "hijautoko")
    k.kotak("tanda", 0, -.1, 2.6, 1.6, .15, 2.3)
    k.selesai()


def roda(g, x, y, r=1):
    cakram(g, "karet", x, y + .2, r, r, .4, 18)
    cakram(g, "logam", x, y - .2, r, r * .55, .07, 12)


def bus(x, y, s=1, yaw=0):
    g = G(x, y, yaw, s)
    L, d = 25, 6.4
    g.kotak("krem", 0, d / 2, 1, L, d, 6.4)
    g.kotak("hijautoko", 0, d / 2, 1, L + .1, d + .1, 2.2)
    g.kotak("jingga", 0, d / 2, 3.2, L + .12, d + .12, .3)
    g.kotak("putih", 0, d / 2, 7.4, L - .8, d - .8, .4)
    g.kotak("logam", 3, d / 2, 7.8, 6, 3.6, .7)
    g.kotak("logam", -6, d / 2, 7.8, 4, 3, .5)
    for i in range(7):
        a = -10.4 + i * 3.4
        if i == 2:   # pintu
            g.kotak("logam", a, -.05, 1.3, 2.9, .2, 5.1)
            for q in (-.7, .7):
                g.kotak("kaca", a + q, -.15, 1.6, 1.15, .1, 4.6)
        else:
            g.kotak("karet", a, -.05, 3.8, 3.1, .15, 2.7)
            g.kotak("kaca", a, -.13, 3.95, 2.8, .1, 2.4)
            g.kotak("logam", a, -.2, 5.4, 2.8, .06, .1)
    g.kotak("karet", 6.8, -.12, 6.55, 7.4, .2, .85)
    g.tulis("大学前", 6.8, -.26, 6.98, .8, "bungak")
    for a in (-7.4, 7.6):
        roda(g, a, -.12, 1.05)
    g.kotak("terang", L / 2 - .4, -.1, 1.6, .7, .15, .5)
    g.selesai()


def mobil(x, y, warna="biru", yaw=0, s=1):
    g = G(x, y, yaw, s)
    g.kotak(warna, 0, 2, .7, 8.4, 4, 1.7)
    g.kotak(warna, -.6, 2, 2.4, 5.6, 3.6, 1.7)
    g.kotak("putih", -.6, 2, 4.1, 5.2, 3.3, .2)
    for q in (.15, 3.85):
        for a in (-2, .8):
            g.kotak("kaca", a, q, 2.6, 2.4, .1, 1.3)
    for a in (-3.45, 2.25):
        g.kotak("kaca", a, 2, 2.6, .12, 3.2, 1.3)
    for q in (.6, 3.4):
        g.kotak("terang", 4.15, q, 1.5, .2, .8, .5)
        g.kotak("tomat", -4.15, q, 1.5, .2, .8, .5)
    for a in (-2.6, 2.6):
        roda(g, a, -.05, .85)
        roda(g, a, 4, .85)
    g.selesai()


def tiang_listrik(x, y):
    g = G(x, y, kelas="occ", jari=(.45, .4))
    g.tiang("abu", 0, 0, 0, .34, 17, .24)
    g.tiang("kuningcat", 0, 0, .6, .37, 1.6)
    for z in (13.4, 15.6):
        g.kotak("kayutua", 0, 0, z, 4.4, .25, .25)
        for a in (-1.9, 0, 1.9):
            g.tiang("putih", a, 0, z + .25, .13, .45, n=6)
    g.tiang("logam", .8, -.3, 10.4, .62, 1.9)
    g.tabung("logam", [(0, 0, 9), (-2.2, -.8, 9.4)], .1, 6)
    g.gumpal("lampionk", -2.3, -.8, 9.2, .42, .7, 0, 6)
    g.selesai()
    X, Y = dunia(x, y)
    return [(X - 1.9 * SKALA, Y, 15.9 * SKALA), (X + 1.9 * SKALA, Y, 15.9 * SKALA), (X, Y, 13.7 * SKALA)]


def kabel(tiang):
    g = rakit.G(50, 50, kelas="hias")
    for p, q in zip(tiang, tiang[1:]):
        for a, c in zip(np.array(p), np.array(q)):
            g.tabung("karet", [tuple(a * (1 - t) + c * t - [0, 0, 5 * t * (1 - t)]) for t in np.linspace(0, 1, 12)], .055, 4)
    g.selesai()


def ruko(x, y, w=16, lantai=2, warna="krem", isi=(), papan="", garis="#c8402f", yaw=0, s=1):
    """bangunan kecil: toko di bawah, hunian di atas"""
    g = G(x, y, yaw, s)
    d, H = 9.5, 6 + 4.6 * (lantai - 1)
    g.kotak("batu", 0, d / 2, 0, w + .5, d + .5, .4)
    g.kotak(warna, 0, d / 2, .4, w, d, H)
    atap_datar(g, w, d, H + .5)
    g.kotak("kayumuda", 0, -.1, .5, w - 1.2, .2, 4.7)
    g.kotak("terang", 0, -.15, 1.3, w - 2, .2, 3.6)
    for a in np.linspace(-w / 2 + 1, w / 2 - 1, 6):
        g.kotak("kayu", a, -.35, .5, .25, .2, 4.6)
    for i, q in enumerate(np.arange(-w / 2 + 1.6, w / 2 - 1, 1.5) if isi else ()):
        if abs(q) > 1.9:
            g.kotak("papan", q, -1.3, .3, 1.4, 1.5, 1.1)
            for k in range(6):
                g.gumpal(isi[i % len(isi)], q - .4 + .4 * (k % 3), -1.6 + .45 * (k // 3), 1.55, .27, .9, .1, 5)
    kanopi(g, 0, -.1, 6.3, w - .3, 2.4, garis)
    for l in range(1, lantai):
        for i, a in enumerate(np.linspace(-w / 2 + 2.8, w / 2 - 2.8, 3 if w > 12 else 2)):
            jendela(g, a, 0, 4.6 * l + 3.9, 2.7, 1.6, ("#e8a03c", "#fff3da", "#7bb7a6")[(i + l) % 3], (i + l) % 2 == 0, l == 2)
    if papan:
        L = len(papan) * 1.7 + 1.4
        g.kotak("kayutua", 0, -.35, 6.45, L, .3, 1.8)
        g.tulis(papan, 0, -.55, 7.35, 1.45, "putih")
    ac(g, -w / 4, 5, H + .7)
    g.tiang("logam", w / 3, 6, H + .6, 1.1, 2, n=14)
    g.tiang("biru", w / 3, 6, H + 2.6, 1.15, .3, .5, 14)
    g.selesai()


def pagar_gelondong(titik):
    """pagar kayu gelondong rendah seperti di taman aslinya"""
    g = rakit.G(50, 50, kelas="hias")
    P = [np.array([*dunia(*p), 0.]) for p in titik]
    for a, c in zip(P, P[1:]):
        n = max(1, round(np.linalg.norm(c - a) / 2.2))
        for i in range(n + 1):
            q = a + (c - a) * i / n
            g.tiang("batang", *q, .24, 1.7, n=7)
        for z in (.8, 1.45):
            g.tabung("kayu", [tuple(a + [0, 0, z]), tuple(c + [0, 0, z])], .16, 6)
    g.selesai()


def bak_bunga(x, y):
    g = G(x, y, kelas="occ", jari=(1.1, .7))
    g.kotak("bata", 0, 0, 0, 3.4, 1.5, .9)
    g.daun("daun", [(-1, 0, 1.1), (0, 0, 1.2), (1, 0, 1.1)], [.75, .8, .75], 420, .2)
    g.daun(("azalea", "bungak", "sakura")[int(rng.integers(3))], [(-1, 0, 1.3), (0, 0, 1.4), (1, 0, 1.3)], [.75, .8, .75], 130, .19)
    g.selesai()


def sudou():
    """Taman Sudo dua tingkat: lapangan bermain di dataran atas, tebing batu + air terjun + tangga, kolam dan kuil merah di bawah"""
    global SKALA
    SKALA = 2.0
    bahan_kota()
    H, TX, TW, LX, LW = 9., 83, 12., 9.5, 11.   # tinggi tebing, letak & lebar tangga, letak & lebar tanjakan
    pita = rakit.persen((0, 0, 0))[1] - rakit.persen((0, 0, H))[1]   # tebing tegak setinggi H menempati sekian persen gambar
    tepi = lambda x: 30 + 2 * math.sin(x / 100 * 6.28 + .6)
    rakit.TINGGI = lambda x, y: H * min(1, max(0, (tepi(x) + pita - y) / pita))
    t = Tanah("rumput")
    t.elips("air", 47, 61, 28, 18), t.elips("air", 27, 47, 6, 9)
    t.jalan("kerikil", [(104, 93), (88, 92.5), (74, 91.5), (55, 90.5), (36, 90), (18, 85), (10, 74), (9.3, 62), (9.5, 50)], 5)
    t.jalan("kerikil", [(86, 92), (89, 76), (87, 62), (83, 49)], 4.6)
    t.jalan("kerikil", [(55, 91), (55, 98), (55, 106)], 5.4)
    t.elips("tanah", 53, 19, 25, 7.5)
    t.jalan("kerikil", [(83, 36), (83, 27), (76, 20), (53, 18), (33, 17), (17, 18), (9.5, 24), (9.5, 36)], 4.6), t.jalan("kerikil", [(83, 28), (88, 27), (94, 26.5)], 4.2)
    t.bangun(7000)
    # tebing: susunan batu, terputus hanya di tangga
    g = rakit.G(50, 50)
    for k in range(-5, 106):
        if abs(k - TX) < TW / 3.2 or abs(k - LX) < LW / 3.2 - .3:
            continue
        X, Y = dunia(k, tepi(k) + pita)
        for z in range(6):
            g.kotak(("batu", "batumuda", "dakabu")[int(rng.integers(3))], X + (z % 2) * .8, Y + .7 + rng.uniform(-.14, .14), z * H / 6, 1.54, 1.6, H / 6 - .08)
        g.kotak("batumuda", X, Y + .8, H, 1.62, 1.9, .5)
    g.selesai()
    X, Y = dunia(TX, tepi(TX) + pita)
    g, p = rakit.G(50, 50, kelas="lantai"), rakit.G(50, 50)
    for k in range(9):   # anak tangga dari dataran atas turun ke selatan
        g.kotak("dakabu" if k % 2 else "dakterang", X, Y + .5 - k * .75, 0, TW, 1.6 + k * 1.5, H - k * H / 9)
        for a in (-1, 1):
            p.kotak("batu", X + a * (TW / 2 + .5), Y + .8 - (k + .5) * 1.5, 0, 1.1, 1.5, H + .9 - k * H / 9)
    for a in (-1, 1):   # pegangan tangga
        q = [(X + a * (TW / 2 + .5), Y + .4 - c * 13.2, H + 2.9 - c * H) for c in (0, .5, 1)]
        p.tabung("merah", q, .2, 7)
        for x_, y_, z_ in q:
            p.tiang("merah", x_, y_, z_ - 2.4, .17, 2.4)
    g.selesai(), p.selesai()
    # tanjakan: jalan landai dari kolam ke dataran atas
    X, Y = dunia(LX, tepi(LX) + pita)
    P, z0 = 25, rakit.tinggi(LX, tepi(LX) + pita + 12)
    g, p = rakit.G(50, 50, kelas="lantai"), rakit.G(50, 50)
    L, D = LW / 2, Y + 1.8
    g.mesh("dakterang", [(X - L, D, H + .03), (X + L, D, H + .03), (X + L, Y, H + .03), (X - L, Y, H + .03), (X + L, Y - P, z0 + .05), (X - L, Y - P, z0 + .05)], [(3, 2, 1, 0), (5, 4, 2, 3)])
    for k in range(1, 9):   # alur melintang supaya kelandaiannya terbaca
        t_ = k / 9
        g.kotak("dakabu", X, Y - P * t_, H * (1 - t_) - .1, LW - .6, .28, .2)
    for a in (-1, 1):
        q = X + a * (L + .5)
        p.mesh("batu", [(q - .6, Y + .6, 0), (q + .6, Y + .6, 0), (q + .6, Y + .6, H + .8), (q - .6, Y + .6, H + .8), (q - .6, Y - P, 0), (q + .6, Y - P, 0), (q + .6, Y - P, .8), (q - .6, Y - P, .8)],
               [(4, 5, 6, 7), (0, 3, 2, 1), (3, 7, 6, 2), (0, 4, 7, 3), (1, 2, 6, 5)])
        for k in range(7):
            t_ = k / 6
            p.tiang("kayu", q, Y + .4 - (P + .2) * t_, (H + .7) * (1 - t_) + .5, .2, 2.3)
        p.tabung("kayu", [(q, Y + .4, H + 3), (q, Y + .2 - P, 2.6)], .17, 7)
    g.selesai(), p.selesai()
    # gubuk kuil kayu di samping taman bermain
    g = G(93.5, 23, 0, .92, "occ", (4.4, 3))
    g.kotak("batumuda", 0, 3, 0, 8.6, 7, .6), g.kotak("batu", 0, -1, 0, 3, 1, .35)
    g.kotak("kayu", 0, 3, .6, 7.4, 6, .5), g.kotak("krem", 0, 3.4, 1.1, 5.8, 4.6, 3.6)
    for a in (-2.9, -1.3, 1.3, 2.9):
        g.tiang("kayutua", a, 1, 1.1, .17, 3.7)
    g.kotak("shoji", 0, 1.02, 1.3, 2.4, .1, 2.7)
    for a in np.linspace(-1.2, 1.2, 5):
        g.kotak("kayutua", a, .95, 1.3, .1, .1, 2.7)
    for z in (1.3, 2.6, 3.9):
        g.kotak("kayutua", 0, .95, z, 2.5, .1, .1)
    for a in (-3.4, 3.4):
        g.tiang("kayutua", a, .2, 1.1, .17, 3.6), b.lampion(g, a, -.2, 4, "lampionk", .4)
        g.kotak("kayu", a, 3, 1.9, .14, 5.6, .16)
    g.tabung("anyam", [(-1.6, .1, 4.5), (-.8, 0, 4.25), (0, 0, 4.35), (.8, 0, 4.25), (1.6, .1, 4.5)], .15, 7)
    for a in (-.9, 0, .9):
        g.kotak("putih", a, -.05, 3.7, .28, .04, .55)
    g.kotak("kayumuda", 0, -.1, 1.1, 1.8, .8, .85)   # kotak persembahan
    g.atap("irimoya", 10.4, 9.4, 3.4, 4.9, y=3, naik=.6, tebal=.32, rusuk=.5, m="hiwada", nok="nok")
    g.selesai()
    b.lentera(87.8, 25.5, 1.1), b.lentera(99, 25.5, 1.1)
    # air terjun: jatuh dari mata air di dataran atas
    Wx, Wy = dunia(27, tepi(27) + pita)
    g = rakit.G(50, 50)
    for k, (w, m) in enumerate(((5.4, "airpanas"), (3.4, "putih"))):
        g.kotak(m, Wx, Wy - .5 - k * .25, -1, w, .5, H + 1.2)
    for a in np.linspace(-2.4, 2.4, 13):
        g.tabung("putih" if rng.random() < .6 else "airpanas", [(Wx + a, Wy - .4, H + .4), (Wx + a * 1.05, Wy - 1.3, H * .6), (Wx + a * 1.15, Wy - 1.8, -1)], .2, 6)
    for a in (-4.6, 4.6):
        for z, r in ((1, 2.5), (4.4, 2), (7.6, 1.8)):
            g.gumpal("batu", Wx + a * rng.uniform(.95, 1.15), Wy - .6, z, r, 1, .16, 10)
        g.gumpal("daun", Wx + a * 1.3, Wy - .8, 5.8, 1.5, .8, .2, 8)
    for _ in range(16):
        g.gumpal("putih", Wx + rng.uniform(-3.4, 3.4), Wy - rng.uniform(1.6, 3), -.6, rng.uniform(.4, .8), .5, .2, 6)
    g.selesai()
    g = G(27, 27.6, kelas="occ", jari=(2.6, 2.4))   # mata air di atas
    g.gumpal("airpanas", 0, 0, .1, 2.4, .12, .02, 16)
    for k in range(9):
        a = k / 9 * 6.28
        if math.sin(a) > -.7:
            g.gumpal("batu", math.cos(a) * 2.6, math.sin(a) * 2.2, .3, .8, .9, .16, 8)
    g.selesai()
    # taman bermain di dataran atas
    g = G(45, 19, 0, .9, "occ", (3.4, .8))
    for a in (-3.6, 3.6):
        for q in (-1.3, 1.3):
            g.tabung("biru", [(a, q, 0), (a, 0, 5)], .16, 7)
    g.tabung("biru", [(-3.6, 0, 5), (3.6, 0, 5)], .16, 7)
    for a in (-1.6, 1.6):
        for q in (-.5, .5):
            g.tabung("logam", [(a + q, 0, 5), (a + q, 0, 1.2)], .05, 5)
        g.kotak("tomat", a, 0, 1.05, 1.3, .6, .16)
    g.selesai()
    g = G(61, 20, 0, .9, "occ", (3.2, 1))
    g.kotak("kuningcat", -2.2, .8, 3.1, 1.9, 1.9, .2)
    for a in (-3, -1.4):
        for q in (0, 1.6):
            g.tiang("logam", a, q, 0, .12, 5)
    for k in range(5):
        g.kotak("logam", -3.3, .8, .4 + k * .6, .5, 1.5, .1)
    for q in (0, 1.6):
        g.tabung("tomat", [(-1.3, q, 3.6), (1.2, q, 1.7), (3, q, .8)], .16, 7)
    n = 9
    for k in range(n):
        g.kotak("jingga", -1.2 + k * .5, .8, 3 - k * .31, .56, 1.5, .16)
    g.selesai()
    b.bangku(36, 13.6, 0), b.bangku(69, 14, 0)
    g = G(55, 54, kelas="occ", jari=(2.4, 1.6))   # kuil merah
    g.kotak("batumuda", 0, 1.8, 0, 7, 5.4, .7)
    g.kotak("batu", 0, -1.1, 0, 2.4, .7, .4)
    g.kotak("merah", 0, 2.2, .7, 4.6, 3.6, 3.9)
    g.kotak("shoji", 0, .35, 1.3, 2.2, .1, 2.6)
    for a in np.linspace(-1.1, 1.1, 5):
        g.kotak("merah", a, .25, 1.3, .1, .1, 2.6)
    for z in (1.3, 2.2, 3.1, 3.9):
        g.kotak("merah", 0, .25, z, 2.3, .1, .1)
    for a in (-2.2, 2.2):
        g.tiang("merah", a, -.3, .7, .22, 4)
        b.lampion(g, a * .72, -.5, 3.9, "lampion", .28)
    g.tabung("anyam", [(-2.2, -.4, 4.3), (-1.1, -.45, 4.05), (0, -.45, 4.2), (1.1, -.45, 4.05), (2.2, -.4, 4.3)], .13, 7)   # shimenawa
    for a in (-1.4, 0, 1.4):
        g.kotak("putih", a, -.5, 3.5, .3, .04, .6)
    for a in (-3.3, 3.3):
        for z in (1.3, 2):
            g.kotak("merah", a, 1.8, z, .18, 5.2, .18)
        for q in (-.7, 1.8, 4.3):
            g.tiang("merah", a, q, .6, .16, 1.8)
            g.gumpal("emas", a, q, 2.5, .22, 1.2, 0, 6)
        for q in (0, .7, 1.4):
            g.kotak("kayumuda", a * 1.03, q, 1.35, .06, .4, .45)
    g.atap("irimoya", 8, 7, 2.8, 4.7, y=1.8, naik=.5, tebal=.3, rusuk=.5, m="atapbata", nok="merah")
    g.kotak("kayumuda", 0, -.45, .7, 1.5, .6, .8)
    g.selesai()
    b.jembatan(55, 83, 9, 37, 2.2)
    g = G(55, 52, kelas="lantai")   # pulau kuil
    g.gumpal("daun", 0, 1, -1.5, 6, .3, .05, 14)
    g.selesai()
    b.torii(55, 89, 1.15)
    g = G(42, 64, kelas="hias")
    for _ in range(22):
        x, y = rng.uniform(-13, 5), rng.uniform(-7, 6)
        g.tiang("daun", x, y, rng.uniform(-.38, -.3), rng.uniform(.45, .9), .05, n=14)
        if rng.random() < .5:
            g.gumpal("daun" if rakit.MUSIM == "dingin" else "sakura", x, y, -.2, .32, .8, .2, 6)
    for i in range(10):   # koi
        g.gumpal(("jingga", "putih", "tomat")[i % 3], rng.uniform(-12, 4), rng.uniform(-7, 5), -.36, .42, .22, 0, 7)
    g.selesai()
    pagar_gelondong([(17, 70), (23, 78), (34, 82.4), (48, 83.5)])
    pagar_gelondong([(62, 83), (70, 79.5), (76, 72), (78, 60), (75, 50)])
    g = G(96, 62, kelas="occ", jari=(3.6, 1.4))   # punjung wisteria
    for a in (-5, 5):
        for q in (0, 4):
            g.tiang("kayu", a, q, 0, .28, 5)
    for i in range(9):
        g.kotak("kayu", -5 + i * 1.25, 2, 5.1, .25, 5.6, .25)
    g.daun("daun", [(-4, 2, 5.6), (0, 2, 5.7), (4, 2, 5.6)], [2.4, 2.6, 2.4], 2600, .2, .3)
    for _ in range(70):
        x, y = rng.uniform(-5.4, 5.4), rng.uniform(-.9, 4)
        for k in range(5):
            g.gumpal("daunbeku" if rakit.MUSIM == "dingin" else "fuji", x, y, 5 - k * .32, .3 - k * .045, 1, .1, 5)
    g.kotak("kayumuda", 0, 1.8, 1, 6, 1.3, .25)
    for a in (-2.4, 2.4):
        g.kotak("kayu", a, 1.8, 0, .3, 1, 1)
    g.selesai()
    for x, y, m, q in ((4, 13, "daun", 1.5), (14, 9, "sakura", 1.5), (25, 11, "daunm", 1.4), (77, 11, "sakura", 1.5), (88, 9, "daun", 1.6), (77, 27.5, "momiji", 1.1), (3, 27, "sakura", 1.2),
                       (70, 28, "ginkgo", 1.15), (19, 47, "momiji", 1.1), (97, 48, "sakura", 1.4), (3, 66, "sakura", 1.3), (20, 99, "sakura", 1.5), (38, 103, "daun", 1.4), (80, 104, "ginkgo", 1.4), (95, 104, "sakura", 1.5)):
        b.pohon(x, y, pohon_musim(m), q)
    b.matsu(67, 45.5, 1), b.matsu(5, 82, 1.1)
    b.bangku(71, 97, 0), b.bangku(31, 96, 0), b.payung(95, 80)
    for x, y in ((17, 55), (36, 45.5), (76, 78), (62, 43.5), (15, 62)):
        b.batu(x, y, 1.3)
    for x, y in ((40, 28), (47, 28), (55, 28.5), (64, 28), (16, 28), (27, 89), (43, 97), (66, 98), (82, 98), (94, 98), (93, 88), (82, 80), (70, 43), (46, 42), (17, 96), (6, 95), (3, 40)):
        b.semak(x, y, 1.25, "azalea")
    for x in (48.5, 61.5):
        b.lentera(x, 91, 1.2)
    papan_lipat(66.5, 90, ("公園",))
    lampu_taman(((40, 14), (58, 13), (76, 24), (92, 47), (92, 72), (72, 95), (42, 94), (15, 90), (5, 58), (20, 23)))
    rakit.LAMPU.append((*rakit.dunia(93.5, 25), H + 6, 1300, (1, .72, .42)))
    rakit.LAMPU.append((*rakit.dunia(55, 56), 8, 1700, (1, .72, .42)))
    SKALA = 1.0


def gedung_kampus(x, y, w, d, lantai, t, warna, nomor="", tiang=2.4, pintu=True):
    """gedung kampus: deretan jendela pita tiap lantai + rusuk tegak + atap datar bermesin"""
    g = G(x, y)
    H = lantai * t + 1
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .35), g.kotak(warna, 0, d / 2, .35, w, d, H)
    for l in range(lantai):
        g.kotak("kaca", 0, -.05, 1 + l * t, w - 1, .2, t * .58)
    n = max(2, round(w / tiang))
    for a in np.linspace(-w / 2 + .3, w / 2 - .3, n + 1):
        g.kotak(warna, a, -.18, .35, .5, .4, H)
    atap_datar(g, w, d, H + .35)
    for a in (-w * .28, w * .1):
        g.kotak("dakterang", a, d * .55, H + .5, w * .2, d * .35, 1.5), g.kotak("logam", a, d * .3, H + .5, w * .12, .8, 1)
    if pintu:
        g.kotak("dakterang", 0, -1, 3.3, 5.4, 2.4, .35), g.kotak("karet", 0, -.3, .35, 4, .2, 2.95)
        for a in (-1, 1):
            g.kotak("terang", a, -.42, .5, 1.75, .1, 2.6)
    if nomor:
        g.kotak("putih", -w / 2 + 2.6, -.5, 3.3, 4, .15, 1.5), g.tulis(nomor, -w / 2 + 2.6, -.6, 4.05, 1, "biru")
    return g, H


def lampu_taman(titik):
    for x, y in titik:
        g = rakit.G(x, y, 0, 1.5, "occ", (.6, .4))
        g.tiang("besi", 0, 0, 0, .28, .4), g.tiang("besi", 0, 0, .4, .12, 6), g.gumpal("terang", 0, 0, 6.8, .62, 1, 0, 10), g.tiang("besi", 0, 0, 7.3, .7, .22, .1)
        g.selesai()
        X, Y = rakit.dunia(x, y)
        rakit.LAMPU.append((X, Y - 1.5, 10, 1500, (1, .7, .4)))


def sekolah():
    """kampus universitas di Hakusan: menara 16 lantai, gedung batu pucat berlubang kotak, halaman tengah dikelilingi gedung.
    Letak dan jumlah lantai mengikuti denah aslinya (disederhanakan); nama dan logo diganti Shirose."""
    global SKALA
    SKALA = 1.25
    bahan_kota()
    bahan("batupucat", "#dcd8cd", .85, .05)
    bahan("krembata", "#c9a68a", .85, .08)
    t = Tanah("rumput")
    t.poli("ubin", [(24, 47), (99, 47), (99, 58), (77, 62), (76, 88), (24, 88)]), t.poli("ubin", [(-4, 45), (30, 45), (30, 56), (-4, 56)])
    t.poli("ubin", [(-4, 81), (30, 81), (30, 88), (-4, 88)])
    t.poli("trotoar", [(-4, 87.5), (104, 87.5), (104, 92.5), (-4, 92.5)]), t.poli("aspal", [(-4, 92.5), (104, 92.5), (104, 104), (-4, 104)])
    garis_putus(t, [(-2, 97.5), (102, 97.5)])
    for x0, x1 in ((40, 45.6), (54.4, 60)):   # petak pohon di kiri-kanan jalan masuk
        t.poli("rumput", [(x0, 62), (x1, 62), (x1, 83), (x0, 83)])
    t.bangun(2500)
    for x, w, l, c, nama, garis in ((6, 13, 2, "krem", "本屋", "#2f6a8a"), (24, 13, 2, "dindingputih", "定食", "#c8402f"), (73, 13, 2, "salem", "喫茶", "#d9822b"), (90, 13, 2, "krem", "文具", "#2f7d5b")):
        ruko(x, 17, w, l, c, (), nama, garis)
    for x, y in ((1, 24), (15, 20), (33, 18), (39, 14), (62, 14), (66, 19), (81.5, 20), (98, 20), (3, 33), (28, 30), (38, 27), (60, 30), (74, 26)):
        b.pohon(x, y, pohon_musim("sakura" if int(x) % 3 else "ginkgo"), 1.25)
    # gedung 10, 5, 3, 1: deretan belakang
    for a in ((97, 40, 13, 9, 5, 2.2, "krembata", "10号館"), (15.5, 45, 22, 10, 5, 2.2, "krembata", "5号館"), (33.6, 47, 14, 9, 7, 2.1, "krempucat", "3号館"), (65, 46, 13, 9, 7, 2.1, "krempucat", "1号館")):
        gedung_kampus(*a)[0].selesai()
    # gedung 2: menara 16 lantai, pintu masuk sekolah
    g, H = gedung_kampus(50, 50, 20, 10, 16, 1.85, "batupucat", "2号館", 3.2, False)
    g.kotak("terang", 0, -.12, H - 3, 18.6, .2, 2.3)   # aula langit di puncak
    g.kotak("biru", 0, -.75, 7.2, 15.4, .3, 2.6), g.tulis("SHIROSE NIHONGO", 0, -.95, 8.5, 1.5, "nasi")
    g.kotak("dakterang", 0, -2, 5.2, 13, 4.4, .5)
    for a in (-5.8, 5.8):
        g.tiang("dakterang", a, -3.7, 0, .4, 5.2)
    g.kotak("karet", 0, -.35, .35, 9, .25, 4.6)
    for a in (-3.3, -1.1, 1.1, 3.3):
        g.kotak("terang", a, -.5, .55, 1.95, .1, 4.1)
    g.selesai()
    # gedung 8: balok batu raksasa dengan lubang kotak dan kotak kaca di atasnya
    g = G(82, 56, kelas="solid")
    w, d, h, lw, lh = 27, 11, 20, 11, 13
    for a in (-1, 1):
        g.kotak("batupucat", a * (w + lw) / 4, d / 2, 0, (w - lw) / 2, d, h)
    g.kotak("batupucat", 0, d / 2, lh + 3.4, lw, d, h - lh - 3.4)
    g.kotak("kacabening", 0, d / 2 - .25, lh, lw, d, 3.4), g.kotak("terang", 0, d / 2 + .6, lh + .3, lw - .4, d - 1, 2.7)
    for a in np.linspace(-lw / 2 + .2, lw / 2 - .2, 11):
        g.kotak("hijautoko", a, -.3, lh, .12, .12, 3.4)
    g.kotak("karet", 0, 6.2, 0, lw, .4, lh)   # dinding kaca gelap di dalam lubang
    for l in range(6):
        g.kotak("kaca", 0, 5.9, .8 + l * 2.05, lw - .6, .2, 1.3)
    for a in np.linspace(-lw / 2 + .6, lw / 2 - .6, 7):
        g.kotak("dakabu", a, 5.75, 0, .2, .2, lh)
    for z in np.arange(1.6, h, 1.6):   # nat batu
        for a in (-1, 1):
            g.kotak("dindingabu", a * (w + lw) / 4, -.02, z, (w - lw) / 2, .06, .07)
    g.tulis("SHIROSE", -w / 2 + 4.2, -.1, h - 2, 1.5, "biru"), g.tulis("8号館", w / 2 - 3.4, -.1, 2.6, 1.1, "biru")
    atap_datar(g, w, d, h)
    g.selesai()
    # gedung 6 (kantin) dan 4 di sisi selatan
    g, H = gedung_kampus(13, 82, 25, 11, 5, 2, "krembata", "6号館")
    for i in range(12):
        g.kotak("tomat" if i % 2 else "nasi", 4.2 + i * .65, -.9, 3.4, .65, 1.8, .25)
    g.kotak("kayutua", 7.8, -.6, 4.2, 5, .2, 1.5), g.tulis("学生食堂", 7.8, -.75, 4.95, 1.1, "nasi")
    g.selesai()
    gedung_kampus(88.5, 82, 23, 8, 6, 2, "krempucat", "4号館")[0].selesai()
    # pagar putih + papan nama di gerbang selatan
    for x0, x1 in ((-2, 43), (57, 102)):
        (X0, Y0), (X1, _) = dunia(x0, 87), dunia(x1, 87)
        g = rakit.G(50, 50)
        for a in np.arange(X0, X1, .9):
            g.kotak("nasi", a, Y0, 0, .3, .2, 2.6)
        for z in (.7, 2):
            g.kotak("nasi", (X0 + X1) / 2, Y0 + .1, z, X1 - X0, .15, .2)
        g.selesai()
    for x, tx in ((41.4, "シロセ大学"), (58.6, "白山キャンパス")):
        g = G(x, 87.6, kelas="occ", jari=(2.3, .9))
        g.kotak("batumuda", 0, .5, 0, 6.6, 1.2, 3), g.kotak("dakabu", 0, .5, 3, 6.9, 1.5, .25), g.kotak("karet", 0, -.14, .8, 6, .1, 1.5), g.tulis(tx, 0, -.24, 1.55, .82 if len(tx) > 5 else 1.05, "nasi")
        g.selesai()
    # halaman tengah
    for y in (67, 75, 83):
        for x in (42.8, 57.2):
            b.pohon(x, y, pohon_musim("sakura" if y != 75 else "ginkgo"), 1.1)
    for x, y, q in ((72, 62, 1.15), (77.5, 65, 1), (92, 60.5, 1.1), (98, 63, 1.05), (27, 58, 1)):
        b.matsu(x, y, q)
    g = G(33, 68, kelas="occ", jari=(1.6, 1.2))   # patung pendiri: sosok umum berjubah, bukan orang tertentu
    g.kotak("batu", 0, 1, 0, 3.4, 2.8, .5), g.kotak("batumuda", 0, 1, .5, 2.4, 2, 2.6), g.kotak("besi", 0, -.05, 1.2, 1.3, .1, .8)
    g.tiang("besi", 0, 1, 3.1, .85, 2.7, .55, 12), g.gumpal("besi", 0, 1, 5.8, .75, .8, .03, 9), g.gumpal("besi", 0, 1, 6.8, .46, 1.1, .02, 9)
    g.tabung("besi", [(-.7, 1, 5.7), (-1, .5, 4.8), (-.3, .3, 4.6)], .2, 7), g.kotak("besi", 0, .15, 4.4, .9, .2, .7)
    g.selesai()
    for x, y in ((66, 72), (71, 80), (31, 80)):
        b.payung(x, y)
    for x, y in ((49, 60), (66, 63), (36, 58)):
        b.bangku(x, y, 0)
    mesin_minum(26.4, 74, "biru"), mesin_minum(26.4, 77.5, "tomat")
    papan_lipat(61.5, 61, ("学", "校"))
    for x in (68, 71, 74):
        sepeda(x, 86, ("biru", "tomat", "kuningcat")[int(x) % 3])
    halte(25, 91.4, .8)
    b.semak(37.5, 86, .9, "azalea"), b.semak(62.6, 86, .9, "azalea"), b.semak(3, 58, 1, "azalea"), b.semak(8, 57, 1, "azalea")
    lampu_taman(((47, 65), (53, 65), (47, 82), (53, 82), (36, 74), (64, 78), (77, 73), (12, 90), (40, 90.5), (70, 90.5), (90, 90.5), (24, 57)))
    X, Y = rakit.dunia(82, 58)
    rakit.LAMPU.append((X, Y, 9, 1700, (1, .8, .55)))
    X, Y = rakit.dunia(50, 53)
    rakit.LAMPU.append((X, Y, 6, 1500, (1, .8, .55)))
    SKALA = 1.0


def ueno():
    """Taman Ueno + Kolam Shinobazu: teratai, perahu angsa, balai Benten di pulau, patung, warung, halte bus"""
    global SKALA
    SKALA = 1.7
    bahan_kota()
    t = Tanah("rumput")
    t.elips("air", 36, 46, 36, 23)
    t.jalan("ubin", [(-4, 82), (18, 80), (38, 79.5), (58, 80), (78, 82), (104, 83)], 6)
    t.jalan("ubin", [(80, 82), (82, 68), (82, 52), (79, 36), (70, 24), (54, 17), (34, 15), (12, 19), (-4, 25)], 4.6)
    t.jalan("ubin", [(82, 56), (92, 55)], 5)
    t.poli("ubin", [(84, 43), (101, 43), (101, 60), (84, 60)])
    t.poli("aspal", [(-2, 92), (102, 92), (102, 103), (-2, 103)]), t.poli("trotoar", [(-2, 87.5), (102, 87.5), (102, 92), (-2, 92)])
    garis_putus(t, [(-2, 97.5), (102, 97.5)])
    t.bangun(5000)
    # balai Benten: bangunan segi delapan beratap hijau di pulau
    g = G(38, 42, kelas="lantai")
    g.gumpal("daun", 0, 1, -1.7, 8.4, .24, .04, 16)
    g.selesai()
    g = G(38, 43, 0, 1.25, "occ", (6.4, 4.6))
    g.tiang("batumuda", 0, 2.6, 0, 4.3, .7, n=8), g.tiang("putih", 0, 2.6, .7, 3.1, 4, n=8)
    for i in range(8):
        a = math.pi / 8 + i * math.pi / 4
        g.tiang("merah", math.cos(a) * 3.2, 2.6 + math.sin(a) * 3.2, .7, .2, 4.1), g.tabung("merah", [(math.cos(a) * 3.9, 2.6 + math.sin(a) * 3.9, 1.6), (math.cos(a + math.pi / 4) * 3.9, 2.6 + math.sin(a + math.pi / 4) * 3.9, 1.6)] if i not in (4, 5, 6) else [(math.cos(a) * 3.9, 2.6 + math.sin(a) * 3.9, .7), (math.cos(a) * 3.9, 2.6 + math.sin(a) * 3.9, 1.7)], .1)
    g.kotak("shoji", 0, -.32, .9, 1.9, .1, 2.9)
    for a in (-.95, 0, .95):
        g.kotak("merah", a, -.4, .9, .12, .1, 2.9)
    g.kotak("kayutua", 0, -.75, 4, 2.4, .14, .9), g.tulis("弁天堂", 0, -.86, 4.45, .62, "emas")
    g.tiang("nok", 0, 2.6, 4.6, 5.2, .22, n=8), g.tiang("hijautoko", 0, 2.6, 4.8, 5.1, 2.1, 1.7, 8), g.tiang("hijautoko", 0, 2.6, 6.9, 1.7, 1.5, .3, 8), g.gumpal("emas", 0, 2.6, 8.8, .5, 1.2, 0, 8)
    g.selesai()
    b.jembatan(38, 73.5, 8, 34, 2)
    b.torii(38, 80, 1.1)
    for x in (30.5, 45.5):
        b.lentera(x, 82, 1.1)
    g = G(20, 52, kelas="hias")   # hamparan teratai
    for _ in range(95):
        x, y = rng.uniform(-10, 12), rng.uniform(-9, 9)
        if (x / 12) ** 2 + (y / 9) ** 2 > 1:
            continue
        r = rng.uniform(.5, 1)
        g.tiang("daun", x, y, rng.uniform(-.36, -.2), r, .06, n=14)
        if rng.random() < .3 and MUSIM_BUNGA():
            g.gumpal("sakura", x, y, .1, .36, .9, .2, 7)
    g.selesai()
    for x, y, m in ((55, 42, "nasi"), (62, 52, "sakura"), (52, 58, "kuningcat")):   # perahu angsa
        g = G(x, y, 0, 1.05, "hias")
        g.gumpal("nasi", 0, 0, .1, 1.9, .5, .03, 14), g.kotak(m, .2, 0, .8, 1.7, 1.5, .3), g.kotak(m, .3, 0, 2.5, 2, 1.8, .16)
        for p in (-.6, 1.1):
            for q in (-.7, .7):
                g.tiang("logam", p, q, 1, .06, 1.5)
        g.tabung("nasi", [(-1.6, 0, .6), (-2.1, 0, 1.6), (-1.8, 0, 2.5), (-2.2, 0, 2.9)], [.42, .28, .24, .32], 9)
        g.tiang("jingga", -2.65, 0, 2.7, .16, .24, .05, 8), g.gumpal("karet", -2.3, -.28, 3, .07, 1, 0, 5)
        g.selesai()
    g = G(66.5, 66, kelas="occ", jari=(4.4, 2))   # dermaga sewa perahu
    g.kotak("kayumuda", -1.4, 1.5, .1, 9, 4, .3)
    for a in (-5.4, -1.4, 2.6):
        g.tiang("kayutua", a, -.3, -.8, .2, 1.9)
    g.kotak("krem", 1, 2.4, .4, 4.4, 2.4, 3.2), g.kotak("karet", 1, 1.15, 1.6, 3, .1, 1.2), g.kotak("tomat", 1, 2, 3.6, 5.2, 3.8, .3), g.kotak("nasi", 1, .05, 3, 3.6, .1, .8), g.tulis("貸ボート", 1, -.05, 3.4, .68, "biru")
    g.selesai()
    # alun-alun patung: samurai berjalan bersama anjingnya
    g = G(92, 51, 0, 1.15, "occ", (3.2, 2.2))
    g.kotak("batu", 0, 1.8, 0, 4.6, 3.6, .7), g.kotak("batumuda", 0, 1.8, .7, 3.4, 2.6, 2.8), g.kotak("besi", 0, .45, 1.6, 1.6, .1, .8)
    g.tiang("besi", -.4, 1.8, 3.5, .75, 1.7, .5, 10), g.gumpal("besi", -.4, 1.8, 5.8, .8, 1.15, .04, 9), g.gumpal("besi", -.4, 1.7, 7.1, .46, 1.1, .02, 9)
    g.tabung("besi", [(-1.1, 1.7, 6.1), (-1.5, 1.3, 5.2), (-1, 1, 4.8)], .2, 7), g.tabung("besi", [(.3, 1.7, 6.1), (.8, 1.3, 5.3), (.7, 1, 4.6)], .2, 7), g.tabung("besi", [(.1, 1.2, 4.9), (1.1, 2, 3.9)], .08, 5)
    g.gumpal("besi", 1.1, 1.3, 4.1, .42, .8, .02, 8), g.gumpal("besi", 1.5, 1.2, 4.5, .26, 1, .02, 7), g.tiang("besi", 1.1, 1.3, 3.5, .3, .5)
    g.selesai()
    b.kios(66, 90, "#c8402f", "sayur"), b.kios(78, 90, "#2f6a8a", "buah")
    halte(18, 90, .8), papan_lipat(27, 90, ("上野",))
    b.nobori(72, 88, "#c8402f", "だんご"), b.nobori(60, 88, "#2f7d5b", "お茶")
    # kota di seberang taman
    for x, w, l, c, nama, garis in ((10, 15, 3, "krempucat", "ホテル", "#2f4a8a"), (27, 13, 2, "dindingputih", "喫茶", "#d9822b"), (62, 13, 3, "bata", "博物館", "#5a4a9c"), (80, 15, 3, "dindingputih", "上野駅", "#c8402f")):
        ruko(x, 11.5, w * .8, l, c, (), nama, garis)
    for x, y, m, q in ((4, 32, "sakura", 1.35), (45, 14, "sakura", 1.3), (92, 21, "sakura", 1.5), (72, 33, "sakura", 1.2), (88, 33, "sakura", 1.45), (97, 37, "ginkgo", 1.3), (74, 55, "sakura", 1.2), (75, 74, "sakura", 1.25), (90, 73, "sakura", 1.45),
                       (97, 66, "momiji", 1.2), (4, 70, "sakura", 1.4), (17, 74, "sakura", 1.3), (55, 75, "sakura", 1.25), (8, 88, "momiji", 1.15), (50, 90, "sakura", 1.2), (93, 90, "sakura", 1.25)):
        b.pohon(x, y, pohon_musim(m), q)
    b.matsu(30, 37, .8), b.matsu(47, 38, .75)
    for x, y in ((24, 77), (64, 77.5), (86, 62), (98, 62)):
        b.bangku(x, y, 0)
    for a in np.linspace(.12, 2 * math.pi, 34):   # batu tepi kolam, kecuali di jembatan dan dermaga
        x, y = 36 + math.cos(a) * 36.4, 46 + math.sin(a) * 23.6
        if 31 < x < 45 and y > 60 or x > 60 and y > 58:
            continue
        b.batu(x, y, .75)
    lampu_taman(((12, 84), (33, 86), (52, 84.5), (70, 78), (85, 79), (78, 62), (78.5, 45), (74, 28), (50, 21), (22, 21)))
    for x, y, z, p in ((38, 47, 8, 1900), (66, 92, 7, 1000), (78, 92, 7, 1000), (92, 55, 8, 900)):
        X, Y = rakit.dunia(x, y)
        rakit.LAMPU.append((X, Y, z, p, (1, .72, .42)))
    SKALA = 1.0


def MUSIM_BUNGA():
    """teratai mekar di musim panas; angka acak tetap diambil supaya tata letak sama di semua musim"""
    return rakit.MUSIM == "panas"


MX, MY, MU = 35.0, 189.0, 1.72   # meter di tepi kiri/atas peta, meter per persen-x
FL = 3.4                         # tinggi satu lantai


def ps(x, y):
    """meter -> persen peta (skala sama ke dua arah)"""
    return (x - MX) / MU, (y - MY) / (MU * .875)


# garis tengah jalan asli (meter)
DANGOZAKA = [(-20, 297), (21, 291), (25, 290), (70, 284), (99, 279), (112, 277), (132, 275), (149, 274), (180, 272), (207, 271), (222, 272), (250, 287)]
JALAN_UTARA = [(132, 275), (131, 264), (124, 251), (113, 230), (106, 216), (102, 198), (95, 158)]
JALAN_SELATAN = [(122, 278), (121, 284), (97, 327), (72, 372)]
GANG = [[(12, 210), (46, 206), (100, 199)], [(69, 281), (66, 255), (110, 232)], [(192, 274), (174, 324), (160, 372)], [(205, 274), (192, 330), (180, 372)],
        [(12, 210), (20, 285)], [(144, 307), (174, 323)], [(85, 286), (86, 305)], [(100, 327), (129, 343), (165, 354), (230, 377)], [(54, 228), (54, 206)]]
# nama tempat: (x, y meter, tulisan, warna papan, lantai, di atap?)
# bangunan yang dibentuk dari tapak aslinya: (x, y meter, tulisan, warna papan, lantai, papan di atap?)
TEMPAT = [(169, 249, "SHIROSE HOUSE", "hijautoko", 7, False)]


def gedung(titik, luas, n, tempat=None, id_=None):
    """satu bangunan dari tapak aslinya: dinding, jendela per lantai, balkon, atap genteng atau datar"""
    P = np.array([dunia(*ps(*q))[:2] for q in titik])
    if sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P))) < 0:
        P = P[::-1]
    # persegi pembungkus terkecil -> arah bangunan
    terbaik = None
    for a, c in zip(P, np.roll(P, -1, 0)):
        t = math.atan2(*(c - a)[::-1])
        R = np.array([[math.cos(t), math.sin(t)], [-math.sin(t), math.cos(t)]])
        q = P @ R.T
        L = q.max(0) - q.min(0)
        if terbaik is None or L[0] * L[1] < terbaik[0]:
            terbaik = (L[0] * L[1], t, L, (q.max(0) + q.min(0)) / 2 @ R)
    isi, t, L, tengah = terbaik
    if L[0] < L[1]:
        t, L = t + math.pi / 2, L[::-1]
    t = (t + math.pi / 2) % math.pi - math.pi / 2
    g = rakit.G(*rakit.persen((*tengah, 0)), math.degrees(t))
    if id_:   # rumah biasa berbagi id (batas 255 benda per peta)
        rakit.GRUP.pop()
        g.id = id_
    R = np.array([[math.cos(t), math.sin(t)], [-math.sin(t), math.cos(t)]])
    Q = (P - tengah) @ R.T
    luas_q = abs(sum(Q[i - 1][0] * Q[i][1] - Q[i][0] * Q[i - 1][1] for i in range(len(Q)))) / 2
    miring = luas < 150 and luas_q / isi > .8 and not (tempat and tempat[5]) and rng.random() < .72
    H = n * FL + .4
    dinding = ("dindingputih", "dindingputih", "krempucat", "dindingabu", "dindingputih", "cokelatmuda", "krempucat", "dindingabu", "dindinggelap", "bata")[int(rng.integers(10))]
    asrama_ = bool(tempat) and tempat[2] == "SHIROSE HOUSE"
    if asrama_:   # bata merah seperti aslinya
        dinding = "batamerah"
    m = len(Q)
    g.mesh(dinding, [(*q, 0) for q in Q] + [(*q, H) for q in Q], [(i, (i + 1) % m, (i + 1) % m + m, i + m) for i in range(m)] + [tuple(range(m, 2 * m))])
    gorden = ("#e8a03c", "#fff3da", "#9fd6c6", "#d98f7a")
    depan = None
    for i in range(m):
        a, c = Q[i], Q[(i + 1) % m]
        v = c - a
        l = np.linalg.norm(v)
        rot = math.atan2(v[1], v[0])
        if l < 1.6 or math.cos(rot + t) < .3:   # hanya dinding yang terlihat kamera (menghadap selatan)
            continue
        e, o = v / l, np.array([v[1], -v[0]]) / l

        def k(m_, u, z, w, h, luar=.08, tebal=.16):
            g.kotak(m_, *(a + e * u + o * luar), z, w, tebal, h, rot=rot)
        if depan is None or l > depan[0]:
            depan = (l, k)
        nj = max(1, int(l / 3.1))
        balkon = luas > 90 and n > 1 and l > 6 and not asrama_
        for lt in range(n):
            z = lt * FL + .4
            if lt:
                k("siar" if asrama_ else "putih", l / 2, z - .25, l, .12, .05, .12)
            for j in range(nj):
                u = (j + .5) * l / nj
                w = min(2, l / nj - .7)
                if w < .6:
                    continue
                if lt == 0 and j == nj // 2:   # pintu
                    k("kayutua", u, .1, 1.7, 2.7, .1, .14), k(("hijautoko", "kayu", "magenta", "biru")[int(rng.integers(4))], u, .1, 1.35, 2.5, .16, .16)
                    k("batumuda", u, 0, 2, .18, .5, 1), k("kayu", u, 2.95, 2.2, .14, .5, 1)
                    continue
                k("putih", u, z + .75, w + .35, 1.85, .08, .16), k("terang" if rng.random() < .28 else "kaca", u, z + .9, w, 1.55, .15, .12)
                if rng.random() < .55:
                    c_ = kain(gorden[int(rng.integers(4))])
                    for s_ in (-1, 1):
                        k(c_, u + s_ * w * .36, z + .92, w * .26, 1.5, .22, .05)
                k("putih", u, z + .9, .1, 1.55, .24, .06)
                if lt and balkon:
                    k("putih", u, z - .1, l / nj - .25, .16, .75, 1.4)
                    k(("putih", "logam", "kayumuda")[int(luas) % 3], u, z + .05, l / nj - .3, .95, 1.42, .1)
                    if rng.random() < .3:
                        k(kain(("#e4573d", "#4f8fc4", "#f0b83a", "#3e9c86", "#fff6e6")[int(rng.integers(5))]), u, z + .15, w * .7, 1.05, 1.52, .16)
                elif rng.random() < .22:   # unit AC dinding
                    k("logam", u + w * .2, z + .1, .95, .6, .4, .5)
        for _ in range(int(l / 5)):   # pot di depan rumah
            u = rng.uniform(.6, l - .6)
            q = a + e * u + o * .75
            g.tiang("gerabah", *q, 0, .22, .45, .28, 7)
            g.gumpal("daun", *q, .75, .38, 1, .2, 5)
    if miring:
        W, D = L + 1.1
        warna = ("gentergelap", "genterabu", "genterabu", "genterterang", "gentergelap", "gentercokelat")[int(rng.integers(6))]
        g.atap("pelana" if rng.random() < .6 else "limas", W, D, min(3.2, D * .27), H, m=warna, nok=warna, rusuk=.7, naik=0, lekuk=0, tebal=.22)
    else:
        p = [(*(q * (1 - .5 / max(.6, np.linalg.norm(q)))), H + .05) for q in Q]
        for i in range(m):
            a, c = Q[i], Q[(i + 1) % m]
            g.kotak("putih", *((a + c) / 2), H - .1, np.linalg.norm(c - a) + .3, .32, .7, rot=math.atan2(*(c - a)[::-1]))
        g.mesh("atapkebun" if tempat and tempat[2] in ("SHIROSE HOUSE", "図書館") else "dakhijau" if tempat and tempat[2] == "保育園" else ("dakabu", "dakterang", "abu", "dakabu")[int(luas) % 4], p, [tuple(range(m))])
        # isi atap: tangki, AC, rumah tangga; hanya di titik yang benar-benar di dalam tapak
        dalam = lambda x, y: sum(((Q[i][1] > y) != (Q[i - 1][1] > y)) and x < (Q[i - 1][0] - Q[i][0]) * (y - Q[i][1]) / (Q[i - 1][1] - Q[i][1]) + Q[i][0] for i in range(m)) % 2
        muat = lambda x, y, r: all(dalam(x + i, y + j) for i in (-r, r) for j in (-r, r))
        for j in range(int(min(9, luas / 45)) + 1):
            x, y = rng.uniform(-L[0] / 2, L[0] / 2), rng.uniform(-L[1] / 2, L[1] / 2)
            if j == 0 and luas > 160 and muat(x, y, 1.9):
                g.tiang("logam", x, y, H + .1, 1.1, 1.8, n=14), g.tiang("biru", x, y, H + 1.9, 1.15, .3, .5, 14)
            elif muat(x, y, .9):
                g.kotak("putih", x, y, H + .1, 1.3, .9, 1), cakram(g, "karet", x - .2, y - .46, H + .6, .36, .05, 10)
    if tempat:   # papan nama selalu menghadap kamera
        _, _, teks, papan, _, atas = tempat
        uk = 2 if atas else 1.7
        w = sum(.56 if ord(c) < 256 else 1.02 for c in teks) * uk + 1.2
        if atas:   # pintu aslinya menghadap utara: papan di atap
            x, y, z = *tengah, H + .9
        else:
            q = min(((a + c) / 2 for a, c in zip(P, np.roll(P, -1, 0)) if c[0] - a[0] > 2), key=lambda q: q[1])
            x, y, z = q[0], q[1] - .9, FL - .1
        h = rakit.G(*rakit.persen((x, y, 0)))
        rakit.GRUP.pop()
        h.id = g.id
        for a in (-w / 2 + .4, w / 2 - .4):
            h.tiang("logam", a, .1, H if atas else 0, .13, z - (H if atas else 0) + .3, n=8)
        h.kotak(papan, 0, 0, z, w, .3, uk + .9)
        if papan == "tanda":
            h.kotak("hijautoko", 0, 0, z - .3, w, .36, .4)
            h.kotak("jingga", 0, 0, z + uk + .8, w, .36, .35)
        h.tulis(teks, 0, -.25, z + (uk + .9) / 2, uk, "hijautoko" if papan == "tanda" else "neon" if teks.startswith("BAR") else "putih")
        h.selesai()
    g.selesai()
    return g


def pohon_musim(m):
    if m not in ("sakura", "momiji", "ginkgo"):   # pohon hijau biasa
        return "daunbeku" if rakit.MUSIM == "dingin" else m
    i = ("sakura", "momiji", "ginkgo").index(m)
    return {"semi": ("sakura", "sakura", "sakuram"), "panas": ("daunzamrud", "daun", "daunzamrud"), "gugur": ("momiji", "momijitua", "ginkgo"), "dingin": ("daunbeku", "daunbeku", "daunbeku")}.get(rakit.MUSIM, ("sakura", "momiji", "ginkgo"))[i]


# petak kosong tanpa bangunan (meter): rumpun pohon mengikuti musim, seperti panduan 4 musim
RUMPUN = [[(108, 188), (124, 188), (124, 209), (112, 209)], [(142, 188), (182, 188), (182, 197), (170, 205), (150, 214), (142, 208)], [(196, 188), (210, 188), (210, 212), (196, 212)], [(34, 188), (92, 188), (92, 196), (34, 200)],
          [(180, 314), (187, 311), (178, 342), (171, 342)], [(200, 312), (210, 308), (210, 342), (191, 342)], [(103, 331), (136, 334), (136, 342), (99, 342)]]


def lampu(x, y, z, daya, warna=(1, .68, .36)):
    """sumber cahaya malam di titik meter"""
    a, c = dunia(*ps(x, y))[:2]
    rakit.LAMPU.append((a, c, z, daya, warna))


def garis_putus(t, titik, panjang=1.6, jeda=1.6, lebar=.1):
    """garis tengah putus-putus mengikuti jalan (persen)"""
    for a, c in zip(titik, titik[1:]):
        a, c = np.array(a, float), np.array(c, float)
        v = (c - a) * [1.6, 1.4]
        L = np.linalg.norm(v)
        n = np.array([-v[1], v[0]]) / L * lebar / [1, .875]
        for d in np.arange(0, L - 1, (panjang + jeda) * 1.6):
            A, B = a + (c - a) * d / L, a + (c - a) * min(L, d + panjang * 1.6) / L
            t.poli("marka", [tuple(A - n), tuple(B - n), tuple(B + n), tuple(A + n)])


def sendagi():
    """perempatan atas Dangozaka: tiap bangunan berdiri di tapak aslinya"""
    import json
    import os
    global SKALA
    SKALA = 1.0
    bahan_kota()
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sendagi-gedung.json")) as f:
        data = json.load(f)["gedung"]
    t = Tanah("beton")
    ke = lambda q: [ps(*p) for p in q]
    for q, l in ((DANGOZAKA, 15.5), (JALAN_UTARA, 11.5), (JALAN_SELATAN, 9)):
        t.jalan("ubin", ke(q), l / MU)
    for q in GANG:
        t.jalan("aspal", ke(q), 4.4 / MU)
    for q, l in ((DANGOZAKA, 10.5), (JALAN_UTARA, 7.6), (JALAN_SELATAN, 6)):
        t.jalan("aspal", ke(q), l / MU)
    garis_putus(t, ke(DANGOZAKA[2:6])), garis_putus(t, ke(DANGOZAKA[7:])), garis_putus(t, ke([(130, 262), *JALAN_UTARA[2:]]))
    for i in range(7):   # zebra cross
        x, y = ps(126.4 + i * 1.5, 263.5)
        t.poli("marka", [(x, y), (x + .5, y), (x + .5, y + 2), (x, y + 2)])
        x, y = ps(141, 269.6 + i * 1.45)
        t.poli("marka", [(x, y), (x + 1.9, y), (x + 1.9, y + .55), (x, y + .55)])
    for i in range(5):
        x, y = ps(114.6 + i * 1.5, 286)
        t.poli("marka", [(x, y), (x + .5, y), (x + .5, y + 1.7), (x, y + 1.7)])
    for q in ([(36, 262), (64, 258), (67, 277), (36, 281)], [(72, 257), (112, 236), (128, 262), (127, 270), (74, 276)], [(36, 214), (97, 205), (108, 228), (68, 249), (60, 249)], [(36, 302), (106, 299), (92, 326), (36, 330)],
              [(128, 246), (207, 246), (207, 266), (136, 268)], [(118, 206), (207, 200), (207, 246), (128, 246)], [(127, 284), (186, 280), (172, 317), (145, 303), (118, 300)], [(116, 304), (140, 306), (168, 322), (162, 344), (104, 324)]):
        t.poli("trotoar", [ps(*p) for p in q])
    for x0, x1, y0, y1, n in ((112, 138, 309, 323, 5), (74, 92, 206, 218, 4)):   # parkir koin
        t.poli("aspal", [ps(x0, y0), ps(x1, y0), ps(x1, y1), ps(x0, y1)])
        for i in range(n + 1):
            x = x0 + 1 + i * (x1 - x0 - 2) / n
            t.poli("marka", [ps(x - .12, y0 + 1), ps(x + .12, y0 + 1), ps(x + .12, y1 - 3), ps(x - .12, y1 - 3)])
    for q in RUMPUN:
        t.poli("rumput", [ps(*p) for p in q])
    t.bangun(0)
    pusat = [np.mean(q, 0) for _, q in data]
    milik = {}
    for n in TEMPAT:
        milik[min(range(len(data)), key=lambda i: math.dist(pusat[i], n[:2]))] = n
    for i, n in milik.items():
        gedung(data[i][1], data[i][0], n[4], n)
    # bangunan berfungsi lain: urutan dan sisi jalan sesuai lokasi asli
    bar(*ps(198, 262.6), .95)
    konbini(*ps(70.6, 314.5), 0, .68)   # gang di kiri (ke halte) dan kanan (jalan raya - lapak): karakter tidak perlu memutar
    klinik(*ps(92.4, 314.5), .72)
    # toko-toko pengisi: karangan, bukan bangunan asli
    for x, y, w, l, c, isi, nama, garis in (
            (51, 273.4, 13, 2, "dindingputih", (), "くすり", "#2f7d5b"), (82, 270.6, 13, 2, "krempucat", ("biru", "tomat"), "学院", "#2f6a8a"), (97.5, 268.8, 12, 3, "bata", (), "ラーメン", "#c8402f"),
            (113, 266.4, 12, 2, "dindingputih", (), "服屋", "#3f9cc4"), (47, 246, 14, 2, "salem", (), "銭湯", "#5a4a9c"), (63, 228, 13, 2, "krempucat", ("jingga", "daun"), "八百屋", "#4a9a4e"),
            (137, 241, 12, 2, "salem", (), "美容室", "#d9822b"), (131, 217, 12, 3, "dindingputih", (), "図書館", "#2f6a8a"), (199, 236, 15, 3, "krempucat", (), "花見荘", "#c8402f"),
            (132, 303, 13, 2, "krempucat", ("anyam",), "カフェ", "#d9822b"), (149, 302.4, 12, 2, "salem", (), "ケーキ", "#e07aa0"), (166, 301.4, 13, 2, "dindingputih", ("magenta", "kuningcat", "daun"), "花屋", "#4a9a4e"),
            (190.6, 301, 8, 2, "bata", (), "寿司", "#2f4a8a"), (150, 337, 13, 2, "krempucat", (), "塾", "#5a4a9c")):
        ruko(*ps(x, y), w, l, c, isi, nama, garis)
        lampu(x, y + 3.6, 4.5, 420)
    lampu(70.6, 319, 4.5, 900, (1, .8, .56)), lampu(62, 318.6, 4.5, 500, (1, .8, .56)), lampu(92.4, 318.6, 4.5, 500, (1, .82, .6)), lampu(198, 266.6, 4.5, 700, (1, .5, .55)), lampu(150, 265, 4, 600), lampu(170, 265, 4, 500), lampu(44.6, 301, 4, 400, (1, .8, .56))
    g = G(*ps(88, 236), 0, .9)   # kuil Inari kecil
    g.kotak("batumuda", 0, 2, 0, 6.6, 5, .6), g.kotak("merah", 0, 2.4, .6, 4.4, 3.4, 3.8), g.kotak("shoji", 0, .65, 1.2, 2, .1, 2.6)
    g.atap("irimoya", 7.4, 6.4, 2.5, 4.5, y=2, naik=.5, tebal=.3, rusuk=.6, nok="merah")
    g.selesai()
    b.torii(*ps(88, 242), .6)
    for x, y in ((82.6, 241), (93.4, 241)):
        b.lentera(*ps(x, y), .6)
    # pohon jalanan di petak trotoar
    for x, y, m in ((40, 279, "ginkgo"), (72, 249, "momiji"), (77, 238, "sakura"), (98, 236, "momiji"), (123, 268.5, "ginkgo"), (104.6, 208, "ginkgo"), (129, 246, "sakura"), (189.5, 263, "ginkgo"),
                    (41, 218, "sakura"), (56, 214, "momiji"), (110, 288.6, "ginkgo"), (131, 283, "ginkgo"), (160, 281, "ginkgo"), (180, 281, "sakura"), (106, 298, "momiji"), (178, 303, "momiji"),
                    (205, 303, "ginkgo"), (41, 318, "sakura"), (84, 336, "ginkgo"), (141, 312, "sakura"), (165, 336, "momiji"), (187, 330, "ginkgo"), (118, 337, "sakura")):
        X, Y = ps(x, y)
        g = G(X, Y, kelas="hias")
        g.kotak("kayutua", 0, 0, 0, 2.7, 2.7, .28), g.kotak("gentercokelat", 0, 0, .05, 2.3, 2.3, .3)
        g.selesai()
        b.pohon(X, Y, pohon_musim(m), .72)
    for q in RUMPUN:
        g = G(*ps(*np.mean(q, 0)))   # satu grup per rumpun
        rakit.ID_BERSAMA, P, ada = g.id, np.array(q, float), []
        for x, y in rng.uniform(np.min(q, 0), np.max(q, 0), (400, 2)):
            if all((c - a)[0] * (y - a[1]) > (c - a)[1] * (x - a[0]) for a, c in zip(P, np.roll(P, -1, 0))) and all(math.dist((x, y), a) > 5.4 for a in ada):
                ada.append((x, y))
                b.pohon(*ps(x, y), pohon_musim(("sakura", "momiji", "ginkgo")[int(rng.integers(3))]), rng.uniform(.62, .8))
        rakit.ID_BERSAMA = None
    for x, y in ((44, 325), (56, 328.6), (68, 328.6)):
        b.kios(*ps(x, y), ("#d5402e", "#2f67a8", "#f0b83a")[int(x) % 3], "buah" if x == 56 else "sayur", s=.62)
    for x, y, c, k in ((62, 329.4, "#d5402e", "祭り"), (89.6, 270, "#d5402e", "らーめん"), (156.6, 303.6, "#b8315f", "ケーキ"), (180.4, 268.4, "#2f67a8", "国際寮")):
        b.nobori(*ps(x, y), c, k)
    for x, y in ((64, 277), (105, 270.6), (134, 266), (156, 282.6), (194, 281), (101, 319), (124, 285), (170, 304.6), (56, 249), (76, 331)):
        bak_bunga(*ps(x, y))
    for x, y in ((58, 277.4), (100, 238.6), (141.4, 266.4), (174, 282), (92, 325), (147, 313)):
        b.bangku(*ps(x, y))
    lampu(80, 286, 2.4, 260), lampu(83, 286.5, 1.6, 160)   # lampu depan bus
    for x, y in ((62, 280), (90, 275), (121, 270.6), (136.5, 270), (186, 267.4), (119.6, 254), (108, 231), (99, 205), (156, 284), (128, 287), (101, 315), (84, 339), (190, 300), (60, 250), (112, 317)):
        lampu(x, y, 8, 520)
    # tembok beton rendah pembatas petak
    for a, c in (((36, 253), (60, 252)), ((74, 246), (80, 243.4)), ((112, 325), (138, 326))):
        a, c = np.array(dunia(*ps(*a))[:2]), np.array(dunia(*ps(*c))[:2])
        L = np.linalg.norm(c - a)
        q = (a + c) / 2
        g = rakit.G(*rakit.persen((*q, 0)), math.degrees(math.atan2(*(c - a)[::-1])))
        g.kotak("dakabu", 0, 0, 0, L, .4, 1.9), g.kotak("dakterang", 0, 0, 1.9, L, .6, .2)
        for k in np.arange(-L / 2 + 1, L / 2, 1.4):
            g.kotak("siar", k, -.21, .1, .05, .02, 1.75)
        g.selesai()
    for x, y in ((146, 262), (151, 262.4), (171, 262), (184, 262.6), (187, 262)):   # semak rendah di depan asrama
        g = G(*ps(x, y), kelas="occ", jari=(1, .6))
        g.kotak("dakabu", 0, 0, 0, 3.4, 1.4, .5)
        g.daun("daun", [(-1, 0, .8), (0, 0, .9), (1, 0, .8)], [.7, .75, .7], 420, .2)
        g.selesai()
    # kanopi lobi asrama, halte, kuil Inari, kendaraan, perabot jalan
    halte(*ps(44.6, 298), .95)
    for (x, y), c, a in ((ps(117, 235), "kuningcat", 117), (ps(107, 311), "biru", 60), (ps(117.6, 319), "biru", 90), (ps(127.2, 319), "putih", 90), (ps(80.6, 215), "tomat", 90)):
        mobil(x, y, c, a, .7)   # jalur jalan dibiarkan kosong: kendaraannya bergerak (js/dunia-kendaraan.js)
    SKALA = .72
    for x, y, c in ((156, 265.4, "biru"), (140, 258, "tomat"), (73.4, 272, "hijautoko"), (51.4, 314.5, "tomat"), (157.6, 301, "jingga"), (186, 265.6, "hijautoko")):
        mesin_minum(*ps(x, y), c)
    for x, y, c in ((160, 266, "tomat"), (163, 266, "biru"), (178.5, 266, "kuningcat"), (181, 266, "magenta"), (112, 266.6, "biru"), (100, 317, "hijautoko"), (134, 247, "tomat"), (104.6, 271, "magenta"), (141, 305, "kuningcat"), (118, 268.4, "tomat"), (42.6, 249, "biru")):
        sepeda(*ps(x, y), c)
    papan_lipat(*ps(193.4, 265), ("ビール", "600円"), True)
    kabel([tiang_listrik(*ps(x, y)) for x, y in ((34, 281.5), (62, 277.8), (90, 272.4), (121, 268), (136.5, 267.6), (186, 264.8), (212, 264.4))])
    kabel([tiang_listrik(*ps(x, y)) for x, y in ((126, 268), (119.6, 252), (108, 228), (99, 202))])
    kabel([tiang_listrik(*ps(x, y)) for x, y in ((128, 284.5), (156, 281.6), (186, 280.4), (212, 280))])
    kabel([tiang_listrik(*ps(x, y)) for x, y in ((116, 285), (101, 312), (84, 342))])
    for x, y in ((127, 268.6), (143, 282)):   # lampu lalu lintas
        g = G(*ps(x, y), kelas="occ", jari=(.4, .35))
        g.tiang("logam", 0, 0, 0, .2, 9)
        g.kotak("karet", 0, -.1, 8.2, 4, .6, 1.4)
        for a, c in ((-1.25, "hijautoko"), (0, "kuningcat"), (1.25, "tomat")):
            cakram(g, c, a, -.42, 8.9, .48, .12, 14)
        g.selesai()
    if rakit.SALJU:   # paling akhir: hiasan salju tidak menggeser acak & nomor id benda lain
        for x, y, r in ((68, 303, .8), (125, 283.6, .7), (142, 325, .8), (100, 246, .7)):
            g = G(*ps(x, y), kelas="hias")
            for k in range(4):
                g.gumpal("salju", rng.uniform(-1.6, 1.6) * r, rng.uniform(-.5, .5), 0, rng.uniform(.7, 1.2) * r, .55, .1, 9)
            g.selesai()
        for x, y in ((106, 283.4), (166, 266.4), (72, 335)):
            g = G(*ps(x, y), kelas="hias")
            g.gumpal("salju", 0, 0, .9, 1.25, .92, .03, 14), g.gumpal("salju", 0, 0, 2.7, .92, .95, .03, 14)
            g.tiang("tomat", 0, 0, 1.85, .95, .35, .9, 14), g.kotak("tomat", .5, -.85, 1, .35, .15, 1)
            for a in (-.3, .3):
                g.gumpal("karet", a, -.82, 2.95, .1, 1, 0, 5)
            g.tiang("jingga", 0, -.95, 2.65, .1, .22, .1, 6), g.tiang("biru", 0, 0, 3.4, .62, .75, .5, 12)
            g.selesai()
