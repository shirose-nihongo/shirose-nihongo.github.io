"""Tokyo Tower & Taman Shiba: menara rangka baja oranye-putih, gedung kaki menara, kuil Zojoji di kiri, warung di kanan, halte bus di depan.
Pintu menara di (50, 70) dan halte di (18, 92): cocok dengan scene `tokyotower` di js/dunia.js."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import Tanah, bahan, kain, rng

DASAR = 69            # garis depan kaki menara (persen y)
Z = (0, 5, 10, 14, 17.5, 20.8, 24, 28.6, 31.2, 33.8, 36.4, 39, 41.4)
LEBAR = (12.6, 10, 7.9, 6.6, 5.7, 5, 4.5, 3.7, 3.25, 2.85, 2.5, 2.2, 1.95)   # setengah lebar rangka di tiap tinggi Z
BESAR = .93           # pucuk antena tetap di dalam gambar
C = 12.6              # titik tengah menara dari garis depan


def _w(z):
    return float(np.interp(z, Z, LEBAR))


def _cat(z):
    """belang oranye-putih menara"""
    return "bajaputih" if 17.5 <= z < 20.8 or 31.2 <= z < 33.8 or 36.4 <= z < 39 else "bajaoranye"


def rangka(g):
    sudut = ((-1, -1), (1, -1), (1, 1), (-1, 1))
    p = lambda i, z, u=1.0: (sudut[i][0] * _w(z) * u, C + sudut[i][1] * _w(z) * u, z)
    campur = lambda a, c, t: tuple(m * (1 - t) + n * t for m, n in zip(a, c))
    for z0, z1 in zip(Z, Z[1:]):
        if z0 == 24:   # di balik dek utama
            continue
        m, tebal = _cat(z0), .2 + .5 * (1 - z0 / 42)
        for i in range(4):
            j = (i + 1) % 4
            g.tabung(m, [p(i, z0), p(i, z1)], [tebal + .06, tebal], 8)
            g.tabung(m, [p(i, z1), p(j, z1)], tebal * .5, 6)
            if z0 < 10:   # kaki: pilar rangka ke arah tengah, bagian bawah terbuka untuk jalan masuk
                for k, arah in ((j, 1), ((i - 1) % 4, -1)):
                    a0, a1 = campur(p(i, z0), p(k, z0), .2), campur(p(i, z1), p(k, z1), .2 if z1 < 10 else .3)
                    g.tabung(m, [a0, a1], tebal * .55, 6), g.tabung(m, [p(i, z0), a1], .2, 5), g.tabung(m, [a0, p(i, z1)], .2, 5), g.tabung(m, [a1, p(i, z1)], .2, 5)
                continue
            n = 2 if z0 < 17 else 1
            for k in range(n):
                q0, q1 = campur(p(i, z0), p(j, z0), k / n), campur(p(i, z0), p(j, z0), (k + 1) / n)
                r0, r1 = campur(p(i, z1), p(j, z1), k / n), campur(p(i, z1), p(j, z1), (k + 1) / n)
                g.tabung(m, [q0, r1], tebal * .36, 5), g.tabung(m, [q1, r0], tebal * .36, 5)
                if k:
                    g.tabung(m, [q0, r0], tebal * .4, 5)
    for i in range(4):   # lengkung di antara kaki
        j = (i + 1) % 4
        a, c = p(i, 5), p(j, 5)
        titik = []
        for t in np.linspace(.2, .8, 13):
            z = 5 + 4.8 * max(0, math.sin((t - .2) / .6 * math.pi)) ** .6
            s = _w(z) / _w(5)
            x, y, _ = campur(a, c, t)
            titik.append((x if abs(a[0] - c[0]) > .1 else x * s, C + (y - C) * (s if abs(a[0] - c[0]) > .1 else 1), z))
        g.tabung("bajaoranye", titik, .3, 6)
    for x, y in sudut:   # umpak beton
        g.kotak("beton2", x * 12.6, C + y * 12.6, 0, 3.4, 3.4, 1), g.kotak("beton3", x * 12.6, C + y * 12.6, 1, 2.5, 2.5, .5)


def menara_tokyo(x, y):
    g = rakit.G(x, y, 0, BESAR, "occ", {"kotak": [17.6, 13]})
    rangka(g)
    g.kotak("beton3", 0, C, 9, 2.6, 2.6, 15.5)   # poros lift
    for z in np.arange(10, 24, 1.5):
        g.kotak("kacakota", 0, C - 1.32, z, 1.7, .08, .9)
    # gedung kaki menara: empat lantai kaca, atap taman
    w, d, h, f = 17, 14, 9, 4.6
    g.kotak("beton2", 0, f + d / 2, 0, w + 1, d + 1, .4), g.kotak("nasi", 0, f + d / 2, .4, w, d, h)
    for z in (5.9, 7.7):
        g.kotak("terang" if rakit.MALAM else "kacakota", 0, f - .05, z, w - 1, .2, 1.15)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 11):
        g.kotak("nasi", a, f - .14, 5.6, .22, .2, 3.6)
    g.kotak("bajaoranye", 0, f - .1, 9, w + .3, .4, .5), g.kotak("dakhijau", 0, f + d / 2, h + .4, w - .8, d - .8, .14)
    g.kotak("karet", 0, f - .1, .4, 9, .25, 4.5)
    for a in (-3.3, -1.1, 1.1, 3.3):
        g.kotak("terang", a, f - .26, .5, 1.95, .1, 4)
    for a in (-6.7, 6.7):
        g.kotak("terang", a, f - .1, 1.2, 2.6, .2, 3), g.kotak("kayumuda", a, f - .3, .9, 3, .4, .3)
    g.kotak("bajaoranye", 0, f - 1.6, 5, 11.4, 3, .5), g.kotak("nasi", 0, f - 3.2, 4.8, 11.4, .24, 1.9), g.tulis("東京タワー", 0, f - 3.36, 5.75, 1.55, "bajatulis")
    # dek utama dua lantai
    s = 11.4
    g.kotak("bajaoranye", 0, C, 23.6, s - 2, s - 2, .6)
    for z in (24.2, 26.5):
        g.kotak("nasi", 0, C, z, s, s, .75), g.kotak("terang" if rakit.MALAM else "kacakota", 0, C, z + .75, s - .3, s - .3, 1.3)
        for a in np.linspace(-s / 2 + .2, s / 2 - .2, 10):
            g.kotak("nasi", a, C - s / 2 + .1, z + .7, .16, .2, 1.4), g.kotak("nasi", -s / 2 + .1, C + a, z + .7, .2, .16, 1.4), g.kotak("nasi", s / 2 - .1, C + a, z + .7, .2, .16, 1.4)
    g.kotak("nasi", 0, C, 28.5, s + .4, s + .4, .5), g.kotak("dakterang", 0, C, 29, s - 1, s - 1, .12)
    # dek atas bundar + antena
    g.tiang("nasi", 0, C, 41.2, 1.9, .7, 3.1, 20), g.tiang("terang" if rakit.MALAM else "kacakota", 0, C, 41.9, 3, 1.2, n=20), g.tiang("nasi", 0, C, 43.1, 3.2, .4, n=20), g.tiang("bajaoranye", 0, C, 43.5, 2.2, .9, 1.4, 16)
    z, r = 44.4, 1.05
    for i, (t, m) in enumerate(((2.6, "bajaputih"), (2.4, "bajaoranye"), (2.2, "bajaputih"), (2, "bajaoranye"), (1.8, "bajaputih"))):
        g.tiang(m, 0, C, z, r, t, r * .8, 10), g.tiang(m, 0, C, z + t - .2, r * 1.15, .22, n=10)
        z, r = z + t, r * .72
    g.gumpal("lampumerah", 0, C, z + .1, .38, 1, 0, 7)
    g.selesai()
    X, Y = rakit.dunia(x, y)   # malam: menara disorot dari dalam
    for zz, daya in ((3, 1700), (13, 2000), (21, 1400), (31.5, 900), (38, 600)):
        rakit.LAMPU.append((X, Y + C * BESAR, zz * BESAR, daya, (1, .55, .24)))
    for a in (-9, 9):
        rakit.LAMPU.append((X + a, Y - 6, 6, 900, (1, .62, .3)))
    return g


def koinobori(x0, x1, y, tinggi=12, n=6):
    """deretan ikan koi kain di antara dua tiang"""
    X0, X1 = rakit.dunia(x0, y)[0], rakit.dunia(x1, y)[0]
    L = X1 - X0
    g = rakit.G(x0, y, 0, 1, "occ", (.7, .5))
    for a in (0, L):
        g.tiang("nasi", a, 0, 0, .3, tinggi, .2), g.gumpal("emas", a, 0, tinggi + .3, .5, 1, 0, 8), g.tiang("batu", a, 0, 0, .8, .5)
    zt = lambda t: tinggi - .4 - 2.2 * 4 * t * (1 - t) * .5
    g.tabung("kayutua", [(L * t, 0, zt(t)) for t in np.linspace(0, 1, 14)], .07, 5)
    for i in range(n):
        t = (i + .5) / n
        a, z, m = L * t, zt(t), kain(("#d8372c", "#2c5bb8", "#2f8f45", "#ee8a36", "#ec7fae", "#2b2930")[i % 6])
        ay = .35 * math.sin(i * 2.1)
        P = [(a + ay * q * q, -.25 * q, z - .5 - 3.9 * q) for q in (0, .12, .4, .75, 1)]
        g.tabung(m, P, [.62, .74, .7, .46, .22], 12), g.tabung("nasi", [P[0], (P[0][0], P[0][1], P[0][2] + .14)], .66, 12)
        ex, ey, ez = P[-1]
        g.mesh(m, [(ex, ey, ez + .3), (ex - .8, ey, ez - 1), (ex, ey, ez - .6), (ex + .8, ey, ez - 1)], [(0, 1, 2), (0, 2, 3), (2, 1, 0), (3, 2, 0)])
        for s in (-1, 1):
            g.gumpal("nasi", a + s * .32, -.66, z - 1, .24, 1, 0, 7), g.gumpal("hitam", a + s * .32, -.86, z - 1, .12, 1, 0, 6)
        for q in (.42, .6):
            g.kotak("nasi", a + ay * q * q, -.25 * q - .62 + q * .12, z - .5 - 3.9 * q, .8, .1, .2)
    g.selesai()


def teropong(x, y):
    g = rakit.G(x, y, 0, 1.2, "occ", (.7, .5))
    g.tiang("beton3", 0, 0, 0, .7, .3), g.tiang("biru", 0, 0, .3, .24, 3), g.kotak("biru", 0, 0, 3.2, 1.5, 1.5, 1), g.tabung("logam", [(-.4, -.9, 3.7), (-.4, 1.1, 3.9)], .3, 10), g.tabung("logam", [(.4, -.9, 3.7), (.4, 1.1, 3.9)], .3, 10)
    g.selesai()


def huruf_foto(x, y):
    """huruf besar TOKYO untuk berfoto"""
    g = rakit.G(x, y, 0, 1, "occ", {"kotak": [11.6, 2]})
    g.kotak("beton2", 0, 1, 0, 18, 2.6, .5), g.tulis("TOKYO", 0, 1, 3.1, 5.6, "bajaoranye", 90, .5, .14)
    g.selesai()


def tokyotower():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("bajaoranye", "#ff6a2a" if m else "#ec4a1c", .5, .05, nyala=.3 if m else 0), bahan("bajaputih", "#ffd9b0" if m else "#fbf4ea", .5, .03, nyala=.3 if m else 0)
    bahan("bajatulis", "#d8431c", .6, 0), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6), bahan("langit", "#8fc8ee", .5, .06)
    t = Tanah("rumput")
    t.poli("beton", [(-5, -5), (105, -5), (105, 20.4), (-5, 20.4)]), t.poli("aspal", [(-4, 20), (104, 20), (104, 26), (-4, 26)]), kota.garis_putus(t, [(-2, 23), (102, 23)])
    t.poli("trotoar", [(-4, 26), (104, 26), (104, 28.5), (-4, 28.5)])
    t.poli("ubin", [(34, 46), (66, 46), (68, 70), (68, 86), (32, 86), (32, 70)])
    t.poli("ubin", [(-4, 77), (104, 77), (104, 86), (-4, 86)])
    t.poli("kerikil", [(5, 44), (29, 44), (29, 78), (5, 78)]), t.poli("ubin", [(14.5, 46), (19.5, 46), (19.5, 80), (14.5, 80)])
    t.poli("ubin", [(66, 60), (99, 60), (99, 78), (66, 78)])
    t.elips("beton", 50, 79, 9, 6), t.elips("ubin", 50, 79, 8, 5.2)
    t.poli("trotoar", [(-4, 86), (104, 86), (104, 92.5), (-4, 92.5)]), t.poli("aspal", [(-4, 92.5), (104, 92.5), (104, 104), (-4, 104)])
    kota.garis_putus(t, [(-2, 98), (102, 98)])
    for i in range(7):   # zebra cross
        t.poli("marka", [(46.2 + i * 1.2, 93.2), (46.9 + i * 1.2, 93.2), (46.9 + i * 1.2, 104), (46.2 + i * 1.2, 104)])
    t.bangun(4500)
    # gedung kota di belakang taman, dua baris
    for i, x in enumerate(np.arange(1, 101, 8.2)):
        teluk.menara(x, 9.5, 11, 6, (9, 12, 7.5, 10.5, 8.5, 11.5)[i % 6], ("beton2", "dindingputih", "langit", "krempucat", "beton3")[i % 5], 0)
    for x, j in ((39.5, "daun"), (45, "daun"), (55, "daun"), (60.5, "daun")):
        b.pohon(x, 19, j, 1.15)
    for x, w, h, mm, p in ((3, 10, 9, "dindingputih", 0), (10.5, 9, 12, "biru", 0), (18, 10, 8, "salem", 0), (25.5, 9, 11, "beton2", 2), (33, 9, 9, "krempucat", 0), (67, 9, 10, "beton2", 0), (74.5, 10, 12, "dindinggelap", 2), (82.5, 10, 8.4, "krem", 0), (90, 9, 11.4, "biru", 0), (97.5, 9, 9, "dindingputih", 0)):
        teluk.menara(x, 19, w, 6, h, mm, p)
    kota.SKALA = 1.1
    for x, y, c, yaw in ((12, 24.6, "tomat", 0), (30, 24.6, "kuningcat", 0), (78, 24.6, "biru", 180), (93, 24.6, "nasi", 0)):
        kota.mobil(x, y, c, yaw, .7)
    menara_tokyo(50, DASAR)
    # kuil Zojoji: gerbang merah, balai utama
    b.balai(17, 52, 24, 11, H=7, tiang="merah", papan="増上寺", s=1.02)
    b.gerbang(17, 73, 13, 8.4, merah=True, H=5, papan="三解脱門", s=1)
    for x in (11.5, 22.5):
        b.lentera(x, 61, 1.2)
    b.tembok(4, 74, 10, 74, 3), b.tembok(24, 74, 30, 74, 3)
    # warung & kafe di kanan
    kota.SKALA = 1.35
    kota.ruko(76, 57, 15, 2, "krem", (), "喫茶", "#d9822b"), kota.ruko(91.5, 57, 13, 2, "salem", (), "お土産", "#c8402f")
    kota.SKALA = 1.25
    b.kios(73, 74.5, "#ec7fae", "buah", s=1.25), b.kios(85, 74.5, "#c8402f", "sayur", s=1.25)
    b.nobori(79, 73, "#ec7fae", "クレープ"), b.nobori(91.2, 73, "#c8402f", "たい焼き")
    b.payung(94.5, 69), b.payung(68.8, 66.5)
    kota.mesin_minum(97.6, 62, "biru")
    koinobori(24.5, 38.5, 83.5), koinobori(61.5, 75.5, 83.5)
    huruf_foto(50, 81.5)
    teropong(36.5, 75), teropong(63.5, 75)
    kota.SKALA = 1.35
    kota.halte(18, 91, .8, tujuan="千駄木・羽田空港"), kota.sepeda(31, 91.4, "tomat"), kota.sepeda(34, 91.4, "biru"), kota.papan_lipat(41, 90, ("塔", "展"))
    kota.SKALA = 1.25
    kota.mobil(70, 97.2, "kuningcat", 0, 1), kota.mobil(88, 101.5, "nasi", 180, 1)
    kota.SKALA = 1.0
    for x, y, j, q in ((3, 34, "sakura", 1.3), (11, 33, "daun", 1.3), (24, 33, "sakura", 1.35), (32, 37, "daun", 1.25), (31, 50, "sakura", 1.2), (32, 62, "sakura", 1.15), (68, 37, "sakura", 1.3), (76, 34, "daun", 1.3), (85, 35, "sakura", 1.35), (95, 34, "daun", 1.3), (67.5, 50, "sakura", 1.2),
                       (3, 60, "sakura", 1.2), (4, 88, "sakura", 1.15), (80, 90.5, "sakura", 1.15), (96, 90, "sakura", 1.15)):
        b.pohon(x, y, j, q)
    b.matsu(7.5, 66, 1), b.matsu(27, 66, 1)
    for x, y in ((40, 71), (60, 71), (8, 84), (44.5, 90.5), (66, 90.5), (88, 90.5)):
        b.semak(x, y, 1.1, "azalea")
    for x, y in ((42.5, 84.5), (57.5, 84.5), (84, 84)):
        b.bangku(x, y, 0)
    kota.lampu_taman(((35, 68), (65, 68), (40, 86), (60, 86), (10, 90.5), (90, 86), (73, 90.5), (21.5, 80), (82, 66)))
    for x, y, z, p in ((17, 56, 7, 1500), (73, 76, 7, 900), (85, 76, 7, 900), (76, 61, 6, 900), (91, 61, 6, 900)):
        X, Y = rakit.dunia(x, y)
        rakit.LAMPU.append((X, Y, z, p, (1, .72, .42)))
