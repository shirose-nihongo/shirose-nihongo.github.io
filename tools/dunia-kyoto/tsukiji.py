"""Tsukiji Outer Market (築地場外市場): lorong sempit kedai hasil laut, konter sushi, tamagoyaki, toko pisau, kerang panggang, tuna, tiram, stroberi;
di kiri kuil Tsukiji Hongwanji (築地本願寺) bergaya India dengan kubah batu.

Denah dipadatkan: Hongwanji di barat laut digambar di kiri, pasar luar di kanan sebagai tiga deret kedai menghadap selatan dengan dua lorong mendatar
dan dua gang tegak. Nama usaha rekaan, tanpa logo asli."""
import math

import numpy as np

import ameyoko as am
import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import G, Tanah, bahan, dunia, kain, rng
from sendagi import cakram, pohon_musim
from shibuya import HANGAT, MERAH, bahan_neon, gapura, neon, papan


def dagangan(g, jenis, x, y, z, w):
    """dagangan khas Tsukiji di atas meja selebar w; jenis lain diteruskan ke ameyoko.barang"""
    xs = np.linspace(x - w / 2 + .6, x + w / 2 - .6, max(3, int(w / 1.1)))
    if jenis == "tamago":   # balok telur dadar kuning bertumpuk
        for i, a in enumerate(xs):
            for k in range(2):
                g.kotak("kuningtelur", a, y + .7 + k * .5, z + k * .35, .9, .5, .45)
    elif jenis == "tuna":   # balok tuna merah dan potongan berlemak
        g.kotak("putih", x, y + 1, z, w, 2, .25)
        for i, a in enumerate(xs):
            g.kotak("tuna" if i % 3 else "salem", a, y + .5 + .5 * (i % 2), z + .25, .9, .6, .45)
    elif jenis == "pisau":   # bilah pisau dipajang tegak di papan
        g.kotak("kayutua", x, y + 1.6, z, w, .3, 2.2)
        for i, a in enumerate(np.linspace(x - w / 2 + .5, x + w / 2 - .5, int(w / .55))):
            g.kotak("logam", a, y + 1.4, z + .9, .22, .06, 1.1), g.kotak("kayutua" if i % 2 else "hitam", a, y + 1.4, z + .3, .12, .1, .6)
    elif jenis == "kerang":   # panggangan arang dengan kerang hotate dan asap
        g.kotak("besi", x, y + 1, z, w, 1.8, .4)
        for i, a in enumerate(xs):
            g.gumpal("kerang", a, y + .7 + .5 * (i % 2), z + .5, .45, .3, .05, 8), g.gumpal("jeruk", a, y + .7 + .5 * (i % 2), z + .62, .2, .5, 0, 5)
        for k in range(4):
            g.gumpal("asap", x + math.sin(k * 1.7) * .8, y + 1, z + 1.4 + k * .6, .5 + k * .12, .8, .1, 7)
    elif jenis == "tiram":   # tiram di atas es
        g.kotak("putih", x, y + 1, z, w, 2, .25)
        for i, a in enumerate(xs):
            g.gumpal("batu", a, y + .6 + .5 * (i % 2), z + .35, .5, .35, .25, 6), g.gumpal("nasi", a, y + .6 + .5 * (i % 2), z + .5, .25, .4, .1, 5)
    elif jenis == "stroberi":
        for i, a in enumerate(xs):
            g.kotak("putih", a, y + .9, z, .9, .9, .3)
            for k in range(4):
                g.gumpal("tomat", a - .2 + .4 * (k % 2), y + .7 + .4 * (k // 2), z + .45, .2, 1, .1, 5)
    elif jenis == "teh":   # kaleng teh hijau
        for i, a in enumerate(xs):
            g.tiang(("hijautoko", "nasi", "kayutua")[i % 3], a, y + .9, z, .35, 1.1, n=10)
    elif jenis == "sushi":   # piring sushi di atas konter kayu putih
        g.kotak("kayumuda", x, y + 1, z, w, 1.8, .15)
        for i, a in enumerate(xs):
            g.kotak("hitam", a, y + .9, z + .15, .9, .7, .1)
            for k in range(3):
                g.kotak("nasi", a - .25 + k * .25, y + .9, z + .25, .2, .45, .2), g.kotak(("tuna", "salem", "kuningtelur")[(i + k) % 3], a - .25 + k * .25, y + .9, z + .45, .22, .5, .1)
    else:
        am.barang(g, jenis, x, y, z, w)


def kedai(x, y, lebar, jenis, nama, warna, noren=None, lantai=2):
    """kedai pasar kecil: lantai dasar terbuka dengan meja dagangan, papan nama, lantai atas berjendela"""
    w = 2 * abs(dunia(x + lebar / 2, y)[0] - dunia(x, y)[0]) - .3
    d, H = 9, 5.8 + 3.6 * (lantai - 1)
    g = G(x, y)
    g.kotak("dakabu", 0, d / 2, 0, w + .4, d + .4, .3)
    g.kotak("krempucat" if lantai > 1 else "dindingabu", 0, d / 2 + .6, .3, w, d - 1.2, H)
    g.kotak("terang", 0, 1.3, .3, w - 1, .2, 4.4)
    kota.atap_datar(g, w, d, H + .3)
    if jenis == "sushi":   # konter dengan bangku bundar
        g.kotak("kayumuda", 0, .2, 0, w - 1.2, 1.4, 1.5)
        dagangan(g, "sushi", 0, -.8, 1.5, w - 1.6)
        for a in np.linspace(-w / 2 + 1.2, w / 2 - 1.2, 4):
            g.tiang("merah", a, -1.6, 0, .4, 1, n=10)
    else:
        g.kotak("papan", 0, .4, 0, w - 1, 1.8, 1.3)
        dagangan(g, jenis, 0, -.5, 1.3, w - 1.4)
        am.harga(g, -w / 4, -.6, .4, ("1000円", "500円", "800円")[len(nama) % 3])
    if noren:
        b.noren(g, 0, -.15, 5.3, w - 1.2, 1.4, noren)
    else:
        kota.kanopi(g, 0, -.1, 5.2, w - .3, 1.6, am.WARNA.get(warna, "#2f67a8"))
    g.kotak("karet", 0, -.2, 5.4, w - .4, .4, 1.9), g.kotak(warna, 0, -.3, 5.5, w - .8, .3, 1.7)
    g.tulis(nama, 0, -.5, 6.35, min(1.25, (w - 1.4) / len(nama)), "nputih")
    if lantai > 1:
        for a in np.linspace(-w / 4, w / 4, 2):
            kota.jendela(g, a, 0, 8.1, 2, 1.3, None, rng.random() < .4)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 3, 4.6, 650, HANGAT))


def hongwanji(x, y, s=1.0):
    """Tsukiji Hongwanji: aula batu bergaya India kuno, kubah teratai di tengah, dua menara berkubah kecil, tangga lebar"""
    g = G(x, y, 0, s)
    w, d, h = 40, 16, 9
    g.kotak("batu", 0, d / 2, 0, w + 6, d + 6, 1)
    for i in range(5):   # tangga depan
        g.kotak("batumuda", 0, -1.5 - i * .8, 0, 16 - i * .6, .9, 1 - i * .2)
    g.kotak("batuhong", 0, d / 2, 1, w, d, h)
    g.kotak("batuhong", 0, d / 2, 1 + h, w + .8, d + .8, .6)
    for a in np.linspace(-w / 2 + 2, w / 2 - 2, 9):   # pilaster dan jendela lengkung
        g.kotak("batumuda", a, -.15, 1, .8, .3, h)
    for a in np.linspace(-w / 2 + 4.25, w / 2 - 4.25, 8):
        if abs(a) > 5:
            g.kotak("batugelap", a, -.12, 2.5, 2, .2, 4), g.tiang("batugelap", a, -.12, 6.5, 1, .2, n=10)
    # serambi tengah dengan lengkung besar
    g.kotak("batuhong", 0, -1.2, 1, 12, 2.6, h + 2.4)
    g.kotak("batugelap", 0, -2.55, 1, 5, .2, 6.6), cakram(g, "batugelap", 0, -2.5, 7.6, 2.5, .1, 20)
    cakram(g, "batumuda", 0, -2.6, 9.2, 1.4, .1, 16)
    g.kotak("emas", 0, -2.6, h + 1.6, 7, .1, 1.2), g.tulis("築地本願寺", 0, -2.7, h + 2.2, .95, "hitam", tebal=.02)
    # kubah teratai tengah
    zs = np.linspace(0, 1, 14)
    prof = [7 * math.sin(math.pi * (.15 + .7 * t)) ** .8 * (1 - t ** 3) + .3 for t in zs]
    g.tabung("batuhong", [(0, d / 2, 1 + h + .6 + t * 8.5) for t in zs], prof, 28)
    for k in range(12):   # rusuk kubah
        a = k * math.pi / 6
        g.tabung("batumuda", [(math.cos(a) * (p + .05), d / 2 + math.sin(a) * (p + .05), 1 + h + .6 + t * 8.5) for t, p in zip(zs, prof)], .14, 4)
    g.tiang("emas", 0, d / 2, 1 + h + 9, .25, 2.2, .05, 8)
    # dua menara samping berkubah kecil
    for s in (-1, 1):
        tx = s * (w / 2 - 2.5)
        g.tiang("batuhong", tx, 2.5, 1, 2.4, h + 4.5, n=16)
        g.tabung("batuhong", [(tx, 2.5, 1 + h + 4.5 + t * 3.6) for t in zs], [2.6 * math.sin(math.pi * (.15 + .7 * t)) ** .8 * (1 - t ** 3) + .15 for t in zs], 18)
        g.tiang("emas", tx, 2.5, 1 + h + 8, .12, 1.4, .03, 6)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 6, 8, 1600, HANGAT)), rakit.LAMPU.append((X, Y + 6, 20, 900, HANGAT))


def tsukiji():
    bahan_neon()
    bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("kacakota", "#4f86ab", .12, .08)
    for n, w in (("kuningtelur", "#f4c430"), ("tuna", "#c8283a"), ("kerang", "#f0e2cc"), ("batuhong", "#d9cbb3"), ("asap", "#f1f0ee")):
        bahan(n, w, .8, .1)
    t = Tanah("beton")
    t.poli("ubin", [(-5, 55), (40, 55), (40, 86), (-5, 86)])   # halaman kuil
    t.jalan("batu", [(20, 58), (20, 72), (20, 87)], 7)
    t.poli("aspal", [(40, -5), (44.5, -5), (44.5, 86), (40, 86)])   # Shin-Ohashi-dori
    t.poli("kerikil", [(44.5, 40), (105, 40), (105, 86), (44.5, 86)])
    for y0, y1 in ((46, 58.6), (64, 76.6)):   # lorong pasar
        t.poli("trotoar", [(44.5, y0), (105, y0), (105, y1), (44.5, y1)])
    for x0, x1 in ((61, 64), (81, 84)):   # gang tegak
        t.poli("trotoar", [(x0, 44), (x1, 44), (x1, 86), (x0, 86)])
    t.poli("trotoar", [(-5, 86), (105, 86), (105, 105), (-5, 105)])
    t.bangun(3000)

    # kota di belakang
    for i, x in enumerate(np.arange(2., 104, 9.5)):
        teluk.menara(x, 30 if x > 44 else 22, 10, 7, (8, 10, 7, 9, 8.5, 11)[i % 6], ("beton2", "dindingputih", "krempucat", "beton3", "salem")[i % 5], 0)
    hongwanji(20, 55, 1.3)
    for x, y, j in ((2, 62, "sakura"), (38, 62, "sakura"), (3, 78, "daun"), (37, 78, "sakura"), (1, 30, "daun"), (39, 30, "daun"), (1, 16, "sakura"), (39, 16, "sakura")):
        b.pohon(x, y, pohon_musim(j), .85)
    for x in (12, 28):
        b.lentera(x, 66, .9)
    for x in (9, 31):
        b.bangku(x, 79)
    # pasar luar: tiga deret kedai
    S = [(46.75, 9.5), (56.25, 9.5), (68.25, 8.5), (76.75, 8.5), (88, 8), (96, 8)]
    deret = {
        46: (("kering", "鰹節", "jingga", None), ("rempah", "漬物", "hijautoko", None), ("tamago", "玉子焼", "kuningtoko", "#f4c430"),
             ("teh", "日本茶", "hijautoko", None), ("sushi", "すし処", "karet", "#2b2b33"), ("permen", "和菓子", "magenta", None)),
        64: (("sushi", "海鮮丼", "biru", "#2f67a8"), ("tiram", "牡蠣", "biru", None), ("ikan", "鮮魚", "biru", None),
             ("kering", "乾物", "kayutua", None), ("tuna", "まぐろ", "merahtoko", None), ("teh", "お茶", "hijautoko", None)),
        82: (("tuna", "鮪 まぐろ", "merahtoko", None), ("tamago", "玉子焼", "kuningtoko", "#f4c430"), ("kerang", "帆立焼", "jingga", None),
             ("sushi", "寿司", "karet", "#2b2b33"), ("pisau", "包丁", "birutua", None), ("stroberi", "いちご", "merahtoko", None)),
    }
    for y, isi in deret.items():
        for (x, l), (j, nama, warna, nr) in zip(S, isi):
            kedai(x, y, l, j, nama, warna, nr, 2 if y == 46 else 1)
    gapura(62.5, 86.6, "築地場外市場", "biru", "merahtoko", .9)
    for x, w, t_ in ((51, "#c8402f", "鮮魚"), (73, "#2f67a8", "寿司"), (92, "#e0a13a", "玉子")):
        b.nobori(x, 59.6, w, t_)
    b.peti(70, 72, .7, 0), b.peti(90, 56, .7, 1), b.peti(50, 72.6, .7, 0)
    # trotoar depan
    kota.SKALA = 1.25
    kota.halte(11, 93.4, .85, tujuan="築地・銀座"), kota.mesin_minum(97.6, 89, "biru")
    kota.SKALA = 1.0
    kota.lampu_taman(((26, 88.4), (42, 88.4), (75, 88.4), (12, 72), (28, 72)))
    for x in (50, 86):
        b.bangku(x, 97.4)
