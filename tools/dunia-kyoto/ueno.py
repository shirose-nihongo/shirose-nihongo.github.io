"""Taman Ueno: susunan asli (kolam, jalan, letak tempat dari ueno-nyata.json, data (c) OpenStreetMap contributors),
hanya ikon yang dikenal orang, dibesarkan sedikit seperti peta wisata: Kolam Shinobazu + Bentendo, patung Saigo, Kiyomizu Kannon-do,
Museum Nasional, paus biru + D51, museum seni Barat, gerbang kebun binatang + panda, pagoda, Toshogu, Hanazono Inari, Stasiun Ueno 1932, gerbang Ameyoko."""
import json
import math
import os

import numpy as np

import benda as b
import rakit
import sendagi as kota
import shibuya as sb
import taman
from rakit import Tanah, bahan, dunia, rng
from sendagi import G, atap_datar, cakram, garis_putus, halte, pohon_musim, roda, ruko

pi = math.pi
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ueno-nyata.json")) as _f:
    NYATA = json.load(_f)


def bahan_ueno():
    taman.bahan_taman()
    for n, w in (("batukrem", "#e6d9bd"), ("batukremtua", "#c9b78f"), ("genterzaitun", "#5c5a50"), ("batacokelat", "#8a5a42"), ("beton", "#c4bfb4"), ("betontua", "#8f8a80"), ("kerikilhijau", "#93a08c"),
                 ("paus", "#3f6f9c"), ("pausperut", "#c3d6e2"), ("lok", "#2a2c31"), ("tembaga", "#5f9c86"), ("gajah", "#9aa0a8"), ("jerapah", "#e6b85a"), ("bintik", "#a5672e")):
        bahan(n, w, .82, .08)


def cahaya(x, y, z, daya, warna=(1, .72, .42)):
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y, z, daya, warna))


def papan(g, teks, x, y, z, uk, latar="kayutua", huruf="putih"):
    L = sum(.55 if ord(c) < 256 else 1.02 for c in teks) * uk + uk * .8
    g.kotak(latar, x, y, z, L, .25, uk * 1.45), g.tulis(teks, x, y - .16, z + uk * .73, uk, huruf)


def bukaan(g, xs, y, z, w, h, m="kaca", bingkai="batukremtua", palang=2):
    """deret jendela tinggi berbingkai batu"""
    for a in xs:
        g.kotak(bingkai, a, y, z - .15, w + .4, .2, h + .35), g.kotak(m, a, y - .08, z, w, .2, h)
        g.kotak(bingkai, a, y - .16, z, .1, .14, h)
        for q in range(1, palang + 1):
            g.kotak(bingkai, a, y - .16, z + h * q / (palang + 1), w, .14, .1)


# ---------------------------------------------------------------- ikon
def museum_nasional(x, y, s=1, yaw=0):
    """Honkan: tembok batu krem bergaya mahkota kekaisaran, atap genteng zaitun, serambi tengah beratap pelana"""
    g = G(x, y, yaw, s)
    g.kotak("batukremtua", 0, 5, 0, 33, 12.4, .8)
    for a, w, d, h in ((-10.7, 10, 8, 6), (10.7, 10, 8, 6), (0, 12.4, 10, 7.6)):
        yy = 5.4 if a else 5
        g.kotak("batukrem", a, yy, .8, w, d, h)
        g.kotak("batukremtua", a, yy, .8 + h * .5, w + .16, d + .16, .28), g.kotak("batukremtua", a, yy, .8 + h - .5, w + .5, d + .5, .5)
        g.atap("irimoya" if not a else "limas", w + (3.4 if not a else 2), d + 3, 4.6 if not a else 3, .8 + h, x=a, y=yy, m="genterzaitun", nok="genterzaitun", naik=.5, rusuk=.7, lekuk=.35, tebal=.4)
    for q in (-1, 1):
        bukaan(g, [q * (7.5 + i * 1.75) for i in range(5)], 1.35, 1.5, .95, 1.9), bukaan(g, [q * (7.5 + i * 1.75) for i in range(5)], 1.35, 4.4, .95, 1.7)
        bukaan(g, [q * 4.8], -.05, 1.6, 1.1, 2.2), bukaan(g, [q * 4.8], -.05, 4.9, 1.1, 2.2)
    bukaan(g, (-2.6, 0, 2.6), -.05, 5.5, 1.3, 2)
    # serambi masuk
    g.kotak("batukrem", 0, -1.4, .8, 7.4, 3, 4)
    for a in (-3.2, -1.25, 1.25, 3.2):
        g.kotak("batukremtua", a, -3, .8, .6, .5, 4)
    g.kotak("terang", 0, -2.95, .9, 2, .1, 3), g.kotak("kayutua", 0, -3.02, .9, .12, .1, 3), g.kotak("kaca", -2.2, -2.95, 1.1, 1.2, .1, 2.6), g.kotak("kaca", 2.2, -2.95, 1.1, 1.2, .1, 2.6)
    g.atap("pelana", 5.4, 9.4, 1.9, 4.8, x=0, y=-1.6, m="genterzaitun", nok="genterzaitun", putar=True, naik=.2, rusuk=.7, lekuk=.3, tebal=.35)
    for i in range(4):
        g.kotak("batumuda", 0, -3.8 - i * .6, 0, 7.6 + i * .5, .62, .8 - i * .2)
    g.selesai()
    cahaya(x, y + 2, 5, 1500)


def stasiun_ueno(x, y, s=1):
    """gedung utama Stasiun Ueno 1932: muka batu krem, deret jendela tinggi di tengah, jam, kanopi panjang"""
    g = G(x, y, 0, s)
    g.kotak("batumuda", 0, 5.5, 0, 31, 12, .4)
    g.kotak("batukrem", 0, 6, .4, 29, 10, 7.6), g.kotak("batukrem", 0, 5.4, .4, 15, 11, 10)
    atap_datar(g, 29, 11, 8), g.kotak("batukremtua", 0, 5.4, 10.4, 15.6, 11.6, .5), g.kotak("dakabu", 0, 5.4, 10.9, 14.6, 10.6, .15)
    for i in range(3):
        g.kotak("putih", -4 + i * 3.4, 6, 11, 2, 1.5, 1.1)
    bukaan(g, [(i - 2) * 2.35 for i in range(5)], -.15, 4.3, 1.6, 4.6, "terang", palang=4)
    for a in (-6.9, 6.9):
        g.kotak("batukremtua", a, -.2, .4, .7, .3, 10)
    for q in (-1, 1):
        for z in (4.4, 6.2):
            bukaan(g, [q * (8.7 + i * 1.85) for i in range(3)], .9, z, 1.1, 1.15, palang=0)
        g.kotak("terang", q * 11, .9, .6, 5.6, .2, 2.4)
    g.kotak("kacabiru", 0, -.15, .5, 12, .2, 2.7)
    for a in np.linspace(-6, 6, 9):
        g.kotak("logam", a, -.28, .4, .18, .18, 2.9)
    g.kotak("beton", 0, -1.6, 3.3, 27, 4, .45)
    for a in (-12.6, -8, 8, 12.6):
        g.tiang("beton", a, -3, .3, .25, 3)
    papan(g, "上野駅", 0, -3.75, 3.2, 1.7, "biru")
    cakram(g, "putih", 0, -.3, 9.65, .62), cakram(g, "hitam", 0, -.42, 9.65, .07, .04), g.kotak("hitam", 0, -.46, 9.65, .08, .05, .45), g.kotak("hitam", .16, -.46, 9.6, .36, .05, .08)
    g.selesai()
    cahaya(x, y + 2, 5, 1700)


def paus_biru(x, y, s=1):
    """patung paus biru Museum Sains: menukik, ekor terangkat"""
    g = G(x, y, 0, s, "occ", (3.4 * s, 1.5 * s))
    g.kotak("batu", 0, 1.6, 0, 11, 4, .5), g.kotak("daun", 0, 1.6, .45, 10, 3.2, .15)
    t = np.linspace(0, 1, 15)
    P = [(-5.6 + 10.2 * q, 1.6, 2 + 1.2 * q + 7.4 * q ** 2.6) for q in t]
    R = [max(.1, 1.75 * math.sin(pi * min(1, .1 + q * .9) ** .62) ** .75 * (1 - .35 * q)) for q in t]
    g.tabung("paus", P, R, 16)
    g.gumpal("paus", -5.35, 1.6, 2, 1.12, .82, 0, 10)
    g.tabung("pausperut", [(a, c - .22, z - r * .32) for (a, c, z), r in list(zip(P, R))[:9]], [r * .86 for r in R[:9]], 14)
    for q in range(4):   # lipatan tenggorokan
        g.tabung("paus", [(a, c - r * .78 - .22, z - r * (.12 + q * .17)) for (a, c, z), r in list(zip(P, R))[1:7]], .035, 5)
    a, _, z = P[-1]
    for q in (-1, 1):   # sirip ekor dan dada
        g.mesh("paus", [(a - .4, 1.6, z - .7), (a - .1, 1.6 + q * .3, z + .3), (a + .5 + q * .2, 1.6 + q * 2.6 - (.4 if q < 0 else 0), z + 1.25), (a + .9, 1.6 + q * 1.4, z + .55), (a + .25, 1.6, z + .3)], [(0, 1, 2, 3, 4), (4, 3, 2, 1, 0)])
        g.mesh("paus", [(-3, 1.6 + q * 1.3, 2.1), (-1.7, 1.6 + q * 1.3, 2.3), (-1.2, 1.6 + q * 3, 1.5), (-1.9, 1.6 + q * 3.1, 1.2)], [(0, 1, 2, 3), (3, 2, 1, 0)])
    g.gumpal("hitam", -5, .52, 2.2, .13, 1, 0, 6)
    for a in (-2.6, 1):
        g.tiang("besi", a, 1.6, .4, .28, 1.8)
    g.selesai()


def lokomotif(x, y, s=1, yaw=0):
    """D51: lokomotif uap hitam di samping Museum Sains"""
    g = G(x, y, yaw, s, "occ", (3.2 * s, 1.1 * s))
    g.kotak("batu", 0, 1.2, 0, 13, 4, .3)
    for a in np.arange(-6, 6.1, 1):
        g.kotak("kayutua", a, 1.2, .3, .4, 3.2, .14)
    for q in (.2, 2.2):
        g.kotak("logam", 0, q, .42, 12.6, .16, .16)
    g.kotak("lok", 0, 1.2, 1.3, 11, 2.2, .5), g.tabung("lok", [(-5.2, 1.2, 2.9), (2.2, 1.2, 2.9)], 1.2, 18), cakram(g, "lok", -3, 0, 1.4, .2)
    g.tabung("besi", [(-5.4, 1.2, 2.9), (-5.15, 1.2, 2.9)], 1.05, 18)
    g.tiang("lok", -4.1, 1.2, 3.9, .42, 1.3, .5), g.tabung("lok", [(-2.6, 1.2, 4.1), (.2, 1.2, 4.1)], .55, 12), g.kotak("terang", -5.5, 1.2, 4, .2, .5, .5)
    g.kotak("lok", 3.4, 1.2, 1.6, 2.6, 2.7, 3.3), g.kotak("lok", 3.3, 1.2, 4.9, 3.2, 3, .3), g.kotak("terang", 3.4, -.18, 3.3, 1.2, .08, 1)
    for q in (-.1, 2.5):
        g.kotak("lok", -4.4, q, 2.4, 1.7, .12, 1.9)
    for i in range(4):
        roda(g, -2.6 + i * 1.45, -.1, .72)
    g.kotak("tomat", -.45, -.45, 1.05, 4.6, .12, .22), roda(g, -4.7, -.1, .42), roda(g, 3.6, -.1, .5)
    g.kotak("emas", 3.4, -.22, 2.2, 1.7, .06, .55), g.tulis("D51", 3.4, -.27, 2.48, .5, "hitam")
    g.selesai()


def museum_sains(x, y, s=1, yaw=0):
    """Nihonkan: bata cokelat tahun 1931, kubah tembaga di tengah, dua sayap seperti pesawat"""
    g = G(x, y, yaw, s)
    g.kotak("batumuda", 0, 4, 0, 20, 9, .5)
    for a, w, d, h in ((-6.4, 6.4, 5.4, 5.6), (6.4, 6.4, 5.4, 5.6), (0, 7.4, 8.6, 7)):
        yy = 4.3 if a else 3.9
        g.kotak("batacokelat", a, yy, .5, w, d, h), g.kotak("batukremtua", a, yy, .5, w + .14, d + .14, 1.1), g.kotak("batukremtua", a, yy, .5 + h - .35, w + .5, d + .5, .5)
        g.kotak("tembaga", a, yy, 1 + h - .35, w - .2, d - .2, .35)
    g.tiang("batacokelat", 0, 3.9, 7.3, 2.6, 1.5, n=16), g.tiang("batukremtua", 0, 3.9, 8.7, 2.8, .3, n=16), g.tabung("tembaga", [(0, 3.9, 9 + 2.3 * math.sin(q)) for q in np.linspace(0, pi / 2, 8)], [2.6 * math.cos(q) + .02 for q in np.linspace(0, pi / 2, 8)], 20)
    g.tiang("tembaga", 0, 3.9, 11.2, .3, .9), g.gumpal("emas", 0, 3.9, 12.3, .25, 1, 0, 6)
    for q in (-1, 1):
        for z in (2, 4):
            bukaan(g, [q * (4.6 + i * 1.5) for i in range(4)], 1.5, z, .8, 1.3, palang=1)
    bukaan(g, (-2.3, 0, 2.3), -.5, 4, 1.2, 2.5, "terang"), g.kotak("terang", 0, -.55, .6, 2.4, .1, 2.6), g.kotak("kayutua", 0, -.62, .6, .12, .1, 2.6)
    papan(g, "科学博物館", 0, -.75, 3.25, 1.15, "batukremtua", "hitam")
    for i in range(3):
        g.kotak("batumuda", 0, -1 - i * .55, 0, 5.4 + i * .4, .56, .5 - i * .15)
    g.selesai()
    cahaya(x, y + 2, 4.5, 900)


def museum_barat(x, y, s=1, yaw=0):
    """gedung Le Corbusier: kotak berpanel kerikil di atas tiang, lantai dasar terbuka, tangga luar"""
    g = G(x, y, yaw, s)
    w, d = 17, 10
    g.kotak("beton", 0, d / 2, 0, w + 1, d + 1, .35), g.kotak("kacatua", 0, d / 2 + 1.4, .35, w - 1.4, d - 3, 3.1)
    for a in np.linspace(-w / 2 + .6, w / 2 - .6, 6):
        g.tiang("beton", a, .5, .3, .32, 3.2)
    g.kotak("terang", 1.6, 1.3, .5, 6, .12, 2.7)
    for a in np.linspace(-1.4, 4.6, 6):
        g.kotak("logam", a, 1.2, .5, .12, .12, 2.7)
    g.kotak("beton", 0, d / 2, 3.4, w, d, .4), g.kotak("kerikilhijau", 0, d / 2, 3.8, w, d, 4.4), g.kotak("beton", 0, d / 2, 8.2, w + .1, d + .1, .3)
    for a in np.arange(-w / 2, w / 2 + .1, 1.7):
        g.kotak("betontua", a, -.02, 3.8, .09, .08, 4.4)
    for z in (5.2, 6.7):
        g.kotak("betontua", 0, -.02, z, w, .08, .08)
    g.kotak("kaca", 0, d / 2 + .5, 8.5, 6, 4.4, 1.5), g.kotak("beton", 0, d / 2 + .5, 10, 6.6, 5, .25), g.kotak("beton", -5.6, d / 2, 8.5, 2.4, 3, 1), g.kotak("beton", 5.8, d / 2, 8.5, 2, 3, .9)
    g.kotak("beton", -5.1, -.55, 3.7, 3.4, 1.2, .25)
    for i in range(9):   # tangga luar
        g.kotak("beton", -5.1 + 1.9 + i * .42, -.7, 3.4 - i * .4, .5, 1.1, .3)
    papan(g, "西洋美術館", 2.2, -.1, 6.2, 1.25, "beton", "hitam")
    g.selesai()
    # Sang Pemikir di plaza
    g = G(x - 5.6, y + 3.6, 0, 1.05, "occ", (1, .8))
    g.kotak("batumuda", 0, .8, 0, 2.2, 2, 1.8), g.gumpal("perunggu", 0, .9, 2.2, .8, .7, .1, 8), g.tabung("perunggu", [(0, 1, 2.4), (-.1, .8, 3.3), (-.35, .5, 3.9)], [.55, .6, .42], 9), g.gumpal("perunggu", -.5, .3, 4.35, .36, 1.1, .03, 8)
    g.tabung("perunggu", [(.35, .6, 3.7), (.2, 0, 2.9), (-.4, .05, 3.95)], .17, 7)
    for q in (-.35, .35):
        g.tabung("perunggu", [(q, .8, 2.5), (q, -.1, 2.65), (q, 0, 1.8)], .23, 7)
    g.selesai()


def bunka_kaikan(x, y, s=1, yaw=0):
    """Tokyo Bunka Kaikan: atap beton lebar yang ujungnya melengkung ke atas di atas dinding kaca"""
    g = G(x, y, yaw, s)
    w, d = 19, 11
    g.kotak("batumuda", 0, d / 2, 0, w + 1, d + 1, .35), g.kotak("terang", 0, d / 2, .35, w - 2, d - 1.4, 3.8)
    for a in np.linspace(-w / 2 + 1, w / 2 - 1, 18):
        g.kotak("betontua", a, .55, .35, .26, .5, 3.9)
    for a in np.linspace(-w / 2, w / 2, 6):
        g.kotak("beton", a, -.5, .3, .6, .7, 4)
    n = 9   # bibir atap melengkung
    U = [(q, 4.2 + 1.9 * q ** 2.6) for q in np.linspace(0, 1, n)]
    A = [(-w / 2 - 1.2, -1.2 - 1.7 * q, z) for q, z in U] + [(w / 2 + 1.2, -1.2 - 1.7 * q, z) for q, z in U]
    B = [(p[0], p[1] + .55, p[2] + .35) for p in A]
    m = len(A)
    f = [(i, i + 1, i + n + 1, i + n) for i in range(n - 1)]
    g.mesh("beton", A + B, f + [tuple(j + m for j in q[::-1]) for q in f] + [(n - 1, 2 * n - 1, 2 * n - 1 + m, n - 1 + m)] + [(i, i + m, i + 1 + m, i + 1) for i in range(n - 1)] + [(i + n, i + 1 + n, i + 1 + n + m, i + n + m) for i in range(n - 1)])
    g.kotak("beton", 0, d / 2 - .1, 4.2, w + 2.4, d + 1.6, .5)
    for q in (-1, 1):
        g.kotak("beton", q * (w / 2 + 1.1), d / 2 - .1, 4.6, .5, d + 1.6, 1.4)
    g.mesh("betontua", [(*c, z) for z in (4.7, 9) for c in ((-6.5, 3), (.5, 3), (2, 6), (.5, 9.6), (-6.5, 9.6))], [(0, 1, 6, 5), (1, 2, 7, 6), (2, 3, 8, 7), (3, 4, 9, 8), (4, 0, 5, 9), (5, 6, 7, 8, 9)])
    g.kotak("betontua", 5.4, 6.2, 4.7, 5, 5, 2.6)
    papan(g, "文化会館", 0, -3, 4.75, 1.2, "beton", "hitam")
    g.selesai()
    cahaya(x, y + 2, 4, 900)


def panda(x, y, s=1, bambu=True):
    """panda duduk makan bambu"""
    g = G(x, y, 0, s, "occ", (1.1 * s, .7 * s))
    g.gumpal("nasi", 0, .3, 1.15, 1.2, 1, .02, 10), g.gumpal("nasi", 0, .1, 2.75, .95, .88, .02, 10), g.tabung("karet", [(-1.05, .1, 1.75), (0, -.15, 2), (1.05, .1, 1.75)], [.4, .55, .4], 9)
    for q in (-1, 1):
        g.gumpal("karet", q * .72, .25, 3.45, .34, 1, 0, 7), g.gumpal("karet", q * .36, -.68, 2.85, .24, 1.25, 0, 7), g.gumpal("putih", q * .33, -.89, 2.92, .07, 1, 0, 5), g.tabung("karet", [(q * .75, -.1, .7), (q * .85, -1.1, .55), (q * .85, -1.3, .8)], [.45, .4, .36], 8)
        g.tabung("karet", [(q * .95, 0, 1.8), (q * .9, -.8, 1.5), (q * .3, -1.05, 1.75)], [.36, .3, .26], 8)
    g.gumpal("karet", 0, -.93, 2.62, .13, .7, 0, 6)
    if bambu:
        g.tabung("bambu", [(-.7, -1.2, 1.1), (.6, -1.15, 2.9)], .09, 6), g.daun("daunm", [(.6, -1.15, 2.9), (.3, -1.15, 2.6)], [.4, .3], 60, .3)
    g.selesai()


def gajah(x, y, s=1):
    g = G(x, y, 0, s, "hias")
    for a, c in ((-1.3, .2), (-1.3, 1.6), (1.2, .2), (1.2, 1.6)):
        g.tiang("gajah", a, c, 0, .48, 1.8, .52)
    g.gumpal("gajah", 0, .9, 2.8, 2, .75, .02, 11), g.gumpal("gajah", -2.4, .8, 3.5, 1.05, 1, .02, 9)
    g.tabung("gajah", [(-3.1, .7, 3.4), (-3.8, .6, 2.6), (-3.8, .5, 1.5), (-4.2, .5, 1)], [.5, .36, .26, .18], 9)
    for q in (-.35, 1.95):
        g.gumpal("gajah", -1.95, q, 3.5, .75, 1.15, .02, 8)
    for q in (.35, 1.25):
        g.tabung("nasi", [(-3.1, q, 2.9), (-3.7, q, 2.5), (-4, q, 2.7)], [.12, .1, .04], 6)
    g.gumpal("hitam", -3.1, .05, 3.8, .09, 1, 0, 5)
    g.selesai()


def jerapah(x, y, s=1):
    g = G(x, y, 0, s, "hias")
    for a, c in ((-1, .4), (-1, 1.2), (1, .4), (1, 1.2)):
        g.tiang("jerapah", a, c, 0, .18, 2.8, .24)
    g.gumpal("jerapah", 0, .8, 3.3, 1.45, .62, .02, 9), g.tabung("jerapah", [(1, .8, 3.6), (1.7, .8, 5.4), (2.1, .8, 7.2)], [.55, .36, .28], 8), g.gumpal("jerapah", 2.5, .7, 7.4, .52, .68, .02, 8)
    for q in (.55, 1.05):
        g.tiang("bintik", 2.2, q, 7.6, .06, .55), g.gumpal("bintik", 2.2, q, 8.2, .11, 1, 0, 5)
    for a, z, r in ((-.8, 3.5, .32), (0, 3.3, .36), (.7, 3.6, .32), (1.35, 4.5, .22), (1.7, 5.5, .2), (1.95, 6.4, .17)):
        g.gumpal("bintik", a, .8 - (.85 if z < 4 else .3), z, r, 1, .1, 6)
    g.selesai()


def gerbang_zoo(x, y, s=1):
    """gerbang utama Kebun Binatang Ueno: atap datar putih, loket di kedua sisi, papan besar"""
    g = rakit.G(x, y, 0, s, "occ", {"tiang": [(x - 5.2 * s / 1.75, y), (x + 5.2 * s / 1.75, y)], "r": [1.7 * s, 1.5 * s]})
    for q in (-1, 1):
        g.kotak("putih", q * 5.4, 1.2, 0, 4.4, 3, 4), g.kotak("mintua", q * 5.4, 1.2, 0, 4.5, 3.1, .8), g.kotak("terang", q * 5.4, -.36, 1.5, 2.6, .14, 1.3), g.kotak("kayumuda", q * 5.4, -.6, 1.25, 3, .6, .2)
    g.kotak("putih", 0, 1, 4, 16, 4.4, .6), g.kotak("mintua", 0, -1.25, 4, 16, .15, .6)
    g.kotak("mintua", 0, -.7, 4.7, 11, .35, 2.2), g.tulis("上野動物園", 0, -.92, 5.8, 1.55, "putih")
    for a in (-6.6, 6.6):   # muka panda di kedua ujung papan
        cakram(g, "nasi", a, -.8, 5.7, 1), [cakram(g, "karet", a + q * .75, -.75, 6.6, .36) for q in (-1, 1)], [cakram(g, "karet", a + q * .36, -.92, 5.8, .24) for q in (-1, 1)], cakram(g, "karet", a, -.92, 5.4, .13)
    g.selesai()
    cahaya(x, y + 2, 4.5, 900)


def toshogu(x, y, s=1):
    """Toshogu: karamon dan balai berlapis emas, deret lentera batu"""
    b.balai(x, y, 13, 8, "genteng", 5, "emas", "emas", "東照宮", 0, s, h=5)
    cahaya(x, y + 2, 5, 1300)


def kiyomizu(x, y, s=1):
    """Kiyomizu Kannon-do: balai merah di atas panggung kayu, dengan Pinus Bulan yang dahannya melingkar"""
    g = G(x, y, 0, s)
    w, z = 17, 3.4
    for a in np.linspace(-w / 2, w / 2, 7):
        for c in (0, 2.4):
            g.tiang("merah", a, c, 0, .28, z)
    for q in (1.1, 2.3):
        g.kotak("merah", 0, -.02, q, w + .4, .2, .24)
    g.kotak("batu", 0, 7.4, 0, w + .6, 9.4, z), g.kotak("papan", 0, 5.4, z, w + 1, 12.4, .4)
    for a in np.linspace(-w / 2, w / 2, 9):
        g.tiang("merah", a, -.5, z + .4, .15, 1.2)
    for q in (.7, 1.4):
        g.kotak("merah", 0, -.5, z + q, w + .6, .16, .16)
    g.kotak("putih", 0, 7, z + .4, 12, 7, 4.4)
    for a in np.linspace(-6, 6, 6):
        g.tiang("merah", a, 3.4, z + .4, .28, 4.4)
    for i in range(5):
        a = -4.8 + i * 2.4
        g.kotak("shoji", a, 3.45, z + .9, 1.7, .1, 2.9)
        for q in (-.55, 0, .55):
            g.kotak("merah", a + q, 3.38, z + .9, .1, .1, 2.9)
    for q in (.5, 4.1):
        g.kotak("merah", 0, 3.4, z + q, 12.4, .4, .35)
    g.atap("irimoya", 17, 12, 5, z + 4.8, y=6.8, naik=1, rusuk=.7, lekuk=.5)
    g.kotak("emas", 0, 2.9, z + 3.9, 5, .1, 1.2), g.kotak("kayutua", 0, 2.84, z + 4, 4.7, .1, 1), g.tulis("清水観音堂", 0, 2.76, z + 4.5, .78, "emas")
    g.selesai()
    cahaya(x, y + 1.6, 5, 1100)


def pinus_bulan(x, y, s=1):
    """月の松: satu dahan melingkar penuh"""
    g = G(x, y, 0, s, "occ", (.9 * s, .7 * s))
    g.tabung("batang", [(0, 0, -.2), (.5, 0, 2), (-.2, 0, 3.6)], [.5, .4, .32], 8)
    g.tabung("batang", [(1.55 * math.sin(a) - .2, 0, 5.1 - 1.55 * math.cos(a)) for a in np.linspace(0, 2 * pi, 25)], .2, 8)
    g.tabung("batang", [(-.2, 0, 6.6), (.3, 0, 8)], [.22, .12], 7)
    P, R = [(.3, 0, 8.2), (-2.5, .1, 5.6), (2.2, .1, 6), (-1.8, 0, 7.3)], [1.5, 1.2, 1.2, 1.1]
    for p, r in zip(P, R):
        g.gumpal("matsu", *p, r * .95, .36, .1, 6)
    g.daun("matsu", P, R, 1100, .24, .42)
    g.selesai()


def saigo(x, y, s=1):
    """patung Saigo Takamori: yukata pendek, pedang di pinggang, menuntun anjingnya"""
    g = G(x, y, 0, s, "occ", (2.6 * s, 1.7 * s))
    g.kotak("batu", 0, 1.8, 0, 6.4, 4.6, .5), g.kotak("batumuda", 0, 1.8, .5, 4.6, 3.2, 2.6), g.kotak("batu", 0, 1.8, 3.1, 5, 3.6, .3)
    papan(g, "西郷隆盛", 0, .1, 1.3, .72, "besi", "emas")
    m, z = "perunggu", 3.4
    for q in (-.45, .45):
        g.tabung(m, [(q - .3, 1.8, z), (q - .3, 1.8, z + 1.5)], [.27, .33], 9), g.kotak(m, q - .3, 1.55, z, .5, .95, .22)
    g.tabung(m, [(-.3, 1.8, z + 1.1), (-.3, 1.8, z + 2.4), (-.3, 1.75, z + 3.6), (-.3, 1.8, z + 4.3)], [1.02, .92, 1.08, .5], 14)
    g.tabung(m, [(-.3, 1.8, z + 2.2), (-.3, 1.8, z + 2.5)], 1.02, 14)
    g.gumpal(m, -.3, 1.7, z + 4.95, .62, 1.12, .02, 11)
    for q in (-1, 1):
        g.gumpal(m, -.3 + q * .6, 1.75, z + 4.95, .16, 1.2, 0, 6), g.gumpal("besi", -.3 + q * .22, 1.12, z + 5.05, .08, .7, 0, 5), g.kotak("besi", -.3 + q * .24, 1.1, z + 5.2, .3, .08, .08)
    g.gumpal("besi", -.3, 1.85, z + 5.35, .58, .6, 0, 9), g.gumpal(m, -.3, 1.05, z + 4.88, .11, 1, 0, 5)
    g.tabung(m, [(-1.2, 1.8, z + 3.8), (-1.6, 1.5, z + 2.9), (-1, 1, z + 2.45)], [.42, .4, .24], 9), g.tabung(m, [(.6, 1.8, z + 3.8), (1.05, 1.5, z + 2.9), (.95, .9, z + 2.35)], [.42, .4, .24], 9)
    g.tabung("besi", [(-1.7, .95, z + 2.6), (.3, 1, z + 2.2)], .09, 6)
    g.tabung("besi", [(.95, .85, z + 2.3), (1.6, 1, z + 1.3)], .05, 5)   # tali, lalu anjing Tsun
    g.tabung(m, [(1.5, 1.4, z + .85), (2.35, 1.6, z + .85)], [.38, .34], 9), g.gumpal(m, 1.55, 1.15, z + 1.45, .34, .95, .02, 8), g.tabung(m, [(1.5, 1.2, z + .9), (1.5, 1.2, z + 1.4)], .24, 7), g.gumpal(m, 1.5, .82, z + 1.38, .15, .8, 0, 6)
    for q in (-1, 1):
        g.tiang(m, 1.55 + q * .2, 1.2, z + 1.65, .1, .3, .02, 5)
        g.tiang(m, 1.6, 1.45 + q * .2, z, .1, .7), g.tiang(m, 2.3, 1.6 + q * .2, z, .1, .7)
    g.tabung(m, [(2.4, 1.6, z + 1), (2.75, 1.6, z + 1.35), (2.45, 1.6, z + 1.55)], [.1, .1, .05], 6)
    g.selesai()
    cahaya(x, y + 3, 7, 800)


def bentendo(x, y, s=1):
    """Shinobazu Bentendo: balai segi delapan merah beratap hijau, serambi di depan"""
    g = G(x, y, 0, s, "occ", (5.6 * s, 3.4 * s))
    cy = 5.2
    g.tiang("batumuda", 0, cy, 0, 5.6, .7, n=8), g.tiang("putih", 0, cy, .7, 4, 4.6, n=8)
    for i in range(8):
        a, c = pi / 8 + i * pi / 4, pi / 8 + (i + 1) * pi / 4
        u, v = (math.cos(a), math.sin(a)), (math.cos(c), math.sin(c))
        g.tiang("merah", u[0] * 4.1, cy + u[1] * 4.1, .7, .26, 4.7)
        for z in (1.2, 3.9, 5.1):
            g.tabung("merah", [(u[0] * 4.1, cy + u[1] * 4.1, z), (v[0] * 4.1, cy + v[1] * 4.1, z)], .13, 6)
    g.tiang("nok", 0, cy, 5.35, 6.3, .25, n=8), g.tiang("hijautoko", 0, cy, 5.6, 6.2, 1.5, 3.6, 8), g.tiang("hijautoko", 0, cy, 7.1, 3.6, 2.2, .5, 8), g.tiang("emas", 0, cy, 9.2, .5, .4), g.gumpal("emas", 0, cy, 10.1, .55, 1.25, 0, 8)
    for a in (-2.6, 2.6):   # serambi pelana
        g.tiang("merah", a, -.6, .7, .26, 4)
    g.kotak("batumuda", 0, .4, 0, 7, 3.4, .7), g.kotak("shoji", 0, 1.1, .9, 3.4, .12, 3)
    for a in (-1.7, -.85, 0, .85, 1.7):
        g.kotak("merah", a, 1, .8, .14, .14, 3.2)
    g.kotak("merah", 0, -.6, 4.3, 6, .5, .5)
    g.atap("pelana", 5, 7.6, 2.4, 4.7, x=0, y=.6, m="hijautoko", nok="nok", putar=True, naik=.4, rusuk=.7, lekuk=.5, tebal=.35)
    g.kotak("kayutua", 0, -1.35, 4.7, 3.4, .14, 1.2), g.tulis("弁天堂", 0, -1.46, 5.3, .92, "emas"), g.kotak("putih", 0, -.9, 4.4, 3.8, .1, .3)
    b.lampion(g, -1.9, -1.1, 3.4, "lampion", .5), b.lampion(g, 1.9, -1.1, 3.4, "lampion", .5)
    for i in range(3):
        g.kotak("batumuda", 0, -1.6 - i * .5, 0, 4.6, .52, .55 - i * .17)
    g.selesai()
    cahaya(x, y - 1, 6, 1700)


def perahu_angsa(x, y, m, s=1, yaw=0):
    g = G(x, y, yaw, s, "hias")
    g.gumpal("nasi", 0, 0, .1, 1.9, .5, .03, 14), g.kotak(m, .2, 0, .8, 1.7, 1.5, .3), g.kotak(m, .3, 0, 2.5, 2, 1.8, .16)
    for p in (-.6, 1.1):
        for q in (-.7, .7):
            g.tiang("logam", p, q, 1, .06, 1.5)
    g.tabung("nasi", [(-1.6, 0, .6), (-2.1, 0, 1.6), (-1.8, 0, 2.5), (-2.2, 0, 2.9)], [.42, .28, .24, .32], 9)
    g.tiang("jingga", -2.65, 0, 2.7, .16, .24, .05, 8), g.gumpal("karet", -2.3, -.28, 3, .07, 1, 0, 5)
    g.selesai()


def dalam(q, x, y):
    n = len(q)
    return sum(((q[i][1] > y) != (q[i - 1][1] > y)) and x < (q[i - 1][0] - q[i][0]) * (y - q[i][1]) / (q[i - 1][1] - q[i][1]) + q[i][0] for i in range(n)) % 2


def di_air(x, y):
    return any(dalam(e, x, y) and not any(dalam(i, x, y) for i in h) for e, h in NYATA["kolam"])


def teratai(tengah, jari, n, kelopak):
    g = G(*tengah, kelas="hias")
    a0, b0 = dunia(*tengah)
    for _ in range(n):
        x, y = tengah[0] + rng.uniform(-1, 1) * jari[0], tengah[1] + rng.uniform(-1, 1) * jari[1]
        if ((x - tengah[0]) / jari[0]) ** 2 + ((y - tengah[1]) / jari[1]) ** 2 > 1 or not all(di_air(x + i, y + j) for i, j in ((-1.1, 0), (1.1, 0), (0, -1.6), (0, 1.6))):
            continue
        a, c = dunia(x, y)
        a, c, r = a - a0, c - b0, rng.uniform(.5, .95)
        g.tiang("daun", a, c, rng.uniform(-.4, -.24), r, .06, n=14)
        if kelopak and rng.random() < .3:
            g.gumpal("sakura", a, c, .1, .36, .9, .2, 7)
    g.selesai()


# ---------------------------------------------------------------- rel
REL = [(69.5, 112), (65.6, 86), (65.6, 74), (68.6, 65), (75, 52), (82, 39), (89.5, 25), (97, 10), (102, 0)]


def jalur_rel(t):
    """tujuh rel dari timur laut, menyempit lalu naik jembatan di atas jalan raya menuju Okachimachi"""
    P = np.array([dunia(*q) for q in REL])
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    s = np.linspace(0, d[-1], 90)
    X = np.stack([np.interp(s, d, P[:, i]) for i in (0, 1)], 1)
    for _ in range(12):   # belokan halus
        X[1:-1] = (X[:-2] + 2 * X[1:-1] + X[2:]) / 4
    v = np.gradient(X, axis=0)
    v /= np.linalg.norm(v, axis=1)[:, None]
    n = np.stack([v[:, 1], -v[:, 0]], 1)
    y = np.array([rakit.persen((*p, 0))[1] for p in X])
    Z = 4.4 * np.clip((y - 54) / 12, 0, 1)
    L = 2.9 + 4.2 * np.clip((58 - y) / 22, 0, 1)   # setengah lebar emplasemen
    kiri, kanan = X - n * L[:, None], X + n * L[:, None]
    k = Z < .3
    t.poli("beton", [rakit.persen((*p, 0)) for p in [*(X - n * (L[:, None] + .8))[k], *(X + n * (L[:, None] + .8))[k][::-1]]])
    g = G(50, 50, kelas="hias")
    o = np.array(dunia(50, 50))
    for q in np.linspace(-1, 1, 7):
        u, zz = X + n * (L * q * .86)[:, None] - o, Z
        if round(q * 3) % 2 == 0:   # tiga rel berhenti di stasiun, empat terus ke jembatan
            u, zz = u[Z < .2], Z[Z < .2]
        for e in (-.28, .28):
            g.tabung("rel", [(a, c, z + .16) for (a, c), z in zip(u + n[-len(u):] * e, zz)], .07, 5)
    g.selesai()
    g = G(50, 50, kelas="hias")   # peron beratap di utara stasiun
    for q in (-.5, .17, .5):
        i = np.where((y < 52) & (y > 43))[0]
        for a, c in zip(i[:-1], i[1:]):
            p, r_ = X[a] + n[a] * L[a] * q * .86 - o, X[c] + n[c] * L[c] * q * .86 - o
            w, e = np.linalg.norm(r_ - p) + .06, math.atan2(*(r_ - p)[::-1])
            g.kotak("peron", *((p + r_) / 2), 0, w, .8, .55, rot=e), g.kotak("tembaga", *((p + r_) / 2), 2.7, w, 1.25, .16, rot=e)
            if a % 3 == 0:
                g.tiang("besi", *p, .5, .09, 2.3, n=6)
    g.selesai()
    # jembatan rel
    i = np.where(Z > .3)[0]
    g = G(50, 50, kelas="occ")
    rakit.GRUP[g.id - 1][2] = 99   # selalu di atas orang yang lewat di bawahnya
    for a, c in zip(i[:-1], i[1:]):
        V = [(*(p - o), z + dz) for dz in (-.9, 0) for p, z in ((kiri[a], Z[a]), (kanan[a], Z[a]), (kanan[c], Z[c]), (kiri[c], Z[c]))]
        g.mesh("beton", V, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (1, 2, 6, 5), (3, 0, 4, 7)])
        for e, tepi in ((-1, kiri), (1, kanan)):
            p, q = tepi[a] - o, tepi[c] - o
            g.kotak("tembaga", *((p + q) / 2), (Z[a] + Z[c]) / 2 - .5, np.linalg.norm(q - p) + .15, .25, 1.3, rot=math.atan2(*(q - p)[::-1]))
    for a in i[1::5]:
        x_, y_ = rakit.persen((*X[a], 0))
        if Z[a] > 2.6 and not 66.5 < y_ < 75:
            for q in (-.8, .8):
                g.tiang("beton", *(X[a] + n[a] * L[a] * q - o), 0, .42, Z[a] - .5)
    g.selesai()


def lampu_kecil(titik):
    for x, y in titik:
        g = rakit.G(x, y, 0, .92, "occ", (.4, .3))
        g.tiang("besi", 0, 0, 0, .28, .4), g.tiang("besi", 0, 0, .4, .12, 6), g.gumpal("terang", 0, 0, 6.8, .66, 1, 0, 10), g.tiang("besi", 0, 0, 7.3, .74, .22, .1)
        g.selesai()
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y - 1.2, 7, 900, (1, .7, .4)))


def dari(x, y, yaw, u, v):
    """persen peta untuk titik (u, v) satuan dunia di sumbu benda yang berputar yaw di (x, y)"""
    X, Y = dunia(x, y)
    c, d = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    return rakit.persen((X + u * c - v * d, Y + u * d + v * c, 0))


def air_mancur_besar(x, y, yaw, L=21, W=9.4):
    """air mancur besar 大噴水: kolam persegi panjang yang lurus ke arah museum, pancuran tinggi di tengah, deret pancuran rendah di tepi"""
    g = rakit.G(x, y, yaw, 1, "occ", {"poli": [dari(x, y, yaw, a, c)[:2] for a, c in ((-L / 2, -W / 2), (L / 2, -W / 2), (L / 2, W / 2), (-L / 2, W / 2))]})
    for a, c, w, d in ((0, -W / 2, L + 1, .9), (0, W / 2, L + 1, .9), (-L / 2 - .05, 0, .9, W - 1.4), (L / 2 + .05, 0, .9, W - 1.4)):
        g.kotak("batukrem", a, c, 0, w, d, .85), g.kotak("krimp", a, c, .85, w + .25, d + .25, .16)
    g.kotak("airmancur", 0, 0, .1, L - .6, W - .6, .5)
    for a in (-L * .3, L * .3):   # mangkuk batu di kedua ujung
        g.tiang("batukrem", a, 0, .3, 1.5, .8, 1.3, 18), g.tiang("airmancur", a, 0, 1.1, 1.2, .1, n=18), g.tabung("airmancur", [(a, 0, 1), (a, 0, 4.4)], [.3, .1], 6), g.gumpal("airmancur", a, 0, 4.3, .42, 1.1, .2, 6)
        for k in range(8):
            q = k * pi / 4
            g.tabung("airmancur", [(a + math.cos(q) * r, math.sin(q) * r, z) for r, z in ((.3, 1.2), (.9, 2.9), (1.7, 3.1), (2.5, .7))], .09, 5)
    g.tiang("batukrem", 0, 0, .3, 2.2, .7, 2, 22), g.tabung("airmancur", [(0, 0, .8), (0, 0, 5), (0, 0, 8.4)], [.55, .36, .12], 8)
    for r, h, n in ((1.1, 6.6, 8), (2.2, 4.4, 12)):   # pancuran tengah bertingkat
        for k in range(n):
            q = k * 2 * pi / n
            g.tabung("airmancur", [(math.cos(q) * r * u, math.sin(q) * r * u, h * v + .6) for u, v in ((.2, 0), (.5, .8), (.8, 1), (1.2, .8), (1.7, 0))], .12, 5)
    for k in range(9):   # deret pancuran di sisi panjang, melengkung ke dalam
        for m in (-1, 1):
            a = (k - 4) * L * .107
            g.tabung("airmancur", [(a, m * (W / 2 - 1), .5), (a, m * (W / 2 - 1.7), 2.1), (a, m * (W / 2 - 2.5), 1.9), (a, m * (W / 2 - 3.2), .5)], .08, 5)
    g.selesai()
    cahaya(x, y, 3, 1500, (.6, .85, 1))


def yatai(x, y, yaw, nama, warna, garis, isi="bulat", s=.6):
    """yatai pesta: gerobak kayu, atap kain bergaris dua warna, papan nama besar, lampion, dagangan di atas meja"""
    g = G(x, y, yaw, s, "occ", (1.9, 1.1))
    g.kotak("papan", 0, 1.5, 0, 6.6, 2.8, 2.3), g.kotak(rakit.kain(warna), 0, .04, .25, 6.4, .12, 1.8), g.kotak("kayutua", 0, 1.4, 2.3, 7, 3.3, .22), g.kotak("terang", 0, 3, 2.6, 6, .12, 2.2)
    for a in (-3.2, 3.2):
        g.tiang("kayu", a, .1, 0, .13, 5.6), g.tiang("kayu", a, 2.9, 0, .13, 6)
    kota.kanopi(g, 0, 3.2, 6.1, 7.6, 4.2, garis)
    g.kotak("nasi", 0, 1.5, 6.1, 7, .3, 2.1), g.kotak(rakit.kain(warna), 0, 1.3, 6.25, 6.7, .2, 1.8), g.tulis(nama, 0, 1.16, 7.15, 6 / max(4, len(nama)), "nasi")
    for a in (-2.9, 2.9):
        b.lampion(g, a, -.5, 3.9, r=.42)
    for i in range(7):
        a = -2.7 + i * .9
        if isi == "tusuk":   # sate ayam / permen apel berdiri
            g.tiang("kayumuda", a, .7, 2.5, .05, 1, n=5), g.gumpal("tomat", a, .7, 3.3, .32, .95, 0, 7)
        elif isi == "es":   # es serut tiga warna
            g.tiang("nasi", a, .7, 2.5, .2, .5, .3, 8), g.gumpal(("tomat", "kuningcat", "bungak", "airmancur")[i % 4], a, .7, 3.1, .36, .9, .1, 7)
        elif isi == "mi":
            g.tiang("logam", a, .8, 2.5, .4, .12, n=10), g.gumpal("cokelatmuda", a, .8, 2.68, .36, .5, .3, 7)
        else:   # takoyaki
            for c in (.4, .8, 1.2):
                g.gumpal("cokelatmuda", a, c, 2.66, .2, .9, .05, 6)
    g.selesai()
    cahaya(*dari(x, y, yaw, 0, -1), 3, 420)


YATAI = (("たこ焼き", "#c8322a", "#d8412f", "bulat"), ("かき氷", "#2f7fb8", "#3d9bd0", "es"), ("焼きそば", "#c9731f", "#e08a2a", "mi"), ("りんご飴", "#b8324a", "#e0567a", "tusuk"),
         ("焼き鳥", "#8a2f22", "#c8402f", "tusuk"), ("お好み焼き", "#2f7d5b", "#3f9a72", "mi"), ("チョコバナナ", "#7a4a8a", "#a06ab8", "tusuk"), ("クレープ", "#d05a86", "#f08cb0", "es"))


def alun_air_mancur(t, x, y, yaw):
    """alun-alun ubin lurus dengan kolam (dipanggil sebelum tanah dibangun)"""
    t.poli("ubin", [dari(x, y, yaw, a, c)[:2] for a, c in ((-19, -13.5), (17, -13.5), (17, 13.5), (-19, 13.5))])


def di_alun(x, y):
    """pohon tidak tumbuh di alun-alun air mancur"""
    (X, Y), (A, B), q = dunia(x, y), dunia(*AIR[:2]), math.radians(AIR[2])
    u, v = (X - A) * math.cos(q) + (Y - B) * math.sin(q), (Y - B) * math.cos(q) - (X - A) * math.sin(q)
    return -25 < u < 18 and abs(v) < 14.5


def kios_dango(x, y):
    g = G(x, y, 0, .62, "occ", (1.7, 1))
    g.kotak("papan", 0, 1.4, 0, 6, 2.6, 2.3), g.kotak("kayutua", 0, 1.3, 2.3, 6.4, 3, .25), g.kotak("terang", 0, 2.9, 2.5, 5.6, .15, 2.4)
    for a in (-2.9, 2.9):
        g.tiang("kayu", a, .1, 0, .14, 5.2), g.tiang("kayu", a, 2.8, 0, .14, 5.8)
    kota.kanopi(g, 0, 3, 6, 6.8, 3.8, "#c8402f")
    for i in range(6):   # tusukan dango tiga warna
        for k, m in enumerate(("sakura", "nasi", "daunm")):
            g.gumpal(m, -2.3 + i * .92, .9, 2.75 + k * .38, .22, 1, 0, 6)
    papan(g, "だんご", 0, -.05, .55, 1.05, "tomat")
    g.selesai()
    cahaya(x, y + 1, 3, 500)


AIR = (58, 25, 60)   # letak dan arah air mancur besar


# ---------------------------------------------------------------- peta
def ueno():
    kota.SKALA = 1.0
    bahan_ueno()
    t = Tanah("rumput")
    for q in ([(-3, 22), (0, 20), (8.4, 38), (10.6, 58), (9, 86), (11, 92), (16, 96.5), (44, 88.8), (50, 89.5), (57.4, 70), (60, 67.6), (72, 67), (77.6, 57), (82.6, 45), (91, 30), (104, 34), (104, 104), (-4, 104), (-4, 24)],
              [(-4, -4), (36, -4), (28, 3), (18.5, 7.5), (27, 16.4), (24.4, 21.5), (24, 36), (12, 36), (3, 20), (-4, 10)]):
        t.poli("trotoar", q)   # kota di luar taman
    lebar = {"trunk": 3.4, "primary": 4, "secondary": 3.6, "tertiary": 2.2}
    for k, w in lebar.items():
        for q in NYATA[k]:
            t.jalan("aspal", q, w)
    for q in ([(15.3, 98.2), (44.2, 90.5), (50.8, 91.5)], [(7.1, 39.1), (9.3, 58.6), (7.8, 86.3)], [(39, 2.6), (49.8, 8.8), (82.3, 24.3)], [(51.4, 90), (59.5, 70.6)]):
        garis_putus(t, q)
    # jalan taman: poros sakura dari Saigo ke air mancur, alun-alun, dan jalan ke tiap ikon
    J = lambda w, *q: t.jalan("ubin", q, w)
    J(3.6, (56.5, 70), (56.6, 62), (57.4, 54), (57.2, 46), (55, 38), (56.4, 30), (58.6, 24)), alun_air_mancur(t, *AIR)
    J(2.6, (58, 23), (64, 17.8), (69, 19)), J(2.2, (62, 24), (69, 27), (73, 34), (74.4, 44)), J(2.8, (56.8, 44), (64, 45), (75, 45.6)), J(2, (57, 55), (66, 54), (73, 47.5))
    J(2.6, (55.6, 37), (50, 31.5), (45.5, 28.6)), J(2.6, (55.4, 38), (47, 38), (38, 36.4), (30, 36)), J(1.8, (47.5, 38.4), (46.2, 45), (45.4, 52.5), (48.6, 58.5)), J(2, (56.8, 59), (50, 59), (45, 61), (41, 61.6), (35, 62.2))
    J(1.8, (58, 22), (52, 19), (48, 18)), J(2, (53, 56), (57, 57))
    J(1.8, (43.6, 62), (43.8, 75), (43, 84), (39, 88.4), (30.6, 90.4), (24.6, 87.6)), J(1.5, (11, 82), (11, 70), (11.4, 54), (15, 47), (22, 44))
    t.elips("ubin", 57, 65.5, 6, 4.4), t.poli("ubin", [(18, 35.6), (31, 40.6), (24, 43.6), (14, 43)])
    for e, h in NYATA["kolam"]:
        t.poli("air", e)
        for i in h:
            t.poli("air", i, 0)
    # pulau Benten dan jalan lintasnya dilebarkan supaya enak dilewati
    t.elips("air", 31.6, 60.6, 4.6, 5.2, 0), t.jalan("air", [(33, 62), (37, 61.6), (42, 61.6)], 2.6, 0), t.jalan("air", [(25.8, 56), (26.4, 60), (26, 64), (23.6, 72), (14, 82.8)], 1.7, 0), t.jalan("air", [(25.6, 61.4), (31, 61.6)], 1.8, 0)
    t.elips("ubin", 31.6, 62, 4, 3.2), t.jalan("ubin", [(33, 62), (37, 61.6), (43, 61.6)], 1.9), t.jalan("ubin", [(20, 53.4), (25.4, 55.8), (26.4, 60), (26, 64), (23.6, 72), (13.6, 83)], 1.3), t.jalan("ubin", [(26, 61.4), (30, 61.6)], 1.2)
    jalur_rel(t)
    t.bangun(5000)

    museum_nasional(71.8, 14, .92, -16)
    air_mancur_besar(*AIR)
    for k, (u, v, q) in enumerate(((-7.5, 10.4, 0), (0, 10.4, 0), (7.5, 10.4, 0), (-8, -9.6, 0), (-.6, -9.6, 0), (6.8, -9.6, 0), (-15.6, 3.4, 0), (-15.6, -3.8, 0))):   # yatai mengelilingi kolam
        yatai(*dari(*AIR, u, v)[:2], q, *YATAI[k])
    paus_biru(71.2, 26.2, .84), lokomotif(75.4, 30, .56, -8), museum_sains(76.6, 38.6, .74, -10)
    museum_barat(66, 41.6, .76, 0), bunka_kaikan(65.6, 54.4, .8, 0)
    stasiun_ueno(80.6, 66, .84)
    gerbang_zoo(45, 27.4, .82), gajah(32.4, 23, .85), jerapah(28.6, 21, .85), panda(19.4, 41.8, 1.15), panda(25.4, 42, .95)
    b.bambu(15.4, 39, 9, .55), b.bambu(22.4, 38.4, 8, .5), b.pagoda(38.6, 32.6, 5, .6)
    toshogu(30, 34.6, .68), kiyomizu(51.4, 57, .66), pinus_bulan(46.4, 59, .68), saigo(56, 66, 1.02)
    bentendo(31.6, 61.6, .92)
    for i in range(6):   # Hanazono Inari: lorong torii
        b.torii(43.4 + i * .28, 53.6 - i * 1.7, .4)
    b.torii(50.4, 38.8, .72)
    for x in (47.6, 44.6, 41.6, 36.6, 33.6):   # deret lentera Toshogu
        for y in (35, 39.6):
            b.lentera(x, y, .62)
    for x in (36.4, 39.4):
        b.lentera(x, 65, .6), b.lentera(x, 58.8, .6)
    # dermaga dan perahu di kolam perahu, teratai di kolam selatan
    g = G(23, 66.4, kelas="occ", jari=(2.4, 1.2), skala=.82)
    g.kotak("kayumuda", -1.4, 1.5, .1, 9, 4, .3)
    for a in (-5.4, -1.4, 2.6):
        g.tiang("kayutua", a, -.3, -.8, .2, 1.9)
    g.kotak("krem", 1, 2.4, .4, 4.4, 2.4, 3.2), g.kotak("karet", 1, 1.15, 1.6, 3, .1, 1.2), g.kotak("tomat", 1, 2, 3.6, 5.2, 3.8, .3), g.kotak("nasi", 1, .05, 3, 3.6, .1, .8), g.tulis("貸ボート", 1, -.05, 3.4, .68, "biru")
    g.selesai()
    for x, y, m in ((17, 60, "nasi"), (15.4, 70, "sakura"), (20.4, 73.4, "kuningcat")):
        perahu_angsa(x, y, m, .95)
    mekar = rakit.MUSIM in ("", "panas")
    teratai((34, 77), (9, 11), 210, mekar), teratai((21, 87.4), (6, 4.6), 50, mekar)
    # Ameyoko di selatan rel dan Keisei di kaki bukit
    sb.gapura(58.8, 87, "アメ横", "biru", "merahtoko", .8)
    for x, y, w, c, nama, garis in ((55, 104.6, 7, "krempucat", "魚", "#2f6a8a"), (62.8, 104.6, 7, "bata", "靴", "#c8402f")):
        ruko(x, y, w, 2, c, (), nama, garis, s=.78)
    g = G(52.6, 77.4, 0, .7)
    g.kotak("batukrem", 0, 2.4, 0, 9, 5, 5), atap_datar(g, 9, 5, 5), g.kotak("terang", 0, -.1, .3, 6, .2, 2.8), g.kotak("biru", 0, -.5, 3.2, 9.2, 1, 1.5), g.tulis("京成上野駅", 0, -1.05, 3.95, 1, "putih")
    g.selesai()
    # kota sekeliling
    sb.gedung_kota(74, 95, 9, 8, 3, "dindingputih", "kaca", ("カメラ", "tomat", "putih"))
    sb.gedung_kota(92, 91, 11, 8, 4, "dindingabu", "kotak", ("百貨店", "merahtoko", "putih")), sb.gedung_kota(98.6, 60, 9, 8, 4, "krempucat", "kotak", ("薬", "hijautoko", "putih"))
    sb.gedung_kota(3, 56, 9, 8, 4, "dindingputih", "kotak", ("本", "biru", "putih")), sb.gedung_kota(2.6, 78, 9, 8, 3, "cokelatmuda", "pita", ("ホテル", "ungutoko", "putih")), ruko(5, 101, 9, 2, "krempucat", (), "そば", "#2f4a8a", s=.85)
    ruko(13.4, 12, 12, 2, "krempucat", (), "せんべい", "#c8402f", s=.7), ruko(14, 25, 12, 2, "dindingputih", (), "和菓子", "#2f7d5b", s=.7), ruko(6.6, 9, 9, 1, "krem", (), "", "#2f4a8a", s=.6), ruko(18.6, 34, 11, 2, "salem", (), "食堂", "#d9822b", s=.6), ruko(5, 32.4, 9, 2, "krem", (), "茶", "#2f7d5b", s=.6), ruko(90.6, 47, 11, 3, "krempucat", (), "旅館", "#5a4a9c", s=.62), ruko(97.4, 43, 9, 2, "dindingputih", (), "弁当", "#c8402f", s=.62)
    # pohon: poros sakura rapat di kedua sisi, sisanya jarang
    for x, y, m, q in ((52.6, 66.6, "sakura", .62), (60.2, 58.4, "sakura", .6), (54.6, 50.6, "sakura", .66), (54, 45.6, "sakura", .66), (52.4, 35.6, "sakura", .64), (59.8, 39.6, "sakura", .58), (58.8, 35.4, "sakura", .66), (53.8, 30.4, "sakura", .64), (59.8, 30.6, "sakura", .64),
                       (50.6, 24.6, "ginkgo", .7), (52.6, 14.4, "sakura", .6), (65.6, 22.6, "momiji", .55), (57, 14.8, "daun", .6), (62, 16, "sakura", .56), (47, 13, "daun", .62), (43.4, 9.4, "ginkgo", .62), (39.4, 10, "daun", .6), (35, 7.4, "daun", .6), (31.6, 12.4, "daunm", .62), (28.6, 24.6, "daun", .6), (28, 30, "momiji", .56),
                       (36.4, 15.6, "daun", .6), (42, 14.6, "daunm", .55), (47.6, 21.6, "daun", .56), (39.6, 45.6, "daun", .66), (36, 40.8, "sakura", .5), (49.6, 45, "daun", .66), (50.6, 49, "momiji", .6), (41, 40.8, "momiji", .55), (30, 42.6, "sakura", .52), (61.6, 33, "daun", .58), (71, 47.4, "sakura", .5),
                       (45, 67, "sakura", .64), (46, 73.6, "sakura", .66), (45.4, 81, "sakura", .66), (47.6, 86.6, "sakura", .62), (39.6, 90.4, "sakura", .6), (28, 91.6, "sakura", .58), (22.6, 96, "sakura", .55), (11, 88, "sakura", .55), (10.8, 76, "sakura", .56), (10.4, 64, "sakura", .55), (11, 50, "sakura", .55), (13.6, 46.4, "momiji", .5),
                       (49.6, 67.6, "daun", .6), (49, 72, "momiji", .56), (54, 71.4, "daun", .52), (85, 16, "daun", .5), (89.6, 12, "daun", .5), (83, 9, "sakura", .5), (60.6, 7, "daun", .56), (56, 4.6, "sakura", .55), (49.6, 3.4, "daun", .55), (22, 30.6, "daun", .5), (19, 1.6, "daun", .5), (29.6, 7.6, "sakura", .5), (43, 21, "momiji", .48)):
        if not di_alun(x, y):
            b.pohon(x, y, pohon_musim(m), q)
    b.matsu(27.6, 58.6, .52), b.matsu(35.4, 57.6, .5)
    lampu_kecil(((53.4, 60.6), (54.4, 41.6), (59, 45.6), (57.4, 15.4), (67.4, 21.6), (47.4, 32.6), (40.6, 61), (42.4, 72), (41.4, 87.6), (70, 57.4), (12.6, 50.4), (70, 72.4)))
    for x, y in ((53.6, 47.6), (53.6, 57), (43.2, 78), (34.4, 91)):
        b.bangku(x, y)
    halte(35.4, 97, .62, tujuan="上野公園前")
    kios_dango(62.6, 65)
