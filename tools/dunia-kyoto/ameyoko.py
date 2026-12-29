"""Ameyoko (アメ横, Ameya-Yokochō): pasar ramai di bawah dan di samping rel layang JR antara Ueno dan Okachimachi.

Denah dipadatkan: rel layang mendatar di tengah (kiri = utara/Ueno, kanan = selatan/Okachimachi), toko-toko di kolong rel menghadap jalan pasar,
deret lapak terbuka (ikan, cokelat sekantong, buah tusuk, rempah, sepatu/baju, izakaya bangku jalan) di antara jalan pasar dan trotoar depan.
Gerbang アメ横 menyambut pemain yang datang dari halte Ueno di kiri bawah. Nama usaha rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import G, Tanah, bahan, dunia, kain, persen, rng
from sendagi import cakram, pohon_musim
from shibuya import HANGAT, MERAH, bahan_neon, gapura, gedung_kota, neon, rel_layang

REL = 61     # garis tengah rel layang (persen y)
Z = 11       # tinggi geladak rel
LAPAK = 86   # garis depan deret lapak


def barang(g, jenis, x, y, z, w):
    """dagangan di atas meja selebar w, depan meja di y lokal"""
    n = max(3, int(w / 1.1))
    xs = np.linspace(x - w / 2 + .6, x + w / 2 - .6, n)
    if jenis == "ikan":   # ikan di atas es, kepiting merah, balok tuna
        g.kotak("putih", x, y + 1, z, w, 2, .25)
        for i, a in enumerate(xs):
            if i % 3 == 1:
                g.gumpal("tomat", a, y + .7, z + .45, .5, .45, .1, 7)
            else:
                g.gumpal("ikan", a, y + .5 + .5 * (i % 2), z + .35, .7, .28, .02, 6)
            g.gumpal("merah" if i % 4 == 0 else "ikan", a, y + 1.5, z + .4, .55, .35, .05, 6)
    elif jenis == "coklat":   # tumpukan cokelat dan kue kering dalam kantong
        for i, a in enumerate(xs):
            for k in range(3):
                g.kotak(("kayutua", "emas", "merah", "biru", "jingga")[(i + k) % 5], a, y + .6 + k * .45, z + k * .3, .85, .45, .75 + k * .1)
    elif jenis == "buah":   # buah tusuk dalam etalase kaca
        g.kotak("kacabening", x, y + 1, z, w, 1.8, 1.2)
        for i, a in enumerate(xs):
            g.tiang(("kuningcat", "daunm", "tomat", "jeruk", "sakura")[i % 5], a, y + .9, z + .15, .28, 1.2, n=6), g.tiang("kayumuda", a, y + .9, z + 1.3, .05, .7, n=4)
    elif jenis == "rempah":   # bak bumbu dan teh
        for i, a in enumerate(xs):
            g.tiang("papan", a, y + .9, z, .48, .5, n=10), g.gumpal(("jeruk", "tomat", "kuningcat", "cokelatmuda", "sayur", "batugelap")[i % 6], a, y + .9, z + .5, .44, .5, .2, 6)
    elif jenis == "sepatu":   # rak kotak sepatu warna-warni
        for i, a in enumerate(xs):
            for k in range(3):
                g.kotak(("putih", "biru", "tomat", "hitam", "kuningcat", "hijautoko")[(i * 2 + k) % 6], a, y + .9, z + k * .55, .85, 1.1, .45)
    elif jenis == "baju":   # baju tergantung
        g.tabung("logam", [(x - w / 2 + .3, y + .4, z + 3), (x + w / 2 - .3, y + .4, z + 3)], .06, 5)
        for i, a in enumerate(xs):
            g.kotak(kain(("#c8485a", "#3f6fa8", "#e0a13a", "#6f9f5f", "#f4efe4", "#2b2b33")[i % 6]), a, y + .4, z + .7, .8, .3, 2.2)
    elif jenis == "kering":   # karung hasil laut kering
        for i, a in enumerate(xs):
            g.gumpal(("anyam", "cokelatmuda", "kayumuda")[i % 3], a, y + .9, z + .4, .5, .75, .2, 7)
            g.kotak("cokelatmuda", a, y + .35, z + .1, .7, .05, .9)
    elif jenis == "permen":   # toples permen
        for i, a in enumerate(xs):
            g.tiang("kacabening", a, y + .9, z, .4, 1.1, n=10)
            g.gumpal(("sakura", "kuningcat", "hijautoko", "tomat", "biru")[i % 5], a, y + .9, z + .45, .32, 1.2, .2, 6)


def harga(g, x, y, z, teks="1000円"):
    g.kotak("kuningtoko", x, y, z, len(teks) * .45 + .4, .08, .8), g.tulis(teks, x, y - .06, z + .4, .5, "merahtoko", tebal=.01)


JENIS = (("ikan", "鮮魚", "biru"), ("coklat", "チョコ", "merahtoko"), ("buah", "果物", "hijautoko"), ("rempah", "乾物", "kayutua"),
         ("sepatu", "靴", "birutua"), ("permen", "菓子", "magenta"), ("baju", "衣料", "ungutoko"), ("kering", "珍味", "jingga"))


WARNA = {"biru": "#2f67a8", "merahtoko": "#d8322f", "hijautoko": "#1f7a68", "kayutua": "#7a5230", "birutua": "#22406e", "magenta": "#b8315f", "ungutoko": "#5b3a8c", "jingga": "#ee8a36"}


def gado(x0, x1, mulai=0):
    """deret toko di kolong rel layang, menghadap jalan pasar (selatan)"""
    (A, Y), (B, _) = dunia(x0, REL), dunia(x1, REL)
    g = G(*persen(((A + B) / 2, Y, 0)))
    L, f = B - A, -4.2
    g.kotak("dakabu", 0, .6, 0, L, 7.2, Z - .6)
    g.kotak("dakterang", 0, f - .2, Z - 1.8, L, .5, 2.1)   # muka geladak
    n = max(1, round(L / 10))
    w = L / n
    for i in range(n):
        cx = -L / 2 + (i + .5) * w
        jenis, nama, warna = JENIS[(mulai + i) % len(JENIS)]
        g.kotak("dakabu", cx - w / 2, f, 0, 1.1, 1.1, Z - 1.8)
        g.kotak("terang", cx, f + 2.4, .3, w - 1.4, .2, 5.4)
        g.kotak("papan", cx, f + .9, 0, w - 1.8, 1.8, 1.3)
        barang(g, jenis, cx, f, 1.3, w - 2)
        harga(g, cx - w / 4, f - .1, .4), harga(g, cx + w / 4, f - .1, .4, "500円")
        kota.kanopi(g, cx, f + .4, 6, w - 1.1, 1.8, WARNA[warna])
        g.kotak("karet", cx, f - .05, 6.3, w - 1.2, .3, 2.6), g.kotak(warna, cx, f - .15, 6.45, w - 1.6, .3, 2.3)
        g.tulis(nama, cx, f - .35, 7.6, 1.5, "nputih")
        for s in (-1, 1):
            b.lampion(g, cx + s * (w / 2 - .9), f - 1.4, 4.6, "lampion", .45)
        if i % 2:   # papan tegak di tiang
            uk = .8
            g.kotak("nasi", cx - w / 2, f - .7, 1.6, 1.4, .3, 3.9), g.kotak(warna, cx - w / 2, f - .9, 1.7, 1.15, .1, 3.7)
            for k, c in enumerate(("安", "い", "よ")):
                g.tulis(c, cx - w / 2, f - .98, 4.75 - k * 1.15, uk, "nputih", tebal=.02)
    for k in np.arange(-L / 2 + 12, L / 2 - 6, 26):   # papan アメ横 di muka geladak
        g.kotak("nasi", k, f - .5, Z - 1.6, 11, .2, 1.7), g.tulis("アメ横", k, f - .62, Z - .75, 1.35, "merahtoko")
    g.selesai()
    for i in range(n):
        X = A + (i + .5) * w
        rakit.LAMPU.append((X, Y - 6, 5, 700, HANGAT))


def lapak(x, w, jenis, nama, warna, kanopi, izakaya=False):
    """lapak pasar terbuka sedalam 9 menghadap trotoar depan; atap terpal bergaris supaya dagangan terlihat dari atas"""
    d, h = 9, 5.8
    g = G(x, LAPAK)
    g.kotak("dakabu", 0, d / 2, 0, w + .4, d + .4, .3)
    g.kotak("dindinggelap", 0, d - .3, .3, w, .5, h + 1)
    for a in (-w / 2, w / 2):
        g.kotak("dindingabu", a, d / 2, .3, .4, d, h)
    m = max(4, round(w / 1.6))
    for i in range(m):   # terpal bergaris miring ke depan, celah di tengah memperlihatkan dagangan
        a, l = -w / 2 + (i + .5) * w / m, w / m
        c = "putih" if i % 2 else kain(kanopi)
        for y0, y1, z0, z1 in ((d * .62, d, h + .9, h + 1.4),):
            g.mesh(c, [(a - l / 2, y0, z0), (a + l / 2, y0, z0), (a + l / 2, y1, z1), (a - l / 2, y1, z1)], [(0, 1, 2, 3)])
    g.kotak("kuningtoko" if not izakaya else "merahtoko", 0, -.2, h + .2, w + .5, .5, 2.1)
    g.tulis(nama, -w / 6 if not izakaya else -w / 8, -.5, h + 1.25, 1.45, "merahtoko" if not izakaya else "nputih")
    g.tulis("アメ横" if not izakaya else "生ビール", w / 2.6, -.5, h + 1.25, .95, "karet" if not izakaya else "nkuning")
    for k in range(-1, 2):   # bohlam telanjang
        g.gumpal("nputih", k * w / 3, 1.5, h - .4, .25, 1, 0, 6)
    if izakaya:
        g.kotak("papan", 0, 5, 0, w - 2, 1.2, 2.2), g.kotak("kayumuda", 0, 4.6, 2.2, w - 1.8, 1.6, .2)
        b.noren(g, 0, -.1, h, w - 3, 1.4, "#2b2b33", "やきとり")
        for a in np.linspace(-w / 2 + 1.4, w / 2 - 1.4, 5):
            b.lampion(g, a, -.6, h - 2, "lampion", .5)
        for a in np.linspace(-w / 2 + 2, w / 2 - 2, 4):   # meja peti bir dan bangku bundar di jalan
            g.kotak("tomat", a, 1.4, 0, 1.4, 1.1, 1.4), g.kotak("kayumuda", a, 1.4, 1.4, 1.9, 1.5, .12)
            for s in (-1.3, 1.3):
                g.tiang("biru", a + s, .8, 0, .38, .9, n=10)
        for a in np.linspace(-w / 2 + 1.5, w / 2 - 1.5, 6):
            g.gumpal("emas", a, 4.6, 2.65, .22, 1.6, 0, 6)
        g.kotak("dakabu", 0, d / 2 + 1, h + .3, w + .6, d - 1.4, .4)
    else:
        for r, q in enumerate((1.4, 3.6, 5.8)):   # tiga baris meja bertingkat
            g.kotak("papan", 0, q + .7, 0, w - 1.2, 1.8, 1.1 + r * .8)
            barang(g, jenis[r % len(jenis)], 0, q - .2, 1.1 + r * .8, w - 1.6)
        for a in np.linspace(-w / 2 + 1.5, w / 2 - 1.5, 4):
            harga(g, a, -.2, .35, ("1000円", "500円", "3コ1000円", "300円")[int(abs(a)) % 4])
        kota.kanopi(g, 0, -.1, h + .1, w + .2, 1.8, kanopi)
    g.selesai()
    X, Y = dunia(x, LAPAK)
    rakit.LAMPU.append((X, Y - 3, 4.5, 700 if not izakaya else 1100, MERAH if izakaya else HANGAT))

def papan_arah(x, y, teks, panah):
    """rambu arah stasiun"""
    g = G(x, y, 0, 1, "occ", (.5, .4))
    g.tiang("logam", 0, 0, 0, .14, 6.4)
    g.kotak("birutua", 0, -.2, 4.4, len(teks) * 1.05 + 2.2, .15, 1.6)
    g.tulis(f"{panah} {teks}" if panah == "←" else f"{teks} {panah}", 0, -.3, 5.2, .9, "nputih", tebal=.02)
    g.selesai()


def ameyoko():
    bahan_neon()
    bahan("keretabiru", "#38a8de", .8, .06), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("kacakota", "#4f86ab", .12, .08)
    t = Tanah("beton")
    t.poli("aspal", [(-5, 30), (105, 30), (105, 61), (-5, 61)])
    t.poli("ubin", [(-5, 63.4), (105, 63.4), (105, 81), (-5, 81)])   # jalan pasar
    for x0, x1 in ((16.4, 24.6), (50.2, 55.8), (80.8, 86.2)):   # lorong ke trotoar depan
        t.poli("ubin", [(x0, 79), (x1, 79), (x1, 87), (x0, 87)])
    t.poli("trotoar", [(-5, 86.4), (105, 86.4), (105, 105), (-5, 105)])
    t.poli("kuning", [(-4, 95.2), (104, 95.2), (104, 96), (-4, 96)])   # ubin pemandu
    t.bangun(0)

    # kota di belakang rel: gedung toko berpapan menyala
    for i, x in enumerate(np.arange(29., 102, 9)):
        teluk.menara(x, 18, 10, 6, (9, 12, 8, 11, 10, 13)[i % 6], ("beton2", "dindingputih", "krempucat", "beton3", "salem")[i % 5], 0)
    for x, w, n, m, gaya, nama, tg in ((8, 15, 6, "krempucat", "kotak", ("上野スポーツ", "birutua", "nputih"), [(1, "スポーツ", "nbiru", "nputih")]),
                                        (25, 13, 5, "dindingputih", "kaca", ("宝石・時計", "hitam", "emas"), [(-1, "時計", "nkuning", "karet")]),
                                        (41, 15, 6, "salem", "kotak", ("あめや本舗", "merahtoko", "nputih"), [(1, "菓子", "nmerah", "nputih")]),
                                        (58, 14, 5, "dindingabu", "pita", ("中華 上海楼", "merahtoko", "nkuning"), [(-1, "小籠包", "nmerah", "nputih")]),
                                        (75, 15, 6, "krempucat", "kaca", ("上野中央ビル", "hijautoko", "nputih"), [(1, "食品", "nhijau", "nputih")]),
                                        (92, 14, 5, "bata", "kotak", ("ミリタリー", "gelapkayu", "nkuning"), [(-1, "古着", "noranye", "nputih")])):
        gedung_kota(x, 48.5, w, 9, n + 1, m, gaya, nama, tg)
    # rel layang JR: komuter hijau dan biru di atas, toko di kolong
    rel_layang(-5, 105, REL - 1.6, "keretabiru", z=Z + .6, mulai=.52, gerbong_=2, ujung=1)
    rel_layang(-5, 105, REL, "keretahijau", z=Z, mulai=.05, gerbong_=3)
    for k, (x0, x1) in enumerate(((-5, 26), (26, 52), (52, 78), (78, 105))):
        gado(x0, x1, k * 3)
    # gerbang アメ横 di lorong dari halte Ueno, rambu arah stasiun
    gapura(20.5, LAPAK + .6, "アメ横", "biru", "merahtoko", .82)
    papan_arah(2.5, 61.5, "上野駅", "←"), papan_arah(97.5, 61.5, "御徒町駅", "→")
    # deret lapak terbuka
    lapak(8.6, 21, ("ikan", "ikan", "ikan"), "鮮魚 まるいち", "biru", "#2f67a8")
    lapak(31.3, 20.5, ("coklat", "coklat", "permen"), "チョコたたき売り", "merahtoko", "#d8322f")
    lapak(43.5, 18.5, ("buah", "buah", "permen"), "フルーツ串", "hijautoko", "#1f7a68")
    lapak(62.4, 20, ("rempah", "kering", "kering"), "乾物・スパイス", "kayutua", "#7a5230")
    lapak(73.95, 17, ("sepatu", "baju", "baju"), "靴・衣料", "birutua", "#22406e")
    lapak(93, 20, (), "大衆酒場 よこちょう", "merahtoko", "#c8402f", izakaya=True)
    # jalan pasar: bendera, peti, gerobak barang
    for x, w, t_ in ((12, "#d8322f", "大安売"), (38, "#2f67a8", "鮮魚"), (66, "#e0a13a", "乾物"), (89, "#c8402f", "酒場")):
        b.nobori(x, 66, w, t_)
    b.peti(28.6, 70, .8, 0), b.peti(59.8, 69.4, .8, 1), b.peti(47.6, 79.6, .7, 0), b.peti(84, 70, .7, 0)
    # trotoar depan: halte, mesin minuman, lampu
    kota.SKALA = 1.25
    kota.halte(10.5, 93.6, .85, tujuan="上野駅・御徒町"), kota.mesin_minum(97.6, 89.2, "tomat")
    kota.SKALA = 1.0
    kota.lampu_taman(((53, 88.8), (83.5, 88.8)))
    for x in (40, 70):
        b.bangku(x, 97.6)
    neon(20.5, LAPAK, HANGAT, 900, 7, 3)
    # bukit Taman Ueno di kejauhan kiri atas (utara-barat Ameyoko)
    for x, y, j in ((2, 14, "sakura"), (8, 19, "daun"), (13, 13, "sakura"), (19, 20, "sakura"), (24, 15, "daun"), (5, 25, "sakura"), (27, 24, "sakura")):
        b.pohon(x, y, pohon_musim(j), 1.05)
    # gerobak dan keranjang di jalan pasar
    b.gerobak(36, 72.6), b.gerobak(70, 73)
    b.peti(8, 69.6, .7, 2), b.peti(93, 69.8, .7, 1)
