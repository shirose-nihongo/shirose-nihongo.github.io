"""Istana Osaka (大阪城): menara utama putih beratap hijau tembaga berhias emas di atas alas batu tinggi, alun-alun Honmaru dengan kios oleh-oleh,
tembok batu raksasa di tepi parit dalam, jembatan tanah dan gerbang Sakuramon (桜門) dengan batu raksasa Takoishi, taman sakura di kiri dan kebun plum (梅林) di kanan,
gedung Osaka Business Park di kejauhan kanan atas. Halte bus di (17, 91).

Denah dipadatkan: atas = utara. Parit dalam mendatar di y 59.5-68; gerbang Sakuramon di x 50 (aslinya di sisi selatan Honmaru, jadi arah datangnya cocok).
Semua kios dan papan rancangan sendiri, nama usaha rekaan."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, rng

PU, PS = 59.5, 68     # tepi utara dan selatan parit (persen y)
HW = 6.5              # tinggi tembok batu Honmaru
GX = (44.5, 55.5)     # celah tembok untuk jembatan & gerbang


def lampu(x, y, z, daya, warna=(1, .72, .45)):
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y, z, daya, warna))


def ume(x, y, s=.62, putih=False):
    b.pohon(x, y, "umeputih" if putih else "umemerah", s)


# ------------------------------------------------------------ menara utama
def susun_batu(g, w0, d0, w1, d1, h, y0=0, lapis=1.0):
    """alas batu berbentuk limas terpancung, muka depan bergaris susunan batu"""
    c = y0 + d0 / 2
    v = [(-w0 / 2, c - d0 / 2, 0), (w0 / 2, c - d0 / 2, 0), (w0 / 2, c + d0 / 2, 0), (-w0 / 2, c + d0 / 2, 0),
         (-w1 / 2, c - d1 / 2, h), (w1 / 2, c - d1 / 2, h), (w1 / 2, c + d1 / 2, h), (-w1 / 2, c + d1 / 2, h)]
    g.mesh("batu", v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    for z in np.arange(lapis * .6, h - .2, lapis):
        t = z / h
        w, q = w0 + (w1 - w0) * t, c - (d0 + (d1 - d0) * t) / 2 - .04
        g.kotak("batugelap", 0, q, z, w, .06, .08)
        a = -w / 2 + rng.uniform(0, 1.2)
        while a < w / 2 - .5:
            g.kotak("batugelap", a, q, z, .08, .06, lapis * .92)
            a += rng.uniform(1.4, 3)


def tenshu(x, y, s=.8):
    g = rakit.G(x, y, 0, s)
    W0, D0, HB = 34, 26, 7.5
    susun_batu(g, W0, D0, 29.5, 21.5, HB, lapis=1.1)
    c = D0 / 2
    tingkat = ((26, 19, 5.6), (22.5, 16, 4.2), (19, 13.5, 4), (15.5, 11, 3.8), (12, 8.6, 4.2))
    z = HB
    for i, (w, d, h) in enumerate(tingkat):
        atas = i == len(tingkat) - 1
        g.kotak("hitam" if atas else "plester", 0, c, z, w, d, h)
        # jendela berkisi
        n = max(3, int(w / 2.6))
        for a in np.linspace(-w / 2 + 1.6, w / 2 - 1.6, n):
            g.kotak("emas" if atas else "kayutua", a, c - d / 2 - .06, z + h * .38, 1.1, .12, h * .34)
        if atas:   # relief harimau & bangau emas: bidang emas di antara jendela
            for a in np.linspace(-w / 2 + .9, w / 2 - .9, n + 1):
                g.kotak("emas", a, c - d / 2 - .08, z + h * .1, .5, .1, h * .8)
            g.kotak("emas", 0, c - d / 2 - .1, z + h - .5, w, .12, .3)
        else:
            g.kotak("hitam", 0, c - d / 2 - .03, z, w + .02, .1, .55)
        R = 2.7 if not atas else 3.8
        g.atap("irimoya" if atas or i == 0 else "limas", w + 4.4, d + 4.4, R, z + h, y=c, m="atapdo", nok="atapdo2", naik=1.1, rusuk=.7, lekuk=.5, tebal=.4)
        g.kotak("emas", 0, c - d / 2 - 2.15, z + h - .28, w + 3.6, .14, .22)   # lis emas di tepi atap
        if not atas and i % 2 == 0:   # chidori-hafu: pelana segitiga menghadap depan dengan hiasan emas
            g.atap("pelana", w * .4, 5.4, 2.3, z + h + .5, y=c - d / 2 - 1.4, m="atapdo", nok="atapdo2", naik=.15, putar=True, lekuk=.3, tebal=.35)
            g.mesh("plester", [(-w * .2 + .4, c - d / 2 - 3.2, z + h + .6), (w * .2 - .4, c - d / 2 - 3.2, z + h + .6), (0, c - d / 2 - 3.2, z + h + 2.6)], [(0, 1, 2), (2, 1, 0)])
            g.gumpal("emas", 0, c - d / 2 - 3.3, z + h + 1.5, .5, 1, 0, 8)
        elif not atas:   # karahafu kecil
            g.kotak("emas", 0, c - d / 2 - 2.3, z + h + .2, 3, .2, .35)
        z += h + R * .55
    # shachihoko emas di ujung bubungan teratas
    w, d = tingkat[-1][0] + 4.4, tingkat[-1][1] + 4.4
    u = w / 2 - .42 * d / 2
    zt = z - 3.8 * .55 + 3.8 + .5
    for a in (-u, u):
        g.tabung("emas", [(a, c, zt), (a * 1.02, c, zt + .8), (a * 1.08, c, zt + 1.6), (a * 1.12, c, zt + 2.1)], [.45, .55, .4, .2], 8)
        g.mesh("emas", [(a * 1.1, c, zt + 1.9), (a * 1.25, c - .3, zt + 2.6), (a * 1.25, c + .3, zt + 2.6)], [(0, 1, 2), (2, 1, 0)])
    g.selesai()
    X, Y = dunia(x, y)
    for zz, p in ((8, 4200), (16, 3800), (24, 3000), (32, 2200)):   # sorotan malam
        rakit.LAMPU.append((X, Y - 10, zz * s, p, (1, .93, .82)))
    return g


# ------------------------------------------------------------ tembok, parit, gerbang
def ishigaki(x0, x1, y, h, arah=1, rumput=True):
    """tembok batu miring dari air parit; arah 1 = muka menghadap selatan (kamera)"""
    (A, Y), (B, _) = dunia(x0, y), dunia(x1, y)
    g = rakit.G((x0 + x1) / 2, y)
    L, D = B - A, 3.2
    prof = [(-D * (1 - t) ** 1.6, -1.6 + (h + 1.6) * t) for t in np.linspace(0, 1, 7)]   # lengkung musha-gaeshi
    v, f = [], []
    for k, (q, z) in enumerate(prof):
        v += [(-L / 2, q * arah, z), (L / 2, q * arah, z)]
        if k:
            f.append(((k - 1) * 2, (k - 1) * 2 + 1, k * 2 + 1, k * 2)[::arah])
    n = len(v)
    v += [(-L / 2, 2 * arah, h), (L / 2, 2 * arah, h), (-L / 2, 2 * arah, -1.6), (L / 2, 2 * arah, -1.6)]
    f += [(n - 2, n - 1, n + 1, n), (n, n + 1, n + 3, n + 2)]
    g.mesh("batu", v, f)
    for k in range(1, len(prof)):   # garis susunan batu
        q, z = prof[k - 1]
        q2, z2 = prof[k]
        for t in (.33, .66):
            qq, zz = q + (q2 - q) * t, z + (z2 - z) * t
            g.kotak("batugelap", 0, qq * arah - .04 * arah, zz, L, .06, .08)
            a = -L / 2 + rng.uniform(0, 1.5)
            while a < L / 2:
                g.kotak("batugelap", a, qq * arah - .05 * arah, zz - (h + 1.6) / 18, .08, .06, (h + 1.6) / 9 * .9)
                a += rng.uniform(1.4, 3.2)
    if rumput:
        g.kotak("rumput", 0, arah * 1, h, L, 2.2, .3)
    g.selesai()
    return g


def yagura(x, y, z, s=1.):
    """menara jaga putih bertingkat dua di atas tembok"""
    g = rakit.G(x, y, 0, s, z=z)
    for i, (w, d, h) in enumerate(((11, 7, 4), (7.5, 5.2, 3.2))):
        zz = i * 5.6
        g.kotak("plester", 0, 3, zz, w, d, h), g.kotak("hitam", 0, 3 - d / 2 - .03, zz, w, .1, .5)
        for a in np.linspace(-w / 2 + 1.4, w / 2 - 1.4, 3):
            g.kotak("kayutua", a, 3 - d / 2 - .06, zz + h * .45, .9, .12, h * .32)
        g.atap("irimoya", w + 2.6, d + 2.4, 1.6 if i == 0 else 2.6, zz + h, y=3, m="genteng", naik=.6, lekuk=.5, tebal=.35)
    g.selesai()


def jembatan_tanah(y0, y1):
    """jembatan tanah berdinding batu melintasi parit ke Sakuramon"""
    g = rakit.G(50, y0, kelas="lantai")
    L = dunia(50, y1)[1] - dunia(50, y0)[1]
    W = dunia(GX[1] - .6, y0)[0] - dunia(GX[0] + .6, y0)[0]
    g.kotak("kerikilb", 0, L / 2, -2.2, W, L, 2.5)
    for a in (-1, 1):
        g.kotak("batu", a * (W / 2 + .3), L / 2, -2.4, .7, L, 2.9)
        g.kotak("batumuda", a * (W / 2 + .3), L / 2, .5, .9, L, .5)
    g.selesai()


def takoishi(x, y):
    """batu raksasa Takoishi di balik gerbang"""
    g = rakit.G(x, y, 0, 1.35, "solid")
    v = [(-6, 0, 0), (6.3, 0, 0), (6, 0, 4.6), (2, 0, 5.6), (-3, 0, 5.3), (-6.2, 0, 4.2)]
    g.mesh("batutako", [(a, q, z) for q in (-.6, .6) for a, _, z in v], [tuple(range(6))[::-1], tuple(range(6, 12))] + [(i, (i + 1) % 6, (i + 1) % 6 + 6, i + 6) for i in range(6)])
    for k in range(5):
        a = -5 + k * 2.4
        g.kotak("batugelap", a, -.64, .3, .08, .05, 4.6 - abs(a) * .1)
    g.selesai()
    g = rakit.G(x + 8.6, y + .4, kelas="occ", jari=(.6, .3))
    for a in (-1, 1):
        g.tiang("kayutua", a, 0, 0, .12, 2.6)
    g.kotak("kayumuda", 0, -.1, 1.6, 3, .15, 1.2), g.tulis("蛸石", 0, -.2, 2.2, .75, "hitam", tebal=.02)
    g.selesai()


def papan_kayu(x, y, teks, s=1.):
    g = rakit.G(x, y, 0, s, "occ", (1.2 * s, .4))
    for a in (-1.6, 1.6):
        g.tiang("kayutua", a, 0, 0, .16, 3.6)
    L = len(teks) * 1.3 + 1
    g.kotak("kayumuda", 0, -.1, 2, L, .2, 1.7), g.kotak("kayutua", 0, -.1, 3.6, L + .5, .5, .25)
    g.tulis(teks, 0, -.25, 2.85, 1.1, "hitam", tebal=.02)
    g.selesai()


def osakajo():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("atapdo", "#6fae96", .55, .12, .5), bahan("atapdo2", "#4f8f78", .5, .1)
    bahan("plester", "#fbf8f0" if not m else "#fff4e4", .85, .04, nyala=.6 if m else 0), bahan("emas", "#f0c246", .3, .08, nyala=.7 if m else 0)
    bahan("umemerah", "#ee7fa6", .9, .16, .5), bahan("umeputih", "#fbeef2", .9, .1, .5), bahan("batutako", "#a8a49a", .95, .25, .6), bahan("kerikilb", "#d9cfbc", .95, .15, .6)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04)
    t = Tanah("rumput")
    t.poli("kerikil", [(18, 30), (82, 30), (82, 53), (18, 53)])
    t.poli("kerikil", [(GX[0], 50), (GX[1], 50), (GX[1], PU + 1), (GX[0], PU + 1)])
    t.poli("air", [(-5, PU), (105, PU), (105, PS), (-5, PS)])
    t.poli("tanah", [(GX[0], PS - 1), (GX[1], PS - 1), (GX[1], 88), (GX[0], 88)])
    t.jalan("tanah", [(4, 88), (20, 82), (35, 77), (45, 76)], 3.2), t.jalan("tanah", [(96, 88), (80, 82), (65, 77), (55, 76)], 3.2)
    t.poli("trotoar", [(-5, 87.5), (105, 87.5), (105, 94), (-5, 94)]), t.poli("aspal", [(-5, 94), (105, 94), (105, 105), (-5, 105)])
    kota.garis_putus(t, [(-4, 99.5), (104, 99.5)])
    t.bangun(4000)

    # gedung Osaka Business Park di kejauhan kanan atas
    for x, h, mm in ((80, 20, "kacakota"), (88, 26, "beton2"), (96, 18, "kacakota"), (4, 12, "beton2")):
        teluk.menara(x, 6, 9, 7, h, mm, 2 if h > 20 else 0)
    for x, y in ((8, 14), (16, 9), (26, 12), (72, 13), (64, 10), (36, 9), (99, 20)):
        b.pohon(x, y, "daun", 1.05)
    # menara utama
    tenshu(50, 41, .86)
    # alun-alun Honmaru: kios oleh-oleh, pohon
    b.kios(19, 47, "#c8402f", "buah", s=1.15), b.kios(73, 47, "#2c5aa0", "kain", s=1.15)
    b.nobori(24.5, 46, "#c8402f", "お土産"), b.nobori(67.5, 46, "#2c5aa0", "大阪城"), b.nobori(13.5, 46, "#2f8f45", "抹茶")
    b.machiya(87, 44, 15, 9, "#2f5d50", "土産", "お土産", lantai=1, s=.95)
    b.payung(43, 47), b.payung(62, 49)
    for x, y, j in ((9, 33, "sakura"), (21, 27, "sakura"), (79, 27, "sakura"), (92, 32, "sakura"), (5, 47, "daun"), (14, 41, "sakura"), (95, 47, "daun")):
        b.pohon(x, y, kota.pohon_musim(j), 1.05)
    b.matsu(36, 33, .95), b.matsu(64, 33, .95)
    for x in (40, 60):
        b.lentera(x, 44, 1.1)
    # tembok batu Honmaru, gerbang Sakuramon, menara jaga
    ishigaki(-4, GX[0], PU, HW), ishigaki(GX[1], 104, PU, HW)
    for x0, x1 in ((-4, GX[0] - .4), (GX[1] + .4, 104)):   # tembok rendah tepi selatan parit, muka ke parit (utara)
        ishigaki(x0, x1, PS + 1.6, 1.4, -1, False)
    jembatan_tanah(PS + 1.2, PU - 1.5)
    b.gerbang(50, 54, 12, 7, H=3.6, papan="桜門", s=.86)
    yagura(12, PU - .6, HW), yagura(88, PU - .6, HW)
    takoishi(34, 50.5)
    # taman selatan: sakura di kiri, kebun plum di kanan
    for x, y in ((6, 73), (17, 71.5), (29, 72.5), (39, 73), (10, 83), (25, 85), (36, 84.5)):
        b.pohon(x, y, kota.pohon_musim("sakura"), rng.uniform(.95, 1.1))
    for x, y, p in ((62, 73, 0), (71, 72, 1), (80, 73, 0), (89, 72, 1), (97, 74, 0), (66, 83, 1), (75, 82, 0), (84, 84, 1), (93, 82.5, 0)):
        ume(x, y, .62, p)
    papan_kayu(60, 79, "梅林"), papan_kayu(40, 79, "西の丸庭園")
    for x, y in ((20, 78), (80, 78), (8, 90), (60, 90.5)):
        b.bangku(x, y)
    kota.SKALA = 1.15
    kota.halte(17, 91.5, .8, tujuan="大阪城公園駅・森ノ宮")
    kota.mesin_minum(96, 90, "tomat")
    kota.SKALA = 1.0
    kota.lampu_taman(((42, 86.5), (58, 86.5), (30, 89), (75, 89), (42, 72), (58, 72), (43, 51), (60, 50)))
    for x, y, z, p in ((19, 50, 6, 900), (73, 50, 6, 900), (87, 48, 5, 800), (50, 56, 7, 1400), (12, 57, HW + 4, 700), (88, 57, HW + 4, 700)):
        lampu(x, y, z, p)
