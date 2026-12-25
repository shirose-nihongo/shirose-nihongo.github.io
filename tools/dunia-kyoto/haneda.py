"""Bandara Haneda (Tokyo): terminal kaca beratap gelombang, pesawat di apron, landasan di tepi Teluk Tokyo, menara kontrol, monorel, jalan antar-jemput.
Pintu terminal di (50, 68) dan halte di (18, 80): cocok dengan scene `haneda` di js/dunia.js. Menggantikan pulau bandara kecil di Dunia King SSW."""
import math

import numpy as np
from mathutils import Matrix

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import Tanah, bahan, kain, rng

DEPAN = 65   # dinding depan terminal (persen y)


def jet(x, y, yaw=0, k=1.0, warna="biru", z=0, naik=0, nama=""):
    """pesawat penumpang; hidung ke +x. naik = sudut mendongak (derajat), dipakai saat lepas landas"""
    g = rakit.G(x, y, yaw, k, "hias" if z else "solid", z=z)
    g.M = g.M @ Matrix.Rotation(math.radians(-naik), 4, "Y")
    n, zc, L = 24, 4.2, ((-15, .35, 1.25), (-13.4, .8, .95), (-10.5, 1.45, .5), (-7, 2, .1), (-3, 2.2, 0), (8, 2.2, 0), (11, 2.05, -.05), (13, 1.6, -.2), (14.3, .95, -.4), (14.9, .3, -.5))
    g.tabung("nasi", [(a, 0, zc + t) for a, _, t in L], [r for _, r, _ in L], n)
    for s in (-1, 1):   # garis warna di sisi badan
        g.mesh(warna, [(a, s * (r + .03) * math.cos(q), zc + t + (r + .03) * math.sin(q)) for a, r, t in L[2:8] for q in (-.5, -.16)], [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(5)])
        for a in np.arange(-8.4, 10.6, .95):
            g.kotak("kacagelap", a, s * 2.08, zc + .42, .46, .28, .58)
        for a in (-9.4, 11.1):
            g.kotak("logam", a, s * (1.62 if a < 0 else 1.92), zc - .5, .9, .22, 1.7)
        sayap = [(4.6, s * 1.6, 3.1), (-1.6, s * 1.6, 3.1), (-7.6, s * 15.2, 4.5), (-5.4, s * 15.2, 4.5)]
        g.mesh("sayap", sayap + [(a, q, h + (.7 if abs(q) < 3 else .22)) for a, q, h in sayap], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (1, 5, 6, 2), (2, 6, 7, 3)])
        g.mesh(warna, [(-5.5, s * 15.1, 4.5), (-7.6, s * 15.1, 4.5), (-8.6, s * 15.9, 6.6), (-7.5, s * 15.9, 6.6), (-5.5, s * 15.3, 4.5), (-7.6, s * 15.3, 4.5), (-8.6, s * 16.1, 6.6), (-7.5, s * 16.1, 6.6)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (1, 5, 6, 2), (2, 6, 7, 3)])
        g.tabung("nasi", [(-1.2, s * 6.2, 2.5), (.4, s * 6.2, 2.45), (3.2, s * 6.2, 2.4), (3.8, s * 6.2, 2.4)], [.6, 1.08, 1.2, 1.08], 18), g.tabung("kacagelap", [(3.75, s * 6.2, 2.4), (3.86, s * 6.2, 2.4)], .92, 18), g.tabung("logam", [(3.8, s * 6.2, 2.4), (4.1, s * 6.2, 2.4)], [.24, .05], 8)
        ekor = [(-10.6, s * .7, 5.1), (-13.2, s * .7, 5.3), (-15.2, s * 5.6, 5.8), (-13.8, s * 5.6, 5.8)]
        g.mesh("sayap", ekor + [(a, q, h + .24) for a, q, h in ekor], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (1, 5, 6, 2), (2, 6, 7, 3)])
    sirip = [(-9.2, 5.7), (-13.8, 5.9), (-16.2, 11.4), (-14, 11.4)]
    g.mesh(warna, [(a, q, h) for q in (-.22, .22) for a, h in sirip], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 4, 7, 3), (1, 2, 6, 5), (3, 7, 6, 2)])
    for s in (-1, 1):
        g.tabung("nasi", [(-13.4, s * .25, 8.7), (-13.4, s * .3, 8.7)], 1.05, 18)
    g.mesh("kacagelap", [(12.4, -1.62, zc + .55), (13.6, -.95, zc + .4), (13.6, .95, zc + .4), (12.4, 1.62, zc + .55), (11.9, -1.3, zc + 1.35), (12.8, -.8, zc + 1.02), (12.8, .8, zc + 1.02), (11.9, 1.3, zc + 1.35)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6)])
    if not z:
        for a, q in ((11, 0), (-1.4, -2.2), (-1.4, 2.2)):
            g.tiang("logam", a, q, .6, .16, 2)
            for s in (-.3, .3):
                g.tabung("karet", [(a, q + s - .14, .62), (a, q + s + .14, .62)], .62, 14)
    if nama:
        g.tulis(nama, 1.4, -2.24, zc + 1.5, 1.6, warna, 62, .02)
    g.selesai()


def garbarata(x, y, geser, panjang):
    """lorong dari terminal ke pintu pesawat"""
    g = rakit.G(x, y)
    a = math.atan2(panjang, geser)
    L = math.hypot(panjang, geser)
    g.kotak("nasi", geser / 2, panjang / 2, 3.6, L, 2.3, 2.6, rot=a), g.kotak("kacakota", geser / 2, panjang / 2, 4.4, L * .94, 2.4, 1, rot=a), g.kotak("beton3", geser / 2, panjang / 2, 6.2, L, 2.5, .2, rot=a)
    g.kotak("nasi", geser, panjang, 3.3, 3.2, 3.2, 3.2), g.kotak("besi", geser, panjang, .8, .7, .7, 2.6), g.kotak("karet", geser, panjang, 0, 2.6, 1, .9)
    g.selesai()


def terminal(x, y, w=116, d=17, h=11.5):
    g = rakit.G(x, y)
    f = "kacamalam" if rakit.MALAM else "kacakota"
    g.kotak("beton2", 0, d / 2, 0, w + 2, d + 2, .35), g.kotak(f, 0, d / 2, .35, w, d, h)
    g.kotak("nasi", 0, d / 2, 6.6, w + .5, d + .5, .7)   # pelat lantai dua
    for a in np.linspace(-w / 2, w / 2, 49):
        g.kotak("nasi", a, -.1, .35, .24, .3, h)
    for z in (3.6, 9):
        g.kotak("nasi", 0, -.08, z, w, .2, .16)
    # atap gelombang putih dengan tiang miring
    n, m = 97, 9
    tz = lambda a, q: h + 1 + 1.25 * math.cos(a / w * 10 * math.pi) + 1.6 * math.sin(math.pi * (q + 4) / (d + 7))
    xs, ys = np.linspace(-w / 2 - 2.4, w / 2 + 2.4, n), np.linspace(-4, d + 3, m)
    v = [(a, q, tz(a, q) + z) for z in (0, .6) for a in xs for q in ys]
    F = []
    for i in range(n - 1):
        for j in range(m - 1):
            p = i * m + j
            F += [(p, p + 1, p + m + 1, p + m), (p + n * m, p + m + n * m, p + m + 1 + n * m, p + 1 + n * m)]
        F.append((i * m, (i + 1) * m, (i + 1) * m + n * m, i * m + n * m))
    for i in (0, n - 1):
        F += [(i * m + j, i * m + j + 1, i * m + j + 1 + n * m, i * m + j + n * m) for j in range(m - 1)]
    g.mesh("nasi", v, F)
    for k in range(-4, 5):   # jendela atap memanjang di lembah gelombang
        a = (k + .5) * w / 10 * 1
        for q in np.linspace(1, d - 3, 5):
            g.kotak("terang" if rakit.MALAM else "kacakota", a, q + 1, tz(a, q + 1) + .5, 1.5, 2.2, .22)
    for a in np.linspace(-w / 2 + 3, w / 2 - 3, 11):
        for s in (-1, 1):
            g.tabung("nasi", [(a, -3.2, .3), (a + s * 2.4, -3.4, tz(a + s * 2.4, -3.4))], .24, 8)
    # kanopi jalan masuk + papan nama
    g.kotak("biru", 0, -4.2, 7.4, 46, .5, 3.4), g.kotak("strip", 0, -4.3, 7.15, 46, .5, .2), g.kotak("nasi", 0, -4.2, 10.8, 46.4, .6, .2)
    g.tulis("羽田空港", -13, -4.5, 9.1, 2.9, "nasi"), g.tulis("HANEDA AIRPORT", 8.6, -4.5, 9.1, 2.35, "nasi")
    for a, tx, c in ((-36, "到着 ARRIVALS", "hijautoko"), (36, "出発 DEPARTURES", "jingga")):
        g.kotak(c, a, -4, 6.9, 19, .4, 2), g.tulis(tx, a, -4.25, 7.9, 1.45, "nasi")
    for a in (-36, 0, 36):   # pintu geser
        g.kotak("karet", a, -.35, .35, 11.4, .3, 6), g.kotak("nasi", a, -1.4, 6.4, 12.4, 2.8, .4)
        for i in range(4):
            g.kotak("terang", a - 4.05 + i * 2.7, -.55, .5, 2.4, .1, 5.5)
    g.selesai()
    X, Y = rakit.dunia(x, y)
    for a in (-46, -23, 0, 23, 46):
        rakit.LAMPU.append((X + a, Y - 8, 5, 1100, (1, .84, .6)))


def menara_kontrol(x, y):
    """menara pengawas: batang ramping berlekuk, kabin kaca miring"""
    g = rakit.G(x, y, 0, 1, "occ", (4.4, 3.4))
    g.kotak("beton2", 0, 4, 0, 11, 8, 3.6), g.kotak("terang" if rakit.MALAM else "kacakota", 0, -.05, 1.2, 9, .15, 1.6), g.kotak("nasi", 0, 4, 3.6, 11.5, 8.5, .4)
    g.tabung("nasi", [(0, 4, z) for z in (3.6, 9, 16, 22, 25)], [2.9, 2.3, 2, 2.2, 3.2], 20)
    for a in np.linspace(0, 2 * math.pi, 9)[:-1]:
        g.tabung("beton3", [(math.cos(a) * r, 4 + math.sin(a) * r, z) for z, r in ((3.6, 2.95), (9, 2.35), (16, 2.05), (22, 2.25))], .14, 5)
    g.tiang("nasi", 0, 4, 25, 4.3, .6, n=24), g.tiang("kacakota", 0, 4, 25.6, 3.7, 1.2, n=24), g.tiang("nasi", 0, 4, 26.8, 4.5, .5, n=24)
    g.tiang("terang" if rakit.MALAM else "kacagelap", 0, 4, 27.3, 3.5, 2.6, 4.3, 16)
    for a in np.linspace(0, 2 * math.pi, 17)[:-1]:
        g.tabung("nasi", [(math.cos(a) * 3.55, 4 + math.sin(a) * 3.55, 27.3), (math.cos(a) * 4.35, 4 + math.sin(a) * 4.35, 29.9)], .11, 5)
    g.tiang("nasi", 0, 4, 29.9, 4.7, .6, 4, 24), g.tiang("biru", 0, 4, 30.5, 2.2, .7, n=16), g.tiang("logam", 0, 4, 31.2, .16, 4), g.gumpal("lampumerah", 0, 4, 35.3, .36, 1, 0, 7)
    g.gumpal("nasi", 1.9, 3.6, 31.4, .95, 1, 0, 10)
    g.selesai()


def monorel(y=59, x1=12.5):
    """rel layang dari tepi kiri ke stasiun di samping terminal"""
    X1 = rakit.dunia(x1, y)[0]
    X0 = rakit.dunia(-6, y)[0]
    g = rakit.G(50, y)
    g.kotak("beton3", (X0 + X1) / 2, 2.5, 8.2, X1 - X0, 1.6, 1.5)
    for a in np.arange(X0 + 4, X1, 9):
        g.kotak("beton3", a, 2.5, 0, 1.7, 1.7, 8.2), g.kotak("beton3", a, 2.5, 7.2, 2.4, 3.4, 1)
    for i in range(2):   # dua gerbong
        a = X1 - 8.5 - i * 13
        g.kotak("nasi", a, 2.5, 9, 12.4, 3.6, 4), g.kotak("biru", a, 2.5, 9.2, 12.5, 3.7, .9), g.kotak("jingga", a, 2.5, 10.1, 12.5, 3.7, .25), g.kotak("terang" if rakit.MALAM else "kacagelap", a, 2.5, 10.7, 12.1, 3.74, 1.4), g.kotak("dakterang", a, 2.5, 13, 11, 2.8, .3)
        for c in np.linspace(-6, 6, 7):
            g.kotak("nasi", a + c, .64, 10.6, .4, .1, 1.6)
    g.selesai()


def stasiun(x, y):
    g = rakit.G(x, y)
    w, d = 17, 8
    g.kotak("beton2", 0, d / 2, 0, w, d, 7.6), g.kotak("terang", 0, -.05, .4, 9, .2, 4.6), g.kotak("nasi", 0, d / 2, 7.6, w + 1, d + 1, .6)
    for a in np.linspace(-4.5, 4.5, 6):
        g.kotak("besi", a, -.2, .4, .2, .2, 4.7)
    g.kotak("biru", 0, -.7, 5.2, w - 1, .8, 2), g.tulis("モノレール駅", 0, -1.15, 6.2, 1.5, "nasi")
    g.kotak("kacabening", 0, .3, 8.2, w, .1, 1.6), g.kotak("logam", 0, .3, 9.8, w, .22, .16)   # pagar kaca peron
    g.selesai()


def taksi(x, y, warna, yaw=0, k=1.25):
    kota.SKALA = k
    kota.mobil(x, y, warna, yaw)
    g = kota.G(x, y, yaw, 1, "hias")
    g.kotak("tanda", -.6, 2, 4.3, 1.5, .8, .6)
    g.selesai()
    kota.SKALA = 1.0


def bus_bandara(x, y, warna="jingga", k=1.15):
    g = rakit.G(x, y, 0, k)
    L, d = 25, 6.2
    g.kotak("nasi", 0, d / 2, 1, L, d, 7), g.kotak(warna, 0, d / 2, 1, L + .1, d + .1, 2.4), g.kotak("kacagelap", .3, d / 2, 4, L - .4, d + .16, 2.6), g.kotak("nasi", 0, d / 2, 8, L - 1, d - 1, .4), g.kotak("logam", -4, d / 2, 8.4, 6, 3.6, .7)
    for a in np.linspace(-L / 2 + .4, L / 2 - 3.2, 7):
        g.kotak("nasi", a, -.1, 3.9, .3, .16, 2.8)
    g.kotak("logam", L / 2 - 2.6, -.12, 1.3, 2.2, .14, 5.2), g.kotak("kaca", L / 2 - 2.6, -.22, 1.7, 1.7, .1, 4.4)
    g.tulis("AIRPORT LIMOUSINE", -2.6, -.16, 2.3, 1.25, "nasi")
    for a in (-7.6, 7.2):
        kota.roda(g, a, -.12, 1.1)
    g.selesai()


def troli(x, y, koper=("tomat", "biru")):
    g = rakit.G(x, y, 0, 1.35, "occ", (1.2, .7))
    g.kotak("logam", 0, .6, .5, 3, 1.5, .2), g.tabung("logam", [(-1.5, .6, .5), (-1.9, .6, 3)], .1, 6), g.tabung("karet", [(-1.9, 0, 3), (-1.9, 1.3, 3)], .13, 6)
    for a in (-1.1, 1.1):
        kota.cakram(g, "karet", a, .1, .3, .3, .2, 10)
    z = .7
    for m in koper:
        g.kotak(m, .1, .6, z, 2.4, 1.3, 1.2), g.kotak("nasi", .1, -.07, z + .5, .7, .06, .2)
        z += 1.25
    g.selesai()


def kereta_bagasi(x, y):
    g = rakit.G(x, y, 0, 1.1)
    g.kotak("kuningcat", 0, 1.4, .7, 4.4, 2.6, 1.6), g.kotak("karet", -.8, 1.4, 2.3, 1.2, 1.8, .9)
    for i in range(3):
        a = -6 - i * 5.4
        g.kotak("logam", a, 1.4, .8, 4.6, 2.6, .3), g.kotak("besi", a + 2.7, 1.4, .8, 1, .2, .2)
        for q, m in ((-1.4, "tomat"), (0, "biru"), (1.4, "hijautoko")):
            g.kotak(m, a + q, 1.4, 1.1, 1.2, 2, 1.1 + .3 * ((i + int(q)) % 2))
        for q in (-1.5, 1.5):
            kota.cakram(g, "karet", a + q, .1, .5, .5, .3, 12)
    for q in (-1.4, 1.4):
        kota.cakram(g, "karet", q, .1, .6, .6, .3, 12)
    g.selesai()


def pagar(x0, x1, y):
    X0, X1 = rakit.dunia(x0, y)[0], rakit.dunia(x1, y)[0]
    g = rakit.G(50, y)
    for a in np.arange(X0, X1 + .1, 3):
        g.kotak("logam", a, 0, 0, .25, .25, 4.6)
    g.kotak("kacabening", (X0 + X1) / 2, 0, .4, X1 - X0, .08, 3.8), g.kotak("logam", (X0 + X1) / 2, 0, 4.4, X1 - X0, .24, .2)
    g.selesai()


def haneda():
    kota.bahan_kota()
    bahan("kacakota", "#4f86ab", .12, .08), bahan("kacamalam", "#ffd596", .5, 0, nyala=.3), bahan("kacagelap", "#2c4358", .12, .04), bahan("sayap", "#cdd4da", .45, .04), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6), bahan("langit", "#8fc8ee", .5, .06), bahan("lampulandas", "#fff0b8", .6, 0, nyala=2.2)
    t = Tanah("beton")
    t.poli("air", [(-5, -5), (105, -5), (105, 9), (-5, 9)])
    t.poli("rumput", [(-5, 9.8), (105, 9.8), (105, 20), (-5, 20)]), t.poli("aspal", [(-5, 11), (105, 11), (105, 18.4), (-5, 18.4)])
    for a in (11.5, 17.6):
        t.poli("marka", [(-5, a), (105, a), (105, a + .3), (-5, a + .3)])
    for a in np.arange(2, 100, 7):
        t.poli("marka", [(a, 14.5), (a + 3.6, 14.5), (a + 3.6, 14.95), (a, 14.95)])
    for i in range(6):   # ambang landasan
        t.poli("marka", [(-2, 12.3 + i * .88), (3, 12.3 + i * .88), (3, 12.7 + i * .88), (-2, 12.7 + i * .88)])
    t.poli("aspal", [(8, 16), (13, 16), (13, 22), (8, 22)]), t.poli("aspal", [(90, 16), (95, 16), (95, 22), (90, 22)]), t.poli("aspal", [(-5, 20.4), (105, 20.4), (105, 23.6), (-5, 23.6)])
    t.poli("kuning", [(-5, 21.9), (105, 21.9), (105, 22.2), (-5, 22.2)])
    for a in (22, 50, 78):
        t.poli("kuning", [(a - .12, 22), (a + .12, 22), (a + .12, 44), (a - .12, 44)])
    t.poli("trotoar", [(-5, 58), (105, 58), (105, 80), (-5, 80)]), t.poli("ubin", [(42, 64), (58, 64), (58, 80), (42, 80)])
    t.poli("aspal", [(-5, 80.5), (105, 80.5), (105, 94), (-5, 94)]), t.poli("trotoar", [(-5, 94), (105, 94), (105, 105), (-5, 105)])
    t.poli("kuning", [(-5, 78.7), (105, 78.7), (105, 79.4), (-5, 79.4)])
    kota.garis_putus(t, [(-2, 87.2), (102, 87.2)])
    for i in range(7):
        t.poli("marka", [(46.2 + i * 1.2, 81), (46.9 + i * 1.2, 81), (46.9 + i * 1.2, 93.6), (46.2 + i * 1.2, 93.6)])
    t.bangun(0)
    # landasan: lampu tepi, pesawat lepas landas
    g = rakit.G(50, 50, kelas="hias")
    for yy in (10.5, 19):
        for a in np.arange(0, 101, 5):
            X, Y = rakit.dunia(a, yy)
            g.tiang("lampulandas", X, Y, 0, .22, .5, n=8)
    g.selesai()
    jet(70, 17, 0, .9, "tomat", 5, 9, "SHIROSE AIR"), jet(34, 16, 0, .78, "hijautoko")
    # apron: tiga pesawat menghadap terminal
    for a, c in ((22, "biru"), (50, "tomat"), (78, "fuji")):
        jet(a, 32.5, -90, 1.05, c), garbarata(a - 8, 46, 9.2, 12)
    for a, y in ((36, 34), (64, 34)):
        kereta_bagasi(a + 3, y)
    g = rakit.G(92, 36)   # truk katering & bahan bakar
    g.kotak("nasi", 0, 2, 1, 9, 4, 4.4), g.kotak("biru", 5.6, 2, 1, 2.6, 3.8, 3.2), g.kotak("kacagelap", 6, 2, 2.6, 2, 3.9, 1.2)
    for a in (-2.8, 5):
        kota.roda(g, a, -.1, .9)
    g.selesai()
    monorel(), stasiun(6.2, 64)
    terminal(50, DEPAN)
    menara_kontrol(93.5, 65)
    pagar(-1, 1.4, 62), pagar(86.5, 101, 60)
    # sisi jalan: halte, bus, taksi, troli, tanaman
    kota.SKALA = 1.25
    kota.halte(18, 79, .8, tujuan="千駄木・東京タワー"), kota.mesin_minum(35.6, 68.2, "biru"), kota.mesin_minum(38, 68.2, "tomat")
    kota.SKALA = 1.0
    bus_bandara(36, 86.4), bus_bandara(87, 86.4, "biru")
    taksi(62.5, 85, "kuningcat"), taksi(71.5, 85, "hijautoko"), taksi(20, 92.4, "karet", 180)
    troli(38.5, 75), troli(63, 73, ("hijautoko", "kuningcat", "fuji")), troli(69, 71.5, ("jingga", "biru"))
    for a in (42.6, 57.4):
        teluk.pohon_pot(a, 77.5)
    for x, y in ((74, 77), (84, 77), (6, 77)):
        teluk.pohon_pot(x, y)
    for x in (33, 66):
        b.bangku(x, 77, 0)
    for x, y in ((4, 102), (26, 102.5), (74, 102.5), (96, 102)):
        b.pohon(x, y, "sakura", .95)
    for x, y in ((10, 99), (15, 99), (20, 99), (32, 99), (37, 99), (63, 99), (68, 99), (80, 99), (85, 99), (90, 99)):
        b.semak(x, y, 1.1, "azalea")
    g = rakit.G(50, 100, 0, 1, "occ", {"kotak": [15, 2.4]})   # batu nama di taman depan
    g.kotak("batumuda", 0, 1, 0, 23, 2.4, 4), g.kotak("biru", 0, -.28, .5, 21.6, .2, 3), g.tulis("東京国際空港", 0, -.44, 2, 2.1, "nasi")
    g.selesai()
    for x, y in ((10, 79.4), (40.6, 79.4), (59.4, 79.4), (78, 79.4), (89, 79.4), (30, 95.6), (70, 95.6)):
        teluk.lampu(x, y, 7.4)
    for x, y in ((22, 27), (50, 27), (78, 27)):
        X, Y = rakit.dunia(x, y)
        for s in (-13, 13):
            rakit.LAMPU.append((X + s, Y, 13, 3600, (1, .93, .8)))
