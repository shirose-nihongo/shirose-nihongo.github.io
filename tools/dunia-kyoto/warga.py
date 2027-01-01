"""Dua peta musim dingin di timur Nezu: kuyaku (kawasan kantor distrik) dan gakuen (kawasan sekolah: TK, SD, SMP, SMA).
Jalan utama membentang mendatar di y=53.5, menyambung dari tepi kanan Nezu. Semua pintu menghadap kamera.

Seperti nezu.py: hanya versi musim dingin, benda salju ikut di semua render. Bangunan rancangan sendiri, nama rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import nezu_salju as nz
import rakit
import sendagi as kota
import shibuya as sb
from nezu_salju import DINGIN, HANGAT, cahaya, salju_atap
from rakit import Tanah, bahan, rng
from sendagi import G, ac, atap_datar, cakram, pohon_musim

WARNA = ("tomat", "kuningcat", "hijautoko", "biru", "jingga", "sakura")
JALAN = [(-6, 53.5), (50, 53.5), (106, 53.5)]


def bahan_warga():
    kota.SKALA = 1.0
    sb.bahan_neon()
    for n, w in (("hijautua", "#14735c"), ("hijaupapan", "#159a55"), ("marka2", "#f7f3e8"), ("krembata", "#e9d3b0"), ("birulangit", "#8cc7e6"), ("pinkmuda", "#f6b8c6"), ("kuningmuda", "#ffe08a"), ("pasirmain", "#dcc08a"), ("jaring", "#3f7a5c"), ("batubank", "#cfc6b4")):
        bahan(n, w, .8, .04)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("gelapsalju", "#6f7fa8", .9, 0)


def jam(g, x, y, z, r=1.3):
    cakram(g, "karet", x, y, z, r + .18, .12, 24), cakram(g, "nasi", x, y - .1, z, r, .1, 24)
    g.tabung("karet", [(x, y - .26, z), (x, y - .26, z + r * .72)], .09, 5), g.tabung("karet", [(x, y - .26, z), (x + r * .48, y - .26, z - r * .2)], .11, 5)


def pintu_kaca(g, x, y, w, h=3.9, z=.35):
    """pintu geser kaca menyala dengan bingkai logam"""
    g.kotak("logam", x, y - .05, z, w + .5, .3, h + .4)
    for a in (-w / 4, w / 4):
        g.kotak("terang", x + a, y - .25, z + .1, w / 2 - .25, .12, h), g.kotak("besi", x + a * .2, y - .36, z + 1.4, .12, .12, 1.2)


def barisan_jendela(g, w, z, h, lebar, lewati=(0, 0), nyala=.4):
    for a in np.linspace(-w / 2 + lebar * .7, w / 2 - lebar * .7, max(2, round(w / (lebar * 1.28)))):
        if lewati[0] - lebar / 2 < a < lewati[1] + lebar / 2:
            continue
        g.kotak("nasi", a, -.06, z - .15, lebar + .3, .2, h + .3), g.kotak("terang" if rng.random() < nyala else "kacakota", a, -.16, z, lebar, .14, h)
        g.kotak("nasi", a, -.25, z, .1, .1, h), g.kotak("nasi", a, -.25, z + h * .6, lebar, .1, .1)


def spanduk(g, x, y, z, teks, uk, latar, huruf="nasi"):
    """懸垂幕: spanduk kain tegak tergantung di dinding, puncaknya di z"""
    h = len(teks) * uk * 1.15 + .8
    g.kotak(latar, x, y, z - h, uk + .9, .14, h), g.kotak("logam", x, y, z, uk + 1.3, .24, .2), g.kotak("logam", x, y, z - h - .1, uk + 1.1, .2, .16)
    for i, c in enumerate(teks):
        g.tulis(c, x, y - .16, z - .4 - uk * (.57 + i * 1.15), uk, huruf, gemuk=.03)


def rambu(x, y, baris, latar, uk=1.15, h=5, huruf="nasi", tiang=2):
    """papan nama di atas tiang; baris = [teks, ...]"""
    L = max(sb.lebar_teks(t, uk) for t in baris) + 1
    g = G(x, y, 0, 1, "occ", (L * .3, .7))
    for a in ((-L * .38, L * .38) if tiang == 2 else (0,)):
        g.tiang("logam", a, 0, 0, .17, h + .2)
    H = len(baris) * uk * 1.3 + .5
    g.kotak("nasi", 0, -.12, h - H - .12, L + .24, .2, H + .24), g.kotak(latar, 0, -.2, h - H, L, .2, H)
    for i, t in enumerate(baris):
        g.tulis(t, 0, -.36, h - .25 - uk * (.65 + i * 1.3), uk, huruf)
    return g


# ---------------------------------------------------------------- kawasan kantor distrik
def kantor_distrik(x, y):
    """区役所: gedung terbesar di peta, menara jam di tengah, plaza bertiang bendera"""
    g = G(x, y)
    w, d, n, lt, g0 = 42, 12, 6, 3.4, 5.6
    H = g0 + (n - 1) * lt + .5
    g.kotak("dakabu", 0, d / 2, 0, w + 1, d + 1, .35), g.kotak("krembata", 0, d / 2, .35, w, d, H)
    for l in range(1, n):
        z = g0 + (l - 1) * lt + .8
        g.kotak("dindingputih", 0, -.08, z - .8, w + .15, .3, .45), barisan_jendela(g, w, z, 1.9, 2.5, (-6.2, 6.2))
    g.kotak("terang", 0, -.05, .7, w - 2, .2, 3.8)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 17):
        g.kotak("dindingputih", a, -.25, .35, .6, .5, 5)
    # menara tengah
    T = H + 5
    g.kotak("dindingputih", 0, d / 2 - .6, .35, 12.4, d, T), g.kotak("kacakota", 0, -.65, 11.4, 9.6, .2, H - 11.6)
    for a in np.linspace(-4.8, 4.8, 7):
        g.kotak("nasi", a, -.8, 11.4, .16, .16, H - 11.6)
    for z in np.arange(11.4, H, lt / 2):
        g.kotak("nasi", 0, -.8, z, 9.6, .14, .14)
    jam(g, 0, -.65, T - 2.3, 1.9), g.kotak("genterabu", 0, d / 2 - .6, T + .35, 13.2, d + .8, .5), g.tiang("logam", 0, d / 2, T + .8, .14, 4.4)
    g.kotak("hijautua", 0, -.95, 7, 17.6, .7, 3.7), g.tulis("白瀬区役所", 0, -1.36, 8.85, 3, "nasi", gemuk=.06)
    pintu_kaca(g, 0, -.65, 6.4, 4)
    g.kotak("dindingputih", 0, -2.8, 5, 14.6, 5, .6), g.kotak("hijautua", 0, -5.35, 4.95, 14.6, .16, .7)
    for a in (-6.6, 6.6):
        g.tiang("dindingputih", a, -4.6, 0, .42, 5)
    for k in range(2):
        g.kotak("batumuda", 0, -2.8 - k * .5, 0, 15.6 + k, 5.6, .32 - .16 * k)
    spanduk(g, -14.2, -.5, H - .6, "火の用心", 1.9, "merahtoko"), spanduk(g, 14.2, -.5, H - .6, "防災訓練", 1.9, "biru")
    atap_datar(g, w, d, H + .35)
    for a in (-17, -13, -9.4, 9.4, 13, 17):
        ac(g, a, 6, H + .5)
    g.selesai()
    salju_atap(x - 8.4, y, 13, d, H + .5, 4), salju_atap(x + 8.4, y, 13, d, H + .5, 4)
    cahaya(x, y + 5, 4.4, 1500), cahaya(x - 8, y + 4, 5, 800), cahaya(x + 8, y + 4, 5, 800), cahaya(x, y + 6, 12, 900, DINGIN), cahaya(x, y + 5, H, 700, DINGIN)


def perpustakaan(x, y):
    """図書館: bata merah, jendela tinggi berisi rak buku"""
    g = G(x, y)
    w, d, H = 27, 11, 10.6
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .35), g.kotak("bata", 0, d / 2, .35, w, d, H)
    for a in (-10.4, -6.4, 6.4, 10.4):
        g.kotak("nasi", a, -.06, 1.2, 3.1, .2, 7.9), g.kotak("terang", a, -.16, 1.4, 2.7, .14, 7.5)
        for z in (1.4, 3.1, 4.8, 6.5):
            g.kotak("kayutua", a, -.27, z, 2.7, .1, .16)
            for k in range(6):
                g.kotak(WARNA[int(rng.integers(6))], a - 1.05 + k * .42, -.27, z + .16, .34, .1, rng.uniform(.75, 1.2))
        g.kotak("nasi", a, -.36, 1.4, .12, .1, 7.5)
    g.kotak("dindingputih", 0, -.4, .35, 8.4, 1, H + 1.4)
    pintu_kaca(g, 0, -.9, 4.6), g.kotak("kayutua", 0, -1.7, 4.9, 7.6, 1.9, .4)
    g.kotak("kayutua", 0, -1, 6.6, 7.8, .3, 3.1), g.tulis("図書館", 0, -1.22, 8.15, 2.3, "nasi", gemuk=.05)
    atap_datar(g, w, d, H + .35), ac(g, -8, 6, H + .5), ac(g, 8, 6, H + .5)
    # buku raksasa terbuka di atap
    for s in (-1, 1):
        g.mesh("biru", [(0, 2, H + 2), (s * 4.4, 2, H + 3), (s * 4.4, 2, H + 6.6), (0, 2, H + 5.6)], [(0, 1, 2, 3)])
        g.mesh("nasi", [(0, 1.8, H + 2.25), (s * 4, 1.8, H + 3.15), (s * 4, 1.8, H + 6.25), (0, 1.8, H + 5.4)], [(0, 1, 2, 3)])
        for k in range(3):
            g.tabung("dakabu", [(s * .6, 1.7, H + 4.9 - k * .8), (s * 3.4, 1.7, H + 5.5 - k * .8)], .09, 4)
    g.selesai()
    salju_atap(x, y, w, d, H + .5, 5), cahaya(x, y + 4, 4.6, 800), cahaya(x - 5, y + 3, 5, 450), cahaya(x + 5, y + 3, 5, 450)


def bank(x, y):
    """銀行: batu pucat bertiang bulat, ATM di samping pintu"""
    g = G(x, y)
    w, d, H = 20, 11, 12.6
    g.kotak("dakabu", 0, d / 2, 0, w + 1.4, d + 1, .4), g.kotak("batubank", 0, d / 2, .4, w, d, H)
    pintu_kaca(g, 0, 0, 4.4, 4, .4)
    for a in (-6.6, 6.6):
        g.kotak("terang", a, -.08, 1.3, 3.2, .2, 3.4)
    for a in (-9, -4, 4, 9):
        g.tiang("dindingputih", a, -.7, .4, .62, 5.6, n=16), g.kotak("dindingputih", a, -.7, .3, 1.6, 1.5, .4)
    g.kotak("dindingputih", 0, -.6, 5.9, w + .8, 1.9, .6), g.kotak("birutua", 0, -.9, 6.5, w + .4, 1, 2.8), g.tulis("白瀬銀行", 0, -1.46, 7.9, 2.35, "nasi", gemuk=.05)
    barisan_jendela(g, w, 10, 1.9, 2.4)
    g.kotak("hijaupapan", 6.6, -.35, 4, 2.9, .3, 1.25), g.tulis("ATM", 6.6, -.55, 4.62, 1.05, "nasi", gemuk=.03)
    atap_datar(g, w, d, H + .4), sb.isi_atap(g, w, d, H + .4)
    g.selesai()
    salju_atap(x, y, w, d, H + .6, 4), cahaya(x, y + 4, 4.6, 850), cahaya(x, y + 5, 9, 350, DINGIN)


def supermarket(x, y):
    """スーパー: etalase lebar, peti sayur dan buah di depan"""
    g = G(x, y)
    w, d, H = 26, 11, 7.6
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .35), g.kotak("dindingputih", 0, d / 2, .35, w, d, H), g.kotak("terang", 0, -.05, .6, w - 1, .2, 4.1)
    for a in np.linspace(-w / 2 + .4, w / 2 - .4, 9):
        g.kotak("logam", a, -.2, .4, .25, .24, 4.4)
    pintu_kaca(g, 0, -.15, 5, 3.9)
    for a in (-10.4, -7.6, -4.8, 4.8, 7.6, 10.4):
        g.kotak("papan", a, -1.5, .1, 2.5, 1.9, 1.2)
        m = ("sayur", "tomat", "jeruk", "kuningcat", "daunm", "tomat")[int(rng.integers(6))]
        for k in range(8):
            g.gumpal(m, a - .84 + .56 * (k % 4), -1.95 + .75 * (k // 4), 1.45, .36, .9, .1, 6)
    kota.kanopi(g, -7.9, -.1, 5.3, 9.4, 2.4, "#2f9a5b"), kota.kanopi(g, 7.9, -.1, 5.3, 9.4, 2.4, "#2f9a5b")
    g.kotak("hijaupapan", 0, -.5, 5.3, w + .5, 1, 2.9), g.kotak("nkuning", 0, -.5, 8.2, w + .5, 1.05, .35), g.tulis("スーパー しろせ", 0, -1.08, 6.75, 2.35, "nasi", gemuk=.05)
    atap_datar(g, w, d, H + .5), sb.isi_atap(g, w, d, H + .5)
    g.selesai()
    salju_atap(x, y, w, d, H + .7, 5), cahaya(x, y + 4, 4.6, 900), cahaya(x - 6, y + 4, 4.4, 500), cahaya(x + 6, y + 4, 4.4, 500)


def agen_properti(x, y):
    """不動産屋: kaca depan penuh lembar denah kamar"""
    kota.ruko(x, y, 13, 2, "krempucat", (), "不動産", "#d9822b")
    g = G(x, y)
    for s in (-1, 1):
        for i in range(2):
            for k in range(2):
                a, z = s * (2.9 + i * 1.75), 1.1 + k * 1.75
                g.kotak("nasi", a, -.5, z, 1.5, .1, 1.5), g.kotak("biru" if (i + k) % 2 else "tomat", a, -.58, z + 1.15, 1.5, .06, .35)
                for p, q, l, t in ((0, .15, 1.1, .08), (0, .95, 1.1, .08), (-.5, .15, .08, .85), (.5, .15, .08, .85), (.1, .15, .07, .5)):   # denah
                    g.kotak("karet", a + p, -.57, z + q, l, .05, t)
    pintu_kaca(g, 0, -.35, 2.8, 3.7)
    g.selesai()
    salju_atap(x, y, 13, 9.5, 11.2, 4), cahaya(x, y + 4, 4.4, 650)


def toko_hp(x, y):
    H = sb.gedung_kota(x, y, 13, 9.5, 3, "dindingputih", "kaca", ("携帯ショップ", "merahtoko", "nasi"))
    g = G(x, y)
    g.kotak("karet", 0, 1.6, H + .4, 3.7, .7, 6.4), g.kotak("lbiru", 0, 1.2, H + 1, 3.2, .1, 5.2)
    for i in range(6):
        g.kotak(("nhijau", "nkuning", "nmerah", "nputih", "nungu", "noranye")[i], -.85 + .85 * (i % 3), 1.1, H + 4.6 - 1.1 * (i // 3), .6, .08, .6)
    g.tulis("5G", 0, 1.08, H + 2.1, 1.5, "nasi", gemuk=.04), g.tiang("nasi", 0, 1.4, H + .55, .22, .3)
    g.selesai()
    salju_atap(x, y + .2, 13, 9.5, H + .5, 3)


def ayunan(x, y):
    g = G(x, y, 0, 1, "occ", (3, .9))
    for a in (-4.2, 4.2):
        for q in (-1.4, 1.4):
            g.tabung("tomat", [(a, q, 0), (a * .95, 0, 5.4)], .16, 7)
    g.tabung("tomat", [(-4, 0, 5.4), (4, 0, 5.4)], .18, 7)
    for a in (-1.9, 1.9):
        for q in (-.55, .55):
            g.tabung("logam", [(a + q, 0, 5.4), (a + q, -.1, 1.4)], .05, 4)
        g.kotak("biru", a, -.1, 1.25, 1.4, .6, .16)
    g.selesai()


def perosotan(x, y, s=1, m="biru"):
    g = G(x, y, 0, s, "occ", (2.6 * s, 1.1 * s))
    for a in (-2.8, -1.2):
        for q in (.1, 1.9):
            g.tiang("kuningcat", a, q, 0, .15, 5.4)
    g.kotak("kuningcat", -2, 1, 3.5, 2, 2.1, .25), g.atap("limas", 2.8, 2.9, 1.3, 5.3, x=-2, y=1, m="tomat", rusuk=0, naik=0, nok="", tebal=.2)
    for z in np.arange(.5, 3.5, .6):
        g.kotak("logam", -3.2, 1, z, .3, 1.6, .14)
    P = [(-1.1, 3.6), (.6, 2.3), (2.2, 1.1), (3.5, .6), (4.3, .55)]
    for (a, z), (c, q) in zip(P, P[1:]):
        g.mesh(m, [(a, .2, z), (c, .2, q), (c, 1.8, q), (a, 1.8, z)], [(0, 1, 2, 3)])
    for q in (.15, 1.85):
        g.tabung(m, [(a, q, z + .25) for a, z in P], .2, 6)
    g.selesai()


def bak_pasir(x, y, s=1):
    g = G(x, y, 0, s, "occ", (2.2 * s, 1.6 * s))
    g.kotak("pasirmain", 0, 1.8, 0, 6, 3.6, .35)
    for a, q, l, t in ((0, 0, 6.6, .5), (0, 3.6, 6.6, .5), (-3.1, 1.8, .5, 3.6), (3.1, 1.8, .5, 3.6)):
        g.kotak("kayumuda", a, q, 0, l, t, .7)
    g.tiang("tomat", -1.2, 1.2, .35, .4, .7, .55, 10), g.tiang("pasirmain", .9, 1.5, .35, .85, .9, .25, 10), g.kotak("biru", 1.9, 1, .4, .3, .9, .12)
    g.selesai()


def papan_evakuasi(x, y):
    """避難場所: papan hijau dengan orang berlari menuju pintu"""
    g = G(x, y, 0, 1.1, "occ", (2.9, .7))
    for a in (-3.4, 3.4):
        g.tiang("logam", a, 0, 0, .2, 7.4)
    g.kotak("nasi", 0, -.12, 2.2, 9.4, .2, 5.4), g.kotak("hijaupapan", 0, -.22, 2.35, 9.1, .2, 5.1)
    g.tulis("避難場所", 0, -.4, 3.4, 2, "nasi", gemuk=.01)
    y0 = -.42
    g.kotak("nasi", 1.9, -.36, 4.6, 1.9, .08, 2.5), g.gumpal("nasi", -.6, y0, 6.7, .34, 1, 0, 8)   # pintu dan kepala
    for P in ([(-.75, 6.3), (-1.15, 5.4)], [(-.75, 6.2), (-.1, 5.9), (.35, 6.15)], [(-.8, 6.2), (-1.5, 6), (-1.7, 5.5)], [(-1.15, 5.4), (-.4, 5.15), (-.35, 4.6)], [(-1.15, 5.4), (-1.5, 4.9), (-2.2, 4.85)]):
        g.tabung("nasi", [(a, y0, z) for a, z in P], .17, 6)
    g.selesai()
    cahaya(x, y + 2, 6, 260, DINGIN)


def gudang_bencana(x, y):
    g = G(x, y)
    g.kotak("dakabu", 0, 2.4, 0, 8.4, 5.2, .25), g.kotak("birulangit", 0, 2.4, .25, 7.8, 4.6, 4.2), g.kotak("logam", 0, -.05, .4, 4.4, .2, 3)
    for z in np.arange(.6, 3.4, .4):
        g.kotak("dakabu", 0, -.17, z, 4.3, .06, .06)
    g.kotak("genterabu", 0, 2.3, 4.45, 8.8, 5.6, .4), g.kotak("nasi", 0, -.12, 3.2, 6.4, .16, 1.4), g.tulis("防災倉庫", 0, -.24, 3.93, 1.2, "merahtoko")
    g.selesai()


def gazebo(x, y):
    g = G(x, y, 0, 1, "occ", (2.6, 1.7))
    for a in (-3, 3):
        for q in (0, 4):
            g.tiang("kayu", a, q, 0, .24, 4.6)
    g.kotak("kayumuda", 0, 2.2, 1.5, 3, 1.6, .22), g.kotak("kayu", 0, 2.2, 0, .5, .5, 1.5)
    for q in (.8, 3.6):
        g.kotak("kayumuda", 0, q, .9, 3.6, .7, .2)
    g.atap("limas", 9, 7.4, 2.2, 4.5, y=2, m="genterabu", rusuk=0, naik=0, tebal=.3)
    g.selesai()


def jam_taman(x, y):
    g = G(x, y, 0, 1, "occ", (.5, .4))
    g.tiang("besi", 0, 0, 0, .2, 7), jam(g, 0, -.1, 7.8, 1.1)
    g.selesai()


def tiang_bendera(x, y, m, h=13):
    g = G(x, y, 0, 1, "occ", (.4, .35))
    g.tiang("batumuda", 0, 0, 0, .7, .5), g.tiang("logam", 0, 0, .5, .13, h), g.gumpal("emas", 0, 0, h + .6, .24, 1, 0, 6), g.kotak(m, 1.9, 0, h - 2.2, 3.6, .08, 2.4)
    if m == "nasi":
        cakram(g, "nmerah", 1.9, -.05, h - 1, .72, .06, 20)
    g.selesai()


def kuyaku():
    bahan_warga()
    t = Tanah("beton")
    t.poli("trotoar", [(-4, 40), (104, 40), (104, 49), (-4, 49)]), t.jalan("ubin", JALAN, 9.4), t.poli("trotoar", [(-4, 59), (59, 59), (59, 64), (-4, 64)])
    t.poli("ubin", [(35, 37), (65, 37), (67, 49), (33, 49)]), t.poli("ubin", [(51.6, 59), (59, 59), (59.6, 104), (52, 104)]), t.poli("trotoar", [(28, 79), (52, 79), (52, 104), (27, 104)])
    t.poli("tanah", [(61, 64), (104, 64), (104, 104), (61.4, 104)]), t.jalan("ubin", [(58, 82), (68, 84), (80, 82.5), (92, 85), (104, 84)], 4)
    t.poli("aspal", [(-4, 85.5), (27, 85.5), (26.4, 104), (-4, 104)]), t.poli("aspal", [(-4, 17.8), (104, 17.8), (104, 21), (-4, 21)])
    t.jalan("aspal", JALAN, 6)
    for a, c in ((-2, 47), (57, 102)):
        kota.garis_putus(t, [(a, 53.5), (c, 53.5)])
    sb.zebra(t, (52.4, 49.6), (52.4, 57.4), 4.6)
    for x in (3.2, 8.6, 14, 19.4, 24.8):   # garis parkir
        t.poli("marka", [(x, 89), (x + .22, 89), (x + .1, 98.4), (x - .14, 98.4)])
    t.bangun(0)
    for x, w, l, c, isi, nama, garis in ((4, 14, 2, "salem", (), "歯科", "#2f6a8a"), (13.4, 13, 2, "krempucat", (), "喫茶店", "#8a5a2b"), (22.4, 13, 2, "dindingputih", (), "美容室", "#b8315f"), (31, 12, 3, "bata", (), "学習塾", "#2f4a8a"),
                                          (69.4, 13, 3, "dindingputih", (), "法律", "#2f4a8a"), (78.6, 13, 2, "salem", (), "写真館", "#5a4a9c"), (87.6, 13, 2, "krempucat", ("jeruk", "sayur"), "八百屋", "#4a9a4e"), (96.6, 13, 2, "bata", (), "そば", "#c8402f")):
        kota.ruko(x, 16.6, w, l, c, isi, nama, garis), cahaya(x, 19.6, 4.5, 360)
    kantor_distrik(50, 38.4), perpustakaan(16.6, 40.4), bank(88, 40.4)
    kota.SKALA = 1.3
    sb.pos_polisi(73.6, 43.4)
    kota.SKALA = 1.0
    cahaya(73.6, 45.6, 4, 520), cahaya(73.6, 45.6, 6, 200, nz.MERAH)
    supermarket(14.4, 80), agen_properti(33.4, 80), toko_hp(45.4, 80), cahaya(45.4, 84, 4.4, 300)
    # plaza kantor distrik
    tiang_bendera(38.6, 45.4, "nasi"), tiang_bendera(41, 45.4, "hijautua", 12)
    rambu(61.6, 46.4, ["ご案内", "区役所 →"], "hijautua", 1, 4.6).selesai()
    # taman evakuasi
    papan_evakuasi(67, 72.4), gudang_bencana(94.4, 71.6), ayunan(80, 73.6), perosotan(88.4, 96, 1.05), bak_pasir(76, 95.6), gazebo(67, 95.4), jam_taman(73.8, 80)
    rambu(60.6, 66.4, ["白瀬公園"], "kayutua", 1.5, 4).selesai()
    b.pagar(63.6, 63.4, 100, 63.4, "kayumuda")
    for x, y, m, q in ((61.4, 80, "daun", .8), (74, 70, "daun", .82), (86.6, 71.4, "daun", .85), (98.2, 80, "daun", .85), (97.4, 95, "daun", .9), (82.2, 90, "matsu", .72), (62.6, 100, "daun", .8), (34.8, 44, "matsu", .66), (65.2, 43, "matsu", .66),
                       (28.6, 44.6, "daun", .78), (79.6, 41, "daun", .74), (97.4, 45.4, "daun", .74), (2, 45.4, "daun", .78), (27.6, 74, "daun", .74), (1.6, 82, "daun", .76), (52.6, 74, "daun", .7), (39.4, 97, "daun", .82), (2, 28, "daun", .9), (30.6, 28, "daun", .85), (70, 29, "daun", .85), (98, 27, "daun", .9)):
        b.matsu(x, y, q) if m == "matsu" else b.pohon(x, y, pohon_musim(m), q)
    for x, y in ((44.4, 46.6), (55.8, 46.6), (24.6, 46), (83, 47.2), (30.6, 88), (50.4, 90)):
        kota.bak_bunga(x, y)
    for x, y in ((9, 46), (21, 46), (93.6, 47.4), (72, 87.6), (86, 80), (93, 88), (34.6, 95)):
        b.bangku(x, y)
    kota.mesin_minum(39.4, 80.6, "biru"), kota.mesin_minum(27.6, 41.4, "tomat")
    b.nobori(24.6, 83.6, "#c8402f", "特売"), b.nobori(3.6, 83.6, "#2f9a5b", "安い"), b.nobori(51.2, 83.4, "#b8315f", "新機種")
    kota.papan_lipat(29, 84.6, ("賃貸", "敷金0"), False)
    for x, y, m in ((25, 43, "biru"), (81, 45, "hijautoko"), (37, 87.4, "tomat"), (42.6, 87.8, "biru")):
        kota.sepeda(x, y, m)
    kota.mobil(7.2, 95, "biru", 90, .92), kota.mobil(18, 95, "nasi", 90, .92), kota.mobil(23.4, 95, "tomat", 90, .92), sb.taksi(80, 51.8)
    sb.lampu_lalin(49, 48.4), sb.lampu_lalin(56, 60.6)
    kota.kabel([kota.tiang_listrik(x, 61.4) for x in (1.4, 28.6, 64.8, 98.6)])
    kota.lampu_taman(((33.6, 48.4), (66.8, 48.4), (12, 48.6), (92, 48.6), (40, 61.4), (15, 61.4), (57.8, 72), (59, 88), (30, 92.6), (71.6, 90), (84, 87.6), (89.4, 80.6), (78, 66.4)))
    nz.boneka_salju(83.2, 80.4, 1.15), nz.boneka_salju(60.8, 41, .8, "biru", "kuningcat"), nz.boneka_salju(43, 96, .95, "hijautoko", "tomat")
    nz.tumpukan([(6, 49.4, .9), (30, 49.2, .8), (69.6, 49.2, .9), (96, 49.4, .8), (9, 59.2, .8), (34, 59.4, .9), (47, 59.4, .6), (72, 60, .9), (90, 60, 1), (27.4, 90, .8), (27, 98, .9), (12, 22.4, .8), (84, 22.4, .9), (60.6, 91, .8), (95, 77.4, .6), (70, 76.4, .6), (99, 90, .8)])


# ---------------------------------------------------------------- kawasan sekolah
def gerbang_sekolah(x, y, nama, m, latar="nasi", huruf="karet", u=3.6, h=5.8):
    """校門: dua pilar, papan nama tegak di pilar kanan, daun gerbang terbuka di belakang fence"""
    g = G(x, y, 0, 1, "occ")
    for a in (-u, u):
        g.kotak("batu", a, 0, 0, 2.2, 1.6, .5), g.kotak(m, a, 0, .5, 1.8, 1.3, h), g.kotak("batumuda", a, 0, h + .5, 2.2, 1.7, .35), g.gumpal("terang", a, 0, h + 1.2, .45, 1, 0, 9)
    uk = min(1.05, (h - .7) / len(nama) / 1.08)
    g.kotak(latar, u, -.7, .75, uk + .35, .12, h - .4)
    for i, c in enumerate(nama):
        g.tulis(c, u, -.8, .55 + h - .4 - uk * (.45 + i * 1.08), uk, huruf, gemuk=.01)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a, 0) for a in (-u, u)], "r": [.9, .8]}
    g.selesai()
    cahaya(x, y + 1.5, 5, 420)


def pagar_sekolah(x0, x1, y, celah, m, u=3.2):
    """pagar depan dengan celah untuk gerbang di x=celah"""
    b.pagar(x0, y, celah - u, y, m), b.pagar(celah + u, y, x1, y, m)


def gedung_sekolah(x, y, w, d, n, dinding, garis, nama, latar, huruf="nasi", tw=9, uk=2.1, atap=None):
    """gedung kelas: jendela lebar per kelas, menara pintu masuk berjam di tengah"""
    g = G(x, y)
    lt = 3.7
    H = n * lt + .6
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .35), g.kotak(dinding, 0, d / 2, .35, w, d, H)
    for l in range(n):
        g.kotak(garis if isinstance(garis, str) else garis[l % len(garis)], 0, -.08, .35 + l * lt, w + .16, .26, .75), barisan_jendela(g, w, 1.55 + l * lt, 1.95, 3, (-tw / 2, tw / 2))
    T = H + 3.4
    g.kotak(dinding if atap else "dindingputih", 0, d / 2 - .5, .35, tw, d, T)
    jam(g, 0, -.5, T - 1.5, 1.35), pintu_kaca(g, 0, -.5, 5, 3.6), g.kotak(latar, 0, -1.7, 4.4, tw + 1, 2.6, .4)
    L = sb.lebar_teks(nama, uk) + 1.2
    g.kotak("karet", 0, -.75, 5.35, L + .3, .5, uk * 1.6 + .3), g.kotak(latar, 0, -.9, 5.5, L, .5, uk * 1.6), g.tulis(nama, 0, -1.22, 5.5 + uk * .8, uk, huruf, gemuk=.05)
    atap_datar(g, w, d, H + .35)
    if atap:
        g.atap("limas", tw + 1.6, d + 1.4, 3, T + .35, y=d / 2 - .5, m=atap, rusuk=0, naik=0, tebal=.3)
    else:
        g.kotak("dakabu", 0, d / 2 - .5, T + .35, tw + .5, d + .4, .4)
    for a in (-w * .38, -w * .26, w * .26, w * .38):
        ac(g, a, d * .6, H + .5)
    return g, H


def tk(x, y):
    """幼稚園: kecil dan ceria. Atap merah, menara kastel, jendela bundar, bunga dan hewan di dinding"""
    g = G(x, y)
    w, d, H = 25, 9.5, 5.6
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .3), g.kotak("kuningmuda", 0, d / 2, .3, w, d, H), g.kotak("pinkmuda", 0, -.06, .3, w + .1, .3, 1.3)
    g.atap("pelana", w + 2.4, d + 2.6, 3.6, H + .3, y=d / 2, m="tomat", rusuk=0, naik=0, tebal=.35)
    for a, m in ((-10.4, "hijautoko"), (-6.6, "biru"), (6.6, "jingga"), (10.4, "fuji")):
        cakram(g, m, a, -.1, 3.6, 1.55, .15, 24), cakram(g, "terang", a, -.22, 3.6, 1.2, .1, 24), g.kotak("nasi", a, -.4, 2.45, .14, .08, 2.3), g.kotak("nasi", a, -.4, 3.55, 2.3, .08, .14)
    for a in (-8.5, 8.5):   # bunga di dinding
        g.kotak("hijautoko", a, -.3, .5, .16, .1, 1.5)
        for k in range(5):
            cakram(g, "nasi", a + math.cos(k * 1.257) * .45, -.26, 2.1 + math.sin(k * 1.257) * .45, .32, .1, 10)
        cakram(g, "kuningcat", a, -.38, 2.1, .28, .1, 10)
    # dua menara
    for a, m in ((-4.2, "birulangit"), (4.2, "birulangit")):
        g.tiang(m, a, .6, .3, 1.7, 8.6, n=20), g.tiang("tomat", a, .6, 8.9, 2.3, 3.4, .05, 20), g.gumpal("kuningcat", a, .6, 12.5, .4, 1, 0, 7), cakram(g, "terang", a, -1.05, 6.4, .7, .12, 16)
    g.kotak("nasi", 0, .1, .3, 6.4, 1.4, 8.2), pintu_kaca(g, 0, -.65, 3.6, 3.4)
    g.kotak("biru", 0, -1, 4.7, 11.8, .5, 2.8), g.tulis("白瀬幼稚園", 0, -1.32, 6.1, 2, "nasi", gemuk=.05)
    # muka beruang di puncak
    cakram(g, "taiyakitk", 0, -.7, 9.3, 1.5, .3, 24)
    for a in (-1.15, 1.15):
        cakram(g, "taiyakitk", a, -.65, 10.4, .6, .25, 14)
    for a in (-.5, .5):
        g.gumpal("karet", a, -1.05, 9.6, .17, 1, 0, 6)
    cakram(g, "krem", 0, -1, 8.9, .62, .12, 16), g.gumpal("karet", 0, -1.2, 9.1, .2, .8, 0, 6)
    g.selesai()
    cahaya(x, y + 3.6, 4, 800), cahaya(x - 5, y + 3, 4.4, 450), cahaya(x + 5, y + 3, 4.4, 450)


def pagar_pensil(x0, x1, y):
    """pagar berbentuk deretan pensil warna"""
    X0, Y = rakit.dunia(x0, y)
    X1, _ = rakit.dunia(x1, y)
    g = G(x0, y)
    L = X1 - X0
    for z in (.7, 1.7):
        g.kotak("nasi", L / 2, .1, z, L, .14, .2)
    for i, a in enumerate(np.arange(0, L + .1, 1)):
        g.tiang(WARNA[i % 6], a, 0, 0, .3, 2.3, n=6), g.tiang("krem", a, 0, 2.3, .3, .5, .08, 6), g.gumpal(WARNA[i % 6], a, 0, 2.8, .1, 1, 0, 4)
    g.selesai()


def tekkin(x, y, m="nbiru"):   # bahan menyala tidak tertutup salju, jadi palangnya tetap terlihat
    """鉄棒: palang besi tiga ketinggian"""
    g = G(x, y, 0, 1, "occ", (3, .6))
    T = (2.6, 3.4, 4.2)
    for i in range(4):
        g.tiang(m, -4.2 + i * 2.8, 0, 0, .2, T[min(2, i)] + .2)
    for i, z in enumerate(T):
        g.tabung("nmerah", [(-4.2 + i * 2.8, 0, z), (-1.4 + i * 2.8, 0, z)], .15, 6)
    g.selesai()


def jungle_gym(x, y):
    g = G(x, y, 0, 1, "occ", (1.9, 1.5))
    for l in range(3):
        u = 2.4 if l < 2 else 1.2
        n = 5 if l < 2 else 3
        T = np.linspace(-u, u, n)
        for a in T:
            for q in T:
                g.kotak(WARNA[l], a, q + 2.4, l * 1.7, .14, .14, 1.7)
            g.kotak("kuningcat", a, 2.4, (l + 1) * 1.7, .14, 2 * u, .14), g.kotak("kuningcat", 0, a + 2.4, (l + 1) * 1.7, 2 * u, .14, .14)
    g.selesai()


def ransel(g, x, y, z, m):
    """ランドセル: ransel kulit anak SD, tutupnya menghadap kamera"""
    g.kotak(m, x, y, z, 1.25, .75, 1.35), g.tabung(m, [(x - .62, y, z + 1.32), (x + .62, y, z + 1.32)], .34, 10), g.kotak(m, x, y - .42, z + .25, 1.3, .12, 1.2)
    g.kotak("emas", x, y - .52, z + .3, .28, .08, .25), g.tabung("karet", [(x - .25, y, z + 1.6), (x, y, z + 1.85), (x + .25, y, z + 1.6)], .06, 5)


def bangku_ransel(x, y):
    g = G(x, y, 0, 1.15, "occ", (2.3, .7))
    g.kotak("kayumuda", 0, 0, 1.1, 6.4, 1.5, .22)
    for a in (-2.7, 2.7):
        g.kotak("besi", a, 0, 0, .25, 1.2, 1.1)
    for a, m in ((-2.2, "nmerah"), (-.7, "karet"), (.8, "biru"), (2.2, "sakura")):
        ransel(g, a, 0, 1.32, m)
    g.selesai()


def gawang(x, y, yaw=0):
    g = G(x, y, yaw, 1, "occ", (2.3, .6))
    for a in (-3.2, 3.2):
        g.tiang("nasi", a, 0, 0, .15, 3.4), g.tabung("nasi", [(a, 0, 3.4), (a, 1.8, .1)], .08, 5)
    g.tabung("nasi", [(-3.2, 0, 3.4), (3.2, 0, 3.4)], .15, 6)
    for a in np.arange(-3.2, 3.3, .8):
        g.tabung("dakterang", [(a, 0, 3.4), (a, 1.8, .1)], .035, 4)
    for k in range(5):
        g.tabung("dakterang", [(-3.2, 1.8 * k / 5, 3.4 - .66 * k), (3.2, 1.8 * k / 5, 3.4 - .66 * k)], .035, 4)
    g.selesai()


def ring_basket(x, y):
    g = G(x, y, 0, 1, "occ", (.7, .6))
    g.kotak("biru", 0, .8, 0, 1.6, 1.8, .7), g.tiang("biru", 0, .8, 0, .22, 6.4), g.kotak("nasi", 0, .4, 5.2, 3.6, .16, 2.4), g.kotak("tomat", 0, .28, 5.7, 1.3, .06, .9), g.kotak("nasi", 0, .24, 5.82, 1.05, .06, .66)
    g.tabung("jingga", [(math.cos(k) * .6, -.4 + math.sin(k) * .6, 5.5) for k in np.linspace(0, 2 * math.pi, 13)], .08, 5)
    g.selesai()


def gimnasium(x, y):
    """体育館 beratap lengkung"""
    g = G(x, y)
    w, d, H = 21, 13, 7.4
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .35), g.kotak("krembata", 0, d / 2, .35, w, d, H), g.kotak("siar", 0, -.06, .35, w + .1, .3, 1.4)
    n = 14
    P = [(-w / 2 - .7 + (w + 1.4) * i / n, H + .35 + 3.8 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for (a, z), (c, q) in zip(P, P[1:]):
        g.mesh("hijautua", [(a, -.6, z), (c, -.6, q), (c, d + .4, q), (a, d + .4, z)], [(0, 1, 2, 3)]), g.mesh("dindingputih", [(a, -.02, H), (c, -.02, H), (c, -.02, q), (a, -.02, z)], [(0, 1, 2, 3)])
        g.kotak("hijautua", (a + c) / 2, -.5, (z + q) / 2 - .4, (c - a) * 1.05, .2, .5)
    for a in (-8, -5.4, 5.4, 8):
        g.kotak("nasi", a, -.1, 3.3, 2.1, .2, 3), g.kotak("terang", a, -.2, 3.5, 1.8, .14, 2.6), g.kotak("nasi", a, -.3, 3.5, .1, .1, 2.6)
    g.kotak("besi", 0, -.1, .35, 5.2, .3, 4.3)
    for a in (-1.25, 1.25):
        g.kotak("biru", a, -.3, .4, 2.35, .14, 4), g.kotak("terang", a, -.4, 2.6, 1.3, .1, 1.2)
    g.kotak("biru", 0, -.45, 6.2, 9.4, .4, 2.9), g.tulis("体育館", 0, -.72, 7.65, 2.2, "nasi", gemuk=.05)
    g.selesai()
    cahaya(x, y + 4, 5, 700)


def jaring_bisbol(x, y):
    """バックネット: jaring tinggi penahan bola"""
    g = G(x, y, 0, 1, "solid")
    P = [(-11, -4), (-6, 0), (6, 0), (11, -4)]
    H = 13
    for (a, p), (c, q) in zip(P, P[1:]):
        L = math.hypot(c - a, q - p)
        for i in np.linspace(0, 1, round(L / 1.1) + 1):
            g.tabung("jaring", [(a + (c - a) * i, p + (q - p) * i, 0), (a + (c - a) * i, p + (q - p) * i, H)], .05, 4)
        for z in np.arange(1.1, H, 1.1):
            g.tabung("jaring", [(a, p, z), (c, q, z)], .05, 4)
        g.kotak("jaring", (a + c) / 2, (p + q) / 2, 0, L, .3, 1.4, rot=math.atan2(q - p, c - a))
    for a, p in P:
        g.tiang("hijautua", a, p, 0, .26, H + .3)
    for (a, p), (c, q) in zip(P, P[1:]):
        g.tabung("hijautua", [(a, p, H), (c, q, H)], .16, 6)
    g.selesai()


def pensil(x, y):
    """pensil raksasa di atap toko alat tulis"""
    g = G(x, y)
    z = 13
    g.tabung("kuningcat", [(-4.2, 1, z), (3, 1, z)], .85, 6), g.tabung("krem", [(3, 1, z), (4.5, 1, z)], [.85, .3], 6), g.tabung("karet", [(4.5, 1, z), (5, 1, z)], [.3, .04], 6), g.tabung("logam", [(-4.8, 1, z), (-4.2, 1, z)], .9, 10), g.tabung("sakura", [(-5.6, 1, z), (-4.8, 1, z)], .8, 10)
    for a in (-2.4, 2):
        g.kotak("besi", a, 1.2, 10.8, .25, .25, 1.6)
    g.selesai()


def rambu_sekolah(x, y):
    """通学路: rambu kuning berbentuk rumah, dua anak menyeberang"""
    g = G(x, y, 0, 1.15, "occ", (.7, .5))
    g.tiang("logam", 0, 0, 0, .17, 8.6)
    for m, u, q in (("karet", 2.1, -.2), ("kuningtoko", 1.92, -.3)):
        g.mesh(m, [(-u, q, 5.5 - u + 1.9), (u, q, 5.5 - u + 1.9), (u, q, 7.6), (0, q, 7.6 + u * .95), (-u, q, 7.6)], [(0, 1, 2, 3, 4)])
    for a, s in ((-.75, 1.1), (.7, .85)):   # siluet anak besar dan kecil
        z = 5.75
        g.gumpal("karet", a, -.36, z + 1.95 * s, .33 * s, 1, 0, 7), g.kotak("karet", a, -.36, z + .75 * s, .55 * s, .06, .95 * s)
        for q in (-.3, .3):
            g.tabung("karet", [(a, -.36, z + .85 * s), (a + q * s, -.36, z + .02)], .1, 5), g.tabung("karet", [(a, -.36, z + 1.5 * s), (a + q * 1.6 * s, -.36, z + 1.05 * s)], .08, 5)
    g.kotak("nasi", 0, -.26, 3.1, 5, .14, 1.9), g.tulis("通学路", 0, -.4, 4.05, 1.5, "karet")
    g.selesai()


def penghalang(x, y):
    """pagar penutup jalan di zona sekolah"""
    g = G(x, y, 90, 1, "solid")
    for a in (-3.4, 3.4):
        g.kotak("kuningcat", a, 0, 0, .3, 1.4, .25), g.kotak("kuningcat", a, 0, 0, .25, .25, 2.7)
    for z in (1.1, 2.1):
        for i in range(8):
            g.kotak("kuningcat" if i % 2 else "karet", -3.06 + i * .875, 0, z, .875, .2, .6)
    g.selesai()


def cap_jalan(x, y, teks, uk):
    """tulisan putih di aspal"""
    g = G(x, y, kelas="lantai")
    g.tulis(teks, 0, 0, .04, uk, "marka2", 0, .01, .05)
    g.selesai()


def gakuen():
    bahan_warga()
    bahan("taiyakitk", "#b57a45", .8, .08)
    t = Tanah("beton")
    t.poli("trotoar", [(-4, 45), (104, 45), (104, 49), (-4, 49)]), t.jalan("ubin", JALAN, 9.4), t.poli("trotoar", [(-4, 58), (104, 58), (104, 62), (-4, 62)])
    t.poli("trotoar", [(38.6, 58), (48.6, 58), (49.4, 104), (37.8, 104)]), t.poli("trotoar", [(-4, 96), (104, 96), (104, 104), (-4, 104)])
    # halaman: TK rumput dan pasir, SMA ubin, SMP dan SD tanah lapang
    t.poli("tanah", [(2, 34), (29.6, 34), (29.6, 45), (2, 45)]), t.poli("ubin", [(54, 32), (104, 32), (104, 45), (54, 45)])
    t.poli("tanah", [(-4, 78), (37, 78), (37, 95), (-4, 95)]), t.poli("tanah", [(51, 78), (104, 78), (104, 95), (51, 95)]), t.poli("tanah", [(80, 6), (104, 6), (104, 22), (80, 22)])
    t.poli("ubin", [(13.6, 79), (20.4, 79), (21, 96), (13, 96)]), t.poli("ubin", [(69.6, 79), (76.4, 79), (77, 96), (69, 96)])
    t.jalan("aspal", JALAN, 6)
    kota.garis_putus(t, [(-2, 53.5), (12, 53.5)]), kota.garis_putus(t, [(33, 53.5), (38, 53.5)]), kota.garis_putus(t, [(49, 53.5), (58, 53.5)]), kota.garis_putus(t, [(80, 53.5), (102, 53.5)])
    sb.zebra(t, (43.4, 49.6), (43.4, 57.4), 5.4)
    for x, y, rx, ry in ((88.4, 89, 9.5, 4.4), (28.4, 88.6, 6.6, 4)):   # lintasan lari / lingkaran tengah
        for q in range(140):
            a = q / 140 * 2 * math.pi
            X, Y = x + math.cos(a) * rx, y + math.sin(a) * ry
            t.elips("marka", X, Y, .16, .22)
    t.bangun(0)
    for x, w, l, c, isi, nama, garis in ((4, 13, 2, "krempucat", (), "パン", "#d9822b"), (13.4, 13, 2, "bata", (), "本屋", "#2f4a8a"), (22.6, 13, 2, "dindingputih", (), "花屋", "#4a9a4e"), (31.8, 13, 2, "salem", (), "眼科", "#2f6a8a"), (41, 13, 2, "krempucat", (), "塾", "#b8315f"), (50.4, 13, 2, "dindingputih", (), "弁当", "#c8402f")):
        kota.ruko(x, 15, w, l, c, isi, nama, garis), cahaya(x, 18, 4.5, 340)
    # TK
    tk(15.6, 34.4)
    pagar_pensil(2.4, 11.6, 45), pagar_pensil(19.4, 28.6, 45)
    gerbang_sekolah(15.6, 45.4, "白瀬幼稚園", "pinkmuda", "nasi", "biru", 4.4, 5.2)
    perosotan(6.6, 42.8, .9, "hijautoko"), bak_pasir(24.4, 42.4, .85)
    # toko alat tulis + halte
    kota.ruko(36.4, 41.4, 13, 2, "kuningmuda", (), "文房具", "#2f67a8"), pensil(36.4, 41.4), cahaya(36.4, 45, 4.4, 650), salju_atap(36.4, 41.4, 13, 9.5, 11.2, 3)
    kota.halte(50.4, 46.4, .82, 0, "学校前"), cahaya(50.4, 47.4, 4.6, 420, DINGIN)
    # SMA + gimnasium + jaring bisbol
    jaring_bisbol(91, 16)
    g, H = gedung_sekolah(70.4, 33.4, 38, 12, 4, "batamerah", "dindingputih", "白瀬高等学校", "birutua", tw=11, uk=2.3)
    spanduk(g, -13.4, -.5, H, "祝全国大会", 1.75, "merahtoko"), spanduk(g, 13.4, -.5, H, "文武両道", 1.75, "birutua")
    g.selesai()
    salju_atap(63.8, 33.4, 12, 12, H + .5, 3), salju_atap(77, 33.4, 12, 12, H + .5, 3), cahaya(70.4, 38, 4.4, 1000), cahaya(63, 38, 5, 500), cahaya(78, 38, 5, 500)
    gimnasium(91.6, 33.4)
    pagar_sekolah(56.4, 99.6, 45, 70.4, "besi", 3.5), gerbang_sekolah(70.4, 45.4, "白瀬高等学校", "batamerah", "nasi", "karet", 4.6, 6.4)
    # SMP
    g, H = gedung_sekolah(17, 80, 33, 10, 3, "dindingputih", "biru", "白瀬中学校", "biru", tw=9, uk=2.1)
    g.selesai()
    salju_atap(9.4, 80, 10, 10, H + .5, 3), salju_atap(24.6, 80, 10, 10, H + .5, 3), cahaya(17, 84, 4.4, 900), cahaya(8, 84, 5, 400), cahaya(26, 84, 5, 400)
    pagar_sekolah(1, 36.8, 95, 17, "hijautoko", 3.9), gerbang_sekolah(17, 95.4, "白瀬中学校", "dindingabu")
    gawang(31.4, 85.4), ring_basket(4.4, 86)
    # SD
    g, H = gedung_sekolah(73, 80, 36, 10, 3, "krem", ("jingga", "kuningcat", "hijautoko"), "白瀬小学校", "jingga", tw=9, uk=2.1, atap="hijautoko")
    g.selesai()
    salju_atap(65, 80, 11, 10, H + .5, 3), salju_atap(81, 80, 11, 10, H + .5, 3), cahaya(73, 84, 4.4, 900), cahaya(64, 84, 5, 400), cahaya(82, 84, 5, 400)
    pagar_sekolah(51.6, 99.6, 95, 73, "jingga", 3.9), gerbang_sekolah(73, 95.4, "白瀬小学校", "krembata")
    tekkin(57.6, 88.6), jungle_gym(94.4, 86.4), bangku_ransel(64.6, 86.4)
    # jalan zona sekolah
    cap_jalan(22.6, 53.6, "スクールゾーン", 4.4), cap_jalan(69, 53.6, "スクールゾーン", 4.4), penghalang(95.6, 56.4)
    rambu_sekolah(47.6, 60.8), rambu(91.4, 60.6, ["通行止"], "merahtoko", 1.5, 4.8).selesai()
    sb.lampu_lalin(41.2, 48.2), sb.lampu_lalin(39.4, 60.6)
    for x, y, m, q in ((1.4, 41, "daun", .7), (30, 36, "daun", .72), (55.4, 40, "daun", .74), (62.4, 42.6, "matsu", .62), (79, 42.6, "matsu", .62), (98.8, 43, "daun", .7), (43.6, 36, "daun", .8), (49.8, 34, "daun", .78), (58, 20, "daun", .9), (66, 11, "daun", .95), (74, 13, "daun", .95), (81, 12, "daun", .9),
                       (.8, 74, "daun", .76), (33.6, 74, "daun", .74), (52.6, 74, "daun", .76), (89.6, 74, "daun", .8), (97.4, 73, "daun", .85), (35, 92.6, "daun", .72), (53, 93.4, "daun", .74), (4, 25, "daun", .8), (27.6, 24.6, "daun", .8), (39, 25, "daun", .8)):
        b.matsu(x, y, q) if m == "matsu" else b.pohon(x, y, pohon_musim(m), q)
    for x, y in ((31, 44.6), (41.8, 43.4), (40, 66), (47.4, 70), (12, 83.6), (22, 83.6), (68, 83.6), (78.4, 83.6), (64.6, 37), (76.2, 37)):
        kota.bak_bunga(x, y)
    b.bangku(85, 41), b.bangku(8, 92), b.bangku(46.8, 80)
    kota.mesin_minum(31, 41.4, "biru")
    for x, y, m in ((58, 43.4, "biru"), (60.2, 43.4, "tomat"), (82.4, 43.6, "hijautoko"), (26.4, 82.6, "biru"), (28.6, 82.8, "tomat")):
        kota.sepeda(x, y, m)
    kota.kabel([kota.tiang_listrik(x, 61.4) for x in (1.4, 34.6, 56, 98.8)])
    kota.lampu_taman(((10, 48.4), (30.4, 48.4), (84, 48.4), (12, 61), (30, 61), (66, 61), (82, 61), (39, 74), (48.6, 87), (39.2, 95), (6, 98.6), (28, 98.8), (60, 98.8), (88, 98.8), (88.6, 40.6)))
    nz.boneka_salju(25, 90.4, 1, "biru", "tomat"), nz.boneka_salju(81.4, 90.6, 1.15), nz.boneka_salju(27.6, 38.6, .75, "hijautoko", "sakura"), nz.boneka_salju(64, 91.4, .7, "kuningcat", "biru")
    nz.tumpukan([(4, 49.2, .8), (23, 49.2, .8), (34, 49, .7), (62, 49.2, .8), (90, 49.2, .9), (6, 58.8, .8), (26, 59, .9), (52, 58.8, .8), (76, 59, .9), (39, 82, .7), (48.6, 94, .7), (5, 21, .9), (47, 21, .9), (88, 24, .8), (99, 91, .7), (42, 100, .6)])


SEMUA = {"kuyaku": kuyaku, "gakuen": gakuen}
