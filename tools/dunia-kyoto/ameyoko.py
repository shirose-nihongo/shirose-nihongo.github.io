"""Ameyoko (アメ横, Ameya-Yokochō): pasar ramai di bawah dan di samping rel layang JR antara Ueno dan Okachimachi.

Denah mengikuti peta asli (nyata.py, data (c) OpenStreetMap contributors), dilihat dari barat: kiri = Stasiun Ueno, kanan = Okachimachi. Rel layang JR di belakang
dengan toko di kolongnya, アメ横通り di depannya, gedung pusat berujung runcing di pertigaan, gerbang besar, kuil Marishiten Tokudaiji di atas toko, lalu 上中通り. Nama toko rekaan."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
import taman
import ueno
from rakit import G, Tanah, bahan, dunia, kain, persen, rng
from sendagi import cakram, pohon_musim
from shibuya import HANGAT, MERAH, bahan_neon, gapura, gedung_kota, gerbong, neon, zebra

REL = 24     # garis tengah toko kolong rel (satuan dunia dari sumbu pasar)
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


MIRING = 9   # rel dan jalan pasar serong seperti di peta asli


def L_(u, v):
    """sumbu pasar -> persen: u sepanjang rel (kiri = Ueno, kanan = Okachimachi), v menjauh dari kamera"""
    X, Y = dunia(50, 60)
    c, d = math.cos(math.radians(MIRING)), math.sin(math.radians(MIRING))
    return persen((X + u * c - v * d, Y + u * d + v * c, 0))[:2]


def gado(u0, u1, mulai=0):
    """deret toko di kolong rel layang, menghadap jalan pasar"""
    L, f = u1 - u0, -4.2
    g = rakit.G(*L_((u0 + u1) / 2, REL), MIRING)
    g.kotak("dakabu", 0, .6, 0, L, 7.2, Z - .6)
    g.kotak("dakterang", 0, f - .2, Z - 1.8, L, .5, 2.1)   # muka geladak
    n = max(1, round(L / 9.4))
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
            g.kotak("nasi", cx - w / 2, f - .7, 1.6, 1.4, .3, 3.9), g.kotak(warna, cx - w / 2, f - .9, 1.7, 1.15, .1, 3.7)
            for k, c in enumerate(("安", "い", "よ")):
                g.tulis(c, cx - w / 2, f - .98, 4.75 - k * 1.15, .8, "nputih", tebal=.02)
    for k in np.arange(-L / 2 + 10, L / 2 - 6, 24):   # papan アメ横 di muka geladak
        g.kotak("nasi", k, f - .5, Z - 1.6, 11, .2, 1.7), g.tulis("アメ横", k, f - .62, Z - .75, 1.35, "merahtoko")
    g.selesai()
    for i in range(n):
        lampu(u0 + (i + .5) * w, REL - 7, 5, 700)


def lampu(u, v, z, daya, warna=HANGAT):
    X, Y = dunia(*L_(u, v))
    rakit.LAMPU.append((X, Y, z, daya, warna))


def layang(u0, u1):
    """rel layang JR: Yamanote hijau di depan, Keihin-Tohoku biru di belakang"""
    L = u1 - u0
    g = rakit.G(*L_((u0 + u1) / 2, REL), MIRING)
    g.kotak("peron", 0, 3, Z, L, 15, 1.1)
    for y in (-4.4, 10.4):
        g.kotak("dakterang", 0, y, Z + 1, L, .35, 1.3)
    for y in (0, 6.6):
        for q in (-1.3, 1.3):
            g.kotak("rel", 0, y + q, Z + 1.1, L, .2, .25)
        for a in np.arange(-L / 2 + .6, L / 2, 1.6):
            g.kotak("gentercokelat", a, y, Z + 1.1, .5, 4, .12)
    for a in np.arange(-L / 2 + 8, L / 2, 24):   # tiang listrik melintang
        for y in (-4.1, 10.1):
            g.kotak("besi", a, y, Z + 1, .35, .35, 9.4)
        g.kotak("besi", a, 3, Z + 10.2, .3, 14.6, .3)
    for k in range(4):
        gerbong(g, -L / 2 + 34 + k * 19, 19, 0, Z + 1.2, "keretahijau", {0: -1, 3: 1}.get(k, 0))
    for k in range(3):
        gerbong(g, -L / 2 + 92 + k * 19, 19, 6.6, Z + 1.2, "keretabiru", {0: -1, 2: 1}.get(k, 0))
    g.selesai()


def gerbang_ameyoko(u, v, yaw):
    """gerbang utara アメ横: dua tiang putih-merah, papan lengkung lebar berhuruf besar, bintang di puncak"""
    w, h = 21, 8.4
    x, y = L_(u, v)
    a = math.radians(yaw)
    kaki = [persen((dunia(x, y)[0] + q * w / 2 * math.cos(a), dunia(x, y)[1] + q * w / 2 * math.sin(a), 0))[:2] for q in (-1, 1)]
    g = rakit.G(x, y, yaw, 1, "occ", {"tiang": kaki, "r": (1.1, 1.4)})
    for q in (-1, 1):
        g.kotak("batumuda", q * w / 2, 0, 0, 2.4, 2.2, .9), g.kotak("nasi", q * w / 2, 0, .9, 1.7, 1.5, h + 2.4)
        for k in range(4):
            g.kotak("merahtoko" if k % 2 == 0 else "biru", q * w / 2, 0, 1.6 + k * 2.1, 1.8, 1.6, 1)
        g.gumpal("nkuning", q * w / 2, 0, h + 3.9, .8, 1, 0, 8)
    P = np.linspace(-w / 2, w / 2, 21)
    atas = lambda c: h + 4.4 + 1.9 * (1 - (c / (w / 2)) ** 2)
    for m, y0, y1, t0, t1 in (("merahtoko", -.5, .5, 0, 0), ("nasi", -.62, .4, .4, .45)):
        V = [(c, yy, zz) for c in P for yy in (y0, y1) for zz in (h + t0, atas(c) - t1)]
        F = []
        for i in range(20):
            o, n = i * 4, i * 4 + 4
            F += [(o, n, n + 1, o + 1), (o + 2, o + 3, n + 3, n + 2), (o + 1, n + 1, n + 3, o + 3), (o, o + 2, n + 2, n)]
        g.mesh(m, V, F + [(0, 1, 3, 2), (80, 82, 83, 81)])
    for k, (c, m) in enumerate((("ア", "merahtoko"), ("メ", "birutua"), ("横", "merahtoko"))):
        g.tulis(c, (k - 1) * 4.7, -.8, h + 3, 4.3, m, tebal=.12, gemuk=.05)
    g.tulis("上野", -w / 2 + 2, -.8, h + 1.9, 1.3, "hijautoko"), g.tulis("商店街", w / 2 - 2.2, -.8, h + 1.9, 1.1, "hijautoko")
    for c in P[::2]:
        g.gumpal("nputih", c, -.75, atas(c) - .05, .2, 1, 0, 5), g.gumpal("nputih", c, -.75, h + .1, .2, 1, 0, 5)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 4, 7, 1500, HANGAT))


def pusat(u, v):
    """アメ横センタービル: gedung berujung runcing di pertigaan, papan bundar di puncak, papan toko penuh"""
    g = rakit.G(*L_(u, v), MIRING)
    V = [(-13, -1), (-11, -3), (9, -6), (9, 6), (-11, 2), (-13, 1)]
    def lapis(m, z, h, k=1.):
        g.mesh(m, [(a * k, c * k, z) for a, c in V] + [(a * k, c * k, z + h) for a, c in V], [(0, 1, 2, 3, 4, 5)[::-1], (6, 7, 8, 9, 10, 11)] + [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)])
    lapis("terang", 0, 4.6, .985), lapis("tomat", 4.4, 2.2, 1.03), lapis("nasi", 6.6, 10, 1)
    for k in range(2):
        lapis("kacabiru", 8 + k * 4.4, 2.6, 1.01)
    lapis("merahtoko", 16.4, .8, 1.04), lapis("dakabu", 17.2, .15, .97)
    e = math.atan2(-3, 20)
    for i, c in enumerate("アメ横センタービル"):   # huruf mengikuti muka yang serong
        g.tulis(c, -7.8 + i * 1.75, -3 - (3.2 + i * 1.75) * .15 - .35, 5.5, 1.65, "nputih")
    for i, (nama, m) in enumerate((("魚", "biru"), ("肉", "tomat"), ("靴", "hijautoko"), ("薬", "ungutoko"), ("茶", "jingga"))):   # papan tegak tiap toko
        c = -8 + i * 3.7
        y = -3 - (c + 11) * .15 - .75
        g.kotak("nasi", c, y, 7.4, 2.4, .35, 6.4, rot=e), g.kotak(m, c, y - .14, 7.7, 2, .3, 5.8, rot=e), g.tulis(nama, c, y - .42, 12, 1.7, "nputih"), g.tulis("市", c, y - .42, 9.4, 1.7, "nputih")
    g.kotak("besi", -4, 0, 17.2, .4, .4, 3), g.kotak("besi", 1, 0, 17.2, .4, .4, 3)
    cakram(g, "merahtoko", -1.5, -.5, 22.6, 3.5), cakram(g, "nasi", -1.5, -.85, 22.6, 3), g.tulis("アメ横", -1.5, -1.3, 22.6, 1.7, "merahtoko", gemuk=.03)
    g.selesai()
    lampu(u, v - 10, 4, 1200)


def tokudaiji(u, v):
    """Marishiten Tokudaiji: kuil di atas deretan toko, tangga batu merah di depan"""
    g = rakit.G(*L_(u, v), MIRING)
    g.kotak("dakabu", 0, 5.5, 0, 19, 10, 5.6), g.kotak("batumuda", 0, 5.5, 5.6, 19.6, 10.6, .4)
    for q in (-1, 1):   # toko permen dan teh di bawah kuil
        g.kotak("terang", q * 6.3, .4, .5, 5.4, .2, 3), g.kotak("papan", q * 6.3, -.1, 0, 5.4, 1.4, 1.2), barang(g, "permen" if q < 0 else "rempah", q * 6.3, -.9, 1.2, 5)
        kota.kanopi(g, q * 6.3, .3, 4.4, 5.8, 1.7, "#b8315f" if q < 0 else "#1f7a68")
    for k in range(9):   # tangga
        g.kotak("batumuda", 0, 3.4 - k * .75, 0, 5, .8, 5.6 - k * .62)
    for q in (-1, 1):
        g.tabung("tomat", [(q * 2.6, 4, 7.4), (q * 2.6, -3, 1.9)], .16, 6)
        for k in range(4):
            g.kotak("tomat", q * 2.6, 3.6 - k * 2.1, 0, .22, .22, 7.1 - k * 1.62)
        for k in range(3):   # panji merah
            g.tiang("putih", q * (4.2 + k * 2.2), .7, 6, .07, 3.6, n=5), g.kotak("tomat", q * (4.2 + k * 2.2) + .42, .65, 6.6, .8, .06, 2.8)
    for q in np.linspace(-9.4, 9.4, 13):
        if abs(q) > 2.6:
            g.kotak("tomat", q, .4, 6, .2, .2, 1.1)
    g.kotak("tomat", -6, .4, 7, 6.8, .22, .2), g.kotak("tomat", 6, .4, 7, 6.8, .22, .2)
    g.kotak("putih", 0, 6.6, 6, 9.6, 5.6, 4)
    for q in (-4.8, -1.7, 1.7, 4.8):
        g.tiang("tomat", q, 3.4, 6, .32, 4.2, n=8)
    g.kotak("terang", 0, 3.75, 6.2, 3, .1, 3), g.kotak("karet", 0, 3.05, 9.4, 4, .2, 1.1), g.tulis("摩利支天", 0, 2.9, 9.95, .85, "emas")
    for q in (-3.3, 3.3):
        b.lampion(g, q, 2.8, 8.6, "lampion", .62)
    g.atap("irimoya", 13.4, 9.6, 5, 10.2, 0, 6.4, "genteng")
    g.selesai()
    lampu(u, v - 3, 9, 900)


def lapak(x, w, jenis, nama, warna, kanopi, izakaya=False, letak=None):
    """lapak pasar terbuka sedalam 9 menghadap trotoar depan; atap terpal bergaris supaya dagangan terlihat dari atas"""
    d, h = 9, 5.8
    g = rakit.G(*letak, MIRING) if letak else G(x, LAPAK)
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
    X, Y = dunia(*(letak or (x, LAPAK)))
    rakit.LAMPU.append((X, Y - 3, 4.5, 700 if not izakaya else 1100, MERAH if izakaya else HANGAT))

def papan_arah(x, y, teks, panah):
    """rambu arah stasiun"""
    g = G(x, y, 0, 1, "occ", (.5, .4))
    g.tiang("logam", 0, 0, 0, .14, 6.4)
    g.kotak("birutua", 0, -.2, 4.4, len(teks) * 1.05 + 2.2, .15, 1.6)
    g.tulis(f"{panah} {teks}" if panah == "←" else f"{teks} {panah}", 0, -.3, 5.2, .9, "nputih", tebal=.02)
    g.selesai()


def ameyoko():
    bahan_neon(), taman.bahan_taman(), ueno.bahan_ueno()
    bahan("keretahijau", "#7cc142", .8, .06), bahan("keretabiru", "#38a8de", .8, .06), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("kacakota", "#4f86ab", .12, .08)
    t = Tanah("trotoar")
    q = lambda *p: [L_(*k) for k in p]
    t.poli("beton", q((-110, 30), (110, 30), (110, 90), (-110, 90)))
    t.poli("ubin", q((-62, 2), (112, 2), (112, 21), (-62, 21))), t.poli("ubin", q((-62, -22), (112, -22), (112, -9), (-62, -9)))   # アメ横通り di belakang, 上中通り di depan
    for a, c in ((-14, 4), (32, 4)):
        t.poli("ubin", q((a - 5, -10), (a + 5, -10), (a + 5, 4), (a - 5, 4)))
    t.poli("ubin", q((-84, -30), (-54, -30), (-48, 21), (-84, 21)))
    t.poli("aspal", q((-120, -52), (120, -52), (120, -36), (-120, -36))), t.poli("aspal", q((-104, -52), (-86, -52), (-86, 100), (-104, 100)))   # Chuo-dori dan jalan depan stasiun
    kota.garis_putus(t, q((-82, -44), (120, -44)))
    zebra(t, L_(-54, -51), L_(-54, -36.5), 7), zebra(t, L_(46, -51), L_(46, -36.5), 7)
    t.poli("kuning", q((-84, -31.4), (120, -31.4), (120, -30.6), (-84, -30.6)))
    t.bangun(0)

    # utara: Stasiun Ueno dan bukit taman; timur di belakang rel: kota
    ueno.stasiun_ueno(*L_(-62, 58), .92)
    for a, c, m in ((-96, 62, "sakura"), (-90, 74, "daun"), (-80, 84, "sakura"), (-104, 78, "sakura"), (-66, 88, "daun")):
        b.pohon(*L_(a, c), pohon_musim(m), 1)
    for i, a in enumerate(np.arange(-34, 125, 13)):
        teluk.menara(*L_(a, 62), 11, 6, (14, 18, 12, 20, 15, 11, 17, 13, 16, 12)[i % 10], ("beton2", "dindingputih", "krempucat", "beton3", "salem")[i % 5], 0)
    for a, w, n, m, gaya, nama, tg in ((-22, 14, 5, "krempucat", "kotak", ("スポーツ用品", "birutua", "nputih"), [(1, "スポーツ", "nbiru", "nputih")]),
                                       (-4, 13, 6, "dindingputih", "kaca", ("宝石・時計", "hitam", "emas"), [(-1, "時計", "nkuning", "karet")]),
                                       (14, 14, 5, "salem", "kotak", ("サウナ", "merahtoko", "nputih"), [(1, "カプセル", "nmerah", "nputih")]),
                                       (32, 14, 6, "dindingabu", "pita", ("中華 上海楼", "merahtoko", "nkuning"), [(-1, "小籠包", "nmerah", "nputih")]),
                                       (68, 14, 6, "dindingputih", "kotak", ("百貨店", "merahtoko", "nputih"), [(-1, "カメラ", "nkuning", "karet")]), (86, 14, 5, "bata", "pita", ("ホテル", "birutua", "nputih"), []),
                                       (50, 14, 5, "krempucat", "kaca", ("化粧品", "ungutoko", "nputih"), [(1, "コスメ", "nhijau", "nputih")])):
        gedung_kota(*L_(a, 40), w, 9, n, m, gaya, nama, tg)
    for i, a in enumerate(np.arange(-60, 130, 15)):   # kota lapis kedua
        teluk.menara(*L_(a, 84), 12, 6, (20, 15, 24, 18, 22, 16)[i % 6], ("krempucat", "beton2", "dindingputih", "beton3")[i % 4], 0)
    layang(-104, 116)
    for k, (a, c) in enumerate(((-52, -18), (-18, 18), (18, 54), (74, 106))):
        gado(a, c, k * 3)
    # Stasiun Okachimachi di kolong rel, peron beratap di atasnya
    g = rakit.G(*L_(64, REL), MIRING)
    g.kotak("krempucat", 0, .6, 0, 20, 8.6, Z - .4), g.kotak("terang", 0, -3.9, .2, 9, .2, 5.6), g.kotak("hijautoko", 0, -4.1, 6.4, 19, .4, 2.9), g.tulis("御徒町駅", -1.6, -4.4, 7.85, 2, "nputih"), g.kotak("nasi", 7.4, -4.4, 7, 2, .1, 1.8), g.tulis("JR", 7.4, -4.5, 7.9, 1.3, "hijautoko")
    for a in (-3.4, -1.2, 1.2, 3.4):   # pintu tiket
        g.kotak("logam", a, -4.6, 0, .5, 1.6, 1.7)
    g.selesai()
    # pertigaan: gerbang besar dan gedung pusat
    pusat(-36.5, -2), gerbang_ameyoko(-59, -9, MIRING + 6)
    # blok tengah menghadap 上中通り
    for u, w, jenis, nama, warna, kanopi, iz in ((-18, 13, ("ikan", "ikan", "ikan"), "鮮魚", "biru", "#2f67a8", False), (-1, 15, ("coklat", "coklat", "permen"), "チョコ", "merahtoko", "#d8322f", False),
                                                 (39, 14, ("buah", "buah", "permen"), "フルーツ", "hijautoko", "#1f7a68", False), (55, 14, ("sepatu", "baju", "baju"), "靴・服", "birutua", "#22406e", False),
                                                 (73, 17, (), "大衆酒場", "merahtoko", "#c8402f", True)):
        lapak(0, w, jenis, nama, warna, kanopi, iz, letak=L_(u, -8))
    tokudaiji(18, -7)
    # jalan pasar: bendera, peti, gerobak
    for u, v, w, t_ in ((-28, 5, "#d8322f", "大安売"), (10, 5, "#2f67a8", "鮮魚"), (40, 4, "#e0a13a", "乾物"), (30, -20, "#c8402f", "特売"), (66, -20, "#1f7a68", "果物")):
        b.nobori(*L_(u, v), w, t_)
    for u, v, s, j in ((-12, 16, .8, 0), (26, 15.6, .8, 1), (48, 16, .7, 0), (-26, -11, .7, 1), (66, -11, .7, 2), (84, -11, .7, 0)):
        b.peti(*L_(u, v), s, j)
    b.gerobak(*L_(36, 10)), b.gerobak(*L_(-8, -19))
    # trotoar depan: kios kebab dan buah potong, halte, lampu, pohon ginkgo jalan raya
    for u, k in ((4, ("ケバブ", "#c8322a", "#f0b93a", "tusuk")), (17, ("フルーツ串", "#1f7a68", "#58b88a", "tusuk")), (52, ("たこ焼き", "#d8412f", "#e8a23a", "bulat"))):
        ueno.yatai(*L_(u, -26), MIRING, k[0], *k[1:], .95)
    kota.SKALA = 1.25
    kota.halte(*L_(-28, -34), .85, tujuan="上野・御徒町", yaw=MIRING) if "yaw" in kota.halte.__code__.co_varnames[:kota.halte.__code__.co_argcount] else kota.halte(*L_(-28, -34), .85, tujuan="上野・御徒町")
    kota.SKALA = 1.0
    kota.lampu_taman([L_(u, -33) for u in (-46, -6, 34, 70)])
    for u in (28, 64, 84):
        b.pohon(*L_(u, -32), pohon_musim("ginkgo"), .8)
