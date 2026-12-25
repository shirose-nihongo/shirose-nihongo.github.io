"""Tempat yang bisa dimasuki dari peta Sendagi: halaman SHIROSE HOUSE, kamar pemain, dan isi SHIROSE MART. Semua merek rekaan.

Ukuran ditulis dalam satuan kota (orang ±6 satuan); K membesarkannya supaya ruangan memenuhi layar."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
from rakit import Tanah, bahan, kain, rng

K = 2.05
SUDUT = 0
GESER = 0   # geser ruangan ke belakang (satuan ruangan) supaya pas di tengah layar
_C, _S = math.cos(math.radians(SUDUT)), math.sin(math.radians(SUDUT))
WARNA = ("tomat", "jingga", "hijautoko", "kuningcat", "biru", "sakura", "magenta", "fuji", "putih")


def putar(x, y):
    """satuan ruangan -> satuan ruangan yang sudah diputar (sejajar layar)"""
    return x * _C - y * _S, x * _S + y * _C + GESER


def P(x, y):
    """satuan ruangan (0,0 = tengah layar) -> persen gambar"""
    x, y = putar(x, y)
    return rakit.persen((x * K, y * K, 0))


def R(x, y, w=1, d=1, kelas="occ", yaw=0):
    """benda dengan garis depan di y, alas w x d ke belakang"""
    return rakit.G(*P(x, y), SUDUT + yaw, K, kelas, {"poli": [P(x + a, y + q) for a, q in ((-w / 2, -.35), (w / 2, -.35), (w / 2, d), (-w / 2, d))]})


def cahaya(x, y, z, daya, warna=(1, .74, .46)):
    x, y = putar(x, y)
    rakit.LAMPU.append((x * K, y * K, z * K, daya, warna))


def bahan_ruang():
    kota.bahan_kota()
    bahan("langit", "#1d2a5c" if rakit.MALAM else "#a8d8f6", .5, .06)
    bahan("lantaikayu", "#c99a66", .28, .16, .8, regang=(.4, 4, 1))
    bahan("lantaikayu2", "#bd8c58", .28, .16, .8, regang=(.4, 4, 1))
    bahan("ubinputih", "#f6eadc", .1, .03)
    bahan("ubinabu", "#ecd6bd", .1, .03)
    bahan("luar", "#2b2430", .95, .1)
    bahan("tatami", "#b9b877", .9, .12, 1.4, regang=(.4, 5, 1))
    bahan("nasi", "#fffdf4", .8, .03)
    bahan("layar", "#7fc4e8", .4, .1, nyala=.6)
    bahan("kopi", "#5a3522", .5, .1)
    bahan("airjernih", "#6cc4dc", .03, .1, .5)
    bahan("kerikilaku", "#d9c39a", .9, .3, 3)
    bahan("basah", "#8d979c", .02, .04)
    bahan("strip", "#fff4de", .6, 0, nyala=1.5)
    bahan("dingin", "#dff3ff", .6, 0, nyala=.9)
    bahan("garisdinding", "#e6cfa8", .85, .06)
    bahan("kacabening", "#cfeaf2", .08, 0)
    rakit._mats["kacabening"].node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = .26


def tanam(g, x, y, s=1, jenis=0):
    """tanaman hias berdaun; jenis 0 = rimbun, 1 = lidah mertua, 2 = berbunga"""
    pot = ("nasi", "gerabah", "biru")[jenis]
    g.tiang(pot, x, y, 0, .55 * s, 1.05 * s, .8 * s, 18), g.tiang(pot, x, y, .95 * s, .88 * s, .18 * s, n=18), g.tiang("gentercokelat", x, y, 1.05 * s, .74 * s, .1 * s, n=18)
    if jenis == 1:
        for i in range(15):
            a, r, h, l = i * 2.4, .12 + .4 * (i % 5) / 5, rng.uniform(1.7, 3) * s, .2 * s
            p, q = x + math.cos(a) * r * s, y + math.sin(a) * r * s
            u, v = math.cos(a) * .45 * s, math.sin(a) * .3 * s
            for m, k in (("kuningcat", 1), ("daun", .66)):
                g.mesh(m, [(p - l * k, q - (.01 if k < 1 else 0), 1.1 * s), (p + l * k, q - (.01 if k < 1 else 0), 1.1 * s), (p + u * .6 + l * k, q + v * .6 - .02 * (k < 1), 1.1 * s + h * .6), (p + u, q + v - .02 * (k < 1), 1.1 * s + h), (p + u * .6 - l * k, q + v * .6 - .02 * (k < 1), 1.1 * s + h * .6)], [(0, 1, 2, 3, 4)])
        return
    pusat = [(x + math.cos(a) * .5 * s, y + math.sin(a) * .5 * s, (1.75 + .35 * (k % 2)) * s) for k, a in enumerate(np.linspace(0, 5.2, 6))] + [(x, y, 2.5 * s)]
    g.tiang("batang", x, y, 1 * s, .09 * s, 1.2 * s)
    g.daun("daun", pusat, [.62 * s] * 7, 210, .23 * s, .9), g.daun("daunm", pusat, [.66 * s] * 7, 90, .22 * s, .9)
    if jenis == 2:
        for i in range(11):
            a = i * 2.4
            g.gumpal(("sakura", "tomat", "kuningcat")[i % 3], x + math.cos(a) * .8 * s * (i % 4 + 1) / 4, y + math.sin(a) * .7 * s - .2, (2.4 + .5 * ((i * 7) % 5) / 5) * s, .19 * s, .8, 0, 6)


def tanah_luar(luar, w):
    """jalan, trotoar, dan rumput di sekitar gedung, mengikuti letaknya di peta (satuan ruangan)"""
    t = Tanah("rumput" if luar in ("rumah", "kampus") else "trotoar")
    kotak = lambda m, x0, y0, x1, y1: t.poli(m, [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)])
    if luar == "mart":   # jalan Dangozaka di depan toko
        kotak("aspal", -99, -60, 99, -31.5)
        for x in range(-90, 90, 7):
            kotak("marka", x, -37.3, x + 4, -36.9)
    elif luar == "klinik":   # kanan: jalan selatan
        kotak("aspal", 36.5, -99, 52, 99)
        for y in range(-90, 90, 7):
            kotak("marka", 44, y, 44.4, y + 4)
    elif luar == "kafe":   # kiri: jalan selatan dan zebra cross
        kotak("aspal", -52, -99, -35.5, 99)
        for y in range(-90, 90, 7):
            if not -14 < y < 3:
                kotak("marka", -43.8, y, -43.4, y + 4)
        for k in range(6):
            kotak("marka", -51, -10 + k * 2.3, -36.5, -8.8 + k * 2.3)
    else:   # jalan setapak ke pintu
        kotak("ubin", -7, -99, 7, -22), kotak("ubin", -99, -40, 99, -31.5)
        if luar == "kampus":
            kotak("ubin", -99, -16, -w / 2, -4), kotak("ubin", w / 2, -16, 99, -4)
    t.bangun(16000)


def luar_ruang(w, y0, y1, pintu, luar):
    """yang terlihat di luar dinding = tetangga gedung itu di peta. Semuanya satu benda yang tidak bisa diinjak."""
    alas = rakit.G(50, 50, kelas="solid")
    rakit.TINGGI = lambda x, y: -2.5   # tanah lebih rendah dari lantai ruangan
    rakit.ID_BERSAMA, kota.SKALA, rakit.LUAR = alas.id, 1.65, True
    rakit.KOTAK_RUANG = ([tuple(v * K for v in putar(a * (w / 2 + 1.7), q)) for a, q in ((-1, y0 - .8), (1, y0 - .8), (1, y1 + 1.7), (-1, y1 + 1.7))], 10 * K)
    tanah_luar(luar, w)
    rakit.bpy.data.objects["tanah"].color = (alas.id / 255, 0, 0, 1)
    m, T = kota.pohon_musim, w / 2 + 1.7   # T = sisi luar dinding

    def pohon(x, y, j="sakura", s=1.15, bak=True):
        x, y = P(x, y)
        if bak:
            g = kota.G(x, y, SUDUT, kelas="hias")
            g.kotak("kayutua", 0, 0, 0, 2.7, 2.7, .28), g.kotak("gentercokelat", 0, 0, .05, 2.3, 2.3, .3)
            g.selesai()
        b.pohon(x, y, m(j), s * 1.4)

    def samping(x, y, s, w_, d, lantai, arah=1):
        """jendela di dinding samping; arah 1 = sisi kanan gedung"""
        g = kota.G(*P(x, y), SUDUT + 90 * arah, s)
        for k, z in enumerate(lantai):
            for q in (.28, .72):
                kota.jendela(g, arah * d * q, -w_ / 2, z, 2.4, 2, ("#e8a03c", "#7bb7a6", "#fff3da")[k % 3], k % 2 == 1)
        g.selesai()

    def toko(x, y, w_, lantai, warna, isi, nama, garis, s=1.1):
        kota.ruko(*P(x, y), w_, lantai, warna, isi, nama, garis, SUDUT, s), samping(x, y, s, w_, 9.5, [3.4 + 4.8 * k for k in range(lantai)])

    def kampus(x, y, nama, lantai=7, w_=14):
        g, H = kota.gedung_kampus(*P(x, y), w_, 10, lantai, 2.1, "krempucat", nama)
        g.M = g.M @ rakit.Matrix.Rotation(math.radians(SUDUT), 4, "Z")
        g.selesai()
        g = kota.G(*P(x, y), SUDUT + 90)
        for z in np.arange(2.2, H - 1, 2.1):
            for q in (2.2, 5, 7.8):
                g.kotak("kaca", q, -w_ / 2 - .1, z, 1.9, .14, 1.2), g.kotak("dakterang", q, -w_ / 2 - .2, z - .2, 2.2, .3, .16)
        g.selesai()

    def semak(x, ys, s=1.3):
        for k, y in enumerate(ys):
            b.semak(*P(x + (k % 2) * .4, y), s, ("azalea", "sakura", "bungak")[k % 3])

    sepeda = lambda x, y, c: kota.sepeda(*P(x, y), c)
    mesin = lambda x, y, c: kota.mesin_minum(*P(x, y), c)
    bunga = lambda x, y: kota.bak_bunga(*P(x, y))
    mobil = lambda x, y, c, a: kota.mobil(*P(x, y), c, a + SUDUT, .95)
    # belakang gedung: puncak pohon dan atap mengintip dari balik dinding
    for k, x in enumerate(range(-8, 50, 8)):
        pohon(x, 27 + 3 * (k % 2), ("sakura", "ginkgo", "momiji")[k % 3], 1.25, False)
    if luar == "mart":
        kota.halte(*P(-T - 9, -13), 1, SUDUT), pohon(-T - 3.5, 8, "ginkgo"), pohon(-T - 9, 2, "sakura"), pohon(-T - 3.5, -22, "sakura", 1), semak(-T - 1.6, (-6, -3, 0, 14))
        toko(-T - 11, 14, 13, 2, "krempucat", (), "くすり", "#2f7d5b")
        kota.klinik(*P(T + 11, -2), 1.05, SUDUT), pohon(T + 3, -18, "ginkgo", 1), semak(T + 1.6, (-12, -9, 8, 11)), pohon(T + 3, 16, "sakura", 1)
        mobil(-24, -33.4, "putih", 180), mobil(20, -33.4, "tomat", 0)
    elif luar == "klinik":   # kiri: Shirose Mart; kanan: jalan raya
        kota.konbini(*P(-T - 14, 3), SUDUT, 1.05), samping(-T - 14, 3, 1.05, 25, 11, (5,)), mesin(-T - 5, -1, "tomat"), mesin(-T - 8, -1.4, "biru")
        sepeda(-T - 5, -10, "hijautoko"), sepeda(-T - 8.6, -13, "jingga"), pohon(-T - 3.6, -20, "sakura", 1), pohon(-T - 3.4, 9, "ginkgo", 1.05), semak(-T - 1.7, (-14, 0, 4))
        mobil(40, 6, "biru", 90), mobil(47.5, -12, "putih", 90), kota.tiang_listrik(*P(T + 4, -4)), bunga(T + 3.6, 3), bunga(T + 3.6, -17), pohon(T + 3.6, 11, "ginkgo", .95), pohon(T + 3.6, -11, "sakura", .9)
    elif luar == "kafe":   # kiri: jalan raya; kanan: toko kue
        pohon(-T - 3.6, 12, "ginkgo", .95), kota.tiang_listrik(*P(-T - 4, 2)), mobil(-40, 10, "kuningcat", 90), mobil(-47, -19, "biru", 90), bunga(-T - 3.6, 6), pohon(-T - 3.6, -14, "sakura", .95), bunga(-T - 3.6, -20)
        toko(T + 10.5, 2, 13, 2, "salem", ("sakura", "kuningcat"), "ケーキ", "#e07aa0"), b.nobori(*P(T + 2.6, 0), "#b8315f", "ケーキ"), pohon(T + 4, -12, "sakura", 1.05), sepeda(T + 6, -19, "jingga"), semak(T + 1.6, (4, 7, 10))
    elif luar == "rumah":   # kiri: salon + parkir sepeda; kanan: Bar Shirose
        toko(-T - 9.5, 6, 13, 3, "salem", ("jingga", "daun"), "美容室", "#d9822b"), pohon(-T - 3.4, 16, "ginkgo", 1.1), pohon(-T - 4, -3, "sakura", 1.1), semak(-T - 1.7, (3, 6, 9, -9))
        for k in range(5):
            sepeda(-T - 4 - (k % 2) * 4.4, -9 - k * 3.4, ("tomat", "biru", "kuningcat", "magenta", "hijautoko")[k])
        kota.bar(*P(T + 10.5, 2), 1.05, SUDUT), mesin(T + 3.4, 0, "hijautoko"), pohon(T + 5, -13, "momiji", 1.15), semak(T + 1.7, (-6, -9, 4, 7, 10)), semak(T + 7, (-18, -21))
    else:   # kampus
        kampus(-T - 9.5, 4, "3号館"), pohon(-T - 3.4, 15, "ginkgo", 1.15), pohon(-T - 3.6, -20, "sakura", 1.1), pohon(-T - 9, -20, "ginkgo", 1.1), semak(-T - 1.7, (2, 5, 8, -2)), pohon(-T - 10, -2.6, "sakura", 1)
        kampus(T + 9.5, 0, "1号館"), pohon(T + 3.4, 13, "sakura", 1.1), pohon(T + 4, -21, "sakura", 1.1), semak(T + 1.7, (-2, 1, 4, 7)), mesin(T + 5, -6, "tomat")
        kota.lampu_taman((P(-T - 2, -10), P(T + 2, -10))), b.bangku(*P(-T - 6, -9), SUDUT)
    # depan: benda rendah saja supaya tidak menutupi ruangan
    if luar != "mart":
        for x, c in ((-24, "biru"), (-20, "tomat"), (-16, "kuningcat")) if luar in ("kafe", "kampus") else ():
            sepeda(x, -32.4, c)
        for x in (-34, -29, -11.5, 12, 17):
            bunga(x, -31)
        pohon(-T - 3, -31, "momiji", 1)
    rakit.TINGGI, rakit.ID_BERSAMA, kota.SKALA, rakit.LUAR = None, None, 1.0, False
    l = w / 2 - pintu - 2.2
    for s in (-1, 1):
        g = rakit.G(*P(0, 0), SUDUT, K, "solid")   # semak rendah di bawah dinding depan
        x, n = s * (pintu + 2 + l / 2), 13
        g.kotak("batumuda", x, y0 - 2.6, -1.3, l, 2, 1.2), g.kotak("gentercokelat", x, y0 - 2.6, -.2, l - .4, 1.6, .2)
        titik = [(x + (l - 1.6) * ((k + .5) / n - .5), y0 - 2.6 + rng.uniform(-.2, .2), rng.uniform(.2, .7)) for k in range(n)]
        g.daun("daun", titik, [.85] * n, n * 100, .24, .8), g.daun("daunm", titik, [.9] * n, n * 40, .23, .8)
        for a, q, z in titik:
            for _ in range(3):
                g.gumpal(("sakura", "nasi", "kuningcat", "tomat")[int(rng.integers(4))], a + rng.uniform(-.7, .7), q - rng.uniform(.1, .7), z + rng.uniform(.3, .7), .16, .8, 0, 5)
        g.selesai()
        g = rakit.G(*P(0, 0), SUDUT, K, "solid")   # lampu di kiri-kanan pintu
        x = s * (pintu + .9)
        g.tiang("besi", x, y0 - 3.4, -1.2, .4, .3, n=14), g.tiang("besi", x, y0 - 3.4, -1, .12, 2.6), g.gumpal("terang", x, y0 - 3.4, 2, .55, 1, 0, 12), g.tiang("besi", x, y0 - 3.4, 2.4, .5, .2, .1, 14)
        g.selesai()
        cahaya(x, y0 - 4.2, 3.4, 420)


def cangkang(w, y0, y1, h, lantai, dinding, lis, pintu, luar):
    """lantai papan/ubin, dinding belakang + samping, pinggiran depan dengan celah pintu, halaman di luarnya"""
    rakit.BULAT, rakit.KAMERA = .055, rakit.RENDAH   # cangkang() selalu dipanggil sebelum perabot diletakkan
    luar_ruang(w, y0, y1, pintu, luar)
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")
    if lantai == "kayu":   # papan pendek-panjang berselang-seling, tiap papan beda warna sedikit
        for m, c in (("lantaikayu3", "#d6aa77"), ("lantaikayu4", "#b27f50")):
            bahan(m, c, .28, .16, .8, regang=(.4, 4, 1))
        for y in np.arange(y0, y1, 1.28):
            x = -w / 2 - rng.uniform(0, 6)
            while x < w / 2:
                l = rng.uniform(6, 12)
                a, c = max(x, -w / 2), min(x + l, w / 2)
                if c - a > .3:
                    g.kotak(("lantaikayu", "lantaikayu2", "lantaikayu3", "lantaikayu", "lantaikayu4")[int(rng.integers(5))], (a + c) / 2, y + .64, -.4, c - a - .03, 1.24, .4)
                x += l
        g.kotak("papan", 0, (y0 + y1) / 2, -.6, w, y1 - y0, .46)
    else:
        bahan("ubinhangat", "#efdcc6", .1, .03)
        for i, x in enumerate(np.arange(-w / 2, w / 2 - .1, 2.9)):
            for j, y in enumerate(np.arange(y0, y1 - .1, 2.9)):
                l, q = min(2.9, y1 - y), min(2.9, w / 2 - x)
                g.kotak(("ubinputih", "ubinabu", "ubinhangat", "ubinputih")[int(rng.integers(4))] if (i + j) % 2 else ("ubinabu", "ubinhangat")[int(rng.integers(2))], x + q / 2, y + l / 2, -.4, q - .07, l - .07, .4)
        g.kotak("abu", 0, (y0 + y1) / 2, -.6, w, y1 - y0, .32)
    g.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "solid")
    g.tanpa_bayangan = True
    g.kotak(dinding, 0, y1 + .5, -.4, w + 2, 1, h + .4)
    if lantai == "kayu":
        for a in np.arange(-w / 2 + .6, w / 2, 1.2):
            g.kotak("garisdinding", a, y1 - .02, 3.1, .36, .06, h - 3.4)
        for k, a in enumerate(np.arange(-w / 2 + 1.2, w / 2, 1.2)):   # titik motif kertas dinding
            for z in np.arange(3.8 + .5 * (k % 2), h - .8, 1):
                g.kotak(lis if lis != "kayutua" else "kayumuda", a, y1 - .04, z, .13, .04, .13)
        g.kotak("kayumuda", 0, y1 - .04, 0, w, .1, 2.9), g.kotak("kayutua", 0, y1 - .12, 2.9, w, .3, .24), g.kotak("kayumuda", 0, y1 - .16, 3.12, w, .4, .1)
        for a in np.arange(-w / 2 + 1.5, w / 2 - .5, 2.4):   # panel kayu bertingkat
            g.kotak("papan", a, y1 - .1, .75, 2.1, .08, 1.95), g.kotak("kayumuda", a, y1 - .15, 1, 1.6, .08, 1.45)
    else:
        for z in np.arange(.9, 3.2, .76):   # ubin dinding setengah tinggi, disusun bata
            for a in np.arange(-w / 2 + .8 + .75 * (round(z / .76) % 2), w / 2 - .4, 1.5):
                g.kotak(("nasi", "putih", "ubinabu")[int(rng.integers(3))], a, y1 - .03, z, 1.44, .08, .7)
        g.kotak(lis, 0, y1 - .1, 3.2, w, .24, .22)
        for a in np.arange(-w / 2 + 2, w / 2, 2):
            g.kotak("garisdinding", a, y1 - .01, 3.5, .07, .05, h - 4)
    g.kotak(lis, 0, y1 - .1, 0, w, .26, .7), g.kotak(lis, 0, y1 - .16, h - .55, w, .36, .3), g.kotak("nasi", 0, y1 - .1, h - .25, w, .24, .25)
    g.kotak(lis, 0, y1 + .8, h, w + 3.5, 1.9, .3), g.kotak("nasi", 0, y1 + .8, h + .28, w + 3, 1.3, .08)
    g.selesai()
    c, l = (y0 + y1) / 2, y1 - y0
    for s in (1, -1):   # dinding kiri dan kanan; s = arah ke dalam ruangan
        g = rakit.G(*P(0, 0), SUDUT, K, "solid")
        g.tanpa_bayangan = True
        x = -s * w / 2
        g.kotak(dinding, x - s * .85, c, -.4, 1.7, l + 1, h + .35)
        g.kotak(lis, x - s * .85, c - .1, h - .1, 1.9, l + 1.4, .38), g.kotak("nasi", x - s * .85, c - .1, h + .26, 1.3, l + 1, .08)
        g.kotak(lis, x - s * .85, y0 - .55, -1.3, 1.9, .3, h + 1.5), g.kotak("nasi", x - s * .85, y0 - .72, -.6, 1.2, .06, h)
        g.kotak(lis, x + s * .1, c, 0, .26, l, .7), g.kotak(lis, x + s * .16, c, h - .55, .36, l, .3), g.kotak("nasi", x + s * .1, c, h - .25, .24, l, .25)
        if lantai == "kayu":
            for a in np.arange(y0 + .6, y1, 1.2):
                g.kotak("garisdinding", x + s * .02, a, 3.1, .06, .36, h - 3.4)
            g.kotak("kayumuda", x + s * .04, c, 0, .1, l, 2.9), g.kotak("kayutua", x + s * .12, c, 2.9, .3, l, .24), g.kotak("kayumuda", x + s * .16, c, 3.12, .4, l, .1)
            for a in np.arange(y0 + 1.5, y1 - .5, 2.4):
                g.kotak("papan", x + s * .1, a, .75, .08, 2.1, 1.95), g.kotak("kayumuda", x + s * .15, a, 1, .08, 1.6, 1.45)
        else:
            for z in np.arange(.9, 3.2, .76):
                for a in np.arange(y0 + .8 + .75 * (round(z / .76) % 2), y1 - .4, 1.5):
                    g.kotak(("nasi", "putih", "ubinabu")[int(rng.integers(3))], x + s * .03, a, z, .08, 1.44, .7)
            g.kotak(lis, x + s * .1, c, 3.2, .24, l, .22)
        for q in (-15.5, -4.5, 7):   # jendela besar: cahaya matahari masuk dari sini
            g.kotak("nasi", x + s * .1, q, 3.9, .3, 7, 5), g.kotak("langit", x + s * .26, q, 4.2, .1, 6.4, 4.4), g.kotak("nasi", x + s * .32, q, 4.2, .12, .24, 4.4), g.kotak("nasi", x + s * .32, q, 6.3, .12, 6.4, .2)
            g.kotak("kayumuda", x + s * .5, q, 3.75, .9, 7.4, .2), g.tabung("kayutua", [(x + s * .6, q - 4.2, 9.1), (x + s * .6, q + 4.2, 9.1)], .09, 6)
            for a in (-1, 1):
                for k in range(4):
                    g.kotak(kain("#f4e3bd"), x + s * .5 + .14 * (k % 2), q + a * (3.9 - k * .34), 3.5, .3, .33, 5.5)
        g.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "solid")   # dinding depan rendah
    l = w / 2 - pintu
    for s in (-1, 1):
        g.kotak(lis, s * (pintu + l / 2), y0 - .4, -1.3, l + 1.6, 1.2, 2), g.kotak("nasi", s * (pintu + l / 2), y0 - .4, .68, l + 1.2, .8, .08)
        g.kotak(lis, s * (pintu + .2), y0 - .4, -1.3, .9, 1.1, 2.9), g.kotak("nasi", s * (pintu + .2), y0 - .4, 1.6, 1.05, 1.25, .14)   # tiang pintu
    g.selesai()


def buku(g, x, y, z, w, h=1.1):
    a = x - w / 2
    while a < x + w / 2 - .3:
        t = rng.uniform(.2, .36)
        g.kotak(WARNA[int(rng.integers(9))], a + t / 2, y, z, t * .92, .9, h * rng.uniform(.75, 1))
        a += t


# ---------------------------------------------------------------- barang kecil pengisi ruangan
def karpet(x, y, w, d, m1, m2, m3="krem"):
    """karpet bermotif: bingkai, belah ketupat, rumbai"""
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")
    g.kotak(kain(m1), x, y, 0, w, d, .1), g.kotak(kain(m2), x, y, .03, w - .9, d - .9, .1), g.kotak(kain(m1), x, y, .06, w - 1.5, d - 1.5, .1)
    n = max(1, int((w - 2) / 2.6))
    for i in range(n):
        for j in range(max(1, int((d - 1.6) / 2.6))):
            a, q = x + (i - (n - 1) / 2) * 2.6, y + (j - (max(1, int((d - 1.6) / 2.6)) - 1) / 2) * 2.6
            for r_, m, z in ((.95, m2, .18), (.5, m3, .21)):
                g.mesh(kain(m) if m != "krem" else "krem", [(a - r_, q, z), (a, q - r_, z), (a + r_, q, z), (a, q + r_, z)], [(0, 1, 2, 3)])
    for s in (-1, 1):
        for q in np.arange(y - d / 2 + .2, y + d / 2, .42):
            g.kotak("krem", x + s * (w / 2 + .22), q, 0, .5, .16, .07)
    g.selesai()


def tas(g, x, y, z, m, s=1):
    """ransel"""
    g.gumpal(m, x, y, z + .95 * s, .78 * s, 1.25, .02, 10), g.kotak(m, x, y - .55 * s, z + .15 * s, 1.05 * s, .5 * s, .8 * s), g.kotak("nasi", x, y - .82 * s, z + .5 * s, .8 * s, .05, .1 * s)
    g.tabung("karet", [(x - .25 * s, y, z + 1.8 * s), (x, y, z + 2.2 * s), (x + .25 * s, y, z + 1.8 * s)], .07 * s, 6)


def tumpukan(g, x, y, z, n=4):
    for i in range(n):
        g.kotak(WARNA[int(rng.integers(9))], x + rng.uniform(-.1, .1), y + rng.uniform(-.1, .1), z + i * .3, rng.uniform(1.3, 1.7), 1.1, .27, rot=rng.uniform(-.25, .25))


def lampu_lantai(x, y, m="#f6d9a0"):
    g = R(x, y, 1.6, 1.4)
    g.tiang("kayutua", 0, .7, 0, .75, .16, n=18), g.tiang("emas", 0, .7, .1, .09, 5), g.tiang("terang", 0, .7, 4.75, .95, 1.3, .62, 20), g.tiang(kain(m), 0, .7, 4.65, 1.05, .14, n=20)
    g.selesai()
    cahaya(x, y - .6, 5.4, 700)


def bendera(d, x0, x1, z, n=16):
    """untaian bendera kecil di dinding"""
    t = [(x0 + (x1 - x0) * k / n, z - .5 * math.sin(math.pi * ((k * 4 / n) % 1))) for k in range(n + 1)]
    d.tabung("nasi", [(a, -.5, q) for a, q in t], .05, 5)
    for k, (a, q) in enumerate(t[:-1]):
        a += (x1 - x0) / n / 2
        d.mesh(WARNA[k % 8], [(a - .42, -.52, q - .1), (a + .42, -.52, q - .1), (a, -.52, q - .95)], [(0, 1, 2)])


def tempat_sampah(x, y, m="abu"):
    g = R(x, y, 1.6, 1.4)
    g.tiang(m, 0, .7, 0, .6, 1.7, .78, 18), g.tiang("karet", 0, .7, 1.66, .7, .06, n=18)
    for a in range(5):
        g.gumpal("nasi", rng.uniform(-.35, .35), .7 + rng.uniform(-.3, .3), 1.8, .3, .8, .2, 6)
    g.selesai()


def apar(x, y):
    """alat pemadam api"""
    g = R(x, y, 1.2, 1)
    g.kotak("nasi", 0, .5, 0, 1.2, 1, .2), g.tiang("tomat", 0, .5, .2, .4, 1.7, n=16), g.tiang("karet", 0, .5, 1.9, .16, .4), g.kotak("karet", -.15, .5, 2.25, .8, .2, .14), g.kotak("nasi", 0, .08, .8, .5, .06, .6)
    g.selesai()


def boneka(g, x, y, z, m, s=1):
    g.gumpal(m, x, y, z + .7 * s, .72 * s, 1, 0, 10), g.gumpal(m, x, y - .1, z + 1.75 * s, .6 * s, .95, 0, 10)
    for q in (-1, 1):
        g.gumpal(m, x + q * .42 * s, y, z + 2.25 * s, .22 * s, 1, 0, 8), g.gumpal(m, x + q * .6 * s, y - .5 * s, z + .35 * s, .3 * s, .9, 0, 8), g.gumpal("karet", x + q * .2 * s, y - .66 * s, z + 1.85 * s, .07 * s, 1, 0, 6)
    g.gumpal("krem", x, y - .55 * s, z + 1.6 * s, .24 * s, .8, 0, 8)


def isi_kamar():
    karpet(-20.5, 1.6, 12.6, 4.6, "#c8543f", "#f0c56a")
    karpet(19.5, 9.4, 11, 3.6, "#3e6fa8", "#e8dcc0")
    d = R(0, 16.9, kelas="solid")
    d.tabung("karet", [(-26 + i * 1.1, -.4, 9.1 - .35 * math.sin(i * 1.05) ** 2) for i in range(13)], .05, 5)   # lampu tumblr di atas kasur
    for i in range(13):
        d.gumpal("terang", -26 + i * 1.1, -.5, 8.95 - .35 * math.sin(i * 1.05) ** 2, .17, 1, 0, 6)
    d.selesai()
    lampu_lantai(-26, 4.4), tempat_sampah(-2.2, 12.6, "tomat")
    g = R(-13.6, 5.6, 2.6, 2)   # nakas kecil di samping kasur
    g.kotak("kayumuda", 0, 1, 0, 2.6, 2, 1.8), g.kotak("krem", 0, -.03, .35, 2.1, .08, 1.1), g.gumpal("logam", 0, -.12, .9, .12, 1, 0, 6), g.tiang("nasi", -.6, 1, 1.8, .28, .55, .34, 12), tumpukan(g, .5, 1, 1.8, 3)
    g.selesai()
    g = R(13.8, -5.8, 3.4, 2.4)   # bantal duduk besar + boneka beruang
    g.gumpal(kain("#e8a13a"), 0, 1.2, .7, 1.7, .55, .03, 12), boneka(g, 0, 1.2, 1.2, "kayumuda", .9)
    g.selesai()
    g = R(14.4, -15.6, 3, 2)   # gitar di dudukannya
    g.tabung("kayutua", [(-.8, .4, 0), (0, .9, 1.4), (.8, .4, 0)], .1, 6)
    for z, r_ in ((1.5, 1.15), (3, .85)):
        kota.cakram(g, "jingga", 0, .7, z, r_, .45, 24)
    kota.cakram(g, "karet", 0, .22, 2.3, .4, .04, 18), g.kotak("kayutua", 0, .4, 3.4, .36, .25, 3.4), g.kotak("karet", 0, .4, 6.7, .6, .25, .8)
    g.selesai()
    g = R(-6.2, -17.4, 3.4, 2.4)   # keranjang cucian
    g.tiang("anyam", 0, 1.2, 0, 1.15, 1.9, 1.4, 20), g.tiang("kayumuda", 0, 1.2, 1.8, 1.45, .16, n=20)
    for a, q, m in ((-.5, 1.1, "biru"), (.5, 1.4, "nasi"), (.1, .7, "sakura")):
        g.gumpal(m, a, q, 2, .72, .6, .2, 8)
    g.selesai()
    g = R(-4.4, 10, 2, 1.6)   # ransel di samping meja
    tas(g, 0, .8, 0, "tomat", 1.15)
    g.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")   # sandal, buku berserakan, camilan
    for x, y, m in ((-4.2, -19.4, "sakura"), (4.8, -19.2, "biru")):
        for q in (-.45, .45):
            g.kotak(m, x + q, y, .02, .7, 1.7, .16), g.kotak("nasi", x + q, y + .25, .16, .74, .5, .2)
    tumpukan(g, -7.4, -2.6, .02, 4), tumpukan(g, 9.2, -13.6, .02, 3)
    g.kotak("jingga", 10.9, -13.2, .02, 1.3, 1.7, .4, rot=.4), g.tulis("ポテチ", 10.9, -13.2, .46, .5, "nasi", 0, .01)
    g.selesai()


def isi_klinik():
    karpet(17.4, -10.6, 12, 5.6, "#5fae9c", "#f6d9a0")
    d = R(0, 16.9, kelas="solid")
    for a, t_, m in ((-17.4, "予防", "hijautoko"), (-21.4, "健康", "jingga"), (24.4, "静か", "biru")):
        d.kotak("nasi", a, -.1, 4.4, 2.9, .08, 3.6), d.kotak(m, a, -.17, 7.3, 2.9, .05, .7), d.tulis(t_, a, -.22, 6, 1.05, "hitam", tebal=.01), d.kotak(m, a, -.17, 4.7, 2.2, .05, .3)
    d.selesai()
    g = R(13.4, -9.6, 3, 2)
    boneka(g, 0, 1, 0, "jingga", 1.05)
    g.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")   # balok & kereta mainan
    for x, y, m in ((16.6, -10.2, "tomat"), (17.9, -9.8, "biru"), (17.1, -11.4, "kuningcat"), (19.4, -10.6, "hijautoko"), (20.2, -9.4, "fuji")):
        g.kotak(m, x, y, .2, .85, .85, .8, rot=x)
    g.kotak("tomat", 15.4, -11.9, .4, 1.6, .8, .7), g.kotak("biru", 15.1, -11.9, 1.05, .7, .7, .6)
    g.selesai()
    g = R(-21.4, -14.4, 4, 3)   # kursi roda
    for s in (-1, 1):
        g.tabung("karet", [(s * 1.35, 1.5 + math.cos(t) * 1.25, 1.3 + math.sin(t) * 1.25) for t in np.linspace(0, 6.3, 25)], .12, 6), g.tabung("logam", [(s * 1.2, .2, .3), (s * 1.2, .4, 2.6), (s * 1.2, 2.6, 2.8), (s * 1.2, 2.8, 4)], .1, 6)
        g.kotak("karet", s * 1.2, 1.4, 2.7, .4, 1.8, .16)
    g.kotak("biru", 0, 1.4, 1.5, 2.2, 2, .3), g.kotak("biru", 0, 2.5, 1.8, 2.2, .25, 2), g.kotak("karet", 0, -.2, .3, 1.8, .7, .12)
    g.selesai()
    g = R(-9.6, 4.4, 4.4, 2)   # meja dokter kecil + alat
    g.kotak("nasi", 0, 1, 2.6, 4.4, 2, .24), g.kotak("logam", 1.2, 1, .2, 1.7, 1.8, 2.4)
    for a in (-2, 2):
        g.kotak("logam", a, 1, 0, .16, 1.6, 2.6)
    g.kotak("biru", -1, 1, 2.84, 1.5, 1.1, .1), g.kotak("nasi", -1, 1, 2.92, 1.3, .9, .05), g.tiang("logam", 1, 1, 2.84, .35, .7, n=14), g.tabung("karet", [(.1, .5, 2.9), (.5, 1.2, 2.9), (1.6, .5, 2.9)], .07, 6)
    g.selesai()
    tempat_sampah(6.2, 13.2, "langit"), apar(25.4, 9.4)


def isi_kafe():
    karpet(-13, 4.4, 14, 6.4, "#7a3b2e", "#d9a441"), karpet(17, -11.2, 14, 6.4, "#2f5d50", "#e8c98a")
    d = R(0, 16.9, kelas="solid")
    d.tabung("karet", [(-26 + i * 1.3, -1, 9.5 - .5 * abs(math.sin(i * .8))) for i in range(41)], .05, 5)
    for i in range(41):
        d.gumpal("terang", -26 + i * 1.3, -1.05, 9.25 - .5 * abs(math.sin(i * .8)), .2, 1, 0, 6)
    d.selesai()
    lampu_lantai(-25, -17), lampu_lantai(25.4, -3.6)
    meja_bulat(6, -13.4, isi=(("kue", .6, .1), ("kopi", -.8, -.3)))
    g = R(4.8, -4.4, 3, 1.4)   # papan menu lipat
    for q in (0, 1.1):
        g.kotak("kayutua", 0, q, 0, 2.8, .2, 4)
    g.kotak("papantulis", 0, -.12, .5, 2.4, .06, 3.2), g.tulis("本日", 0, -.18, 3, .8, "kuningcat", tebal=.01), g.tulis("ケーキ", 0, -.18, 2.1, .66, "nasi", tebal=.01), g.tulis("セット", 0, -.18, 1.3, .66, "nasi", tebal=.01)
    g.selesai()
    g = R(-24.4, -5.4, 3.4, 2.4)   # karung biji kopi
    for a, q in ((-.8, 1.4), (.8, 1.2)):
        g.gumpal("anyam", a, q, 1, 1, 1.05, .05, 10), g.tiang("anyam", a, q, 1.8, .5, .35, .7, 14), g.tiang("kopi", a, q, 2.1, .56, .06, n=14)
    g.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")
    tumpukan(g, -17.6, -17.8, .02, 5), tumpukan(g, -7, -1.6, .02, 3)
    g.selesai()


# ---------------------------------------------------------------- kamar pemain
def kamar():
    bahan_ruang()
    cangkang(54, -24, 17, 10, "kayu", "krem", "kayumuda", 4, "rumah")
    d = R(0, 16.9, kelas="solid")   # isi dinding belakang
    # jendela besar + gorden, poster, papan catatan, lemari dapur atas
    d.kotak("putih", 6, 0, 3.4, 11, .3, 5.6), d.kotak("langit", 6, -.2, 3.7, 10.2, .15, 5)
    if rakit.MALAM:
        for _ in range(26):
            d.kotak("terang", rng.uniform(1.6, 10.4), -.3, 3.8 + abs(rng.normal(0, 1)), .22, .05, .22)
        d.tabung("nasi", [(9, -.28, 7.6), (9, -.34, 7.6)], .55, 16)
    else:
        for a, z in ((3.4, 7), (4.2, 7.2), (8, 6.3), (8.8, 6.5)):
            d.gumpal("nasi", a, -.25, z, .6, .6, .05, 6)
    d.kotak("putih", 6, -.35, 3.7, .25, .15, 5)
    for s in (-1, 1):
        for i in range(4):
            d.kotak(kain("#7fb8a4"), 6 + s * (5.7 - i * .42), -.55 - .12 * (i % 2), 2.9, .4, .3, 6)
    d.tabung("kayutua", [(-.6, -.5, 9.1), (12.6, -.5, 9.1)], .13)
    d.kotak("kayumuda", -8, -.1, 5.2, 7, .2, 3.6), d.kotak("anyam", -8, -.2, 5.4, 6.6, .1, 3.2)
    for a, z, m in ((-10.3, 6.9, "putih"), (-8.6, 7.2, "sakura"), (-7, 6.8, "kuningcat"), (-9.7, 5.7, "langit"), (-7.7, 5.6, "putih"), (-5.9, 6.1, "jingga")):
        d.kotak(m, a, -.3, z, 1.1, .06, 1.1)
    d.kotak("nasi", -15.2, -.1, 4.6, 3.6, .12, 4.6), d.kotak("tomat", -15.2, -.18, 8.3, 3.6, .06, .5)
    d.tulis("合格", -15.2, -.24, 7, 1.5, "tomat"), d.tulis("N2", -15.2, -.24, 5.5, 1.2, "hitam")
    pigura(d, -20.8, -.1, 5, 5, 3.8, "fuji")
    d.kotak("nasi", -1.9, -.1, 4.4, 2.3, .1, 3.2), d.kotak("tomat", -1.9, -.18, 6.9, 2.3, .05, .7), d.tulis("12月", -1.9, -.22, 7.25, .55, "nasi", tebal=.01)   # kalender dinding
    for r_ in range(4):
        for k in range(5):
            d.kotak("jingga" if (r_, k) == (3, 1) else "abu", -2.74 + k * .42, -.18, 4.6 + r_ * .55, .3, .03, .36)
    kota.cakram(d, "kayutua", -12.4, -.1, 8.4, .8, .12, 20), kota.cakram(d, "nasi", -12.4, -.24, 8.4, .64, .05, 20), d.kotak("hitam", -12.4, -.34, 8.4, .07, .04, .5), d.kotak("hitam", -12.25, -.34, 8.37, .36, .04, .07)
    d.kotak("nasi", -8, -.8, 8.85, 5, 1.4, 1), d.kotak("abu", -8, -1.52, 8.95, 4.6, .06, .16)   # AC
    d.kotak("strip", 19.5, -1.4, 6, 12, .5, .12)
    for a in (-13.6, .3):
        d.kotak("nasi", a, -.2, 1.2, .8, .06, .9), d.kotak("hitam", a - .15, -.25, 1.55, .07, .03, .24), d.kotak("hitam", a + .15, -.25, 1.55, .07, .03, .24)
    d.kotak("kayumuda", 19.5, -1, 6.2, 13, 2, 2.9)
    for a in (14.9, 18, 21, 24.1):
        d.kotak("krem", a, -2.05, 6.4, 2.8, .1, 2.5), d.kotak("logam", a + 1, -2.15, 6.6, .12, .1, .8)
    d.selesai()

    g = R(-20.5, 4.5, 10, 12)   # ranjang
    g.kotak("kayumuda", 0, 6, 0, 10, 12, 1.6), g.kotak("kayumuda", 0, 12, 0, 10, .5, 4)
    g.kotak("putih", 0, 6, 1.6, 9.4, 11.4, .9)
    g.kotak(kain("#4f8fc4"), 0, 4.3, 1.8, 9.9, 8.4, 1), g.kotak("putih", 0, 8.4, 2.1, 9.9, 1.3, .85)
    for a in (-3, -1, 1, 3):
        g.kotak(kain("#8fc0e4"), a, 4.2, 2.82, .7, 8.3, .03)
    g.gumpal("nasi", -2.2, 10.4, 2.9, 1.7, .4, .05, 8), g.gumpal("nasi", 2.2, 10.4, 2.9, 1.7, .4, .05, 8)
    g.gumpal("jingga", 3, 7.4, 3.5, .9, .7, .04, 8), g.gumpal("jingga", 3.9, 7, 3.8, .55, .9, .04, 8)   # kucing tidur
    for a in (3.7, 4.1):
        g.tiang("jingga", a, 7, 4.2, .16, .4, .03, 4)
    g.tabung("jingga", [(2.3, 7.2, 3.2), (2, 6.4, 3.1), (2.8, 6, 3.1)], .2, 6)
    g.selesai()

    g = R(-8, 12.8, 9.6, 4)   # meja belajar
    g.kotak("kayumuda", 0, 2, 3.3, 9.6, 4, .3)
    for a in (-4.5, 4.5):
        g.kotak("kayumuda", a, 2, 0, .4, 3.8, 3.3)
    g.kotak("krem", 3, 1.9, .4, 2.6, 3.4, 2.8), g.kotak("logam", 3, .1, 2.4, .9, .15, .15), g.kotak("logam", 3, .1, 1.2, .9, .15, .15)
    g.kotak("logam", -.8, 1.5, 3.6, 2.9, 1.9, .14), g.kotak("karet", -.8, 2.5, 3.7, 2.9, .15, 1.9), g.kotak("layar", -.8, 2.4, 3.85, 2.6, .1, 1.6)
    buku(g, 3, 3, 3.6, 2.8, 1.5), g.kotak("nasi", -3.2, 1.3, 3.6, 1.6, 1.2, .08), g.kotak("tomat", -3, 1.2, 3.7, .12, 1, .1)
    g.tabung("besi", [(-4, 3, 3.6), (-4, 3, 5.4), (-3.3, 2.4, 6)], .1), g.tiang("kuningcat", -3.1, 2.2, 5.4, .65, .7, .3, 12)
    g.tiang("tomat", 1.4, 1, 3.6, .28, .6)
    g.selesai()
    cahaya(-11, 13.5, 5.2, 700)
    g = R(-8.8, 9.6, 3, 2.6)   # kursi
    g.kotak("biru", 0, 1.3, 1.7, 2.6, 2.4, .5), g.kotak("biru", 0, .2, 2.4, 2.5, .4, 2.3)
    g.tiang("besi", 0, 1.3, .3, .2, 1.5)
    for t in range(5):
        g.tabung("besi", [(0, 1.3, .5), (math.cos(t * 1.257) * 1.2, 1.3 + math.sin(t * 1.257) * 1.2, .2)], .13, 6)
    g.selesai()

    g = R(6, 14.4, 9, 2.4)   # TV + rak di bawah jendela
    g.kotak("kayutua", 0, 1.2, 0, 9, 2.4, 1.9)
    for a in (-2.9, 0, 2.9):
        g.kotak("kayumuda", a, -.05, .3, 2.6, .12, 1.3)
    g.kotak("karet", 0, 1.4, 2.2, 5.6, .3, 3.3), g.kotak("layar", 0, 1.2, 2.4, 5.2, .1, 2.9), g.kotak("karet", 0, 1.3, 1.9, 1.8, 1.2, .3)
    g.kotak("nasi", 3.7, 1, 1.9, 1.5, 1.5, .5), g.kotak("karet", 3.7, .22, 2.05, 1.1, .06, .14), g.gumpal("biru", 4.2, .22, 2.26, .08, 1, 0, 5)   # konsol game
    for k in range(5):
        g.kotak(WARNA[k], -4 + k * .24, 1.2, 1.9, .2, .9, 1.2)
    g.kotak("hijautoko", 0, 1.14, 3.05, 5.2, .06, .5), g.kotak("tomat", -.9, 1.1, 3.5, .5, .05, .7), g.kotak("nasi", 1.4, 1.1, 4.4, 1.3, .05, .35), g.tulis("GAME", 1.2, 1.1, 5, .5, "nasi", tebal=.01)
    g.selesai()
    g = rakit.G(*P(6, 11.6), SUDUT, K, "lantai")   # dua stik + kabelnya
    for a, m in ((-1.6, "karet"), (1.7, "tomat")):
        g.kotak(m, a, 0, .02, 1.5, .8, .28), g.gumpal(m, a - .75, -.25, .2, .42, .6, 0, 7), g.gumpal(m, a + .75, -.25, .2, .42, .6, 0, 7)
        g.kotak("nasi", a - .5, 0, .3, .42, .13, .06), g.kotak("nasi", a - .5, 0, .3, .13, .42, .06)
        for q, c in ((.4, "kuningcat"), (.7, "biru")):
            g.tiang(c, a + q, 0, .3, .12, .08, n=8)
        g.tabung("besi", [(a, .4, .1), (a + .5, 1.4, .08), (a * .4 + 2, 2.6, .08)], .05, 5)
    g.selesai()

    g = R(18, 12.6, 13, 4.3)   # dapur kecil
    g.kotak("krempucat", 0, 2.2, 0, 13, 4.2, 3.5), g.kotak("dakterang", 0, 2.1, 3.5, 13.2, 4.5, .3)
    for a in (-4.9, -1.7, 1.6, 4.8):
        g.kotak("nasi", a, 0, .4, 2.9, .15, 2.8), g.kotak("logam", a, -.12, 2.7, 1.2, .12, .14)
    g.kotak("logam", -4, 2.2, 3.72, 3.4, 2.6, .12), g.kotak("airjernih", -4, 2.2, 3.8, 2.8, 2, .08), g.tiang("nasi", -4.5, 2, 3.8, .55, .16, n=16), g.tabung("airjernih", [(-4, 2.7, 5), (-4, 2.7, 3.85)], .07), g.tabung("logam", [(-4, 3.8, 3.8), (-4, 3.8, 5.1), (-4, 2.7, 5)], .13)
    g.kotak("karet", 1, 2.1, 3.8, 3.6, 2.8, .1), g.tiang("tomat", .1, 2.2, 3.9, .85, 1, n=14), g.tiang("kayutua", .1, 2.2, 4.9, .2, .25), g.tiang("besi", 2, 2, 3.9, .75, .25, n=14)
    g.kotak("putih", 5, 2.4, 3.8, 2.8, 2.2, 1.8), g.kotak("karet", 4.7, 1.25, 4, 1.8, .1, 1.3)   # microwave
    g.selesai()
    g = R(25, 6.6, 3.8, 4)   # kulkas
    g.kotak("nasi", 0, 2, 0, 3.6, 3.9, 7.2), g.kotak("abu", 0, .03, 4.4, 3.6, .1, .12)
    for z, m in ((5.4, "tomat"), (6.2, "kuningcat"), (3.6, "biru")):
        g.kotak(m, .7, 0, z, .5, .15, .5)
    for z in (3, 4.9):
        g.kotak("logam", -1.4, -.1, z, .2, .2, 1.2)
    g.selesai()
    g = R(24.8, -2, 4, 4)   # mesin cuci
    g.kotak("nasi", 0, 2, 0, 3.8, 3.8, 4), g.kotak("abu", 0, 3.4, 4, 3.8, 1, .5)
    kota.cakram(g, "logam", 0, .08, 2, 1.25), kota.cakram(g, "langit", 0, -.02, 2, .95)
    g.gumpal("tomat", -.6, 1.6, 4.1, .7, .4, .2, 6), g.gumpal("biru", .5, 1.3, 4.1, .8, .4, .2, 6)
    g.selesai()

    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")   # karpet tatami, karpet pintu
    for a in (-3.4, 3.4):
        g.kotak("tatami", 1 + a, -5.5, 0, 6.7, 13, .14)
        for s in (-1, 1):
            g.kotak("hijautoko", 1 + a + s * 3.2, -5.5, .02, .35, 13, .14)
    g.kotak("abu", 0, -22, 0, 7.6, 3.8, .08), g.kotak("tomat", 0, -21.8, .06, 5.6, 2.4, .1)
    g.tulis("おかえり", 0, -21.8, .18, 1.15, "nasi", 0)
    g.selesai()
    g = R(1, -9, 8, 7)   # kotatsu
    g.kotak(kain("#c8543f"), 0, 3.5, .1, 9.4, 8.4, .5), g.kotak(kain("#c8543f"), 0, 3.5, .5, 8, 7, 1.7)
    for a in np.arange(-3.4, 3.5, 1.7):
        g.kotak(kain("#f0c56a"), a, -.03, .6, .5, .1, 1.5)
    g.kotak("kayumuda", 0, 3.5, 2.2, 7.4, 6.4, .3)
    g.tiang("anyam", -1.9, 4.3, 2.5, 1.1, .45, 1.3, 14)
    for a, c in ((-2.4, 4), (-1.4, 4.1), (-1.9, 4.7), (-1.9, 4.2)):
        g.gumpal("jeruk", a, c, 3.1 + .4 * (c == 4.2), .48, .85, .02, 7)
    for a, c in ((2.2, 2.2), (-2.6, 1.6)):
        g.tiang("hijautoko", a, c, 2.5, .35, .65, .42)
    g.kotak("tomat", 1.3, 4.4, 2.5, 3.9, 2.7, .12)   # buku jadwal terbuka
    for a in (.4, 2.2):
        g.kotak("nasi", a, 4.4, 2.62, 1.72, 2.4, .08)
        for r_ in range(4):
            for k in range(4):
                g.kotak(("langit", "kuningcat", "abu", "sakura", "abu")[(r_ * 3 + k) % 5], a - .57 + k * .38, 3.6 + r_ * .44, 2.7, .3, .32, .02)
    g.tulis("予定", .4, 5.4, 2.73, .36, "tomat", 0, .01), g.tabung("biru", [(2.9, 3, 2.75), (3.4, 4.2, 2.75)], .08, 6)
    g.selesai()
    for x, y, m in ((-6.6, -7, "#3e6fa8"), (8.6, -7, "#3e9c86")):   # zabuton
        g = rakit.G(*P(x, y), SUDUT, K, "lantai")
        g.kotak(kain(m), 0, 1.4, .05, 3.1, 3.1, .5)
        g.selesai()

    g = R(-23.5, -10, 5.6, 7)   # gantungan baju
    for a in (.4, 6.6):
        g.tabung("besi", [(-1.6, a, .2), (0, a, 6.6), (1.6, a, .2)], .14)
    g.tabung("besi", [(0, .2, 6.6), (0, 6.8, 6.6)], .14)
    for i, m in enumerate(("#4f8fc4", "#e4573d", "#f0b83a", "#3e9c86", "#7c5cc4", "#fff6e6", "#b8315f", "#2f3f66")):
        g.kotak(kain(m), 0, .9 + i * .76, 3.3, 3.1, .42, 3), g.kotak(kain(m), 0, .9 + i * .76, 5, 4.4, .4, 1.2)
    g.kotak("anyam", 0, 3.4, 0, 3.4, 5, 1.6)
    g.selesai()
    for x, y, s in ((-13, 14.6, 1.25), (12.2, 14.6, 1.1)):
        g = R(x, y, 2, 2)
        tanam(g, 0, .8, s, int(rng.integers(3)))
        g.selesai()
    g = R(-20.5, -21, 4, 2.4)   # koper
    g.kotak("magenta", 0, 1.2, .4, 3.6, 2, 4.6), g.tabung("logam", [(-.8, 1.6, 5), (-.8, 1.6, 6.4), (.8, 1.6, 6.4), (.8, 1.6, 5)], .1)
    for a in (-1.1, 0, 1.1):
        g.kotak("karet", a, .16, .7, .12, .1, 4)
    g.selesai()
    g = R(9, -22, 6, 2.6)   # rak sepatu + payung
    g.kotak("kayumuda", 0, 1.3, 0, 6, 2.4, .3), g.kotak("kayumuda", 0, 1.3, 1.6, 6, 2.4, .3)
    for i, m in enumerate(("tomat", "putih", "biru", "karet")):
        for a in (0, .6):
            g.kotak(m, -2.3 + i * 1.5 + a - .3, .9, 1.9 if i % 2 else .3, .5, 1.4, .5)
    g.tabung("langit", [(3.6, 1, .2), (3.7, 1.2, 4)], [.1, .3]), g.tabung("kayutua", [(3.7, 1.2, 4), (3.7, 1.2, 4.8), (3.3, 1.2, 4.9)], .1)
    g.selesai()
    g = R(23, -11, 7, 2.6)   # rak foto Jepang
    g.kotak("kayumuda", 0, 1.3, 0, 7, 2.6, 2.3), g.kotak("kayutua", 0, 1.3, 2.3, 7.3, 2.8, .2)
    for a in (-1.75, 1.75):
        g.kotak("krem", a, -.03, .3, 3.2, .08, 1.7), g.gumpal("logam", a, -.15, 1.2, .16, 1, 0, 6)
    pigura(g, -1.8, 1, 2.5, 3.2, 2.7, "torii"), pigura(g, 1.8, 1, 2.5, 3.2, 2.7, "kota")
    g.selesai()
    g = R(22.6, -20, 6.4, 3)   # akuarium
    g.kotak("kayutua", 0, 1.5, 0, 6.4, 3, 2), g.kotak("airjernih", 0, 1.5, 2.2, 5.9, 2.5, 2.5), g.kotak("kerikilaku", 0, 1.5, 2, 6, 2.6, .4), g.kotak("karet", 0, 1.5, 4.9, 6.2, 2.8, .2)
    for a, z, m in ((-1.8, 3.7, "jingga"), (.4, 3.1, "tomat"), (1.9, 4, "kuningcat")):
        g.gumpal(m, a, .2, z, .34, .7, 0, 6), g.mesh(m, [(a - .25, .18, z), (a - .75, .18, z + .28), (a - .75, .18, z - .28)], [(0, 1, 2)])
    for a in (-2.5, 2.4, 1.2):
        g.tabung("daun", [(a, .2, 2.4), (a + .15, .2, 3.1), (a - .1, .2, 3.8)], [.14, .12, .03], 5)
    for a in (-2.95, 2.95):
        g.kotak("logam", a, .22, 2, .12, .1, 3)
    g.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")   # matras olahraga
    g.kotak("fuji", -13.5, -11.5, 0, 9.4, 4.4, .16)
    for a in (-17.7, -9.3):
        g.kotak("nasi", a, -11.5, .03, .3, 4.4, .16)
    g.selesai()
    g = R(-15, -8.4, 4, 1)   # barbel + ketel
    for a in (-1.5, 1.5):
        g.tabung("logam", [(a - .8, .4, .5), (a + .8, .4, .5)], .13)
        for q in (-.8, .8):
            g.tabung("karet", [(a + q - .22, .4, .5), (a + q + .22, .4, .5)], .5, 12)
    g.selesai()
    for x, y in ((-13, -2), (10, -2), (0, -17), (19, 4)):
        cahaya(x, y, 10, 6200, (1, .8, .56))
    isi_kamar()


# ---------------------------------------------------------------- isi konbini
MEREK = {"botol": ("白茶", "水", "コラ", "緑", "ミカン", "麦茶"), "kotak": ("チョコ", "クキ", "ポキ", "ガム", "もち", "アメ"), "kantong": ("ポテ", "せん", "コーン", "のり", "エビ", "いも"),
         "cup": ("ラメン", "みそ", "うどん", "カレー", "しお", "そば"), "es": ("バニラ", "イチゴ", "抹茶", "チョコ"), "rokok": ("白", "月", "風", "松")}
GELAP = ("tomat", "hijautoko", "biru", "magenta")


def barisan(g, x, y, z, w, jenis, harga=0):
    """satu papan rak penuh barang bermerek (semua merek rekaan); harga = label di tepi rak"""
    n = {"botol": 1.05, "kotak": 1.35, "kantong": 1.6, "onigiri": 1.6, "bento": 2.8, "cup": 1.45, "es": 1.45, "rokok": .85}[jenis]
    m, t, blok = "tomat", "", 0
    for i in range(int(w / n)):
        a = x - w / 2 + (i + .5) * w / int(w / n)
        if blok <= 0:
            m, blok = WARNA[int(rng.integers(9))], int(rng.integers(2, 4))
            t = MEREK.get(jenis, ("",))[int(rng.integers(len(MEREK.get(jenis, ("",)))))]
        blok -= 1
        tinta = "nasi" if m in GELAP else "hitam"
        if jenis == "botol":
            g.tiang(m, a, y, z, .4, .85, n=12), g.tiang(m, a, y, z + .85, .38, .3, .14, 12), g.tiang("nasi", a, y, z + 1.14, .17, .14, n=8), g.tiang("nasi", a, y, z + .2, .42, .52, n=12)
            g.tulis(t, a, y - .45, z + .46, .86 / max(2, len(t)), "hitam", tebal=.01)
        elif jenis in ("kotak", "rokok"):
            l, h = n * .88, rng.uniform(1, 1.3) if jenis == "kotak" else 1
            g.kotak(m, a, y, z, l, .8, h), g.kotak("nasi", a, y - .41, z + .12, l * .86, .03, .22), g.tulis(t, a, y - .43, z + h * .62, l * .82 / max(1.6, len(t)), tinta, tebal=.01)
        elif jenis == "kantong":
            g.gumpal(m, a, y, z + .62, .7, .92, .05, 7), g.kotak(m, a, y, z + 1.14, 1, .16, .14), g.kotak("nasi", a, y - .7, z + .42, .96, .05, .44), g.tulis(t, a, y - .74, z + .64, .9 / max(2, len(t)), "tomat", tebal=.01)
        elif jenis in ("cup", "es"):
            g.tiang(m, a, y, z, .48, 1, .62, 14), g.tiang("nasi", a, y, z + 1, .64, .07, n=14), g.kotak("nasi", a, y - .58, z + .28, .92, .06, .46), g.tulis(t, a, y - .63, z + .51, .88 / max(2, len(t)), "hitam", tebal=.01)
        elif jenis == "onigiri":
            p_ = [(-.72, 0), (.72, 0), (.16, 1.25), (-.16, 1.25)]
            g.mesh("nasi", [(a + p, y + q, z + r) for q in (-.3, .3) for p, r in p_], [(0, 1, 2, 3), (7, 6, 5, 4), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)])
            g.kotak("karet", a, y, z, .66, .66, .6), g.kotak(("jingga", "magenta", "daun")[i // 3 % 3], a, y - .34, z + .74, .62, .04, .32), g.tulis(("鮭", "梅", "昆布")[i // 3 % 3], a, y - .38, z + .9, .3, "nasi", tebal=.01)
        else:
            g.kotak("karet", a, y, z, 2.6, 1.7, .4), g.kotak("nasi", a - .6, y, z + .4, 1.2, 1.5, .1), g.gumpal("tomat", a - .6, y, z + .55, .2, 1, 0, 5), g.kotak("jingga", a + .6, y + .4, z + .4, 1, .7, .2), g.kotak("daun", a + .3, y - .4, z + .4, .5, .6, .16), g.kotak("kuningcat", a + .9, y - .4, z + .4, .5, .6, .16)
        if harga and i % 2 == 0:
            g.kotak("nasi", a, y - harga, z - .3, .95, .04, .3), g.tulis(f"¥{int(rng.integers(10, 40)) * 10 + 8}", a, y - harga - .03, z - .15, .28, "tomat", tebal=.01)


def pop(g, teks, x, y, z, m="kuningcat"):
    """kartu promosi kecil"""
    g.kotak(m, x, y, z, 2.5, .06, 1), g.tulis(teks, x, y - .06, z + .5, .62, "tomat", tebal=.01)


def pigura(g, x, y, z, w, h, gambar):
    """foto berbingkai: fuji | torii | kota"""
    g.kotak("kayutua", x, y, z, w, .2, h), g.kotak("nasi", x, y - .12, z + .15, w - .3, .05, h - .3), g.kotak("langit", x, y - .16, z + .35, w - .7, .05, h - .7)
    q, l, t = y - .2, w - .7, h - .7
    if gambar == "fuji":
        for m, a, c in (("biru", 1, .7), ("nasi", .42, .7)):
            b0 = z + .35 + t * .15 + t * c * (1 - a)
            g.mesh(m, [(x - l * .45 * a, q, b0), (x + l * .45 * a, q, b0), (x + l * .06, q, z + .35 + t * .85), (x - l * .06, q, z + .35 + t * .85)], [(0, 1, 2, 3)])
            q -= .02
        g.kotak("sakura", x, q, z + .35, l, .03, t * .2)
    elif gambar == "torii":
        g.kotak("airjernih", x, q, z + .35, l, .03, t * .3)
        for a in (-.22, .22):
            g.kotak("tomat", x + a * l, q - .03, z + .45, l * .07, .03, t * .62)
        g.kotak("tomat", x, q - .04, z + .35 + t * .72, l * .72, .03, t * .1), g.kotak("tomat", x, q - .04, z + .35 + t * .55, l * .5, .03, t * .06)
    else:
        for k in range(6):
            tt = t * (.35 + .45 * ((k * 37) % 10) / 10)
            g.kotak(("dindinggelap", "biru", "abu")[k % 3], x - l / 2 + (k + .5) * l / 6, q, z + .35, l / 6.4, .03, tt), g.kotak("strip", x - l / 2 + (k + .5) * l / 6, q - .03, z + .35 + tt * .5, l / 14, .02, tt * .3)
        g.kotak("tomat", x + l * .2, q - .04, z + .35, .14, .03, t * .85)


def papan_nama(g, teks, x, y, z, w, m="hijautoko"):
    g.kotak(m, x, y, z, w, .3, 1.3), g.tulis(teks, x, y - .22, z + .65, .95, "nasi")


def konbini():
    bahan_ruang()
    cangkang(64, -24, 17, 10.5, "ubin", "putih", "hijautoko", 5, "mart")
    d = R(0, 16.9, kelas="solid")
    d.kotak("jingga", 0, -.1, 9.3, 64, .1, .5), d.kotak("hijautoko", 0, -.1, 8.7, 64, .1, .5), d.kotak("strip", 0, -.3, 10, 62, .5, .16)
    kota.cakram(d, "karet", 9.6, -.1, 7.9, .75, .1, 20), kota.cakram(d, "nasi", 9.6, -.2, 7.9, .62, .05, 20), d.kotak("hitam", 9.6, -.3, 7.88, .07, .05, .45), d.kotak("hitam", 9.78, -.3, 7.86, .36, .05, .07)
    d.kotak("nasi", 30.6, -.3, 8.2, .5, .5, .4), d.gumpal("karet", 30.6, -.5, 8.1, .35, 1, 0, 8)
    d.selesai()
    g = R(-20, 12.4, 23.6, 4.4, "solid")   # lemari pendingin minuman
    g.kotak("logam", 0, 2.4, 0, 23.6, 4, 8.4), g.kotak("nasi", 0, .5, .6, 22.8, .3, 6.6)
    papan_nama(g, "飲み物  つめたい", 0, .2, 7.2, 23.6, "biru"), g.kotak("dingin", 0, .3, 6.95, 22.8, .3, .2)
    for k in range(6):
        g.kotak("dingin", -11.3 + k * 4.52, .28, .7, .12, .2, 6.2)
    for z in (.8, 2.4, 4, 5.6):
        g.kotak("logam", 0, .1, z - .12, 22.8, .9, .1)
        for k in range(5):
            barisan(g, -9.2 + k * 4.6, 0, z, 4.1, "botol", .5)
    for k in range(6):
        g.kotak("logam", -11.5 + k * 4.6, -.45, .4, .22, .25, 6.8)
    for k in range(5):
        g.kotak("karet", -7.5 + k * 4.6, -.55, 2.8, .14, .2, 1.8)
    g.selesai()
    g = R(.6, 11.8, 14.6, 5, "solid")   # onigiri & bento
    g.kotak("nasi", 0, 2.7, 0, 14.6, 4.4, 1.3), g.kotak("nasi", 0, 4.4, 0, 14.6, 1, 8.2)
    papan_nama(g, "おにぎり・弁当", 0, 3.6, 7, 14.6, "tomat")
    for i, (z, j) in enumerate(((1.4, "bento"), (3, "onigiri"), (4.5, "onigiri"), (5.9, "kotak"))):
        g.kotak("logam", 0, 2 + i * .55, z - .1, 14.2, 2.4 - i * .4, .1)
        barisan(g, 0, 1.5 + i * .6, z, 13.8, j, .62)
    g.selesai()
    # rak tengah dua baris: tiap papan berisi satu jenis barang
    for y, isi, teks, m in ((.4, ("kantong", "kotak", "kantong"), "お菓子", "jingga"), (-14, ("cup", "cup", "kotak"), "カップ麺", "magenta")):
        g = R(-17, y, 25, 3)
        g.M = g.M @ rakit.Matrix.Diagonal((1, 1, .7, 1))   # rak rendah: lorong di belakangnya tetap kelihatan
        g.kotak("logam", 0, 1.5, 0, 25, 2.8, .4), g.kotak("nasi", 0, 1.9, .4, 25, .3, 4.6)
        for a in (-12.5, 12.5):
            g.kotak("hijautoko", a, 1.5, 0, .3, 3, 5.2)
        for i, j in enumerate(isi):
            z = .5 + i * 1.55
            g.kotak("logam", 0, .8, z - .1, 25, 1.7, .1)
            for k in range(4):
                barisan(g, -9.3 + k * 6.2, .5, z, 5.9, j, .56)
        g.kotak("logam", 0, 1.9, 5, 25.4, 2.2, .15)
        for k in range(4):
            barisan(g, -9.3 + k * 6.2, 2, 5.15, 5.4, "kotak")
        papan_nama(g, teks, 0, .2, 4.9, 6.4, m), pop(g, "新発売", -8, .1, 5.3), pop(g, "おすすめ", 8.4, .1, 5.3, "sakura")
        g.selesai()
    # kasir: meja, mesin kasir, oden, gorengan hangat, kopi; rak rokok di belakang kasir
    d = R(21, 16.2, 21, 2.4, "solid")
    d.kotak("kayutua", 0, -.4, 3.2, 20, 1.4, .2), papan_nama(d, "たばこ", -5, -1, 7.4, 9.6, "karet")
    for z in (3.4, 4.7, 6):
        d.kotak("logam", -5, -.5, z - .1, 9.6, 1, .1)
        barisan(d, -5, -.7, z, 9.2, "rokok")
    d.kotak("nasi", 5.6, -.5, 3.4, 8.4, .5, 4.4), d.tulis("ホットコーヒー", 5.6, -.85, 6.9, .95, "kopi"), d.tulis("120円", 5.6, -.85, 5.4, 1.4, "tomat"), d.tulis("SHIRO CAFE", 5.6, -.85, 4.2, .6, "hijautoko")
    d.selesai()
    g = R(21, 1.2, 21, 3.4)
    g.kotak("nasi", 0, 1.7, 0, 21, 3.4, 3.5), g.kotak("hijautoko", 0, -.05, 1.3, 21, .15, .5), g.kotak("jingga", 0, -.05, .8, 21, .15, .4), g.kotak("kayumuda", 0, 1.7, 3.5, 21.4, 3.8, .25)
    for a in (-5.6, 2.2):   # mesin kasir
        g.kotak("karet", a, 2, 3.75, 2, 1.6, .5), g.kotak("karet", a, 2.4, 4.2, 2, .25, 1.5), g.kotak("layar", a, 2.25, 4.35, 1.75, .1, 1.2)
        g.kotak("biru", a, .8, 3.76, 2.2, 1, .06)
    g.kotak("logam", -1.8, 1.8, 3.75, 3.6, 2.4, .8), g.kotak("kopi", -1.8, 1.8, 4.5, 3.2, 2, .08)   # oden
    for i in range(9):
        g.gumpal(("nasi", "jingga", "kayumuda")[i % 3], -3 + (i % 5) * .6, 1.3 + (i // 5) * .9, 4.6, .3, .8, .05, 5)
    g.kotak("logam", 6.6, 2, 3.75, 3.8, 2.4, .2), g.kotak("logam", 6.6, 2, 6.1, 3.8, 2.4, .25), g.kotak("kacabening", 6.6, .85, 3.9, 3.7, .08, 2.2), g.kotak("terang", 6.6, 3.1, 3.9, 3.6, .1, 2.2)
    for z in (4, 5.05):
        g.kotak("logam", 6.6, 2, z - .06, 3.6, 2, .08)
        for i in range(5):
            g.gumpal("jeruk" if z > 5 else "jingga", 5.2 + i * .7, 1.8, z + .28, .36, .75, .15, 5)
    g.tulis("レジ", -5.6, -.2, 2.5, 1, "hijautoko"), g.tulis("おでん 98円", .4, -.2, 2.5, .8, "tomat"), g.tulis("からあげ", 7, -.2, 2.5, .8, "jingga")
    g.selesai()
    g = R(12.6, 4.8, 3.4, 8)   # sekat samping kasir + mesin kopi
    g.kotak("nasi", 0, 4, 0, 3.2, 8, 3.5), g.kotak("kayumuda", 0, 4, 3.5, 3.5, 8.2, .25)
    g.kotak("karet", 0, 2.2, 3.75, 2.4, 2, 3.2), g.kotak("layar", 0, 1.15, 5.6, 1.7, .1, 1), g.tiang("nasi", 0, 1, 3.8, .35, .9, .42)
    for i in range(4):
        g.tiang("nasi", -.9 + i * .6, 5.4, 3.75, .26, 1.5, .3)
    g.selesai()
    g = R(12.4, 14, 3.6, 2.8, "solid")   # ATM
    g.kotak("biru", 0, 1.4, 0, 3.6, 2.8, 7.4), g.kotak("nasi", 0, -.03, 1, 3, .12, 5), g.kotak("layar", 0, -.12, 3.9, 2.2, .1, 1.6), g.kotak("karet", 0, -.4, 3, 2.4, .9, .3), g.tulis("ATM", 0, -.1, 6.7, 1, "nasi")
    g.selesai()
    g = R(4.4, -10.6, 9.6, 4.4)   # freezer es krim
    g.kotak("nasi", 0, 2.2, 0, 9.4, 4.4, 2.9), g.kotak("biru", 0, -.03, 1.2, 9.4, .1, .8), g.tulis("アイス", 0, -.15, 1.6, .8, "nasi"), g.kotak("logam", 0, 2.2, 2.9, 9.6, 4.6, .15)
    for j in (1.1, 2.3, 3.5):
        barisan(g, 0, j, 2.6, 8.8, "es")
    g.kotak("kacabening", 0, 2.2, 3.75, 9, 4, .08)
    g.selesai()
    g = R(23.5, -13, 15, 3)   # majalah
    g.kotak("kayumuda", 0, 1.5, 0, 15, 2.8, .6), g.kotak("kayumuda", 0, 2.6, .6, 15, .4, 5)
    for i, z in enumerate((.7, 2.3, 3.9)):
        g.kotak("logam", 0, .8 + i * .55, z - .1, 14.6, 1.2, .1)
        for k in range(9):
            m = WARNA[int(rng.integers(9))]
            g.kotak(m, -6.6 + k * 1.65, .7 + i * .55, z, 1.35, .16, 1.55), g.kotak("nasi", -6.6 + k * 1.65, .6 + i * .55, z + 1.05, 1, .05, .3), g.gumpal("salem", -6.6 + k * 1.65, .62 + i * .55, z + .55, .33, 1, 0, 4)
    papan_nama(g, "雑誌・本", 0, 2.4, 5.3, 7)
    g.selesai()
    g = R(9.4, -20.4, 3, 2)   # keranjang belanja
    for i in range(4):
        g.kotak("hijautoko" if i % 2 else "jingga", 0, 1, i * .7, 3, 2, .6)
    g.tabung("logam", [(-1.3, 1, 2.8), (-1.3, 1, 3.6), (1.3, 1, 3.6), (1.3, 1, 2.8)], .1)
    g.selesai()
    g = R(-10, -21.4, 6, 2)   # tempat sampah terpilah
    for i, (m, t) in enumerate((("biru", "缶"), ("jingga", "燃"), ("hijautoko", "瓶"))):
        g.kotak(m, -2 + i * 2, 1, 0, 1.8, 1.8, 3.3), g.kotak("karet", -2 + i * 2, .05, 2.4, 1.1, .1, .4), g.tulis(t, -2 + i * 2, 0, 1.4, .9, "nasi")
    g.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")
    g.kotak("hijautoko", 0, -21.6, 0, 9, 3.8, .1), g.tulis("いらっしゃいませ", 0, -21.6, .12, 1, "nasi", 0)
    for x, y, r in ((-3.4, -17.6, 1.1), (-1.6, -18.2, .6)):   # tetesan air dari payung, memantulkan lampu
        g.tiang("basah", x, y, 0, r, .04, n=18)
    for i in range(3):   # jejak antre kasir
        g.kotak("kuningcat", 15.4, -1.6 - i * 2.6, 0, 1.8, .3, .04)
    g.selesai()
    for x in (-22, 0, 22):
        for y in (-14, 6):
            cahaya(x, y, 11, 8200, (1, .9, .76))


# ---------------------------------------------------------------- klinik & kafe
def meja_bulat(x, y, m="kayumuda", isi=()):
    """meja kafe bundar + dua kursi; isi = [(jenis, x, y)]"""
    g = R(x, y, 4.6, 3.6)
    g.tiang("besi", 0, 1.9, 0, 1.1, .2, n=16), g.tiang("besi", 0, 1.9, .2, .2, 2.7), g.tiang(m, 0, 1.9, 2.9, 2.3, .28, n=24)
    for j, a, c in isi:
        if j == "kopi":
            g.tiang("nasi", a, 1.9 + c, 3.2, .62, .1, n=16), g.tiang("nasi", a, 1.9 + c, 3.3, .3, .5, .42, 14), g.tiang("kopi", a, 1.9 + c, 3.72, .36, .06, n=14)
        elif j == "kue":
            g.tiang("nasi", a, 1.9 + c, 3.2, .75, .1, n=16), g.kotak("krem", a, 1.9 + c, 3.3, .8, .7, .5), g.kotak("nasi", a, 1.9 + c, 3.8, .84, .74, .14), g.gumpal("tomat", a, 1.9 + c, 4.05, .2, 1, 0, 6)
        else:
            g.kotak("biru", a, 1.9 + c, 3.2, 1.6, 1.1, .1), g.kotak("nasi", a, 1.9 + c, 3.3, 1.45, 1, .06)
    g.selesai()
    for s_ in (-1, 1):
        g = R(x + s_ * 4, y + .6, 2.2, 2.2)
        g.kotak("kayutua", 0, 1.1, 1.5, 2.1, 2.1, .3), g.kotak("kayutua", s_ * .95, 1.1, 1.8, .22, 2.1, 1.9)
        for p in (-.85, .85):
            for q in (.25, 1.95):
                g.kotak("kayutua", p, q, 0, .2, .2, 1.5)
        g.selesai()


def klinik():
    bahan_ruang()
    cangkang(54, -24, 17, 10, "ubin", "putih", "biru", 4, "klinik")
    d = R(0, 16.9, kelas="solid")
    d.kotak("biru", 0, -.05, 3, 54, .08, .3)
    d.kotak("putih", -8, 0, 3.8, 9, .3, 5), d.kotak("langit", -8, -.2, 4.1, 8.2, .15, 4.4), d.kotak("putih", -8, -.35, 4.1, .25, .15, 4.4)
    for z in (4.6, 5.4, 6.2, 7, 7.8):
        d.kotak("nasi", -8, -.4, z, 8.2, .1, .2)   # kerai
    d.kotak("nasi", 1.6, -.1, 3.7, 3.4, .12, 5.2)   # tabel periksa mata
    for i, (h, u) in enumerate((("C", 1.2), ("O C", .8), ("C O U", .6), ("O U C O", .42))):
        d.tulis(h, 1.6, -.2, 8 - i * 1.15, u, "hitam", tebal=.01)
    for a, m, h in ((6, "langit", "手洗い"), (10, "sakura", "うがい")):
        d.kotak(m, a, -.1, 4.4, 3.2, .1, 4), d.kotak("nasi", a, -.17, 4.7, 2.8, .05, 2.2), d.tulis(h, a, -.22, 7.6, .8, "hitam", tebal=.01), d.gumpal("salem", a - .4, -.2, 5.8, .6, 1, 0, 8), d.gumpal("biru", a + .5, -.2, 5.6, .45, 1, 0, 8)
    d.kotak("biru", 20, -.2, 7.8, 12, .3, 1.5), d.tulis("受付", 20, -.42, 8.55, 1.15, "nasi")
    kota.cakram(d, "biru", 13, -.1, 7.8, .85, .1, 20), kota.cakram(d, "nasi", 13, -.2, 7.8, .7, .05, 20), d.kotak("hitam", 13, -.3, 7.78, .07, .05, .5), d.kotak("hitam", 13.18, -.3, 7.76, .36, .05, .07)
    d.selesai()
    g = R(-20.6, 5, 9, 11)   # ranjang periksa
    g.kotak("logam", 0, 5.4, 1, 6, 10.4, .3), g.kotak("nasi", 0, 5.4, 1.3, 6, 10.4, 1), g.kotak("langit", 0, 4, 2.3, 6.1, 7, .16), g.gumpal("nasi", 0, 9.2, 2.6, 1.8, .4, .04, 8)
    for a in (-2.7, 2.7):
        for q in (.6, 10.2):
            g.tiang("logam", a, q, 0, .18, 1.1), g.gumpal("karet", a, q, .15, .26, 1, 0, 6)
    g.selesai()
    g = R(-15.4, 5, 1, 11)   # tirai
    g.tabung("logam", [(0, 0, 0), (0, 0, 8), (0, 11, 8)], .12)
    for i in range(14):
        g.kotak("langit" if i % 2 else "dingin", .16 * (i % 2), .5 + i * .76, 1.2, .24, .78, 6.6)
    g.selesai()
    g = R(-9, 13, 7.6, 3)   # lemari obat
    g.kotak("putih", 0, 1.5, 0, 7.6, 3, 3), g.kotak("logam", 0, .02, 1.6, 7.2, .08, .1)
    for i in range(11):
        g.tiang(WARNA[i % 9], -3.3 + i * .66, 1, 3, .24, .7, n=10), g.tiang("nasi", -3.3 + i * .66, 1, 3.7, .2, .16, n=10)
    g.kotak("tomat", 2.4, 2.4, 3, 1.8, .8, 1.3), g.kotak("nasi", 2.4, 1.97, 3.55, 1, .06, .26), g.kotak("nasi", 2.4, 1.96, 3.2, .26, .06, .95)
    g.selesai()
    g = R(2, 12.4, 3, 3)   # timbangan + tinggi badan
    g.kotak("logam", 0, 1.4, 0, 2.4, 2.4, .4), g.kotak("putih", 0, 2.6, .4, .5, .3, 6.6), g.kotak("logam", 0, 2, 5.4, 1.5, 1, .2)
    g.selesai()
    g = R(8.6, 13.4, 2.4, 2.4)   # dispenser air
    g.kotak("nasi", 0, 1.2, 0, 2.2, 2.2, 4), g.tiang("airjernih", 0, 1.2, 4, .95, 2, n=16), g.kotak("karet", 0, .05, 2.4, 1.4, .12, .9), g.kotak("tomat", -.4, -.05, 2.8, .25, .2, .25), g.kotak("biru", .4, -.05, 2.8, .25, .2, .25)
    g.selesai()
    g = R(19, 2.4, 15, 3.2)   # meja resepsionis
    g.kotak("putih", 0, 1.6, 0, 15, 3.2, 3.4), g.kotak("biru", 0, -.04, 1.1, 15, .12, .6), g.kotak("kayumuda", 0, 1.6, 3.4, 15.4, 3.6, .25), g.tulis("受付  RECEPTION", 0, -.16, 2.5, .9, "biru")
    g.kotak("karet", 4, 1.9, 3.65, 1.4, .9, .1), g.kotak("karet", 4, 2, 3.75, 3, .18, 2), g.kotak("layar", 4, 1.88, 3.9, 2.7, .06, 1.7)
    g.kotak("nasi", -1, 1.2, 3.65, 1.6, 1.2, .08), g.kotak("biru", -4, 1.3, 3.65, 2, 1.4, .12), g.kotak("nasi", -4, 1.3, 3.77, 1.8, 1.2, .05), g.tiang("daun", -6.4, 1.4, 3.65, .3, .9, .5), g.gumpal("sakura", -6.4, 1.4, 5, .7, .9, .2, 7)
    g.selesai()
    for y in (-8, -15.4):   # bangku tunggu
        g = R(-3, y, 15, 2.6)
        for i in range(5):
            g.kotak("biru" if i % 2 else "langit", -6 + i * 3, 1.3, 1.6, 2.7, 2.3, .4), g.kotak("biru" if i % 2 else "langit", -6 + i * 3, 2.5, 2, 2.7, .3, 2)
        g.kotak("logam", 0, 1.3, 1.3, 14.6, .3, .25)
        for a in (-6, 0, 6):
            g.kotak("logam", a, 1.3, 0, .25, 2, 1.3)
        g.selesai()
    g = R(22.6, -13, 6, 3)   # rak majalah + mainan anak
    g.kotak("kayumuda", 0, 1.5, 0, 6, 3, .3), g.kotak("kayumuda", 0, 1.5, 2, 6, 3, .2)
    buku(g, -.8, 1.2, .3, 4, 1.4), g.gumpal("jingga", 1.6, 1.4, 3, .8, .95, .03, 9), g.gumpal("jingga", 1.6, 1.3, 4.1, .55, 1, .03, 9), g.kotak("tomat", -1.4, 1.4, 2.2, 1, 1, .9), g.kotak("kuningcat", -.3, 1.4, 2.2, .9, .9, .8), g.kotak("biru", -.9, 1.4, 3.05, .9, .9, .8)
    g.selesai()
    for x, y, q in ((13, 14.6, 1.2), (-24, -20, 1.3), (24, -20, 1.3)):
        g = R(x, y, 2, 2)
        tanam(g, 0, .8, q, int(rng.integers(3)))
        g.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")
    g.kotak("biru", 0, -21.8, 0, 7.6, 3.6, .1), g.tulis("お大事に", 0, -21.8, .12, 1.15, "nasi", 0)
    for i in range(6):   # garis penunjuk ke resepsionis
        g.kotak("kuningcat", 10.6, -17 + i * 2.8, 0, .4, 1.8, .03)
    g.selesai()
    for x in (-18, 0, 18):
        for y in (-14, 5):
            cahaya(x, y, 11, 7200, (1, .95, .86))
    isi_klinik()


def kafe():
    bahan_ruang()
    bahan("papantulis", "#2c3b36", .9, .06)
    cangkang(54, -24, 17, 10, "kayu", "krem", "kayutua", 4, "kafe")
    d = R(0, 16.9, kelas="solid")
    d.kotak("kayutua", -14, 0, 3.4, 15, .3, 5.8), d.kotak("langit", -14, -.2, 3.7, 14.2, .15, 5.2)
    for a in (-18.7, -14, -9.3):
        d.kotak("kayutua", a, -.35, 3.7, .25, .15, 5.2)
    for i in range(9):
        d.kotak("tomat" if i % 2 else "nasi", -20.7 + i * 1.68, -.9, 8.7, 1.68, 1.8, .3)
    d.kotak("kayutua", 14, -.1, 4.2, 14.6, .2, 5), d.kotak("papantulis", 14, -.22, 4.45, 14, .1, 4.5)   # papan menu
    d.tulis("カフェ シロセ", 14, -.32, 8.2, 1, "nasi", tebal=.01)
    for i, (h, m) in enumerate((("コーヒー 300円", "kuningcat"), ("抹茶ラテ 420円", "daun"), ("ケーキ 380円", "sakura"))):
        d.tulis(h, 14, -.32, 7 - i * .95, .72, m, tebal=.01)
    d.kotak("kayutua", -1.6, -.1, 5, 4, .15, 3.6), d.kotak("nasi", -1.6, -.2, 5.2, 3.6, .06, 3.2)
    kota.cakram(d, "kopi", -1.6, -.28, 6.7, .95, .05, 20), d.tulis("珈琲", -1.6, -.36, 6.7, .8, "nasi", tebal=.01)
    for a in (2.6, 4.6):
        d.kotak("kayumuda", a, -.7, 5.4, 1.7, 1.4, .2)
        tanam(d, a, -.7, .55, 2)
    d.selesai()
    g = R(15, 4, 20, 3.6)   # bar kopi + etalase kue
    g.kotak("kayutua", 0, 1.8, 0, 20, 3.6, 3.4), g.kotak("kayumuda", 0, 1.8, 3.4, 20.4, 4, .28)
    for a in np.arange(-9, 9.1, 1.5):
        g.kotak("papan", a, -.04, .4, 1.2, .1, 2.6)
    g.kotak("logam", 5.6, 2.2, 3.7, 4.6, 2.4, 2.6), g.kotak("karet", 5.6, .95, 4.1, 4, .1, 1), g.kotak("tomat", 5.6, .93, 5.4, 4.6, .1, .5)   # mesin espresso
    for a in (4.4, 6.8):
        g.tabung("karet", [(a, .9, 5.2), (a, .3, 5.1)], .16), g.tiang("nasi", a, .9, 3.72, .3, .5, .4, 12)
    for i in range(5):
        g.tiang("nasi", 4 + i * .8, 2.2, 6.3, .3, .5, .38, 12)
    g.kotak("logam", -5, 1.9, 3.7, 9, 2.6, .15), g.kotak("logam", -5, 1.9, 6.4, 9, 2.6, .2), g.kotak("kacabening", -5, .55, 3.8, 9, .08, 2.6), g.kotak("strip", -5, 3, 6.2, 8.6, .2, .15)
    for z in (3.85, 5.15):
        g.kotak("logam", -5, 2, z - .06, 8.7, 2.2, .06)
        for i in range(6):
            a, m = -8.5 + i * 1.4, ("krem", "kopi", "sakura", "hijautoko")[(i + int(z)) % 4]
            g.tiang(m, a, 1.7, z, .55, .55, n=16), g.tiang("nasi", a, 1.7, z + .55, .57, .1, n=16), g.gumpal("tomat", a, 1.7, z + .78, .18, 1, 0, 6)
    g.kotak("karet", 1, 1.7, 3.7, 1.8, 1.4, .4), g.kotak("layar", 1, 2, 4.1, 1.7, .1, 1.1)
    g.selesai()
    g = R(24.4, 11, 4.6, 4)   # rak biji kopi di belakang bar
    g.kotak("kayutua", 0, 2, 0, 4.6, 3.6, 6.6)
    for z in (3.4, 5.1):
        for i in range(4):
            g.tiang("kacabening", -1.6 + i * 1.05, -.1, z, .42, 1.1, n=12), g.tiang("kopi", -1.6 + i * 1.05, -.1, z, .36, .8, n=12), g.tiang("kayumuda", -1.6 + i * 1.05, -.1, z + 1.1, .42, .18, n=12)
    g.selesai()
    g = R(-23.6, -1, 5, 14)   # rak buku cerita di dinding kiri
    g.kotak("kayutua", 0, 13.4, 0, 5, .5, 7.4)
    for z in (0, 1.9, 3.8, 5.7, 7.3):
        g.kotak("kayutua", 0, 11.8, z, 5, 3.4, .2)
    for z in (.2, 2.1, 4, 5.9):
        buku(g, 0, 10.8, z, 4.6, 1.5)
    g.selesai()
    meja_bulat(-13, 4, isi=(("kopi", -.7, .2), ("buku", .8, -.2)))
    meja_bulat(-1.6, 6, isi=(("kue", .5, 0), ("kopi", -.9, .3)))
    meja_bulat(-16, -10, isi=(("kopi", 0, .4), ("kue", .9, -.5)))
    meja_bulat(17, -12, isi=(("buku", -.6, 0), ("kopi", 1, .3)))
    g = R(-22, -20.6, 7, 3.4)   # sofa pojok
    g.kotak(kain("#7f9a6b"), 0, 1.6, .5, 7, 3.2, 1.4), g.kotak(kain("#7f9a6b"), 0, 3, 1.9, 7, .8, 2), g.kotak(kain("#d9a441"), -1.8, 2, 1.9, 1.7, .6, 1.5), g.kotak(kain("#c8543f"), 1.8, 2, 1.9, 1.7, .6, 1.5)
    g.selesai()
    g = R(4.4, 14, 3.4, 2.4)   # gramofon di meja kecil
    g.kotak("kayutua", 0, 1.2, 0, 3, 2.2, 2.8), g.kotak("kayumuda", 0, 1.2, 2.8, 2.2, 1.8, .6), g.tiang("karet", 0, 1.2, 3.4, .85, .08, n=20), g.tabung("emas", [(.6, 1.8, 3.5), (.8, 1.9, 4.6), (.1, 1.2, 5.6)], [.1, .25, 1.1], 14)
    g.selesai()
    for x, y, q in ((-24.4, -13, 1.2), (24, -20.4, 1.4), (9.4, -21, 1)):
        g = R(x, y, 2, 2)
        tanam(g, 0, .8, q, int(rng.integers(3)))
        g.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")
    g.tiang("tomat", -1, -12, 0, 6, .06, n=40), g.tiang("krem", -1, -12, .02, 5, .06, n=40), g.tiang("tomat", -1, -12, .04, 4.2, .06, n=40)
    g.kotak("kopi", 0, -21.8, 0, 7.6, 3.6, .1), g.tulis("ようこそ", 0, -21.8, .12, 1.15, "nasi", 0)
    g.selesai()
    for x, y in ((-13, 3), (-1, 5), (-16, -11), (17, -13), (15, 7), (0, -17)):
        cahaya(x, y, 9.4, 4300, (1, .76, .48))
    isi_kafe()


# ---------------------------------------------------------------- halaman SHIROSE HOUSE
def halaman():
    bahan_ruang()
    t = Tanah("trotoar")
    t.poli("rumput", [(-2, -2), (102, -2), (102, 46), (-2, 46)]), t.poli("rumput", [(-2, 46), (30, 46), (26, 64), (-2, 64)]), t.poli("rumput", [(70, 46), (102, 46), (102, 58), (74, 58)])
    t.poli("ubin", [(43, 44), (57, 44), (57, 100), (43, 100)])
    t.elips("air", 28.6, 58, 4.6, 4.2)
    t.poli("beton", [(65, 62), (97, 62), (97, 84), (65, 84)])
    t.poli("aspal", [(-2, 95), (102, 95), (102, 102), (-2, 102)])
    t.poli("kuning", [(65, 83), (97, 83), (97, 84.2), (65, 84.2)])
    t.bangun(0)
    # lingkungan belakang, lalu asrama
    kota.ruko(13, 25, 16, 2, "krempucat", (), "花見荘", "#c8402f", 0, 1.7), kota.ruko(87, 24, 16, 3, "dindingputih", (), "", "#2f6a8a", 0, 1.7)
    for x, y, m in ((28, 30, "sakura"), (72, 29, "momiji"), (3, 38, "momiji"), (97, 37, "ginkgo")):
        b.pohon(x, y, kota.pohon_musim(m), 1.35)
    kota.asrama(50, 45, 2.35)
    for x, y, m in ((8, 56, "sakura"), (22, 54, "ginkgo"), (79, 53, "sakura"), (93, 55, "momiji"), (33, 88, "sakura"), (4, 84, "ginkgo")):
        g = rakit.G(x, y, 0, 1.5, "hias")
        g.kotak("dakabu", 0, 0, 0, 4, 4, .5), g.kotak("gentercokelat", 0, 0, .3, 3.5, 3.5, .3)
        g.selesai()
        b.pohon(x, y, kota.pohon_musim(m), 1.25 if x != 22 else .95)
    for a in np.linspace(0, 2 * math.pi, 13)[:-1]:
        b.batu(28.6 + math.cos(a) * 5.4, 58 + math.sin(a) * 5, .5)
    g = rakit.G(50, 50, kelas="lantai")   # genangan sisa hujan / salju cair, memantulkan langit dan lampu
    for x, y, r in ((71, 89.5, 2.6), (47, 71, 2.2), (53.6, 84, 2.8), (39, 86, 1.8), (62, 61, 2)):
        X, Y = rakit.dunia(x, y)
        g.mesh("basah", [(X + math.cos(a) * r * (1 + .22 * math.sin(3 * a + x)), Y + math.sin(a) * r * .8 * (1 + .2 * math.cos(2 * a + y)), .05) for a in np.linspace(0, 2 * math.pi, 41)[:-1]], [tuple(range(40))])
    g.selesai()
    g = rakit.G(28.6, 58, kelas="hias")
    for x, y, m in ((-3, 1, "jingga"), (1, -1.6, "nasi"), (3.4, 1.4, "tomat"), (-1, 3, "jingga")):
        g.gumpal(m, x, y, -.7, .8, .3, 0, 7)
    g.selesai()
    for x in (31, 36, 64, 69):
        g = rakit.G(x, 48.5, 0, 1.6, "occ", (2, 1))
        g.kotak("dakabu", 0, 0, 0, 4, 1.7, .6), g.daun("daun", [(-1.2, 0, 1), (0, 0, 1.15), (1.2, 0, 1)], [.85, .9, .85], 500, .22)
        g.selesai()
    # pojok merokok: sekat kaca, atap setengah, asbak berdiri, bangku
    g = rakit.G(82, 66, 0, 1.6, "occ", {"kotak": [21, 1.4]})
    for a in (-10, -5, 0, 5, 10):
        g.kotak("logam", a, 0, 0, .3, .3, 8.2)
    for a in (-7.5, -2.5, 2.5, 7.5):
        g.kotak("kacabening", a, 0, .8, 4.7, .1, 6)
    g.kotak("hijautoko", 0, -.6, 8.1, 21, 3.4, .4), g.kotak("nasi", 0, -2.35, 7.7, 21, .15, 1.7), g.tulis("喫煙所  SMOKING AREA", 1.2, -2.5, 8.5, 1.2, "hitam")
    kota.cakram(g, "tomat", -8.8, -2.45, 8.55, .68), kota.cakram(g, "nasi", -8.8, -2.6, 8.55, .5), g.kotak("hitam", -8.8, -2.76, 8.47, .72, .05, .16), g.kotak("jingga", -8.5, -2.8, 8.47, .16, .05, .16)
    g.selesai()
    for x in (71.7, 92.3):
        g = rakit.G(x, 76, 0, 1.6, "occ", {"kotak": [.8, 10]})
        for a in (0, 4.2, 8.4):
            g.kotak("logam", 0, a, 0, .3, .3, 5.4)
        for a in (2.1, 6.3):
            g.kotak("kacabening", 0, a, .8, .1, 3.9, 4.4)
        g.selesai()
    for x in (77, 87):
        g = rakit.G(x, 68.6, 0, 1.6, "occ", {"kotak": [7.4, 1.8]})
        g.kotak("kayumuda", 0, .7, 1.5, 7.2, 1.7, .3), g.kotak("kayumuda", 0, 1.6, 2.5, 7.2, .2, 1.1)
        for a in (-3, 3):
            g.kotak("besi", a, .8, 0, .3, 1.5, 1.6)
        g.selesai()
    for x, y in ((78, 77), (86, 77)):   # asbak berdiri
        g = rakit.G(x, y, 0, 1.6, "occ", (1.4, 1))
        g.tiang("besi", 0, 0, 0, .85, .25, n=16), g.tiang("logam", 0, 0, .25, .62, 2.9, n=16), g.tiang("karet", 0, 0, 3.1, .8, .3, n=16), g.tiang("krem", 0, 0, 3.35, .6, .08, n=16)
        for a in (0, 2, 4):
            g.tabung("nasi", [(math.cos(a) * .3, math.sin(a) * .3, 3.4), (math.cos(a) * .4, math.sin(a) * .4, 3.8)], .06, 5)
        g.kotak("nasi", 0, -.66, 1.2, .8, .06, 1.1), g.tulis("灰皿", 0, -.72, 1.75, .38, "hitam")
        g.selesai()
    kota.SKALA = 1.55
    kota.mesin_minum(67.6, 65.5, "tomat"), kota.mesin_minum(63.6, 65.5, "biru")
    # parkir sepeda beratap di kiri
    g = rakit.G(17, 68, 0, 1.6, "occ", {"kotak": [21, 1.2]})
    for a in (-10, 0, 10):
        g.tabung("logam", [(a, 0, 0), (a, 0, 6.6), (a, -2, 7.4)], .16)
    g.kotak("genterabu", 0, -1, 7.2, 21, 3.4, .25), g.kotak("nasi", 0, -2.75, 6.6, 6.4, .12, 1.3), g.tulis("自転車", 0, -2.85, 7.2, 1.05, "biru")
    g.selesai()
    kota.SKALA = 1.45
    for i, m in enumerate(("biru", "tomat", "kuningcat", "hijautoko", "magenta")):
        kota.sepeda(8.6 + i * 4.3, 71.5, m)
    kota.SKALA = 1
    # papan info, kotak surat, tempat sampah asrama
    g = rakit.G(37, 66, 0, 1.6, "occ", {"kotak": [8, 1.2]})
    for a in (-3.6, 3.6):
        g.kotak("kayutua", a, 0, 0, .4, .4, 6.8)
    g.kotak("kayutua", 0, 0, 2.3, 7.6, .4, 4.3), g.kotak("anyam", 0, -.24, 2.6, 7, .1, 3.1), g.kotak("hijautoko", 0, -.3, 5.7, 7.6, .2, 1.1), g.tulis("掲示板", 0, -.45, 6.25, .85, "nasi")
    for a, z, m in ((-2.6, 4, "nasi"), (-1, 4.2, "kuningcat"), (.8, 3.9, "nasi"), (2.5, 4.2, "sakura"), (-2.2, 2.7, "langit"), (0, 2.7, "nasi"), (2, 2.8, "jingga")):
        g.kotak(m, a, -.34, z, 1.2, .06, 1.2)
    g.kotak("genterabu", 0, 0, 6.8, 8.6, 1.8, .25)
    g.selesai()
    g = rakit.G(60.5, 53, 0, 1.6, "occ", {"kotak": [5, 1.6]})
    g.kotak("logam", 0, .8, 1.4, 4.6, 1.4, 3.4)
    for a in (-1.5, 0, 1.5):
        for z in (1.6, 2.7, 3.8):
            g.kotak("abu", a, .05, z, 1.35, .1, .9), g.kotak("karet", a, 0, z + .55, .9, .06, .14)
    for a in (-2, 2):
        g.kotak("besi", a, .8, 0, .25, 1, 1.4)
    g.selesai()
    for x, y in ((14, 81), (24, 81)):
        b.bangku(x, y)
    kota.bak_bunga(19, 85), kota.bak_bunga(40, 80), kota.bak_bunga(60, 80)
    # pagar depan + gerbang
    for x0, x1 in ((-2, 42), (58, 102)):
        g = rakit.G((x0 + x1) / 2, 92, 0, 1, "solid")
        l = (x1 - x0) * 1.6
        g.kotak("bata", 0, .6, 0, l, 1.4, 3.6), g.kotak("dakterang", 0, .6, 3.6, l + .3, 1.9, .5)
        for z in np.arange(.4, 3.5, .62):
            g.kotak("siar", 0, -.12, z, l, .04, .08)
        g.selesai()
    for s, x in ((-1, 41.5), (1, 58.5)):
        g = rakit.G(x, 92.3, 0, 1.6, "occ", {"kotak": [3, 2]})
        g.kotak("bata", 0, .8, 0, 2.6, 2.4, 6), g.kotak("dakterang", 0, .8, 6, 3, 2.8, .4), g.tiang("besi", 0, .8, 6.4, .3, .4), g.gumpal("terang", 0, .8, 7.5, .8, 1, 0, 10)
        g.kotak("nasi", 0, -.45, 1.4, 1.6, .1, 3.8)
        for i, h in enumerate("国際寮" if s < 0 else "白瀬館"):
            g.tulis(h, 0, -.55, 4.6 - i * 1.2, 1, "hitam")
        g.selesai()
        X, Y = rakit.dunia(x, 92.3)
        rakit.LAMPU.append((X, Y - 2, 13, 900, (1, .7, .4)))
    for x, y in ((40.5, 56), (59.5, 71), (27, 77)):   # lampu taman
        g = rakit.G(x, y, 0, 1.6, "occ", (.7, .5))
        g.tiang("besi", 0, 0, 0, .3, .5), g.tiang("besi", 0, 0, .5, .13, 6), g.gumpal("terang", 0, 0, 7, .75, 1, 0, 10), g.tiang("besi", 0, 0, 7.6, .85, .25, .1)
        g.selesai()
        X, Y = rakit.dunia(x, y)
        rakit.LAMPU.append((X, Y - 1.5, 11, 1300, (1, .7, .4)))
    for x, y, z, p in ((50, 49, 9, 1800), (82, 71, 11, 1900), (66, 69, 6, 700), (17, 72, 10, 900)):
        X, Y = rakit.dunia(x, y)
        rakit.LAMPU.append((X, Y, z, p, (1, .74, .46)))
    if rakit.SALJU:   # terakhir, supaya letak benda lain sama di semua musim
        for x, y, r in ((62, 88, 1), (12, 88, 1.2), (95, 88, 1.2)):
            g = rakit.G(x, y, kelas="hias")
            for _ in range(4):
                g.gumpal("salju", rng.uniform(-1.8, 1.8) * r, rng.uniform(-.6, .6), 0, rng.uniform(.8, 1.3) * r, .55, .1, 9)
            g.selesai()
        g = rakit.G(31, 77, 0, 1.7, "hias")
        g.gumpal("salju", 0, 0, .9, 1.25, .92, .03, 14), g.gumpal("salju", 0, 0, 2.7, .92, .95, .03, 14), g.tiang("tomat", 0, 0, 1.85, .95, .35, .9, 14)
        for a in (-.3, .3):
            g.gumpal("karet", a, -.82, 2.95, .1, 1, 0, 5)
        g.tiang("biru", 0, 0, 3.4, .62, .75, .5, 12)
        g.selesai()
