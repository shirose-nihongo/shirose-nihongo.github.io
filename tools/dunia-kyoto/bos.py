"""Bos dan yokai arena sebagai figur tanah liat 3D, latar tembus pandang.
python bos.py <folder-keluaran> <nama|semua> [sisi-px] [sampel]   -> assets/dunia/bos3d-<nama>.webp"""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rakit
from rakit import bahan

pi = math.pi
HALUS = 1   # .5 = jala lebih ringan untuk mode 3D (ekspor3d.py)


class Figur:
    """h = permukaan halus (daging, kain), k = bersudut (batu, zirah)"""

    def __init__(s):
        s.h, s.k = rakit.G(50, 50), rakit.G(50, 50)

    def b(s, m, x, y, z, rx, ry=None, rz=None, n=26, sudut=False, putar=0):
        ry, rz = ry or rx, rz or rx
        n = max(6, int(n * HALUS * min(1, .55 + max(rx, ry, rz) * .45))) if HALUS < 1 and not sudut else n
        v = []
        for i in range(n + 1):
            for j in range(2 * n):
                a, c = pi * i / n, pi * j / n
                p, q, r = rx * math.sin(a) * math.cos(c), ry * math.sin(a) * math.sin(c), rz * math.cos(a)
                v.append((x + p * math.cos(putar) + r * math.sin(putar), y + q, z - p * math.sin(putar) + r * math.cos(putar)))
        f = [(i * 2 * n + j, (i + 1) * 2 * n + j, (i + 1) * 2 * n + (j + 1) % (2 * n), i * 2 * n + (j + 1) % (2 * n)) for i in range(n) for j in range(2 * n)]
        (s.k if sudut else s.h).mesh(m, v, f)

    def dua(s, fn):
        for q in (-1, 1):
            fn(q)

    def t(s, m, titik, r, n=16):
        """tabung melengkung halus (Catmull-Rom)"""
        P = [np.array(p, float) for p in titik]
        R = list(r) if hasattr(r, "__len__") else [r] * len(P)
        A, B, bagi = [], [], 9 if HALUS == 1 else 5
        n = n if HALUS == 1 else max(5, int(n * .6))
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for u in np.linspace(0, 1, bagi)[:-1]:
                A.append(tuple(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)))
                B.append(R[i] * (1 - u) + R[i + 1] * u)
        s.h.tabung(m, A + [tuple(P[-1])], B + [R[-1]], n)

    def alis(s, m, z, y, lebar=1.2, miring=.45, tebal=.2, x=.35):
        s.dua(lambda q: s.t(m, [(q * x, y, z), (q * (x + lebar / 2), y - .05, z + miring * .7), (q * (x + lebar), y + .15, z + miring)], [tebal, tebal * 1.1, tebal * .4]))

    def mata(s, x, y, z, r, iris="hitam", m="putih"):
        def satu(q):
            s.b(m, q * x, y, z, r, r * .5, r * .95), s.b(iris, q * (x - r * .12), y - r * .38, z - r * .05, r * .5, r * .25, r * .55), s.b("putih", q * x + r * .1, y - r * .6, z + r * .2, r * .14, r * .1, r * .14)
        s.dua(satu)


def slime():
    f = Figur()
    n, v, F = 40, [], []
    prof = [(0, 7.6), (1.2, 7.45), (2.3, 6.8), (3, 5.7), (3.35, 4.3), (3.6, 2.8), (4, 1.6), (4.6, .8), (5, .35), (4.9, 0)]
    for i, (r, z) in enumerate(prof):
        for j in range(n):
            a = 2 * pi * j / n
            q = 1 + (.07 * math.sin(5 * a) + .05 * math.sin(3 * a + 1)) * max(0, i - 4) / 5
            v.append((r * q * math.cos(a), r * q * .85 * math.sin(a), z))
    for i in range(len(prof) - 1):
        for j in range(n):
            F.append((i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n))
    f.h.mesh("lendir", v, F)
    f.dua(lambda q: (f.b("putih", q * 1.25, -2.62, 4.7, .72, .35, .85), f.b("hitam", q * 1.12, -2.9, 4.6, .34, .2, .46), f.b("putih", q * 1.12 + .12, -3.08, 4.82, .12, .06, .14)))
    f.alis("lendirtua", 5.4, -2.6, 1.5, .5, .2, .4)
    f.b("mulut", 0, -3.02, 2.95, 1.5, .35, .72), f.b("lidah", 0, -3.22, 2.65, .85, .2, .34)
    f.dua(lambda q: f.t("putih", [(q * .95, -3.3, 3.45), (q * .9, -3.38, 2.95)], [.2, .02]))
    for x, y, z, r in ((-1.5, -1.75, 6.35, .42), (-2.1, -1.95, 5.6, .2), (2.6, -2.25, 2.2, .3), (-2.9, -2.1, 1.8, .22)):
        f.b("kilap", x, y, z, r, r * .5, r * .75)
    for x, y, z, r in ((4.6, 0, 6.6, .42), (5.1, 0, 5.4, .2), (-4.7, 0, 4.7, .35), (-4.9, -1.5, .3, .5), (5.2, -1.2, .25, .4)):
        f.b("lendir", x, y, z, r, r, r * 1.2)
    # mahkota
    f.h.tabung("emas", [(0, .2, 7.2), (0, .2, 8.1)], [1.55, 1.65], 28)
    for i in range(7):
        a = 2 * pi * i / 7 - pi / 2
        x, y = 1.6 * math.cos(a), .2 + 1.6 * math.sin(a)
        f.h.tabung("emas", [(x, y, 7.9), (x * 1.12, y * 1.12, 9.2)], [.5, .06], 10), f.b("emas", x * 1.13, y * 1.13, 9.3, .2), f.b("tomat" if i % 2 else "biru", x * 1.02, y * 1.03, 7.7, .24, .16, .28)
    return f


def golem():
    f = Figur()
    B = lambda m, x, y, z, r, a=.9, c=.9, p=0: f.b(m, x, y, z, r, r * a, r * c, 4, True, p)
    B("batu", 0, 0, 5.3, 3, .75, .72), B("batumuda", 0, -.7, 4.2, 1.9, .8, .55), B("batugelap", 0, -.2, 3.1, 1.6, .8, .6), B("batu", 0, -.6, 8, 1.7, .9, .9), B("batumuda", 0, -1.3, 7.15, 1.25, .75, .5)
    B("batugelap", 0, -1.6, 8.65, 1.35, .5, .26)

    def sisi(q):
        B("batu", q * 3.3, 0, 6.6, 1.6, .9, .9, q * .3), B("batugelap", q * 4, -.2, 5, 1.05), B("batu", q * 4.35, -.5, 3.3, 1.35, .9, 1.15), B("batumuda", q * 4.4, -.9, 1.7, 1.15, .95, .85)
        for i in range(3):
            B("batu", q * 4.4 + (i - 1) * .62, -1.75, 1.35, .45, .9, .95)
        B("batugelap", q * 1.45, 0, 2.2, 1.1), B("batu", q * 1.6, -.4, .75, 1.35, 1.05, .62)
        f.b("matabiru", q * .62, -2.05, 8, .3, .16, .22)
        for x, y, z, r in ((3.5, -.5, 7.7, 1.15), (2.8, -.2, 7.75, .8), (4.9, -.9, 3.9, .7), (1.7, -1.1, 1.3, .5)):
            f.h.gumpal("lumutbos", q * x, y, z, r, .5, .22, 12)
    f.dua(sisi)
    f.h.gumpal("lumutbos", -.4, -.4, 9.35, 1.2, .4, .2, 12), f.h.gumpal("lumutbos", 1.5, -2, 5.6, .6, .7, .2, 10)
    f.k.kotak("batugelap", 0, -2.22, 7.05, 1.3, .1, .14)
    for x, z in ((-.9, 9.75), (.3, 9.95)):
        f.b("putih", x, -.8, z, .16), f.b("bungak", x, -.95, z, .08)
    return f


def oni():
    f = Figur()
    f.b("onimerah", 0, 0, 4.6, 1.95, 1.35, 1.7), f.dua(lambda q: f.b("onimerah", q * .8, -.95, 5.2, .95, .55, .75))
    for z in (4.3, 3.8):
        f.dua(lambda q: f.b("onimerah", q * .4, -1.16, z, .42, .22, .24))
    f.b("onimerah", 0, -.3, 7.6, 2, 1.7, 1.75)

    def sisi(q):
        f.b("onimerah", q * 2.2, 0, 5.6, .95, .9, .9), f.t("onimerah", [(q * 2.3, 0, 5.6), (q * 3.1, -.3, 4.5), (q * 3.2, -1.1, 3.4)], [.75, .68, .58]), f.b("onimerah", q * 3.2, -1.3, 3, .68)
        f.t("emas", [(q * 3.17, -.85, 3.95), (q * 3.2, -1.1, 3.55)], .72)
        f.t("onimerah", [(q * .9, 0, 2.8), (q * 1.1, -.1, 1.5), (q * 1.1, 0, .5)], [.95, .7, .6]), f.b("onimerah", q * 1.15, -.5, .35, .72, 1.05, .4)
        for i in range(3):
            f.b("tulang", q * 1.15 + (i - 1) * .4, -1.45, .28, .15, .2, .15)
        f.t("tulang", [(q * 1.05, -.6, 8.9), (q * 1.8, -.7, 10), (q * 1.55, -.8, 11.2)], [.5, .38, .03])
        f.t("onimerah", [(q * 1.8, -.2, 7.7), (q * 2.8, 0, 8.3)], [.5, .05])
        f.t("tulang", [(q * .85, -2.0, 6.55), (q * .95, -2.15, 7.35)], [.23, .02])
    f.dua(sisi)
    f.mata(.8, -1.8, 7.85, .48, "hitam", "matakuning"), f.alis("rambutoni", 8.3, -1.85, 1.35, .5, .24)
    f.b("onitua", 0, -2, 7.35, .5, .4, .36), f.b("mulut", 0, -1.8, 6.65, 1.05, .35, .34)
    for i in range(6):
        f.t("tulang", [((i - 2.5) * .3, -2.1, 6.88), ((i - 2.5) * .3, -2.13, 6.6)], [.13, .04])
    r = np.random.default_rng(3)
    for i in range(46):   # rambut jabrik
        a, c = r.uniform(-.2, pi + .2), r.uniform(.1, 1.15)
        d = np.array([math.cos(a) * math.sin(c + .35), math.sin(a) * .9 + .15, math.cos(c) + .1])
        p = np.array([0, -.1, 7.8]) + d * [1.7, 1.45, 1.5]
        f.t("rambutoni", [tuple(p), tuple(p + d * .7), tuple(p + d * 1.25 + [0, 0, .35])], [.45, .32, .02], 8)
    for i in range(9):   # janggut
        x = (i - 4) * .36
        f.t("rambutoni", [(x, -1.5 + abs(x) * .3, 6.3 + abs(x) * .25), (x * .9, -1.75 + abs(x) * .3, 5.7), (x * .6, -1.75, 5.35 + abs(x) * .2)], [.3, .24, .02], 8)
    # cawat harimau
    f.h.tabung("harimau", [(0, 0, 3.5), (0, 0, 2.9), (0, 0, 2.1)], [1.75, 1.95, 2.15], 28)
    for i in range(12):
        a = 2 * pi * i / 12
        x, y = math.cos(a), math.sin(a)
        f.t("harimau", [(x * 1.9, y * 1.9, 2.3), (x * 2.1, y * 2.1, 1.5)], [.52, .05], 8), f.t("hitam", [(x * 1.82, y * 1.82, 3.3), (x * 2.02, y * 2.02, 2.8), (x * 2.12, y * 2.12, 2.35)], [.05, .14, .03], 6)
    # gada kanabo
    a, c = Vector((-3.2, -1.5, 3.1)), Vector((-5.2, -2.2, .6))
    f.h.tabung("kayutua", [a + (a - c) * .25, a, c], [.22, .26, .75], 18), f.b("kayutua", *c, .75)
    for i in range(22):
        t_, s_ = r.uniform(.3, 1), r.uniform(0, 2 * pi)
        p, d = a.lerp(c, t_), Vector((math.cos(s_) * .8, math.sin(s_), math.cos(s_) * -.6)).normalized()
        q = .26 + .49 * t_
        f.t("logam", [tuple(p + d * q * .9), tuple(p + d * (q + .28))], [.13, .02], 8)
    return f


def tengu():
    f = Figur()
    f.h.tabung("putihkain", [(0, 0, 5.9), (0, 0, 3.6), (0, 0, 2.3)], [1.3, 1.55, 1.9], 26), f.h.tabung("tomat", [(0, .05, 6), (0, .05, 3.7), (0, .05, 2.6)], [1.36, 1.62, 1.82], 26)
    f.t("putihkain", [(-.75, -1.05, 5.95), (0, -1.6, 4.4)], [.24, .28]), f.t("putihkain", [(.75, -1.05, 5.95), (0, -1.6, 4.4)], [.24, .28])
    f.h.tabung("putihkain", [(0, 0, 3.7), (0, 0, 3.25)], [1.72, 1.78], 26)
    f.dua(lambda q: f.b("putihkain", q * .45, -1.85, 3.45, .5, .2, .3)), f.b("putihkain", 0, -1.95, 3.45, .2)
    f.b("onimerah", 0, -.25, 7.6, 1.75, 1.5, 1.65)

    def sisi(q):
        f.t("putihkain", [(q * 1.15, 0, 5.5), (q * 2.1, -.3, 4.5), (q * 2.6, -.8, 3.7)], [.62, .85, 1]), f.b("onimerah", q * 2.65, -1.1, 3.35, .5)
        for z in (5.2, 4.3):
            f.b("putih", q * .85, -1.5, z, .34)
        f.t("hitamkain", [(q * .75, 0, 2.7), (q * .95, -.1, 1.7), (q * .9, 0, 1.1)], [.95, .95, .5]), f.t("putihkain", [(q * .9, 0, 1.25), (q * .9, 0, .75)], .42), f.b("putihkain", q * .9, -.35, .72, .45, .75, .28)
        f.k.kotak("papan", q * .9, -.35, .32, 1.05, 1.9, .18), f.k.kotak("papan", q * .9, -.85, 0, .95, .2, .34), f.k.kotak("papan", q * .9, .2, 0, .95, .2, .34)
        f.t("onimerah", [(q * 1.6, -.1, 7.6), (q * 2.5, .1, 8.2)], [.42, .04])
        for i in range(9):   # sayap: bulu berlapis
            u = i / 8
            p = (q * (1 + 2.9 * u ** .8), .9, 5.7 + 2.9 * math.sin(u * 2.1))
            e = (q * (1.7 + 4.3 * u), 1.25, 2.6 + 2.6 * u ** 1.6)
            f.t("bulu", [p, tuple((np.array(p) + e) / 2 + [q * .35, .05, 0]), e], [.42, .5, .06], 10)
            f.t("bulumuda", [p, tuple(np.array(p) * .62 + np.array(e) * .38 + [0, -.3, 0])], [.46, .12], 10)
        f.t("bulu", [(q * .8, .8, 5.6), (q * 2, .8, 7.6), (q * 3.4, .85, 8.7), (q * 4.2, .9, 8)], [.4, .55, .5, .25])
    f.dua(sisi)
    f.t("onimerah", [(0, -1.5, 7.5), (0, -2.6, 7.5), (0, -3.7, 7.75)], [.42, .34, .27]), f.b("onimerah", 0, -3.75, 7.77, .29)
    f.mata(.72, -1.58, 8, .4, "hitam", "matakuning"), f.alis("rambutoni", 8.45, -1.6, 1.15, .45, .25)
    f.dua(lambda q: f.t("rambutoni", [(q * .15, -1.85, 7), (q * .9, -1.75, 6.85), (q * 1.45, -1.3, 7.2)], [.2, .26, .03]))
    for i in range(9):
        x = (i - 4) * .34
        f.t("rambutoni", [(x, -1.25 + abs(x) * .3, 6.5 + abs(x) * .3), (x * .9, -1.5 + abs(x) * .3, 5.95), (x * .6, -1.5, 5.5 + abs(x) * .3)], [.32, .26, .02], 8)
    f.k.tabung("hitamkain", [(0, -.6, 9), (0, -.6, 9.55), (0, -.6, 9.9)], [.75, .7, .35], 6), f.t("tomat", [(-1.35, -1, 8.75), (0, -1.6, 9), (1.35, -1, 8.75)], .07)
    for i in range(7):   # kipas bulu
        a = -1.25 + i * .32
        f.t("tulang", [(-2.8, -1.5, 3.1), (-3.4 + .9 * math.sin(a - .9), -1.6, 2.6 + .8 * math.cos(a - .9)), (-3.6 + 2 * math.sin(a - .9), -1.6, 2.4 + 1.9 * math.cos(a - .9))], [.08, .3, .05], 10)
    f.b("tomat", -3.05, -1.75, 2.95, .26)
    return f


def ryu():
    f = Figur()
    jalur = [(3.9, .6, 4.9), (4.4, .6, 3.4), (3.6, .8, 1.7), (1.8, .9, .95), (-.4, .4, 1.15), (-1.7, 0, 2.3), (-1.3, 0, 3.9), (.4, .1, 5.1), (1.5, .1, 6.5), (.9, -.1, 8), (-.5, -.5, 8.5)]
    tebal = [.12, .45, .85, 1.2, 1.4, 1.45, 1.38, 1.25, 1.15, 1.05, .95]
    f.t("naga", jalur, tebal, 24)
    f.t("perutnaga", [(x - .22 * (i > 3), y - .42 * tebal[i], z - .12) for i, (x, y, z) in enumerate(jalur)][3:-1], [r * .82 for r in tebal[3:-1]], 24)
    P = [np.array(p, float) for p in jalur]   # surai di punggung
    for i in range(1, len(P) - 1):
        for u in (0, .33, .66):
            p, r = P[i] * (1 - u) + P[i + 1] * u, tebal[i] * (1 - u) + tebal[i + 1] * u
            d = P[i + 1] - P[i]
            nml = np.array([d[2], 0, -d[0]]) / (np.hypot(d[0], d[2]) + 1e-6)
            nml = nml if i > 5 else np.array([.35 if i < 3 else 0, 0, 1.])
            f.t("surai", [tuple(p + nml * r * .8), tuple(p + nml * (r + .4)), tuple(p + nml * (r + .85) + [.1, 0, .25])], [.36, .28, .02], 8)
    for a in (-.5, 0, .5):
        f.t("surai", [(3.9, .6, 4.8), (4 + a, .6, 5.6), (4.2 + a * 2.2, .6, 6.4)], [.3, .28, .02], 8)
    # kepala menghadap depan-kiri
    f.b("naga", -1.2, -1.1, 8.6, 1.4, 1.25, 1.1), f.b("naga", -1.75, -2.4, 8.2, .95, 1.15, .55), f.b("naga", -1.8, -2.1, 7.35, .8, 1, .3), f.b("mulut", -1.8, -2.5, 7.75, .78, .8, .3)
    f.dua(lambda q: f.b("naga", -1.85 + q * .42, -3.3, 8.45, .34, .34, .28))
    f.dua(lambda q: f.b("hitam", -1.9 + q * .4, -3.62, 8.45, .1, .06, .09))
    for i in range(5):
        f.dua(lambda q: f.t("putih", [(-1.8 + q * .72, -3.1 + i * .33, 7.98), (-1.8 + q * .72, -3.12 + i * .33, 7.62)], [.12, .01], 8))
    f.dua(lambda q: (f.b("matakuning", -1.4 + q * .72, -2.05, 8.98, .36, .25, .34), f.b("hitam", -1.42 + q * .7, -2.29, 8.97, .13, .08, .24), f.t("surai", [(-1.45 + q * .25, -2.25, 9.15), (-1.4 + q * .8, -2.15, 9.45), (-1.2 + q * 1.5, -1.6, 9.7)], [.16, .22, .02])))
    f.dua(lambda q: (f.t("tulang", [(-1.1 + q * .55, -.9, 9.4), (-.8 + q * .95, -.5, 10.5), (-.5 + q * 1, -.1, 11.5)], [.28, .2, .03]), f.t("tulang", [(-.85 + q * .9, -.55, 10.3), (-1.2 + q * 1.45, -.6, 11)], [.17, .02]), f.t("surai", [(-1 + q * 1.1, -.9, 8.5), (-.7 + q * 1.8, -.5, 8.9), (-.3 + q * 2.4, 0, 8.7)], [.5, .4, .02])))
    f.dua(lambda q: f.t("surai", [(-1.9 + q * .6, -3.3, 8.25), (-2.1 + q * 1.5, -3.4, 7.7), (-2 + q * 2, -3.2, 8.3), (-1.9 + q * 2.5, -3, 7.9)], [.11, .09, .07, .02]))
    for i in range(5):
        x = -1.8 + (i - 2) * .28
        f.t("surai", [(x, -2.4, 7.2), (x, -2.6, 6.7), (x - .05, -2.5, 6.2)], [.22, .17, .02], 8)
    # lengan + mutiara
    f.t("naga", [(-1.2, -.6, 4.4), (-2.6, -1.4, 4), (-3.3, -2, 4.9)], [.6, .5, .4]), f.t("naga", [(.6, -.9, 4.6), (1.5, -1.9, 3.8), (.9, -2.5, 3.2)], [.6, .5, .38])
    f.b("mutiara", -3.6, -2.4, 5.85, .85)
    for q in (-1, 0, 1):
        f.t("naga", [(-3.4 + q * .3, -2.3, 4.95), (-3.6 + q * .75, -3, 5.4), (-3.6 + q * .6, -3.2, 5.9)], [.22, .17, .05], 8), f.t("naga", [(.9 + q * .2, -2.5, 3.2), (.8 + q * .5, -2.95, 2.75)], [.2, .04], 8)
    f.dua(lambda q: (f.t("naga", [(.4 + q * 1.5, -.5, 1.2), (.4 + q * 1.9, -1.4, .7), (.4 + q * 1.9, -1.9, .35)], [.7, .5, .4]), *[f.t("tulang", [(.4 + q * 1.9 + k * .3, -2.1, .3), (.4 + q * 1.9 + k * .42, -2.6, .12)], [.17, .02], 8) for k in (-1, 0, 1)]))
    return f


def samurai():
    f = Figur()
    f.h.tabung("hitamkain", [(0, 0, 6.2), (0, 0, 3.4)], [1.25, 1.35], 24)
    for i in range(5):   # dada berlapis
        z = 5.95 - i * .5
        f.k.tabung("zirah", [(0, 0, z), (0, 0, z - .46)], [1.42 + i * .03, 1.52 + i * .03], 16), f.k.tabung("ungu", [(0, 0, z - .42), (0, 0, z - .52)], [1.56 + i * .03] * 2, 16)
    f.h.tabung("ungu", [(0, 0, 3.55), (0, 0, 3.15)], [1.66, 1.7], 24), f.dua(lambda q: (f.b("ungu", q * .42, -1.75, 3.35, .45, .2, .28), f.t("ungu", [(q * .15, -1.8, 3.2), (q * .4, -1.95, 2.2)], [.18, .22])))
    for i in range(7):   # rok lempeng
        a = 2 * pi * i / 7 - pi / 2
        x, y = math.cos(a), math.sin(a)
        for j in range(3):
            r_ = 1.6 + j * .22
            f.k.kotak("zirah", x * r_, y * r_, 2.6 - j * .55, 1.35 + j * .12, .22, .5, a + pi / 2), f.k.kotak("ungu", x * (r_ + .06), y * (r_ + .06), 2.55 - j * .55, 1.35 + j * .12, .24, .09, a + pi / 2)

    def sisi(q):
        for j in range(4):   # pelindung bahu
            f.k.kotak("zirah", q * (1.95 + j * .2), -.1, 5.55 - j * .48, 1.15, 1.9, .42, 0, q * .35), f.k.kotak("ungu", q * (1.95 + j * .2), -.12, 5.5 - j * .48, 1.18, 1.94, .1, 0, q * .35)
        f.t("hitamkain", [(q * 1.6, 0, 5.6), (q * 2.5, -.3, 4.4), (q * 2.6, -1, 3.4)], [.55, .55, .45]), f.k.tabung("zirah", [(q * 2.55, -.6, 4), (q * 2.6, -1, 3.4)], [.58, .52], 10), f.b("hitam", q * 2.62, -1.2, 3.1, .46)
        f.t("hitamkain", [(q * .8, 0, 2.6), (q * .95, 0, 1.4), (q * .95, 0, .5)], [.8, .62, .5]), f.k.tabung("zirah", [(q * .95, -.12, 1.55), (q * .95, -.1, .45)], [.66, .56], 10), f.b("zirah", q * .95, -.55, 1.7, .42, .25, .4), f.b("hitam", q * .97, -.4, .3, .58, .95, .33)
        f.t("ungu", [(q * .35, -1.65, 9), (q * 1, -1.75, 10), (q * 1.55, -1.6, 11.2), (q * 1.35, -1.55, 11.9)], [.24, .32, .24, .03])
        f.b("matabos", q * .5, -1.5, 7.55, .3, .14, .15, putar=q * -.35)
        f.k.kotak("zirah", q * 1.75, -.4, 7.5, .25, 1.5, 1.1, 0, q * .45), f.k.kotak("ungu", q * 1.8, -.4, 7.45, .3, 1.52, .12, 0, q * .45)
        for z, l in ((8, .5), (8.6, .3)):
            f.t("apiungu", [(q * 2.9, .5, 4.6 + (z - 8) * 3), (q * 3.2, .5, 5.4 + (z - 8) * 3), (q * 2.95, .5, 6.3 + (z - 8) * 3)], [l * .6, l * .5, .02], 8)
    f.dua(sisi)
    f.b("hitam", 0, -.2, 7.5, 1.4, 1.3, 1.35), f.b("zirah", 0, -.45, 7.05, 1.15, 1.2, .8)
    f.dua(lambda q: f.t("tulang", [(q * .35, -1.62, 6.75), (q * .4, -1.72, 7.1)], [.1, .01], 8)), f.b("mulut", 0, -1.58, 6.8, .5, .12, .16), f.b("zirah", 0, -1.62, 7.3, .2, .22, .28)
    # helm
    v = f.h
    v.tabung("zirah", [(0, -.1, 8), (0, -.1, 8.7), (0, -.1, 9.3), (0, -.1, 9.65)], [1.72, 1.6, 1.1, .25], 24)
    for i in range(12):
        a = 2 * pi * i / 12
        f.t("ungu", [(1.72 * math.cos(a), -.1 + 1.72 * math.sin(a), 8.05), (1.6 * math.cos(a), -.1 + 1.6 * math.sin(a), 8.7), (.3 * math.cos(a), -.1 + .3 * math.sin(a), 9.62)], .05, 6)
    for i in range(3):
        f.k.tabung("zirah", [(0, .25, 8 - i * .42), (0, .4, 7.6 - i * .42)], [1.72 + i * .16, 1.9 + i * .16], 20) if i == 0 else None
    f.b("emas", 0, -1.75, 8.7, .32, .14, .32), f.b("emas", 0, -.1, 9.75, .22)
    # pedang menyala
    a, c = np.array([-2.65, -1.4, 3.1]), np.array([-5.6, -2, .9])
    f.t("ungu", [tuple(a + (a - c) * .28), tuple(a)], .17), f.b("emas", *a, .4, .4, .14, putar=.9)
    f.t("pedang", [tuple(a), tuple((a + c) / 2 + [-.15, 0, -.2]), tuple(c)], [.26, .28, .03], 6)
    return f


def karakasa():
    """から傘お化け: payung tua bermata satu yang melompat dengan satu kaki"""
    f = Figur()
    n, v, F = 64, [], []
    prof = [(.12, 10.6), (.9, 10.1), (1.9, 9), (2.8, 7.6), (3.5, 6.1), (3.95, 4.7), (3.7, 4.55), (3.2, 5.6), (.4, 6.4)]
    for i, (r, z) in enumerate(prof):
        for j in range(n):
            a = 2 * pi * j / n
            q = 1 + .06 * abs(math.sin(a * 6)) * min(1, i / 3) - (.09 * (i in (5, 6)) * (1 - abs(math.sin(a * 6))))
            v.append((r * q * math.cos(a), r * q * math.sin(a), z))
    for i in range(len(prof) - 1):
        for j in range(n):
            F.append((i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n))
    f.h.mesh("payung", v, F)
    for k in range(12):   # rusuk bambu di atas kertas
        a = 2 * pi * k / 12
        f.t("payungtua", [(r * .98 * math.cos(a), r * .98 * math.sin(a), z + .06) for r, z in prof[1:6]], [.05, .08, .09, .1, .12], 6), f.b("tulang", 3.98 * math.cos(a), 3.98 * math.sin(a), 4.66, .16)
    f.h.tabung("kayutua", [(0, 0, 10.4), (0, 0, 11.4)], [.24, .16], 12), f.b("payungtua", 0, 0, 10.55, .5, .5, .3)
    f.b("putih", 0, -2.55, 7.3, 1.35, .7, 1.35), f.b("matakuning", 0, -3.02, 7.25, .8, .38, .85), f.b("hitam", 0, -3.3, 7.25, .4, .22, .5), f.b("putih", .22, -3.48, 7.6, .16, .08, .16)
    f.t("payungtua", [(-1.5, -2.35, 8.5), (0, -2.7, 9), (1.5, -2.35, 8.5)], [.12, .3, .12])
    f.b("mulut", 0, -3.45, 5.35, 1.5, .5, .5), f.dua(lambda q: f.t("tulang", [(q * .8, -3.85, 5.7), (q * .82, -3.95, 5.15)], [.2, .02]))
    f.t("lidah", [(0, -3.5, 5.2), (.1, -4.5, 4.9), (.35, -5, 3.9), (.2, -4.9, 2.7), (.7, -5.3, 1.9)], [.5, .62, .66, .55, .1])
    f.dua(lambda q: (f.t("kulitoni", [(q * 3.3, -.6, 6), (q * 4.6, -1.3, 6.6), (q * 5.2, -1.7, 7.9)], [.3, .27, .24]), f.b("kulitoni", q * 5.25, -1.8, 8.2, .42), *[f.t("kulitoni", [(q * 5.25, -1.85, 8.3), (q * 5.25 + k * .42, -2, 8.95)], [.15, .08], 8) for k in (-1, 0, 1)]))
    f.t("kulitoni", [(0, 0, 5.9), (.1, .1, 3.9), (-.1, 0, 2), (0, 0, .9)], [.62, .58, .5, .42]), f.b("kulitoni", 0, -.35, .75, .5, .85, .36)
    f.t("tomat", [(-.42, .1, .95), (0, -.65, 1.12), (.42, .1, .95)], .12), f.k.kotak("papan", 0, -.3, .28, 1.2, 2.2, .2), f.k.kotak("papan", 0, -.9, 0, 1.1, .24, .3), f.k.kotak("papan", 0, .4, 0, 1.1, .24, .3)
    return f


def hitodama():
    """人魂: api arwah biru dengan dua anak api"""
    f = Figur()

    def api(x, y, z, s, wajah):
        B = lambda m, a, q, h, *r: f.b(m, x + a * s, y + q * s, z + h * s, *[v * s for v in r])
        f.t("apibiru", [(x + a * s, y + q * s, z + h * s) for a, q, h in ((0, 0, 1.2), (0, 0, 2.6), (.15, 0, 4.4), (-.3, 0, 6), (.55, 0, 7.4), (.1, 0, 8.8))], [v * s for v in (.7, 2.5, 2.2, 1.35, .7, .04)], 26)
        for k in range(7):   # lidah api di belakang dan samping; wajahnya terbuka
            a = -.35 + (pi + .7) * k / 6
            c, q = math.cos(a), math.sin(a)
            h = 4.6 + .9 * (k % 3)
            f.t("apimuda" if k % 2 else "apibiru", [(x + c * 1.7 * s, y + q * 1.7 * s, z + 2.2 * s), (x + c * 2.55 * s, y + q * 2.4 * s, z + 3.5 * s), (x + c * 2.2 * s, y + q * 2.1 * s, z + h * s), (x + c * 2.7 * s, y + q * 2.4 * s, z + (h + 1.1) * s)], [.6 * s, .8 * s, .42 * s, .02], 10)
        B("apiputih", 0, -.95, 2.5, 1.75, 1.7, 1.65)
        if wajah:
            f.dua(lambda q: (B("hitam", q * .75, -2.58, 3, .3, .16, .5), B("putih", q * .75 + .08, -2.74, 3.22, .09, .05, .13), B("lidah", q * 1.25, -2.42, 2.3, .28, .1, .16)))
            B("mulut", 0, -2.66, 2.15, .62, .16, .42), B("lidah", 0, -2.78, 1.95, .36, .1, .18), f.dua(lambda q: f.t("tulang", [(x + q * .38 * s, y - 2.8 * s, z + 2.48 * s), (x + q * .38 * s, y - 2.84 * s, z + 2.12 * s)], [.12 * s, .01], 8))
        else:
            f.dua(lambda q: B("hitam", q * .7, -2.6, 2.8, .32, .16, .42))
    api(0, 0, .4, 1.12, True), api(-4, -.6, 4.6, .42, False), api(4.1, -.4, 2.4, .48, False)
    f.t("tasbih", [(3 * math.cos(a), 2.9 * math.sin(a) - .1, 1.6 + .25 * math.sin(a * 2)) for a in np.linspace(0, 2 * pi, 17)], .07, 6)
    for k in range(20):   # tasbih kayu mengelilingi badannya
        a = 2 * pi * k / 20
        f.b("tomat" if k % 5 == 0 else "kayutua", 3 * math.cos(a), 2.9 * math.sin(a) - .1, 1.6 + .25 * math.sin(a * 2), .4 if k % 5 == 0 else .31)
    return f


def kappa():
    """河童: penunggu sungai dengan cekungan air di kepala, membawa mentimun"""
    f = Figur()
    f.b("kappa", 0, 0, 3.9, 2, 1.5, 2.1), f.b("perutkappa", 0, -.62, 3.8, 1.5, 1.08, 1.75)
    for z in (4.7, 3.9, 3.1):
        f.t("kappatua", [(-1.1, -1.45, z), (0, -1.76, z - .08), (1.1, -1.45, z)], .05, 6)
    f.b("tempurung", 0, 1.15, 4.1, 2.35, 1.1, 2.5)
    for x, z in ((0, 4.1), (-1.15, 5), (1.15, 5), (-1.15, 3.2), (1.15, 3.2), (0, 5.7), (0, 2.5)):
        f.b("tempurungmuda", x, 1.9, z, .62, .42, .58)
    f.t("tempurungmuda", [(-2.3, .8, 4.1), (-1.6, .8, 6), (0, .7, 6.6), (1.6, .8, 6), (2.3, .8, 4.1), (1.6, .8, 2.1), (0, .8, 1.5), (-1.6, .8, 2.1), (-2.3, .8, 4.1)], .24, 10)
    f.b("kappa", 0, -.2, 7.7, 2.05, 1.75, 1.7)
    for i in range(26):   # rambut lurus mengelilingi cekungan
        a = 2 * pi * i / 26
        c, q = math.cos(a), math.sin(a)
        f.t("rambutkappa", [(c * 1.25, q * 1.1 - .15, 9.15), (c * 2, q * 1.72 - .15, 8.75), (c * 2.35, q * 2.05 - .15, 7.9 + (.35 if q < -.3 else -.2))], [.34, .36, .04], 8)
    f.b("tulang", 0, -.15, 9.3, 1.4, 1.25, .28), f.b("airjernihbos", 0, -.15, 9.47, 1.16, 1.02, .2)
    f.mata(.82, -1.66, 7.95, .52, "hitam", "matakuning"), f.alis("kappatua", 8.45, -1.8, .9, .15, .16, .4)
    f.b("paruh", 0, -2.05, 7.05, 1.05, 1.05, .34), f.b("paruhtua", 0, -1.95, 6.72, .85, .85, .24), f.dua(lambda q: f.b("hitam", q * .28, -2.95, 7.22, .09, .07, .07))

    def sisi(q):
        f.t("kappa", [(q * 1.6, -.1, 5.2), (q * 2.7, -.6, 4.4), (q * 3, -1.6, 4.4 if q > 0 else 3.4)], [.62, .52, .45]), f.b("kappa", q * 3.05, -1.85, 4.5 if q > 0 else 3.3, .55)
        f.t("kappa", [(q * .95, 0, 2.5), (q * 1.3, -.2, 1.5), (q * 1.25, 0, .6)], [.8, .68, .55])
        f.b("kappatua", q * 1.35, -.75, .3, .95, 1.25, .26)
        for k in (-1, 0, 1):
            f.t("kappatua", [(q * 1.35 + k * .3, -1.2, .3), (q * 1.35 + k * .62, -2.15, .22)], [.24, .1], 8), f.b("tulang", q * 1.35 + k * .64, -2.2, .2, .1)
    f.dua(sisi)
    f.t("mentimun", [(3.05, -2.3, 2.6), (3.15, -2.35, 4.6), (2.95, -2.3, 6.4), (2.6, -2.2, 7.4)], [.42, .56, .52, .3], 16), f.b("bungak", 2.52, -2.18, 7.6, .2)
    for z in (3.2, 4.1, 5.3, 6.1):
        f.b("mentimunmuda", 3.1 - .02 * z, -2.85, z, .1, .08, .16)
    return f


def nekomata():
    """猫又: kucing tua berekor dua, api kecil di ujung ekornya"""
    f = Figur()
    f.b("kucing", 0, .2, 3, 2, 1.8, 2.5), f.b("putihkain", 0, -.95, 3.1, 1.35, 1, 1.75)
    f.b("kucing", 0, -.5, 7, 2.55, 2.05, 2), f.b("putihkain", 0, -2.05, 6.3, 1.15, .7, .75), f.b("belang", 0, -.9, 8.35, .8, 1.3, .75)
    f.dua(lambda q: f.b("belang", q * 1.75, -.7, 7.7, .95, 1.4, .9))

    def sisi(q):
        f.t("kucing", [(q * 1.25, -.4, 8.2), (q * 1.75, -.4, 9.6), (q * 2.05, -.35, 10.4)], [1.05, .6, .04], 14), f.t("lidah", [(q * 1.38, -1.05, 8.6), (q * 1.8, -.82, 9.9)], [.52, .04], 12)
        f.t("kucing", [(q * 1.3, -.9, 3.6), (q * 1.45, -1.7, 2), (q * 1.2, -1.95, .8)], [.72, .62, .56]), f.b("putihkain", q * 1.18, -2.2, .5, .72, .85, .46)
        f.b("kucing", q * 1.95, .1, 1.35, 1.05, 1.5, 1.25), f.b("putihkain", q * 2.05, -1.35, .42, .68, .95, .38)
        for z, w in ((6.55, .25), (6.2, 0), (5.85, -.25)):
            f.t("tulang", [(q * 1.05, -2.45, z - .05), (q * 2.3, -2.4, z + w * .5), (q * 3.4, -2, z + w)], [.05, .045, .015], 6)
        f.t("kucing", [(q * .5, 1.5, 1.6), (q * 2.3, 2.3, 2), (q * 3.8, 2, 4.2), (q * 3.2, 1.6, 6.4), (q * 4.4, 1.4, 8.3)], [.62, .62, .58, .52, .4], 14)
        for z, x in ((3.6, 3.62), (5.1, 3.6), (6.7, 3.35)):
            f.b("belang", q * x, 1.8, z, .66, .66, .34)
        f.t("apibiru", [(q * 4.45, 1.4, 8.1), (q * 4.6, 1.35, 9), (q * 4.35, 1.35, 9.9), (q * 4.7, 1.3, 10.9)], [.4, .78, .48, .03], 14), f.b("apiputih", q * 4.55, .95, 9, .42, .4, .55)
        f.b("matakuning", q * 1.05, -2.35, 7.1, .55, .3, .55, putar=q * -.2), f.b("hitam", q * 1.05, -2.62, 7.1, .15, .1, .46), f.b("putih", q * 1.05 + .16, -2.7, 7.35, .1, .05, .1)
    f.dua(sisi)
    f.b("lidah", 0, -2.75, 6.62, .24, .16, .17), f.dua(lambda q: f.t("mulut", [(0, -2.78, 6.45), (q * .3, -2.78, 6.12), (q * .75, -2.62, 6.3)], .07, 6)), f.dua(lambda q: f.t("tulang", [(q * .42, -2.72, 6.15), (q * .42, -2.74, 5.75)], [.13, .01], 8))
    f.alis("belang", 7.85, -2.45, 1, .3, .16, .55)
    f.t("tomat", [(1.75 * math.cos(a), 1.5 * math.sin(a) - .3, 5.15 + .12 * math.sin(a)) for a in np.linspace(0, 2 * pi, 13)], .24, 10), f.b("emas", 0, -2, 4.85, .5), f.k.kotak("hitam", 0, -2.46, 4.62, .62, .08, .1)
    return f


def daruma():
    """だるま: boneka tekad merah raksasa, sebelah matanya belum dilukis"""
    f = Figur()
    n, v, F = 48, [], []
    prof = [(4.1 * math.sin(a) ** .8, 4.6 - 4.75 * math.cos(a) * (1 if a > pi / 2 else .97)) for a in np.linspace(pi, 0, 30)]
    for i, (r, z) in enumerate(prof):
        for j in range(n):
            a = 2 * pi * j / n
            v.append((r * math.cos(a), r * .92 * math.sin(a), z))
    for i in range(len(prof) - 1):
        for j in range(n):
            F.append((i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n))
    f.h.mesh("darumamerah", v, F)
    f.b("kulitdaruma", 0, -1.95, 6.35, 2.55, 1.65, 1.9)
    f.t("emas", [(2.62 * math.cos(a), -2.2 - .72 * (1 - abs(math.cos(a))) , 6.35 + 1.95 * math.sin(a)) for a in np.linspace(0, 2 * pi, 25)], .15, 8)
    f.dua(lambda q: (f.b("putih", q * 1.08, -3.35, 6.75, .85, .35, .85), f.t("hitam", [(q * 1.08 + .87 * math.cos(a), -3.45, 6.75 + .87 * math.sin(a)) for a in np.linspace(0, 2 * pi, 17)], .07, 6)))
    f.b("hitam", 1.0, -3.65, 6.72, .42, .14, .42), f.b("putih", 1.14, -3.78, 6.9, .12, .06, .12)   # mata kiri menunggu dilukis kalau menang
    f.dua(lambda q: [f.t("rambutoni", [(q * (.35 + k * .28), -3.42 + k * .06, 7.72 + k * .1), (q * (.75 + k * .4), -3.45 + k * .1, 8.2 + k * .06), (q * (1.4 + k * .35), -3.05 + k * .15, 8.35 - k * .1)], [.13, .2, .03], 8) for k in range(4)])
    f.dua(lambda q: [f.t("rambutoni", [(q * (.3 + k * .15), -3.62, 5.72 - k * .06), (q * (1 + k * .18), -3.55, 5.5 - k * .22), (q * (1.9 + k * .1), -3.2, 5.6 - k * .34)], [.12, .17, .02], 8) for k in range(4)])
    f.b("kulitdaruma", 0, -3.65, 6.2, .36, .3, .3), f.b("mulut", 0, -3.72, 5.1, .95, .24, .34)
    for i in range(6):
        f.k.kotak("putih", (i - 2.5) * .27, -3.95, 4.98, .24, .08, .26)
    f.dua(lambda q: [f.t("emas", [(q * (1.7 + k * .55), -3.25 + k * .42, 4.3 - k * .2), (q * (1.4 + k * .75), -3.5 + k * .45, 2.9), (q * (.9 + k * .6), -3.45 + k * .3, 1.5 + k * .1)], [.05, .15, .05], 8) for k in range(3)])
    g = f.k
    g.tulis("福", 0, -3.98, 2.95, 2.1, "emas", tebal=.12)
    f.h.tabung("putihkain", [(0, 0, 8.75), (0, 0, 8.4)], [2.62, 2.98], 32), f.b("putihkain", 1.6, -2.5, 8.6, .4), f.dua(lambda q: f.t("putihkain", [(1.6, -2.6, 8.55), (1.6 + q * .7, -3, 9 + q * .2), (1.6 + q * 1.5, -3, 8.9 + q * .5)], [.2, .3, .1], 8))   # hachimaki
    f.dua(lambda q: (f.t("kulitoni", [(q * 3.7, -.5, 5), (q * 4.8, -1.3, 4.3), (q * 5, -2.2, 5.3)], [.6, .56, .5]), f.b("kulitoni", q * 5, -2.35, 5.8, .82, .78, .75), *[f.b("kulitoni", q * 5 + k * .36, -3, 5.85, .24, .24, .3) for k in (-1.4, -.45, .45, 1.4)]))
    return f


def kitsune():
    """九尾の狐: rubah putih berekor sembilan"""
    f = Figur()
    for k in range(9):
        a = (k - 4) * .33
        c, q = math.sin(a), math.cos(a)
        P = [(c * .5, 1.3, 2.4), (c * 2.6, 2.1 + .12 * (k % 2), 2.8 + q * 1.8), (c * 4.6, 2.2, 3.2 + q * 4.4), (c * 5, 2, 3.8 + q * 6.6), (c * 4.5, 1.8, 4.2 + q * 7.8)]
        f.t("bulurubah", P[:4], [.35, .8, 1.05, .72], 14), f.t("emasrubah", P[3:], [.74, .03], 14)
    f.b("bulurubah", 0, .3, 3.1, 1.6, 1.6, 2.3), f.b("putih", 0, -.85, 4, 1.25, .95, 1.5)
    for i in range(9):   # bulu dada
        x = (i - 4) * .27
        f.t("putih", [(x, -1.4, 5), (x * 1.15, -1.95, 4.1), (x * .6, -1.75, 3.2 + abs(x) * .4)], [.36, .32, .02], 8)
    f.b("bulurubah", 0, -.6, 7, 1.85, 1.6, 1.55), f.t("bulurubah", [(0, -1.6, 6.7), (0, -2.7, 6.35), (0, -3.5, 6.25)], [1.02, .62, .3], 16), f.b("hitam", 0, -3.72, 6.4, .24, .2, .2), f.t("mulut", [(-.75, -2.5, 5.98), (0, -3.35, 5.98), (.75, -2.5, 5.98)], .06, 6)

    def sisi(q):
        f.t("bulurubah", [(q * .95, -.4, 7.9), (q * 1.5, -.3, 9.5), (q * 1.75, -.2, 10.8)], [.85, .55, .03], 14), f.t("tomat", [(q * 1.05, -.98, 8.3), (q * 1.5, -.75, 9.9)], [.42, .03], 12)
        f.b("tomat", q * .98, -1.98, 7.3, .62, .22, .3, putar=q * -.45), f.b("matakuning", q * .98, -2.12, 7.28, .42, .16, .2, putar=q * -.45), f.b("hitam", q * .96, -2.26, 7.28, .1, .06, .19)
        f.t("tomat", [(q * .5, -2.1, 8.05), (q * 1.05, -2, 8.45)], [.16, .03], 8), f.t("tomat", [(q * 1.6, -1.55, 6.55), (q * 2.05, -1.1, 6.9)], [.13, .02], 8), f.t("tomat", [(q * 1.55, -1.5, 6.2), (q * 2, -1.05, 6.35)], [.12, .02], 8)
        for i in range(4):
            f.t("bulurubah", [(q * 1.4, -.8, 6.6 - i * .25), (q * (2.2 - i * .1), -.6, 5.9 - i * .35), (q * (2.6 - i * .2), -.5, 5.1 - i * .35)], [.4, .32, .02], 8)
        f.t("bulurubah", [(q * .85, -.7, 3.8), (q * .95, -1.35, 2.1), (q * .9, -1.5, .7)], [.66, .5, .42]), f.b("putih", q * .9, -1.75, .42, .55, .75, .38), f.b("bulurubah", q * 1.55, .2, 1.35, .95, 1.4, 1.2), f.b("putih", q * 1.65, -1.05, .38, .55, .8, .34)
    f.dua(sisi)
    f.t("tomat", [(0, -2.02, 7.9), (0, -1.85, 8.55)], [.22, .03], 8), f.b("mutiara", 0, -2.5, 2.1, .8)
    for q in (-1, 1):
        f.t("apibiru", [(q * 3.6, -1.6, 1.2), (q * 3.75, -1.6, 2), (q * 3.55, -1.6, 3), (q * 3.8, -1.6, 3.8)], [.25, .62, .4, .02], 12), f.b("apiputih", q * 3.7, -2, 1.95, .34, .3, .45)
    return f


def kumo():
    """土蜘蛛: laba-laba raksasa berzirah batu dengan topeng"""
    f = Figur()
    f.b("laba", 0, 2, 5, 3.1, 3, 2.7), f.b("laba", 0, -1, 4.2, 1.9, 1.7, 1.5)
    for i, (x, z, r) in enumerate(((0, 7.3, .75), (-1.3, 6.9, .55), (1.3, 6.9, .55), (-2.2, 5.9, .45), (2.2, 5.9, .45), (0, 6.3, .5))):
        f.b("matamerah" if i == 0 else "ungu", x, 1.3 - (i == 5) * 1.6 + abs(x) * .1, z, r, r * .9, r * .6)
    for k in range(7):   # belang di perut
        a = (k - 3) * .4
        f.t("ungu", [(3 * math.sin(a) * .5, 3.2, 7.5 - abs(a) * .2), (3.1 * math.sin(a), 2.6, 6.6 - abs(a) * .6), (3.05 * math.sin(a), 1, 6.2 - abs(a) * .9)], [.05, .17, .04], 8)

    def sisi(q):
        for k, (dx, dy, h) in enumerate(((4.3, -4, 7.4), (5.6, -1.6, 8), (5.7, 1.6, 7.6), (4.7, 4.3, 7))):
            a, b_, c = (q * 1.3, -1.2 + k * .5, 4.4), (q * dx * .62, dy * .55, h), (q * dx, dy, .1)
            m = (q * (dx * .92), dy * .85, h * .5)
            f.t("laba", [a, b_, m, c], [.6, .52, .42, .06], 12), f.b("labatua", *b_, .66), f.b("labatua", *m, .5)
            f.t("tomat", [tuple(np.array(m) * .62 + np.array(c) * .38 + [0, 0, .1]), tuple(np.array(m) * .4 + np.array(c) * .6)], [.36, .3], 10)
        f.t("laba", [(q * .75, -2.5, 3.6), (q * 1.15, -3.5, 3), (q * .75, -3.9, 2)], [.42, .36, .2]), f.t("tulang", [(q * .75, -3.85, 2.15), (q * .35, -3.8, 1.1)], [.24, .02], 10)
        f.b("hitam", q * .72, -3.12, 5.1, .56, .26, .42, putar=q * -.35), f.b("matamerah", q * .7, -3.34, 5.08, .3, .14, .2, putar=q * -.35), f.b("matamerah", q * 1.35, -2.55, 6.05, .24, .16, .2), f.b("matamerah", q * .55, -2.75, 6.25, .2, .14, .18)
        f.t("tulang", [(q * .95, -1.9, 6.2), (q * 1.7, -1.9, 7.4), (q * 1.45, -2, 8.5)], [.42, .3, .03], 12)
    f.dua(sisi)
    f.b("topeng", 0, -2.2, 4.75, 1.6, 1.05, 1.75), f.b("topeng", 0, -3.2, 4.5, .28, .3, .42), f.b("mulut", 0, -2.95, 3.65, .85, .35, .3)
    for i in range(6):
        f.t("tulang", [((i - 2.5) * .26, -3.28, 3.85), ((i - 2.5) * .26, -3.32, 3.5)], [.12, .02], 8)
    f.dua(lambda q: f.t("tomat", [(q * .3, -3.2, 5.6), (q * 1.15, -2.9, 5.95)], [.16, .04], 8)), f.t("tomat", [(0, -3.1, 5.9), (0, -2.75, 6.4)], [.2, .03], 8)
    for i in range(7):   # surai di balik topeng
        a = (i - 3) * .42
        f.t("rambutoni", [(1.2 * math.sin(a), -1.7, 5.9 + .3 * math.cos(a)), (2 * math.sin(a), -1.5, 6.8 + .7 * math.cos(a)), (2.7 * math.sin(a), -1.1, 7.2 + 1.2 * math.cos(a))], [.42, .32, .02], 8)
    return f


def gasha():
    """がしゃどくろ: tengkorak raksasa yang muncul dari dalam tanah"""
    f = Figur()
    f.b("tulang", 0, -.3, 8.6, 2.5, 2.2, 2.05), f.b("tulang", 0, -1.2, 7.15, 1.7, 1.45, .95)
    f.dua(lambda q: (f.b("hitam", q * .98, -2.05, 8.35, .78, .62, .72), f.b("matabos", q * .95, -2.52, 8.3, .3, .2, .32), f.b("tulang", q * 1.75, -1.35, 7.6, .55, .7, .45), f.t("tulangtua", [(q * .4, -2.4, 9.2), (q * 1.1, -2.42, 9.3), (q * 1.9, -1.9, 8.85)], [.2, .24, .1], 8)))
    f.b("hitam", 0, -2.42, 7.6, .28, .3, .36)
    f.k.kotak("hitam", 0, -1.9, 6.3, 2.1, 1, .5), f.b("tulang", 0, -1.05, 5.75, 1.55, 1.4, .55)
    for i in range(7):
        x = (i - 3) * .34
        f.b("putih", x, -2.42 + abs(x) * .22, 6.72, .16, .15, .3), f.b("putih", x * .95, -2.3 + abs(x) * .22, 6.18, .15, .14, .25)
    f.t("tulangtua", [(.6, -1.5, 10.35), (.9, -2, 9.8), (.55, -2.25, 9.55), (.85, -2.4, 9.25)], .05, 6)   # retak
    for k in range(5):
        f.b("tulang", 0, .35, 5.3 - k * .85, .5, .5, .36), f.b("tulangtua", 0, .85, 5.3 - k * .85, .2, .4, .2)

    def sisi(q):
        for k, (w, z) in enumerate(((1.7, 4.9), (2.05, 4.05), (2.1, 3.2), (1.8, 2.35))):
            f.t("tulang", [(q * .3, .4, z + .3), (q * w, .1, z + .2), (q * w * .95, -1.1, z - .2), (q * .35, -1.6, z - .1)], [.2, .27, .25, .16], 10)
        f.t("tulang", [(q * .3, -1.1, 5.35), (q * 2.6, -.2, 5.6)], [.22, .3], 10), f.b("tulang", q * 2.9, 0, 5.4, .72)
        t = 1 if q > 0 else 0   # tangan kanan terangkat, tangan kiri mencengkeram tanah
        S, T = ((4.4, -.4, 7), (4.7, -1.4, 9.2)) if t else ((-4.5, -.6, 3.8), (-4.6, -2, 1.3))
        f.t("tulang", [(q * 2.9, 0, 5.3), S], [.36, .3], 10), f.b("tulang", *S, .5), f.t("tulang", [S, T], [.3, .24], 10), f.t("tulangtua", [tuple(np.array(S) + [.3 * q, .2, 0]), tuple(np.array(T) + [.25 * q, .15, 0])], .14, 8), f.b("tulang", *T, .52, .45, .4)
        for k in range(4):
            d = (k - 1.5) * .42
            P = [T, (T[0] + d * 1.5, T[1] - .5, T[2] + .9), (T[0] + d * 2, T[1] - 1.1, T[2] + 1.6), (T[0] + d * 2, T[1] - 1.8, T[2] + 1.5)] if t else [T, (T[0] + d * 1.5, T[1] - .9, T[2] - .1), (T[0] + d * 2, T[1] - 1.7, T[2] - .5), (T[0] + d * 2.1, T[1] - 2.1, .05)]
            f.t("tulang", P, [.18, .17, .15, .03], 8), f.b("tulang", *P[1], .2), f.b("tulang", *P[2], .18)
    f.dua(sisi)
    f.b("tulangtua", 0, .3, 1.4, 1.7, 1.1, .8)
    r = np.random.default_rng(5)
    for k in range(18):   # tanah retak di sekelilingnya
        a = 2 * pi * k / 18
        d = r.uniform(2.4, 3.3)
        f.b("batugelap", d * math.cos(a), d * .8 * math.sin(a), .25, r.uniform(.5, .95), r.uniform(.5, .8), r.uniform(.35, .8), 4, True, r.uniform(0, 1))
    for q in (-1, 1):
        f.t("apiungu", [(q * 3.6, 1, 1), (q * 3.8, 1, 1.9), (q * 3.5, 1, 2.9), (q * 3.9, 1, 3.9)], [.25, .6, .4, .02], 12)
    return f


BOS = {"slime": slime, "golem": golem, "oni": oni, "tengu": tengu, "ryu": ryu, "samurai": samurai, "karakasa": karakasa, "hitodama": hitodama, "kappa": kappa, "nekomata": nekomata, "daruma": daruma, "kitsune": kitsune, "kumo": kumo, "gasha": gasha}


def warna():
    for n, w, k in (("lendir", "#a45be0", .15), ("lendirtua", "#6a2ba8", .3), ("lidah", "#f07aa6", .5), ("mulut", "#3a1030", .6), ("lumutbos", "#6f9e3c", .95), ("onimerah", "#d9352b", .7), ("onitua", "#b8261f", .7), ("rambutoni", "#33221f", .9),
                    ("tulang", "#f3e6c4", .6), ("harimau", "#f0a62f", .9), ("putihkain", "#f4ecdc", .95), ("hitamkain", "#2c2a35", .95), ("bulu", "#2a2d3c", .85), ("bulumuda", "#454a60", .85), ("naga", "#2f7fd0", .55), ("perutnaga", "#f1dfae", .7),
                    ("surai", "#35c0b2", .8), ("zirah", "#3c3657", .5), ("ungu", "#8a4fd0", .8)):
        bahan(n, w, k, .08)
    for n, w, k in (("payung", "#a4453a", .85), ("payungtua", "#5d2320", .85), ("kulitoni", "#e8b28e", .75), ("tasbih", "#3a2a22", .9), ("kappa", "#5fa85a", .6), ("kappatua", "#3f7d48", .7), ("perutkappa", "#e9dfa6", .75), ("tempurung", "#5a4a2c", .7),
                    ("tempurungmuda", "#8a7440", .7), ("rambutkappa", "#23402f", .8), ("paruh", "#f0b53c", .5), ("paruhtua", "#c98a24", .6), ("mentimun", "#3f8a3a", .55), ("mentimunmuda", "#9fd070", .6), ("kucing", "#3b3a4a", .85), ("belang", "#e08a3c", .85),
                    ("darumamerah", "#d3281f", .4), ("kulitdaruma", "#f4d9b4", .7), ("bulurubah", "#f6efe2", .85), ("emasrubah", "#f0a83a", .8), ("laba", "#3a2f45", .6), ("labatua", "#5b4a68", .7), ("topeng", "#efe3cc", .6), ("tulangtua", "#c9b88e", .8)):
        bahan(n, w, k, .08)
    bahan("matamerah", "#ff3b22", .4, 0, nyala=.9), bahan("apibiru", "#2f8cff", .5, 0, nyala=1.1), bahan("apimuda", "#66c4ff", .5, 0, nyala=1.1), bahan("apiputih", "#dff4ff", .5, 0, nyala=1.3), bahan("airjernihbos", "#5cc6ea", .08, 0)
    bahan("kilap", "#ead0ff", .2, 0, nyala=.5), bahan("matabiru", "#6fe3ff", .4, 0, nyala=3), bahan("matakuning", "#ffe27a", .4, 0, nyala=.35), bahan("mutiara", "#d6f3ff", .1, 0, nyala=.35)
    bahan("matabos", "#d79bff", .4, 0, nyala=4), bahan("apiungu", "#a56bff", .5, 0, nyala=1.5), bahan("pedang", "#c79bff", .3, 0, nyala=1.6)
    bahan("tomat", "#d5402e", .6), bahan("biru", "#2f67a8", .75), bahan("logam", "#c4c9cd", .38, .06, logam=.65)


def potret(nama, keluar, sisi, sampel):
    rakit.siap()
    rakit.LAMPU.clear()
    warna()
    f = BOS[nama]()
    f.k.selesai()
    sudut = set(bpy.context.collection.objects)
    f.h.selesai()
    for o in set(bpy.context.collection.objects) - sudut:
        o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
    sc = bpy.context.scene
    sc.render.engine, sc.cycles.device, sc.cycles.samples, sc.cycles.use_denoising = "CYCLES", "CPU", sampel, True
    sc.render.resolution_x = sc.render.resolution_y = sisi
    sc.render.film_transparent, sc.render.image_settings.color_mode = True, "RGBA"
    sc.view_settings.view_transform = "Standard"
    e = math.radians(16)
    kam = bpy.data.objects.new("kam", bpy.data.cameras.new("kam"))
    kam.data.type, kam.data.ortho_scale = "ORTHO", 13.6
    X, Y = rakit.dunia(50, 50)
    kam.location, kam.rotation_euler = (X, Y - 60 * math.cos(e), 5.6 + 60 * math.sin(e)), (pi / 2 - e, 0, 0)
    ob = [kam]
    for w, kuat, warna_, rot in ((.5, 3.4, (1, .9, .76), (48, 0, -32)), (.8, 1.5, (.72, .66, 1), (60, 0, 60)), (.4, 2.6, (.85, .7, 1), (-60, 0, 20))):
        s = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN"))
        s.data.energy, s.data.color, s.data.angle, s.rotation_euler = kuat, warna_, w, [math.radians(v) for v in rot]
        ob.append(s)
    for o in ob:
        bpy.context.collection.objects.link(o)
    sc.camera = kam
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value, w.node_tree.nodes["Background"].inputs[1].default_value = (.8, .8, 1, 1), .55
    sc.world = w
    sc.render.filepath = png = os.path.join(os.path.abspath(keluar), f"_{nama}.png")
    bpy.ops.render.render(write_still=True)
    im = Image.open(png).convert("RGBA")
    x0, y0, x1, y1 = im.getchannel("A").point(lambda v: 255 * (v > 12)).getbbox()
    im.crop((x0, y0, x1, y1)).save(os.path.join(keluar, f"bos3d-{nama}.webp"), quality=88, method=6)
    os.remove(png)


if __name__ == "__main__":
    for n in BOS if sys.argv[2] == "semua" else [sys.argv[2]]:
        potret(n, sys.argv[1], int(sys.argv[3]) if len(sys.argv) > 3 else 900, int(sys.argv[4]) if len(sys.argv) > 4 else 48)
