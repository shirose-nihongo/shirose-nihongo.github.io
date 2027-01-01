"""Dōtonbori (道頓堀), Osaka, dengan ikon yang paling dikenal orang: papan pelari raksasa di samping Jembatan Ebisu (戎橋), bianglala oval kuning berdewa Ebisu,
kepiting raksasa di sudut jembatan, koki galak kushikatsu, lentera ikan buntal, naga kedai ramen, badut penabuh drum, perahu kuning, lampion di tepi kanal, dan patung berlumut Hozenji.

Denah dipadatkan: atas = utara (Shinsaibashi/Soemoncho), bawah = selatan (Namba). Papan pelari aslinya di tepi selatan dan menghadap utara; di sini dipindah ke seberangnya supaya kelihatan.
Semua papan, tokoh, dan nama usaha rancangan sendiri, tanpa logo atau maskot merek. Pintu stasiun di (13, 96)."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
import shibuya as sb
from rakit import Tanah, bahan, dunia, kain, rng

KU, KS = 39, 51   # tepi utara dan selatan kanal (persen y)
JX = (43, 57)       # lebar Ebisubashi (persen x)


def lampu(x, y, z, daya, warna=(1, .7, .42)):
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y, z, daya, warna))


# ------------------------------------------------------------ papan 3D raksasa
def takoyaki(g, x, y, z, r):
    """bola takoyaki bersaus dengan mayones, aonori dan tusuk bambu"""
    g.gumpal("takoyaki", x, y, z, r, .92, .06, 12)
    g.gumpal("saus", x, y - .05 * r, z + r * .3, r * .9, .5, .05, 12)
    for i in range(4):   # mayones zigzag di atas saus
        q = -.55 + i * .37
        g.tabung("nasi", [(x - r * .55, y - r * .25 + q * r, z + r * .86 - abs(q) * r * .3), (x + r * .55, y - r * .25 + q * r + .2 * r, z + r * .86 - abs(q) * r * .3)], r * .06, 5)
    for k in range(9):
        a = k * 2.3
        g.gumpal("aonori", x + math.cos(a) * r * .5, y - r * .3 + math.sin(a) * r * .4, z + r * .9, r * .07, .5, 0, 4)
    g.tabung("kayumuda", [(x + r * .3, y - r * .2, z + r * .5), (x + r * 1.3, y - r * .5, z + r * 1.9)], r * .05, 5)


def gurita(g, x, y, z, s):
    """gurita merah lucu rancangan sendiri: kepala bulat, delapan kaki melengkung"""
    g.gumpal("tomat", x, y, z + 2.4 * s, 1.7 * s, 1.15, .04, 12)
    for k in range(8):
        a = math.pi * (k / 7) - math.pi
        P = [(x + math.cos(a) * s * q, y - abs(math.sin(a)) * s * q * .6 - .4 * s, z + 1.2 * s - q * .7 * s + (q > 1.8) * .5 * s * (q - 1.8)) for q in (0, 1, 1.8, 2.5)]
        g.tabung("tomat", P, [.45 * s, .35 * s, .25 * s, .14 * s], 7)
    for a in (-.6, .6):
        g.gumpal("nasi", x + a * s, y - 1.5 * s, z + 2.4 * s, .42 * s, 1, 0, 7), g.gumpal("hitam", x + a * s, y - 1.85 * s, z + 2.4 * s, .2 * s, 1, 0, 6)
    g.tabung("tomat", [(x - .3 * s, y - 1.6 * s, z + 1.6 * s), (x, y - 1.75 * s, z + 1.5 * s), (x + .3 * s, y - 1.6 * s, z + 1.6 * s)], .12 * s, 6)
    g.tiang("nasi", x, y - .3 * s, z + 3.9 * s, 1.5 * s, .35 * s, 1.1 * s, 14)   # ikat kepala


def fugu(g, x, y, z, r):
    """lentera ikan buntal bulat berduri, menyala di malam hari"""
    g.gumpal("fugu", x, y, z, r, .9, .04, 14)
    g.gumpal("nasi", x, y - r * .2, z - r * .35, r * .82, .55, .03, 12)
    for k in range(26):   # duri dan bintik
        a, c = rng.uniform(0, 2 * math.pi), rng.uniform(.2, 2.6)
        p = (math.sin(c) * math.cos(a), math.sin(c) * math.sin(a), math.cos(c) * .9)
        if p[1] < .3:
            g.tabung("fugutua", [(x + p[0] * r, y + p[1] * r, z + p[2] * r), (x + p[0] * r * 1.18, y + p[1] * r * 1.18, z + p[2] * r * 1.18)], [r * .05, .01], 4)
    for a in (-.42, .42):
        g.gumpal("nasi", x + a * r, y - r * .86, z + r * .28, r * .22, 1, 0, 8), g.gumpal("hitam", x + a * r, y - r * 1.02, z + r * .28, r * .11, 1, 0, 6)
    g.tiang("merahtua", x, y - r * .95, z - r * .12, r * .16, .1, n=10)
    g.tabung("merahtua", [(x, y - r * .92, z - r * .12), (x, y - r * 1.02, z - r * .12)], r * .14, 10)
    for s in (-1, 1):   # sirip
        g.mesh("fugutua", [(x + s * r * .9, y, z), (x + s * r * 1.45, y - r * .2, z + r * .45), (x + s * r * 1.5, y - r * .1, z - r * .25)], [(0, 1, 2), (2, 1, 0)])
    g.mesh("fugutua", [(x, y + r * .9, z), (x, y + r * 1.6, z + r * .6), (x, y + r * 1.6, z - r * .5)], [(0, 1, 2), (2, 1, 0)])


def okonomiyaki(g, x, y, z, r):
    """okonomiyaki berdiri miring dengan sudip besi"""
    g.tabung("okonomi", [(x, y, z), (x, y - .9, z)], r, 26)
    g.tabung("saus", [(x, y - .9, z), (x, y - 1.05, z)], r * .93, 26)
    for i in range(6):
        q = -r * .7 + i * r * .28
        g.tabung("nasi", [(x - r * .75, y - 1.1, z + q), (x + r * .75, y - 1.1, z + q + r * .18)], r * .035, 5)
    for k in range(18):
        g.kotak("katsuo", x + rng.uniform(-.6, .6) * r, y - 1.16, z + rng.uniform(-.6, .6) * r, r * .14, .05, r * .1, rot=rng.uniform(0, 3))
    g.kotak("logam", x + r * 1.15, y - .6, z - r * .3, r * .7, .12, r * .9, ry=.3), g.kotak("kayutua", x + r * 1.5, y - .6, z + r * .55, r * .18, .3, r * .9, ry=.3)


# ------------------------------------------------------------ bangunan
def deret(x0, x1, y, lebar, s):
    """pusat (persen x) untuk bangunan selebar `lebar` (satuan lokal, skala s) yang dijajarkan rapat dari x0 ke x1"""
    A, Y = dunia(x0, y)
    B = dunia(x1, y)[0]
    k = (B - A) / (sum(lebar) * s)   # rentang yang tersisa dibagi rata
    hasil, X = [], A
    for w in lebar:
        hasil.append(rakit.persen((X + w * s * k / 2, Y, 0))[0])
        X += w * s * k
    return hasil, k


def etalase(g, w, h):
    """kusen dan pintu geser di depan dinding kaca menyala"""
    n = max(3, round(w / 2.4))
    for a in np.linspace(-w / 2 + .6, w / 2 - .6, n + 1):
        g.kotak("kayutua", a, -.2, .4, .18, .16, h)
    g.kotak("kayutua", 0, -.2, .4, w - 1, .14, .7), g.kotak("kayutua", 0, -.2, h * .74, w - 1, .14, .14)
    for q in (-1, 1):
        g.kotak("kayu", q * .95, -.26, .36, 1.8, .14, h * .95), g.kotak("kaca", q * .95, -.35, 1, 1.35, .06, h * .7), g.kotak("nkuning", q * .3, -.42, 1.7, .1, .08, .7)


def toko(x, y, w, warna, nama, latar, noren, d=10, H=8.5, s=1.25):
    """toko dua lantai menghadap jalan Dōtonbori (selatan); papan raksasa dipasang sesudahnya"""
    g = rakit.G(x, y, 0, s)
    g.kotak("batu", 0, d / 2, 0, w + .2, d + .4, .35), g.kotak(warna, 0, d / 2, .35, w, d, H)
    g.kotak("dakabu", 0, d / 2, H + .35, w + .3, d + .5, .4)
    g.kotak("terang", 0, -.05, .5, w - 1.4, .2, 3.6), etalase(g, w - .8, 3.5)
    b.noren(g, 0, -.3, 4.2, w - 2, 1.4, noren)
    g.kotak(latar, 0, -.3, 4.5, w, .6, 2.2), g.tulis(nama, 0, -.66, 5.6, min(1.6, (w - 1) / sb.lebar_teks(nama, 1)), "nasi")
    for a in np.linspace(-w / 2 + 2, w / 2 - 2, max(2, round(w / 4))):
        g.kotak("terang" if rakit.MALAM else "kaca", a, -.05, 7.1, 2.2, .14, 1.2)
    for a in (-w / 2 + .3, w / 2 - .3):   # lampu kecil di tepi muka
        for z in np.arange(1, H, 1):
            g.gumpal("nputih", a, -.4, z, .14, 1, 0, 4)
    return g


def gedung_utara(x, y, w, n, dinding, nama, panel=(), tegak_=(), atas=None, s=1.3):
    """gedung di tepi utara kanal: muka ke kanal penuh papan menyala. panel = [(teks, latar, huruf, lantai)]"""
    g = rakit.G(x, y, 0, s)
    d, LT = 9, 3.4
    H = 5 + (n - 1) * LT + .4
    g.kotak("dakabu", 0, d / 2, 0, w + .2, d + .3, .3), g.kotak(dinding, 0, d / 2, .3, w, d, H)
    g.kotak("dakterang", 0, d / 2, H + .3, w + .3, d + .3, .4)
    g.kotak("terang", 0, -.05, .5, w - 1, .2, 3.3), etalase(g, w - .4, 3.2)
    sb.papan(g, 0, -.4, 3.9, nama[0], min(1.2, (w - 1.5) / sb.lebar_teks(nama[0], 1)), nama[1], nama[2], w)
    kiri = any(q < 0 for q, *_ in tegak_) * 2.2
    kanan = any(q > 0 for q, *_ in tegak_) * 2.2
    W, cx = w - kiri - kanan - .6, (kiri - kanan) / 2
    pakai = {l for *_, l in panel}
    for l in range(1, n):
        if l in pakai or l - 1 in pakai:
            continue
        z = 5 + (l - 1) * LT + .6
        m = max(2, round(W / 2.6))
        for j in range(m):
            a = cx - W / 2 + (j + .5) * W / m
            g.kotak("terang" if rng.random() < (.55 if rakit.MALAM else .2) else "kaca", a, -.06, z, W / m - .7, .14, 1.9)
    for teks, lat, hur, l in panel:   # papan besar berbingkai bola lampu, dua lantai tingginya
        z0 = 5 + (l - 1) * LT + .3
        h = 2 * LT - .6
        g.kotak("karet", cx, -.5, z0 - .15, W + .3, .5, h + .3), g.kotak(lat, cx, -.65, z0, W, .3, h)
        g.tulis(teks, cx, -.85, z0 + h / 2, min(h * .62, (W - .8) / sb.lebar_teks(teks, 1)), hur)
        for a in np.linspace(-W / 2, W / 2, int(W / .8)):
            g.gumpal("nputih", cx + a, -.85, z0 - .02, .13, 1, 0, 4), g.gumpal("nputih", cx + a, -.85, z0 + h + .02, .13, 1, 0, 4)
    for q, teks, lat, hur in tegak_:
        uk = min(1.5, (H - 6.5) / len(teks) / 1.12)
        sb.tegak(g, q * (w / 2 - 1.2), -.75, 5.6, teks, uk, lat, hur)
    if atas:
        L = w * .8
        for a in (-L * .38, 0, L * .38):
            g.kotak("besi", a, 2, H + .7, .25, .25, 2.2)
        sb.papan(g, 0, 1.6, H + 2.6, atas[0], min(2.2, (L - 1.4) / sb.lebar_teks(atas[0], 1)), atas[1], atas[2], L)
    g.selesai()
    return H * s


def ebisubashi():
    """jembatan batu lebar melengkung landai, pagar batu dengan lampu bulat"""
    y0, y1 = KS + 5, KU - 5.5
    g = rakit.G(50, y0, kelas="lantai")
    L = dunia(50, y1)[1] - dunia(50, y0)[1]
    W = dunia(JX[1], y0)[0] - dunia(JX[0], y0)[0]
    n = 40
    lebar = lambda t: W / 2 + 4.6 * math.sin(math.pi * min(1, max(0, (t - .12) / .76))) ** 1.2   # setengah lebar: menggembung bundar di atas kanal
    zz = lambda t: .1 + .6 * min(1, min(t, 1 - t) / .1)   # tanjakan pendek di kedua ujung, rata di tengah
    v = [(q * lebar(t), t * L, zz(t) - h) for t in np.linspace(0, 1, n + 1) for q, h in ((-1, 0), (1, 0), (1, .6), (-1, .6))]
    g.mesh("batumuda", v, [(4 * i + a, 4 * i + (a + 1) % 4, 4 * i + 4 + (a + 1) % 4, 4 * i + 4 + a) for i in range(n) for a in range(4)] + [(3, 2, 1, 0), (4 * n, 4 * n + 1, 4 * n + 2, 4 * n + 3)])
    for R, m in ((9, "batu"), (8.4, "krem"), (5, "batu"), (4.4, "batumuda")):   # lingkaran lantai di tengah jembatan
        g.tiang(m, 0, L / 2, zz(.5) - .3, R, .34 + {9: 0, 8.4: .05, 5: .1, 4.4: .15}[R], n=48)
    for s in (-1, 1):
        q = [(s * (lebar(t) - .3), t * L, zz(t)) for t in np.linspace(0, 1, 34)]
        g.tabung("logam", [(a, c, z + 1.5) for a, c, z in q], .16, 6), g.tabung("batu", [(a, c, z - .4) for a, c, z in q], .55, 6)
        g.tabung("nputih", [(a + s * .5, c, z - .2) for a, c, z in q], .09, 5)
        v = [(a, c, z + h) for a, c, z in q for h in (.1, 1.35)]
        g.mesh("kacabening", v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(len(q) - 1)])
        for a, c, z in q[::3]:
            g.tiang("logam", a, c, z, .14, 1.5, n=6)
        for t in (.03, .33, .67, .97):
            a = s * (lebar(t) - .3)
            g.tiang("besi", a, t * L, zz(t), .16, 4.2), g.gumpal("terang", a, t * L, zz(t) + 4.6, .6, 1, 0, 10)
    for t in (.3, .7):   # tiang di dalam air
        for a in (-W / 3, 0, W / 3):
            g.tiang("batu", a, t * L, -2.6, .9, 2.6 + zz(t) - .5)
    g.kotak("batumuda", -W / 2 + 1, -.3, zz(0), 4.6, .5, 2.2), g.tulis("戎橋", -W / 2 + 1, -.6, zz(0) + 1.15, 1.4, "hitam", tebal=.02)
    g.selesai()
    for t in (.1, .5, .9):
        X, Y = dunia(50, y0)
        for s in (-1, 1):
            rakit.LAMPU.append((X + s * W / 2, Y + t * L, 5, 500, (1, .78, .5)))


def tepi_kanal():
    """dinding batu tegak kanal dan pagar besi di bibir jalan tepi"""
    for y, arah in ((KU, 1), (KS, -1)):
        for x0, x1 in ((-4, JX[0]), (JX[1], 104)):
            (A, Y), (B, _) = dunia(x0, y), dunia(x1, y)
            g = rakit.G((x0 + x1) / 2, y, kelas="hias")
            g.kotak("batugelap", 0, 0, -2, B - A, .6, 2.1)
            for z in (-1.3, -.6):
                g.kotak("batu", 0, -arah * .32, z, B - A, .05, .08)
            g.selesai()
    for y, bagian in ((KU - .7, ((-3, JX[0] - .5), (JX[1] + .5, 103))), (KS + .7, ((-3, JX[0] - .5), (JX[1] + .5, 73.5), (82.5, 103)))):
        for x0, x1 in bagian:
            (A, Y), (B, _) = dunia(x0, y), dunia(x1, y)
            g = rakit.G((x0 + x1) / 2, y)
            L = B - A
            for a in np.arange(-L / 2, L / 2 + .1, 2.4):
                g.tiang("besi", a, 0, 0, .1, 1.5, n=6)
            g.tabung("besi", [(-L / 2, 0, 1.45), (L / 2, 0, 1.45)], .09, 6), g.tabung("besi", [(-L / 2, 0, .75), (L / 2, 0, .75)], .05, 5)
            g.selesai()


def perahu(x, y):
    """perahu wisata kanal: lambung rendah panjang, atap datar, bangku"""
    g = rakit.G(x, y, 0, 1, "hias", z=-.75)
    L, w = 17, 4.4
    v = []
    for t in np.linspace(0, 1, 12):
        a = -L / 2 + t * L
        c = w / 2 * (1 if t < .8 else max(.15, 1 - ((t - .8) / .2) ** 2))
        v += [(a, -c, .9), (a, -c * .8, -.4), (a, c * .8, -.4), (a, c, .9)]
    f = [(j * 4 + k, (j + 1) * 4 + k, (j + 1) * 4 + k + 1, j * 4 + k + 1) for j in range(11) for k in range(3)]
    g.mesh("nkuning", v, f + [(0, 1, 2, 3), (47, 46, 45, 44)])
    g.kotak("nasi", 0, 0, .9, L - 2.5, w - .6, .15)
    for a in np.linspace(-L / 2 + 1.5, L / 2 - 3.5, 6):
        g.kotak("kayumuda", a, 0, 1, .8, w - 1.4, .7)
        for q in (-1.4, 1.4):
            g.tiang("logam", a, q * 1.2, 1, .08, 2.6, n=5)
    g.kotak("nasi", -.9, 0, 3.6, L - 3, w - .2, .3)
    g.kotak("tomat", -.9, -w / 2 + .1, 3.4, L - 3, .1, .5), g.tulis("とんぼりクルーズ", -.9, -w / 2 - .02, 3.65, .42, "nasi", tebal=.01)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y, 3, 400, (1, .75, .5)))


def dermaga(x, y):
    g = rakit.G(x, y, kelas="lantai")
    for i in range(6):
        g.kotak("papan", 0, i * .62 + .3, -.15, 9, .56, .3)
    for a in (-4.2, 4.2):
        g.tiang("logam", a, 3.6, -1.5, .15, 2.6)
    g.selesai()
    g = rakit.G(x + 6, y - .8, kelas="occ", jari=(.6, .4))
    g.tiang("logam", 0, 0, 0, .1, 4), g.kotak("biru", 0, -.1, 2.6, 3.4, .12, 1.4), g.tulis("乗船場", 0, -.18, 3.3, .8, "nasi", tebal=.01)
    g.selesai()


def arkade(x, y):
    """mulut arkade Shinsaibashi-suji di ujung utara jembatan: atap kaca melengkung"""
    g = rakit.G(x, y, 0, 1.2, "occ", {"tiang": [(x - 6.2, y), (x + 6.2, y)], "r": (.8, .8)})
    w, L = 15, 16
    for q in np.arange(0, L + .1, 4):
        for a in (-w / 2, w / 2):
            g.tiang("logam", a, q, 0, .3, 7.5)
        g.tabung("logam", [(math.cos(t) * w / 2, q, 7.5 + math.sin(t) * 2.4) for t in np.linspace(0, math.pi, 13)], .2, 6)
    v = [(math.cos(t) * w / 2, q, 7.5 + math.sin(t) * 2.4) for q in (0, L) for t in np.linspace(0, math.pi, 13)]
    g.mesh("kacabening", v, [(i, i + 1, i + 14, i + 13) for i in range(12)])
    for a in (-w / 2 - .6, w / 2 + .6):
        g.kotak("dindinggelap", a + (1.2 if a > 0 else -1.2), L / 2, 0, 1.8, L, 10)
    g.kotak("nmerah", 0, -.3, 7, w + 2, .5, 2.2), g.tulis("心斎橋筋商店街", 0, -.6, 8.1, 1.3, "nputih")
    g.kotak("terang", 0, L - .3, 0, w, .3, 7)
    g.selesai()
    lampu(x, y - 1, 6, 900, sb.HANGAT)


def bidang(g, m, x, y, z, k, titik):
    """poligon datar di papan: titik (a, c) dalam satuan k, lapisan makin depan = y makin kecil"""
    g.mesh(m, [(x + a * k, y, z + c * k) for a, c in titik], [tuple(range(len(titik)))])


def anggota(g, m, x, y, z, k, titik, r):
    """lengan atau kaki di papan: garis tebal dengan sendi bulat"""
    for i, ((a, c), (p, q), r0, r1) in enumerate(zip(titik, titik[1:], r, r[1:])):
        L = math.hypot(p - a, q - c)
        u, w = -(q - c) / L, (p - a) / L
        bidang(g, m, x, y - .012 * (i + 1), z, k, [(a - u * r0, c - w * r0), (p - u * r1, q - w * r1), (p + u * r1, q + w * r1), (a + u * r0, c + w * r0)])
    for i, ((a, c), q) in enumerate(zip(titik, r)):   # lapisan sendi tidak boleh sebidang dengan anggota badan
        bidang(g, m, x, y + .012 * (i + 1), z, k, [(a + math.cos(t) * q, c + math.sin(t) * q) for t in np.linspace(0, 2 * math.pi, 15)[:-1]])


def pelari(g, x, y, z, w, h):
    """papan pelari raksasa: lintasan, matahari, dan pelari mengangkat kedua tangan di garis akhir"""
    b_ = w / 2 / h
    g.kotak("karet", x, y + .35, z - .35, w + .9, .7, h + .7), g.kotak("plangit", x, y, z, w, .1, h)
    P = lambda m, l, t: bidang(g, m, x, y - .08 - l * .035, z, h, t)
    for i in range(10):   # sinar matahari di belakang pelari
        a = math.pi * (i + .2) / 10
        c = math.pi * (i + .62) / 10
        q = [(math.cos(t) * .62, .5 + math.sin(t) * .62) for t in (a, c)]
        P("psinar", 0, [(0, .5)] + [(max(-b_, min(b_, u)), min(1, v)) for u, v in q])
    P("pmatahari", 1, [(math.cos(t) * .24, .55 + math.sin(t) * .24) for t in np.linspace(0, 2 * math.pi, 33)[:-1]])
    for a, l, t in ((-.42, .1, .44), (-.3, .09, .5), (-.2, .07, .42), (.2, .08, .46), (.3, .1, .41), (.41, .09, .49)):   # kota di cakrawala
        P("pkota", 2, [(max(-b_, a - l / 2), .34), (min(b_, a + l / 2), .34), (min(b_, a + l / 2), t), (max(-b_, a - l / 2), t)])
    P("plintas", 3, [(-b_, 0), (b_, 0), (b_, .34), (-b_, .34)])
    for i in range(-3, 4):   # garis lintasan menyempit ke cakrawala
        a = max(-b_, min(b_, i * .17))
        P("pputih", 4, [(a - .009, 0), (a + .009, 0), (i * .075 + .004, .34), (i * .075 - .004, .34)])
    K, B = "pkulit", "pputih"
    anggota(g, K, x, y - .25, z, h, [(-.035, .43), (-.115, .3), (-.03, .2)], (.045, .036, .024)), anggota(g, "nmerah", x, y - .27, z, h, [(-.035, .2), (.0, .175)], (.026, .018))   # kaki terangkat
    anggota(g, K, x, y - .29, z, h, [(.035, .43), (.06, .26), (.045, .1)], (.046, .037, .024)), anggota(g, "nmerah", x, y - .31, z, h, [(.045, .095), (.1, .082)], (.026, .018))
    for s in (-1, 1):
        anggota(g, K, x, y - .25, z, h, [(s * .07, .665), (s * .155, .74), (s * .19, .875)], (.032, .026, .02)), anggota(g, K, x, y - .25, z, h, [(s * .19, .89), (s * .2, .92)], (.026, .014))
    bidang(g, "nbiru", x, y - .33, z, h, [(-.085, .36), (-.01, .375), (.01, .375), (.1, .35), (.072, .47), (-.072, .47)])
    bidang(g, B, x, y - .35, z, h, [(-.072, .455), (.072, .455), (.088, .62), (.075, .685), (.035, .695), (0, .665), (-.035, .695), (-.075, .685), (-.088, .62)])
    anggota(g, K, x, y - .33, z, h, [(0, .69), (0, .72)], (.027, .027))
    lingkar = lambda m, l, a, c, rx, ry, t0=0, t1=2 * math.pi: bidang(g, m, x, y - l, z, h, [(a + math.cos(t) * rx, c + math.sin(t) * ry) for t in np.linspace(t0, t1, 25)[:-1]])
    lingkar(K, .37, 0, .775, .05, .058), lingkar("karet", .4, 0, .79, .053, .05, .1, math.pi - .1)
    for s in (-1, 1):
        lingkar("karet", .42, s * .019, .775, .006, .008)
    lingkar("nmerah", .42, 0, .752, .022, .016, math.pi, 2 * math.pi)
    g.tulis("シロセ", x, y - .45, z + h * .575, h * .05, "nmerah")
    g.kotak("pputih", x, y - .45, z + h * .008, w * .9, .1, h * .07), g.tulis("ゴール！大阪", x, y - .56, z + h * .043, min(h * .058, w * .8 / 6), "nmerah")
    for a in np.linspace(-w / 2, w / 2, 16):
        g.gumpal("nputih", x + a, y - .1, z - .12, .16, 1, 0, 4), g.gumpal("nputih", x + a, y - .1, z + h + .12, .16, 1, 0, 4)
    for c in np.linspace(0, h, 20):
        for s in (-1, 1):
            g.gumpal("nputih", x + s * (w / 2 + .15), y - .1, z + c, .16, 1, 0, 4)


def gedung_pelari(x, y, w, s=1.3):
    g = rakit.G(x, y, 0, s)
    g.kotak("dindingabu", 0, 4.5, 0, w, 9, 27.5), g.kotak("terang", 0, -.05, .5, w - 1, .2, 3.3), etalase(g, w - .4, 3.2)
    sb.papan(g, 0, -.4, 3.9, "とんぼり 食堂街", 1.15, "nmerah", "nputih", w)
    pelari(g, 0, -.6, 6.6, w - 1.6, 19.6)
    g.selesai()


def dewa_ebisu(g, x, y, z, s):
    """dewa Ebisu tersenyum bertopi hitam, memeluk ikan tai merah"""
    g.gumpal("nbiru", x, y + .2, z + 1.4 * s, 2.9 * s, .8, .02, 14), g.gumpal("lkulit", x, y - .9 * s, z + 4.5 * s, 2 * s, .95, .01, 16)
    for q in (-1, 1):
        g.gumpal("lkulit", x + q * 1.9 * s, y - .6 * s, z + 4.1 * s, .55 * s, 1.5, 0, 8)
        g.tabung("karet", [(x + q * (.75 + t * .42) * s, y - 2.85 * s + abs(t) * .1, z + (4.95 + .24 * (1 - t * t)) * s) for t in (-1, -.4, .4, 1)], .11 * s, 6)
        g.gumpal("lpink", x + q * 1.25 * s, y - 2.45 * s, z + 4.1 * s, .38 * s, .7, 0, 7)
    g.gumpal("lkulit", x, y - 2.95 * s, z + 4.45 * s, .36 * s, .8, 0, 8)
    g.tabung("nmerah", [(x + t * .85 * s, y - 2.8 * s, z + (3.55 + .3 * t * t) * s) for t in np.linspace(-1, 1, 7)], .15 * s, 6)
    g.gumpal("karet", x, y - 2 * s, z + 2.85 * s, .6 * s, 1.1, .05, 8)
    g.gumpal("karet", x, y - .7 * s, z + 6 * s, 1.75 * s, .45, 0, 12), g.tabung("karet", [(x, y - .7 * s, z + 6.2 * s), (x - .1 * s, y - .6 * s, z + 7.3 * s), (x + .7 * s, y - .4 * s, z + 8.1 * s)], [1.1 * s, .8 * s, .12 * s], 8)
    g.gumpal("tomat", x + 1.1 * s, y - 2.5 * s, z + 1.1 * s, 1.5 * s, .7, .02, 12)
    g.mesh("tomat", [(x - .2 * s, y - 2.6 * s, z + 1.1 * s), (x - 1.7 * s, y - 2.5 * s, z + 2.1 * s), (x - 1.6 * s, y - 2.5 * s, z + .1 * s)], [(0, 1, 2), (2, 1, 0)])
    g.gumpal("nputih", x + 1.9 * s, y - 3.6 * s, z + 1.35 * s, .25 * s, 1, 0, 6), g.gumpal("karet", x + 1.95 * s, y - 3.83 * s, z + 1.35 * s, .11 * s, 1, 0, 5)


def bianglala_ebisu(x, y, w, s=1.3):
    """menara bianglala oval kuning di muka toko besar tepi kanal"""
    g = rakit.G(x, y, 0, s)
    H = 21
    g.kotak("dindinggelap", 0, 4.5, 0, w, 9, H), g.kotak("nkuning", 0, 4.5, H, w + .3, 9.3, .6), g.kotak("terang", 0, -.05, .5, w - 1, .2, 3.3), etalase(g, w - .4, 3.2)
    sb.papan(g, 0, -.4, 3.9, "なにわ百貨 えびす館", 1.15, "nkuning", "nmerah", w)
    for l in range(4):
        for a in (-1, 1):
            g.kotak("nmerah" if l % 2 else "nbiru", a * (w / 2 - 1.1), -.2, 6.6 + l * 3.6, 1.9, .3, 3)
            g.tulis("阪大安激"[l], a * (w / 2 - 1.1), -.45, 8.1 + l * 3.6, 1.5, "nputih")
    R, z0, z1 = 4.1, 12.4, 18.4   # lintasan: dua setengah lingkaran dihubungkan garis tegak
    def jalur(t, r):
        K = 2 * (z1 - z0) + 2 * math.pi * R
        u = (t % 1) * K
        if u < z1 - z0:
            return r, z0 + u
        u -= z1 - z0
        if u < math.pi * R:
            return math.cos(u / R) * r, z1 + math.sin(u / R) * r
        u -= math.pi * R
        if u < z1 - z0:
            return -r, z1 - u
        u -= z1 - z0
        return -math.cos(u / R) * r, z0 - math.sin(u / R) * r
    for r, tb, m in ((R + .55, .34, "nkuning"), (R - .55, .34, "nkuning"), (R, .2, "noranye")):
        for q in (-.9, -2.3):
            P = [jalur(t, r) for t in np.linspace(0, 1, 61)]
            g.tabung(m, [(a, q, z) for a, z in P], tb, 6)
    for t in np.linspace(0, 1, 41)[:-1]:
        (a, z), (c, q) = jalur(t, R + .55), jalur(t, R - .55)
        g.tabung("nkuning", [(a, -2.3, z), (c, -2.3, q)], .13, 5), g.gumpal("nputih", a, -2.7, z, .17, 1, 0, 4)
    for i in range(14):   # gondola
        a, z = jalur((i + .3) / 14, R + 1.25)
        m = ("nmerah", "nbiru", "nhijau", "lpink")[i % 4]
        g.kotak(m, a, -2.6, z - .75, 1.5, 1.7, .7), g.kotak("kacabiru", a, -2.6, z - .05, 1.35, 1.55, .7), g.kotak(m, a, -2.6, z + .6, 1.6, 1.8, .25)
    g.kotak("nmerah", 0, -.1, z0 - 2.2, 2 * R - 2, .3, z1 - z0 + 4.4), dewa_ebisu(g, 0, -1.6, 11.2, .98)
    g.selesai()


def kepiting(g, x, y, z, s):
    """kepiting raksasa: cangkang lebar, capit terangkat, delapan kaki"""
    k, p = "kepiting", "kepitingputih"
    g.gumpal(k, x, y, z, 3.1 * s, .66, .02, 16), g.gumpal(p, x, y - .5 * s, z - .75 * s, 2.7 * s, .5, .02, 14)
    for i in range(9):
        a = i * 2.4
        g.gumpal(p, x + math.cos(a) * 1.9 * s * (i / 9) ** .5, y - 1.9 * s, z + (.75 + math.sin(a) * .5) * s, .17 * s, 1, 0, 5)
    for q in (-1, 1):
        for i in range(4):   # kaki
            g.tabung(k, [(x + q * 2.3 * s, y, z - (.1 + i * .3) * s), (x + q * (5 - i * .35) * s, y - .9 * s, z + (1.5 - i * 1.15) * s), (x + q * (6.6 - i * .55) * s, y - .7 * s, z - (1 + i * 1.05) * s)], [.55 * s, .46 * s, .3 * s], 8)
            g.tabung(p, [(x + q * (6.6 - i * .55) * s, y - .7 * s, z - (1 + i * 1.05) * s), (x + q * (6.7 - i * .55) * s, y - .7 * s, z - (2.2 + i * 1.05) * s)], [.28 * s, .04 * s], 6)
            g.gumpal(p, x + q * (5 - i * .35) * s, y - 1 * s, z + (1.5 - i * 1.15) * s, .5 * s, 1, 0, 7)
        g.tabung(k, [(x + q * 2 * s, y - .6 * s, z + 1 * s), (x + q * 4.2 * s, y - 1.3 * s, z + 2.5 * s), (x + q * 3.7 * s, y - 1.6 * s, z + 4.3 * s)], [.6 * s, .62 * s, .6 * s], 8)   # capit
        g.gumpal(k, x + q * 3.6 * s, y - 1.7 * s, z + 5 * s, 1.15 * s, 1.1, .02, 10)
        g.tabung(k, [(x + q * 4.2 * s, y - 1.7 * s, z + 5.6 * s), (x + q * 4.4 * s, y - 1.8 * s, z + 6.8 * s), (x + q * 3.7 * s, y - 1.9 * s, z + 7.7 * s)], [.66 * s, .5 * s, .08 * s], 7)
        g.tabung(p, [(x + q * 3 * s, y - 1.7 * s, z + 5.7 * s), (x + q * 2.7 * s, y - 1.8 * s, z + 6.6 * s), (x + q * 3.3 * s, y - 1.9 * s, z + 7.4 * s)], [.45 * s, .34 * s, .06 * s], 7)
        g.tabung(k, [(x + q * .8 * s, y - 1.6 * s, z + 1.5 * s), (x + q * .95 * s, y - 2 * s, z + 2.5 * s)], .18 * s, 6), g.gumpal("karet", x + q * .95 * s, y - 2.05 * s, z + 2.8 * s, .42 * s, 1, 0, 8), g.gumpal("nputih", x + q * .9 * s, y - 2.4 * s, z + 2.95 * s, .13 * s, 1, 0, 5)


def koki(g, x, y, z, s):
    """koki galak pemegang dua tusuk kushikatsu"""
    K = "lkulit"
    g.gumpal("nasi", x, y, z + .8 * s, 2.5 * s, .8, .01, 14), g.gumpal(K, x, y - .5 * s, z + 3.5 * s, 1.75 * s, .98, .01, 16)
    g.tiang("nputih", x, y - .2 * s, z + 4.6 * s, 1.55 * s, 1 * s, n=16), g.gumpal("nputih", x, y - .2 * s, z + 6 * s, 1.95 * s, .5, .06, 14)
    for q in (-1, 1):
        g.tabung("karet", [(x + q * .25 * s, y - 2.15 * s, z + 3.85 * s), (x + q * 1.2 * s, y - 1.95 * s, z + 4.4 * s)], .2 * s, 6)   # alis naik: galak
        g.gumpal("nputih", x + q * .65 * s, y - 2.0 * s, z + 3.7 * s, .36 * s, .9, 0, 8), g.gumpal("karet", x + q * .58 * s, y - 2.32 * s, z + 3.68 * s, .16 * s, 1, 0, 6)
        g.tabung("karet", [(x, y - 2.25 * s, z + 3 * s), (x + q * .6 * s, y - 2.2 * s, z + 3 * s), (x + q * 1.15 * s, y - 1.9 * s, z + 2.6 * s)], [.26 * s, .24 * s, .05 * s], 6)
        g.tabung("nasi", [(x + q * 2 * s, y, z + 1.6 * s), (x + q * 3.2 * s, y - 1 * s, z + 1.4 * s), (x + q * 3 * s, y - 1.6 * s, z + 2.9 * s)], [.75 * s, .65 * s, .5 * s], 8), g.gumpal(K, x + q * 3 * s, y - 1.7 * s, z + 3.3 * s, .6 * s, 1, 0, 8)
        g.tabung("kayumuda", [(x + q * 3 * s, y - 1.8 * s, z + 2.4 * s), (x + q * 3.3 * s, y - 1.8 * s, z + 7.4 * s)], .1 * s, 5)
        for i in range(3):
            g.gumpal("okonomi", x + q * (3.15 + i * .06) * s, y - 1.8 * s, z + (4.5 + i * 1.05) * s, .66 * s, .85, .08, 8)
    g.gumpal(K, x, y - 2.3 * s, z + 3.3 * s, .32 * s, .9, 0, 7), g.tabung("merahtua", [(x - .4 * s, y - 2.15 * s, z + 2.45 * s), (x, y - 2.25 * s, z + 2.6 * s), (x + .4 * s, y - 2.15 * s, z + 2.45 * s)], .12 * s, 5)
    g.tabung("nbiru", [(x - 1.3 * s, y - 1.5 * s, z + 2 * s), (x, y - 2.2 * s, z + 1.5 * s), (x + 1.3 * s, y - 1.5 * s, z + 2 * s)], .35 * s, 7)


def tanuki_drum(x, y, s=1.0):
    """badut tanuki berbaju garis merah putih menabuh drum di depan toko oleh-oleh"""
    g = rakit.G(x, y, 0, s, "occ", (1.1 * s, .7 * s))
    g.tiang("tomat", 0, 0, 0, 1.9, .7, n=20), g.tiang("nkuning", 0, 0, .7, 1.7, .12, n=20)
    for i in range(7):
        t = i / 6
        g.tiang("tomat" if i % 2 else "nasi", 0, 0, .8 + i * .48, 1.05 + .3 * math.sin(math.pi * t), .49, n=16)
    g.gumpal("bulutanuki", 0, 0, 5.1, 1.3, .9, .02, 14), g.gumpal("nasi", 0, -.75, 4.75, .72, .75, 0, 10), g.gumpal("karet", 0, -1.45, 4.95, .2, .8, 0, 6)
    for q in (-1, 1):
        g.gumpal("bulutanuki", q * .95, .1, 6.05, .42, 1, 0, 7), g.gumpal("karet", q * .5, -.95, 5.3, .38, .9, 0, 8), g.gumpal("nputih", q * .48, -1.24, 5.36, .15, 1, 0, 6)
        g.tabung("nasi" if q > 0 else "tomat", [(q * 1.1, 0, 3.7), (q * 1.7, -.8, 3.1), (q * 1.1, -1.5, 3.4)], [.4, .36, .3], 7), g.tabung("kayumuda", [(q * 1.15, -1.5, 3.5), (q * .4, -2, 3)], .08, 5), g.gumpal("nputih", q * .4, -2, 3, .17, 1, 0, 5)
    for i in range(4):   # topi kerucut bergaris
        g.tiang("tomat" if i % 2 else "nasi", 0, 0, 6 + i * .45, .85 - i * .2, .46, .85 - (i + 1) * .2, n=12)
    g.gumpal("nkuning", 0, 0, 7.9, .26, 1, 0, 6)
    g.tabung("tomat", [(0, -1.75, 1.7), (0, -1.75, 2.7)], 1.1, 18), g.tabung("nputih", [(0, -1.75, 2.7), (0, -1.75, 2.8)], 1.12, 18), g.tabung("nkuning", [(0, -1.75, 1.6), (0, -1.75, 1.72)], 1.16, 18)
    g.selesai()


def kedai_naga(x, y, s=1.1):
    """kedai ramen terbuka di sudut jalan, naga hijau melingkar di atapnya"""
    g = rakit.G(x, y, 0, s)
    w, d, H = 15, 6.5, 5.6
    g.kotak("batu", 0, d / 2, 0, w + .4, d + .4, .35), g.kotak("krem", 0, d - .3, .35, w, .6, H), g.kotak("terang", 0, d - .7, 1.4, w - 1, .2, 3.4)
    for a in (-w / 2, -w / 6, w / 6, w / 2):
        g.tiang("nmerah", a, .2, .35, .32, H)
    g.kotak("kayumuda", 0, 2, .35, w - 1.2, 1.4, 1.9), g.kotak("tomat", 0, 1.25, .35, w - 1.2, .1, 1.7)
    for a in np.arange(-w / 2 + 1.6, w / 2 - 1, 1.7):
        g.tiang("nasi", a, 1.9, 2.25, .36, .32, .5, 10), g.tiang("tomat", a, .1, .35, .42, 1)
    g.kotak("nmerah", 0, d / 2, H + .2, w + 1.6, d + 1.6, .6), g.kotak("dakhijau", 0, d / 2, H + .8, w + 1, d + 1, .5)
    g.kotak("nkuning", 0, -.75, H - .1, w + 1.2, .4, 1.9), g.tulis("大竜ラーメン", 0, -1.02, H + .85, 1.55, "nmerah")
    Z, k, q = H + 1.3, "naga", "nagaperut"
    P = [(w * .46, 3.6, Z + .6), (w * .4, 2.4, Z + 2.6), (w * .28, 3.4, Z + 1), (w * .15, 4.2, Z + .7), (w * .03, 3, Z + 2.9), (-w * .1, 2.4, Z + 1.2), (-w * .2, 3.2, Z + .9), (-w * .3, 2.6, Z + 3), (-w * .34, 1.2, Z + 4.1)]
    H_ = [P[0]] + [tuple(.5 * (2 * P[i][c] + (P[i + 1][c] - P[i - 1][c]) * t + (2 * P[i - 1][c] - 5 * P[i][c] + 4 * P[i + 1][c] - P[min(i + 2, 8)][c]) * t * t + (3 * P[i][c] - P[i - 1][c] - 3 * P[i + 1][c] + P[min(i + 2, 8)][c]) * t ** 3) for c in range(3)) for i in range(1, 8) for t in np.linspace(0, 1, 7)[:-1]] + [P[8]]
    n = len(H_)
    g.tabung(k, H_, [.3 + .85 * min(1, i / n * 2.4) for i in range(n)], 10), g.tabung(q, [(a, b_ - .45, z - .3) for a, b_, z in H_[6:]], [.25 + .6 * min(1, (i + 6) / n * 2.4) for i in range(n - 6)], 8)
    for a, b_, z in H_[4:-2:2]:
        g.tabung("noranye", [(a, b_, z + .9), (a + .3, b_ + .1, z + 1.9)], [.35, .04], 5)
    a, b_, z = P[8]
    g.gumpal(k, a, b_ - .2, z + .3, 1.55, .85, .02, 14), g.gumpal(k, a - .1, b_ - 1.6, z, 1.15, .6, .02, 12), g.gumpal("tomat", a - .1, b_ - 1.5, z - .55, .9, .4, 0, 9), g.gumpal(q, a - .1, b_ - 1.3, z - .95, 1, .4, .02, 9)
    for s_ in (-1, 1):
        g.gumpal("nputih", a + s_ * .7, b_ - 1.2, z + .95, .42, 1, 0, 8), g.gumpal("karet", a + s_ * .68, b_ - 1.58, z + .98, .18, 1, 0, 6), g.gumpal("karet", a - .1 + s_ * .4, b_ - 2.65, z + .25, .14, 1, 0, 5)
        g.tabung(q, [(a + s_ * .7, b_ + .3, z + 1.3), (a + s_ * 1.3, b_ + .6, z + 2.3), (a + s_ * 1.2, b_ + .7, z + 3.3)], [.3, .2, .04], 6)
        g.tabung("nkuning", [(a + s_ * .6, b_ - 2.4, z), (a + s_ * 1.9, b_ - 2.5, z + .4), (a + s_ * 2.7, b_ - 2.2, z - .5)], [.1, .08, .02], 5)
        for i in range(3):
            g.tabung("nputih", [(a - .1 + s_ * (.2 + i * .25), b_ - 2.45 + i * .2, z - .2), (a - .1 + s_ * (.2 + i * .25), b_ - 2.45 + i * .2, z - .65)], [.11, .02], 5)
    g.gumpal("nkuning", w * .42, .2, Z + 4.4, .7, 1, 0, 10), g.tabung(k, [(w * .4, 2.4, Z + 2.4), (w * .43, .9, Z + 3.1), (w * .42, .3, Z + 3.8)], [.45, .35, .4], 7)   # bola naga
    g.selesai()
    lampu(x, y - 2.5, 4.5, 800, sb.HANGAT)


def hozenji(x, y):
    """patung Mizukake Fudo yang tertutup lumut dan gang batu berlampion"""
    g = rakit.G(x, y, 0, 1.15, "occ", (2.6, 1.6))
    g.kotak("batu", 0, 1, 0, 7, 4.4, .6), g.kotak("batugelap", 0, 1.2, .6, 4, 2.6, 1)
    L = "lumutbasah"
    g.gumpal(L, 0, 1, 2.2, 1.5, .8, .08, 10), g.gumpal(L, 0, .9, 3.6, 1.15, 1.1, .06, 10), g.gumpal(L, 0, .7, 5.2, .72, 1.1, .05, 10)
    g.tabung(L, [(-.9, .7, 4.1), (-1.5, -.1, 3.3), (-1.3, -.5, 4.1)], .34, 7), g.tabung(L, [(.9, .7, 4.1), (1.5, 0, 3.3), (1.1, -.5, 3)], .34, 7), g.tabung("batu", [(-1.3, -.55, 3.9), (-1.3, -.5, 6)], [.12, .05], 5)
    g.mesh("batugelap", [(-1.7, 2, 1.6), (1.7, 2, 1.6), (2.1, 2, 4.2), (1.3, 2, 6), (0, 2, 7.6), (-1.3, 2, 6), (-2.1, 2, 4.2)], [(0, 1, 2, 3, 4, 5, 6)])
    for q in (-1, 1):
        g.tiang("kayutua", q * 4, 2.8, .6, .24, 8.4)
    g.kotak("kayutua", 0, 2.8, 8.4, 9.6, .4, .5), g.kotak("kayutua", 0, 2.6, 6.9, 5.4, .25, 1.3), g.tulis("水かけ不動", 0, 2.4, 7.55, .95, "emas")
    for a in (-3.5, 3.5):
        for z in (7.4, 5.6, 3.8):
            b.lampion(g, a, 2.3, z, r=.66)
    g.kotak("batugelap", 0, -1.4, .2, 3, 1.3, 1), g.kotak("air", 0, -1.4, 1.1, 2.6, .95, .14), g.tabung("bambu", [(-1, -1.8, 1.45), (.6, -1.2, 1.5)], .08, 5)
    g.selesai()
    lampu(x, y - 3, 5, 500, sb.HANGAT)


def lampion_kanal():
    """deret lampion merah di sepanjang dinding kanal"""
    for y, arah in ((KU, 1), (KS - .2, 1)):
        for x0, x1 in ((-3, JX[0] - 3.5), (JX[1] + 3.5, 103)):
            (A, _), (B, _) = dunia(x0, y), dunia(x1, y)
            g = rakit.G((x0 + x1) / 2, y, kelas="hias")
            for i, a in enumerate(np.arange(-(B - A) / 2, (B - A) / 2, 2.3)):
                g.gumpal("lampionkanal" if i % 2 else "lampionputih", a, -.9, .1, .62, 1.15, 0, 7)
                g.kotak("karet", a, -.9, .72, .5, .5, .12)
            g.tabung("karet", [(-(B - A) / 2, -.9, .86), ((B - A) / 2, -.9, .86)], .05, 4)
            g.selesai()


def dotonbori():
    sb.bahan_neon()
    m = rakit.MALAM
    for n, w, k in (("takoyaki", "#b9772f", .08), ("saus", "#4a2414", .02), ("aonori", "#3f7a2a", 0), ("okonomi", "#c68a45", .06), ("katsuo", "#e9b49c", 0), ("merahtua", "#8a2417", 0)):
        bahan(n, w, .55, .1, nyala=k * 6 if m else 0)
    bahan("fugu", "#f3d36b", .6, .05, nyala=1.1 if m else .1), bahan("fugutua", "#b88a2c", .6, .05, nyala=.6 if m else 0)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04)
    bahan("lkulit", "#e39a66", .6, .02, nyala=.3)
    for n, w, k in (("plangit", "#2f86dc", .45), ("psinar", "#9fd0f5", .4), ("pmatahari", "#ffc62e", .5), ("pputih", "#ffffff", .5), ("plintas", "#d8382f", .45), ("pkota", "#1f3b7a", .4)):   # papan pelari: tidak silau di malam hari
        bahan(n, w, .7, 0, nyala=k if m else .25)
    bahan("pkulit", "#d98a55", .7, 0, nyala=.3), bahan("kepiting", "#e2361f", .35, .06, nyala=.5 if m else .05), bahan("kepitingputih", "#ffe3cf", .5, .03, nyala=.35 if m else 0)
    bahan("bulutanuki", "#a8703c", .8, .08, nyala=.15 if m else 0), bahan("lumutbasah", "#4f8a3a", .9, .25), bahan("lampionkanal", "#e8392c", .6, .03, nyala=2.2 if m else .15), bahan("lampionputih", "#fff0d2", .6, .03, nyala=2 if m else .1)
    bahan("dakhijau", "#3f8f6a", .7, .05)
    t = Tanah("beton")
    t.poli("ubin", [(JX[0] + 1, 10), (JX[1] - 1, 10), (JX[1] - 1, KU), (JX[0] + 1, KU)])
    t.poli("batu", [(-5, KU - 6), (105, KU - 6), (105, KU), (-5, KU)])
    t.poli("air", [(-5, KU), (105, KU), (105, KS), (-5, KS)])
    t.poli("batu", [(-5, KS), (105, KS), (105, KS + 7), (-5, KS + 7)])
    t.poli("ubin", [(JX[0], KS + 5), (JX[1], KS + 5), (JX[1], 76), (JX[0], 76)]), t.poli("ubin", [(83, KS + 5), (90, KS + 5), (90, 76), (83, 76)])
    t.poli("batu", [(-5, 75), (105, 75), (105, 90), (-5, 90)])
    t.poli("ubin", [(-5, 90), (105, 90), (105, 105), (-5, 105)])
    t.poli("batu", [(JX[0], 75), (JX[1], 75), (JX[1], 105), (JX[0], 105)])
    t.bangun(0)

    # tepi utara: papan pelari di barat jembatan, bianglala oval di timur
    yu, su = KU - 6.2, 1.3
    lebar = (15, 14, 15)
    xs, k = deret(-2, JX[0] - .5, yu, lebar, su)
    gedung_utara(xs[0], yu, lebar[0] * k, 8, "dindinggelap", ("かに鍋 波千鳥", "nmerah", "nputih"), (("たこ焼 なにわ", "noranye", "nputih", 2), ("道頓堀", "nbiru", "nkuning", 4)), ((1, "大阪名物", "nkuning", "nmerah"),), s=su)
    gedung_utara(xs[1], yu, lebar[1] * k, 7, "kacatua", ("串カツ浪花", "nbiru", "nputih"), (("OSAKA", "nungu", "nkuning", 2), ("食い倒れの街", "nmerah", "nputih", 5)), s=su)
    gedung_pelari(xs[2], yu, lebar[2] * k, su)
    lebar = (13, 15, 15)
    xs, k = deret(JX[1] + .5, 102, yu, lebar, su)
    gedung_utara(xs[0], yu, lebar[0] * k, 8, "kacatua", ("ラーメン大波", "nkuning", "nmerah"), (("ぎょうざ", "nhijau", "nputih", 2), ("らーめん", "nmerah", "nkuning", 4)), ((-1, "大阪名物", "nputih", "nmerah"),), s=su)
    bianglala_ebisu(xs[1], yu, lebar[1] * k, su)
    gedung_utara(xs[2], yu, lebar[2] * k, 7, "kacatua", ("甘味 浪速", "lpink", "nputih"), (("たこ焼", "nmerah", "nputih", 2), ("お好み焼", "noranye", "nputih", 5)), ((-1, "道頓堀", "nkuning", "nmerah"),), s=su)
    g = rakit.G(50, 17, 0, 1.3)
    g.kotak("kacatua", 0, 4, 0, 17, 8, 19), g.kotak("dakterang", 0, 4, 19, 17.3, 8.3, .4)
    sb.layar(g, 0, -.1, 9, 15.4, 9, "gelombang")
    g.selesai()
    arkade(50, KU - 9.5)

    # kanal, jembatan, perahu
    tepi_kanal(), lampion_kanal()
    ebisubashi()
    perahu(21, 46), perahu(95, 44.6)
    dermaga(78, KS - .3)

    # tepi selatan: toko berpapan 3D menghadap jalan Dotonbori
    ys, ss = 75, 1.25
    xs, k = deret(-1.5, JX[0] - .5, ys, (13, 11, 11), ss)
    g = toko(xs[0], ys, 13 * k, "krem", "たこ焼 たこまる", "nmerah", "#d8372c", s=ss)
    gurita(g, -2.7, -1.6, 9.7, 1.3), takoyaki(g, 3.6, -1.8, 11, 2.2)
    g.selesai()
    g = toko(xs[1], ys, 11 * k, "dindingputih", "串カツ がんこ亭", "nbiru", "#2c5bb8", s=ss)
    koki(g, 0, -.4, 8.9, 1.05)
    g.selesai()
    g = toko(xs[2], ys, 11 * k, "krem", "お好み焼 てっぱん", "noranye", "#2f8f45", s=ss)
    okonomiyaki(g, -.8, -.6, 11.4, 3)
    g.selesai()
    xs, k = deret(JX[1] + .5, 83, ys, (14, 7), ss)
    g = toko(xs[0], ys, 14 * k, "dindingputih", "かに料理 かに大将", "nmerah", "#d8372c", s=ss)
    kepiting(g, 0, -1.3, 12.6, 1.0)
    g.selesai()
    toko(xs[1], ys, 7 * k, "salem", "土産", "nhijau", "#7b3f8f", s=ss).selesai()
    tanuki_drum(82.4, 77.6, .95)
    xs, k = deret(90, 102, ys, (11,), ss)
    g = toko(xs[0], ys, 11 * k, "dindingputih", "ふぐ料理 ふく福", "nbiru", "#2c5bb8", s=ss)
    for a in (-2.4, 2.4):
        g.tiang("besi", a, -1, 8.5, .08, 3)
    fugu(g, -.9, -1.8, 12, 2.9)
    g.selesai()
    sb.gapura(50, 74, "道頓堀", "nmerah", "nmerah", 1.15)
    # jalan: kedai ramen naga, lapak es serut, patung berlumut Hozenji
    kedai_naga(33, 94)
    b.kios(66, 90, "#3f8fe0", "buah", s=1.1), b.nobori(61.5, 88, "#3f8fe0", "かき氷")
    hozenji(84, 96.5)
    for x in (76.5, 91.5):
        b.lentera(x, 96, .9)
    b.nobori(28, 77.5, "#2c5bb8", "串カツ"), b.nobori(73.6, 77.5, "#d8372c", "かに")
    kota.SKALA = 1.0
    kota.stasiun(13, 95, nama="なんば駅")
    kota.mesin_minum(97, 92.5, "tomat"), kota.mesin_minum(3, 92.5, "biru")
    for x in (67, 73):
        b.bangku(x, 97.5)
    for x, y in ((3, KU - 1.8), (97, KU - 1.8), (30, KS + 4.4), (70, KS + 4.4)):
        b.pohon(x, y, kota.pohon_musim("sakura"), .6)
    kota.lampu_taman(((14, KS + 4.6), (37, KS + 4.6), (63, KS + 4.6), (97, KS + 4.6), (21.5, 90.5), (59, 90.5), (94.5, 89.5)))
    for x in (6, 20, 80, 95):
        lampu(x, KU - 3, 12, 900, sb.PINK if x % 4 else sb.BIRU)
    for x in (6, 20, 35, 64, 80, 96):
        lampu(x, KU - 2.5, 4, 450, sb.HANGAT), lampu(x, 80, 6, 480, sb.HANGAT)
    lampu(66, 80, 14, 600, sb.HANGAT)
    lampu(50, 22, 12, 800, sb.BIRU), lampu(50, 88, 8, 600, sb.HANGAT), lampu(72, 92, 8, 500, sb.PINK), lampu(20, 89, 8, 500, sb.BIRU)
