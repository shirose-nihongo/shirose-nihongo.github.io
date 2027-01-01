"""Ikebukuro (池袋) pintu timur, letaknya mengikuti denah asli (c) OpenStreetMap contributors: stasiun dan pusat belanja panjang serong di kiri dengan rel di belakangnya,
Meiji-dori di depannya, Sunshine 60-dori ke timur menuju menara Sunshine 60 dan akuarium di atap, Taman Naka-Ikebukuro dan toko anime di utara, Green-odori dan Taman Minami-Ikebukuro di selatan.

Atas gambar = utara agak ke barat. Dipadatkan: hanya ikon kota yang dibuat, deret toko lain rekaan tanpa logo asli."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
import taman
from rakit import G, Tanah, bahan, dunia, rng
from sendagi import atap_datar, cakram, garis_putus, pohon_musim
from rakit import persen
from shibuya import BIRU, HANGAT, PINK, UNGU, bahan_neon, gedung_kota, gerbong, lampu_lalin, layar, neon, papan, zebra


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


YAW = 40                 # arah muka stasiun: ke tenggara
CA, SA = math.cos(math.radians(YAW)), math.sin(math.radians(YAW))


def W(X, Y):
    """titik dunia -> persen"""
    return persen((X, Y, 0))[:2]


def St(u, v):
    """u = sepanjang muka stasiun (ke utara +), v = ke belakang; hasil persen"""
    return W(-50 + u * CA - v * SA, 2 + u * SA + v * CA)


def cahaya(X, Y, z, daya, warna=HANGAT):
    rakit.LAMPU.append((X, Y, z, daya, warna))


def stasiun_timur():
    """gedung stasiun pintu timur menyatu dengan dua pusat belanja: kiri panjang bergaris, tengah stasiun, kanan (utara) mode"""
    g = G(*St(0, 0), YAW)
    d = 15
    g.kotak("dakabu", 0, d / 2, 0, 79, d + .8, .35)
    # pusat belanja panjang: pita putih dan kaca bergantian
    w, H, c = 42, 14, -18
    g.kotak("nasi", c, d / 2, .35, w, d, H)
    for z in (5.4, 8.5, 11.6):
        g.kotak("kacabiru", c, -.06, z, w - 1.2, .2, 1.5), g.kotak("hijautoko", c, -.1, z - .55, w, .2, .28), g.kotak("biru", c, -.1, z - .95, w, .2, .28)
    for a in np.linspace(c - w / 2 + 3, c + w / 2 - 3, 7):   # etalase
        g.kotak("terang", a, -.08, .5, 4.6, .2, 3.3), g.kotak("logam", a - 2.7, -.2, .35, .3, .3, 3.7)
    g.kotak("logam", c, -1.3, 4.1, w, 2.6, .35)
    for a in (c - 9, c + 11):
        g.kotak("nasi", a, -.35, 12.6, 9.4, .4, 2.9), g.tulis("百貨店", a, -.6, 14, 2.1, "birutua", gemuk=.03)
    atap = lambda a, w_, h: (g.kotak("dakabu", a, d / 2, h, w_ + .3, d + .3, .4), g.kotak("dakterang", a, d / 2, h + .4, w_ - 1, d - 1, .1))
    atap(c, w, H + .35)
    for a in np.linspace(c - 16, c + 16, 6):
        kota.ac(g, a, d * .62, H + .8)
    for a in (c - 12, c - 2, c + 7):   # taman atap
        g.kotak("daunm", a, 4, H + .8, 5, 3, .4), g.gumpal("daun", a + 1, 4, H + 1.6, 1, .8, .15, 7)
    # bagian tengah: pintu stasiun besar
    c, w, H = 11, 15, 11.5
    g.kotak("krempucat", c, d / 2 - .8, .35, w, d + 1.6, H)
    g.kotak("terang", c, -1.66, .5, w - 2, .2, 4.4)
    for a in np.linspace(c - 5.6, c + 5.6, 6):
        g.kotak("logam", a, -1.9, .35, .35, .35, 4.6)
        g.kotak("hijautoko", a + 1.1, -1.95, .9, .5, .3, .5)
    g.kotak("birutua", c, -2.1, 5.2, w + .6, 1, 2.5), g.tulis("池袋駅 東口", c, -2.68, 6.5, 1.9, "nputih", gemuk=.03)
    g.kotak("keretahijau", c - 5, -1.8, 8.5, 3, .3, 2), g.tulis("JR", c - 5, -2, 9.5, 1.5, "nputih")
    g.kotak("kacabiru", c + 2, -1.7, 8.4, 9, .2, 2.4)
    atap(c, w, H + .35)
    # kanan: gedung mode putih lebih tinggi dengan huruf berwarna
    c, w, H = 28.5, 20, 19
    g.kotak("dindingputih", c, d / 2, .35, w, d, H)
    g.kotak("terang", c, -.08, .5, w - 1.4, .2, 3.6)
    for a in np.linspace(c - 9, c + 9, 8):
        g.kotak("logam", a, -.2, .35, .3, .3, 4)
    for z in (5.6, 9.2):
        for k, a in enumerate(np.linspace(c - 7.5, c + 7.5, 6)):
            g.kotak(("kacabiru", "terang")[k % 3 == 1], a, -.1, z, 2, .2, 2.4)
    for k, (h, m) in enumerate(zip("MODE", ("tomat", "biru", "kuningcat", "hijautoko"))):
        g.kotak(m, c - 6.3 + k * 4.2, -.4, 13.2, 3.6, .5, 3.8), g.tulis(h, c - 6.3 + k * 4.2, -.72, 15.1, 2.9, "nputih", gemuk=.05)
    atap(c, w, H + .35)
    for a in (c - 5, c + 4):
        kota.ac(g, a, d * .6, H + .8)
    g.selesai()
    for u, z, p in ((-30, 4, 700), (-12, 4, 700), (11, 5, 1100), (28, 5, 800)):
        cahaya(-50 + u * CA + 5 * SA, 2 + u * SA - 5 * CA, z, p)


def rel_stasiun():
    """jalur Yamanote, Saikyo, dan Seibu di belakang stasiun"""
    g = G(*St(0, 33), YAW, kelas="lantai")
    g.kotak("kerikil_", 0, 0, 0, 200, 22, .25)
    for q in (-8, -2.7, 2.7, 8):
        for s in (-1.1, 1.1):
            g.kotak("rel", 0, q + s, .3, 200, .2, .25)
        for a in np.arange(-60, 90, 1.5):
            g.kotak("gentercokelat", a, q, .24, .45, 3.4, .1)
    g.selesai()
    for q, mulai, n, m in ((-8, -30, 4, "keretahijau"), (2.7, 6, 4, "kuningtoko"), (8, -48, 3, "keretahijau")):
        g = G(*St(0, 33 + q), YAW)
        for k in range(n):
            gerbong(g, mulai + k * 19, 19, 0, .6, m, (-1 if k == 0 else 1) if k in (0, n - 1) else 0)
        g.selesai()


def pos_burung_hantu(x, y, s=1.15):
    """pos polisi pintu timur yang bermuka burung hantu"""
    g = G(x, y, 14, s, "occ", (2.9, 2))
    g.kotak("dakabu", 0, 2.6, 0, 8.4, 6, .3), g.kotak("dindingputih", 0, 2.6, .3, 7.4, 5.2, 7.4)
    g.kotak("terang", 0, -.05, .5, 5, .2, 3), g.kotak("logam", 0, -.2, .4, .2, .2, 3.1)
    g.kotak("birutua", 0, -.25, 3.7, 7.6, .6, 1.3), g.tulis("交番 KOBAN", 0, -.6, 4.35, .95, "nputih")
    for a in (-1, 1):   # mata besar dan jambul
        cakram(g, "kuningcat", a * 1.75, -.15, 6.4, 1.35, .2, 22), cakram(g, "nasi", a * 1.75, -.3, 6.4, 1.05, .1, 20), cakram(g, "hitam", a * 1.6, -.42, 6.4, .6, .1, 16)
        g.mesh("gentercokelat", [(a * 3.9, -.5, 7.4), (a * .6, -.5, 7.4), (a * .6, 5.4, 7.4), (a * 3.9, 5.4, 7.4), (a * 3.7, 1.6, 10.2)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (4, 1, 0), (4, 2, 1), (4, 3, 2), (4, 0, 3)])
    g.mesh("jingga", [(-.5, -.3, 6), (.5, -.3, 6), (0, -.9, 5.5), (0, -.3, 5.1)], [(0, 2, 1), (0, 3, 2), (1, 2, 3)])
    g.gumpal("nmerah", 0, -.5, 7.7, .36, 1, 0, 8)
    g.selesai()


def sunshine(X, Y):
    """Sunshine 60: lempeng putih kelabu 60 lantai bergaris tegak, di atas mal panjang; akuarium dan bola planetarium di atap sayap kiri"""
    g = G(*W(X, Y))
    w, d, h = 36, 20, 9.4
    g.kotak("dakabu", 0, d / 2, 0, w + .8, d + .8, .35), g.kotak("krempucat", 0, d / 2, .35, w, d, h)
    g.kotak("terang", 0, -.06, .5, w - 1.4, .2, 3.6)
    for a in np.linspace(-w / 2 + 1, w / 2 - 1, 12):
        g.kotak("logam", a, -.2, .35, .3, .3, 4)
    g.kotak("kacabiru", 0, -.06, 6.6, w - 1.4, .2, 2)
    g.kotak("jingga", -4, -.45, 4.4, 21, .8, 2), g.tulis("サンシャインシティ", -4, -.95, 5.4, 1.75, "nputih", gemuk=.03)
    g.kotak("dakterang", 0, d / 2, h + .35, w + .4, d + .4, .4)
    # akuarium di atap
    g.kotak("biru", -11, 9, h + .7, 12, 10, 5.2), g.kotak("nasi", -11, 9, h + 5.9, 12.5, 10.5, .4)
    g.kotak("airpanas", -11, 3.9, h + 1.2, 10.6, .2, 3.9), g.kotak("birutua", -11, 3.7, h + 4, 11.6, .3, 1.7), g.tulis("水族館", -11, 3.45, h + 4.9, 1.5, "nputih")
    for a, z, m in ((-14, 2.5, "jingga"), (-10.6, 1.9, "kuningcat"), (-8, 2.8, "jingga")):   # ikan di muka kaca
        g.gumpal(m, a, 3.7, h + z, .75, .6, 0, 8), g.mesh(m, [(a + .6, 3.7, h + z), (a + 1.4, 3.7, h + z + .55), (a + 1.4, 3.7, h + z - .55)], [(0, 1, 2), (2, 1, 0)])
    g.gumpal("nasi", -11, 13, h + 8, 3, 1, 0, 14)
    for a in (-3.4, 15.4):
        g.gumpal("daun", a, 3, h + 1.4, 1.3, .8, .15, 7)
    # menara
    c, tw, td, H, y0 = 6, 17, 10, 28, 6
    g.kotak("dindingabu", c, y0 + td / 2, h + .7, tw, td, H), g.kotak("nasi", c, y0 + td / 2, h + .7, tw - 2.4, td + .8, H + 1.1)
    m = 10
    for j in range(m):
        a = c - (tw - 3.4) / 2 + (j + .5) * (tw - 3.4) / m
        g.kotak("kacatua", a, y0 - .45, h + 2, .82, .2, H - 3.4)
        for z in np.arange(h + 2.3, h + H - 2, 1.6):
            if rng.random() < (.55 if rakit.MALAM else .1):
                g.kotak("terang", a, y0 - .58, z, .74, .12, 1)
    for z in (h + 12, h + 23):
        g.kotak("nasi", c, y0 - .6, z, tw - 2.4, .3, .7)
    for a in (-1, 1):
        g.kotak("kacatua", c + a * (tw / 2 - .7), y0 - .06, h + 2, .8, .2, H - 3)
    g.kotak("dakabu", c, y0 + td / 2, h + H + 1.8, tw - 5, td - 3, 1.4)
    g.kotak("birutua", c, y0 - .7, h + H - 2, 11.6, .3, 2.3), g.tulis("SUNSHINE 60", c, y0 - .95, h + H - .9, 1.5, "nputih", gemuk=.02)
    for a in (-4, 4):
        g.tiang("logam", c + a, y0 + 5, h + H + 3, .14, 3), g.gumpal("nmerah", c + a, y0 + 5, h + H + 6, .3, 1, 0, 6)
    g.selesai()
    cahaya(X, Y - 5, 5, 1300), cahaya(X - 11, Y - 2, 13, 900, BIRU), cahaya(X + 6, Y - 4, 24, 1500, BIRU)


def gedung_anime(X, Y):
    """gedung toko anime biru dengan gambar tokoh di muka"""
    g = G(*W(X, Y))
    w, d, H = 20, 11, 17
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("biru", 0, d / 2, .3, w, d, H)
    g.kotak("terang", 0, -.05, .5, w - 1, .2, 3.6)
    for i, a in enumerate(np.arange(-w / 2 + 1.1, w / 2 - .6, .7)):
        if abs(a) > 2:
            g.kotak(("tomat", "kuningcat", "sakura", "hijautoko", "nasi")[i % 5], a, -.25, .6, .5, .24, rng.uniform(.9, 2.2))
    g.kotak("nasi", 0, -.35, 4.3, w + .3, .8, 2.3), g.tulis("アニメの森", 0, -.82, 5.5, 2, "biru", gemuk=.05)
    for a, lt, rb in ((-6.2, "lpink", "ungutoko"), (0, "lkuning", "tomat"), (6.2, "lhijau", "birutua")):   # poster tokoh
        g.kotak("nasi", a, -.15, 7.4, 5.6, .3, 8.6), g.kotak(lt, a, -.34, 7.7, 5, .1, 8)
        g.gumpal(rb, a, -.5, 13, 1.75, 1.05, 0, 12), g.gumpal("kulit_", a, -.95, 12.6, 1.35, 1, 0, 12), g.kotak(rb, a, -2.05, 13, 2.3, .5, .55)
        for q in (-.5, .5):
            g.gumpal("hitam", a + q, -2.2, 12.5, .2, 1.5, 0, 7)
        g.kotak(rb, a, -.55, 7.8, 3.4, .3, 3.4), g.gumpal("sakura", a, -2.2, 11.9, .12, .6, 0, 5)
    sendiri = H + .3
    atap_datar(g, w, d, sendiri), kota.ac(g, -5, 7, sendiri + .3), kota.ac(g, 5, 7, sendiri + .3)
    g.selesai()
    cahaya(X, Y - 4, 5, 900), cahaya(X, Y - 6, 13, 700, BIRU)


def bioskop(X, Y):
    """bioskop tinggi berlayar raksasa di ujung Sunshine 60-dori"""
    g = G(*W(X, Y))
    w, d, H = 14, 11, 21
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("dindinggelap", 0, d / 2, .3, w, d, H), g.kotak("terang", 0, -.05, .5, w - 1, .2, 4)
    for a in np.linspace(-6, 6, 5):
        g.kotak("emas", a, -.25, .3, .35, .35, 4.6)
    g.kotak("merahtoko", 0, -.4, 4.8, w + .3, .9, 2.2), g.tulis("シネマ CINEMA", 0, -.92, 5.95, 1.45, "nputih")
    layar(g, 0, -.45, 8, 11.6, 7.4, "gunung" if False else "fuji")
    g.kotak("emas", 0, -.3, 16.6, w, .5, .4)
    for a in np.linspace(-5, 5, 5):
        g.kotak("kacabiru", a, -.1, 17.6, 1.7, .2, 2.6)
    atap_datar(g, w, d, H + .3), g.selesai()
    cahaya(X, Y - 4, 5, 900), cahaya(X, Y - 8, 13, 900, BIRU)


def menara_teater(X, Y):
    """tiga gedung teater dan menara kaca di tepi Taman Naka-Ikebukuro"""
    g = G(*W(X, Y))
    g.kotak("dakabu", 0, 6, 0, 30, 12.6, .3)
    g.kotak("nasi", -8, 6, .3, 13, 12, 9), g.kotak("terang", -8, -.05, .5, 11.6, .2, 4.6), g.kotak("merahtoko", -8, -.3, 6, 13, .5, 2), g.tulis("劇場ホール", -8, -.65, 7.05, 1.6, "nputih")
    g.kotak("kacakota", 7, 6, .3, 13, 11, 27)
    for z in np.arange(2, 26, 2.2):
        g.kotak("nasi", 7, .45, z, 13.1, .2, .3)
    for a in np.linspace(1, 13, 7):
        g.kotak("nasi", a, .42, .3, .25, .25, 27)
    g.kotak("dakterang", 7, 6, 27.3, 13.4, 11.4, .5), g.kotak("dakterang", -8, 6, 9.3, 13.3, 12.3, .4)
    g.selesai()
    cahaya(X - 8, Y - 4, 5, 900)


def taman_selatan():
    """Taman Minami-Ikebukuro: padang rumput lonjong, kafe kaca, meja payung"""
    g = G(*W(44, -50))
    g.kotak("kayumuda", 0, 3, 0, 15, 8, .4), g.kotak("terang", 0, 3, .4, 13, 6, 4), g.kotak("dakterang", 0, 2.4, 4.4, 15.4, 8.6, .5)
    for a in np.linspace(-6.5, 6.5, 6):
        g.kotak("kayutua", a, -.1, .4, .25, .25, 4)
    g.kotak("kayutua", 0, -2, 4.1, 8, .3, 1.6), g.tulis("CAFE 公園", 0, -2.25, 4.95, 1.2, "nputih")
    g.selesai(), cahaya(44, -54, 4, 800)
    for X, Y, c in ((30, -56, "#4fae92"), (36, -61, "#e0a13a"), (52, -60, "#e0675a")):
        taman.meja_payung(*W(X, Y), c)


def ikebukuro():
    bahan_neon(), taman.bahan_taman()
    bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("kacakota", "#4f86ab", .12, .08), bahan("kerikil_", "#a39a90", .95, .1), bahan("kulit_", "#f6d2b4", .8, .02)
    t = Tanah("beton")
    P = lambda *p: [W(*k) for k in p]
    t.poli("trotoar", P((-120, -90), (120, -90), (120, 20), (-120, 20)))
    def ubin(*q):   # ubin digambar di bawah trotoar: trotoarnya dilubangi dulu
        t.poli("trotoar", q, 0), t.poli("ubin", q)
    ubin(St(-45, 0), St(45, 0), St(45, -11), St(-45, -11))   # alun-alun pintu timur
    meiji = P((-112, -69), (-82, -46.5), (-39.7, -10.3), (-16.7, 9), (-3, 32), (5, 62), (9, 110))
    t.jalan("aspal", meiji, 9), t.jalan("aspal", P((-50, -19), (-32, -34), (-6, -54), (22, -78)), 6.6)   # Meiji-dori, Green-odori
    ubin(*P((-26, -14), (90, -14), (90, -1), (-20, -1)))   # Sunshine 60-dori: jalan kaki
    t.poli("beton", P((-10, -47), (90, -47), (90, -38), (-20, -38)))   # gang selatan
    t.poli("trotoar", P((13, 20), (52, 20), (52, 46), (13, 46)))
    t.elips("trotoar", *W(32, 35), 7.4, 3.4, 0), t.elips("beton", *W(32, 35), 7.4, 3.4, 0), t.elips("rumput", *W(32, 35), 7.4, 3.4)   # Taman Naka-Ikebukuro
    for a, c in ((17, 0), (15, 255)):
        t.elips("trotoar", *W(42, -62), a, a * .48, 0), t.elips("ubin" if not c else "rumput", *W(42, -62), a, a * .48)
    t.elips("ubin", *W(42, -62), 15, 15 * .48, 0)
    kota.garis_putus(t, meiji[1:-1]), kota.garis_putus(t, P((-44, -24.5), (-32, -34), (-6, -54), (14, -70)))
    zebra(t, St(3, -11), St(3, -24), 7), zebra(t, St(34, -11), St(34, -24), 5), zebra(t, St(-26, -11), St(-26, -24), 5)
    zebra(t, W(-29, -42), W(-20, -35.5), 5)
    t.bangun(3000)

    # latar: seberang rel dan utara kota
    for i, (X, Y) in enumerate(((-88, 74), (-74, 84), (-60, 92), (-44, 99), (-20, 96), (26, 92), (42, 96), (58, 90), (74, 94), (90, 88), (-96, 56), (-30, 80))):
        teluk.menara(*W(X, Y), 12, 8, (13, 17, 12, 19, 15, 18, 14, 20, 16, 13, 12, 14)[i], ("beton2", "krempucat", "dindingputih", "beton3", "salem")[i % 5], 0)
    for X, Y, h, m in ((-7.5, 66, 12, "salem"), (-10, 82, 15, "krempucat"), (74, 46, 17, "beton2"), (88, 42, 14, "krempucat"), (60, 62, 19, "dindingputih"), (82, 66, 20, "beton3")):
        teluk.menara(*W(X, Y), 11, 7, h, m, 0)
    rel_stasiun(), stasiun_timur()
    gedung_kota(*W(-22, 52), 12, 9, 4, "dindingputih", "kotak", ("ホテル", "birutua", "nputih"))
    # alun-alun: burung hantu dan pos polisi berwajah burung hantu
    burung_hantu(*St(-4, -7), 1.25), pos_burung_hantu(*St(27, -8))
    for u in (-32, -20, 31, 40):
        b.pohon(*St(u, -7), pohon_musim("ginkgo"), .62)
    # Sunshine 60-dori sisi utara
    gedung_kota(*W(-3, -1), 14, 10, 4, "merahtoko", "kaca", ("家電 カメラ館", "nputih", "merahtoko"), [(1, "カメラ", "nkuning", "karet")], ("CAMERA", "nputih", "merahtoko"), rak=True)
    gedung_kota(*W(12, -1), 13, 10, 4, "dindingputih", "pita", ("ゲームセンター", "merahtoko", "nputih"), [(-1, "ゲーム", "nmerah", "nputih"), (1, "クレーン", "nbiru", "nputih")], ("GAME", "nmerah", "nputih"), rak=True)
    gedung_kota(*W(25.6, -1), 12, 10, 3, "kuningtoko", "kotak", ("カラオケ", "nungu", "nputih"), [(1, "カラオケ", "nmerah", "nputih")], None, rak=False)
    bioskop(39, -1)
    sunshine(65, -1)
    # utara: taman dan anime
    gedung_anime(19, 48), menara_teater(44, 49)
    for X, Y, j in ((17, 30, "sakura"), (47, 30, "daun"), (25, 42, "sakura"), (40, 42, "sakura")):
        b.pohon(*W(X, Y), pohon_musim(j), .7)
    # deret selatan menghadap Green-odori dan taman
    for X, w, n, m, gaya, nama, tg, rak in ((-4, 12, 2, "bata", "kotak", ("らーめん 池袋屋", "merahtoko", "nputih"), [(-1, "麺", "nmerah", "nputih")], False), (9, 12, 1, "krem", "kotak", ("つけ麺 東口", "karet", "nkuning"), [], False),
                                            (22, 12, 2, "salem", "kotak", ("まんが堂", "birutua", "nputih"), [(1, "漫画", "nbiru", "nputih")], True), (35, 12, 1, "dindingputih", "kotak", ("ゲームワールド", "biru", "nputih"), [], True),
                                            (48, 12, 2, "krempucat", "kaca", ("ホビー館", "merahtoko", "nkuning"), [(1, "模型", "nmerah", "nputih")], True), (61, 12, 1, "fuji", "kotak", ("カプセルトイ", "lpink", "nputih"), [], True)):
        gedung_kota(*W(X, -37), w, 7, n, m, gaya, nama, tg, rak=rak)
    taman_selatan()
    for X, Y in ((16, -47), (64, -47), (24, -66), (62, -64)):
        b.pohon(*W(X, Y), pohon_musim("sakura"), .75)
    for X, Y in ((-38, -38.5), (-24, -49), (-10, -60), (-24, -30), (-13, -39)):   # pohon ginkgo Green-odori
        b.pohon(*W(X, Y), pohon_musim("ginkgo"), .62)
    for X, Y in ((-35.5, -25.5), (-24, -2.5), (-52, -33)):
        lampu_lalin(*W(X, Y))
    kota.SKALA = 1.25
    kota.halte(13, 92.6, .85, tujuan="池袋駅東口"), kota.mesin_minum(25.5, 92, "tomat")
    kota.SKALA = 1.0
    kota.lampu_taman([W(X, Y) for X, Y in ((-8, -12.6), (18, -12.6), (44, -12.6), (68, -12.6), (-40, -52), (22, -52), (58, -52))] + [St(-13, -9), St(1.5, -9.5)])
    for X, Y in ((6, -12), (31, -12), (56, -12)):
        b.bangku(*W(X, Y))
    for X, Y, c in ((-3, -5, HANGAT), (12, -5, PINK), (25.6, -5, UNGU), (-4, -41, HANGAT), (22, -41, BIRU), (48, -41, HANGAT)):
        cahaya(X, Y, 6, 700, c)
