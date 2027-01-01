"""Peta Shinjuku: susunan lama (shibuya.shinjuku) ditambah banyak perintilan kota."""
import numpy as np

import benda as b
import sendagi as kota
from rakit import G
from shibuya import BIRU, PINK, UNGU, gedung_kota, neon, papan, shinjuku as dasar, tegak

HANGAT = (1, .55, .28)


def untaian(x0, y0, x1, y1, n, z=7.2, warna=("lampion", "lampion", "nkuning")):
    """tali lampion menggantung di atas jalan (hiasan, tidak menghalangi)"""
    for i in range(n):
        u = (i + .5) / n
        g = G(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, kelas="hias")
        lengkung = z - 1.1 * np.sin(np.pi * u)
        g.tabung("karet", [(-1.1, 0, lengkung + .8), (1.1, 0, lengkung + .8)], .05, 4)
        g.gumpal(warna[i % len(warna)], 0, 0, lengkung, .55, 1.05, .04, 8)
        g.kotak("karet", 0, 0, lengkung + .5, .5, .5, .14)
        g.selesai()


def yatai(x, y, nama, kain, huruf="nputih"):
    """gerobak jajanan beratap"""
    g = G(x, y, kelas="occ", jari=(1.5, .8))
    g.kotak("kayutua", 0, 0, .7, 5.6, 2.4, 2.1), g.kotak("kayumuda", 0, -.3, 2.8, 6, 2.9, .25)
    for a in (-2.6, 2.6):
        g.tiang("kayu", a, -.9, 2.8, .13, 3, n=6)
        g.tiang("karet", a * .75, -1.35, .15, .6, .5, n=10)
    g.kotak(kain, 0, -.2, 5.7, 6.4, 3.2, .55)
    g.kotak(kain, 0, -1.8, 4.7, 6.4, .12, 1.15)
    g.tulis(nama, 0, -1.9, 5.25, .9, huruf)
    for i, c in enumerate(("salem", "kuningcat", "tomat", "hijautoko", "krempucat")):
        g.tiang(c, -2 + i, -.9, 3.05, .34, .45, n=8)
    for a in (-3.1, 3.1):
        b.lampion(g, a, -1.7, 3.9, "lampion", .45)
    g.selesai()


def tiang_neon(x, y, teks, warna, h=7.5):
    """papan nama tegak bercahaya di tiang"""
    g = G(x, y, kelas="occ", jari=(.5, .45))
    g.tiang("logam", 0, 0, 0, .22, h, n=8)
    tegak(g, 0, -.35, h - 1.2, teks, .95, warna, "nputih")
    g.selesai()


def gachapon(x, y, n=4):
    g = G(x, y, kelas="occ", jari=(1.1, .6))
    for i in range(n):
        a = (i - (n - 1) / 2) * 1.25
        c = ("tomat", "biru", "kuningcat", "hijautoko", "magenta")[i % 5]
        g.kotak(c, a, 0, 0, 1.15, 1.1, 1.7)
        g.kotak("kacabening", a, 0, 1.7, 1.1, 1.05, 1.15)
        for k in range(4):
            g.gumpal(("salem", "nkuning", "airpanas", "lampion")[(i + k) % 4], a - .25 + .5 * (k % 2), -.2, 1.95 + .35 * (k // 2), .24, 1, .02, 6)
        g.kotak(c, a, 0, 2.85, 1.15, 1.1, .25)
    g.selesai()


def kucing_keberuntungan(x, y, s=1.0):
    g = G(x, y, 0, s, "occ", (1.1 * s, .8 * s))
    g.kotak("merahtoko", 0, 0, 0, 2.8, 2, .6)
    g.gumpal("dindingputih", 0, 0, 1.9, 1.35, 1.0, .03, 14), g.gumpal("dindingputih", 0, -.15, 3.8, 1.15, .92, .03, 14)
    for a in (-.72, .72):
        g.tiang("dindingputih", a, -.1, 4.35, .42, .85, .03, 6)
        g.gumpal("karet", a * .55, -1.18, 4.0, .14, 1, .01, 6)
    g.tabung("dindingputih", [(-1.0, -.5, 2.4), (-1.45, -.8, 3.4), (-1.25, -1.0, 4.4)], .36, 8)
    g.tiang("merahtoko", 0, -.15, 2.85, 1.02, .28, n=16), g.gumpal("nkuning", 0, -1.2, 2.75, .3, 1, .01, 8)
    g.kotak("kuningtoko", .35, -1.35, 1.0, 1.0, .18, 1.35)
    g.selesai()


def motor(x, y, warna):
    g = G(x, y, float(8), 1, "occ", (.9, .45))
    for a in (-1.15, 1.15):
        g.tabung("karet", [(a + np.cos(t) * .5, 0, .55 + np.sin(t) * .5) for t in np.linspace(0, 2 * np.pi, 13)], .2, 6)
    g.kotak(warna, -.2, 0, .8, 2.1, .7, .8), g.kotak("karet", -.6, 0, 1.6, 1.3, .6, .28)
    g.tabung("logam", [(1.15, 0, .55), (.8, 0, 2.3)], .14, 6)
    g.tabung("karet", [(.8, -.55, 2.3), (.8, .55, 2.3)], .09, 6)
    g.selesai()


def balon(x, y, n=5):
    g = G(x, y, kelas="occ", jari=(.5, .4))
    for i in range(n):
        a, z = (i - (n - 1) / 2) * .75, 5.4 + .7 * (i % 2)
        g.tabung("karet", [(0, 0, 1.6), (a, 0, z - .6)], .03, 4)
        g.gumpal(("tomat", "kuningcat", "biru", "magenta", "hijautoko")[i % 5], a, 0, z, .58, 1.15, .02, 10)
    g.tiang("kayu", 0, 0, 0, .45, 1.6, n=8)
    g.selesai()


def papan_atap(x, y, teks, latar, huruf, z, uk=1.8):
    """papan reklame berdiri di atas gedung"""
    g = G(x, y, kelas="hias")
    for a in (-2.6, 2.6):
        g.tiang("logam", a, 0, z - 1.6, .14, 1.8, n=6)
    papan(g, 0, 0, z, teks, uk, latar, huruf)
    g.selesai()


def gedung_belakang():
    """deretan gedung pengisi di belakang (bagian atas peta)"""
    M, T = ("merahtoko", "nputih"), ("birutua", "nputih")
    U, H, K, J = ("ungutoko", "nputih"), ("hijautoko", "nputih"), ("karet", "nkuning"), ("kuningtoko", "merahtoko")
    for x, y, w, n, dinding, gaya, nama, c, tg in (
            (1.8, 13, 7, 4, "salem", "kotak", "銀行", T, None), (2, 26, 7.4, 3, "bata", "pita", "そば", M, None),
            (18.2, 4.5, 8.4, 4, "dindingabu", "kaca", None, None, None), (17.4, 18, 7, 5, "krempucat", "kotak", "保険", H, "英会話"),
            (31.6, 4.5, 8, 5, "dindinggelap", "kaca", "ホテル", T, None), (32.6, 31, 7, 3, "salem", "pita", "寿司", K, None),
            (3.6, 2.5, 8, 5, "dindingputih", "pita", None, None, None), (43.6, 4, 7.6, 4, "bata", "kotak", "居酒屋", M, "酒"),
            (43.2, 24, 6.6, 5, "dindingabu", "pita", "麻雀", H, "麻雀"), (52, 3, 8.4, 6, "dindinggelap", "kaca", None, None, None),
            (52.4, 14.5, 8, 4, "krempucat", "pita", "カフェ", J, None), (64.8, 13.5, 7, 5, "salem", "kotak", "映画", U, "漫画"),
            (67.8, 27.5, 5.6, 5, "dindingabu", "kaca", "占い", U, None), (75.6, 13.5, 8.6, 4, "dindingputih", "pita", "百貨店", M, None),
            (82.4, 20.5, 6.4, 5, "bata", "kotak", "整体", H, "整体"), (82.2, 33, 5.6, 3, "krempucat", "kotak", "花屋", H, None),
            (98.6, 22, 7, 5, "dindinggelap", "pita", "焼肉", K, "焼肉"), (97.6, 33.5, 6, 3, "salem", "kotak", "靴", T, None),
            (88.6, 14, 8, 5, "dindingabu", "kaca", "銀行", T, None)):
        gedung_kota(x, y, w, 7, n, dinding, gaya, (nama,) + c if nama else None, [(1 if x < 50 else -1, tg, "nungu", "nputih")] if tg else ())


def shinjuku():
    dasar()
    kota.SKALA = 1.0
    gedung_belakang()
    # untaian lampion: gang Omoide, Golden Gai, jalan utama (jalan di belakang gerbang Kabukicho dibiarkan lapang)
    untaian(1, 55.6, 34, 55.6, 16, 6.6)
    untaian(63, 55.8, 99, 55.8, 17, 6.6)
    untaian(1, 76.2, 33, 76.2, 13, 7, ("lampion", "putih"))
    # jajanan
    yatai(69.6, 87.5, "たこ焼き", "merahtoko"), yatai(76.5, 90.5, "クレープ", "magenta")
    yatai(45.6, 90.5, "ラーメン", "birutua"), yatai(8.5, 38.2, "焼きいも", "jingga")
    yatai(20.5, 38.4, "わたあめ", "hijautoko")
    # papan neon tegak
    for x, y, t, w, h in ((34.6, 47.5, "酒場横丁", "merahtoko", 8), (1.6, 63.6, "思い出", "karet", 8), (41.2, 61.5, "カラオケ", "ungutoko", 8.6),
                          (59.2, 61.5, "焼肉", "merahtoko", 8), (64.2, 39.4, "まんが", "birutua", 7.5), (99, 63.8, "ゴールデン", "karet", 9),
                          (81.5, 39.2, "麻雀", "hijautoko", 7), (98.6, 39, "占い", "ungutoko", 7), (33.6, 88.5, "地下鉄", "birutua", 7)):
        tiang_neon(x, y, t, w, h)
    # papan atap
    papan_atap(68.5, 44.6, "大当たり", "merahtoko", "nkuning", 10.4, 1.5)
    papan_atap(85.7, 44.6, "薬 24H", "hijautoko", "nputih", 10.2, 1.5)
    papan_atap(94.6, 44.6, "替玉無料", "kuningtoko", "merahtoko", 10.2, 1.4)
    papan_atap(89.4, 27, "激安の殿堂", "karet", "nkuning", 25, 1.7)
    # pernak-pernik trotoar
    gachapon(71.6, 51.4), gachapon(89.8, 51.4, 5), gachapon(35.2, 85.6, 3)
    kucing_keberuntungan(57.2, 35.6, 1.1), kucing_keberuntungan(32.6, 96.6, .85)
    balon(44.6, 78.6), balon(79.4, 93.6)
    kota.SKALA = .72
    for x, y, c in ((2.6, 38.8, "tomat"), (5.2, 38.8, "biru"), (31, 38.8, "dindingputih"), (33.4, 38.8, "tomat"), (73, 38.8, "biru"), (75.4, 38.8, "tomat"), (1.6, 96.8, "biru")):
        kota.mesin_minum(x, y, c)
    for x, y, c in ((4, 80.6, "tomat"), (8.4, 80.6, "biru"), (12.8, 80.6, "hijautoko"), (64.5, 51.6, "kuningcat"), (97, 95.6, "biru"), (26, 38.6, "tomat")):
        kota.sepeda(x, y, c)
    kota.SKALA = 1.0
    for x, y, c in ((18.5, 80.4, "tomat"), (21.5, 80.4, "karet"), (24.5, 80.4, "biru")):
        motor(x, y, c)
    for x, y, t, g_ in ((10.4, 55.2, ("生ビール", "300円"), True), (26.6, 55.4, ("営業中",), False), (71, 55.6, ("BAR", "2F"), True),
                        (92, 55.6, ("朝まで",), True), (63.4, 51.4, ("特売",), False),):
        kota.papan_lipat(x, y, t, g_)
    for x, y, w, t in ((1.4, 47.4, "#c8402f", "大衆酒場"), (34.4, 56.4, "#d9822b", "ホルモン"), (65.2, 64.6, "#b8315f", "スナック"),
                       (98.8, 51.6, "#2f7d5b", "クスリ"), (40.6, 82.6, "#2f67a8", "新宿祭"), (73.6, 78.4, "#c8402f", "新宿祭"), (31.8, 80.6, "#5b3a8c", "占い")):
        b.nobori(x, y, w, t)
    for x, y in ((47, 74.8 + 4), (53.4, 78.8), (70.4, 78.2), (95, 79), (15.4, 38.4), (60.8, 78.4)):
        kota.bak_bunga(x, y)
    for x, y, c, d in ((17, 56, HANGAT, 500), (81, 56, PINK, 500), (72, 89, HANGAT, 400), (46, 91, BIRU, 300)):
        neon(x, y, c, d, 5, 0)
