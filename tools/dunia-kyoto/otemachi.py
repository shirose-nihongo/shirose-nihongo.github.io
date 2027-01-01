"""Otemachi / Tokyo Station (東京駅・丸の内), letaknya mengikuti denah asli (c) OpenStreetMap contributors, dilihat dari sisi istana (atas gambar = timur, kiri = utara):
stasiun bata merah berkubah dua dengan shinkansen di belakangnya, alun-alun Marunouchi, dua gedung Marunouchi mengapit jalan Gyoko-dori berginkgo yang lurus ke arah istana,
jalan Hibiya-dori, lalu parit: Jembatan dan Taman Air Mancur Wadakura serta menara Tatsumi di kiri, parit Babasaki dan jembatan batu Nijubashi di kanan.

Dipadatkan (Nijubashi aslinya 500 m lebih ke barat daya); nama gedung dan toko rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import rakit
from rakit import G, Tanah, bahan, dunia, persen, rng
import sendagi as kota
from sendagi import ac, atap_datar, cakram, garis_putus, halte, lampu_taman, pohon_musim
from shibuya import bahan_neon, gedung_kota, pos_polisi, zebra


def W(X, Y):
    """titik dunia -> persen"""
    return persen((X, Y, 0))[:2]


def cahaya(X, Y, z, daya, warna=(1, .72, .45)):
    rakit.LAMPU.append((X, Y, z, daya, warna))


def atap_batu(g, w, d, h, z, x=0, y=0, puncak=.45):
    """atap batu tulis gaya Eropa: bidang miring lurus, puncak datar berpagar tipis"""
    a, c = w / 2, d / 2
    p, q = a - c * (1 - puncak), c * puncak
    v = [(x + i, y + j, z) for i, j in ((-a, -c), (a, -c), (a, c), (-a, c))] + [(x + i, y + j, z + h) for i, j in ((-p, -q), (p, -q), (p, q), (-p, q))]
    g.mesh("gentergelap", v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)])
    g.kotak("genterabu", x, y, z + h, 2 * p + .3, 2 * q + .3, .35)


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
    atap_batu(g, w - 2 * R, d + .8, 3.6, H + .5, y=d / 2)
    for j in range(12):   # jendela atap
        a = (j - 5.5) * (w - 4 * R) / 12
        if abs(a) > 8 and abs(abs(a) - w / 4) > 4.4:
            g.kotak("putih", a, .9, H + 1, 1.4, 1.6, 1.7), g.kotak("kacatua", a, .08, H + 1.3, .9, .1, 1.1)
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
        atap_batu(g, lw + .8, min(lw, d + dd) + .4, 4.6 if lw > 8 else 3.6, hh + .5, x=p, y=d / 2 - dd / 2, puncak=.3)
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


def yagura(x, y, s=1, tinggi=0):
    """menara jaga putih bertingkat tiga di sudut istana"""
    g = G(x, y, 0, s)
    if tinggi:
        g.kotak("batu", 0, 3, 0, 12, 8, tinggi)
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


def shinkansen(X, Y, yaw, garis, z=2.6):
    """kereta peluru di peron belakang stasiun: badan putih, hidung panjang"""
    g = G(*W(X, Y), yaw, kelas="hias")
    L, l, h = 64, 5, 5
    g.kotak("beton2", 0, 0, 0, L + 180, 8, z)
    g.kotak("putih", 0, 0, z + .5, L, l, h), g.kotak(garis, 0, 0, z + 1.5, L + .05, l + .1, .8), g.kotak(garis, 0, 0, z + h + .5, L, l - 1, .35)
    for a in np.arange(-L / 2 + 2, L / 2 - 1, 2.1):
        g.kotak("terang" if rakit.MALAM else "kacatua", a, 0, z + 3.3, 1.3, l + .12, 1.2)
    cincin = [(L / 2 + 12 * t, l / 2 * (1 - t ** 2.2 * .75), z + .5 + .3 * t, z + .5 + h * (1 - .82 * t ** 1.3)) for t in np.linspace(0, 1, 8)]
    v = [p for a, r, b0, b1 in cincin for p in ((a, -r, b0), (a, r, b0), (a, r * .8, b1), (a, -r * .8, b1))]
    g.mesh("putih", v, [(k * 4 + j, k * 4 + 4 + j, k * 4 + 4 + (j + 1) % 4, k * 4 + (j + 1) % 4) for k in range(7) for j in range(4)] + [(28, 29, 30, 31)])
    g.kotak("kacatua", L / 2 + 3.4, 0, z + 4, 2.2, l * .78, 1)
    g.selesai()


def gedung_marunouchi(X, Y, nama, toko):
    """kaki batu krem bergaris lama 31 m berisi toko, menara kaca mundur di atasnya. toko = [(geser, lebar, tulisan, warna)]"""
    g = G(*W(X, Y))
    w, d, P, H = 28, 12, 8.4, 20.5
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .3), g.kotak("krempucat", 0, d / 2, .3, w, d, P)
    for a in np.linspace(-w / 2 + .6, w / 2 - .6, 11):   # pilar batu
        g.kotak("batumuda", a, -.1, .3, .8, .5, P)
    for a in np.linspace(-w / 2 + .6, w / 2 - .6, 11)[:-1] + 1.44:
        g.kotak("terang", a, -.03, .5, 1.9, .16, 2.9)
        for z in (4.9, 6.8):
            g.kotak("terang" if rng.random() < (.6 if rakit.MALAM else .1) else "kacatua", a, -.03, z, 1.5, .16, 1.3)
    g.kotak("batumuda", 0, d / 2, P + .3, w + .6, d + .6, .5)
    for a, l, tulis, m in toko:
        g.kotak(m, a, -.55, 3.5, l, .6, 1.25), g.tulis(tulis, a, -.9, 4.12, .95, "nputih", gemuk=.02)
    tw, td = w - 5, d - 4
    g.kotak("kacabiru", 0, d / 2 + .8, P + .8, tw, td, H - P)
    for a in np.linspace(-tw / 2, tw / 2, 14):
        g.kotak("krempucat", a, d / 2 + .8 - td / 2 - .1, P + .8, .42, .4, H - P)
    for z in np.arange(P + 2.6, H + .6, 2.1):
        g.kotak("krempucat", 0, d / 2 + .8, z, tw + .2, td + .2, .32)
        for a in np.linspace(-tw / 2, tw / 2, 14)[:-1] + tw / 26:
            if rng.random() < (.5 if rakit.MALAM else .05):
                g.kotak("terang", a, d / 2 + .8 - td / 2 - .04, z - 1.7, 1.4, .1, 1.5)
    g.kotak("krempucat", 0, d / 2 + .8, H + .8, tw + .5, td + .5, .9), g.kotak("dakabu", 0, d / 2 + 1, H + 1.7, tw * .6, td * .5, 1.2)
    g.kotak("karet", 0, d / 2 + .8 - td / 2 - .5, H - 1.3, len(nama) * 1.5 + 1, .4, 1.9), g.tulis(nama, 0, d / 2 + .8 - td / 2 - .75, H - .35, 1.3, "nputih")
    g.selesai()
    cahaya(X - 8, Y - 4, 4, 500), cahaya(X + 8, Y - 4, 4, 500)


def gedung_sudut(X, Y, w, nama, warna, dinding="putih"):
    """gedung lima lantai di samping alun-alun, jendela kotak berderet"""
    g = G(*W(X, Y))
    d, H = 11, 12
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak(dinding, 0, d / 2, .3, w, d, H)
    g.kotak("terang", 0, -.04, .5, w - 1, .16, 2.9)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 7):
        g.kotak(dinding, a, -.12, .3, .5, .3, 3.3)
    for z in (5.4, 7.7, 10):
        for a in np.linspace(-w / 2 + 1.5, w / 2 - 1.5, 7):
            g.kotak("terang" if rng.random() < (.5 if rakit.MALAM else .08) else "kacatua", a, -.04, z, 1.5, .14, 1.5)
    g.kotak(warna, 0, -.35, 3.6, w + .3, .6, 1.4), g.tulis(nama, 0, -.7, 4.3, 1.05, "nputih", gemuk=.02)
    atap_datar(g, w, d, H + .3)
    for a in (-4, 1, 5):
        ac(g, a, 6, H + .6)
    g.selesai(), cahaya(X, Y - 4, 4, 500)


def nijubashi(X, Y, L=30):
    """jembatan batu dua lengkung di muka gerbang istana, pagar batu dan lampu perunggu"""
    g = G(*W(X, Y), kelas="hias")
    l, zd, n = 6, 5, 60
    for i in range(n):
        a = -L / 2 + (i + .5) * L / n
        bawah = -1
        for c in (-L / 4 + .6, L / 4 - .6):
            u = (a - c) / 5.7
            if abs(u) < 1:
                bawah = -.6 + 4.3 * math.sqrt(1 - u * u)
        g.kotak("batumuda", a, 0, bawah, L / n + .01, l, zd - bawah)
    for c in (-L / 4 + .6, L / 4 - .6):   # batu lengkung
        for t in np.linspace(.06, math.pi - .06, 15):
            g.kotak("batu", c + 5.9 * math.cos(t), -l / 2 - .04, -.6 + 4.5 * math.sin(t) - .3, .75, .2, .75)
    g.kotak("batu", 0, -l / 2 - .5, -1, 2.6, 1.4, 3.4)
    for s in (-1, 1):
        g.kotak("batu", 0, s * (l / 2), zd, L, .5, .35), g.kotak("batumuda", 0, s * (l / 2), zd + 1.3, L, .5, .3)
        for a in np.arange(-L / 2 + .6, L / 2, 1.1):
            g.kotak("batumuda", a, s * (l / 2), zd + .3, .35, .35, 1.05)
        for a in (-L / 2, 0, L / 2):
            g.kotak("batu", a, s * (l / 2), zd, 1.1, 1.1, 2), g.tiang("tembagatua", a, s * (l / 2), zd + 2, .16, 2, n=6), g.gumpal("terang", a, s * (l / 2), zd + 4.4, .55, 1, 0, 8)
    g.selesai()
    cahaya(X - 8, Y - 5, 14, 330), cahaya(X + 8, Y - 5, 14, 330)


def paviliun_kafe(X, Y):
    """kafe kaca di taman air mancur"""
    g = G(*W(X, Y))
    w, d = 11, 5.5
    g.kotak("batumuda", 0, d / 2, 0, w + 1, d + 1, .3), g.kotak("terang" if rakit.MALAM else "kacabiru", 0, d / 2, .3, w, d, 3.9)
    for a in np.linspace(-w / 2, w / 2, 8):
        g.kotak("putih", a, -.06, .3, .22, .22, 3.9)
    g.kotak("putih", 0, d / 2 - .8, 4.2, w + 2, d + 2.4, .55)
    g.kotak("hijautoko", 0, -1.95, 3.5, 9, .3, 1.35), g.tulis("噴水カフェ", 0, -2.15, 4.18, 1, "nputih", gemuk=.02)
    g.selesai(), cahaya(X, Y - 4, 3, 450)


def otemachi():
    bahan_neon()
    m = rakit.MALAM
    bahan("bata", "#ad4b35", .8, .12), bahan("genterabu", "#5f6670", .5, .08, logam=.2), bahan("gentergelap", "#454b55", .6, .1), bahan("tembagatua", "#4f8f80", .6, .1), bahan("beton2", "#d6dade", .8, .04)
    bahan("kacabiru", "#7aa7c4" if not m else "#33506b", .1, .06, logam=.2)
    ginkgo = "daunm" if rakit.MUSIM == "semi" else pohon_musim("ginkgo")
    P = lambda *p: [W(*k) for k in p]
    t = Tanah("rumput")
    petak = lambda X0, Y0, X1, Y1: P((X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1))
    t.poli("trotoar", petak(-120, -26, 120, 125))
    def ganti(jenis, q):   # ubin dan rumput digambar di bawah trotoar: trotoarnya dilubangi dulu
        t.poli("trotoar", q, 0), (jenis != "rumput" and t.poli(jenis, q))
    t.poli("beton", petak(-120, 54, 120, 125))
    ganti("ubin", petak(-36, 1, 36, 43)), ganti("ubin", petak(-13, -13, 13, 1))   # alun-alun Marunouchi, Gyoko-dori
    for s in (-1, 1):   # halaman rumput alun-alun
        q = petak(min(s * 13, s * 32), 11, max(s * 13, s * 32), 32)
        t.poli("ubin", q, 0)
    t.poli("batu", petak(-6, -13, 6, 43)), t.poli("ubin", petak(-6, -13, 6, 43), 0)
    t.poli("aspal", petak(-120, -23, 120, -14))   # Hibiya-dori
    garis_putus(t, P((-100, -18.5), (100, -18.5)))
    zebra(t, W(0, -22.6), W(0, -14.4), 9), zebra(t, W(-39, -22.6), W(-39, -14.4), 4), zebra(t, W(48, -22.6), W(48, -14.4), 4)
    t.poli("ubin", petak(-14.5, -90, 14.5, -26)), t.poli("batu", petak(-6, -90, 6, -26)), t.poli("ubin", petak(-6, -90, 6, -26), 0)
    # parit Wadakura (kiri) dan Babasaki (kanan)
    t.poli("air", petak(-130, -37, -19, -28)), t.poli("air", petak(-53, -100, -45, -33)), t.poli("air", petak(-130, -100, -49, -59))
    t.poli("air", petak(19, -37, 130, -28)), t.poli("air", petak(27, -100, 130, -47))
    t.poli("ubin", petak(-43, -72, -17, -39)), t.poli("air", petak(-43, -72, -17, -39), 0)   # taman air mancur
    t.elips("air", *W(-30, -57.5), 6, 3.6)
    t.poli("kerikil", petak(15, -45, 100, -40)), t.poli("kerikil", petak(16, -72, 23, -40))
    t.poli("trotoar", petak(-120, -28, 120, -23))
    t.bangun(2600)

    # Yaesu di belakang rel: menara kembar GranTokyo dan gedung lain
    for X, w, h, kc in ((-82, 16, 20, "kacatua"), (-56, 15, 34, "kacabiru"), (-30, 15, 16, "kacatua"), (-5, 18, 13, "kacabiru"), (21, 15, 17, "kacatua"), (50, 15, 34, "kacabiru"), (80, 16, 22, "kacatua")):
        menara_kaca(*W(X, 88), w, 9, h, kaca=kc)
    shinkansen(-6, 78, 0, "hijautoko"), shinkansen(-27, 69, 180, "birutua")
    for s in (-1, 1):   # atap peron
        g = G(*W(s * 80, 59.5), kelas="hias")
        g.kotak("beton2", 0, 0, 0, 52, 5, 2.4), g.kotak("genterabu", 0, 0, 7.4, 52, 5.6, .5), g.kotak("putih", 0, -2.8, 7.2, 52, .2, .5)
        for a in np.arange(-24, 25, 6):
            g.tiang("putih", a, 0, 2.4, .25, 5, n=6)
        g.selesai(), cahaya(s * 72, 57, 6, 400)
    x0, y = W(-50, 43)
    stasiun_tokyo(50, y, x0, W(50, 43)[0])
    gedung_sudut(-81.5, 12, 14, "大手町書店", "birutua", "krempucat"), gedung_sudut(81.5, 12, 14, "郵便局ビル", "tomat")
    gedung_marunouchi(-59, 1, "シロセ丸の内ビル", ((0, 13, "オフィス受付", "karet"),))
    gedung_marunouchi(59, 1, "丸の内プラザ", ((-7.5, 9, "パン屋", "merahtoko"), (6.5, 12, "レストラン", "gelapkayu")))

    # alun-alun
    for s in (-1, 1):
        for X, Y, j in ((17, 29, "daun"), (28, 29, "sakura"), (28, 15, "daun")):
            b.pohon(*W(s * X, Y), pohon_musim(j), .7)
        for X, Y in ((15, 13), (22, 13), (30, 22), (15, 21)):
            b.semak(*W(s * X, Y), .8)
        b.bangku(*W(s * 22, 9.4))
        b.pohon(*W(s * 41, 6), pohon_musim("daun"), .7)
    pos_polisi(*W(42, -9.5))
    # Gyoko-dori: dua deret ginkgo sampai ke parit
    for s in (-1, 1):
        for Y in (-4, -32, -41, -50, -59):
            b.pohon(*W(s * 11.2, Y), ginkgo, .68)
    kota.SKALA = 1.0
    lampu_taman([W(X, Y) for X, Y in ((-10, 36), (10, 36), (-9, 8), (9, 8), (-34, 36), (34, 36), (-8.5, -27), (8.5, -27), (-8.5, -46), (8.5, -46), (-66, -8), (66, -8), (-29.6, -51), (22.5, -55))])
    pintu_metro(*W(-25, -12.4)), halte(*W(26, -10.5), .8, tujuan="東京駅丸の内")

    # Wadakura: jembatan kayu, kolam air mancur, kafe
    b.jembatan(*W(-34, -39), w=7, p=12.5, naik=.5, merah=False)
    X, Y = -30, -57.5
    air_mancur(*W(X, Y))
    g = G(*W(X, Y), kelas="hias")
    for k in range(10):   # pancaran tinggi
        a = k * math.pi / 5
        g.tabung("kacabening", [(math.cos(a) * 5.6, math.sin(a) * 3.1, .2), (math.cos(a) * 5.5, math.sin(a) * 3, 3), (math.cos(a) * 4.9, math.sin(a) * 2.7, 3.7), (math.cos(a) * 4.3, math.sin(a) * 2.4, 2.8)], .13, 5)
    g.selesai()
    paviliun_kafe(-24, -46)
    for X, Y, j in ((-41, -46, "sakura"), (-19, -62.5, "sakura"), (-41, -64, "daun")):
        b.pohon(*W(X, Y), pohon_musim(j), .66)
    b.bangku(*W(-35, -50))
    # menara Tatsumi di sudut parit
    ishigaki(-20, W(-53, -57)[0], W(-60, -57)[1], 3.4), yagura(*W(-60.5, -53.5), .86, 4)
    for X, Y in ((-71, -46), (-57, -41.5)):
        b.matsu(*W(X, Y), .75)
    # Kokyo Gaien: pinus hitam di tepi parit Babasaki
    for X, Y, s in ((28, -40, .72), (38, -43.5, .66), (47, -40, .74), (57, -43, .68), (67, -40, .72), (20, -66, .7)):
        b.matsu(*W(X, Y), s)
    # Nijubashi
    nijubashi(41, -54.5)
    g = G(*W(24.5, -58), kelas="solid")
    g.kotak("batu", 0, 3.5, -1, 4, 9, 3.4), g.kotak("batu", 1, 3.5, 2.4, 2.4, 8, 2.4)
    g.selesai()
    ishigaki(W(56, -59)[0], 120, W(60, -59)[1], 5), yagura(*W(64, -55), .72, 7)
    for X in (-24, 0, 24):
        cahaya(X, 30, 7, 700)
    cahaya(-58, -59, 15, 700), cahaya(61, -60, 15, 600)
