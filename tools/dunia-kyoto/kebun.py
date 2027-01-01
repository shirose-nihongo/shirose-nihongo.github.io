"""Kebun Binatang Ueno: letak gerbang, kandang, kolam, dan jembatan dari peta asli (data (c) OpenStreetMap contributors, lihat nyata.py),
dalam meter dari 139,7676 BT 35,7122 LU. Hanya kandang yang terkenal: gajah, gunung monyet, beruang kutub, gorila, harimau, panda, burung shoebill,
penguin, flamingo, jerapah, zebra, kuda nil, badak, kebun anak, pagoda Kan'eiji, Jembatan Aesop, dan pulau pelikan di Kolam Shinobazu."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
import shibuya as sb
from rakit import Tanah, bahan, rng
from sendagi import cakram, halte, pohon_musim, ruko
from ueno import atap_datar, bahan_ueno, cahaya, gajah, gerbang_zoo, jerapah, kios_dango, lampu_kecil, panda, papan, toshogu, yatai

pi = math.pi
MX, BESAR = 3.25, 1.24   # meter per satuan dunia (kiri-kanan); hewan dibesarkan supaya jelas dari atas


def P(a, c):
    """meter peta asli -> persen gambar"""
    return tuple(float(v) for v in rakit.persen(((a - 245) / MX, (c - 23) / 4.3 - 66, 0))[:2])


def bahan_kebun():
    bahan_ueno()
    for n, w in (("bulugorila", "#2f3038"), ("perak", "#7d818c"), ("wajahgorila", "#54545e"), ("harimau", "#e8892f"), ("bulukutub", "#f4f1e6"), ("anjinglaut", "#6b7683"), ("monyet", "#a88559"), ("wajahmonyet", "#e0796a"),
                 ("shoebill", "#8294a6"), ("paruh", "#d9b48c"), ("paruhjingga", "#f0932f"), ("flamingo", "#f58aa0"), ("flamingotua", "#e0566f"), ("kudanil", "#8b7787"), ("badak", "#8f918f"), ("batugunung", "#a39c8e"),
                 ("batugunung2", "#8b8578"), ("es", "#e3edf2"), ("es2", "#c3d8e4"), ("lumbung", "#b8443a"), ("kawat", "#5a6a66"), ("tanahkandang", "#d8bd8c")):
        bahan(n, w, .85, .08)


class H:
    """hewan di dalam kelompok kandang: sumbu sendiri di (X, Y), skala s, cermin = menghadap ke kanan"""

    def __init__(s, g, X, Y, k=1., cermin=False, z=0.):
        s.g, s.X, s.Y, s.k, s.c, s.z = g, X, Y, k * BESAR, -1 if cermin else 1, z

    def p(s, x, y, z):
        return s.X + x * s.k * s.c, s.Y + y * s.k, s.z + z * s.k

    def b(s, m, x, y, z, r, pipih=1., n=9, kasar=.01):
        s.g.gumpal(m, *s.p(x, y, z), r * s.k, pipih, kasar, n)

    def t(s, m, titik, jari, n=8):
        s.g.tabung(m, [s.p(*q) for q in titik], [r * s.k for r in jari] if hasattr(jari, "__len__") else jari * s.k, n)

    def mata(s, x, y, z, d=.26, r=.09):
        for q in (-d, d):
            s.b("hitam", x + q, y, z, r, 1.15, 5, 0)

    def kaki4(s, m, xs, y0, y1, h, r, ujung=None):
        for x in xs:
            for y in (y0, y1):
                s.t(m, [(x, y, h), (x, y, 0)], [r, r * .85], 8)
                if ujung:
                    s.t(ujung, [(x, y, h * .22), (x, y, 0)], [r * .98, r * 1.05], 8)


def gorila(h):
    h.b("bulugorila", 0, .3, 1.5, 1.35, 1.05), h.b("perak", .25, .75, 1.9, 1.05, .9), h.b("bulugorila", 0, -.35, 3.05, .82, 1.08), h.b("bulugorila", 0, -.2, 3.75, .5, .8)
    h.b("wajahgorila", 0, -.85, 2.85, .5, .95), h.b("wajahgorila", 0, -1.1, 2.62, .34, .75), h.mata(0, -1.26, 3.05, .2, .075), h.t("bulugorila", [(-.5, -.98, 3.25), (0, -1.12, 3.3), (.5, -.98, 3.25)], .14, 6)
    for q in (-1, 1):
        h.b("hitam", q * .1, -1.42, 2.72, .05, 1, 4), h.t("bulugorila", [(q * 1.05, .1, 2.35), (q * 1.5, -.4, 1.2), (q * 1.15, -1.1, .3)], [.5, .42, .34], 9), h.b("wajahgorila", q * 1.15, -1.25, .24, .32, .7), h.t("bulugorila", [(q * .65, -.2, .8), (q * .8, -.9, .3)], [.5, .38], 8)


def harimau(h, belang=True):
    h.kaki4("harimau", (-1.35, 1.35), -.32, .45, 1.3, .3, "nasi")
    h.t("harimau", [(-1.7, .05, 1.75), (-.6, .05, 1.8), (.8, .05, 1.75), (1.8, .05, 1.7)], [.62, .78, .76, .5], 12), h.t("nasi", [(-1.3, .02, 1.36), (1.3, .02, 1.34)], .5, 9)
    h.t("harimau", [(2, .1, 1.8), (2.8, .1, 1.7), (3.2, .1, 2.4), (3, .1, 2.9)], [.17, .15, .14, .13], 7), h.b("hitam", 3, .1, 2.95, .17, 1.2, 5)
    h.b("harimau", -2.1, -.25, 2.6, .85, .92, 11), h.b("nasi", -2.1, -.82, 2.28, .42, .72), h.b("flamingotua", -2.1, -1.22, 2.45, .1, .8, 5), h.mata(-2.1, -1, 2.75, .32, .1)
    for q in (-1, 1):
        h.b("harimau", -2.1 + q * .58, -.1, 3.3, .3, 1, 7), h.b("nasi", -2.1 + q * .58, -.3, 3.3, .16, 1, 5), h.t("hitam", [(-2.1 + q * .8, -.72, 2.75), (-2.1 + q * .5, -.95, 2.62)], .06, 5)
        h.t("hitam", [(-2.1 + q * .82, -.6, 2.45), (-2.1 + q * .5, -.92, 2.36)], .055, 5)
    for a in (-.22, 0, .22):
        h.t("hitam", [(-2.1 + a, -.72, 3.24), (-2.1 + a * .7, -.95, 3)], .05, 5)
    for x, r in ((-1.1, .75), (-.55, .81), (0, .82), (.55, .81), (1.1, .74), (1.55, .63)):   # belang melingkar di punggung dan sisi
        h.t("hitam", [(x, .05 + math.cos(q) * r * 1.0, 1.78 + math.sin(q) * r * 1.0) for q in np.linspace(pi * .42, pi * 1.12, 7)], [.02, .06, .08, .08, .07, .05, .015], 5)


def beruang(h, m="bulukutub"):
    h.kaki4(m, (-1.3, 1.35), -.38, .55, 1.3, .44), h.t(m, [(-1.7, .1, 1.95), (-.4, .1, 2.05), (.9, .1, 2.1), (2, .1, 1.7)], [.78, 1.02, 1.08, .6], 13)
    h.t(m, [(-1.6, 0, 2.1), (-2.5, -.2, 2.75)], [.72, .5], 10), h.b(m, -2.7, -.3, 2.85, .68, .9, 10), h.t(m, [(-2.8, -.7, 2.68), (-2.85, -1.25, 2.55)], [.36, .25], 8), h.b("hitam", -2.86, -1.46, 2.62, .13, .8, 5), h.mata(-2.75, -.93, 3, .24, .08)
    for q in (-1, 1):
        h.b(m, -2.7 + q * .48, -.1, 3.42, .2, 1, 6)


def anjing_laut(h):
    h.t("anjinglaut", [(1.6, 0, .15), (.7, 0, .3), (-.3, 0, .55), (-1, -.1, 1.15), (-1.15, -.2, 1.7)], [.15, .45, .6, .48, .36], 10), h.b("anjinglaut", -1.15, -.3, 1.85, .45, .95), h.b("hitam", -1.2, -.74, 1.8, .08, .8, 5), h.mata(-1.15, -.66, 1.98, .17, .07)
    for q in (-1, 1):
        h.t("anjinglaut", [(-.4, q * .4, .4), (-.7, q * 1, .1)], [.2, .08], 6), h.t("anjinglaut", [(1.5, 0, .15), (2.1, q * .35, .2)], [.14, .06], 5)


def monyet(h):
    h.b("monyet", 0, .15, .72, .62, 1.15, 8), h.b("monyet", 0, -.05, 1.6, .5, .95, 8), h.b("wajahmonyet", 0, -.4, 1.55, .3, .95, 7), h.mata(0, -.66, 1.63, .12, .055)
    for q in (-1, 1):
        h.b("wajahmonyet", q * .48, -.05, 1.65, .13, 1, 5), h.t("monyet", [(q * .48, 0, 1.1), (q * .55, -.45, .7), (q * .25, -.62, .5)], [.17, .14, .1], 6), h.t("monyet", [(q * .35, 0, .35), (q * .5, -.6, .3)], [.24, .14], 6)


def shoebill(h):
    for q in (-.3, .3):
        h.t("karet", [(q, .1, 1.9), (q, .1, .05)], .08, 6), h.t("karet", [(q, .1, .06), (q, -.45, .05)], .07, 5)
    h.b("shoebill", 0, .25, 2.55, .85, 1.05), h.t("shoebill", [(0, .2, 3), (0, 0, 3.7), (0, -.1, 4.1)], [.5, .36, .34], 9), h.b("shoebill", 0, -.1, 4.35, .52, .95), h.t("paruh", [(0, -.45, 4.3), (0, -.95, 4.1), (0, -1.4, 3.85)], [.36, .38, .16], 9)
    h.b("kuningcat", -.36, -.42, 4.52, .13, 1, 6), h.b("kuningcat", .36, -.42, 4.52, .13, 1, 6), h.b("hitam", -.38, -.54, 4.52, .06, 1, 4), h.b("hitam", .38, -.54, 4.52, .06, 1, 4), h.t("shoebill", [(0, .2, 4.7), (0, .6, 5)], [.12, .03], 5)
    for q in (-1, 1):
        h.t("perak", [(q * .7, .3, 3), (q * .8, .5, 1.9)], [.35, .12], 7)


def penguin(h):
    h.b("hitam", 0, .12, .95, .62, 1.35, 9), h.b("nasi", 0, -.12, .88, .5, 1.42, 9), h.b("hitam", 0, 0, 1.95, .42, .95, 8), h.b("nasi", 0, -.17, 1.88, .3, .8, 7), h.t("paruhjingga", [(0, -.35, 1.95), (0, -.7, 1.86)], [.11, .03], 5), h.mata(0, -.4, 2.06, .16, .055)
    for q in (-1, 1):
        h.t("hitam", [(q * .55, .1, 1.35), (q * .85, .05, .7)], [.15, .06], 5), h.b("paruhjingga", q * .24, -.35, .08, .2, .45, 5)


def flamingo(h, makan=False):
    h.t("flamingotua", [(.05, .1, 1.9), (0, .1, .95), (.05, .1, 0)], .055, 5)
    if not makan:
        h.t("flamingotua", [(.2, .1, 1.9), (.5, 0, 1.3), (.15, 0, 1.15)], .055, 5)
    h.b("flamingo", .25, .1, 2.15, .62, .78), h.t("flamingotua", [(.6, .1, 2.2), (1.15, .1, 1.95)], [.3, .06], 6)
    L = [(-.2, 0, 2.3), (-.75, -.05, 2.7), (-.55, -.05, 3.4), (-.75, -.1, 3.9)] if not makan else [(-.2, 0, 2.2), (-.8, -.05, 2.5), (-1.15, -.05, 1.6), (-1.1, -.1, .8)]
    h.t("flamingo", L, [.18, .13, .11, .13], 7)
    x, z = L[-1][0], L[-1][2]
    h.b("flamingo", x - .05, -.12, z, .22, .95, 7), h.t("nasi", [(x - .2, -.15, z), (x - .45, -.18, z - .05)], [.1, .08], 5), h.t("hitam", [(x - .45, -.18, z - .05), (x - .55, -.2, z - .28)], [.08, .02], 5), h.b("hitam", x - .1, -.32, z + .05, .045, 1, 4)


def kuda_nil(h):
    h.kaki4("kudanil", (-1.3, 1.4), -.5, .7, 1, .48), h.t("kudanil", [(-1.7, .1, 1.7), (-.2, .1, 1.75), (1.3, .1, 1.8), (2.1, .1, 1.6)], [.9, 1.18, 1.15, .7], 13), h.b("kudanil", -2.4, -.3, 2.1, .85, .85, 10), h.b("kudanil", -2.55, -1, 1.65, .82, .68, 10)
    h.t("flamingotua", [(-3.1, -1.5, 1.45), (-2.55, -1.76, 1.36), (-2, -1.5, 1.45)], .05, 5), h.mata(-2.45, -1, 2.6, .36, .1)
    for q in (-1, 1):
        h.b("kudanil", -2.4 + q * .55, -.1, 2.85, .22, 1, 6), h.b("hitam", -2.55 + q * .3, -1.62, 2.02, .08, .7, 5)


def badak(h):
    h.kaki4("badak", (-1.4, 1.5), -.45, .7, 1.2, .42), h.t("badak", [(-1.8, .1, 2.05), (-.9, .1, 2.2), (.4, .1, 2), (1.6, .1, 2.1), (2.2, .1, 1.7)], [.85, 1.1, 1.08, 1.05, .5], 12)
    h.t("badak", [(-1.8, 0, 2), (-2.8, -.3, 1.7), (-3.5, -.55, 1.35)], [.78, .55, .4], 10), h.t("nasi", [(-3.55, -.6, 1.65), (-3.8, -.7, 2.1), (-3.85, -.7, 2.65)], [.24, .16, .02], 7), h.t("nasi", [(-3, -.4, 2.1), (-3.08, -.45, 2.55)], [.16, .02], 6)
    h.b("hitam", -2.95, -.82, 1.95, .08, 1, 5)
    for q in (-.1, .5):
        h.t("badak", [(-2.3, q, 2.5), (-2.3, q, 3)], [.17, .06], 6)
    h.t("badak", [(2.4, .1, 1.9), (2.65, .1, 1.2)], [.1, .05], 5)


def zebra(h):
    h.kaki4("nasi", (-1, 1.1), -.25, .4, 1.7, .2, "hitam"), h.t("nasi", [(-1.3, .08, 2.15), (0, .08, 2.1), (1.4, .08, 2.15)], [.55, .68, .58], 11), h.t("nasi", [(-1.3, .05, 2.4), (-2, -.05, 3.5)], [.45, .3], 9), h.t("nasi", [(-2, -.1, 3.6), (-2.75, -.25, 3.15)], [.36, .24], 8), h.b("hitam", -2.85, -.28, 3.08, .24, .9, 6)
    h.b("hitam", -2.3, -.42, 3.6, .07, 1, 5), h.t("hitam", [(-1.1, .1, 2.95), (-1.5, .05, 3.6), (-1.95, 0, 4.05)], [.1, .16, .1], 6), h.t("hitam", [(1.7, .08, 2.3), (2, .08, 1.3)], [.08, .12], 5)
    for q in (-.18, .2):
        h.t("nasi", [(-1.9, q, 3.9), (-1.85, q, 4.35)], [.12, .04], 5)
    for x, r in ((-1, .6), (-.6, .66), (-.2, .7), (.2, .7), (.6, .68), (1, .64), (1.35, .6)):
        h.t("hitam", [(x, .08 + math.cos(q) * r, 2.12 + math.sin(q) * r) for q in np.linspace(pi * .45, pi * 1.2, 7)], [.03, .07, .085, .085, .075, .06, .02], 5)
    for k in range(3):
        a = .25 + k * .28
        h.t("hitam", [(-1.3 - .7 * a + .3, -.12, 2.4 + 1.1 * a + .16), (-1.3 - .7 * a, -.44 + a * .12, 2.4 + 1.1 * a), (-1.3 - .7 * a - .3, -.12, 2.4 + 1.1 * a - .16)], .06, 5)


def kambing(h, m="nasi"):
    h.kaki4(m, (-.6, .65), -.2, .3, .9, .13, "karet"), h.t(m, [(-.85, .05, 1.2), (.85, .05, 1.2)], [.42, .45], 9), h.b(m, -1.1, -.2, 1.85, .4, 1, 8), h.t(m, [(-1.15, -.45, 1.75), (-1.2, -.8, 1.6)], [.24, .16], 7), h.mata(-1.1, -.56, 1.98, .16, .055), h.t("nasi", [(-1.2, -.75, 1.45), (-1.2, -.72, 1.15)], [.1, .02], 5)
    for q in (-1, 1):
        h.t("cokelatmuda", [(-1.1 + q * .16, -.05, 2.2), (-1.1 + q * .28, .2, 2.65)], [.08, .02], 5), h.t(m, [(-1.1 + q * .35, -.1, 1.95), (-1.1 + q * .65, -.1, 1.8)], [.12, .04], 5)


def kelinci(h, m="nasi"):
    h.b(m, 0, .15, .4, .45, .85, 7), h.b(m, -.1, -.25, .72, .3, .95, 7), h.mata(-.1, -.52, .78, .11, .045), h.b("sakura", -.1, -.56, .68, .05, .8, 4)
    for q in (-1, 1):
        h.t(m, [(-.1 + q * .12, -.2, .95), (-.1 + q * .18, -.1, 1.45)], [.1, .06], 5)


def pelikan(h):
    h.b("nasi", 0, .1, .75, .75, .8), h.t("nasi", [(-.5, 0, 1), (-.85, -.05, 1.7), (-.65, -.05, 2.3)], [.22, .15, .17], 7), h.b("nasi", -.72, -.08, 2.42, .27, .95, 7), h.t("paruhjingga", [(-.9, -.1, 2.42), (-1.5, -.15, 2.1), (-2, -.2, 1.85)], [.15, .16, .04], 6), h.b("paruhjingga", -1.4, -.12, 1.98, .28, .75, 6), h.b("hitam", -.8, -.34, 2.5, .05, 1, 4), h.t("nasi", [(.6, .1, .9), (1.2, .1, .8)], [.35, .08], 6)


# ---------------------------------------------------------------- kandang
def elips(a, c, rx, ry, n=22, awal=0., akhir=2 * pi):
    return [(a + math.cos(q) * rx, c + math.sin(q) * ry) for q in np.linspace(awal, akhir, n, endpoint=akhir - awal < 6)]


def kandang(a, c, rx, ry, teks, batu=("batugunung", "batugunung2"), tinggi=1., belakang=True):
    """pagar rendah di depan, tebing batu di belakang, papan nama di depan kanan; seluruh alasnya menghalangi. a, c, rx, ry dalam meter"""
    x, y = P(a, c - ry)
    g = rakit.G(*P(a, c), 0, 1, "occ", {"poli": [P(*q) for q in elips(a, c, rx, ry)]})
    rakit.GRUP[g.id - 1][2] = y
    U, V = rx / MX, ry / 4.3
    if belakang:
        for i, q in enumerate(np.linspace(pi * .06, pi * .94, max(7, round(U * 1.5)))):
            r = (1.15 + .6 * ((i * 37) % 10) / 10) * tinggi
            g.gumpal(batu[i % 2], math.cos(q) * U, math.sin(q) * V + .4, r * .55, r * 1.15, .95, .14, 7)
    T = [(math.cos(q) * U, math.sin(q) * V) for q in np.linspace(-pi * 1.02, pi * .02, max(12, round(U * 2.4)))]
    for X, Y in T:
        g.tiang("kayutua", X, Y, 0, .13, 1.75, n=6)
    for z in (.7, 1.5):
        g.tabung("kayumuda", [(X, Y, z) for X, Y in T], .1, 6)
    L = max(3.4, len(teks) * .95 + .7)
    X = U * .5
    Y = -V * math.sqrt(1 - .25) - .5
    for q in (-1, 1):
        g.tiang("kayutua", X + q * L * .38, Y, 0, .12, 2, n=6)
    g.kotak("mintua", X, Y - .1, 1.25, L, .2, 1.35), g.tulis(teks, X, Y - .24, 1.93, .92, "putih")
    return g


def bangunan(a, c, w, d, h, teks, dinding="krempucat", garis="mintua", kubah=False):
    x, y = P(a, c)
    g = rakit.G(x, y)
    g.kotak(dinding, 0, d / 2, 0, w, d, h), atap_datar(g, w, d, h), g.kotak(garis, 0, -.08, h - 1.5, w + .1, .2, 1.4), g.tulis(teks, 0, -.24, h - .8, min(1.05, (w - 1) / max(4, len(teks))), "putih")
    for q in (-1, 1):
        g.kotak("kaca", q * w * .3, -.06, .9, w * .2, .16, h - 3)
    g.kotak("terang", 0, -.06, 0, w * .2, .2, h - 2.2)
    if kubah:   # atap kaca rumah reptil
        g.tiang("putih", 0, d / 2, h, 2.9, .5, n=20), g.gumpal("kaca", 0, d / 2, h + .4, 2.6, .85, 0, 9)
        for q in range(4):
            g.tabung("putih", [(math.cos(q * pi / 4) * 2.68 * math.cos(k), d / 2 + math.sin(q * pi / 4) * 2.68 * math.cos(k), h + .4 + 2.3 * math.sin(k)) for k in np.linspace(0, pi, 9)], .08, 5)
    g.selesai()
    cahaya(x, y + 1.2, 3, 800)


def gunung_monyet(a, c, rx, ry):
    """Saruyama: gunung batu buatan 1931 di dalam lubang bertembok bundar"""
    g = kandang(a, c, rx, ry, "サル山", belakang=False)
    U, V = rx / MX, ry / 4.3
    for i, (X, Y, r, z, q) in enumerate(((0, .8, 3, .6, .9), (-1.6, .4, 2, .4, .9), (1.8, .5, 2.1, .3, .95), (.4, 1.3, 2.1, 3, 1.15), (-.7, 1, 1.5, 2.6, 1), (.9, 1.2, 1.2, 4.9, 1.2), (-2.6, -.4, 1, .3, .8), (2.8, -.5, 1.1, .3, .7), (.4, -.9, 1.3, .3, .8))):
        g.gumpal("batugunung" if i % 2 else "batugunung2", X, Y, z, r, q, .2, 8)
    for X, Y, z, k, m in ((.9, .5, 6.1, .72, 0), (-1.9, -1, 2, .72, 1), (2.1, -.9, 2.1, .72, 0), (.1, -1.6, 1.2, .66, 0), (-3.5, -1.3, 0, .72, 1), (3.7, -1.2, 0, .7, 0), (-.9, -.2, 3.9, .6, 1)):
        monyet(H(g, X, Y, k, m, z))
    g.selesai()


def jembatan_aesop(a, c):
    """Jembatan Isoppu: penghubung taman timur dan barat, pagar bergambar binatang"""
    x, y = P(a, c)
    g = rakit.G(x, y, 0, 1, "lantai")
    g.kotak("kayumuda", 0, 0, .02, 4.8, 13, .14)
    for k in range(12):
        g.kotak("kayutua", 0, -6 + k * 1.09, .14, 4.8, .08, .05)
    for q in (-1, 1):
        g.kotak("krem", q * 2.5, 0, 0, .35, 13, 1.7), g.kotak("mintua", q * 2.5, 0, 1.7, .5, 13.2, .22)
        for k in range(4):
            g.tiang("batukrem", q * 2.5, -6.4 + k * 4.27, 0, .38, 2.5, n=8), g.gumpal("terang" if k in (0, 3) else "sakura", q * 2.5, -6.4 + k * 4.27, 2.8, .42, 1, 0, 6)
    g.selesai()


# ---------------------------------------------------------------- peta
def kebun():
    kota.SKALA = 1.0
    bahan_kebun()
    t = Tanah("rumput")
    Q = lambda *q: [P(*k) for k in q]
    t.poli("trotoar", Q((-120, -40), (22, -40), (26, 200), (24, 330), (70, 372), (150, 366), (205, 400), (200, 520), (205, 560), (246, 590), (205, 660), (200, 900), (-300, 900)))   # kota Ikenohata di barat
    t.jalan("aspal", Q((2, -30), (6, 120), (4, 330), (-20, 480), (-60, 800)), 3.6), t.jalan("aspal", Q((4, 330), (70, 392), (160, 386), (196, 330), (222, 302), (300, 268), (380, 262), (436, 170), (462, 0)), 3.2)   # jalan di antara taman timur dan barat
    kota.garis_putus(t, Q((6, 20), (6, 120), (4, 330))), kota.garis_putus(t, Q((440, 160), (452, 80), (460, 10)))
    J = lambda w, *q: t.jalan("ubin", Q(*q), w)
    t.poli("ubin", Q((400, 398), (520, 392), (560, 380), (560, 452), (400, 456)))   # alun-alun gerbang utama
    J(4.4, (410, 428), (345, 428), (300, 418)), J(3.6, (410, 440), (406, 500), (394, 560), (310, 578), (252, 572), (232, 520), (236, 450), (262, 415), (300, 412)), J(3.4, (318, 425), (322, 480), (316, 520), (312, 575))
    J(3.6, (292, 415), (268, 370), (268, 320), (284, 285), (284, 215), (262, 222)), J(3.6, (284, 230), (225, 243), (150, 252), (90, 258), (52, 230), (28, 207), (-6, 206)), J(3.4, (52, 225), (38, 180), (32, 120), (36, 44), (100, 28), (164, 44), (176, 130), (176, 180), (120, 186), (40, 188))
    J(3.4, (176, 182), (205, 205), (225, 240)), J(3.4, (284, 222), (318, 212), (330, 156), (404, 148))
    t.elips("ubin", *P(284, 218), 5, 4), J(3.4, (545, 440), (508, 380), (500, 300), (480, 230), (500, 120), (520, 20))
    t.poli("air", Q((206, 60), (232, 36), (300, 30), (356, 44), (380, 74), (372, 110), (330, 134), (318, 170), (296, 194), (258, 200), (226, 186), (206, 150), (198, 100)))   # Kolam Shinobazu bagian kebun
    t.poli("air", Q((262, 96), (286, 86), (312, 96), (314, 118), (288, 130), (264, 122)), 0), t.poli("rumput", Q((262, 96), (286, 86), (312, 96), (314, 118), (288, 130), (264, 122)))
    K = {"gajah": (362, 488, 34, 32), "monyet": (278, 480, 26, 27), "kutub": (352, 545, 0, 0), "harimau": (290, 632, 36, 26), "gorila": (380, 632, 36, 26), "beruang": (352, 556, 30, 9)}
    pasir = lambda a, c, rx, ry: t.poli("tanah", [P(*q) for q in elips(a, c, rx, ry, 40)])
    pasir(362, 482, 33, 27), pasir(278, 480, 25, 25), pasir(66, 143, 31, 27), pasir(126, 128, 26, 20), pasir(368, 194, 28, 26)
    t.poli("air", [P(*q) for q in elips(384, 540, 1, 1, 8)], 0)
    t.bangun(4200)

    # ---- taman timur
    gerbang_zoo(*P(478, 412), 1.12)
    b.pagoda(*P(424, 306), 5, .7), toshogu(*P(342, 340), .84)
    g = kandang(362, 482, 34, 28, "ゾウ")
    g.kotak("krempucat", 3.2, 4.4, 0, 8, 3.4, 4.6), g.kotak("batacokelat", 3.2, 4.4, 4.6, 8.8, 4.2, .5), g.kotak("hitam", 3.2, 2.65, 0, 2.6, .2, 3.2)
    g.selesai()
    gajah(*P(352, 468), 1.6), gajah(*P(384, 463), .95)
    gunung_monyet(278, 480, 26, 26)
    g = kandang(452, 512, 34, 30, "ホッキョクグマ", ("es", "es2"), 1.45)
    g.kotak("airmancur", 0, -2.9, 0, 12.6, 4.6, .45), g.gumpal("es", -3.8, 2, .3, 2.2, .75, .12, 8), g.gumpal("es2", 3.6, 2.4, .4, 2.6, .8, .12, 8), g.gumpal("es", .2, 2.6, .3, 2.4, .6, .12, 8)
    beruang(H(g, -.6, 1.5, 1.05, z=1.55)), anjing_laut(H(g, -3.6, -2.7, .95, z=.35)), anjing_laut(H(g, 3.4, -3.3, .8, True, .35))
    g.selesai()
    g = kandang(282, 618, 34, 24, "トラ", tinggi=1.35)
    harimau(H(g, -1.6, -.6, 1.02)), g.tabung("kayutua", [(1.8, .6, .6), (6.6, 1.2, 2.2)], .42, 8), harimau(H(g, 4.4, -2.2, .72, True))
    g.selesai()
    g = kandang(376, 618, 34, 24, "ゴリラ", tinggi=1.35)
    gorila(H(g, -2, -.4, 1.2)), gorila(H(g, 1.7, -1.8, .72)), g.tabung("kayutua", [(3, .8, 0), (3.4, .8, 5)], .3, 7), g.tabung("kayutua", [(6.4, .8, 0), (6.2, .8, 4.6)], .3, 7), g.tabung("kayumuda", [(2.8, .7, 4.6), (6.8, .7, 4.3)], .22, 7)
    g.selesai()
    bangunan(214, 512, 9, 6, 5.2, "夜の森", "beton", "birutua")
    # ---- penghubung
    jembatan_aesop(284, 263)
    g = rakit.G(*P(284, 233), 0, 1, "occ", {"tiang": [P(276, 233), P(292, 233)], "r": [.5, .5]})
    for q in (-1, 1):
        g.tiang("batukrem", q * 2.7, 0, 0, .3, 5, n=8)
    g.kotak("mintua", 0, 0, 4.6, 7, .4, 1.5), g.tulis("いそっぷ橋", 0, -.24, 5.35, 1.05, "putih")
    g.selesai()
    # ---- taman barat
    g = kandang(152, 284, 40, 17, "パンダのもり", tinggi=.9)
    g.kotak("kayumuda", 5.4, 1.6, 0, 6.4, 2.6, 4), g.kotak("terang", 5.4, .25, .7, 5.4, .16, 2.4), g.kotak("daunm", 5.4, 1.6, 4, 7, 3.2, .45)
    g.selesai()
    panda(*P(128, 275), 1.4), panda(*P(150, 274), 1.25), b.bambu(*P(116, 292), 9, .55), b.bambu(*P(141, 292), 8, .5)
    bangunan(84, 292, 9, 5.5, 5, "小獣館", "salem", "batacokelat")
    g = kandang(82, 218, 23, 17, "ハシビロコウ", tinggi=.65)
    shoebill(H(g, -2.2, .3, 1.02)), shoebill(H(g, 1.6, 1.2, .85))
    g.selesai()
    g = kandang(134, 218, 23, 17, "フラミンゴ", belakang=False)
    g.tiang("airmancur", 0, -.2, 0, 3.4, .16, n=24)
    for X, Y, k, m, z in ((-3.4, .8, 1, 0, 0), (-1.6, -.6, 1.05, 1, 0), (.2, 1.2, .95, 0, 1), (1.7, -.4, 1, 0, 0), (3.4, 1, .95, 1, 0), (-2.4, 2.4, .85, 1, 0), (2.4, 2.6, .85, 0, 0)):
        flamingo(H(g, X, Y, k, m), z)
    g.selesai()
    g = kandang(66, 143, 32, 28, "キリン・シマウマ", tinggi=.9)
    g.kotak("krempucat", -3.6, 4.4, 0, 6, 3, 6.4), g.kotak("batacokelat", -3.6, 4.4, 6.4, 6.8, 3.8, .5), g.kotak("hitam", -3.6, 2.84, 0, 2, .2, 5)
    zebra(H(g, 3.6, -1.6, .95)), zebra(H(g, .6, -3.6, .8, True))
    g.selesai()
    jerapah(*P(80, 150), 1.55), jerapah(*P(50, 132), 1.15)
    g = kandang(126, 128, 27, 21, "カバ・サイ", tinggi=.85)
    g.gumpal("airmancur", -3, -1, 0, 3.2, .1, .03, 12), kuda_nil(H(g, -2.4, -.6, .85, z=-.35)), badak(H(g, 3.6, .6, .88))
    g.selesai()
    bangunan(106, 56, 11, 6, 4.6, "両生爬虫類館", "krempucat", "hijautoko", True)
    g = kandang(212, 262, 25, 12, "ペンギン", ("es2", "batugunung"), .9)
    g.kotak("airmancur", 0, -1, 0, 9, 2, .3), g.gumpal("es", 1.6, 1, .2, 1.8, .6, .1, 7)
    for i, (X, Y, z) in enumerate(((-3.8, .7, 0), (-2.2, .9, 0), (-.7, .6, 0), (1.3, .7, 1.1), (2.4, 1, 1), (4.1, .5, 0), (.4, -1.1, 0))):
        penguin(H(g, X, Y, .82, z=z))
    g.selesai()
    # pulau pelikan
    g = rakit.G(*P(288, 104), 0, 1, "hias")
    g.gumpal("batugunung", 2.6, .4, .1, 1.5, .5, .15, 7), pelikan(H(g, -2.6, -.6, .95)), pelikan(H(g, .3, 1.3, .85, True)), pelikan(H(g, 2.6, .2, .85, z=.7))
    g.selesai()
    for a, c, m in ((232, 96, False), (344, 82, True), (250, 160, False)):
        g = rakit.G(*P(a, c), 0, 1, "hias")
        pelikan(H(g, 0, 0, .85, m, -.45)), g.selesai()
    # kebun anak: lumbung merah, kambing, kelinci
    g = kandang(368, 190, 29, 28, "こども動物園", belakang=False)
    g.kotak("lumbung", 1.4, 4, 0, 8.4, 4, 4), g.kotak("nasi", 1.4, 1.96, 0, 3, .14, 3), g.kotak("lumbung", 1.4, 1.88, .3, 2.4, .14, 2.4)
    for q in (-1, 1):
        g.mesh("kayutua", [(1.4, 1.4, 6.6), (1.4, 6.6, 6.6), (1.4 + q * 5, 6.6, 3.8), (1.4 + q * 5, 1.4, 3.8)], [(0, 1, 2, 3)[::q]])
    g.mesh("lumbung", [(-2.8, 2, 4), (5.6, 2, 4), (1.4, 2, 6.4)], [(0, 1, 2)]), g.tabung("nasi", [(.4, 1.8, 3.2), (2.4, 1.8, .5)], .1, 5)
    kambing(H(g, -3.2, -1.6, 1)), kambing(H(g, .4, -3.2, .9, True), "cokelatmuda"), kambing(H(g, 3.6, -1.4, .85))
    for X, Y, m in ((-4.8, .6, "nasi"), (-1.4, -4.4, "kayumuda"), (2.2, -4.2, "nasi"), (-5, -2.8, "perak")):
        kelinci(H(g, X, Y, .95), m)
    g.selesai()
    # gerbang barat, kios, halte
    g = rakit.G(*P(30, 200), 0, .8, "occ", (1.6, .7))
    g.kotak("putih", 2.6, 1, 0, 4, 2.6, 3.6), g.kotak("mintua", 2.6, 1, 3.6, 4.6, 3.2, .4), g.kotak("terang", 2.6, -.36, 1.4, 2.6, .14, 1.2), g.kotak("mintua", 2.6, -.6, 4, 7.4, .3, 1.6), g.tulis("池之端門", 2.6, -.8, 4.8, 1.2, "putih")
    g.selesai()
    for a, c, k, isi, w, s in ((474, 366, "パンダ焼き", "bulat", "#7a4a2a", "#c98a4a"), (500, 362, "ソフトクリーム", "es", "#2f7fb8", "#5fb4e0"), (228, 212, "フランクフルト", "tusuk", "#c8322a", "#e8a23a"), (330, 226, "お土産", "mi", "#2f7d5b", "#3f9a72")):
        yatai(*P(a, c), 0, k, w, s, isi, .7)
    halte(*P(-14, 178), .6, tujuan="動物園")
    # kota di barat, taman di timur
    for a, c, w, n, m, nama, s in ((-46, 240, 10, 2, "krempucat", "カフェ", "#2f7d5b"), (-60, 330, 10, 3, "dindingputih", "花屋", "#d05a86"), (-40, 420, 10, 2, "salem", "パン", "#c9731f"), (60, 424, 10, 3, "krempucat", "そば", "#2f4a8a"), (130, 440, 10, 2, "bata", "本", "#c8402f"), (30, 520, 10, 2, "krem", "", "#2f7d5b"),
                                  (120, 540, 10, 3, "dindingputih", "薬", "#3f9a72"), (-60, 90, 10, 2, "krempucat", "すし", "#22406e"), (170, 640, 10, 2, "krempucat", "", "#c8402f"), (60, 650, 10, 2, "salem", "", "#2f6a8a"), (186, 560, 10, 2, "krem", "花", "#d05a86"), (182, 470, 10, 2, "dindingputih", "茶", "#2f7d5b"), (72, 566, 10, 2, "bata", "酒", "#22406e"), (0, 640, 10, 3, "krempucat", "", "#c9731f"), (-90, 560, 10, 2, "salem", "", "#2f7d5b"), (96, 494, 10, 2, "krempucat", "菓子", "#c8402f"), (24, 408, 10, 2, "dindingputih", "", "#c9731f")):
        ruko(*P(a, c), w, n, m, (), nama, s, s=.78)
    for a, c, m, q in ((474, 322, "sakura", .75), (530, 330, "daun", .75), (452, 316, "sakura", .7), (396, 300, "daun", .6), (476, 280, "sakura", .75), (440, 240, "daun", .75), (516, 236, "ginkgo", .75), (430, 160, "sakura", .75), (462, 196, "daun", .8), (524, 160, "sakura", .75), (474, 110, "momiji", .75), (540, 60, "sakura", .75), (418, 40, "sakura", .7), (486, 30, "daun", .75),
                       (510, 480, "sakura", .7), (520, 560, "daun", .7), (440, 590, "sakura", .62), (470, 640, "daun", .7), (420, 560, "momiji", .6), (330, 650, "daun", .62), (230, 640, "daun", .6), (240, 575, "sakura", .6), (330, 556, "sakura", .6), (216, 450, "daun", .65), (214, 400, "sakura", .65), (236, 380, "momiji", .6), (240, 330, "sakura", .65), (300, 330, "daun", .62), (298, 380, "sakura", .6),
                       (30, 300, "daun", .65), (40, 268, "sakura", .6), (118, 318, "sakura", .6), (196, 308, "daun", .62), (250, 268, "sakura", .6), (318, 292, "sakura", .6), (158, 160, "sakura", .55), (20, 100, "sakura", .65), (16, 60, "daun", .65), (62, 66, "sakura", .6), (146, 62, "ginkgo", .65), (186, 40, "sakura", .62), (184, 108, "daun", .6), (190, 160, "sakura", .6), (160, 100, "momiji", .5),
                       (400, 230, "daun", .6), (320, 188, "sakura", .55), (298, 114, "daun", .5), (330, 26, "sakura", .6), (390, 100, "daun", .6), (210, 20, "sakura", .6), (276, 14, "daun", .6)):
        b.pohon(*P(a, c), pohon_musim(m), q)
    lampu_kecil([P(*q) for q in ((398, 452), (330, 446), (250, 440), (318, 528), (250, 545), (262, 300), (300, 232), (190, 238), (108, 244), (44, 200), (180, 150), (28, 60), (172, 62), (344, 134), (440, 446))])
    for a, c in ((390, 446), (300, 432), (246, 400), (240, 238), (166, 192), (186, 76), (392, 160)):
        b.bangku(*P(a, c))
