"""Ikebukuro (池袋) pintu timur (東口): gedung stasiun besar, alun-alun dengan patung burung hantu batu (いけふくろう), penyeberangan lebar,
jalan toko anime/game, game center, kedai ramen, dan kompleks menara kantor-belanja tinggi (nama rekaan, terpotong tepi atas).

Denah dipadatkan: stasiun di kiri (barat), Meiji-dori membujur di depannya, jalan belanja ke timur menuju menara di kanan atas.
Semua bangunan rancangan sendiri, nama usaha rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import G, Tanah, bahan, dunia, rng
from sendagi import atap_datar, cakram, garis_putus, pohon_musim
from shibuya import BIRU, HANGAT, PINK, UNGU, bahan_neon, gedung_kota, layar, neon, papan, zebra


def burung_hantu(x, y, s=1.2):
    """patung burung hantu batu di atas alas"""
    g = G(x, y, 0, s, "occ", (1.4 * s, 1 * s))
    g.kotak("batu", 0, .6, 0, 4, 3, .6), g.kotak("batumuda", 0, .6, .6, 3, 2.2, 1.6)
    g.kotak("batugelap", 0, -.52, .9, 2.6, .1, .9), g.tulis("いけふくろう", 0, -.6, 1.35, .38, "nasi", tebal=.01)
    g.gumpal("batu", 0, .6, 3.4, 1.3, 1.25, .08, 12)   # badan
    g.gumpal("batu", 0, .5, 5.2, 1.05, .95, .06, 12)   # kepala
    for a in (-1, 1):
        g.tabung("batu", [(a * .6, .5, 5.8), (a * .85, .5, 6.6)], [.3, .05], 6)   # jambul telinga
        cakram(g, "batumuda", a * .42, -.4, 5.3, .36, .1, 14), cakram(g, "hitam", a * .42, -.5, 5.3, .15, .05, 10)
        g.gumpal("batugelap", a * 1.05, .7, 3.3, .45, 1.7, .05, 7)   # sayap
    g.tabung("kuningcat", [(0, -.45, 5), (0, -.75, 4.75)], [.14, .02], 5)
    g.selesai()


def stasiun_besar(x, y):
    """gedung stasiun dan pusat belanja di atasnya; pintu timur menghadap depan"""
    g = G(x, y)
    w, d, H = 44, 16, 24
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .4)
    g.kotak("krempucat", 0, d / 2, .4, w, d, H)
    for z in np.arange(7, H - 2, 3.4):
        g.kotak("kacatua", 0, -.05, z, w - 1, .2, 2.2)
        for a in np.linspace(-w / 2 + 1, w / 2 - 1, 15):
            g.kotak("terang" if rng.random() < .25 else "kacabiru", a, -.12, z + .2, 2.2, .15, 1.8)
    g.kotak("birutua", 0, -.3, 5.2, w + .3, .9, 1.6), g.tulis("池袋駅 東口", -9, -.82, 6, 1.2, "nputih"), g.tulis("IKEBUKURO STATION EAST", 9, -.82, 6, .8, "nputih")
    for a in (-12, 0, 12):   # pintu besar dengan gerbang tiket
        g.kotak("terang", a, -.05, .5, 8, .2, 4.4)
        for q in np.linspace(-3.4, 3.4, 5):
            g.kotak("logam", a + q, -.3, .4, .3, .3, 1.3), g.kotak("hijautoko", a + q, -.36, 1, .5, .3, .4)
    g.kotak("logam", 0, -1.6, 4.8, w - 2, 3.2, .3)
    g.kotak("tanda", w / 2 - 4, -.3, H - 5, 6, .3, 4), g.tulis("百貨店", w / 2 - 4, -.48, H - 3, 1.2, "merahtoko")
    atap_datar(g, w, d, H + .4)
    for a in (-15, -5, 5, 15):
        kota.ac(g, a, d * .6, H + .7)
    g.selesai()
    for a in (-12, 0, 12):
        neon(x + a / 1.6, y, HANGAT, 900, 4.5, 3)


def menara_kota(x, y):
    """menara kantor-belanja 60 lantai (rekaan) di atas podium; terpotong tepi atas"""
    g = G(x, y)
    w, d = 30, 14
    g.kotak("dakabu", 0, d / 2 + 4, 0, w + 14, d + 10, .4)
    g.kotak("dindingputih", 0, d / 2 + 4, .4, w + 12, d + 8, 10)   # podium belanja
    g.kotak("terang", 0, -.06, .6, w + 10, .2, 4)
    g.kotak("kacabiru", 0, -.06, 5.5, w + 10, .2, 3.6)
    papan(g, 0, -.5, 9.2, "池袋スカイシティ", 1.5, "birutua", "nputih")
    tw = 18
    g.kotak("dindingabu", 0, d / 2 + 4, 10.4, tw, d - 2, 90)
    for z in np.arange(11, 100, 1.9):
        g.kotak("kacatua", 0, 4 + .95, z, tw + .1, .1, 1.1)
        for a in np.linspace(-tw / 2 + .9, tw / 2 - .9, 8):
            if rng.random() < (.45 if rakit.MALAM else .1):
                g.kotak("terang", a, 4 + .9, z + .1, 1.6, .1, .9)
    for s in (-1, 1):
        g.kotak("putih", s * tw / 2, 4.9, 10.4, .6, .4, 90)
    g.tulis("SKYCITY 60", 0, 4.8, 30, 2, "nputih")
    g.selesai()
    neon(x, y, BIRU, 1400, 6, 3), neon(x, y + 6, HANGAT, 900, 26, 0)


def ikebukuro():
    bahan_neon()
    bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("kacakota", "#4f86ab", .12, .08)
    t = Tanah("beton")
    t.poli("trotoar", [(-5, 58), (105, 58), (105, 105), (-5, 105)])
    t.poli("ubin", [(-5, 74), (30, 74), (30, 87), (-5, 87)])   # alun-alun pintu timur
    t.poli("aspal", [(30.5, -5), (40.5, -5), (40.5, 87), (30.5, 87)])   # Meiji-dori
    t.poli("aspal", [(40.5, 63), (105, 63), (105, 71.5), (40.5, 71.5)])   # jalan belanja ke timur
    garis_putus(t, [(35.5, -4), (35.5, 54)]), garis_putus(t, [(46, 67.2), (104, 67.2)])
    A, B, C, D = (31, 63.5), (40, 63.5), (40, 71), (31, 71)
    for p, q in ((A, D), (B, C)):
        zebra(t, p, q, 3.2)
    zebra(t, A, C, 3.2), zebra(t, B, D, 3.2)   # penyeberangan diagonal
    zebra(t, (31, 79), (40, 79), 3.4)
    t.bangun(0)

    for i, x in enumerate((3., 12, 21, 44, 52.5, 61)):   # latar kota
        teluk.menara(x, 22 if x > 40 else 30, 10, 7, (10, 13, 9)[i % 3], ("beton2", "krempucat", "beton3")[i % 3], 0)
    menara_kota(81, 40)
    stasiun_besar(15, 74)
    burung_hantu(25.5, 82)
    # deret utara jalan belanja: anime, game center, karaoke
    gedung_kota(47, 58, 12, 10, 5, "dindinggelap", "pita", ("ゲームセンター", "ungutoko", "nkuning"), [(-1, "ゲーム", "nungu", "nputih")], ("GAME", "nungu", "nputih"))
    gedung_kota(59, 58, 12, 10, 6, "dindingputih", "kaca", ("アニメの森", "lpink", "nputih"), [(1, "アニメ", "lpink", "nputih")], None, ("belajar", 2, 3), rak=True)
    gedung_kota(71, 58, 12, 10, 4, "kuningtoko", "kotak", ("ホビー館", "merahtoko", "nkuning"), [(1, "フィギュア", "nmerah", "nputih")], rak=True)
    gedung_kota(83, 58, 12, 10, 5, "krempucat", "kotak", ("カラオケ", "nhijau", "nputih"), [(-1, "カラオケ", "nhijau", "nputih")])
    gedung_kota(95, 58, 12, 10, 4, "salem", "kotak", ("まんが堂", "birutua", "nputih"), [(1, "まんが", "nbiru", "nputih")], rak=True)
    # deret selatan menghadap trotoar depan: kedai ramen dan toko game
    gedung_kota(49, 85.6, 13, 8, 2, "bata", "kotak", ("らーめん 池袋屋", "merahtoko", "nputih"), [(-1, "ラーメン", "nmerah", "nputih")])
    gedung_kota(62, 85.6, 12, 8, 2, "dindingputih", "kotak", ("ゲームワールド", "biru", "nputih"), [(1, "中古", "nkuning", "karet")], rak=True)
    gedung_kota(74.5, 85.6, 12, 8, 2, "krem", "kotak", ("つけ麺 東口", "karet", "nkuning"), [(1, "つけ麺", "noranye", "nputih")])
    gedung_kota(87, 85.6, 12, 8, 2, "fuji", "kotak", ("カプセルトイ", "lpink", "nputih"), [(-1, "ガチャ", "lpink", "nputih")], rak=True)
    for x in (55.5, 68.2, 81):
        b.pohon(x, 74.4, pohon_musim("ginkgo"), .62)
    # rambu dan lampu lalu lintas
    g = G(41.6, 72.6, 0, 1, "occ", (.4, .4))
    g.tiang("logam", 0, 0, 0, .16, 8.6), g.kotak("biru", 0, -.25, 7, 7.4, .12, 1.6), g.tulis("明治通り", 0, -.34, 7.8, .9, "putih", tebal=.02)
    g.selesai()
    for x, y in ((29.6, 62.4), (41.4, 62.4), (29.6, 87.4)):
        g = G(x, y, kelas="occ", jari=(.4, .35))
        g.tiang("logam", 0, 0, 0, .2, 9), g.kotak("karet", 0, -.1, 8.2, 4, .6, 1.4)
        for a, c in ((-1.25, "hijautoko"), (0, "kuningcat"), (1.25, "tomat")):
            cakram(g, c, a, -.42, 8.9, .48, .12, 14)
        g.selesai()
    kota.SKALA = 1.25
    kota.halte(10, 93.4, .85, tujuan="池袋駅東口"), kota.mesin_minum(2.5, 77, "tomat"), kota.mesin_minum(97.6, 89, "biru")
    kota.SKALA = 1.0
    kota.lampu_taman(((4, 85), (44, 74), (98, 74), (60, 90.5)))
    for x in (6, 22):
        b.bangku(x, 97.4)
    for x, y, c in ((47, 60, UNGU), (59, 60, PINK), (71, 60, HANGAT), (83, 60, (.4, 1, .6)), (95, 60, BIRU)):
        neon(x, y, c, 700, 6, 2)
