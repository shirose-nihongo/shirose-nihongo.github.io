"""Asakusa seperti peta wisata, susunan asli dilihat dari selatan (osm/asakusa.json.gz, data (c) OpenStreetMap contributors).
Poros kuil selatan-utara: Kaminarimon, Nakamise-dori (dipotong Shin-Nakamise), Hozomon, tempat dupa, Hondo Senso-ji.
Barat: pagoda lima tingkat, taman Denpoin, Hanayashiki. Timur: Asakusa Jinja, lonceng, Stasiun Tobu/Matsuya, jembatan rel Tobu,
Sungai Sumida + jembatan Azuma, Flamme d'Or dan menara Asahi, Tokyo Skytree paling jauh di seberang.
Jarak tidak seskala: bagian terkenal dibesarkan, sisanya dirapatkan."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import Tanah, bahan, kain, rng

POROS = 42   # x poros kuil (persen gambar)


def cahaya(x, y, z, daya, warna=(1, .7, .42)):
    X, Y = rakit.dunia(x, y)
    rakit.LAMPU.append((X, Y, z, daya, warna))


def lentera_besar(g, x, y, z, r, h, atas, bawah):
    """lentera kertas merah raksasa; z = tepi bawah, tulisan tegak dua baris"""
    n = 23
    jari = [r * (.72 + .28 * math.sin(math.pi * (.08 + .84 * i / (n - 1))) ** .6) * (1 if i % 2 else .965) for i in range(n)]
    g.tabung("kertasmerah", [(x, y, z + h * i / (n - 1)) for i in range(n)], jari, 32)
    for q in (z - .5, z + h):
        g.tiang("hitam", x, y, q, r * .78, .55, n=28), g.tiang("emas", x, y, q + .18, r * .8, .16, n=28)
    g.tiang("hitam", x, y, z + h + .5, .16, 1.6, n=8)
    for t, e in ((atas, .7), (bawah, .29)):
        g.tulis(t, x, y - r - .06, z + h * e, h * .47, "putih", gemuk=.07, tebal=.02), g.tulis(t, x, y - r - .12, z + h * e, h * .47, "hitam", gemuk=0, tebal=.02)


def kaminarimon(x, y, s=1.15):
    g = rakit.G(x, y, 0, s, "occ")
    d, h = 6, 12
    for a in (-8.6, -4.3, 4.3, 8.6):
        for q in (0, d):
            g.tiang("batu", a, q, 0, .85, .5), g.tiang("merah", a, q, .4, .58, h)
    for sisi in (-1, 1):   # bilik dewa angin dan dewa petir di balik kisi
        c = sisi * 6.45
        g.kotak("batumuda", c, d / 2, 0, 4.4, d, .9), g.kotak("merahtua", c, d - .3, .9, 3.8, .3, 6.6)
        g.kotak("merah", c, 0, .9, 3.6, .3, .5), g.kotak("merah", c, 0, 6.9, 3.6, .3, .6)
        m = "nasi" if sisi < 0 else "hijautoko"
        g.gumpal(m, c, 1.8, 2.7, 1.1, 1.3, .06, 8), g.gumpal(m, c, 1.7, 4.7, .68, 1, .04, 8), g.tabung("emas", [(c - 1.3, 2, 4.6), (c, 2.6, 6.2), (c + 1.3, 2, 4.6)], .16, 7)
        for q in np.linspace(-1.5, 1.5, 6):
            g.kotak("merah", c + q, -.05, 1.3, .12, .12, 5.7)
        for q in (2.6, 4, 5.4):
            g.kotak("merah", c, -.06, q, 3.5, .1, .12)
        g.kotak("putih", c, .05, 7.5, 3.7, .3, 1.6)
        b.lampion(g, c, -1.2, 8.1, "lampionk", .7)
    for q in (0, d):
        for z in (7.6, h - .3):
            g.kotak("merah", 0, q, z + 1.4 * (z < 9), 19.4, .7, .8)
        for a in np.linspace(-9, 9, 10):
            g.kotak("merah", a, q - .5, h + .5, .55, 1.7, .6)
    lentera_besar(g, 0, .2, 2.9, 3.45, 6.7, "雷", "門")
    g.kotak("emas", 0, -1.9, 10.5, 6.6, .2, 2.1), g.kotak("hitam", 0, -2, 10.65, 6.2, .2, 1.8), g.tulis("金龍山", 0, -2.14, 11.55, 1.65, "emas", gemuk=.03)
    g.atap("irimoya", 25, 10.4, 4.3, h + 1.1, y=d / 2, naik=1.5, lekuk=.55)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a, q) for a in (-6.45, 6.45) for q in (0, d)], "r": [2.1 * s, 1.7 * s]}
    g.selesai()
    X, Y = rakit.dunia(x, y)
    rakit.LAMPU.append((X, Y - 6, 7, 2100, (1, .6, .34))), rakit.LAMPU.append((X, Y + 4, 6, 900, (1, .55, .3)))


def nakamise(x, sisi, y0, y1, n=6):
    """deret toko kecil sejajar jalan; sisi = arah jalan (+1 = jalan di kanan)"""
    g = rakit.G(x, y1)
    L = rakit.dunia(x, y0)[1] - rakit.dunia(x, y1)[1]
    w, h = 9, 5.4
    g.kotak("batu", 0, L / 2, 0, w + .5, L + .4, .4), g.kotak("krem", 0, L / 2, .4, w, L, h)
    g.atap("pelana", L + 1, w + 1.4, 1.9, h + .2, x=0, y=L / 2, putar=True, m="gentenghijau", nok="gentenghijau", naik=.3)
    warna = ("#d8372c", "#2f8f5b", "#f0b83a", "#2c5bb8", "#d8372c", "#7b3f8f")
    for i in range(n):
        q, l = (i + .5) * L / n, L / n
        a = sisi * w / 2
        g.kotak("terang", a, q, 1, .2, l - 1, 3.6), g.kotak("merah", a + sisi * .1, q + l / 2, .4, .5, .5, h)
        g.kotak("papan", a + sisi * .9, q, .4, 1.6, l - 1, 1.2)
        for k in range(7):
            g.gumpal(("jeruk", "tomat", "sayur", "bungak", "sakura", "nasi")[(i + k) % 6], a + sisi * (.7 + .5 * (k % 2)), q - l / 2 + .9 + k * (l - 1.8) / 6, 1.85, .38, .9, .05, 5)
        for k in range(6):   # tenda bergaris condong ke jalan
            u, v = q - l / 2 + .2 + k * (l - .4) / 6, (l - .4) / 6
            p = [(a, u, 5.4), (a, u + v, 5.4), (a + sisi * 2.6, u + v, 4.4), (a + sisi * 2.6, u, 4.4)]
            g.mesh("putih" if k % 2 else kain(warna[i]), p, [(0, 1, 2, 3)[::-sisi]])
        b.lampion(g, a + sisi * 2.5, q, 3.5, "lampion", .5)
    # muka selatan: toko oleh-oleh menghadap pemain
    g.kotak("terang", 0, -.05, .8, w - 1.4, .2, 3.6), b.noren(g, 0, -.4, 4.9, w - 1, 1.6, "#d8372c" if sisi > 0 else "#2c5bb8")
    g.kotak("kayutua", -sisi * 2.3, -1.5, 4.9, 4.9, .3, 1.7), g.tulis("人形焼" if sisi > 0 else "雷おこし", -sisi * 2.3, -1.7, 5.75, 1.45 if sisi > 0 else 1.1, "emas", gemuk=.03)
    g.selesai()
    X, Y = rakit.dunia(x, y1)
    for q in (L * .25, L * .8):
        rakit.LAMPU.append((X + sisi * 8, Y + q, 5, 750, (1, .66, .36)))


def untaian(y, x0=42.4, x1=57.6, n=7, z=9.4):
    """untaian lampion melintang di atas jalan"""
    g = rakit.G((x0 + x1) / 2, y, kelas="occ")
    w = rakit.dunia(x1, y)[0] - rakit.dunia(x0, y)[0]
    zt = lambda t: z - 1.6 * 4 * t * (1 - t) * .5
    for s in (-1, 1):
        g.tiang("kayutua", s * w / 2, 0, 0, .16, z + .3, n=8)
    g.tabung("karet", [((t - .5) * w, 0, zt(t)) for t in np.linspace(0, 1, 14)], .06, 5)
    for i in range(n):
        t = (i + .5) / n
        b.lampion(g, (t - .5) * w, 0, zt(t) - .85, "lampionk" if i % 2 else "lampion", .58)
    g.selesai()


def skytree(x, y, H=22):
    g = rakit.G(x, y)
    jari = lambda t: 2.5 * (1 - t) ** 1.3 + .5
    g.kotak("beton2", 0, 2, 0, 8, 6, 2.4), g.kotak("terang" if rakit.MALAM else "kacakota", 0, -1.05, .5, 7, .2, 1.4)
    g.tabung("menarasky", [(0, 2, 2.4 + H * .78 * t) for t in np.linspace(0, 1, 9)], [jari(t) * .66 for t in np.linspace(0, 1, 9)], 16)
    for i in range(12):   # rangka silang
        for s in (-1, 1):
            g.tabung("menarasky", [(math.cos(i * math.pi / 6 + s * t * 2) * jari(t), 2 + math.sin(i * math.pi / 6 + s * t * 2) * jari(t), 2.4 + H * .78 * t) for t in np.linspace(0, 1, 15)], .1, 5)
    for t, r in ((.56, 2.5), (.75, 1.9)):   # dua dek pandang
        z = 2.4 + H * t
        g.tiang("nasi", 0, 2, z, r * .75, .6, r, 24), g.tiang("strip" if rakit.MALAM else "kacakota", 0, 2, z + .6, r, .8, n=24), g.tiang("nasi", 0, 2, z + 1.4, r, .4, r * .7, 24)
    g.tiang("nasi", 0, 2, 2.4 + H * .8, .42, H * .2, .16, 10), g.gumpal("lampumerah", 0, 2, 2.5 + H, .24, 1, 0, 6)
    g.selesai()
    X, Y = rakit.dunia(x, y)
    for z in (5, 13):
        rakit.LAMPU.append((X, Y - 5, z, 800, (.55, .7, 1)))


def dupa(x, y):
    """jokoro: tempayan dupa perunggu beratap"""
    g = rakit.G(x, y, 0, 1.15, "occ", (2.6, 1.7))
    g.kotak("batumuda", 0, 0, 0, 6.4, 5, .6)
    for a in (-2.6, 2.6):
        for q in (-1.9, 1.9):
            g.tiang("kayutua", a, q, .6, .22, 5.4)
    g.tabung("perunggu", [(0, 0, .6), (0, 0, 1.2), (0, 0, 2), (0, 0, 2.8), (0, 0, 3)], [.9, 1.5, 1.9, 1.75, 1.95], 20), g.tiang("abu", 0, 0, 2.95, 1.6, .1, n=18)
    for i in range(9):
        g.tiang("merah", math.cos(i * .7) * .9, math.sin(i * .7) * .9, 3, .06, 1, n=5)
    for i in range(5):
        g.gumpal("asap", .3 * math.sin(i * 1.7), 0, 4 + i * .35, .34 + .04 * i, .8, .1, 7)
    g.atap("irimoya", 8.6, 7.4, 2.3, 6, naik=.7)
    g.selesai()


def omikuji(x, y):
    """rak laci ramalan"""
    g = rakit.G(x, y, 0, 1.2, "occ", (2.4, 1.3))
    g.kotak("kayu", 0, 1, 0, 6, 2, 4.4)
    for i in range(6):
        for j in range(4):
            g.kotak("kayumuda", -2.4 + i * .96, -.04, 1 + j * .72, .84, .12, .6), g.gumpal("emas", -2.4 + i * .96, -.14, 1.3 + j * .72, .08, 1, 0, 4)
    g.atap("pelana", 7.6, 4, 1.3, 4.5, y=1, naik=.2, tebal=.3)
    g.kotak("merah", 0, -.7, 4.2, 5, .2, 1.3), g.tulis("おみくじ", 0, -.86, 4.86, 1, "putih", gemuk=.02)
    g.selesai()


def becak(x, y):
    """jinrikisha"""
    g = rakit.G(x, y, 0, 1.25, "occ", (2.7, 1.1))
    for q in (-1.1, 1.1):
        g.tabung("karet", [(math.cos(t) * 1.6, q, 1.6 + math.sin(t) * 1.6) for t in np.linspace(0, 2 * math.pi, 25)], .12, 6)
        for t in np.linspace(0, math.pi, 7)[:-1]:
            g.tabung("emas", [(math.cos(t) * 1.55, q, 1.6 + math.sin(t) * 1.55), (-math.cos(t) * 1.55, q, 1.6 - math.sin(t) * 1.55)], .05, 4)
        g.tabung("hitam", [(.4, q * .7, 1.7), (3, q * .7, 1.9), (5.4, q * .7, 2.2)], .1, 6)
    g.tabung("hitam", [(5.3, -.8, 2.2), (5.3, .8, 2.2)], .1, 6)
    g.kotak("hitam", 0, 0, 1.7, 2.6, 1.8, .4), g.kotak("merah", .1, 0, 2.1, 2.1, 1.7, .5), g.kotak("merah", -1, 0, 2.3, .45, 1.8, 1.9)
    v = [(-1.2 + 1.9 * math.sin(t), q, 4.2 + 1.5 * math.cos(t) - .3) for t in np.linspace(-.5, 1.4, 8) for q in (-1.05, 1.05)]
    g.mesh("merah", v, [f for i in range(7) for f in ((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2), (i * 2 + 2, i * 2 + 3, i * 2 + 1, i * 2))])
    g.selesai()


def hondo(x, y):
    """Kannon-do: atap irimoya sangat tinggi dan curam di atas panggung merah, lampion 志ん橋 di tengah tangga"""
    b.balai(x, y, 31, 14, H=11.5, h=7, tiang="merah", papan="浅草寺", s=1.14)
    g = rakit.G(x, y, 0, 1.14, "occ")
    lentera_besar(g, 0, -3.4, 2.2, 1.65, 2.9, "志ん", "橋")
    for a in (-7.5, 7.5):
        g.tabung("perunggu", [(a, -2.6, z) for z in (4.2, 4.6, 6.6, 7)], [.6, 1.15, 1.15, .6], 14)
    g.selesai()
    cahaya(x, y + 5, 8, 2300)


def hozomon(x, y, s=.82):
    """gerbang merah dua tingkat: lampion 小舟町 di tengah, dua lampion perunggu di sisinya"""
    b.gerbang(x, y, 15, 8.4, merah=True, H=5, papan="宝蔵門", tingkat=2, s=s)
    g = rakit.G(x, y, 0, s, "occ")
    lentera_besar(g, 0, -1, 2.9, 2.3, 4.5, "小", "舟")
    for a in (-5, 5):
        g.tabung("perunggu", [(a, -.6, z) for z in (3.6, 4.1, 6.4, 6.9)], [.7, 1.25, 1.25, .7], 14), g.tiang("hitam", a, -.6, 6.9, .12, 1, n=6)
    g.selesai()
    cahaya(x, y + 2, 6, 1100)


def torii_batu(x, y, s=1):
    g = rakit.G(x, y, 0, s, "occ", "tiang")
    for a in (-3.4, 3.4):
        g.tabung("batumuda", [(a, 0, 0), (a * .93, 0, 7.4)], [.5, .42])
    g.kotak("batumuda", 0, 0, 5.4, 7.6, .45, .55), g.kotak("batumuda", 0, 0, 7.3, 9, .8, .6), g.kotak("batu", 0, 0, 7.9, 9.4, 1, .35)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a, 0) for a in (-3.4, 3.4)], "r": [.6 * s, .6 * s]}
    g.selesai()


def jinja(x, y):
    """Asakusa Jinja: balai hitam-merah yang lebih rendah di timur Hondo, torii batu di depannya"""
    b.balai(x, y, 11, 8, H=4.6, h=4.8, tiang="merah", dinding="merahtua", papan="浅草神社", s=.84, karahafu=False)
    torii_batu(x, y + 10, .72)
    cahaya(x, y + 3, 5, 900)


def lonceng(x, y):
    """menara lonceng 時の鐘 di bukit Bentendo"""
    g = rakit.G(x, y, 0, .9, "occ", (3.2, 1.8))
    g.gumpal("daun", 0, 1, 0, 4, .35, .08, 9), g.kotak("batu", 0, 1, .6, 5, 5, 1.2)
    for a in (-2, 2):
        for q in (-.8, 2.8):
            g.tiang("merah", a, q, 1.8, .24, 4)
    g.tabung("perunggu", [(0, 1, z) for z in (2.6, 3, 4.6, 5.1)], [1.25, 1.1, .95, .3], 14)
    g.atap("irimoya", 7.6, 7, 2.6, 5.9, y=1, naik=.8)
    g.selesai()


def hanayashiki(x, y):
    """taman hiburan tertua di Jepang: menara Bee Tower dan rel roller coaster kecil"""
    g = rakit.G(x, y)
    g.kotak("batumuda", 0, 3, 0, 15, 8, .6), g.kotak("salem", 0, 1, .6, 13, 2, 2.6)
    g.kotak("merah", 0, -.15, 2.2, 9, .2, 1.8), g.tulis("花やしき", 0, -.35, 3.1, 1.5, "putih", gemuk=.03)
    g.tiang("putih", -3.5, 5, .6, .7, 15), g.tiang("tomat", -3.5, 5, 15.6, 1.8, .7, n=14), g.tiang("tomat", -3.5, 5, 16.3, 1.2, 1.4, .1, 14)
    for i, m in enumerate(("kuningcat", "biru", "tomat", "sayur", "magenta", "jingga")):   # gondola lebah
        a = i * math.pi / 3
        u, v = -3.5 + 3 * math.cos(a), 5 + 3 * math.sin(a)
        g.tabung("logam", [(-3.5, 5, 15.8), (u, v, 11.4)], .05, 4), g.gumpal(m, u, v, 10.8, .9, .9, 0, 7)
    rel = [(-6.5 + 13 * t, 4 + 2.4 * math.sin(t * 2 * math.pi), 5 + 2.6 * math.sin(t * 3 * math.pi)) for t in np.linspace(0, 1, 40)]
    for q in (-.4, .4):
        g.tabung("tomat", [(a, c + q, z) for a, c, z in rel], .17, 6)
    for a, c, z in rel[::3]:
        g.tiang("putih", a, c, .6, .12, z - .7, n=5)
    for a, c, z in rel[9:13]:
        g.kotak("kuningcat", a, c, z + .2, .9, 1.2, .9)
    g.selesai()
    cahaya(x, y + 2, 6, 900, (1, .6, .7))


def stasiun_tobu(x, y, s=.8):
    """Stasiun Tobu Asakusa (gedung Matsuya 1931): muka krem panjang, deret jendela lengkung, menara jam"""
    g = rakit.G(x, y, 0, s)
    g.kotak("batumuda", 0, 4.5, 0, 24, 10, .4), g.kotak("krem", 0, 4.5, .4, 23, 9, 11)
    for z in (3.9, 11.4):
        g.kotak("batumuda", 0, 4.5, z, 23.5, 9.5, .45)
    kaca = "terang" if rakit.MALAM else "kacakota"
    for a in np.linspace(-9.6, 9.6, 9):   # jendela lengkung tinggi
        g.kotak(kaca, a, -.05, 4.9, 1.5, .15, 4.6), g.gumpal(kaca, a, -.05, 9.5, .75, 1, 0, 8), g.kotak("putih", a, -.16, 4.9, .14, .1, 4.8)
    for a in np.linspace(-9.6, 9.6, 6):
        g.kotak(kaca, a, -.05, .7, 2.7, .15, 2.5)
    g.kotak("hijautoko", 0, -.7, 3.25, 22, 1.4, .3)
    g.kotak("krem", 0, 3, 11.4, 6, 5, 4.6), g.kotak("putih", 0, 3, 16, 6.6, 5.6, .45)
    g.tabung("putih", [(0, .45, 14), (0, .25, 14)], 1.35, 20), g.kotak("hitam", 0, .15, 14, .14, .05, 1), g.kotak("hitam", .3, .15, 13.95, .7, .05, .14)
    g.kotak("kayutua", 0, -.4, 10, 9, .25, 1.8), g.tulis("浅草駅 松屋", 0, -.6, 10.9, 1.35, "putih", gemuk=.02)
    g.selesai()
    cahaya(x, y + 2, 5, 1500)


def rel_tobu(x0, x1, y, z=4):
    """jembatan rel Tobu dari lantai dua stasiun menyeberangi Sumida, dengan kereta perak bergaris jingga"""
    g = rakit.G((x0 + x1) / 2, y, kelas="occ")
    L = rakit.dunia(x1, y)[0] - rakit.dunia(x0, y)[0]
    g.kotak("logam", 0, 0, z, L, 3.6, .5)
    for q in (-1.8, 1.8):
        g.kotak("besi", 0, q, z + .5, L, .18, .45)
    for a in np.linspace(-L / 2 + 2, L / 2 - 1, 5):
        g.tiang("batu", a, 0, -2.4, .65, z + 2.4)
    for i in range(3):   # tiga gerbong
        a = -L * .16 + i * 6.2
        g.kotak("nasi", a, 0, z + .8, 5.9, 2.6, 2.4), g.kotak("jingga", a, -1.34, z + 1.2, 5.9, .08, .45), g.kotak("kacagelap", a, -1.34, z + 1.9, 5, .08, .9), g.kotak("logam", a, 0, z + 3.2, 5.5, 2.2, .25)
    g.selesai()


def azumabashi(x0, x1, y):
    """jembatan Azuma: lengkung baja merah, geladak datar yang bisa dilewati"""
    g = rakit.G((x0 + x1) / 2, y, kelas="lantai")
    (X0, Y0), (X1, _), (_, Yb) = rakit.dunia(x0, y), rakit.dunia(x1, y), rakit.dunia(x0, y - 4.2)
    L, w = X1 - X0, (Yb - Y0) * 2
    g.kotak("beton", 0, 0, -.35, L, w, .6), g.kotak("aspal2", 0, 0, .25, L, w * .56, .05)
    for q in (-w / 2, w / 2):
        g.kotak("merah", 0, q, -.35, L, .35, .75)
        for t in (1.25, 2):
            g.tabung("merah", [(-L / 2, q, t), (L / 2, q, t)], .15, 6)
        for a in np.linspace(-L / 2, L / 2, 16):
            g.tiang("merah", a, q, .2, .17, 1.9, n=6)
        for a in np.linspace(-L / 2, L / 2, 4):
            g.tiang("merah", a, q, .2, .34, 3.1), g.gumpal("lampionk", a, q, 3.75, .5, 1.1, 0, 7)
    for i in range(3):   # tiga busur di muka selatan
        a = -L / 2 + (i + .5) * L / 3
        g.tabung("merah", [(a + (t - .5) * L / 3, -w / 2 - .3, -2.3 + 2.2 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 13)], .42, 8)
    for a in (-L / 6, L / 6):
        g.tiang("batu", a, -w / 2 - .3, -2.6, .8, 2.5)
    g.selesai()
    cahaya((x0 + x1) / 2, y, 5, 900)


def flamme_dor(x, y):
    """Flamme d'Or: aula granit hitam berbentuk cawan terbalik dengan obor emas raksasa di atasnya"""
    g = rakit.G(x, y)
    n = 4
    g.tabung("hitam", [(0, 3, 0), (0, 3, 2), (0, 3, 4.5), (0, 3, 7.5)], [2.2, 2.6, 3.5, 4.5], 20)
    g.tiang("kacagelap", 0, 3, 7.5, 4.6, .35, n=20)
    P = [(-1.6, 3, 8.1), (-1.9, 3, 9.6), (-.6, 3, 10.7), (1.4, 3, 10.9), (3.1, 3, 11.4), (4.4, 3, 12.6), (5.4, 3, 14)]
    g.tabung("emasasahi", P, [.8, 1.65, 2.05, 1.75, 1.2, .7, .08], 14)
    g.tiang("hitam", -1.2, 3, 7.8, 1, 1.2, n=12)
    g.selesai()


def menara_asahi(x, y):
    """gedung pusat Asahi: kaca keemasan seperti segelas bir, busa putih di puncak"""
    g = rakit.G(x, y)
    W, D = 7.6, 5
    g.kotak("birasahi", 0, D / 2, 0, W, D, 19)
    for z in np.arange(1.6, 18.5, 1.7):
        g.kotak("emasasahi", 0, D / 2, z, W + .12, D + .12, .18)
    for a in np.linspace(-W / 2, W / 2, 6):
        g.kotak("emasasahi", a, -.05, 0, .14, .1, 19)
    g.kotak("nasi", 0, D / 2, 19, W + .5, D + .5, 2.2)
    for i in range(9):
        g.gumpal("nasi", -3.6 + i * .9, .2 + .5 * (i % 2), 21.2, .8, .8, .05, 7)
    g.kotak("hitam", 0, -.2, 16.2, 5.6, .2, 1.8), g.tulis("Asahi", 0, -.38, 17.1, 1.6, "putih", gemuk=.03)
    g.selesai()
    cahaya(x, y - 2, 10, 900, (1, .75, .35))


def bus_air(x, y):
    """bus air Sumida bergaya kapal luar angkasa"""
    g = rakit.G(x, y, 0, 1, "hias")
    g.gumpal("logam", 0, 0, .1, 4.4, .3, 0, 14), g.gumpal("kaca", 0, 0, .9, 3, .4, 0, 12), g.gumpal("nasi", 0, 0, 1.75, 1.7, .25, 0, 10)
    g.selesai()


def yakatabune(x, y):
    """perahu pesiar beratap dengan deret lampion"""
    g = rakit.G(x, y, 0, 1, "hias")
    g.kotak("kayu", 0, 0, 0, 7.4, 2.8, .9), g.tabung("kayu", [(3.4, 0, .45), (5, 0, 1.3)], [.9, .15], 8), g.tabung("kayu", [(-3.4, 0, .45), (-4.4, 0, 1)], [.9, .25], 8), g.kotak("kayumuda", 0, 0, .9, 5.4, 2.4, 1.5), g.kotak("terang" if rakit.MALAM else "shoji", 0, -1.23, 1.2, 4.8, .06, .9)
    g.atap("pelana", 6.4, 3.4, 1.1, 2.4, m="hijautoko", nok="nok", naik=.4, tebal=.25)
    for i in range(6):
        b.lampion(g, -2.4 + i * .96, -1.6, 2, "lampion", .28)
    g.selesai()


def asakusa():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("kertasmerah", "#ff3f24" if m else "#e2301c", .75, 0, nyala=.4 if m else .12), bahan("merahtua", "#8a2417", .8, .05), bahan("perunggu", "#6f6a4c", .45, .1), bahan("asap", "#f1f0ee", 1, 0)
    bahan("menarasky", "#a9c4ff" if m else "#e9eef5", .5, .03, nyala=.35 if m else 0), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6), bahan("langit", "#8fc8ee", .5, .06)
    bahan("emasasahi", "#f2b21c", .35, .03, nyala=.5 if m else .06), bahan("birasahi", "#c98a22", .18, .05, nyala=.3 if m else 0), bahan("kacagelap", "#2c4358", .12, .04), bahan("aspal2", "#6d6b73", .9, .05), bahan("beton", "#c4bfb4", .85, .05), bahan("gentenghijau", "#5f8479", .7, .1)
    t = Tanah("rumput")
    t.poli("beton", [(-5, -5), (82, -5), (80, 13), (-5, 13)])
    t.poli("trotoar", [(-5, 61), (29, 61), (29, 104), (-5, 104)]), t.poli("trotoar", [(-5, 13), (13, 13), (13, 61), (-5, 61)])
    t.poli("beton", [(54, 58), (74.5, 58), (73, 90), (54, 90)])
    t.poli("kerikil", [(15, 16), (68, 16), (70, 55), (15, 55)])   # halaman kuil
    t.poli("trotoar", [(27, 56), (56, 56), (56, 84), (27, 84)])
    t.poli("ubin", [(37.5, 27), (46.5, 27), (46.5, 90), (37.5, 90)])   # poros kuil
    t.poli("ubin", [(30, 31), (54, 31), (54, 45), (30, 45)])   # pelataran Hondo
    t.poli("ubin", [(46, 35), (72, 37), (72, 40.5), (46, 39)]), t.poli("ubin", [(18, 45.5), (38, 45.5), (38, 49), (18, 49)])
    t.poli("ubin", [(-5, 57.5), (38, 57.5), (38, 60.5), (-5, 60.5)])   # Denpoin-dori
    t.poli("ubin", [(-5, 69.3), (75, 69.3), (75, 72.4), (-5, 72.4)])   # Shin-Nakamise
    # Sungai Sumida: dari timur laut ke selatan, tepi timur di seberang
    barat, timur = [(86, -5), (83, 22), (79, 45), (75.5, 66), (73.5, 82), (72, 104)], [(98.5, -5), (95, 22), (91.2, 45), (89.5, 66), (89, 82), (87.5, 104)]
    t.poli("beton", [(x - 2.6, y) for x, y in barat] + barat[::-1])   # teras Sumida
    t.poli("beton", timur + [(104, 104), (104, -5)])
    t.poli("air", barat + timur[::-1])
    # taman Denpoin: kolam di barat Nakamise
    t.poli("air", [(6, 46), (11, 44), (15.5, 46), (14.5, 50), (9.5, 51.5), (5.5, 49.5)])
    # Kaminarimon-dori menuju jembatan Azuma
    t.poli("trotoar", [(-5, 85), (73.6, 85), (72.6, 93.5), (-5, 93.5)])
    t.poli("aspal", [(-5, 93.5), (72.8, 93.5), (72.3, 101.5), (-5, 101.5)]), t.poli("trotoar", [(-5, 101.5), (72.2, 101.5), (72, 104), (-5, 104)])
    t.poli("aspal", [(88, 93.5), (104, 93.5), (104, 101.5), (87.7, 101.5)])
    kota.garis_putus(t, [(-2, 97.5), (71, 97.5)])
    for i in range(7):
        t.poli("marka", [(38.6 + i * 1.15, 94), (39.2 + i * 1.15, 94), (39.2 + i * 1.15, 101), (38.6 + i * 1.15, 101)])
    t.bangun(4000)

    # kuil
    hondo(POROS, 27)
    b.pagoda(20.5, 43.5, s=1.0)
    jinja(64.5, 30)
    hozomon(POROS, 58.5)
    dupa(POROS, 40), omikuji(29.5, 36.5), omikuji(55, 36.5)
    lonceng(59.5, 52)
    hanayashiki(7, 30)
    for x, y in ((33, 42), (51, 42)):
        b.lentera(x, y, 1.05)
    # Nakamise: dua ruas, dipotong Shin-Nakamise
    for y0, y1, n in ((61, 69.3, 4), (73, 81.5, 4)):
        nakamise(33.4, 1, y0, y1, n), nakamise(50.6, -1, y0, y1, n)
    for y in (71, 77):
        untaian(y, 36.8, 47.2, 5)
    kaminarimon(POROS, 89, 1.0)
    # timur: stasiun, rel, sungai, dan seberang
    stasiun_tobu(63.5, 81, .8)
    rel_tobu(70.5, 95, 71.5)
    azumabashi(72.2, 89.2, 97.5)
    yakatabune(83.5, 49), bus_air(79.5, 84)
    flamme_dor(92.4, 92.5)
    menara_asahi(94.4, 80)
    skytree(95, 45, 31)
    # barat: toko-toko dan taman
    b.machiya(21, 67, 15, 9, "#2f7d5b", "", "抹茶", s=.9), b.machiya(21, 80.5, 15, 9, "#c2452d", "", "煎餅", s=.9)
    kota.SKALA = 1.0
    kota.ruko(6, 68, 13, 2, "krem", (), "着物", "#7b3f8f", s=.95), kota.ruko(6, 83, 13, 2, "salem", ("jeruk", "tomat"), "甘味", "#2f8f5b", s=.95)
    b.matsu(3.5, 47, .85), b.matsu(18.5, 52, .8), b.batu(7.5, 53, .7), b.batu(17, 45.5, .6)
    # kota di kejauhan dan di seberang sungai
    for i, x in enumerate(np.arange(2, 80, 8.4)):
        teluk.menara(x, 8.5, 11.5, 6, (6, 8, 5, 7, 6.5, 8)[i % 6], ("beton2", "dindingputih", "langit", "krempucat", "beton3")[i % 5], 0)
    for x, y, w, h, mm in ((4, 19, 9, 7, "salem"), (101, 30, 7, 9, "krempucat"), (100, 58, 7, 8, "beton2"), (101.5, 44, 6, 7, "dindingputih"), (99.5, 16, 7, 6, "beton3")):
        teluk.menara(x, y, w, 6, h, mm, 0)
    # jalan depan
    becak(68, 90.5)
    becak(52.5, 91)
    kota.SKALA = 1.2
    kota.halte(18, 91.5, .8, tujuan="千駄木・秋葉原"), kota.mesin_minum(2.5, 90, "tomat")
    kota.SKALA = 1.0
    b.nobori(30.5, 85.5, "#c8402f", "人形焼"), b.nobori(56, 85.5, "#2c5aa0", "扇子")
    # pohon: sakura Taman Sumida, ginkgo halaman kuil
    for x, y, j, q in ((77, 20, "sakura", .85), (75.5, 28, "sakura", .9), (74, 36, "sakura", .9), (72.8, 44, "sakura", .9), (71.5, 52, "sakura", .9), (70, 60, "sakura", .85),
                       (76, 13, "daun", .8), (69, 20, "daun", .9), (60, 17, "ginkgo", .9), (25, 17, "ginkgo", .9), (17, 22, "daun", .9), (28, 29, "sakura", .8), (15, 34, "sakura", .9),
                       (2.5, 39, "sakura", .9), (24, 53, "daun", .75), (71, 27, "ginkgo", .8), (68, 47, "sakura", .85), (65, 58, "daun", .8), (59, 63, "sakura", .75),
                       (92, 60, "sakura", .6), (91.8, 31, "sakura", .6), (2, 103, "sakura", .8)):
        b.pohon(x, y, j, q)
    for x, y in ((25, 40), (59, 44), (57, 57), (27, 52), (67, 66)):
        b.semak(x, y, .85, "azalea")
    for x in (24, 61):
        b.bangku(x, 88, 0)
    kota.lampu_taman(((10, 86), (33, 91), (50.5, 85.5), (71, 86), (32, 47), (53, 47), (72, 33), (70.5, 66)))
    for x, y, z, p in ((POROS, 48, 7, 1100), (20.5, 47, 7, 1700), (21, 70, 6, 800), (21, 84, 6, 800), (6, 72, 6, 700), (6, 87, 6, 700), (29, 40, 7, 700), (55, 40, 7, 700)):
        cahaya(x, y, z, p)
    for z in (14, 22):   # pagoda disorot
        cahaya(20.5, 47, z, 1000, (1, .6, .34))
