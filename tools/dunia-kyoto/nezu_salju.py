"""Nezu di musim dingin, tepat di selatan Sendagi: Shinobazu-dori membelah peta dari atas (Sendagi) ke bawah (Ueno).
Kiri atas rumah sakit, kanan atas pemadam kebakaran, kiri bawah kuil Nezu dengan terowongan torii, kanan bawah kantor pos, taiyaki, dan pintu kereta bawah tanah.

Peta ini hanya punya versi musim dingin, jadi benda salju ikut di semua render (id dan warna selalu cocok).
Terinspirasi suasana kawasannya: tata letak dipadatkan, semua bangunan rancangan sendiri, nama usaha rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
import shibuya as sb
from rakit import G, Tanah, bahan, dunia, rng
from sendagi import ac, atap_datar, cakram, jendela, pohon_musim, roda

HANGAT, DINGIN, MERAH = (1, .7, .42), (.85, .92, 1), (1, .34, .26)


def cahaya(x, y, z, daya, warna=HANGAT):
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y, z, daya, warna))


def elips(g, m, x, y, z, rx, ry, rz, n=9):
    """elipsoid mulus"""
    v = [(x + rx * math.sin(a) * math.cos(c), y + ry * math.sin(a) * math.sin(c), z + rz * math.cos(a)) for a in np.linspace(0, math.pi, n + 1) for c in np.arange(2 * n) * math.pi / n]
    k = 2 * n
    g.mesh(m, v, [(i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k)])


def pelat(g, m, titik, y, tebal):
    """poligon di bidang xz, setebal `tebal` ke arah utara"""
    n = len(titik)
    g.mesh(m, [(a, y, z) for a, z in titik] + [(a, y + tebal, z) for a, z in titik], [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)])


def palang(g, m, x, y, z, u, t=.3):
    """tanda palang kesehatan, pusat z, setengah lebar u"""
    g.kotak(m, x, y, z - u, u * .72, t, u * 2), g.kotak(m, x, y, z - u * .36, u * 2, t, u * .72)


def salju_atap(x, y, w, d, z, n=7):
    """tumpukan salju tipis di atap datar"""
    g = G(x, y, kelas="hias")
    for _ in range(n):
        r = rng.uniform(1.6, 3)
        g.gumpal("salju", rng.uniform(-1, 1) * max(.1, w / 2 - r - .6), d / 2 + rng.uniform(-1, 1) * max(.1, d / 2 - r - .6), z, r, .16, .12, 10)
    g.selesai()


# ---------------------------------------------------------------- rumah sakit
def rumah_sakit(x, y):
    g = G(x, y)
    w, d, n, lt, g0 = 38, 12, 6, 3.4, 5.6
    H = g0 + (n - 1) * lt + .6
    g.kotak("dakabu", 0, d / 2, 0, w + .8, d + .8, .35), g.kotak("nasi", 0, d / 2, .35, w, d, H)
    g.kotak("mint", 0, -.05, .35, w + .1, .3, g0 - .5)
    for l in range(1, n):   # kamar rawat: jendela per kamar
        z = g0 + (l - 1) * lt + .9
        g.kotak("mint", 0, -.06, z - .75, w + .1, .26, .35)
        for j, a in enumerate(np.linspace(-w / 2 + 2.4, w / 2 - 2.4, 11)):
            if l == n - 1 and abs(a) < 9:
                continue   # tempat papan nama
            nyala = rng.random() < .4
            g.kotak("dakterang", a, -.08, z - .15, 2.7, .2, 2.1), g.kotak("terang" if nyala else "kacakota", a, -.18, z, 2.35, .14, 1.8)
            g.kotak("mint" if (j + l) % 3 else "nasi", a - .8, -.27, z + .05, .6, .06, 1.7), g.kotak("nasi", a, -.27, z, .1, .1, 1.8)
    z = g0 + (n - 2) * lt + .5
    g.kotak("nasi", 0, -.35, z, 18.6, .7, 3.4), g.tulis("白瀬病院", 1.7, -.76, z + 1.7, 2.9, "hijautua", gemuk=.04)
    palang(g, "nhijau", -7, -.75, z + 1.7, 1.25)
    # lantai dasar: lobi kaca, pintu geser, kanopi bertiang
    g.kotak("terang", 0, -.2, .5, 34, .2, 4)
    for a in np.linspace(-17, 17, 15):
        g.kotak("nasi", a, -.34, .4, .28, .24, 4.3)
    g.kotak("logam", 0, -.36, .35, 8.6, .3, 4.5)
    for a in (-2.95, -1, 1, 2.95):
        g.kotak("terang", a, -.55, .5, 1.75, .12, 3.9)
    for a in (-.25, .25):
        g.kotak("hijautua", a, -.66, 1.8, .12, .14, 1.3)
    g.kotak("nasi", 0, -2.5, 4.9, 15, 5, .7), g.kotak("hijautua", 0, -5.06, 4.7, 15, .2, 1.9), g.tulis("正面入口", 0, -5.2, 5.65, 1.4, "nasi", gemuk=.03)
    for a in (-6.8, 6.8):
        g.tiang("nasi", a, -4.4, 0, .32, 4.9), g.tiang("dakabu", a, -4.4, 0, .5, .4)
    for a in (-14.8, -10.2, 10.2, 14.8):
        kota.pot(g, a, -1.3, .8)
    atap_datar(g, w, d, H + .35)
    # atap: landasan helikopter + mesin
    g.tiang("dakhijau", -9.5, 6, H + .5, 4.7, .5, n=32), g.tiang("marka2", -9.5, 6, H + 1, 4.1, .03, n=32), g.tiang("dakhijau", -9.5, 6, H + 1.02, 3.6, .04, n=32)
    g.tulis("H", -9.5, 6, H + 1.12, 5, "marka2", 0, .02, .12)
    g.kotak("nasi", 6, 7.5, H + .4, 9, 6, 2.8), g.kotak("dakabu", 6, 7.5, H + 3.2, 9.4, 6.4, .3), g.kotak("kacakota", 6, 4.45, H + 1.2, 6.5, .1, 1.2)
    for a in (13, 16):
        ac(g, a, 5, H + .5)
    g.selesai()
    salju_atap(x + 7, y, 20, 12, H + .5, 6)
    cahaya(x, y + 5.5, 5, 1500), cahaya(x - 8, y + 4, 5, 700), cahaya(x + 8, y + 4, 5, 700)
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 6, H - 1, 1100, (.7, 1, .82)))
    return g


def sayap_darurat(x, y):
    """sayap UGD dua lantai dengan kanopi merah untuk ambulans"""
    g = G(x, y)
    w, d, H = 15, 12, 10
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .35), g.kotak("nasi", 0, d / 2, .35, w, d, H)
    for a in (-5, -1.7, 1.7, 5):
        g.kotak("dakterang", a, -.05, 7.5, 2.5, .2, 2.1), g.kotak("terang" if a < 0 else "kacakota", a, -.15, 7.65, 2.2, .14, 1.8)
    g.kotak("logam", -3, -.1, .35, 7.4, .3, 4.4)
    for a in (-5.4, -3.8, -2.2, -.6):
        g.kotak("terang", a, -.3, .5, 1.45, .12, 3.9)
    g.kotak("terang", 4.4, -.1, 1.4, 4, .2, 2.4)
    g.kotak("merahapi", 0, -2.5, 4.9, w + .8, 5.4, .6), g.kotak("merahapi", 0, -5.25, 4.7, w + .8, .24, 2.1), g.tulis("救急入口", 1.1, -5.42, 5.75, 1.85, "nasi", gemuk=.01)
    g.kotak("nasi", -5.4, -5.42, 4.95, 1.7, .1, 1.7), palang(g, "merahapi", -5.4, -5.52, 5.8, .62, .1)
    for a in (-w / 2, w / 2):
        g.tiang("nasi", a, -4.6, 0, .28, 4.9)
    atap_datar(g, w, d, H + .35), ac(g, -3.4, 6, H + .5), ac(g, .5, 6, H + .5), ac(g, 4.4, 6, H + .5)
    g.selesai()
    salju_atap(x, y, w, d, H + .5, 4)
    cahaya(x - 2, y + 4, 4.4, 900, (1, .86, .7)), cahaya(x, y + 7.5, 7, 600, MERAH)


def ambulans(x, y, yaw=0, s=1):
    """救急車: muka mobil ke arah +x"""
    g = G(x, y, yaw, s)
    L, d = 11.4, 4.6
    g.kotak("karet", 0, d / 2, .6, L - .3, d - .2, .6), g.kotak("nasi", -1.3, d / 2, 1.1, 8.8, d, 4.6), g.kotak("nasi", 3.9, d / 2, 1.1, 3.6, d, 1.9), g.kotak("nasi", 3.3, d / 2, 2.9, 2.2, d - .1, 2.3)
    g.kotak("kaca", 4.5, d / 2, 3, .3, d - .7, 1.8, ry=-.25), g.kotak("nasi", 3.1, d / 2, 5.1, 2.2, d - .1, .3)
    for q in (-.05, d + .05):
        g.kotak("merahapi", -.1, q, 2.35, L - .2, .12, .55), g.kotak("kaca", 3.2, q, 3.2, 1.7, .12, 1.5), g.kotak("kaca", -3.4, q, 3.7, 2.6, .12, 1.2), g.kotak("dakterang", 1.2, q, 1.4, .08, .14, 3.9)
    g.tulis("救急", -.7, -.16, 4.2, 1.5, "merahapi", gemuk=.01), palang(g, "merahapi", -5, -.1, 4.3, .5, .1)
    g.kotak("nmerah", 3.1, d / 2, 5.4, 1, d - .8, .6), g.kotak("nmerah", -4.7, d / 2, 5.7, .7, d - .8, .5)
    for q in (.7, d - .7):
        g.kotak("terang", L / 2 - .05, q, 1.7, .2, .9, .6)
    for a in (-3.2, 3.7):
        roda(g, a, -.08, .95), roda(g, a, d, .95)
    g.selesai()


# ---------------------------------------------------------------- pemadam kebakaran
def damkar(x, y, yaw=0, s=1, kelas="solid"):
    """消防車: truk pompa merah bertangga, muka ke arah +x"""
    g = G(x, y, yaw, s, kelas)
    d = 5
    g.kotak("karet", 0, d / 2, .7, 14.6, d - .3, .7)
    g.kotak("merahapi", -2.3, d / 2, 1.3, 10.4, d, 3.9), g.kotak("merahapi", 5.2, d / 2, 1.2, 4.4, d, 2.6), g.kotak("merahapi", 5, d / 2, 3.8, 3.8, d - .1, 2.1), g.kotak("nasi", 5, d / 2, 5.9, 3.9, d, .25)
    g.kotak("kaca", 7, d / 2, 3.8, .2, d - .8, 1.6), g.kotak("logam", 7.45, d / 2, 1.1, .3, d, .7), g.kotak("karet", 7.42, d / 2, 2.2, .1, 2.4, .9)
    for q, m in ((-.05, -1), (d + .05, 1)):
        g.kotak("nasi", 0, q, 2, 14.7, .12, .35)
        for a in (4.1, 6):
            g.kotak("kaca", a, q, 4, 1.5, .14, 1.5)
        for a in (-6, -3.5, -1):   # pintu gulung peralatan
            g.kotak("logam", a, q, 2.6, 2.1, .16, 2.2)
            for z in np.arange(2.8, 4.7, .35):
                g.kotak("dakabu", a, q + m * .08, z, 2, .06, .06)
        g.kotak("karet", 1.7, q, 2.6, 1.9, .16, 2.2)
        for z in (3.1, 4.1):
            cakram(g, "kuningcat", 1.7, q + (.0 if m < 0 else .2), z, .42, .2, 10)
    g.tulis("消防", 5.1, -.16, 3, 1.3, "nasi", gemuk=.01)
    # tangga di atap + gulungan selang + lampu putar
    for q in (1.4, 3):
        g.tabung("logam", [(-7.4, q, 6), (3, q, 6.3)], .16, 6)
    for a in np.arange(-7, 3, .85):
        g.tabung("logam", [(a, 1.4, 6.05), (a, 3, 6.05)], .1, 5)
    for a in (-6, -1):
        g.kotak("besi", a, 2.2, 5.2, .4, 2.4, .7)
    g.tabung("kuningcat", [(-4.6, 4.1, 5.6), (1, 4.1, 5.6)], .42, 10)
    g.kotak("nmerah", 5, d / 2, 6.1, 1.1, d - 1, .65), g.kotak("nasi", 5, d / 2, 6.1, 1.2, .8, .7)
    for q in (.7, d - .7):
        g.kotak("terang", 7.45, q, 2, .16, .9, .75)
    for a in (-5, -2.6, 4.9):
        roda(g, a, -.1, 1.1), roda(g, a, d, 1.1)
    g.selesai()


def pemadam(x, y):
    g = G(x, y)
    w, d, h = 36, 12, 7.4   # h = tinggi garasi
    H = h + 7.4
    pilar = (-18, -9.6, -1.2, 7.2)
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .2)
    g.kotak("dakterang", -5.4, d - .3, .2, 25.2, .6, h), g.kotak("nasi", 0, d / 2, h, w, d, H - h), g.kotak("nasi", 12.7, d / 2, .2, 10.6, d, h)
    for p in pilar:
        g.kotak("bata", p + (.45 if p < -17 else 0), d / 2, .2, .9, d, h), g.kotak("nasi", p + (.45 if p < -17 else 0), -.1, .2, 1.1, .4, h)
    for p, q in zip(pilar, pilar[1:]):   # pintu garasi merah terbuka: digulung di atas, daun lipat di sisi
        c = (p + q) / 2
        g.kotak("merahapi", c, .1, h - 1.3, q - p - 1, .5, 1.3), g.kotak("terang", c, d - .7, h - 1.6, 5, .2, .5)
        for s in (-1, 1):
            for k in range(2):
                a = c + s * ((q - p) / 2 - .75 - k * .42)
                g.kotak("merahapi", a, -.9, .25, .2, 1.8, h - 1.7), g.kotak("kaca", a, -.95, 3.6, .26, 1.1, 1.3)
        for k in range(5):   # jaket dan helm petugas tergantung di dinding belakang
            a = c - 2.6 + k * 1.3
            g.kotak("jingga", a, d - .8, 2.4, .85, .4, 1.9), g.gumpal("kuningcat", a, d - .9, 4.8, .42, .8, 0, 6)
    for a in np.linspace(-15.6, 5, 4):
        g.kotak("kuningcat", a, -.2, .22, 2, .3, .06)
    # lantai 2-3
    g.kotak("merahapi", 0, -.1, h + .1, w + .3, .5, .7)
    for l in range(2):
        z = h + 1.5 + l * 3
        for a in np.linspace(-15.8, 4.8, 8):
            if l == 0 and abs(a + 5.5) < 8:
                continue
            g.kotak("dakterang", a, -.05, z - .12, 2.5, .2, 1.95), g.kotak("terang" if rng.random() < .4 else "kacakota", a, -.15, z, 2.2, .14, 1.7), g.kotak("nasi", a, -.24, z, .1, .1, 1.7)
    g.kotak("merahapi", -5.4, -.35, h + 1.1, 15.4, .6, 2.6), g.tulis("白瀬消防署", -5.4, -.7, h + 2.4, 2.4, "nasi", gemuk=.015)
    # kantor: pintu orang
    g.kotak("bata", 12.7, -.08, .2, 10.8, .3, h), g.kotak("logam", 12.7, -.25, .2, 5.2, .3, 4.7)
    for a in (-1.2, 1.2):
        g.kotak("terang", 12.7 + a, -.44, .4, 2.15, .12, 4.2), g.kotak("besi", 12.7 + a * .2, -.55, 1.9, .12, .14, 1.2)
    g.kotak("nasi", 12.7, -1.5, 5.1, 8, 3, .45), g.kotak("nasi", 12.7, -.45, 5.7, 5.6, .2, 1.5), g.tulis("受付", 12.7, -.6, 6.45, 1.25, "merahapi", gemuk=.03)
    for a in (8.6, 16.8):
        g.gumpal("nmerah", a, -.5, 5.2, .5, 1.1, 0, 8), g.kotak("dakabu", a, -.3, 4.5, .5, .4, .4)
    for z in (h + 1.5, h + 4.5):
        g.kotak("dakterang", 12, -.05, z - .12, 6.4, .2, 1.95), g.kotak("terang" if z < h + 2 else "kacakota", 12, -.15, z, 6.1, .14, 1.7)
        for a in (10, 12, 14):
            g.kotak("nasi", a, -.24, z, .12, .1, 1.7)
    atap_datar(g, w, d, H)
    # menara selang/pengawas
    T = 25
    g.kotak("bata", 14.4, 8, H, 5, 5, T - H)
    for z in np.arange(H + 1.4, T - 2, 2.6):
        g.kotak("kacakota", 14.4, 5.45, z, 1.3, .2, 1.5)
    g.kotak("nasi", 14.4, 8, T, 5.8, 5.8, .5)
    for a in (-2.4, 2.4):
        for q in (-2.4, 2.4):
            g.kotak("nasi", 14.4 + a, 8 + q, T + .5, .4, .4, 2.6)
        g.kotak("merahapi", 14.4, 8 + a, T + 1.3, 5.2, .15, .2), g.kotak("merahapi", 14.4 + a, 8, T + 1.3, .15, 5.2, .2)
    g.kotak("merahapi", 14.4, 8, T + 3.1, 6.6, 6.6, .4), g.gumpal("emas", 14.4, 8, T + 2.4, .8, 1.1, 0, 9), g.tiang("logam", 14.4, 8, T + 3.5, .12, 3), g.gumpal("nmerah", 14.4, 8, T + 6.6, .35, 1, 0, 7)
    sb.isi_atap(g, w - 14, d, H)
    g.selesai()
    salju_atap(x - 4, y, 24, d, H + .15, 6)
    for a in (-7.5, -2.3, 3):
        cahaya(x + a, y - 1, 5.6, 520, (1, .86, .66))
    cahaya(x + 7.9, y + 3, 4.4, 700), cahaya(x - 3, y + 5, H - 3, 800, (1, .5, .4))


# ---------------------------------------------------------------- kantor pos & toko
def kantor_pos(x, y):
    g = G(x, y)
    w, d, H = 21, 10, 9.6
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .35), g.kotak("krem", 0, d / 2, .35, w, d, H)
    g.kotak("terang", 0, -.05, .7, w - 1.4, .2, 3.9)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 9):
        g.kotak("nasi", a, -.2, .4, .3, .26, 4.4)
    g.kotak("logam", 0, -.24, .35, 5.4, .3, 4.5)
    for a in (-1.25, 1.25):
        g.kotak("terang", a, -.44, .5, 2.2, .12, 4), g.kotak("merahapi", a, -.52, 2.2, 2.2, .06, .2)
    g.kotak("merahapi", 0, -.6, 4.9, w + .6, 1.4, 2.5), g.kotak("nasi", 0, -1.33, 5.15, w - 1, .1, 2)
    g.tulis("郵便局", 1.6, -1.44, 6.15, 2, "merahapi", gemuk=.015), g.tulis("〒", -4.6, -1.44, 6.15, 2, "merahapi", gemuk=.09)
    for a in (-7.4, 7.4):
        jendela(g, a, 0, 7.9, 3.2, 1.4, None, a < 0)
    g.kotak("tanda", -7.2, -.4, 1.3, 2.6, .12, 2.4), g.tulis("切手", -7.2, -.52, 3, .95, "merahapi"), g.tulis("はがき", -7.2, -.52, 1.95, .72, "biru")
    atap_datar(g, w, d, H + .35), ac(g, -7, 6, H + .5), ac(g, 7, 6, H + .5)
    g.kotak("nasi", 0, 2.2, H + .4, 5.4, .8, 4.6), g.kotak("merahapi", 0, 2.2, H + 5, 5.6, 1, .3), g.tulis("〒", 0, 1.72, H + 2.75, 4, "merahapi", gemuk=.16)
    g.selesai()
    salju_atap(x, y, w, d, H + .5, 4)
    cahaya(x, y + 4, 4.6, 800), cahaya(x, y + 6, 11, 500, (1, .6, .5))


def pos_bulat(x, y):
    """丸ポスト: kotak surat bundar merah gaya lama"""
    g = G(x, y, 0, 1.12, "occ", (.9, .7))
    g.tiang("dakabu", 0, 0, 0, 1.15, .3, n=18), g.tiang("merahapi", 0, 0, .3, .98, 3.7, n=20), g.tiang("merahapi", 0, 0, 4, 1.2, .3, n=20), g.gumpal("merahapi", 0, 0, 4.25, 1.05, .55, 0, 9)
    g.kotak("karet", 0, -.96, 3.35, 1, .16, .2), g.kotak("nasi", 0, -.98, 1.5, 1.05, .1, 1.35), g.tulis("〒", 0, -1.06, 2.2, .95, "merahapi", gemuk=.05)
    g.selesai()


def ikan_tai(g, x, y, z, s=1):
    """kue ikan taiyaki berdiri miring menghadap kiri"""
    elips(g, "taiyaki", x, y, z, 2.7 * s, .75 * s, 1.6 * s, 12)
    P = lambda t: [(x + a * s, z + c * s) for a, c in t]
    pelat(g, "taiyaki", P([(2.1, 0), (4, 1.6), (3.6, .15), (4, -1.4)]), y - .3 * s, .6 * s), pelat(g, "taiyaki", P([(-1, 1.3), (.2, 2.3), (1.5, 1.1)]), y - .2 * s, .4 * s), pelat(g, "taiyaki", P([(-.4, -1.4), (.7, -2.1), (1, -1.2)]), y - .2 * s, .4 * s)
    for a in (-.4, .45, 1.3):   # sisik
        g.tabung("taiyakitua", [(x + (a + .4 * math.cos(t)) * s, y - .72 * s * math.sqrt(max(.05, 1 - (a / 2.7) ** 2 - (math.sin(t) * .55) ** 2)) - .03, z + .95 * math.sin(t) * s) for t in np.linspace(-1.3, 1.3, 9)], .09 * s, 5)
    g.gumpal("nasi", x - 1.6 * s, y - .56 * s, z + .4 * s, .32 * s, 1, 0, 7), g.gumpal("karet", x - 1.65 * s, y - .8 * s, z + .4 * s, .17 * s, 1, 0, 6)
    g.tabung("taiyakitua", [(x - 2.5 * s, y - .3 * s, z - .35 * s), (x - 1.8 * s, y - .62 * s, z - .4 * s)], .08 * s, 5)


def toko_taiyaki(x, y):
    """kedai taiyaki kayu dengan ikan raksasa di atap"""
    g = G(x, y)
    w, d, H = 14.5, 9, 6.2
    g.kotak("batu", 0, d / 2, 0, w + .6, d + .6, .35), g.kotak("plester", 0, d / 2, .35, w, d, H), g.kotak("papan", 0, d / 2, .35, w + .14, d + .14, 1.9)
    for a in (-w / 2, -1.6, w / 2):
        g.kotak("kayutua", a, -.05, .35, .5, .5, H)
    g.kotak("terang", 2.9, -.05, 2.4, 8, .2, 2.7), g.kotak("kayumuda", 2.9, -.9, 2.1, 8.6, 1.9, .3), g.kotak("papan", 2.9, -.5, .35, 8.4, 1, 1.8)   # loket dan meja
    for i in range(5):   # cetakan dan taiyaki yang baru matang
        g.kotak("besi", -.1 + i * 1.5, -.9, 2.4, 1.3, 1.3, .14), elips(g, "taiyaki", -.15 + i * 1.5, -.95, 2.68, .48, .34, .16, 6), pelat(g, "taiyaki", [(.25 + i * 1.5, 2.65), (.6 + i * 1.5, 2.95), (.6 + i * 1.5, 2.45)], -1.05, .2)
    g.kotak("shoji", -4.4, -.08, .5, 4.4, .16, 4.4)   # pintu geser
    for a in (-6.5, -5.1, -4.4, -3.7, -2.3):
        g.kotak("kayu", a, -.2, .4, .2, .16, 4.6)
    b.noren(g, -4.4, -.6, 5.3, 4.6, 1.6, "#c8402f", "")
    kota.kanopi(g, 2.9, -.1, 6.3, 8.8, 2.6, "#c8402f")
    g.atap("pelana", w + 2.4, d + 2.8, 3.6, H + .4, y=d / 2, naik=.35)
    g.kotak("kayutua", 0, -1.2, H + .7, 12, .35, 2.4), g.kotak("krem", 0, -1.4, H + .9, 11.6, .1, 2), g.tulis("たい焼き", 0, -1.52, H + 1.9, 1.95, "merahapi", gemuk=.05)
    for a in (-3.2, 3):
        g.kotak("kayutua", a * .6, 1.2, H + 1.6, .3, .3, 3.4)
    ikan_tai(g, -.5, .9, H + 5.2, 1.35)
    b.lampion(g, -7, -1.4, 4.3, "lampion", .62), b.lampion(g, 7.4, -1.6, 4.3, "lampion", .62)
    g.selesai()
    cahaya(x, y + 4, 4.4, 900)


# ---------------------------------------------------------------- kuil
def romon(x, y, s=.92):
    """楼門: gerbang merah dua tingkat beratap satu; lorong tengahnya terbuka"""
    g = G(x, y, 0, s, "occ")
    w, d, h = 14, 6, 6.6
    for a in (-7, -2.9, 2.9, 7):
        for q in (0, d):
            g.tiang("batu", a, q, 0, .8, .45), g.tiang("merah", a, q, .4, .55, h)
    for c in (-4.95, 4.95):   # bilik penjaga di balik kisi
        g.kotak("batumuda", c, d / 2, 0, 3.6, d - 1, .7), g.kotak("putih", c, d - .5, .7, 3.4, .3, h - .9), g.kotak("merah", c, .1, .7, 3.4, .3, .5), g.kotak("merah", c, .1, 4.4, 3.4, .3, .4)
        g.gumpal("hijautua", c, 2, 2.2, 1, 1.3, .05, 8), g.gumpal("nasi", c, 1.8, 4, .55, 1, .04, 8)
        for q in np.linspace(-1.3, 1.3, 5):
            g.kotak("merah", c + q, .05, 1.1, .12, .12, 3.4)
    for q in (0, d):
        g.kotak("merah", 0, q, h - 1, 15.4, .7, .8), g.kotak("emas", 0, q - .38, h - .75, 3, .06, .3)
    g.kotak("merah", 0, d / 2, h, 17, d + 3.4, .5)   # balkon keliling
    for a in np.linspace(-8.2, 8.2, 9):
        g.tiang("merah", a, -1.4, h + .5, .13, 1.5), g.gumpal("emas", a, -1.4, h + 2.1, .18, 1.2, 0, 5)
    for z in (h + 1.1, h + 1.7):
        g.kotak("merah", 0, -1.4, z, 16.6, .16, .16)
    z = h + .5
    g.kotak("putih", 0, d / 2, z, w - .4, d - .6, 5)
    for a in np.linspace(-w / 2, w / 2, 6):
        g.tiang("merah", a, .1, z, .36, 5)
    for q in (z + .1, z + 2.5, z + 4.4):
        g.kotak("merah", 0, .05, q, w + .8, .4, .5)
    g.kotak("emas", 0, -1.55, z + .3, 8.4, .2, 2.7), g.kotak("hitam", 0, -1.67, z + .45, 8, .2, 2.4), g.tulis("根津神社", 0, -1.81, z + 1.65, 1.8, "emas", gemuk=.01)
    g.atap("irimoya", 21, 11.5, 4.6, z + 5, y=d / 2, naik=1.2, lekuk=.55)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a, q) for a in (-4.95, 4.95) for q in (.6, d - 1)], "r": [2.1 * s, 1.5 * s]}
    g.selesai()


def rambu(x, y, baris):
    """rambu penunjuk jalan biru"""
    g = G(x, y, 0, 1, "occ", (.4, .35))
    n = max(map(len, baris)) * 1.25 + 1
    g.tiang("logam", 0, 0, 0, .18, 7.4), g.kotak("nasi", 0, -.1, 5, n + .3, .24, len(baris) * 1.7 + .7), g.kotak("biru", 0, -.2, 5.15, n, .2, len(baris) * 1.7 + .4)
    for i, t in enumerate(baris):
        g.tulis(t, 0, -.34, 5.1 + (len(baris) - i) * 1.7 - .6, 1.2, "nasi", gemuk=.01)
    g.selesai()


def inari(x, y):
    """kuil Inari kecil di ujung terowongan torii, dijaga dua rubah putih"""
    g = G(x, y, 0, .95)
    g.kotak("batumuda", 0, 2, 0, 7, 5.4, .8), g.kotak("batu", 0, -1.2, 0, 3, 1, .4), g.kotak("merah", 0, 2.5, .8, 4.6, 3.6, 3.6), g.kotak("shoji", 0, .65, 1.3, 2.2, .1, 2.5)
    for a in np.linspace(-1.1, 1.1, 4):
        g.kotak("merah", a, .56, 1.3, .1, .1, 2.5)
    g.atap("irimoya", 7.8, 6.8, 2.6, 4.5, y=2.2, naik=.5, tebal=.3, rusuk=.6, nok="merah")
    g.tabung("anyam", [(-1.8, .2, 4), (-.9, .1, 3.75), (0, .1, 3.9), (.9, .1, 3.75), (1.8, .2, 4)], .14, 7)
    for a in (-2.7, 2.7):
        g.kotak("batu", a, -.9, 0, 1.3, 1.5, 1), elips(g, "nasi", a, -.6, 1.8, .45, .6, .8, 7), elips(g, "nasi", a, -1, 2.75, .4, .42, .4, 7), g.tabung("tomat", [(a - .34, -.95, 2.35), (a, -1.32, 2.2), (a + .34, -.95, 2.35)], .11, 5)
        for q in (-.2, .2):
            g.tabung("nasi", [(a + q, -.95, 3), (a + q * 1.3, -.95, 3.55)], [.16, .03], 5)
        g.tabung("nasi", [(a, 0, 1.3), (a, .4, 2.2), (a, .2, 3)], [.2, .34, .08], 7)
    g.selesai()
    cahaya(x, y + 2.5, 4, 600, MERAH)


def temizuya(x, y):
    """手水舎: bak cuci tangan beratap"""
    g = G(x, y, 0, 1, "occ", (2.6, 1.6))
    g.kotak("batu", 0, 1.6, 0, 5, 2.6, 1.6), g.kotak("airpanas", 0, 1.6, 1.55, 4.3, 1.9, .1)
    for a in (-1.2, 0, 1.2):
        g.tabung("bambu", [(a, .1, 1.95), (a, 2.6, 1.85)], .08, 5), g.tiang("kayumuda", a, .2, 1.8, .22, .35, n=8)
    for a in (-3, 3):
        for q in (0, 3.2):
            g.tiang("merah", a, q, 0, .24, 5)
    g.atap("pelana", 8.4, 6.4, 2.2, 5, y=1.6, naik=.35, m="hiwada", rusuk=0, tebal=.3)
    g.selesai()


def rak_ema(x, y):
    """rak papan harapan (絵馬)"""
    g = G(x, y, 0, 1.05, "occ", (2.2, .7))
    for a in (-3, 3):
        g.tiang("merah", a, 0, 0, .2, 4.6)
    for z in (1.5, 2.8, 4.1):
        g.kotak("kayu", 0, 0, z, 6, .2, .16)
        for a in np.arange(-2.5, 2.6, .84):
            q = a + rng.uniform(-.1, .1)
            pelat(g, "kayumuda", [(q - .34, z - .85), (q + .34, z - .85), (q + .34, z - .35), (q, z - .1), (q - .34, z - .35)], -.24, .1), g.kotak("tomat", q, -.27, z - .7, .22, .06, .22)
    g.atap("pelana", 7.4, 2.6, 1, 4.6, naik=.2, tebal=.22, rusuk=.5)
    g.selesai()


# ---------------------------------------------------------------- salju
def boneka_salju(x, y, s=1, topi="tomat", syal="biru"):
    g = G(x, y, 0, s, "occ", (1.1 * s, .8 * s))
    elips(g, "salju", 0, 0, 1.15, 1.6, 1.5, 1.35, 12), elips(g, "salju", 0, 0, 3.2, 1.12, 1.08, 1.05, 12)
    g.tabung(syal, [(math.cos(t) * .98, math.sin(t) * .94, 2.4) for t in np.linspace(0, 2 * math.pi, 17)], .24, 7), g.kotak(syal, .55, -1.12, 1.2, .42, .16, 1.2)
    for a in (-.36, .36):
        g.gumpal("karet", a, -.98, 3.45, .13, 1, 0, 6)
    g.tabung("jingga", [(0, -.95, 3.15), (0, -1.75, 3.05)], [.17, .03], 7)
    for z in (1, 1.6):
        g.gumpal("karet", 0, -1.48, z, .12, 1, 0, 5)
    for q in (-1, 1):
        g.tabung("batang", [(q * 1.3, 0, 1.7), (q * 2.3, -.1, 2.5)], [.1, .07], 5), g.tabung("batang", [(q * 2, -.05, 2.25), (q * 2.2, -.1, 2.8)], .06, 5)
    g.tiang(topi, 0, 0, 4, 1, .25, n=14), g.tiang(topi, 0, 0, 4.1, .78, 1, .6, 14), g.gumpal("nasi", 0, 0, 5.2, .28, 1, 0, 7)
    g.selesai()


def kamakura(x, y):
    """かまくら: gubuk salju dengan lentera di dalam"""
    g = G(x, y, 0, 1.05, "occ", (2.5, 1.9))
    elips(g, "salju", 0, 3, 0, 4.2, 3.6, 4.6, 16)
    g.tabung("salju", [(math.cos(t) * 1.75, -.45, max(0, math.sin(t)) * 2.75) for t in np.linspace(0, math.pi, 15)], .5, 8)
    pelat(g, "gelapsalju", [(math.cos(t) * 1.7, math.sin(t) * 2.7) for t in np.linspace(0, math.pi, 15)], -.5, .2)
    g.kotak("kayumuda", 0, -.75, 0, 1.6, .5, .7), g.gumpal("lampionk", 0, -.8, 1.15, .42, 1.15, 0, 7)
    g.selesai()
    cahaya(x, y + 1.6, 1.6, 260)


def tumpukan(titik):
    """gundukan salju hasil sekopan di pinggir jalan; satu grup"""
    g = G(50, 50, kelas="hias")
    for x, y, r in titik:
        X, Y = dunia(x, y)
        for _ in range(4):
            g.gumpal("salju", X + rng.uniform(-1.7, 1.7) * r, Y + rng.uniform(-.6, .6) * r, 0, rng.uniform(.8, 1.3) * r, .6, .1, 9)
    g.selesai()


def nezu():
    kota.SKALA = 1.0
    sb.bahan_neon()
    bahan("merahapi", "#d8262c", .5, .04), bahan("mint", "#a9d8c6", .8, .04), bahan("hijautua", "#14735c", .7, .04), bahan("marka2", "#f7f3e8", .8, 0), bahan("kacakota", "#4f86ab", .12, .08)
    bahan("taiyaki", "#cf8a3a", .7, .1), bahan("taiyakitua", "#8f5520", .8, 0), bahan("gelapsalju", "#6f7fa8", .9, 0)
    t = Tanah("beton")
    jalan = [(50, -8), (50, 20), (50, 50), (50.4, 72), (52, 108)]
    t.jalan("ubin", jalan, 17), t.jalan("ubin", [(-6, 53.5), (50, 53.5), (106, 53.5)], 9.4)
    t.poli("trotoar", [(-4, 40), (41.5, 40), (41.5, 49), (-4, 49)]), t.poli("trotoar", [(-4, 8), (41.5, 8), (41.5, 15), (-4, 15)])
    t.poli("trotoar", [(59, 74), (104, 74), (104, 104), (60.5, 104)])
    t.poli("aspal", [(58, 18.2), (104, 18.2), (104, 21.4), (58, 21.4)])
    # kuil: kerikil, jalan batu, kolam
    t.poli("kerikil", [(-4, 60), (41, 60), (42, 93), (-4, 93)]), t.poli("ubin", [(-4, 92.6), (43, 92.6), (43.5, 104), (-4, 104)])
    t.poli("batu", [(21.6, 75), (28.4, 75), (28.4, 94), (21.6, 94)]), t.poli("batu", [(16, 80.8), (42, 80.8), (42, 85), (16, 85)])
    t.jalan("batu", [(4.7, 99), (3.8, 92), (4.4, 84), (5.6, 77), (4.7, 68)], 4.4), t.poli("batu", [(4, 80.8), (8.6, 80.8), (8.6, 85), (4, 85)])
    t.elips("air", 12.3, 80, 3.7, 10)
    t.jalan("aspal", jalan, 10.4), t.jalan("aspal", [(-6, 53.5), (50, 53.5), (106, 53.5)], 6)
    t.poli("aspal", [(29.5, 15.6), (40.2, 15.6), (40.2, 22.6), (29.5, 22.6)])
    for x in (29.9, 33.2, 36.5, 39.8):
        t.poli("marka", [(x - .1, 16.2), (x + .1, 16.2), (x + .1, 22), (x - .1, 22)])
    t.poli("aspal", [(29.6, 43.5), (41, 43.5), (41, 51), (29.6, 51)]), t.poli("beton", [(60, 40), (83, 40), (83, 50), (60, 50)])   # jalur ambulans, pelataran pemadam
    for a, c in (((50, -4), (50, 45.6)), ((50.6, 63), (52, 104)), ((-2, 53.5), (41, 53.5)), ((59.6, 53.5), (102, 53.5))):
        kota.garis_putus(t, [a, c])
    for y in (47.6, 60.8):
        sb.zebra(t, (45, y), (55.3, y), 3.8)
    for x in (42.9, 57.6):
        sb.zebra(t, (x, 57), (x, 50.2), 3.4)
    for x in (60.8, 68, 75):   # garis larangan parkir di depan garasi
        t.poli("kuning", [(x, 49.2), (x + 5.6, 49.2), (x + 5.6, 49.8), (x, 49.8)])
    t.bangun(0)
    # deretan toko jauh
    for x, w, l, c, isi, nama, garis in ((5, 13, 2, "salem", (), "歯科", "#2f6a8a"), (14.6, 12, 2, "krempucat", (), "文具", "#2f7d5b"), (24, 13, 2, "dindingputih", (), "そば", "#5a4a9c"), (35.6, 14, 2, "bata", ("jeruk", "sayur"), "八百屋", "#4a9a4e")):
        kota.ruko(x, 11, w, l, c, isi, nama, garis), cahaya(x, 14, 4.5, 380)
    for x, w, l, c, isi, nama, garis in ((65.4, 14, 2, "krempucat", (), "豆腐", "#2f6a8a"), (75.4, 13, 2, "salem", (), "パン", "#d9822b"), (85, 13, 2, "dindingputih", ("anyam",), "米屋", "#c8402f"), (95, 13, 2, "bata", (), "酒屋", "#2f4a8a")):
        kota.ruko(x, 16.4, w, l, c, isi, nama, garis), cahaya(x, 19.4, 4.5, 380)
    rumah_sakit(16.8, 41), sayap_darurat(35, 41), ambulans(36, 48.3, 0, .98)
    pemadam(72, 41), damkar(66.6, 47.8, 0, .98), damkar(73.4, 40.6, -90, .9)
    kota.ruko(93, 41, 14, 3, "dindingputih", (), "薬局", "#2f7d5b"), cahaya(93, 44.6, 4.5, 600), salju_atap(93, 41, 14, 9.5, 15.8, 4)
    kota.mobil(31.6, 21.4, "biru", 90, .7), kota.mobil(38.2, 21.4, "nasi", 90, .7)
    # kanan bawah
    kantor_pos(68.4, 75), toko_taiyaki(82.2, 75), kota.ruko(94.4, 75, 13, 2, "salem", ("magenta", "kuningcat", "daun"), "花屋", "#4a9a4e"), cahaya(94.4, 78.6, 4.5, 500), salju_atap(94.4, 75, 13, 9.5, 11.2, 4)
    kota.ruko(74.4, 97.6, 14, 1, "bata", (), "喫茶店", "#d9822b"), cahaya(74.4, 100.4, 4.5, 500), salju_atap(74.4, 97.6, 14, 9.5, 6.6, 4)
    kota.stasiun(91, 94.6)
    g = G(91, 94.6)
    g.kotak("biru", -1.6, -.45, 6.55, 9.8, .3, 2.3), g.tulis("根津駅", -1.6, -.66, 7.7, 1.85, "nasi", gemuk=.015)
    g.selesai()
    cahaya(91, 97, 5, 900, DINGIN)
    pos_bulat(76.2, 77.4)
    # kuil
    b.balai(25, 73, 21, 10, H=5.4, h=8, tiang="merah", papan="拝殿", s=.86), cahaya(25, 80, 7, 1500), cahaya(20, 78, 4, 500), cahaya(30, 78, 4, 500)
    romon(25, 92.4), cahaya(25, 95.6, 6, 1100), cahaya(25, 90, 4, 500, (1, .55, .3))
    inari(4.6, 66.6)
    for y in (71, 74.4, 77.8, 87, 90.4, 93.8, 97.2):   # terowongan torii berkelok; celah di tengah = simpang ke jembatan
        b.torii(4.7 + 1.1 * math.sin((y - 71) * .24), y, .74)
    for y in (74, 80, 88, 94):
        cahaya(4.6, y, 4.4, 330, (1, .55, .3))
    b.jembatan(17.2, 84, 5, 15.2, 1.9, yaw=90)
    g = G(50, 50, kelas="hias")   # batu tepi kolam
    for a in np.linspace(0, 2 * math.pi, 30)[:-1]:
        x, y = 12.3 + math.cos(a) * 3.9, 80 + math.sin(a) * 10.3
        if not 80.6 < y < 84.6:
            g.gumpal("batu", *dunia(x, y), .3, rng.uniform(.75, 1.15), .75, .14, 8)
    for k in range(5):   # koi
        g.gumpal(("jingga", "nasi", "tomat")[k % 3], *dunia(12.3 + rng.uniform(-2, 2), 80 + rng.uniform(-6, 7)), -.45, .42, .25, 0, 7)
    g.selesai()
    b.tembok(8.2, 92, 18.6, 92, 2.6), b.tembok(31.6, 92, 41, 92, 2.6)
    temizuya(36.4, 74.5), rak_ema(36, 87)
    for x, y in ((20.4, 80.2), (29.8, 80.2), (19.6, 88.6), (30.8, 88.6), (18.6, 96), (31.4, 96), (39.6, 80), (39.6, 86.6)):
        b.lentera(x, y, .92), cahaya(x, y + 1, 3.4, 170)
    for x, y, m, q in ((1, 63.5, "matsu", .8), (13, 66.5, "daun", .95), (35, 66.5, "daun", .9), (40, 68.5, "matsu", .8), (16.6, 74, "matsu", .68), (12, 99.6, "daun", .8), (35.4, 99.6, "daun", .8),
                       (3, 47.8, "daun", .72), (40.4, 24, "daun", .8), (40.4, 34, "daun", .8), (86.4, 46.6, "daun", .75), (99, 47, "daun", .75), (80.6, 63, "daun", .75), (97.6, 63, "daun", .75), (99, 91, "daun", .85), (83.6, 99, "daun", .8), (2, 27, "daun", 1), (2, 36, "daun", .9)):
        if m == "matsu":
            b.matsu(x, y, q)
        else:
            b.pohon(x, y, pohon_musim(m), q)
    # perabot jalan
    for x, y in ((8.6, 47.2), (25.6, 47.2), (88.8, 48), (79.4, 85), (66, 84)):
        kota.bak_bunga(x, y)
    b.bangku(5.6, 45), b.bangku(27.4, 45), b.bangku(86.8, 80), b.bangku(34, 85.6)
    kota.mesin_minum(88.4, 75.6, "tomat"), kota.mesin_minum(88.2, 42, "biru")
    b.nobori(76.9, 79.6, "#c8402f", "たい焼"), b.nobori(68.4, 98.8, "#d9822b", "珈琲")
    kota.papan_lipat(80.6, 98.6, ("温かい", "お茶"), True)
    kota.sepeda(63.4, 78.4, "tomat"), kota.sepeda(65.6, 78.4, "tomat"), kota.sepeda(99, 78, "biru"), kota.sepeda(97.6, 97, "hijautoko"), kota.sepeda(88.4, 18, "biru")
    for x, y in ((42.6, 48.6), (57.9, 48.6), (42.4, 62.6), (58.4, 62.6)):
        sb.lampu_lalin(x, y)
    kota.kabel([kota.tiang_listrik(x, y) for x, y in ((59.6, 3), (59.6, 23), (59.8, 39), (60.2, 68), (61, 85), (60.6, 104))])
    kota.lampu_taman(((41.8, 18), (41.8, 40), (42, 70), (42.6, 90), (58.4, 13), (58.4, 34), (59.4, 78), (10.6, 48.4), (24, 48.4), (84.6, 48.6), (77.4, 60), (22, 60), (84.8, 86), (16.6, 89.4), (33.6, 80)))
    # salju: boneka, gubuk, gundukan sekopan
    boneka_salju(83.2, 89.6, 1.25), boneka_salju(29.2, 46.6, .85, "hijautoko", "tomat"), boneka_salju(39.6, 98, .95, "biru", "tomat"), boneka_salju(36.2, 60.2, .8, "biru", "kuningcat")
    kamakura(65.4, 90.4)
    rambu(95.6, 49.4, ("区役所 →",)), rambu(43.2, 92.6, ("上野 ↓",)), rambu(42.8, 11.6, ("千駄木 ↑",))
    tumpukan([(43.8, 6, .9), (56.3, 12, .8), (43.8, 29, 1), (56.3, 30, .9), (43.9, 41, .7), (44.2, 67, .9), (57, 70, 1), (44.8, 80, .8), (57.6, 88, .9), (45.4, 97, .8), (12, 57.6, .9), (30, 57.8, .8), (68, 57.8, .9), (92, 57.6, 1), (4, 49.6, .8),
              (89.6, 49.6, .9), (62.6, 77, .6), (75, 76, .5), (10.4, 94.6, .9), (34.6, 94.4, .8), (18.4, 76.6, .7), (96.4, 95, .8), (68, 22.6, .8), (90, 22.6, .9), (60.6, 39.4, .6), (84.4, 42.4, .8), (32.4, 92.8, .6)])


SEMUA = {}   # peta Nezu musim dingin diganti nezu.py (4 musim); berkas ini tinggal untuk pembantu yang dipakai warga.py
