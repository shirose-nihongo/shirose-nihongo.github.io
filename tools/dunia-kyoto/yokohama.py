"""Yokohama (横浜): tepi laut Minato Mirai. Dari kiri (barat) ke kanan (timur): menara pencakar langit bertingkat (nama rekaan),
kapal layar putih di dermaga, bianglala berjam di tengah, dua gudang bata merah (赤レンガ倉庫); di depan taman Yamashita dengan tulip dan air mancur,
dan di kanan bawah gerbang Chinatown (中華街) dengan toko warna-warni dan lapak bakpao (肉まん).

Denah dipadatkan: Taman Yamashita dan Chinatown aslinya di tenggara gudang bata; di sini dipindah ke depan supaya muat satu layar.
Halte bus di kiri bawah (16, 90). Nama gedung dan toko rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from odaiba import kapal_bus, palem
from otemachi import air_mancur
from rakit import Tanah, bahan, dunia, kain, rng
from sendagi import cakram, pohon_musim

AIR = 37.5   # garis tembok laut (persen y)


def menara_landmark(x, y):
    """pencakar langit tertinggi di Minato Mirai: badan meruncing bertingkat, kaca dan granit"""
    g = rakit.G(x, y)
    w, d = 15, 11
    g.kotak("granit", 0, d / 2, 0, w + 6, d + 2, 6.5)   # kaki gedung (pusat belanja)
    g.kotak("terang", 0, -1.05, .3, w + 4, .2, 3.2)
    for a in np.linspace(-w / 2 - 2, w / 2 + 2, 9):
        g.kotak("granit", a, -1.2, .2, .4, .4, 4.2)
    z, lebar = 6.5, w
    for i, h in enumerate((11, 10, 9, 8, 6)):   # badan meruncing
        g.kotak("granit", 0, d / 2, z, lebar, d - i * .8, h)
        for a in np.linspace(-lebar / 2 + 1.1, lebar / 2 - 1.1, max(3, int(lebar / 1.4))):
            g.kotak("kacalm", a, d / 2 - (d - i * .8) / 2 - .05, z + .4, .8, .1, h - .8)
        z += h
        lebar *= .86
    g.kotak("granit", 0, d / 2, z, lebar * .9, d * .5, 2.2), g.kotak("logam", 0, d / 2, z + 2.2, lebar * .5, 2, 1)
    for s in (-1, 1):
        g.gumpal("lampumerah", s * lebar * .35, d / 2, z + 2.4, .3, 1, 0, 6)
    g.kotak("birutua", 0, -1.35, 4.4, 13, .3, 1.4), g.tulis("みらいタワー", 0, -1.55, 5.1, 1.05, "nasi", tebal=.02)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 4, 4, 1300, (1, .75, .5))), rakit.LAMPU.append((X, Y - 2, z + 2, 900, (1, .8, .6)))


def kapal_layar(x, y, s=1.0, yaw=0):
    """kapal layar latih putih bertiang empat, layar terkembang"""
    L, w = 26, 4.6
    g = rakit.G(x, y, yaw, s, "hias")
    L, w = 26, 4.6
    L, w = 26, 4.6
    n = 15
    ts = np.linspace(0, 1, n)
    lebar = [w / 2 * min(1, .55 + t * 3) * (1 if t < .7 else max(.05, 1 - ((t - .7) / .3) ** 2) ** .6) for t in ts]
    v, f = [], []
    for t, c in zip(ts, lebar):
        X = -L / 2 + t * L
        v += [(X, -c, 2.6 + t * .6), (X, -c * .8, -1.2), (X, c * .8, -1.2), (X, c, 2.6 + t * .6)]
    for j in range(n - 1):
        f += [(j * 4 + k, (j + 1) * 4 + k, (j + 1) * 4 + k + 1, j * 4 + k + 1) for k in range(3)]
    g.mesh("nasi", v, f + [(3, 2, 1, 0), tuple(range((n - 1) * 4, n * 4))])
    g.kotak("dakterang", 0, 0, 2.5, L - 3, w - .4, .2), g.kotak("birutua", 0, -w / 2 + .02, 1.6, L - 4, .1, .35)
    g.tabung("kayumuda", [(L / 2 - .5, 0, 3.2), (L / 2 + 5, 0, 5.2)], .16, 6)   # cucur haluan
    for i, a in enumerate((-8.5, -2.5, 3.5, 9)):
        h = (13, 16, 16, 14)[i]
        g.tiang("kayumuda", a, 0, 2.6, .22, h, .12, 6)
        for k, z in enumerate(np.linspace(5.5, 2.6 + h - 1.5, 4)):
            lw = 3.3 - k * .5
            g.tabung("kayumuda", [(a, -lw, z + 1.3), (a, lw, z + 1.3)], .07, 4)
            g.mesh("layar", [(a - .2, -lw, z + 1.3), (a - .2, lw, z + 1.3), (a - .7, lw * .92, z - .9), (a - .9, 0, z - 1), (a - .7, -lw * .92, z - .9)], [(0, 1, 2, 3, 4)])
        g.tabung("kabel", [(a, 0, 2.6 + h), (a + (5.5 if i < 3 else 6), 0, 3)], .03, 3)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 3, 8, 700, (1, .85, .65)))


def bianglala_jam(x, y, r=13):
    """bianglala besar dengan jam di poros (seperti di Minato Mirai)"""
    teluk.bianglala(x, y, r)
    g = rakit.G(x, y, kelas="hias")
    zc = r + 2.6
    cakram(g, "nasi", 0, -1.6, zc, r * .3, .3, 32), cakram(g, "birutua", 0, -1.92, zc, r * .27, .05, 32)
    for i in range(12):
        a = i * math.pi / 6
        g.kotak("nasi", math.cos(a) * r * .23, -2, zc + math.sin(a) * r * .23 - .2, .3, .06, .4)
    g.tabung("nasi", [(0, -2.05, zc), (0, -2.05, zc + r * .2)], .14, 5), g.tabung("nasi", [(0, -2.1, zc), (r * .14, -2.1, zc - r * .05)], .17, 5)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 5, zc, 1600, (.8, .9, 1))), rakit.LAMPU.append((X, Y - 3, 3, 700, (1, .8, .6)))


def gudang_bata(x, y, w=26, nomor="1"):
    """gudang bata merah tiga lantai: jendela berbingkai putih, balkon besi, atap pelana abu"""
    g = rakit.G(x, y)
    d, H = 10, 11
    g.kotak("batumuda", 0, d / 2, 0, w + .8, d + .8, .4), g.kotak("batamerah", 0, d / 2, .4, w, d, H)
    for z in (4, 7.6, H + .2):
        g.kotak("batumuda", 0, -.08, z - .3, w + .2, .3, .35)
    for a in np.linspace(-w / 2 + 1.4, w / 2 - 1.4, int(w / 2.2)):
        for z in (1, 4.6, 8.2):
            g.kotak("putih", a, -.05, z, 1.3, .14, 2.4), g.kotak("terang" if rakit.MALAM and z == 1 else "kaca", a, -.12, z + .15, 1, .1, 2)
            g.gumpal("batamerah", a, -.13, z + 2.35, .62, .3, 0, 6)
    for z in (4.2, 7.8):   # balkon besi
        g.kotak("besi", 0, -.8, z, w - 3, 1.6, .2), g.kotak("besi", 0, -1.55, z + .2, w - 3, .08, 1)
    g.kotak("terang", 0, -.1, .5, 5, .2, 3), g.kotak("besi", 0, -1, 3.7, 6, 2, .2)
    g.atap("pelana", w + 1, d + 1.4, 2.6, H + .4, y=d / 2, m="genterabu", rusuk=0, naik=0, lekuk=0, nok=None)
    g.kotak("batumuda", 0, -.3, H - 1.3, 7, .2, 1.1), g.tulis("赤レンガ倉庫 " + nomor + "号館", 0, -.45, H - .75, .8, "batamerah", tebal=.02)
    g.selesai()
    X, Y = dunia(x, y)
    for a in (-w / 3, 0, w / 3):
        rakit.LAMPU.append((X + a, Y - 3, 5, 800, (1, .72, .42)))


def tulip(x, y, n=7, baris=3):
    """petak tulip berbaris warna"""
    g = rakit.G(x, y, kelas="hias")
    g.kotak("tanahgelap", 0, 1.2 * baris / 2, 0, n * 1.2 + .6, baris * 1.2 + .6, .35)
    for j in range(baris):
        c = ("tomat", "kuningcat", "magenta", "nasi", "jingga")[(j + int(x)) % 5]
        for i in range(n):
            a, q = -n * .6 + .6 + i * 1.2, .6 + j * 1.2
            g.tiang("daun", a, q, .3, .08, .8, n=5), g.tabung(c, [(a, q, .95), (a, q, 1.55)], [.32, .38], 6)
    g.selesai()


def gerbang_cina(x, y, s=1.0):
    """gerbang Chinatown: empat tiang merah, tiga atap hijau berujung lentik, papan emas"""
    g = rakit.G(x, y, 0, s, "occ")
    for a in (-7, -3.6, 3.6, 7):
        g.tiang("batu", a, 0, 0, .75, .6, n=8), g.tiang("merah", a, 0, .6, .45, 8.6 if abs(a) < 5 else 7, n=10)
    for a0, a1, z in ((-3.6, 3.6, 9.2), (-7.4, -3.4, 7.6), (3.4, 7.4, 7.6)):
        c, L = (a0 + a1) / 2, a1 - a0
        g.kotak("merah", c, 0, z - 1.4, L + .6, .6, .5), g.kotak("emas", c, -.32, z - .85, L, .12, .3)
        g.atap("irimoya", L + 2.6, 2.6, 1.3, z, x=c, m="atapcina", naik=1.1, lekuk=.6, rusuk=.6, nok="emas", tebal=.3)
    g.kotak("merah", 0, -.2, 7.5, 4.4, .3, 1.5), g.kotak("emas", 0, -.38, 7.6, 3.9, .1, 1.25), g.tulis("中華街", 0, -.48, 8.22, .95, "merah", tebal=.02)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a, 0) for a in (-7, -3.6, 3.6, 7)], "r": [.6 * s, .5 * s]}
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 3, 8, 1300, (1, .55, .3)))


def toko_cina(x, y, w, warna, papan, kain_):
    """toko tiga lantai bergaya Tionghoa: atap hijau lentik, lampion merah, papan tegak"""
    g = rakit.G(x, y)
    d, H = 10, 8.8
    g.kotak("batu", 0, d / 2, 0, w + .6, d + .6, .4), g.kotak(warna, 0, d / 2, .4, w, d, H)
    g.kotak("terang", 0, -.06, .6, w - 2, .2, 3.4)
    for z in (4.6,):
        g.kotak("merah", 0, -.6, z - .2, w + .4, 1.4, .3)
        for a in np.linspace(-w / 2 + 2, w / 2 - 2, 3):
            g.kotak("kaca" if not rakit.MALAM else "terang", a, -.08, z + .6, 2.2, .1, 2.4), g.kotak("emas", a, -.12, z + .4, 2.6, .1, .25)
        for a in np.linspace(-w / 2 + .8, w / 2 - .8, 9):
            g.kotak("merah", a, -1.25, z + .1, .12, .12, 1.1)
        g.kotak("merah", 0, -1.25, z + 1.1, w, .14, .14)
    g.atap("irimoya", w + 2, d + 2, 3, H + .4, y=d / 2, m="atapcina", naik=1.4, lekuk=.55, nok="emas")
    g.kotak("merah", 0, -.6, 3.9, w - 1, .3, 1.4), g.tulis(papan, 0, -.8, 4.6, min(1.1, (w - 2) / len(papan)), "emas", tebal=.02)
    for a in (-w / 2 + .6, w / 2 - .6):
        b.lampion(g, a, -1.4, 3, "lampion", .5)
    b.noren(g, 0, -.35, 3.7, 4, 1.3, kain_)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 3, 4, 900, (1, .55, .3)))


def lapak_bakpao(x, y, s=1.0):
    """gerobak bakpao: kukusan bambu bertumpuk mengepul"""
    g = rakit.G(x, y, 0, s, "occ", (2.2 * s, 1.2 * s))
    g.kotak("merah", 0, 1, 0, 6, 2.6, 2.6), g.kotak("logam", 0, 1, 2.6, 6.2, 2.8, .2)
    for i, a in enumerate((-1.8, 0, 1.8)):
        for k in range(3 - (i == 1)):
            g.tiang("anyam", a, 1, 2.8 + k * .55, .85, .5, n=14)
        g.tiang("anyam", a, 1, 2.8 + (3 - (i == 1)) * .55, .9, .25, .4, 14)
        for k in range(4):
            g.gumpal("asap", a + .2 * math.sin(k + i), 1, 4.6 + k * .55, .45 + .07 * k, .8, .15, 6)
    for a in (-1.2, 1.2):
        g.gumpal("nasi", a, -.35, 2.8, .45, .7, .05, 7)
    g.kotak("kuningcat", 0, -.32, 1, 4.4, .1, 1.1), g.tulis("肉まん", 0, -.42, 1.55, .85, "merah", tebal=.02)
    for a in (-2.8, 2.8):
        g.tiang("kayutua", a, 2.2, 0, .14, 6.4)
    g.kotak(kain("#c8342d"), 0, 1, 6.3, 6.8, 3.8, .2)
    g.selesai()


def yokohama():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("granit", "#c9c4bd", .8, .06), bahan("kacalm", "#5f8fb8" if not m else "#f0d9a6", .15, .06, nyala=0 if not m else .5)
    bahan("layar", "#fbf8ee", .9, .03), bahan("kabel", "#5a5a5a", .6, .02), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    bahan("atapcina", "#2f8f63", .55, .08), bahan("asap", "#f4f3f0", 1, 0), bahan("birutua", "#22406e", .8, .06)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6 if m else .3)
    bahan("langit", "#8fc8ee", .5, .06), bahan("batangpalem", "#8a6a45", .9, .2), bahan("daunpalem", "#4d8f3a", .9, .2, .5)
    t = Tanah("rumput")
    t.poli("air", [(-5, -5), (105, -5), (105, AIR), (-5, AIR)])
    t.poli("ubin", [(-5, AIR), (105, AIR), (105, 52), (-5, 52)])                  # promenade tepi laut
    t.poli("trotoar", [(26, 52), (60, 52), (60, 84), (26, 84)], 0)
    t.jalan("ubin", [(43, 52), (43, 84)], 3.4), t.jalan("ubin", [(28, 70), (58, 70)], 3)
    t.elips("ubin", 43, 70, 9, 6)
    t.poli("batu", [(60, 52), (105, 52), (105, 86), (60, 86)])                    # jalan Chinatown
    t.poli("ubin", [(-5, 52), (26, 52), (26, 86), (-5, 86)])
    t.poli("trotoar", [(-5, 86), (105, 86), (105, 105), (-5, 105)])
    t.bangun(3000)
    # tembok laut + pagar kaca
    g = rakit.G(50, AIR, kelas="hias")
    g.kotak("beton3", 0, 0, -1.6, 220, 1.6, 1.9), g.kotak("strip", 0, -.85, .05, 220, .1, .18)
    g.selesai()
    for x0, x1 in ((-2, 30), (36, 63), (69, 102)):
        teluk.pagar_kaca(x0, x1, AIR + 1.2)
    # laut: kapal layar, bus air
    kapal_layar(28, 29, 1.05, 28)
    kapal_bus(78, 24, .8), kapal_bus(12, 14, .7)
    # tepi laut dari barat ke timur
    menara_landmark(11, 44)
    bianglala_jam(48, 43, 13)
    gudang_bata(68, 42.5, 22, "2"), gudang_bata(89, 42.5, 18, "1")
    for x in (24, 33, 59, 79.5, 99):
        palem(x, 51.5, .9)
    for x in (16, 38, 56, 74, 94):
        teluk.lampu(x, 50.5)
    # Taman Yamashita (dipindah ke depan): tulip, air mancur, bangku
    air_mancur(43, 72)
    for x, y in ((31, 58), (49, 58), (31, 77), (49, 77)):
        tulip(x, y, 6, 3)
    for x, y, j in ((28, 56, "sakura"), (57.5, 56, "daun"), (28, 82, "daun"), (58, 82, "sakura")):
        b.pohon(x, y, pohon_musim(j), .75)
    for x in (35, 51):
        b.bangku(x, 66)
    kota.lampu_taman(((33, 70), (53, 70), (40, 56), (46, 84)))
    # Chinatown
    for x, w, c, p, k in ((67, 14, "kuningcat", "中華料理", "#c8342d"), (81, 13, "merah", "飲茶", "#e8b740"), (95, 14, "hijautoko", "中国茶", "#c8342d")):
        toko_cina(x, 70, w, c, p, k)
    gerbang_cina(81, 85, 1.1)
    lapak_bakpao(67, 81), lapak_bakpao(95, 81)
    b.nobori(72.5, 80.5, "#c8342d", "肉まん"), b.nobori(89.5, 80.5, "#e8b740", "小籠包")
    # kiri bawah: halte, pohon
    for x, y, j in ((4, 60, "sakura"), (15, 59, "daun"), (6, 74, "daun"), (20, 72, "sakura"), (3, 97, "sakura"), (97, 97, "sakura")):
        b.pohon(x, y, pohon_musim(j), .75)
    kota.SKALA = 1.25
    kota.halte(16, 90, .85, tujuan="みなとみらい・中華街")
    kota.mesin_minum(30, 89, "tomat")
    kota.SKALA = 1.0
    for x, y in ((40, 96), (60, 95), (78, 95.5), (12, 80)):
        b.semak(x, y, .85, "azalea")
    kota.lampu_taman(((8, 84), (24, 84), (62, 88), (100, 88)))
