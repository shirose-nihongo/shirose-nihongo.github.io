"""Asakusa: gerbang Kaminarimon berlentera besar di depan, jalan toko Nakamise, gerbang dan aula kuil Sensoji, pagoda di kiri, sungai Sumida dan Skytree di kanan.
Gerbang depan di (50, 82), aula di (50, 28), halte di (18, 92): cocok dengan scene `asakusa` di js/dunia.js."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import Tanah, bahan, kain, rng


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
        m = "hijautoko" if sisi < 0 else "nasi"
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
    lentera_besar(g, 0, .2, 3.3, 3, 6.2, "雷", "門")
    g.kotak("emas", 0, -1.9, 10.5, 6.6, .2, 2.1), g.kotak("hitam", 0, -2, 10.65, 6.2, .2, 1.8), g.tulis("金龍山", 0, -2.14, 11.55, 1.65, "emas", gemuk=.03)
    g.atap("irimoya", 26, 11.4, 5, h + 1.1, y=d / 2, naik=1.5, lekuk=.55)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a, q) for a in (-6.45, 6.45) for q in (0, d)], "r": [2.1 * s, 1.7 * s]}
    g.selesai()
    X, Y = rakit.dunia(x, y)
    rakit.LAMPU.append((X, Y - 6, 7, 2100, (1, .6, .34))), rakit.LAMPU.append((X, Y + 4, 6, 900, (1, .55, .3)))


def nakamise(x, sisi, y0, y1):
    """deret toko kecil sejajar jalan; sisi = arah jalan (+1 = jalan di kanan)"""
    g = rakit.G(x, y1)
    L = rakit.dunia(x, y0)[1] - rakit.dunia(x, y1)[1]
    w, h, n = 9, 5.4, 6
    g.kotak("batu", 0, L / 2, 0, w + .5, L + .4, .4), g.kotak("krem", 0, L / 2, .4, w, L, h)
    g.atap("pelana", L + 2, w + 3, 3, h + .2, x=0, y=L / 2, putar=True, m="genteng", naik=.3)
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
    for q in (L * .2, L * .55, L * .9):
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
    g.kotak("beton2", 0, 2, 0, 15, 8, 2.4), g.kotak("terang" if rakit.MALAM else "kacakota", 0, -2.05, .5, 14, .2, 1.4)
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


def asakusa():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("kertasmerah", "#ff3f24" if m else "#e2301c", .75, 0, nyala=.4 if m else .12), bahan("merahtua", "#8a2417", .8, .05), bahan("perunggu", "#6f6a4c", .45, .1), bahan("asap", "#f1f0ee", 1, 0)
    bahan("menarasky", "#a9c4ff" if m else "#e9eef5", .5, .03, nyala=.35 if m else 0), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6), bahan("langit", "#8fc8ee", .5, .06)
    t = Tanah("rumput")
    t.poli("beton", [(-5, -5), (105, -5), (105, 17), (-5, 17)])
    t.poli("air", [(73, 25.5), (105, 25.5), (105, 33), (73, 33), (70, 31), (70, 27.5)])
    t.poli("beton", [(72, 17), (105, 17), (105, 24.6), (72, 24.6)])
    t.poli("kerikil", [(5, 24), (71, 24), (71, 47), (5, 47)])
    t.poli("ubin", [(44, 26), (56, 26), (56, 84), (44, 84)])
    t.poli("ubin", [(-4, 65), (104, 65), (104, 86), (-4, 86)])
    t.poli("ubin", [(71, 34.5), (85, 34.5), (85, 38.5), (71, 38.5)]), t.poli("ubin", [(56, 38.5), (85, 38.5), (85, 42), (56, 42)])
    t.poli("trotoar", [(-4, 86), (104, 86), (104, 92.5), (-4, 92.5)]), t.poli("aspal", [(-4, 92.5), (104, 92.5), (104, 104), (-4, 104)])
    kota.garis_putus(t, [(-2, 98), (102, 98)])
    for i in range(7):
        t.poli("marka", [(46.2 + i * 1.2, 93.2), (46.9 + i * 1.2, 93.2), (46.9 + i * 1.2, 104), (46.2 + i * 1.2, 104)])
    t.bangun(4000)
    # kota di kejauhan
    for i, x in enumerate(np.arange(1, 101, 8.2)):
        teluk.menara(x, 9.5, 11, 6, (8, 11, 7, 9.5, 8.5, 10.5)[i % 6], ("beton2", "dindingputih", "langit", "krempucat", "beton3")[i % 5], 0)
    for x, w, h, mm in ((3, 10, 9, "dindingputih"), (11, 9, 11, "salem"), (31, 9, 9, "krempucat"), (70.5, 9, 9, "krem"), (78, 9, 11, "biru"), (99, 9, 9, "dindingputih")):
        teluk.menara(x, 17.5, w, 6, h, mm, 0)
    skytree(89, 23)
    # kuil: aula utama, gerbang dalam, pagoda
    b.balai(50, 28, 34, 14, H=8.5, tiang="merah", papan="浅草寺", s=1.22)
    b.pagoda(20, 40, s=1.02)
    b.gerbang(50, 46.5, 15, 8.4, merah=True, H=5, papan="宝蔵門", tingkat=2, s=1.02)
    g = rakit.G(50, 46.5, kelas="occ")
    lentera_besar(g, 0, .6, 4.2, 1.5, 3, "小", "舟")
    g.selesai()
    dupa(65, 40.5), omikuji(35, 41)
    b.jembatan(78, 34.8, 8, 17.5, 2.2)
    # Nakamise
    nakamise(39.6, 1, 50.5, 68.5), nakamise(60.4, -1, 50.5, 68.5)
    for y in (54, 58.7, 63.4, 68.3):
        untaian(y)
    kaminarimon(50, 84)
    # toko di kiri dan kanan
    kota.SKALA = 1.3
    kota.ruko(8.6, 63, 13.5, 2, "krem", (), "着物", "#7b3f8f"), kota.ruko(91.4, 63, 13.5, 2, "krem", ("jeruk", "tomat"), "甘味処", "#2f8f5b")
    kota.SKALA = 1.0
    b.machiya(24.4, 63.5, 18, 10, "#2f7d5b", "", "抹茶"), b.machiya(75.6, 63.5, 18, 10, "#c2452d", "", "煎餅")
    b.kios(15, 78, "#c8402f", "buah", s=1.2), b.kios(85, 78, "#2c5aa0", "kain", s=1.2)
    b.nobori(21, 77, "#c8402f", "団子"), b.nobori(91, 77, "#2c5aa0", "扇子"), b.payung(29.5, 80), b.payung(73, 80)
    becak(68, 90.4)
    kota.SKALA = 1.25
    kota.halte(18, 91, .85, tujuan="千駄木・秋葉原"), kota.mesin_minum(97.6, 68, "tomat")
    kota.mobil(76, 97.2, "kuningcat", 0, 1), kota.mobil(30, 101.6, "nasi", 180, 1)
    kota.SKALA = 1.0
    for x, y in ((38.4, 86), (61.6, 86), (45, 33), (55, 33)):
        b.lentera(x, y, 1.15)
    for x, y, j, q in ((4, 32, "sakura", 1.2), (9.5, 44, "sakura", 1.2), (31, 31.5, "daun", 1.1), (29.5, 46.5, "sakura", 1.1), (69.5, 47, "sakura", 1.15), (88, 42, "sakura", 1.25), (97, 40, "sakura", 1.25), (79.5, 47, "daun", 1.15), (3, 50, "daun", 1.15), (96, 50, "daun", 1.15),
                       (4, 82, "sakura", 1.15), (96, 88, "sakura", 1.15), (33, 91, "sakura", 1), (83, 91, "sakura", 1.05)):
        b.pohon(x, y, j, q)
    b.matsu(13, 34.5, 1), b.matsu(67, 33, .95)
    for x, y in ((28, 41), (12.5, 41), (90.5, 36), (7, 90.6), (44, 90.5), (56.5, 90.5), (72.5, 37)):
        b.semak(x, y, 1.05, "azalea")
    for x in (41, 59.5):
        b.bangku(x, 90, 0)
    kota.lampu_taman(((33, 75), (67, 75), (10, 88), (90, 88), (74, 43), (26, 90.5)))
    for x, y, z, p in ((50, 31, 8, 2200), (20, 43, 7, 1700), (50, 50, 7, 1100), (24.4, 68, 6, 800), (75.6, 68, 6, 800), (8.6, 68, 6, 700), (91.4, 68, 6, 700), (15, 80, 7, 700), (85, 80, 7, 700), (40, 44, 7, 700), (62, 44, 7, 700)):
        X, Y = rakit.dunia(x, y)
        rakit.LAMPU.append((X, Y, z, p, (1, .7, .42)))
    for z in (14, 22):   # pagoda disorot
        X, Y = rakit.dunia(20, 44)
        rakit.LAMPU.append((X, Y - 2, z, 1000, (1, .6, .34)))
