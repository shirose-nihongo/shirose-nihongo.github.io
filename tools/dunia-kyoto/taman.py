"""Shirose Dreamland (シロセ・ドリームランド): taman hiburan rekaan di Maihama, Chiba. Empat peta 2x2:
taman1 kiri atas (gerbang & jalan utama), taman2 kanan atas (istana & area dongeng),
taman3 kiri bawah (area petualangan), taman4 kanan bawah (area masa depan).
Sambungan: taman1<->taman2 dan taman3<->taman4 lewat tepi kiri/kanan di y 55-62; taman1<->taman3 dan taman2<->taman4 lewat tepi bawah/atas di x 45-55.
Semua rancangan sendiri: maskot Shiro-chan (kelinci awan putih), istana pastel mint-persik, wahana dan nama rekaan."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
import shibuya as sb
from rakit import Tanah, bahan, dunia, rng
from sendagi import cakram, pohon_musim

SAKURA = lambda: pohon_musim("sakura")


def bahan_taman():
    sb.bahan_neon()
    for n, w in (("mint", "#9fdcc4"), ("persik", "#ffbf9b"), ("lavender", "#c9b6ee"), ("krimp", "#fff1d6"), ("pinkp", "#f7b3cc"), ("langitp", "#a9d6f2"),
                 ("awan", "#fdfcff"), ("pipi", "#ff9fb8"), ("mintua", "#4fae92"), ("persiktua", "#e98a64"), ("ungutua", "#6b4fa8"), ("batuan", "#b4835a"),
                 ("batuantua", "#8a5d3e"), ("perak", "#dfe5ee"), ("biruangkasa", "#2b3f86")):
        bahan(n, w, .75, .06)
    bahan("kerucut", "#f2c879", .8, .1)
    bahan("airmancur", "#bfeaf4", .08, .05)
    bahan("strip", "#c9f3ff", .6, 0, nyala=1.6), bahan("langit", "#8fc8ee", .5, .06)   # untuk bianglala pelabuhan


def titik(x, y, z, daya, warna=(1, .72, .45)):
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y, z, daya, warna))


def tiang_saja(g, xs):
    """grup occ: hanya titik-titik ini (koordinat lokal) yang menghalangi"""
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a, q) for a, q in xs], "r": [.8, .7]}


# ------------------------------------------------------------ maskot Shiro-chan
def shiro(g, x, y, z, s=1., m="awan"):
    """kelinci awan bulat: badan bola, kaki gumpalan awan, dua telinga panjang, pipi merah muda, pita persik"""
    g.gumpal(m, x, y, z + 2.3 * s, 2.2 * s, .92, .04, 12)
    for k in range(7):
        a = k * 2 * math.pi / 7
        g.gumpal(m, x + math.cos(a) * 1.9 * s, y + math.sin(a) * 1.3 * s, z + .7 * s, .9 * s, .8, .1, 7)
    for sx in (-1, 1):
        akar, ujung = (x + sx * .8 * s, y + .2 * s, z + 3.9 * s), (x + sx * 1.5 * s, y + .3 * s, z + 6.4 * s)
        g.tabung(m, [akar, ((akar[0] + ujung[0]) / 2, akar[1], z + 5.3 * s), ujung], [.55 * s, .62 * s, .4 * s], 10)
        g.gumpal(m, *ujung, .42 * s, 1, 0, 7)
        g.tabung("pipi", [(akar[0], akar[1] - .42 * s, akar[2] + .3 * s), (ujung[0] - sx * .05 * s, ujung[1] - .3 * s, ujung[2] - .2 * s)], [.24 * s, .2 * s], 8)
        g.gumpal("hitam", x + sx * .72 * s, y - 2.02 * s, z + 2.75 * s, .22 * s, 1.3, 0, 6)
        g.gumpal("pipi", x + sx * 1.3 * s, y - 1.78 * s, z + 2.2 * s, .36 * s, .6, 0, 6)
        g.gumpal("persik", x + sx * .45 * s, y - .3 * s, z + 4.5 * s, .42 * s, .7, 0, 6)
    g.gumpal("persiktua", x, y - .3 * s, z + 4.5 * s, .22 * s, 1, 0, 6)
    g.gumpal("pipi", x, y - 2.15 * s, z + 2.35 * s, .14 * s, .8, 0, 5)


def balon(g, x, y, z, n=5, tinggi=4.):
    warna = ("pinkp", "mint", "langitp", "persik", "lavender", "kuningcat")
    for i in range(n):
        a = i * 2.4
        p = (x + math.cos(a) * .9, y + math.sin(a) * .5, z + tinggi + (i % 2) * .8)
        g.tabung("putih", [(x, y, z), p], .03, 4)
        g.gumpal(warna[i % len(warna)], *p, .62, 1.2, 0, 8)


def patung_shiro(x, y, s=1.):
    g = rakit.G(x, y, 0, s, "occ", (2.4 * s, 1.3 * s))
    g.tiang("krimp", 0, 0, 0, 3.4, .5, n=20), g.tiang("mint", 0, 0, .5, 2.8, 1.6, 2.6, 20), g.tiang("krimp", 0, 0, 2.1, 3, .3, n=20)
    g.kotak("emas", 0, -2.7, .9, 3.6, .1, .8), g.tulis("シロちゃん", 0, -2.8, 1.3, .55, "putih", tebal=.02)
    shiro(g, 0, 0, 2.4, 1.15)
    balon(g, 2.4, -.6, 4.6, 6, 4.5)
    g.selesai()
    titik(x, y + 2, 4, 700, (1, .85, .7))


# ------------------------------------------------------------ perabot taman
def toko(x, y, w, warna, papan, garis, atas="krimp", huruf="putih", latar="ungutua", isi=None, s=1.2):
    """toko dua lantai bergaya jalan dongeng: etalase menyala, kanopi garis, papan nama, atap mansard berwarna"""
    g = rakit.G(x, y, 0, s)
    d, H = 10, 8.6
    g.kotak("batumuda", 0, d / 2, 0, w + .6, d + .6, .35)
    g.kotak(warna, 0, d / 2, .35, w, d, H)
    g.kotak(atas, 0, -.05, 4.6, w + .3, .4, .45), g.kotak(atas, 0, -.05, H, w + .6, .6, .6)
    g.kotak("terang", 0, -.1, .6, w - 1.6, .2, 3.4)
    for a in np.linspace(-w / 2 + .7, w / 2 - .7, max(3, int(w / 3))):
        g.kotak(atas, a, -.25, .45, .3, .3, 3.9)
    g.kotak("kayu", 0, -.3, .4, 2.4, .2, 3.4)
    kota.kanopi(g, 0, -.2, 5.3, w - .4, 2, garis)
    for i, a in enumerate(np.linspace(-w / 2 + 2.6, w / 2 - 2.6, max(2, round(w / 5)))):
        g.kotak("putih", a, -.12, 6.1, 2.2, .2, 2.2), g.kotak("terang" if i % 2 else "kaca", a, -.2, 6.3, 1.7, .1, 1.8)
    g.atap("limas", w + 1, d + 1, 2.6, H + .6, y=d / 2, m=rakit.kain(garis), naik=.4, lekuk=.15, rusuk=0)
    if papan:
        sb.papan(g, 0, -.5, 9.1, papan, 1.05, latar, huruf, tebal=.35)
    if isi:
        isi(g)
    g.selesai()
    titik(x, y - 2, 4, 650)
    return g


def gerobak_jajan(x, y, teks, warna, isi="kuningcat"):
    """gerobak jajanan beroda dengan payung bergaris dan papan nama"""
    g = rakit.G(x, y, 0, 1, "occ", (1.5, .7))
    k = rakit.kain(warna)
    g.kotak(k, 0, 0, .9, 4, 2, 2.1), g.kotak("putih", 0, -1.02, 1.3, 3.6, .05, .25)
    for a in (-1.3, 1.3):
        kota.roda(g, a, -.9, .8)
    g.kotak("kacabening", 0, 0, 3, 3, 1.5, 1.5)
    for i in range(9):
        g.gumpal(isi, -1 + (i % 3) * 1, -.3 + (i // 3) * .3, 3.4 + (i % 2) * .3, .42, .9, .2, 5)
    g.tiang("logam", 0, .6, 3, .1, 3.6)
    for i in range(8):   # payung bergaris
        a0, a1 = i * math.pi / 4, (i + 1) * math.pi / 4
        g.mesh(k if i % 2 else "putih", [(0, .6, 7.3), (math.cos(a0) * 3, .6 + math.sin(a0) * 3, 6.1), (math.cos(a1) * 3, .6 + math.sin(a1) * 3, 6.1)], [(0, 1, 2), (2, 1, 0)])
    sb.papan(g, 0, -1.1, 4.7, teks, .6, "krimp", "hitam", tebal=.2)
    g.selesai()
    titik(x, y - 1, 3, 300, (1, .8, .55))


def papan_antri(x, y, menit, nama=""):
    """papan waktu tunggu di depan wahana"""
    g = rakit.G(x, y, 0, 1, "occ", (.5, .4))
    g.tiang("logam", 0, 0, 0, .14, 5.6)
    g.kotak("ungutua", 0, -.05, 3.2, 3.6, .2, 2.6), g.kotak("krimp", 0, -.16, 3.4, 3.2, .05, 1.1)
    g.tulis("待ち時間", 0, -.3, 5.2, .5, "putih", tebal=.01), g.tulis(f"{menit}分", 0, -.22, 3.95, .75, "merah", tebal=.02)
    if nama:
        g.kotak("kuningcat", 0, -.05, 5.8, len(nama) * .7 + .6, .15, .9), g.tulis(nama, 0, -.16, 6.25, .55, "hitam", tebal=.01)
    g.selesai()


def pagar_antri(titik_, kelas="occ"):
    """tiang antrean berantai"""
    g = rakit.G(*titik_[0], kelas="hias")
    P = [np.array([*dunia(*p), 0.]) - np.array([*dunia(*titik_[0]), 0.]) for p in titik_]
    for a, c in zip(P, P[1:]):
        n = max(1, round(np.linalg.norm(c - a) / 2.4))
        for i in range(n + 1):
            q = a + (c - a) * i / n
            g.tiang("logam", q[0], q[1], 0, .1, 1.6, n=6)
        g.tabung("persiktua", [tuple(a + [0, 0, 1.3]), tuple(c + [0, 0, 1.3])], .06, 4)
    g.selesai()


def pagar_taman(x1, y1, x2, y2, m="putih"):
    """pagar besi putih rendah berhias: menghalangi"""
    (X1, Y1), (X2, Y2) = dunia(x1, y1), dunia(x2, y2)
    L, a = math.hypot(X2 - X1, Y2 - Y1), math.degrees(math.atan2(Y2 - Y1, X2 - X1))
    g = rakit.G(x1, y1, a, 1, "solid")
    for i in range(int(L / 2) + 1):
        q = min(L, i * 2)
        g.tiang(m, q, 0, 0, .16, 2.2, n=6), g.gumpal("emas", q, 0, 2.3, .2, 1, 0, 5)
    for z in (.4, 1.8):
        g.kotak(m, L / 2, 0, z, L, .12, .14)
    for q in np.arange(.5, L, .5):
        g.kotak(m, q, 0, .4, .06, .06, 1.4)
    g.selesai()


def air_mancur(x, y, s=1.):
    """air mancur bundar bertingkat; hanya kolamnya yang menghalangi"""
    g = rakit.G(x, y, 0, s, "occ", (3.2 * s, 2.2 * s))
    r = 5
    g.tiang("krimp", 0, 0, 0, r + .5, 1.2, n=28), g.tiang("airmancur", 0, 0, .2, r - .1, 1.05, n=28), g.tiang("krimp", 0, 0, 1.2, r + .6, .25, r + .6, 28)
    g.tiang("krimp", 0, 0, 1, 1, 3.2, .7, 14), g.tiang("krimp", 0, 0, 4.1, 2.6, .5, 2.4, 20), g.tiang("airmancur", 0, 0, 4.4, 2.3, .3, n=20)
    g.tiang("krimp", 0, 0, 4.6, .45, 1.8, .35, 10), g.tiang("krimp", 0, 0, 6.3, 1.2, .3, n=14)
    for k in range(10):   # pancuran
        a = k * math.pi / 5
        g.tabung("airmancur", [(math.cos(a) * 1, math.sin(a) * 1, 6.6), (math.cos(a) * 2.2, math.sin(a) * 2.2, 7.4), (math.cos(a) * 3.2, math.sin(a) * 3.2, 5)], .12, 5)
    g.tabung("airmancur", [(0, 0, 6.5), (0, 0, 9)], [.3, .12], 6), g.gumpal("airmancur", 0, 0, 9.1, .5, 1, .2, 6)
    shiro(g, 0, 0, 1.1, .32)   # Shiro-chan kecil di tengah
    g.selesai()
    titik(x, y, 2.5, 600, (.6, .85, 1))


def bedeng(x, y, rx, ry, warna=("pinkp", "bungak", "fuji", "azalea", "bunga")):
    """petak bunga lonjong berbatas pagar tanaman"""
    g = rakit.G(x, y, 0, 1, "hias")
    RX, RY = rx * 1.6, ry * 1.65
    g.tabung("daun", [(math.cos(t) * RX, math.sin(t) * RY, .35) for t in np.linspace(0, 2 * math.pi, 40)], .45, 6)
    for i in range(int(RX * RY * 1.4)):
        a, q = rng.uniform(0, 2 * math.pi), math.sqrt(rng.uniform(0, 1)) * .85
        c = warna[i % len(warna)]
        g.gumpal(c, math.cos(a) * RX * q, math.sin(a) * RY * q, .35, .42, .6, .25, 4)
    g.selesai()


def wajah_bunga(x, y):
    """wajah Shiro-chan dari bunga putih di tengah petak: kepala bulat, dua telinga, mata, pipi"""
    g = rakit.G(x, y, 0, 1, "hias")
    def isi(cx, cy, rx, ry, m, n, r=.36):
        for _ in range(n):
            a, q = rng.uniform(0, 2 * math.pi), math.sqrt(rng.uniform(0, 1))
            g.gumpal(m, cx + math.cos(a) * rx * q, cy + math.sin(a) * ry * q, .85, r, .5, .1, 4)
    isi(0, 0, 6.2, 4.6, "awan", 260)
    for sx in (-1, 1):
        isi(sx * 2.6, 6.4, 1.3, 2.8, "awan", 50)
        isi(sx * 2.6, 6.2, .5, 2, "pipi", 18, .3)
        isi(sx * 2.2, -.3, .5, .55, "hitam", 8, .3)
        isi(sx * 3.8, -1.9, .9, .7, "pipi", 14, .3)
    g.selesai()


def lampu_untai(titik_, z=6.5):
    """untaian lampu bohlam di antara tiang (menyala malam)"""
    g = rakit.G(*titik_[0], kelas="hias")
    P = [np.array([*dunia(*p), 0.]) - np.array([*dunia(*titik_[0]), 0.]) for p in titik_]
    for p in P:
        g.tiang("ungutua", p[0], p[1], 0, .14, z + .4, n=6), g.gumpal("emas", p[0], p[1], z + .5, .25, 1, 0, 5)
    for a, c in zip(P, P[1:]):
        pts = [tuple(a + (c - a) * t + [0, 0, z - 1.4 * 4 * t * (1 - t)]) for t in np.linspace(0, 1, 11)]
        g.tabung("hitam", pts, .03, 4)
        for i, p in enumerate(pts[1:-1]):
            g.gumpal(("lampionk", "lpink", "lhijau", "lkuning")[i % 4], p[0], p[1], p[2] - .25, .2, 1.3, 0, 5)
    g.selesai()
    for p in titik_[1::2]:
        titik(p[0], p[1], z, 160, (1, .8, .55))


def bendera(g, x, y, z, warna):
    g.tiang("putih", x, y, z, .07, 2.2, n=5)
    g.mesh(rakit.kain(warna), [(x, y, z + 2.2), (x + 1.3, y, z + 1.85), (x, y, z + 1.5)], [(0, 1, 2), (2, 1, 0)])


def papan_info(x, y, teks, sub="", latar="mintua"):
    """papan petunjuk arah berkaki dua"""
    g = rakit.G(x, y, 0, 1, "occ", (1.2, .4))
    L = sb.lebar_teks(teks, .9) + 1.4
    for a in (-L / 2 + .4, L / 2 - .4):
        g.tiang("ungutua", a, 0, 0, .14, 4.2)
    g.kotak(latar, 0, -.05, 2.7, L, .2, 1.6), g.tulis(teks, 0, -.2, 3.5, .9, "putih", tebal=.02)
    if sub:
        g.kotak("krimp", 0, -.05, 1.8, L - .4, .15, .8), g.tulis(sub, 0, -.18, 2.2, .5, "hitam", tebal=.01)
    g.gumpal("emas", 0, 0, 4.5, .3, 1, 0, 6)
    g.selesai()


def loket(x, y, s=1.):
    """loket tiket: kios bulat beratap kerucut belang"""
    g = rakit.G(x, y, 0, s)
    g.tiang("krimp", 0, 0, 0, 2.6, .3, n=16), g.tiang("mint", 0, 0, .3, 2.2, 4.2, n=16)
    g.kotak("terang", 0, -1.9, 1.6, 2.4, .6, 1.6), g.kotak("krimp", 0, -2.2, 1.4, 3, .6, .25)
    g.tiang("krimp", 0, 0, 4.5, 2.6, .4, n=16)
    for i in range(12):
        a0, a1 = i * math.pi / 6, (i + 1) * math.pi / 6
        g.mesh("persik" if i % 2 else "krimp", [(0, 0, 8), (math.cos(a0) * 2.8, math.sin(a0) * 2.8, 4.9), (math.cos(a1) * 2.8, math.sin(a1) * 2.8, 4.9)], [(0, 1, 2), (2, 1, 0)])
    g.gumpal("emas", 0, 0, 8.1, .3, 1, 0, 6)
    sb.papan(g, 0, -2.4, 3.4, "チケット", .55, "persiktua", "putih", tebal=.15)
    g.selesai()
    titik(x, y - 1.5, 3, 350)


def loker(x, y):
    """deret loker koin"""
    g = rakit.G(x, y, 0, 1, "solid")
    w = 9
    g.kotak("langitp", 0, .9, 0, w, 1.8, 4.6), g.kotak("krimp", 0, .9, 4.6, w + .4, 2.2, .3)
    for i in range(6):
        for j in range(3):
            g.kotak("perak", -w / 2 + .8 + i * 1.48, -.02, .4 + j * 1.35, 1.3, .1, 1.2), g.kotak("karet", -w / 2 + 1.25 + i * 1.48, -.1, .9 + j * 1.35, .18, .1, .3)
    sb.papan(g, 0, -.1, 5.1, "コインロッカー", .55, "biru", "putih", tebal=.2)
    g.selesai()


def pohon_hias(daftar):
    for x, y, j, s in daftar:
        b.pohon(x, y, pohon_musim(j), s)


# ------------------------------------------------------------ taman1: gerbang & jalan utama
def stasiun_monorel(x, y):
    """stasiun 'Yume Line' Maihama: gedung kaca pastel, rel tunggal layang di atasnya dengan kereta kapsul"""
    g = rakit.G(x, y)
    w, d, H = 24, 8, 6.4
    g.kotak("batumuda", 0, d / 2, 0, w + 1, d + 1, .3)
    g.kotak("krimp", 0, d / 2, .3, w, d, H)
    g.kotak("terang", 0, -.05, .6, w - 4, .2, 3.4)
    for a in np.linspace(-w / 2 + 2, w / 2 - 2, 7):
        g.kotak("mint", a, -.2, .4, .4, .3, 3.8)
    g.kotak("mint", 0, -.1, 4.3, w + .4, .6, 2.4)
    g.tulis("まいはま駅", -2.5, -.45, 5.5, 1.35, "putih")
    cakram(g, "putih", 7.5, -.42, 5.5, 1, .1, 20), cakram(g, "persiktua", 7.5, -.52, 5.5, .82, .06, 20), g.tulis("駅", 7.5, -.62, 5.5, 1.05, "putih")
    g.kotak("persik", 0, d / 2, H + .3, w + 1.4, d + 1.4, .5)
    g.selesai()
    # rel layang di belakang atap stasiun, menerus ke kiri luar gambar
    r = rakit.G(x, y, 0, 1, "occ", (.4, .3))
    Y0, z = d * .6, H + 1.2
    L0, L1 = -48, 16
    r.kotak("krimp", (L0 + L1) / 2, Y0, z, L1 - L0, 1.6, 1.4)
    for a in np.arange(L0 + 4, -w / 2, 13):
        r.tiang("krimp", a, Y0, 0, .7, z, .6, 10)
    r.kotak("persik", (L0 + L1) / 2, Y0 - .82, z + .5, L1 - L0, .05, .3)
    for i, a in enumerate((-30, -19.5, -9)):   # kereta tiga gerbong
        m = ("mint", "persik", "mint")[i]
        r.tabung(m, [(a - 4.8, Y0, z + 3), (a + 4.8, Y0, z + 3)], 1.8, 14)
        for e in (-4.8, 4.8):
            if (i, e) in ((0, -4.8), (2, 4.8)):
                r.gumpal(m, a + e, Y0, z + 3, 1.8, 1, 0, 10)
        r.kotak("putih", a, Y0 - .1, z + 1.3, 9.4, 3.5, .5)
        for q in np.linspace(a - 3.6, a + 3.6, 5):
            r.kotak("terang" if rakit.MALAM else "kacabening", q, Y0 - 1.75, z + 3.3, 1.2, .1, 1)
    r.gumpal("kacabening", -35, Y0, z + 3.3, 1.3, 1, 0, 8)
    r.selesai()
    for a in (-6, 6):
        titik(x + a / 1.6, y - 3, 4, 700)


def gerbang_taman(x, y):
    """gerbang utama: dua menara bulat pastel, lengkung papan nama, Shiro-chan di puncak; jalan masuk lewat bawah lengkung"""
    g = rakit.G(x, y, 0, 1, "occ")
    T = 13
    for sx in (-1, 1):
        a = sx * T
        g.tiang("krimp", a, 0, 0, 3.4, .6, n=20), g.tiang("persik", a, 0, .6, 2.8, 11, 2.6, 20)
        for z in (3.5, 7.5):
            g.tiang("krimp", a, 0, z, 2.75, .4, n=20)
            g.kotak("terang", a, -2.55, z + .9, 1.1, .2, 1.8)
        g.tiang("krimp", a, 0, 11.6, 3.2, .6, n=20)
        g.tiang("mint", a, 0, 12.2, 3.3, 5, .15, 20), g.gumpal("emas", a, 0, 17.4, .45, 1, 0, 6)
        bendera(g, a, 0, 17.6, "#f0607f" if sx < 0 else "#4fae92")
    # lengkung
    pts = [(a, 0, 10.5 + 2.6 * math.cos(a / T * math.pi / 2)) for a in np.linspace(-T + 2, T - 2, 17)]
    for dy in (-.6, .6):
        g.tabung("mint", [(p[0], dy, p[2]) for p in pts], .55, 8)
    g.kotak("ungutua", 0, -.7, 10.6, 19, .5, 3)
    g.tulis("シロセ・ドリームランド", 0, -1.02, 12.1, 1.35, "nkuning", tebal=.06)
    g.kotak("krimp", 0, -.4, 13.5, 10, .9, .5)
    shiro(g, 0, 0, 13.9, .95)
    for a in (-6, -2, 2, 6):   # pintu putar
        g.kotak("perak", a, 1, 0, .7, 2.2, 1.9), g.kotak("persiktua", a, -.12, 1.5, .7, .1, .3)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a, 0) for a in (-T, T)] + [g.di(a, 1) for a in (-6, 6)], "r": [2, 1.1]}
    g.selesai()
    for a in (-T, 0, T):
        titik(x + a / 1.6, y - 3, 9, 1100, (1, .78, .55))


def taman1():
    bahan_taman()
    t = Tanah("rumput")
    # halaman stasiun & jalan menuju gerbang (luar)
    t.poli("beton", [(-5, 86), (40, 86), (40, 105), (-5, 105)])
    t.poli("trotoar", [(12, 60), (32, 60), (34, 86), (10, 86)])
    t.poli("beton", [(0, 67), (40, 67), (40, 76), (0, 76)])
    # di dalam gerbang: alun-alun maskot dan jalan utama "Dream Street"
    t.poli("trotoar", [(2, 18), (40, 18), (42, 60), (0, 60)])
    t.poli("trotoar", [(36, 49), (105, 49), (105, 64.5), (36, 64.5)])
    for i in range(14):   # garis rute parade
        x0 = 38 + i * 5
        t.poli("marka", [(x0, 56.4), (x0 + 2.6, 56.4), (x0 + 2.6, 57.1), (x0, 57.1)])
    t.poli("trotoar", [(44, 64), (56, 64), (56, 105), (44, 105)])
    t.poli("ubin", [(62, 72), (96, 72), (96, 92), (62, 92)])
    t.jalan("trotoar", [(56, 82), (62, 82)], 4)
    t.bangun(4000)


    stasiun_monorel(16, 88.5)
    gerbang_taman(22, 60)
    pagar_taman(0, 60, 11, 60), pagar_taman(33, 60, 41, 60)
    pagar_taman(41, 60, 41, 100.5)
    loket(5.5, 72), loket(36, 72)
    papan_info(32, 82, "入口 ENTRANCE", "まいはま駅 →　徒歩1分", "persiktua")
    loker(4.5, 92)
    # alun-alun maskot & pusat tamu
    bedeng(20, 33, 10, 6.5, ("pinkp", "bungak", "fuji", "azalea"))
    wajah_bunga(20, 33.3)
    patung_shiro(35.5, 24, 1.1)
    toko(12, 18, 14, "mint", "ゲストセンター", "#4fae92", latar="mintua")
    for x, y in ((5, 46), (37, 46)):
        b.bangku(x, y)
    # jalan utama: deret toko di utara, bianglala di belakang
    teluk.bianglala(70, 26, 11)
    toko(48, 49, 14, "pinkp", "ポップコーン", "#e14b6e")
    toko(62, 49, 14, "langitp", "おみやげ", "#2f67a8")
    toko(76, 49, 14, "persik", "スイーツ", "#4fae92", latar="mintua")
    toko(90, 49, 14, "lavender", "カメラ", "#e98a64")
    pohon_hias(((44, 24, "sakura", .9), (54, 12, "daun", .9), (88, 12, "sakura", .95), (97, 24, "daun", .9), (99, 40, "sakura", .85), (28, 8, "sakura", .9),
                (40, 6, "daun", .85), (3, 8, "sakura", .85), (36, 22, "daun", .75), (99, 6, "daun", .85)))
    # sisi selatan jalan: gerobak jajan, air mancur
    gerobak_jajan(62, 67.5, "ポップコーン", "#e14b6e", "kuningcat")
    gerobak_jajan(90, 67.5, "チュロス", "#7a4bb0", "kerucut")
    gerobak_jajan(66, 97, "アイス", "#4fae92", "pinkp")
    air_mancur(79, 81, .9)
    for x, y in ((92, 90), (86, 98)):
        b.bangku(x, y)
    bedeng(69, 81, 3, 2.5), bedeng(89, 81, 3, 2.5)
    lampu_untai([(38, 64.6), (44, 64.6)], 6), lampu_untai([(57, 64.8), (71, 64.8), (85, 64.8), (99, 64.8)], 6)
    kota.lampu_taman(((10, 58), (34, 58), (58, 90), (98, 92), (8, 84), (38, 96), (2, 30), (40, 30)))
    pohon_hias(((99, 99, "daun", .85), (99, 77, "sakura", .8), (2, 22, "daun", .7), (60, 87, "sakura", .75)))
    papan_info(58.5, 99, "アドベンチャー ↓", "Area Petualangan", "batuantua")
    papan_info(97.5, 70, "キャッスル →", "Area Kastil", "mintua")
    for x, y, z, p in ((70, 30, 14, 1500), (20, 33, 3, 800), (48, 52, 6, 600), (62, 52, 6, 600), (76, 52, 6, 600), (90, 52, 6, 600), (12, 21, 5, 700)):
        titik(x, y, z, p, (1, .75, .5))


taman2 = taman3 = taman4 = taman1   # sementara
