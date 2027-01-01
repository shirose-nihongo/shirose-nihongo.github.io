"""Meiji Jingu & Harajuku (明治神宮・原宿), letaknya mengikuti denah asli (c) OpenStreetMap contributors, atas gambar = utara:
di kiri hutan Meiji Jingu: torii selatan, jalan kerikil yang membelok, tong sake (kanan jalan) dan tong anggur (kiri jalan), torii kayu raksasa, gerbang selatan, aula utama dengan pohon kamper suami-istri;
di tengah rel Yamanote serong dengan stasiun kaca baru dan stasiun lama berangka kayu; di kanan Takeshita-dori (竹下通り) yang sempit, Kuil Togo dengan kolam,
lalu Omotesando (表参道) mendatar di depan dengan pohon zelkova berlampu, gedung kaca berteras kayu, gedung mode bundar, dan pintu cermin.

Dipadatkan; semua nama usaha rekaan, tanpa logo asli. Peta ini hanya punya versi musim dingin (Natal)."""
import math

import numpy as np
from mathutils import Vector

import benda as b
import rakit
import sendagi as kota
from rakit import G, Tanah, bahan, dunia, kain, persen, rng
from sendagi import cakram, pohon_musim
from shibuya import BIRU, HANGAT, PINK, bahan_neon, gapura, gedung_kota, gerbong, lampu_lalin, zebra
import taman


def torii_kayu(x, y, s=1.0):
    """torii myojin kayu hinoki tanpa cat"""
    g = G(x, y, 0, s, "occ", "tiang")
    for a in (-1, 1):
        g.tabung("hinoki", [(a * 4.6, 0, 0), (a * 4.3, 0, 9.4)], [.7, .62], 14)
        g.tiang("kayutua", a * 4.6, 0, 0, .82, .7, n=14)
    g.kotak("hinoki", 0, 0, 7, 11.6, .6, .8)
    g.kotak("hinoki", 0, -.05, 7.8, .8, .45, 1.5)
    n = 16
    for i in range(n):
        u = (i + .5) / n * 2 - 1
        g.kotak("hinoki", u * 6.6, 0, 9.3 + .6 * abs(u) ** 2.4, 13.4 / n + .05, .9, .7)
        g.kotak("kayutua", u * 6.8, 0, 10 + .65 * abs(u) ** 2.4, 13.8 / n + .05, 1.1, .4)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a * 4.6, 0) for a in (-1, 1)], "r": [.9 * s, .8 * s]}
    g.selesai()


def tong(x, y, n, isi, kayu=False):
    """dinding tong persembahan: tong rebah, muka bundar menghadap depan, tiga tingkat di rak kayu"""
    w = n * 2.3
    g = G(x, y, 0, 1, "solid")
    g.kotak("kayutua", 0, 1.5, 0, w + 1, 3.4, .6)
    for k in range(3):
        for i in range(n - (k == 2)):
            a = -w / 2 + 1.15 + i * 2.3 + (k == 2) * 1.15
            z = .6 + 1.08 + k * 2.1
            if kayu:   # tong anggur
                g.tabung("papan", [(a, 3, z), (a, 1.5, z), (a, 0, z)], [.95, 1.08, .95], 14)
                for q in (.5, 2.5):
                    g.tabung("besi", [(a, q - .1, z), (a, q + .1, z)], 1.06, 14)
                cakram(g, "kayumuda", a, -.02, z, .9, .05, 14)
            else:   # tong sake berbungkus jerami, muka berlabel
                g.tabung("anyam", [(a, 3, z), (a, 0, z)], 1.05, 14)
                cakram(g, isi[(i + k) % len(isi)][1], a, -.02, z, .98, .06, 16)
                g.tulis(isi[(i + k) % len(isi)][0], a, -.1, z, .55, "hitam" if isi[(i + k) % len(isi)][1] == "nasi" else "nasi", tebal=.01)
    g.kotak("kayutua", 0, -.4, 7.2, w + 1, .4, 1.2)
    g.tulis("奉献 ワイン" if kayu else "奉献 清酒", 0, -.62, 7.8, .85, "nasi", tebal=.02)
    g.selesai()


def hutan(titik, jenis=("daun", "matsu", "daun", "daunm")):
    """rumpun pohon hutan dalam satu grup supaya hemat id"""
    x0, y0 = titik[0]
    g = G(x0, y0, kelas="solid")
    for x, y in titik:
        X, Y = dunia(x, y)
        p = g.M.inverted() @ Vector((X, Y, 0))
        px, py = p[0], p[1]
        s = rng.uniform(.9, 1.3)
        g.tabung("batang", [(px, py, -.3), (px, py, 4 * s)], [.7 * s, .45 * s], 7)
        m = jenis[int(rng.integers(len(jenis)))]
        for k in range(3):
            g.gumpal(m, px + rng.uniform(-1, 1), py + rng.uniform(-1, 1), (5 + k * 1.8) * s, (3 - k * .7) * s, .8, .15, 7)
    g.selesai()


def stasiun_lama(x, y):
    """bangunan stasiun Harajuku gaya lama: dinding putih berangka kayu, atap curam, menara jam kecil"""
    g = G(x, y)
    w, d, h = 28, 10, 6.6
    g.kotak("batumuda", 0, d / 2, 0, w + .8, d + .8, .4)
    g.kotak("plester", 0, d / 2, .4, w, d, h)
    for a in np.linspace(-w / 2, w / 2, 9):   # rangka kayu
        g.kotak("kayutua", a, -.06, .4, .35, .15, h)
    for i, a in enumerate(np.linspace(-w / 2, w / 2, 9)[:-1]):
        L = w / 8
        g.kotak("kayutua", a + L / 2, -.08, 4.2, L, .15, .3)
        g.kotak("kayutua", a + L / 2, -.09, 5.3, L * 1.08, .12, .22, rot=.0, ry=(.55 if i % 2 else -.55))
        if abs(a + L / 2) > 3:
            g.kotak("terang", a + L / 2, -.1, 1.3, L - 1, .12, 2.4)
    g.kotak("kayutua", 0, -.1, h - .1, w + .4, .3, .4)
    g.atap("pelana", w + 2, d + 3, 4.6, h + .2, y=d / 2, m="genterabu", naik=.3)
    g.atap("pelana", 7, 6, 3.4, h - .2, x=0, y=-.6, m="genterabu", naik=.2, putar=True)   # serambi masuk
    g.kotak("plester", 0, -1.6, .4, 6.4, 3, h - 1)
    g.kotak("terang", 0, -3.15, .4, 3.4, .1, 3.4)
    g.kotak("kayutua", 0, -3.2, 4.2, 5.4, .14, 1.4), g.tulis("原宿駅", 0, -3.32, 4.9, 1.05, "nasi")
    # menara jam
    tx = 8
    g.kotak("plester", tx, 3, h, 3.2, 3.2, 5.4)
    for z in (h + 1, h + 4.6):
        g.kotak("kayutua", tx, 1.36, z, 3.3, .16, .3)
    cakram(g, "nasi", tx, 1.36, h + 3, 1.05, .1, 20), cakram(g, "hitam", tx, 1.28, h + 3, .1, .05, 8)
    g.kotak("hitam", tx, 1.2, h + 3, .1, .05, .8), g.kotak("hitam", tx + .3, 1.2, h + 3, .6, .05, .1)
    g.mesh("hijaulumut", [(tx - 2.1, .9, h + 5.4), (tx + 2.1, .9, h + 5.4), (tx + 2.1, 5.1, h + 5.4), (tx - 2.1, 5.1, h + 5.4), (tx, 3, h + 9.6)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)])
    g.tiang("logam", tx, 3, h + 9.5, .08, 1.6)
    g.kotak("keretahijau", -w / 2 + 3, -.3, 4.4, 3.6, .2, 1.2), g.tulis("JR", -w / 2 + 3, -.42, 5, .8, "nputih")
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 5, 5, 1100, HANGAT)), rakit.LAMPU.append((X + 8, Y - 2, 11, 500, HANGAT))


def bendera(x0, x1, ys):
    """untaian bendera segitiga warna-warni melintang di atas lorong"""
    g = G((x0 + x1) / 2, ys[0], kelas="hias")
    for y in ys:
        A, B = np.array(dunia(x0, y)), np.array(dunia(x1, y))
        P = lambda t: (*(A + (B - A) * t - np.array(g.M.translation[:2])), 10.5 - 1.6 * 4 * t * (1 - t))
        g.tabung("karet", [P(t) for t in np.linspace(0, 1, 12)], .05, 4)
        for k, t in enumerate(np.linspace(.05, .95, 11)):
            p = P(t)
            g.mesh(kain(("#f28fb1", "#8fd3f4", "#f6c445", "#b48ee6", "#7fd6a8")[k % 5]), [(p[0] - .45, p[1], p[2]), (p[0] + .45, p[1], p[2]), (p[0], p[1], p[2] - 1.1)], [(0, 1, 2)])
    g.selesai()


def W(X, Y):
    """titik dunia -> persen"""
    return persen((X, Y, 0))[:2]


def cahaya(X, Y, z, daya, warna=HANGAT):
    rakit.LAMPU.append((X, Y, z, daya, warna))


REL = 79   # arah rel Yamanote: utara agak ke timur


def Rl(u, v):
    """u = sepanjang rel ke utara dari stasiun, v = ke timur (kanan)"""
    c, s = math.cos(math.radians(REL)), math.sin(math.radians(REL))
    return W(2 + u * c + v * s, -18 + u * s - v * c)


def rel_yamanote():
    g = G(*Rl(77, 0), REL, kelas="lantai")
    g.kotak("kerikil_", 0, 0, 0, 150, 13, .3)
    for q in (-3.2, 3.2):
        for s in (-1.1, 1.1):
            g.kotak("rel", 0, q + s, .35, 150, .2, .25)
        for a in np.arange(-60, 74, 1.5):
            g.kotak("gentercokelat", a, q, .28, .45, 3.4, .1)
    g.selesai()
    g = G(*Rl(66, 0), REL, kelas="solid")   # pagar rel
    for q in (-6.7, 6.7):
        g.kotak("logam", 0, q, 1.7, 118, .15, .15), g.kotak("logam", 0, q, .9, 118, .12, .12)
        for a in np.arange(-58, 60, 3):
            g.kotak("logam", a, q, 0, .2, .2, 1.9)
    g.selesai()
    for q, mulai, n in ((3.2, 26, 3), (-3.2, 50, 3)):
        g = G(*Rl(0, -q), REL)
        for k in range(n):
            gerbong(g, mulai + k * 18, 18, 0, .6, "keretahijau", (-1 if k == 0 else 1) if k in (0, n - 1) else 0)
        g.selesai()


def stasiun_baru():
    """gedung stasiun baru: kotak kaca dua lantai beratap tipis, memanjang di sisi rel"""
    g = G(*Rl(5, 11), REL)   # muka lokal menghadap ke timur/jalan
    w, d, h = 30, 8, 7.6
    g.kotak("dakabu", 0, 0, 0, w + .6, d + .6, .35), g.kotak("terang", 0, 0, .35, w - .6, d - .6, h)
    for z in (.35, 4.5, h - .3):
        g.kotak("dindinggelap", 0, 0, z, w, d, .5)
    for a in np.linspace(-w / 2, w / 2, 15):
        for c in (-d / 2, d / 2):
            g.kotak("dindinggelap", a, c, .35, .22, .22, h)
    for c in np.linspace(-d / 2, d / 2, 5):
        for a in (-w / 2, w / 2):
            g.kotak("dindinggelap", a, c, .35, .22, .22, h)
    g.kotak("dakterang", 0, 0, h + .35, w + 2, d + 2, .5)
    for a in np.linspace(-w / 2 + 4, w / 2 - 4, 5):
        kota.ac(g, a, 1, h + .85)
    g.selesai()


def kamper(X, Y):
    """夫婦楠: dua pohon kamper yang disatukan tali suci"""
    g = G(*W(X, Y), 0, 1, "occ", (4.4, 1.6))
    for a in (-2.7, 2.7):
        g.tabung("batang", [(a, 0, -.3), (a * .95, 0, 5), (a * .8, 0, 8.5)], [1.15, .85, .6], 10)
        for k in range(6):
            q = k * math.pi / 3
            g.gumpal(("daunbeku", "daunm")[k % 2], a * 1.05 + math.cos(q) * 2.1, math.sin(q) * 2, 9.4 + (k % 3) * .9, 2.2, .78, .12, 8)
        g.gumpal("daunbeku", a, 0, 11.8, 2.4, .8, .12, 8)
    g.tabung("anyam", [(-2.7 + t * 5.4, -1.3, 3.9 - 1.3 * 4 * t * (1 - t) * .5) for t in np.linspace(0, 1, 12)], .34, 8)
    for t in (.2, .4, .6, .8):
        g.mesh("nasi", [(-2.7 + t * 5.4 + p, -1.7, 3.2 - z) for p, z in ((-.25, 0), (.25, 0), (.1, .6), (.45, .6), (0, 1.5), (.05, .8), (-.3, .8))], [tuple(range(7))])
    g.selesai()


def zelkova(X, Y, s=1.0):
    """zelkova musim dingin: cabang telanjang mekar ke atas, penuh lampu emas"""
    g = G(*W(X, Y), rng.uniform(0, 360), s, "occ", (.7, .6))
    g.tabung("batang", [(0, 0, -.2), (0, 0, 3.4)], [.55, .42], 8)
    for k in range(9):
        q = k * 2 * math.pi / 9 + rng.uniform(-.2, .2)
        l, h = rng.uniform(2, 3.5), rng.uniform(7.6, 10)
        P = [(0, 0, 3.1), (math.cos(q) * l * .4, math.sin(q) * l * .4, 5.3), (math.cos(q) * l, math.sin(q) * l, h)]
        g.tabung("batang", P, [.24, .16, .05], 5)
        for t in np.linspace(.12, 1, 8):
            a = np.array(P[0]) * (1 - t) + np.array(P[2]) * t + np.array([math.cos(q) * l * -.1, math.sin(q) * l * -.1, .5 * math.sin(t * 3)])
            g.gumpal("emasnyala", *(a + rng.uniform(-.22, .22, 3)), .17, 1, 0, 5)
    for z in np.arange(.6, 3.4, .4):
        g.gumpal("emasnyala", .5 * math.cos(z * 5), .5 * math.sin(z * 5), z, .14, 1, 0, 5)
    g.selesai()


def kaca_teras(X, Y):
    """gedung kaca berteras kayu dan taman atap di seberang stasiun"""
    g = G(*W(X, Y), 0, .86)
    g.kotak("dakabu", 0, 6.5, 0, 25, 13.6, .3)
    for k, (w, d, y) in enumerate(((24, 13, 0), (21, 11, 2), (16, 9, 4))):
        z = .3 + k * 4.3
        g.kotak("kacabiru", 0, y + d / 2, z, w, d, 4.3), g.kotak("terang", 0, y - .05, z + .4, w - 1, .2, 3)
        for a in np.linspace(-w / 2 + .3, w / 2 - .3, 9 - k):
            g.kotak("kayumuda", a, y - .25, z, .3, .4, 4.3)
        g.kotak("kayumuda", 0, y + d / 2 - .4, z + 4, w + 1, d + 1, .45)
        for a in np.linspace(-w / 2 + 1, w / 2 - 1, 8):
            g.gumpal("daunbeku", a, y + .3, z + 4.9, .85, .75, .12, 6)
    g.kotak("karet", 0, -.5, 3.9, 13, .5, 1.7), g.tulis("WITH 原宿", 0, -.8, 4.75, 1.4, "nputih", gemuk=.03)
    g.selesai(), cahaya(X, Y - 4, 5, 1000)


def mode_bundar(X, Y):
    """gedung mode dengan menara bundar di pojok"""
    g = G(*W(X, Y), 0, .86)
    g.kotak("dakabu", 0, 6, 0, 18, 12.6, .3), g.kotak("dindingabu", 2.5, 6, .3, 12.5, 11.4, 12), g.tiang("dindingputih", -4.4, 5, .3, 5, 16, n=32)
    g.kotak("terang", 3, .25, .5, 10.6, .2, 3.8)
    for z in (5.6, 8.6):
        g.kotak("kacabiru", 3.4, .25, z, 8.6, .2, 1.7)
    for k in range(9):
        q = math.radians(200 + k * 17.5)
        g.kotak("terang", -4.4 + math.cos(q) * 4.95, 5 + math.sin(q) * 4.95, .6, 1.2, .3, 3.6, rot=q + math.pi / 2)
    for z in (4.9, 15):
        g.tiang("magenta", -4.4, 5, z, 5.12, .7, n=32)
    for k, h in enumerate("MODE"):
        q = math.radians(243 + k * 18)
        g.tulis(h, -4.4 + math.cos(q) * 5.1, 5 + math.sin(q) * 5.1, 12.4, 2.2, "magenta", gemuk=.05)
    g.kotak("lpink", -4.4, -.15, 6.2, 4.2, .3, 4), g.gumpal("nputih", -4.4, -.35, 8.2, 1.2, 1, 0, 10)
    g.tiang("dakterang", -4.4, 5, 16.3, 5.2, .4, n=32), g.kotak("dakterang", 2.5, 6, 12.3, 12.8, 11.8, .4), kota.ac(g, 3, 7, 12.7), kota.ac(g, 6, 7, 12.7)
    g.selesai(), cahaya(X, Y - 4, 5, 900, PINK)


def pintu_cermin(X, Y):
    """gedung di pojok Omotesando: pintu masuk segi banyak dari ratusan cermin, taman pohon di atap"""
    g = G(*W(X, Y), 0, .86)
    w, d, h = 23, 12, 11.5
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("dindingputih", 0, d / 2, .3, w, d, h), g.kotak("terang", 0, -.05, .5, w - 1, .2, 3.8)
    for z in (5.6, 8.6):
        for k, a in enumerate(np.linspace(-9.4, 9.4, 8)):
            if abs(a) > 5.5 or z > 8:
                g.kotak(("kacabiru", "terang")[k % 3 == 0], a, -.08, z, 2, .2, 2)
    g.kotak("dindinggelap", 0, -.3, .3, 10.4, .6, 8.2), g.kotak("terang", 0, -.55, .4, 3.4, .2, 3.8)
    for i in range(9):   # cermin segitiga berbagai arah
        for j in range(7):
            a, z = -4.6 + i * 1.02 + (j % 2) * .5, .7 + j * 1.1
            if abs(a) < 1.9 and z < 4:
                continue
            m = ("cermin", "kacabiru", "lbiru", "nasi", "lpink", "cermin")[int(rng.integers(6))]
            y1, y2, y3 = rng.uniform(-1.5, -.6, 3)
            g.mesh(m, [(a, y1, z), (a + 1.02, y2, z), (a + .5, y3, z + 1.1)], [(0, 1, 2)]), g.mesh("cermin" if m != "cermin" else "airmancur", [(a + 1.02, y2, z), (a + 1.52, y1, z + 1.1), (a + .5, y3, z + 1.1)], [(0, 1, 2)])
    g.kotak("dakterang", 0, d / 2, h + .3, w + .4, d + .4, .5)
    for a in (-9, -5.4, -1.6, 2.4, 6, 9.4):
        for c in (3, 8.6):
            g.tabung("batang", [(a, c, h + .8), (a, c, h + 3)], [.25, .18], 6), g.gumpal("daunbeku", a, c, h + 4, 1.7, .85, .13, 7)
    g.kotak("kayumuda", 0, 5.6, h + .8, 15, 2.2, .3)
    g.selesai(), cahaya(X, Y - 4, 5, 1100), cahaya(X, Y - 3, 9, 400, BIRU)


TOKO = (  # (warna dinding, gaya, (nama, latar, huruf), papan tegak, papan atap)
    ("sakura", "kotak", ("クレープ", "lpink", "nputih"), "クレープ", ("CREPE", "nputih", "magenta")),
    ("dindingputih", "kaca", ("古着 USED", "birutua", "nputih"), "古着", None),
    ("kuningtoko", "kotak", ("キャンディ", "nmerah", "nputih"), "あめ", ("CANDY", "lpink", "nputih")),
    ("fuji", "kotak", ("カワイイ服", "nungu", "nputih"), "洋服", None),
    ("salem", "kaca", ("わたあめ", "lbiru", "nputih"), "わたあめ", ("SWEETS", "lkuning", "magenta")),
    ("hijautoko", "kotak", ("アクセサリー", "nkuning", "karet"), "小物", None),
    ("krem", "kotak", ("タピオカ", "noranye", "nputih"), "タピオカ", ("TEA", "nhijau", "nputih")),
    ("dindingabu", "kaca", ("靴下 ソックス", "nmerah", "nputih"), "靴下", None),
    ("magenta", "kotak", ("プリクラ", "nputih", "magenta"), "写真", ("PHOTO", "lkuning", "magenta")),
    ("biru", "kotak", ("雑貨", "nkuning", "karet"), "雑貨", None),
)


def harajuku():
    bahan_neon(), taman.bahan_taman()
    bahan("hinoki", "#a88462", .85, .22, .9), bahan("hijaulumut", "#5e9a85", .6, .14, .5), bahan("atapdo", "#5e9a85", .6, .14, .5), bahan("kerikil_", "#a39a90", .95, .1)
    bahan("emasnyala", "#ffd98a", .5, 0, nyala=1.6), bahan("cermin", "#c9d6de", .08, .03, logam=.9)
    P = lambda *p: [W(*k) for k in p]
    t = Tanah("rumput")
    t.jalan("kerikil", P((-36, -50), (-36, -34), (-34, -14), (-34, 2), (-38, 13), (-50, 20), (-54, 30), (-54, 62)), 11)   # jalan menuju kuil
    t.poli("kerikil", P((-82, 43), (-26, 43), (-26, 76), (-82, 76))), t.poli("batu", P((-58, 30), (-50, 30), (-50, 62), (-58, 62)))
    t.poli("beton", P((9, -34), (110, -34), (110, 110), (33, 110)))
    def ganti(jenis, lama, *q):
        t.poli(lama, P(*q), 0), t.poli(jenis, P(*q))
    ganti("ubin", "beton", (61.6, 14), (69, 14), (69, 46), (61.6, 46)), ganti("ubin", "beton", (17, -6), (110, -6), (110, 14.6), (21, 14.6))   # Takeshita-dori
    t.poli("trotoar", P((-120, -48.6), (120, -48.6), (120, -90), (-120, -90))), t.poli("trotoar", P((-20, -37), (120, -37), (120, -30), (-20, -30)))
    t.poli("trotoar", P((-20, -38), (-20, -24), (10, -24), (10, -38)))
    t.poli("aspal", P((-120, -49), (120, -49), (120, -38), (-120, -38)))   # Omotesando / Jingubashi
    kota.garis_putus(t, P((-95, -43.5), (95, -43.5))), zebra(t, W(-27, -48.6), W(-27, -38.4), 5), zebra(t, W(39.5, -48.6), W(39.5, -38.4), 5)
    for X, Y, a in ((80, 37, 7),):   # kolam Kuil Togo
        t.elips("beton", *W(X, Y), a + 3, a * .42 + 2.4, 0), t.elips("rumput", *W(X, Y), a + 3, a * .42 + 2.4), t.elips("rumput", *W(X, Y), a, a * .42, 0), t.elips("air", *W(X, Y), a, a * .42)
    t.bangun(4000)

    # Meiji Jingu: aula utama, gerbang selatan dengan selasar, pohon kamper, torii, tong persembahan
    b.balai(*W(-54, 63), 28, 11, atap="atapdo", H=7, tiang="hinoki", dinding="putih", papan="明治神宮", s=.95)
    b.gerbang(*W(-54, 41), w=11, h=7, atap="atapdo", s=.8, d=5, H=4.2, papan="南神門")
    b.tembok(*W(-84, 42), *W(-61, 42)), b.tembok(*W(-47, 42), *W(-24, 42))
    kamper(-73, 52)
    torii_kayu(*W(-54, 27), 1.25), torii_kayu(*W(-36, -32), 1.0)
    tong(*W(-19, 2), 7, (("清酒", "nasi"), ("奉納", "merah"), ("銘酒", "nasi"), ("寿", "biru"), ("御神酒", "nasi")))
    tong(*W(-50, 0), 6, (), kayu=True)
    g = G(*W(-47.5, -32), 0, .9, "occ", (.9, .6))   # tugu nama kuil
    g.kotak("batu", 0, 0, 0, 2.6, 1.6, .6), g.kotak("batumuda", 0, 0, .6, 1.6, 1, 7.4)
    for i, c in enumerate("明治神宮"):
        g.tulis(c, 0, -.52, 7 - i * 1.5, 1.1, "hitam", tebal=.02)
    g.selesai()
    for kel in (((-88, 80), (-76, 84), (-62, 86), (-48, 87), (-34, 84), (-20, 78), (-8, 84), (4, 88), (-90, 66), (-16, 64), (-4, 70), (6, 74)),
                ((-90, 50), (-92, 36), (-18, 48), (-8, 54), (0, 46), (-14, 34), (-4, 32), (-26, 32)),
                ((-80, 32), (-70, 28), (-88, 22), (-76, 16), (-64, 14), (-86, 6), (-72, 4), (-40, 30), (-34, 24)),
                ((-22, 20), (-12, 20), (-4, 18), (-12, 8), (-7, 2), (-16, -10), (-10, -6), (-24, 12)),
                ((-80, -8), (-68, -6), (-58, -12), (-76, -20), (-64, -22), (-54, -24), (-84, -30), (-72, -32), (-61, -33), (-47, -14)),
                ((-22, -20), (-15, -18), (-24, -28))):
        hutan([W(*p) for p in kel], ("daunbeku", "matsu", "daun", "daunm"))
    for X, Y in ((-44, -20), (-27, -18), (-60, 24), (-47, 24)):
        b.lentera(*W(X, Y), .9)

    # stasiun dan rel
    rel_yamanote(), stasiun_baru(), stasiun_lama(*W(-7, -29))

    # Takeshita-dori: deret utara menghadap jalan, deret kedua di belakangnya
    for i, X in enumerate((31, 43, 55, 75.5)):   # celah di X 61-69: gang menuju Kuil Togo
        dinding, gaya, nama, tg, atas_ = TOKO[(0, 8, 9, 1, 4)[i]]
        gedung_kota(*W(X, 15), 11.8, 10, 2 + (i % 2), dinding, gaya, nama, [(1 if i % 2 else -1, tg, nama[1], "nputih")], atas_, rak=True)
    for i, X in enumerate((36, 50)):
        dinding, gaya, nama, tg, atas_ = TOKO[5 + i]
        gedung_kota(*W(X, 39), 12.6, 9, 3 + i, dinding, gaya, nama, [(1, tg, nama[1], "nputih")], atas_, rak=True)
    for i, X in enumerate((42, 56, 70, 84, 98)):
        dinding, gaya, nama, tg, atas_ = TOKO[(7 + i * 2) % 10]
        gedung_kota(*W(X, 68), 13, 9, 3 + i % 2, dinding, gaya, nama, [], atas_, rak=False)
    gapura(*W(27, 5), "竹下通り", "lpink", "magenta", .95)
    bendera(W(34, 6)[0], W(88, 6)[0], (W(0, 6)[1],))
    b.kios(*W(42, 1.5), "#f28fb1", "buah", s=.85), b.kios(*W(76, 1.5), "#8fd3f4", "sayur", s=.85)
    b.nobori(*W(36, 2), "#e0559a", "クレープ"), b.nobori(*W(70, 2), "#2f67a8", "古着")
    for X in (31, 43, 55, 75.5):
        cahaya(X, 9, 5, 450, PINK)

    # Kuil Togo di belakang Takeshita-dori
    b.balai(*W(67, 47), 15, 8, atap="atapdo", H=5, tiang="hinoki", dinding="putih", papan="東郷神社", s=.85), cahaya(67, 41, 6, 700)
    b.torii(*W(65, 17), .62)
    for X, Y in ((58, 50), (72.6, 31)):
        b.matsu(*W(X, Y), .8)

    # Omotesando: gedung ikon dan pohon zelkova berlampu
    kaca_teras(28.5, -30), mode_bundar(51.8, -30), pintu_cermin(69.6, -30)
    for X in (16, 36.6, 59.4, 78):
        zelkova(X, -34)
    for X in (-46, -14, 2, 18, 34, 50, 66):
        zelkova(X, -53.5, .95)
    lampu_lalin(*W(44.4, -36.6)), lampu_lalin(*W(-22.6, -36.4))
    kota.SKALA = 1.25
    kota.halte(10, 92.6, .85, tujuan="渋谷・新宿"), kota.mesin_minum(93, 91, "biru")
    kota.SKALA = 1.0
    kota.lampu_taman([W(X, Y) for X, Y in ((-43, 4), (-27, -4), (19.5, -5), (57, -6))])
    for X in (10, 42):
        b.bangku(*W(X, -60))
    for X, Y in ((-54, 56), (-54, 20), (-36, -36), (-19, -3), (-50, -5)):
        cahaya(X, Y, 7, 800)
    for X in (-46, -14, 18, 50):
        cahaya(X, -51, 8, 500)

    # hiasan Natal: peta ini hanya punya versi musim dingin, jadi ikut di semua render
    taman.natal(pohon=((*W(26, -61), .62),), salju=((*W(-26, -58), .8), (*W(-62, -2), .7)), hadiah=(W(31, -61),))
