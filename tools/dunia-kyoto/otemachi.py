"""Otemachi / Tokyo Station: gedung bata merah Marunouchi berkubah dua, alun-alun depan stasiun, jalan Gyoko-dori berderet ginkgo menuju parit dan tembok batu istana berpinus, menara kaca Otemachi.

Kiri = utara (ke Shin-Ochanomizu), jalan utama di y 56-63 tembus dari tepi kiri ke tepi kanan. Tata letak dipadatkan, nama gedung rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import rakit
from rakit import G, Tanah, bahan, dunia, rng
from sendagi import ac, atap_datar, cakram, garis_putus, halte, lampu_taman, pohon_musim
from shibuya import bahan_neon, gedung_kota, pos_polisi, zebra


def putar(g, m, x, y, profil, n=8):
    """benda putar bersegi n dari profil [(z, r)]; satu sisi menghadap depan (-y)"""
    o = -math.pi / 2 - math.pi / n
    v = [(x + r * math.cos(o + 2 * math.pi * k / n), y + r * math.sin(o + 2 * math.pi * k / n), z) for z, r in profil for k in range(n)]
    f = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(profil) - 1) for k in range(n)]
    g.mesh(m, v, f + [tuple(range(n))[::-1], tuple(range((len(profil) - 1) * n, len(profil) * n))])


def jendela_bata(g, a, y, z, lebar=.9, nyala=.7, rot=0):
    g.kotak("putih", a, y, z - .2, lebar + .4, .12, 2.4, rot), g.kotak("terang" if rakit.MALAM and rng.random() < nyala else "kacatua", a, y - .06, z, lebar, .12, 2, rot)


def kubah(g, a, y, R, z0):
    """paviliun segi delapan berkubah di ujung gedung stasiun"""
    H = z0 + 3.2
    putar(g, "batumuda", a, y, [(.4, R + .2), (1.8, R + .2)])
    putar(g, "bata", a, y, [(1.8, R), (H, R)])
    for z in (4.6, 8.6, H - .1):
        putar(g, "putih", a, y, [(z, R + .15), (z + .4, R + .15)])
    ap = R * math.cos(math.pi / 8)
    for s in (-1, 0, 1):   # jendela di tiga sisi depan
        t = -math.pi / 2 + s * math.pi / 4
        for z in (5.6, 9.4, 12.6):
            jendela_bata(g, a + math.cos(t) * (ap + .02), y + math.sin(t) * (ap + .02), z, 1.2, rot=s * math.pi / 4)
    putar(g, "putih", a, y, [(H, R + .6), (H + .6, R + .6), (H + .6, R + .1)])
    profil = [(H + .6 + 6.4 * t, (R + .1) * math.cos(t * math.pi / 2) ** .75 + .5 * t) for t in np.linspace(0, 1, 9)]
    putar(g, "genterabu", a, y, profil)
    for k in range(8):   # rusuk kubah
        t = -math.pi / 2 - math.pi / 8 + k * math.pi / 4
        g.tabung("putih", [(a + math.cos(t) * (r + .05), y + math.sin(t) * (r + .05), z) for z, r in profil], .14, 5)
    for s in (-1, 0, 1):   # jendela atap kecil di kubah
        t = -math.pi / 2 + s * math.pi / 4
        r = (R + .1) * math.cos(.3 * math.pi / 2) ** .75 + .15
        g.kotak("putih", a + math.cos(t) * r, y + math.sin(t) * r, H + 2.2, 1.2, .5, 1.3, s * math.pi / 4)
    zt = H + 7
    putar(g, "putih", a, y, [(zt, 1), (zt + 1.3, 1), (zt + 1.3, 1.25), (zt + 1.6, 1.25)])
    g.tiang("emas", a, y, zt + 1.6, .5, .9, .1, 8), g.tiang("emas", a, y, zt + 2.5, .06, 1.1, n=5)


def stasiun_tokyo(cx, y, x0, x1):
    """gedung Marunouchi: bata merah tiga lantai, pita batu putih, atap batu tulis, paviliun kubah di kedua ujung"""
    g = G(cx, y)
    w = dunia(x1, y)[0] - dunia(x0, y)[0]
    d, H, R = 11, 12.6, 5.6
    ak = w / 2 - R - .4   # sumbu kubah
    g.kotak("batumuda", 0, d / 2, 0, w + 1, d + 1, .4)
    g.kotak("bata", 0, d / 2, .4, w, d, H)
    g.kotak("batumuda", 0, d / 2, .4, w + .2, d + .2, 1.4)
    for z in (4.6, 8.6):
        g.kotak("putih", 0, d / 2, z, w + .24, d + .24, .35)
    g.kotak("putih", 0, d / 2, H, w + .5, d + .5, .55)
    tengah = [(0, 7.5), (-w / 4, 3.6), (w / 4, 3.6), (-ak, R + .6), (ak, R + .6)]
    n = int(w / 2.3)
    for j in range(n):
        a = -w / 2 + (j + .5) * w / n
        if any(abs(a - p) < q for p, q in tengah):
            continue
        for z in (2.2, 5.6, 9.4):
            jendela_bata(g, a, -.04, z)
        if j % 3 == 0:
            g.kotak("putih", a + w / n / 2, -.06, 1.8, .45, .14, H - 1.8)
    g.atap("limas", w - 2 * R, d + .8, 3.4, H + .5, y=d / 2, m="gentergelap", rusuk=0, naik=0, lekuk=0, nok="genterabu", tebal=.4)
    # paviliun tengah (pintu kehormatan) dan dua paviliun kecil
    for p, lw, hh, dd in ((0, 13, H + 2.6, 2), (-w / 4, 6.4, H + 1.4, 1), (w / 4, 6.4, H + 1.4, 1)):
        g.kotak("bata", p, d / 2 - dd / 2, .4, lw, d + dd, hh)
        g.kotak("batumuda", p, d / 2 - dd / 2, .4, lw + .2, d + dd + .2, 1.6)
        for z in (4.6, 8.6, hh):
            g.kotak("putih", p, d / 2 - dd / 2, z, lw + .3, d + dd + .3, .4 if z < hh else .6)
        for k in (-1, 0, 1):
            if lw > 8 or k == 0:
                for z in (5.6, 9.4):
                    jendela_bata(g, p + k * 3.4, -dd - .04, z, 1.2)
        g.atap("limas", lw + .8, min(lw, d + dd) + .4, 4.6 if lw > 8 else 3.6, hh + .5, x=p, y=d / 2 - dd / 2, m="gentergelap", rusuk=0, naik=0, lekuk=.2, nok="genterabu", tebal=.4)
        g.tiang("emas", p, d / 2 - dd / 2, hh + (5.6 if lw > 8 else 4.6), .12, 1.2, n=6)
    for k in (-3.6, 0, 3.6):   # tiga lengkung pintu tengah
        g.kotak("putih", k, -2.05, 1.4, 2.8, .14, 3.4), g.kotak("terang", k, -2.12, 1.5, 2.1, .12, 3), g.tiang("putih", k, -2.1, 4.6, 1.4, .14, n=12)
    g.kotak("hitam", 0, -2.2, H - .4, 9, .3, 2.2), g.tulis("東京駅", 0, -2.4, H + .7, 1.6, "emas", gemuk=.02)
    # kubah utara (kiri) dan selatan (kanan) dengan pintu masuk
    for s, teks in ((-1, "丸の内北口"), (1, "丸の内南口")):
        a, yy = s * ak, d / 2 - 1.2
        kubah(g, a, yy, R, H)
        fy = yy - R * math.cos(math.pi / 8) - .05
        g.kotak("dakterang", a, fy - 1.6, 4.4, 6.4, 3.4, .35), g.kotak("logam", a - 2.9, fy - 3.1, .4, .2, .2, 4), g.kotak("logam", a + 2.9, fy - 3.1, .4, .2, .2, 4)
        g.kotak("terang", a, fy - .1, .5, 3.4, .14, 3.4)
        g.kotak("birutua", a, fy - 3.3, 4.75, 6.4, .2, 1.1), g.tulis(teks, a, fy - 3.45, 5.3, .78, "nputih")
    g.selesai()
    X, Y = dunia(cx, y)
    for a, z, p in ((-ak, 9, 2600), (ak, 9, 2600), (0, 8, 2200), (-w / 4, 6, 1300), (w / 4, 6, 1300), (-ak, 3.5, 900), (ak, 3.5, 900)):
        rakit.LAMPU.append((X + a, Y - 9, z, p, (1, .66, .38)))
    return w


def menara_kaca(x, y, w, d, h, nama=None, podium="batumuda", kaca="kacabiru"):
    """gedung kantor: kaki batu setinggi garis lama Marunouchi, badan kaca mundur di atasnya"""
    g = G(x, y)
    P = 7
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .3), g.kotak(podium, 0, d / 2, .3, w, d, P)
    g.kotak("terang", 0, -.03, .5, w - 1.2, .2, 3)
    for a in np.linspace(-w / 2 + .6, w / 2 - .6, max(3, round(w / 2.4))):
        g.kotak("logam", a, -.14, .3, .2, .2, 3.4)
    for z in (4.2, 5.6):
        g.kotak("kacatua", 0, -.02, z, w - 1, .14, .9)
    if nama:
        g.kotak("karet", 0, -.25, 3.55, min(w - 1, len(nama) * 1.15 + 1.2), .3, 1.25), g.tulis(nama, 0, -.44, 4.18, .9, "nputih")
    g.kotak(kaca, 0, d / 2 + .8, P, w - 1.6, d - 1.6, h - P)
    for z in np.arange(P + 2.4, h, 2.4):
        g.kotak("dakterang", 0, d / 2 + .8, z, w - 1.5, d - 1.5, .22)
        for a in np.linspace(-w / 2 + 1.6, w / 2 - 1.6, max(3, round(w / 2.2))):
            if rng.random() < (.45 if rakit.MALAM else .06):
                g.kotak("terang", a, .72, z - 1.9, 1.5, .14, 1.6)
    for a in np.linspace(-w / 2 + .8, w / 2 - .8, max(4, round(w / 1.6))):
        g.kotak("logam", a, .74, P, .12, .14, h - P)
    g.kotak("logam", 0, d / 2 + .8, h, w - 1.2, d - 1.2, .6), g.kotak("dakabu", 0, d / 2 + 1.4, h + .6, w * .5, d * .5, 1.4)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 3, 4, 500, (1, .72, .45)))


def ishigaki(x0, x1, y, h=3.2):
    """tembok batu istana miring dari air parit, rumput dan dinding putih di atasnya"""
    (A, Y), (B, _) = dunia(x0, y), dunia(x1, y)
    g = G((x0 + x1) / 2, y)
    L = B - A
    v = [(-L / 2, -2.2, -1), (L / 2, -2.2, -1), (L / 2, 0, h), (-L / 2, 0, h), (-L / 2, 2, -1), (L / 2, 2, -1), (L / 2, 2, h), (-L / 2, 2, h)]
    g.mesh("batu", v, [(0, 1, 2, 3), (3, 2, 6, 7), (1, 5, 6, 2), (4, 0, 3, 7)])
    for z in np.arange(-.3, h - .2, 1.05):   # lapis batu: garis datar dan sambungan acak
        q = -2.2 * (1 - (z + 1) / (h + 1)) - .03
        g.kotak("batugelap", 0, q, z, L, .06, .07)
        a = -L / 2 + rng.uniform(0, 1.5)
        while a < L / 2:
            g.kotak("batugelap", a, q - .01, z, .07, .06, .95)
            a += rng.uniform(1.2, 2.8)
    g.kotak("rumput", 0, 1, h, L, 2.2, .3)
    g.selesai()


def yagura(x, y, s=1):
    """menara jaga putih bertingkat tiga di sudut istana"""
    g = G(x, y, 0, s)
    g.kotak("batu", 0, 3, 0, 12, 8, 1.4)
    for i, (w, d, h) in enumerate(((10, 7, 4), (7.4, 5.4, 3.2), (5, 4, 2.8))):
        z = 1.4 + sum(q[2] + 1.2 for q in ((10, 7, 4), (7.4, 5.4, 3.2), (5, 4, 2.8))[:i])
        g.kotak("plester", 0, 3, z, w, d, h)
        for a in np.linspace(-w / 2 + 1.2, w / 2 - 1.2, 3):
            g.kotak("hitam", a, 3 - d / 2 - .05, z + h * .45, .9, .12, h * .35)
        g.atap("irimoya", w + 2.4, d + 2.2, 1.6 if i < 2 else 2.6, z + h, y=3, naik=.6, lekuk=.5)
    g.selesai()


def pintu_metro(x, y):
    """tangga turun kereta bawah tanah Otemachi, tanda jalur hijau C"""
    g = G(x, y, 0, 1, "occ", (4.2, 2.4))
    w, d = 11, 8.5
    g.kotak("batumuda", 0, d / 2, 0, w, d, .3)
    for a in (-w / 2, w / 2):
        g.kotak("dindingputih", a, d / 2, .3, .7, d, 2)
        for q in (.3, d - .3):
            g.kotak("logam", a, q, .3, .35, .35, 6.4)
    g.kotak("dindingputih", 0, d - .2, .3, w, .4, 6)
    for i in range(9):
        g.kotak("batu" if i < 3 else "batugelap" if i < 6 else "karet", 0, .8 + i * .72, .32, w - 1.4, .7, .2)
        g.kotak("kuningcat", 0, .47 + i * .72, .5, w - 1.4, .1, .06)
    g.kotak("kacabening", 0, d / 2, 6.5, w + .8, d, .25), g.kotak("logam", 0, d / 2, 6.7, w + 1, d + .2, .2)
    g.kotak("putih", 0, -.1, 5.9, w + 1, .4, 1.8)
    g.tulis("大手町駅", -1.3, -.4, 6.8, 1.3, "karet")
    cakram(g, "hijautoko", 4.2, -.4, 6.8, .78, .1, 20), g.tulis("C", 4.2, -.55, 6.8, .9, "putih")
    g.kotak("tanda", -w / 2 - .9, -.3, .3, 1.3, .3, 3.4), cakram(g, "hijautoko", -w / 2 - .9, -.5, 3.1, .5, .06, 16)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 2, 6, 700, (1, .78, .55)))


def air_mancur(x, y):
    """kolam air mancur bundar di plaza selatan"""
    g = G(x, y, 0, 1, "occ", (5.6, 3))
    R, Rx = dunia(x, y - 3.6)[1] - dunia(x, y)[1], dunia(x + 6, y)[0] - dunia(x, y)[0]
    g.tabung("batumuda", [(math.cos(t) * Rx, math.sin(t) * R, -.1) for t in np.linspace(0, 2 * math.pi, 41)], .45, 6)
    g.tiang("batumuda", 0, 0, -.8, 1.2, 1.8, .9, 16), g.tiang("batumuda", 0, 0, 1, 2.4, .35, 2.8, 20), g.tiang("air", 0, 0, 1.2, 2.5, .1, n=20)
    g.tiang("batumuda", 0, 0, 1.3, .35, 1.6, n=8), g.tiang("batumuda", 0, 0, 2.8, 1.1, .3, 1.3, 14)
    for k in range(8):   # pancaran air
        t = k * math.pi / 4
        g.tabung("kacabening", [(math.cos(t) * a * 2.6, math.sin(t) * a * 2.6, 3.2 + 2.6 * a - 3.4 * a * a) for a in np.linspace(0, 1, 7)], .12, 5)
    g.tabung("kacabening", [(0, 0, 3), (0, 0, 5.6)], [.2, .08], 6)
    g.selesai()


def otemachi():
    bahan_neon()
    m = rakit.MALAM
    bahan("bata", "#b0533b", .8, .12), bahan("genterabu", "#5f6670", .5, .08, logam=.2), bahan("gentergelap", "#454b55", .6, .1)
    bahan("kacabiru", "#7aa7c4" if not m else "#33506b", .1, .06, logam=.2)
    ginkgo = "daunm" if rakit.MUSIM == "semi" else pohon_musim("ginkgo")
    t = Tanah("rumput")
    t.poli("beton", [(46, -5), (105, -5), (105, 30), (46, 30)])
    t.poli("air", [(-5, 17.5), (44, 17.5), (47, 20), (47.5, 27), (44, 29.5), (-5, 29.5)])
    t.jalan("kerikil", [(-4, 33), (20, 33), (44, 32.5), (49, 30)], 3)
    t.poli("ubin", [(48, 33), (105, 33), (105, 56), (48, 56)])
    for x0, x1 in ((58, 67), (83, 92)):
        t.poli("ubin", [(x0, 44), (x1, 44), (x1, 51), (x0, 51)], 0)   # hapus ubin: rumput dasar tampak
    t.jalan("ubin", [(55, 50), (40, 42), (22, 33.5)], 9)
    t.jalan("batu", [(54, 49.5), (40, 42), (24, 34)], 2.6)
    t.poli("trotoar", [(-5, 54.5), (105, 54.5), (105, 57.5), (-5, 57.5)])
    t.poli("aspal", [(-5, 57.5), (105, 57.5), (105, 63.5), (-5, 63.5)])
    t.poli("trotoar", [(-5, 63.5), (105, 63.5), (105, 105), (-5, 105)])
    t.poli("trotoar", [(36, 72), (66, 72), (66, 89), (36, 89)], 0), t.poli("ubin", [(36, 72), (66, 72), (66, 89), (36, 89)])
    t.elips("air", 51, 80.5, 6, 3.6)
    garis_putus(t, [(-3, 60.5), (103, 60.5)])
    zebra(t, (26, 57.2), (26, 63.8), 4), zebra(t, (74, 57.2), (74, 63.8), 4)
    t.bangun(2500)

    # istana di seberang parit: hutan, tembok batu, menara jaga
    for x, y, s in ((3, 6, 1), (10, 3, 1.1), (30, 4, 1.1), (37, 9, 1), (43, 4, 1), (5, 13, .9), (40, 14, .9), (14, 11, .9)):
        b.matsu(x, y, s)
    b.pohon(34, 13, pohon_musim("daun"), .9), b.pohon(24, 2, pohon_musim("daun"), 1)
    yagura(22, 12.5, .95)
    ishigaki(-5, 46, 17.6)
    # tepi parit: pinus hitam Kokyo Gaien dan sakura
    for x, y, s in ((3, 37.5, .95), (12, 36, 1), (33, 37.5, .9), (40, 36, .95), (6, 30.5, .75), (17, 30.5, .8), (31, 30.5, .75), (44, 33.5, .8)):
        b.matsu(x, y, s)
    b.pohon(23, 30, pohon_musim("sakura"), .8)
    # Gyoko-dori: dua deret ginkgo
    for k in range(6):
        u = k / 5
        x, y = 51 - u * 25, 46.6 - u * 11.6
        b.pohon(x - 1.6, y - 4.2, ginkgo, .62), b.pohon(x + 1.4, y + 4.2, ginkgo, .62)
    lampu_taman([(50, 40.5), (37, 34.6), (44, 48), (31, 42.5)])

    # gedung kaca Marunouchi di belakang stasiun
    for x, y, w, h, nm, kc in ((53, 12, 14, 40, None, "kacabiru"), (68, 6, 16, 46, None, "kacatua"), (84, 9, 15, 42, None, "kacabiru"), (98, 16, 12, 34, None, "kacatua")):
        menara_kaca(x, y, w, 10, h, nm, kaca=kc)
    # menara kantor Otemachi di kiri jalan
    menara_kaca(8, 51.5, 18, 10, 22, "シロセ大手町タワー", kaca="kacatua")
    stasiun_tokyo(75, 37.5, 52, 98)
    # alun-alun Marunouchi
    for x in (62.5, 87.5):
        for y in (45, 50):
            b.semak(x - 4.5, y, .8), b.semak(x + 4.5, y, .8)
    for x in (54, 96):
        b.pohon(x, 53, pohon_musim("daun"), .7)
    lampu_taman([(69, 45), (81, 45), (69, 53), (81, 53), (53, 44), (97, 44)])
    for x in (63, 87):
        b.bangku(x, 53.2)
    pos_polisi(44, 52.5)

    # selatan jalan: pintu metro, halte, gedung rendah
    pintu_metro(20, 69)
    halte(56, 68.5, .8, tujuan="東京駅丸の内")
    g = G(89, 70)
    w, d = 20, 10
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("dindingputih", 0, d / 2, .3, w, d, 9.5)
    g.kotak("kacabiru", 0, -.04, 4.4, w - 1, .14, 4.6)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 9):
        g.kotak("logam", a, -.14, .3, .16, .16, 9)
    g.kotak("terang", 0, -.04, .5, w - 1, .16, 3.2), g.kotak("hijautoko", 0, -.3, 3.6, w + .3, .5, 1), g.tulis("シロセテラス", 0, -.6, 4.1, .8, "nputih")
    atap_datar(g, w, d, 9.8)
    for a in (-6, 0, 6):
        ac(g, a, 6, 10.1)
    g.selesai()
    for x, y in ((6, 70), (34, 69), (38, 88), (64, 88), (71, 72)):
        b.pohon(x, y, pohon_musim("sakura" if x < 50 else "daun"), .72)
    for x, y in ((38, 75), (64, 75), (30, 93), (60, 94), (82, 93)):
        b.semak(x, y, .85, "azalea")
    for x in (41, 61):
        b.bangku(x, 84, 0)
    air_mancur(51, 80.5)
    # deret toko rendah Marunouchi di tepi bawah
    for x, w, dd, gy, nm in ((9, 16, "bata", "kotak", ("丸の内カフェ", "hijautoko", "nputih")), (26, 13, "krempucat", "kaca", ("書店", "birutua", "nputih")),
                             (77, 14, "krempucat", "kotak", ("パン屋", "merahtoko", "nputih")), (93, 15, "bata", "kaca", ("レストラン", "gelapkayu", "nkuning"))):
        gedung_kota(x, 88.5, w, 9, 3, dd, gy, nm)
    lampu_taman([(12, 66), (40, 66), (72, 66), (100, 66), (2, 66), (86, 66)])
    for x, y, p in ((51, 84, 1100), (20, 80, 600)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y, 6, p, (1, .72, .45)))
