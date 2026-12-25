"""Enam bos arena sebagai figur tanah liat 3D, latar tembus pandang.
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


class Figur:
    """h = permukaan halus (daging, kain), k = bersudut (batu, zirah)"""

    def __init__(s):
        s.h, s.k = rakit.G(50, 50), rakit.G(50, 50)

    def b(s, m, x, y, z, rx, ry=None, rz=None, n=26, sudut=False, putar=0):
        ry, rz = ry or rx, rz or rx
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
        A, B = [], []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for u in np.linspace(0, 1, 9)[:-1]:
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


BOS = {"slime": slime, "golem": golem, "oni": oni, "tengu": tengu, "ryu": ryu, "samurai": samurai}


def warna():
    for n, w, k in (("lendir", "#a45be0", .15), ("lendirtua", "#6a2ba8", .3), ("lidah", "#f07aa6", .5), ("mulut", "#3a1030", .6), ("lumutbos", "#6f9e3c", .95), ("onimerah", "#d9352b", .7), ("onitua", "#b8261f", .7), ("rambutoni", "#33221f", .9),
                    ("tulang", "#f3e6c4", .6), ("harimau", "#f0a62f", .9), ("putihkain", "#f4ecdc", .95), ("hitamkain", "#2c2a35", .95), ("bulu", "#2a2d3c", .85), ("bulumuda", "#454a60", .85), ("naga", "#2f7fd0", .55), ("perutnaga", "#f1dfae", .7),
                    ("surai", "#35c0b2", .8), ("zirah", "#3c3657", .5), ("ungu", "#8a4fd0", .8)):
        bahan(n, w, k, .08)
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
