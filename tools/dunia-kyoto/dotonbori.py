"""Dōtonbori (道頓堀), Osaka: kanal mendatar di tengah, dinding papan neon raksasa di tepi utara menghadap kanal, jembatan Ebisu (戎橋) tegak di tengah,
jalan tepi kanal (Tombori River Walk) di kedua sisi, perahu wisata, dan jalan Dōtonbori di bawah dengan toko takoyaki, fugu dan okonomiyaki berpapan 3D raksasa.

Denah dipadatkan: atas = utara (Shinsaibashi/Sōemonchō), bawah = selatan (jalan Dōtonbori, Namba). Kanal di y 36-47.5, Ebisubashi di x 43-57.
Semua papan rancangan sendiri, nama usaha rekaan, tanpa logo atau maskot asli. Pintu stasiun di (15, 92)."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
import shibuya as sb
from rakit import Tanah, bahan, dunia, kain, rng

KU, KS = 36, 47.5   # tepi utara dan selatan kanal (persen y)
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


def toko(x, y, w, warna, nama, latar, noren, d=10, H=8.5, s=1.25):
    """toko dua lantai menghadap jalan Dōtonbori (selatan); papan raksasa dipasang sesudahnya"""
    g = rakit.G(x, y, 0, s)
    g.kotak("batu", 0, d / 2, 0, w + .2, d + .4, .35), g.kotak(warna, 0, d / 2, .35, w, d, H)
    g.kotak("dakabu", 0, d / 2, H + .35, w + .3, d + .5, .4)
    g.kotak("terang", 0, -.05, .5, w - 1.4, .2, 3.6)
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
    g.kotak("terang", 0, -.05, .5, w - 1, .2, 3.3)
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
    n = 24
    zz = lambda t: .3 + .7 * math.sin(math.pi * t)
    for i in range(n):
        t = (i + .5) / n
        g.kotak("batumuda", 0, t * L, zz(t) - .5, W, L / n + .02, .5)
    for s in (-1, 1):
        a = s * (W / 2 - .3)
        g.tabung("batumuda", [(a, t * L, zz(t) + .9) for t in np.linspace(0, 1, 16)], .32, 6)
        g.tabung("batu", [(a, t * L, zz(t) - .9) for t in np.linspace(0, 1, 16)], .5, 6)
        for t in np.linspace(.02, .98, 15):
            g.kotak("batumuda", a, t * L, zz(t), .5, .5, .9)
        for t in (.08, .35, .65, .92):
            g.tiang("batu", a, t * L, zz(t), .5, 1.6), g.tiang("besi", a, t * L, zz(t) + 1.6, .12, 2.8), g.gumpal("terang", a, t * L, zz(t) + 4.7, .5, 1, 0, 10)
    for t in (.3, .7):   # tiang di dalam air
        for a in (-W / 3, 0, W / 3):
            g.tiang("batu", a, t * L, -2.6, .9, 2.6 + zz(t) - .5)
    g.kotak("batumuda", -W / 2 + 2, .4 * L, zz(.4) + .5, 3.4, .3, 1.1)
    g.tulis("戎橋", -W / 2 + 2, .4 * L - .2, zz(.4) + 1.05, .8, "hitam", tebal=.02)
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
    g.mesh("biru", v, f + [(0, 1, 2, 3), (47, 46, 45, 44)])
    g.kotak("nasi", 0, 0, .9, L - 2.5, w - .6, .15)
    for a in np.linspace(-L / 2 + 1.5, L / 2 - 3.5, 6):
        g.kotak("kayumuda", a, 0, 1, .8, w - 1.4, .7)
        for q in (-1.4, 1.4):
            g.tiang("logam", a, q * 1.2, 1, .08, 2.6, n=5)
    g.kotak("nasi", -.9, 0, 3.6, L - 3, w - .2, .3)
    g.kotak("biru", -.9, -w / 2 + .1, 3.4, L - 3, .1, .5), g.tulis("とんぼりクルーズ", -.9, -w / 2 - .02, 3.65, .42, "nasi", tebal=.01)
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


def dotonbori():
    sb.bahan_neon()
    m = rakit.MALAM
    for n, w, k in (("takoyaki", "#b9772f", .08), ("saus", "#4a2414", .02), ("aonori", "#3f7a2a", 0), ("okonomi", "#c68a45", .06), ("katsuo", "#e9b49c", 0), ("merahtua", "#8a2417", 0)):
        bahan(n, w, .55, .1, nyala=k * 6 if m else 0)
    bahan("fugu", "#f3d36b", .6, .05, nyala=1.1 if m else .1), bahan("fugutua", "#b88a2c", .6, .05, nyala=.6 if m else 0)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04)
    t = Tanah("beton")
    t.poli("ubin", [(JX[0] + 1, 10), (JX[1] - 1, 10), (JX[1] - 1, KU), (JX[0] + 1, KU)])
    t.poli("batu", [(-5, KU - 6), (105, KU - 6), (105, KU), (-5, KU)])
    t.poli("air", [(-5, KU), (105, KU), (105, KS), (-5, KS)])
    t.poli("batu", [(-5, KS), (105, KS), (105, KS + 5.5), (-5, KS + 5.5)])
    t.poli("ubin", [(JX[0], KS + 5), (JX[1], KS + 5), (JX[1], 72), (JX[0], 72)]), t.poli("ubin", [(83.5, KS + 5), (90.5, KS + 5), (90.5, 72), (83.5, 72)])
    t.poli("ubin", [(-5, 71), (105, 71), (105, 88), (-5, 88)])
    t.poli("trotoar", [(-5, 88), (105, 88), (105, 105), (-5, 105)])
    t.bangun(0)

    # tepi utara: dinding papan neon menghadap kanal, rapat dari ujung ke ujung
    yu, su = KU - 6.2, 1.3
    lebar = (14, 13, 12)
    xs, k = deret(-2, JX[0] - .5, yu, lebar, su)
    gedung_utara(xs[0], yu, lebar[0] * k, 7, "dindinggelap", ("かに鍋 波千鳥", "nmerah", "nputih"), (("たこ焼 なにわ", "noranye", "nputih", 2), ("道頓堀 DOTONBORI", "nbiru", "nkuning", 4)), ((1, "大阪名物", "nkuning", "nmerah"),), s=su)
    gedung_utara(xs[1], yu, lebar[1] * k, 7, "kacatua", ("串カツ浪花", "nbiru", "nputih"), (("OSAKA", "nungu", "nkuning", 2), ("食い倒れの街", "nmerah", "nputih", 5)), atas=("なにわ", "nkuning", "nmerah"), s=su)
    gedung_utara(xs[2], yu, lebar[2] * k, 7, "dindingabu", ("めし処 湊", "nhijau", "nputih"), (("ようこそ大阪へ", "lpink", "nputih", 3),), ((-1, "食い倒れ", "nmerah", "nputih"),), s=su)
    xs, k = deret(JX[1] + .5, 102, yu, lebar[::-1], su)
    gedung_utara(xs[0], yu, 12 * k, 7, "kacatua", ("ラーメン大波", "nkuning", "nmerah"), (("ぎょうざ", "nhijau", "nputih", 2), ("らーめん", "nmerah", "nkuning", 4)), ((1, "大阪名物", "nputih", "nmerah"),), s=su)
    gedung_utara(xs[1], yu, 13 * k, 7, "dindinggelap", ("道頓堀劇場", "nungu", "nputih"), (("なんば NIGHT", "nmerah", "nkuning", 2), ("お好み焼", "noranye", "nputih", 5)), atas=("道頓堀", "nmerah", "nputih"), s=su)
    gedung_utara(xs[2], yu, 14 * k, 7, "kacatua", ("甘味 浪速", "lpink", "nputih"), (("たこ焼", "nmerah", "nputih", 2), ("ぜんざい", "nhijau", "nputih", 4)), ((-1, "道頓堀", "nkuning", "nmerah"),), s=su)
    # di belakang ujung utara jembatan: gedung layar raksasa dan mulut arkade
    g = rakit.G(50, 14, 0, 1.3)
    g.kotak("kacatua", 0, 4, 0, 17, 8, 19), g.kotak("dakterang", 0, 4, 19, 17.3, 8.3, .4)
    sb.layar(g, 0, -.1, 9, 15.4, 9, "gelombang")
    g.selesai()
    arkade(50, KU - 9.5)

    # kanal, jembatan, perahu
    tepi_kanal()
    ebisubashi()
    perahu(22, 42.6)
    dermaga(78, KS - .3)

    # tepi selatan: toko berpapan 3D menghadap jalan Dōtonbori, rapat
    ys, ss = 71.5, 1.25
    xs, k = deret(-1.5, JX[0] - .5, ys, (13, 13, 9), ss)
    g = toko(xs[0], ys, 13 * k, "krem", "たこ焼 たこまる", "nmerah", "#d8372c", s=ss)
    gurita(g, -3.3, -2.4, 7, 1.15), takoyaki(g, 3.2, -2.8, 10.6, 2.2), takoyaki(g, 6.1, -2, 8.8, 1.2)
    g.selesai()
    g = toko(xs[1], ys, 13 * k, "dindingputih", "ふぐ料理 ふく福", "nbiru", "#2c5bb8", s=ss)
    for a in (-3.6, 3.6):
        g.tiang("besi", a, -1.2, 8.5, .08, 3)
    fugu(g, 0, -2.8, 11.6, 3.1)
    g.selesai()
    toko(xs[2], ys, 9 * k, "salem", "かき氷", "noranye", "#ee8a36", H=7, s=ss).selesai()
    xs, k = deret(JX[1] + .5, 83.5, ys, (14, 6.5), ss)
    g = toko(xs[0], ys, 14 * k, "krem", "お好み焼 てっぱん", "noranye", "#2f8f45", s=ss)
    okonomiyaki(g, -1.2, -.6, 12, 3.4)
    g.selesai()
    toko(xs[1], ys, 6.5 * k, "dindingabu", "土産", "nhijau", "#7b3f8f", H=7, s=ss).selesai()
    xs, k = deret(90.5, 101.5, ys, (10,), ss)
    g = toko(xs[0], ys, 10 * k, "salem", "たこ焼 波平", "nmerah", "#d8372c", s=ss)
    takoyaki(g, -1, -2.4, 10.8, 2.1)
    g.selesai()
    sb.gapura(50, 71, "道頓堀", "nmerah", "nmerah", 1.15)
    # lapak di jalan
    b.kios(28, 84, "#d8372c", "buah", s=1.15), b.kios(72, 84, "#ee8a36", "sayur", s=1.15)
    b.nobori(33.5, 83, "#d8372c", "たこ焼"), b.nobori(77.5, 83, "#2f8f45", "お好み"), b.nobori(22, 76, "#2c5bb8", "ふぐ"), b.nobori(66, 76, "#d8372c", "名物")
    kota.SKALA = 1.0
    kota.stasiun(15, 93.5, nama="なんば駅")
    kota.mesin_minum(96.5, 88, "tomat"), kota.mesin_minum(41, 88, "biru")
    for x in (34, 66):
        b.bangku(x, 95)
    for x, y in ((3, 34.5), (97, 34.5), (37, 52.5), (63, 52.5)):
        b.pohon(x, y, kota.pohon_musim("sakura"), .6)
    kota.lampu_taman(((14, 52.8), (30, 52.8), (72, 52.8), (97, 52.8), (8, 88.5), (88, 88.5), (59, 88.5)))
    # cahaya malam: neon utara, toko selatan, kanal
    for x in (6, 20, 34, 66, 80, 94):
        lampu(x, KU - 3, 10, 1700, sb.PINK if x % 4 else sb.BIRU), lampu(x, KU - 2, 3, 900, sb.HANGAT)
    for x in (8, 22, 36, 64, 80, 97):
        lampu(x, 75, 6, 1300, sb.HANGAT), lampu(x, 74, 12, 800, sb.MERAH)
    for x in (15, 50, 85):
        lampu(x, 42, 2, 1000, sb.UNGU)
    lampu(50, 20, 10, 1500, sb.BIRU)
