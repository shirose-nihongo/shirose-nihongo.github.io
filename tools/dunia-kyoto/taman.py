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


# ------------------------------------------------------------ hiasan Natal
def pohon_natal(x, y, s=1.):
    """pohon Natal bertingkat: salju di tepi tiap tingkat, bola lampu, bintang"""
    g = rakit.G(x, y, 0, s, "occ", (2.2 * s, 1.5 * s))
    g.tiang("kayu", 0, 0, 0, .8, 2.2, n=8)
    for k, (z, r) in enumerate(((1.8, 5.6), (4.8, 4.6), (7.8, 3.6), (10.6, 2.6))):
        g.tiang("putih", 0, 0, z, r + .15, .35, r, 18), g.tiang("daun", 0, 0, z + .25, r, 4.4, .25, 18)
        for i in range(int(r * 2.6)):
            a = i * 2 * math.pi / int(r * 2.6) + k * .7
            h = .25 + (i % 3) * .85
            q = r * (1 - h / 4.4) + .2
            g.gumpal(("lampionk", "lkuning", "lpink", "emas")[(i + k) % 4], math.cos(a) * q, math.sin(a) * q, z + h + .2, .34, 1, 0, 6)
    g.gumpal("lkuning", 0, 0, 15.3, .9, 1.2, 0, 5), g.gumpal("emas", 0, 0, 15.3, 1.1, .35, 0, 5)
    g.selesai()
    titik(x, y - 2, 6, 900, (1, .82, .55))


def manusia_salju(x, y, s=1.):
    g = rakit.G(x, y, 0, s, "occ", (1.1 * s, .8 * s))
    g.gumpal("awan", 0, 0, 1.3, 1.6, .95, .04, 12), g.gumpal("awan", 0, 0, 3.4, 1.15, .95, .04, 12), g.gumpal("awan", 0, 0, 5, .85, 1, .02, 12)
    for a in (-.3, .3):
        g.gumpal("hitam", a, -.8, 5.2, .12, 1, 0, 6)
    g.tiang("persiktua", 0, -.9, 4.85, .16, .25, .05, 6)
    g.tiang("merah", 0, 0, 4.1, .9, .4, n=14), g.tiang("merah", 0, 0, 5.7, .85, 1.4, .1, 14), g.gumpal("putih", 0, 0, 7.2, .28, 1, 0, 6)
    g.selesai()


def kado(x, y, s=1.):
    g = rakit.G(x, y, 0, s, "hias")
    for dx, dy, u, m in ((0, 0, 2.2, "merah"), (2.2, .4, 1.5, "mintua"), (-1.9, -.4, 1.2, "emas")):
        g.kotak(m, dx, dy, 0, u, u, u), g.kotak("putih", dx, dy, 0, u * .18, u + .04, u + .04), g.kotak("putih", dx, dy, 0, u + .04, u * .18, u + .04)
        for a in (-.25, .25):
            g.gumpal("putih", dx + a * u, dy, u + .2, u * .2, .7, 0, 6)
    g.selesai()


def natal(pohon=(), salju=(), hadiah=(), untai=(), lapak=()):
    """dipanggil di akhir tiap peta taman. Peta taman hanya punya versi musim dingin, jadi benda ikut di semua render (id dan warna cocok)."""
    for p in pohon:
        pohon_natal(*p)
    for p in salju:
        manusia_salju(*p)
    for p in hadiah:
        kado(*p)
    for u in untai:
        lampu_untai(u, 6.5)
    for x, y, teks, warna in lapak:
        gerobak_jajan(x, y, teks, warna)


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
    natal(pohon=((49, 27, 1.15), (86, 25, 1.0), (31, 13, .7), (6, 50, .55)), salju=((57, 13), (94, 31), (41, 17, .9), (39, 78, .9), (59, 92)), hadiah=((53, 30), (45, 29), (90, 27), (27, 42)), untai=([(44, 36), (56, 34), (68, 36)], [(70, 36), (84, 34), (96, 36)], [(4, 40), (13, 44), (28, 45), (38, 40)]), lapak=((42, 36, "ホットココア", "#b4383a"), (95, 37, "やきいも", "#8a5d3e"), (60, 79, "クリスマス", "#2f7d4a")))



# ------------------------------------------------------------ taman2: istana & area dongeng
def kubah(g, x, y, z, r, m, garis=None, tinggi=1.2):
    """kubah bawang lembut di atas menara bulat, berpucuk emas"""
    g.tiang("krimp", x, y, z, r + .35, .45, n=20)
    g.gumpal(m, x, y, z + .4 + r * .55, r * 1.08, tinggi, 0, 14)
    if garis:
        for k in range(8):
            a = k * math.pi / 4
            g.tabung(garis, [(x + math.cos(a) * r * 1.08 * math.sin(t), y + math.sin(a) * r * 1.08 * math.sin(t), z + .4 + r * .55 + math.cos(t) * r * 1.08 * tinggi) for t in np.linspace(.15, 1.6, 8)], .1, 4)
    zt = z + .4 + r * .55 + r * 1.08 * tinggi
    g.tiang("emas", x, y, zt - .1, .22, 1.6, .06, 8), g.gumpal("emas", x, y, zt + .5, .3, 1, 0, 6)
    return zt


def menara(g, x, y, z, r, h, dinding, atap, garis=None, jendela_=2):
    g.tiang(dinding, x, y, z, r, h, n=20)
    for i in range(jendela_):
        zz = z + h * (i + 1) / (jendela_ + 1)
        g.kotak("terang", x, y - r + .05, zz - .9, r * .55, .2, 1.8), g.gumpal("terang", x, y - r + .1, zz + .9, r * .28, .3, 0, 6)
        g.kotak("krimp", x, y - r - .05, zz - 1.1, r * .8, .3, .2)
    return kubah(g, x, y, z + h, r, atap, garis)


def istana(x, y):
    """Istana Mimpi (ゆめのお城): tembok dasar krem, aula persik, menara bulat berkubah mint & persik, lambang Shiro-chan di menara utama"""
    g = rakit.G(x, y, 0, 1.15)
    W, D, Hb = 44, 18, 5
    g.kotak("batumuda", 0, D / 2, 0, W + 2, D + 2, .5)
    g.kotak("krimp", 0, D / 2, .5, W, D, Hb)
    for a in np.arange(-W / 2 + 1, W / 2, 2):   # puncak tembok bergigi
        g.kotak("krimp", a, .5, Hb + .5, 1.1, 1, .9)
    g.kotak("mint", 0, -.05, Hb - .3, W, .3, .4)
    # gerbang lengkung di tengah
    g.kotak("kayutua", 0, -.1, .5, 5, .3, 3.4), g.gumpal("kayutua", 0, -.1, 3.9, 2.5, .55, 0, 12)
    g.kotak("terang", 0, -.2, .5, 3.6, .2, 3), g.kotak("persik", 0, -.4, 6.1, 6.6, .4, 1.4), g.tulis("ゆめのお城", 0, -.66, 6.8, .8, "ungutua", tebal=.02)
    # aula tengah
    g.kotak("persik", 0, 9, Hb + .5, 24, 12, 9)
    for a in np.linspace(-9, 9, 6):
        g.kotak("terang", a, 2.95, Hb + 3, 1.5, .2, 2.6), g.gumpal("terang", a, 2.95, Hb + 5.6, .75, .25, 0, 6)
        g.kotak("krimp", a, 2.8, Hb + 2.7, 2.2, .5, .3)
    g.kotak("krimp", 0, 9, Hb + 9.5, 25, 13, .5)
    g.atap("limas", 25, 13, 3, Hb + 10, y=9, m="mint", rusuk=0, naik=.3, lekuk=.1)
    # menara utama dengan lambang Shiro-chan
    zt = menara(g, 0, 7, Hb + 9, 4.6, 10, "krimp", "mint", "persik", 1)
    cakram(g, "awan", 0, 7 - 4.55, Hb + 15.2, 2.2, .3, 24)
    for sx in (-1, 1):
        g.tabung("awan", [(sx * .9, 2.3, Hb + 16.7), (sx * 1.4, 2.3, Hb + 18.9)], [.45, .35], 8)
        g.gumpal("hitam", sx * .7, 2.05, Hb + 15.6, .2, 1.2, 0, 5), g.gumpal("pipi", sx * 1.3, 2.1, Hb + 14.8, .3, .6, 0, 5)
    g.kotak("krimp", 0, 2.2, Hb + 12.5, 6, 1.4, .4)   # balkon
    for a in np.linspace(-2.6, 2.6, 7):
        g.tiang("krimp", a, 1.7, Hb + 12.9, .1, 1.1, n=5)
    # menara pengapit dan menara sudut
    for sx in (-1, 1):
        menara(g, sx * 10, 4, Hb + 9, 2.6, 8, "krimp", "persik", "mint", 2)
        menara(g, sx * 21, 0, 0, 3.2, 13, "persik", "mint", "persik", 3)
        menara(g, sx * 18, 15, Hb, 2.6, 10, "krimp", "lavender", None, 2)
        bendera(g, sx * 10, 4, Hb + 22.6, "#f0607f")
    g.selesai()
    for a, z, w in ((0, 4, (1, .75, .5)), (0, 18, (1, .7, .8)), (-21, 8, (.7, 1, .85)), (21, 8, (.7, 1, .85)), (-10, 16, (1, .8, .6)), (10, 16, (1, .8, .6))):
        titik(x + a * 1.15 / 1.6, y - 2.5, z, 1300, w)
    titik(x, y - 8, 12, 2500, (1, .7, .85))


def korsel(x, y):
    """メリーゴーランド: panggung bundar, kelinci Shiro dan angsa bertiang, atap kerucut belang berumbai"""
    g = rakit.G(x, y, 0, 1, "occ", (5, 3.4))
    R = 8
    g.tiang("krimp", 0, 0, 0, R + .4, .9, n=32), g.tiang("lavender", 0, 0, .9, R, .3, n=32)
    g.tiang("emas", 0, 0, 1.2, 1.3, 7, n=16)
    g.tiang("persik", 0, 0, 1.2, 1.6, 2.2, n=16)
    for k in range(10):
        a = k * math.pi / 5 + .3
        px, py = math.cos(a) * 5.8, math.sin(a) * 5.8
        zz = 2.2 + (k % 2) * .9
        g.tiang("emas", px, py, 1.2, .1, 6.8, n=6)
        if k % 2:
            shiro(g, px, py, zz - .2, .42, ("awan", "pinkp", "langitp", "awan", "mint")[k // 2])
        else:   # angsa
            g.gumpal("awan", px, py, zz + .6, 1.1, .7, .05, 8)
            g.tabung("awan", [(px, py - .7, zz + .7), (px, py - 1.2, zz + 2), (px, py - 1, zz + 2.6)], [.3, .25, .25], 6)
            g.gumpal("jingga", px, py - 1.35, zz + 2.55, .2, .7, 0, 5)
            g.gumpal(("pinkp", "mint", "persik", "langitp", "kuningcat")[k // 2], px, py + .2, zz + .9, .7, .4, 0, 6)
    g.tiang("krimp", 0, 0, 8, R + .6, .8, n=32)
    for i in range(16):   # atap kerucut belang
        a0, a1 = i * math.pi / 8, (i + 1) * math.pi / 8
        g.mesh("persik" if i % 2 else "krimp", [(0, 0, 13), (math.cos(a0) * (R + .8), math.sin(a0) * (R + .8), 8.8), (math.cos(a1) * (R + .8), math.sin(a1) * (R + .8), 8.8)], [(0, 1, 2), (2, 1, 0)])
        am = (a0 + a1) / 2
        g.gumpal("persiktua" if i % 2 else "mint", math.cos(am) * (R + .6), math.sin(am) * (R + .6), 8.1, .7, .6, 0, 6)
        g.gumpal("lampionk", math.cos(a0) * (R + .5), math.sin(a0) * (R + .5), 8.4, .2, 1, 0, 5)
    g.gumpal("emas", 0, 0, 13.3, .5, 1, 0, 8)
    bendera(g, 0, 0, 13.6, "#4fae92")
    g.selesai()
    titik(x, y, 6, 1400, (1, .78, .5))


def tulip_cup(x, y):
    """くるくるチューリップ: cangkir tulip raksasa berputar di atas piringan, tulip besar di tengah"""
    g = rakit.G(x, y, 0, 1, "occ", (5.4, 3.6))
    R = 9
    g.tiang("krimp", 0, 0, 0, R + .4, .7, n=32), g.tiang("mint", 0, 0, .7, R, .25, n=32)
    for k in range(16):
        a = k * math.pi / 8
        g.gumpal("lampionk", math.cos(a) * (R + .2), math.sin(a) * (R + .2), .95, .18, 1, 0, 5)
    warna = ("pinkp", "kuningcat", "lavender", "persik", "merah", "langitp")
    for k in range(6):
        a = k * math.pi / 3 + .4
        px, py = math.cos(a) * 5.6, math.sin(a) * 5.6
        m = warna[k]
        g.tiang("mintua", px, py, .9, 2.3, .3, n=16)
        g.tabung(m, [(px, py, 1.2), (px, py, 1.6), (px, py, 2.8), (px, py, 3.6)], [1.1, 1.7, 1.9, 1.75], 14)
        for j in range(5):   # kelopak di bibir cangkir
            b_ = j * 2 * math.pi / 5
            g.gumpal(m, px + math.cos(b_) * 1.6, py + math.sin(b_) * 1.6, 4.2, .5, 2.2, 0, 6)
        g.tiang("krimp", px, py, 3, 1.5, .3, n=12)
    # tulip besar di tengah
    g.tiang("mintua", 0, 0, .9, .45, 6, n=10)
    for sx in (-1, 1):
        g.gumpal("daun", sx * 1.2, 0, 3, 1.4, .5, .05, 8)
    for j in range(5):
        b_ = j * 2 * math.pi / 5
        g.gumpal("pinkp", math.cos(b_) * 1, math.sin(b_) * 1, 7.6, 1.2, 1.6, .05, 8)
    g.gumpal("kuningcat", 0, 0, 8.4, .6, 1, 0, 6)
    g.selesai()
    titik(x, y, 5, 1200, (1, .7, .85))


def taman2():
    bahan_taman()
    t = Tanah("rumput")
    t.poli("trotoar", [(-5, 53), (34, 53), (34, 64), (-5, 64)])                       # jalan dari gerbang
    t.poli("trotoar", [(24, 40), (76, 40), (78, 74), (22, 74)])                       # alun-alun istana
    t.elips("ubin", 50, 60, 12, 9)
    t.poli("trotoar", [(44, 72), (56, 72), (56, 105), (44, 105)])                     # ke area masa depan
    t.jalan("trotoar", [(26, 72), (22, 76)], 7), t.jalan("trotoar", [(74, 72), (78, 76)], 7)
    t.elips("ubin", 20, 84, 13, 10), t.elips("ubin", 80, 84, 13, 10)
    t.poli("trotoar", [(76, 52), (105, 52), (105, 63), (76, 63)])
    t.bangun(4000)

    istana(50, 41.5)
    air_mancur(50, 60, 1.35)
    korsel(20, 84)
    tulip_cup(80, 84)
    papan_antri(10.5, 75.5, 15, "メリーゴーランド")
    papan_antri(91, 75.5, 20, "くるくるチューリップ")
    pagar_antri([(5, 77), (14, 77)]), pagar_antri([(86.5, 77), (95.5, 77)])
    toko(90, 52, 14, "mint", "プリンセスドレス", "#d85f8f", latar="pinkp", huruf="ungutua")
    gerobak_jajan(70, 76, "アイス", "#4fae92", "pinkp")
    gerobak_jajan(30, 76, "ポップコーン", "#e98a64", "kuningcat")
    for x, y in ((35, 47), (65, 47), (38, 70), (62, 70)):
        b.bangku(x, y)
    bedeng(30, 60, 3.4, 2.6), bedeng(70, 60, 3.4, 2.6)
    for sx in (-1, 1):   # pagar tanaman di kaki istana, topiari Shiro-chan
        bedeng(50 + sx * 20, 38, 4, 1.6, ("mint", "pinkp", "bunga"))
        g = rakit.G(50 + sx * 30, 36, 0, 1, "occ", (1.6, 1))
        g.tiang("krimp", 0, 0, 0, 2.2, 1, 2, 16), shiro(g, 0, 0, 1, .9, "daunm")
        g.selesai()
    pohon_hias(((4, 20, "sakura", .95), (14, 10, "daun", .9), (20, 30, "sakura", .9), (8, 42, "daun", .85), (76, 14, "sakura", .9), (88, 8, "daun", .9),
                (96, 22, "sakura", .95), (82, 32, "daun", .85), (98, 42, "sakura", .85), (2, 98, "daun", .85), (36, 96, "sakura", .85), (64, 96, "sakura", .85),
                (98, 98, "daun", .85), (99, 70, "sakura", .8), (1, 72, "sakura", .8)))
    lampu_untai([(24, 52.6), (34, 52.6)], 6), lampu_untai([(66, 52), (76, 52)], 6)
    kota.lampu_taman(((24, 41), (76, 41), (26, 73), (74, 73), (43, 90), (57, 90), (6, 64.5), (98, 64)))
    papan_info(39, 97, "フューチャー ↓", "Area Masa Depan", "biruangkasa")
    papan_info(4, 50.5, "← エントランス", "Gerbang", "persiktua")
    natal(pohon=((16, 26, 1.2), (84, 26, 1.2), (8, 46, .65), (93, 46, .65)), salju=((27, 14), (73, 14), (10, 14, .9), (91, 16, .9), (37, 93), (64, 93)), hadiah=((20, 30), (80, 30), (12, 30), (88, 31)), untai=([(4, 36), (14, 38), (26, 34)], [(74, 34), (86, 38), (96, 36)], [(3, 92), (16, 94), (30, 92)], [(70, 92), (84, 94), (97, 92)]), lapak=((23, 44, "ホットココア", "#b4383a"), (78, 44, "クレープ", "#7a4bb0")))



# ------------------------------------------------------------ taman3: area petualangan
def palem(x, y, s=1., kelas="occ"):
    """pohon kelapa: batang melengkung bercincin, pelepah melengkung, buah kelapa"""
    g = rakit.G(x, y, rng.uniform(0, 360), s, kelas, (.7 * s, .5 * s))
    lengkung = rng.uniform(.8, 1.8)
    P = [(lengkung * (t ** 2), 0, t * 10) for t in np.linspace(0, 1, 7)]
    g.tabung("batang", P, [.55, .5, .45, .42, .4, .38, .36], 8)
    for p in P[1:-1]:
        g.tiang("batuantua", p[0], 0, p[2], .5, .18, n=8)
    top = P[-1]
    for k in range(8):
        a = k * math.pi / 4 + rng.uniform(-.2, .2)
        pts = [(top[0] + math.cos(a) * 4.2 * t, math.sin(a) * 4.2 * t, top[2] + .4 + 1.6 * t - 3.2 * t * t) for t in np.linspace(0, 1, 6)]
        g.tabung("daunzamrud" if k % 2 else "daun", pts, [.5, .62, .55, .42, .25, .08], 5)
    for k in range(3):
        g.gumpal("batuantua", top[0] + math.cos(k * 2.1) * .5, math.sin(k * 2.1) * .5, top[2] - .2, .38, 1, .1, 5)
    return g.selesai()


def gunung_tambang(x, y):
    """gunung batu merah-cokelat dengan rel kereta tambang kayu yang melilit di depannya"""
    g = rakit.G(x, y)
    for px, py, pz, r, h in ((0, 10, 3, 13, .9), (-8, 8, 2, 9, 1), (8, 9, 2, 9.5, .95), (-3, 12, 12, 8, 1.3), (5, 13, 11.5, 6, 1.5), (-9, 12, 10, 5, 1.6), (2, 14, 18.5, 4, 1.3), (9, 6, 8, 5, 1.3)):
        g.gumpal("batuan" if (px + py) % 2 else "batuantua", px, py, pz, r, h, .14, 12)
    for px, py, pz in ((-6, 3, 1), (7, 2, 1), (-12, 5, 1), (12, 4, .8)):
        g.gumpal("batuantua", px, py, pz, 2.2, .7, .2, 7)
    # mulut terowongan
    g.gumpal("hitam", -2, 1.5, 3, 2.6, 1, 0, 10), g.kotak("kayutua", -2, .2, 0, 6.4, .8, .7)
    for a in (-4.6, .6):
        g.kotak("kayutua", a, .2, 0, .6, .6, 5.6)
    g.kotak("kayutua", -2, .2, 5.3, 6.4, .7, .6)
    g.selesai()
    # rel melingkar di depan gunung
    r = rakit.G(x, y, 0, 1, "occ", (.5, .4))
    jalur_ = [(math.cos(t) * 20, -2.5 - math.sin(t) * 5, 3 + 3 * math.sin(2 * t + .8) + 2) for t in np.linspace(.1, math.pi - .1, 34)]
    jalur_ = [(12, 6, 5)] + jalur_ + [(-12, 6, 5)]
    for sisi in (-.6, .6):
        r.tabung("merah", [(p[0], p[1] + sisi, p[2] + .5) for p in jalur_], .2, 6)
    for i, p in enumerate(jalur_):
        r.kotak("kayutua", p[0], p[1], p[2] + .2, .3, 1.8, .25)
        if i % 3 == 0:
            r.tiang("kayu", p[0], p[1] - .6, 0, .18, p[2] + .2, n=6), r.tiang("kayu", p[0], p[1] + .6, 0, .18, p[2] + .2, n=6)
            r.tabung("kayu", [(p[0], p[1] - .6, 0), (p[0], p[1] + .6, p[2])], .1, 4)
    for k, i in enumerate(range(11, 26, 4)):   # kereta tambang
        p = jalur_[i]
        r.kotak("persiktua" if k % 2 else "kayu", p[0], p[1], p[2] + .8, 3.2, 2.4, 1.6)
        r.kotak("emas", p[0], p[1] - 1.02, p[2] + 1.9, 2.6, .1, .2)
        r.gumpal("kuningcat", p[0], p[1], p[2] + 2.4, .45, 1, 0, 5)
    r.selesai()
    titik(x, y - 2, 6, 1200, (1, .62, .35))


def stasiun_tambang(x, y):
    """pondok kayu tempat naik kereta tambang"""
    g = rakit.G(x, y, 0, 1)
    g.kotak("batuantua", 0, 3, 0, 12, 6, .6), g.kotak("papan", 0, 3, .6, 11, 6, 4.6)
    g.kotak("terang", -2, -.05, 1, 3, .2, 2.4), g.kotak("terang", 2.8, -.05, 1, 2, .2, 2.4)
    g.atap("pelana", 13, 8, 2.6, 5.2, y=3, m="kayutua", rusuk=0, naik=.3, lekuk=.05)
    sb.papan(g, 0, -.6, 6.4, "ドキドキ鉱山コースター", .62, "kayutua", "nkuning", tebal=.25)
    for a in (-5.6, 5.6):
        b.lampion(g, a, -.6, 4.4, "lampionk", .45)
    g.selesai()
    titik(x, y - 2, 4, 700, (1, .65, .35))


def gubuk(x, y, teks, warna, isi="kuningcat"):
    """kios tropis beratap jerami: buah dan minuman di meja depan"""
    g = rakit.G(x, y, 0, 1, "occ", (3.6, 1.4))
    for a in (-4.6, 4.6):
        for q in (0, 4):
            g.tiang("batang", a, q, 0, .3, 4.6, n=7)
    g.kotak("papan", 0, 2, 0, 9.6, 4.4, 1.6), g.kotak("kayutua", 0, -.2, 1.6, 10, .9, .3)
    for i in range(7):
        g.gumpal((isi, "jeruk", "pinkp", "kuningcat")[i % 4], -3.6 + i * 1.2, -.2, 2.2, .45, .9, .2, 6)
    g.atap("limas", 12, 7.6, 3.4, 4.6, y=2, m="jerami", rusuk=0, naik=.2, lekuk=.05)
    sb.papan(g, 0, -1.1, 5.3, teks, .62, rakit.kain(warna), "putih", tebal=.2)
    b.lampion(g, -5, -.3, 4, "lampion", .4), b.lampion(g, 5, -.3, 4, "lampion", .4)
    g.selesai()
    titik(x, y - 1.5, 4, 450, (1, .68, .4))


def perahu(x, y, warna, yaw=0, s=1.):
    """perahu sungai berkanopi garis"""
    g = rakit.G(x, y, yaw, s, "hias", z=-.6)
    g.tabung("krimp", [(-5, 0, .6), (-3, 0, .3), (3, 0, .3), (5, 0, .6)], [.4, 1.6, 1.6, .4], 10)
    g.kotak("kayu", 0, 0, .8, 7, 2.6, .3)
    for a in (-2.6, 2.6):
        for q in (-1.1, 1.1):
            g.tiang("logam", a, q, 1, .08, 2.6, n=5)
    for i in range(7):
        g.kotak("putih" if i % 2 else rakit.kain(warna), -3 + i, 0, 3.6, 1, 3, .2)
    for i in range(3):
        g.gumpal(("awan", "pinkp", "langitp")[i], -1.5 + i * 1.5, 0, 1.6, .45, 1.2, 0, 6)
    g.selesai()


def kapal_bajak(x, y):
    """Kapal petualang 'Umikaze-go': lambung kayu, dua tiang dengan layar persik-krem, bendera Shiro-chan, jendela bundar"""
    g = rakit.G(x, y, 0, 1, "occ", (9, 2.2), z=-.8)
    L, n = 34, 16
    ts = np.linspace(0, 1, n)
    lebar = [3.6 * math.sin(math.pi * (.1 + .8 * t)) ** .6 for t in ts]
    atas = [3.4 + 2.6 * t ** 3 + 1.6 * (1 - t) ** 4 for t in ts]
    v, f = [], []
    for t, w, z in zip(ts, lebar, atas):
        xx = -L / 2 + t * L
        v += [(xx, -w, z), (xx, -w * .85, z * .4), (xx, 0, -1.2), (xx, w * .85, z * .4), (xx, w, z)]
    for i in range(n - 1):
        for k in range(4):
            f.append((i * 5 + k, (i + 1) * 5 + k, (i + 1) * 5 + k + 1, i * 5 + k + 1))
    g.mesh("kayutua", v, f)
    g.tabung("emas", [(-L / 2 + t * L, -w - .05, z) for t, w, z in zip(ts, lebar, atas)], .18, 5)
    g.tabung("persiktua", [(-L / 2 + t * L, -w * .95, z * .62) for t, w, z in zip(ts, lebar, atas)], .25, 5)
    g.kotak("papan", 0, 0, 3, L * .8, 5.6, .3)
    g.kotak("kayu", L / 2 - 4, 0, 3, 6, 6.4, 3.6), g.kotak("emas", L / 2 - 4, -3.25, 6.3, 6, .1, .3)   # buritan
    for a in (L / 2 - 6, L / 2 - 2.2):
        g.kotak("terang", a, -3.25, 4.2, 1.2, .1, 1)
    for a in np.linspace(-L / 2 + 6, L / 2 - 9, 6):   # jendela bundar
        cakram(g, "emas", a, -3.4, 2, .45, .1, 12), cakram(g, "terang", a, -3.48, 2, .3, .05, 12)
    g.tabung("kayu", [(-L / 2 + 1, 0, 5.2), (-L / 2 - 6, 0, 8)], .3, 6)   # cucur haluan
    for mx, h in ((-6, 20), (5, 17)):
        g.tiang("kayu", mx, 0, 3, .45, h, .3, 8)
        for i, z in enumerate((7, 11.5, 15.5)[: 3 if h > 18 else 2]):
            w_ = 9 - i * 2
            g.kotak("kayu", mx, -.6, z + 3.5, w_ + 1, .3, .25)
            pts = [(mx - w_ / 2, -.6, z + 3.5), (mx + w_ / 2, -.6, z + 3.5), (mx + w_ / 2 + .4, -1.6, z + .2), (mx - w_ / 2 - .4, -1.6, z + .2)]
            g.mesh("krimp" if i % 2 else "persik", pts, [(0, 1, 2, 3), (3, 2, 1, 0)])
        g.tiang("kayutua", mx, 0, 3 + h - 4, 1.3, 1, 1.5, 10)   # sarang gagak
    # bendera Shiro-chan di puncak tiang depan
    g.kotak(rakit.kain("#2b3f86"), -4.2, 0, 22, 3.6, .1, 2.3)
    cakram(g, "awan", -4.2, -.08, 23.1, .75, .06, 16)
    for sx in (-1, 1):
        g.tabung("awan", [(-4.2 + sx * .35, -.1, 23.6), (-4.2 + sx * .55, -.1, 24.6)], .17, 5)
    for p, q in (((-6, 0, 23), (-L / 2 - 6, 0, 8)), ((-6, 0, 23), (5, 0, 20)), ((5, 0, 20), (L / 2 - 1, 0, 6.6))):
        g.tabung("hitam", [p, q], .05, 4)
    g.selesai()
    titik(x, y - 3, 7, 1100, (1, .7, .42))


def gapura_kayu(x, y, teks):
    """gapura gelondong kayu dengan papan nama; jalan lewat di bawahnya"""
    g = rakit.G(x, y, 0, 1, "occ")
    W = 11
    for sx in (-1, 1):
        g.tiang("batang", sx * W, 0, 0, .7, 10, .55, 8)
        g.gumpal("batuan", sx * W, 0, .6, 1.4, .6, .2, 7)
        b.lampion(g, sx * W, -.9, 7.6, "lampionk", .45)
    g.tabung("batang", [(-W - 1.4, 0, 9.2), (0, 0, 9.8), (W + 1.4, 0, 9.2)], .55, 8)
    sb.papan(g, 0, -.6, 7, teks, .95, "kayutua", "nkuning", tebal=.3)
    for sx in (-1, 1):
        g.tabung("hitam", [(sx * 4, -.4, 9.6), (sx * 4, -.4, 8.6)], .04, 4)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a, 0) for a in (-W, W)], "r": [.9, .7]}
    g.selesai()
    titik(x, y - 2, 7, 600, (1, .65, .35))


def taman3():
    bahan_taman()
    t = Tanah("rumput")
    t.poli("tanah", [(43, -5), (57, -5), (57, 66), (43, 66)])
    t.poli("tanah", [(8, 52), (105, 52), (105, 65), (8, 65)])
    t.poli("tanah", [(56, 34), (100, 34), (100, 52), (56, 52)])
    t.poli("trotoar", [(10, 64), (36, 64), (36, 71), (10, 71)])          # dermaga perahu
    t.poli("trotoar", [(58, 64), (100, 64), (100, 69), (58, 69)])        # dek pandang laguna
    t.jalan("tanah", [(36, 50), (36, 44)], 6)
    # sungai rimba mengalir ke laguna
    t.jalan("air", [(-6, 82), (8, 79), (20, 84), (34, 79), (48, 84), (58, 80)], 13)
    t.poli("air", [(54, 69.5), (105, 69.5), (105, 105), (44, 105), (44, 88)])
    t.bangun(4000)

    gunung_tambang(20, 33)
    stasiun_tambang(36, 44)
    papan_antri(28.5, 50.5, 45, "鉱山コースター")
    papan_info(43, 49, "身長制限 110cm", "ここで はかってね", "batuantua")
    pagar_antri([(22, 51.5), (31.5, 51.5)])
    gubuk(66, 40, "トロピカルジュース", "#e98a64", "jeruk")
    gubuk(82, 40, "やきとうもろこし", "#4fae92", "kuningcat")
    gubuk(96, 40, "マンゴーアイス", "#d85f8f", "kuningcat")
    for x, y in ((64, 48), (79, 48), (94, 48)):
        b.payung(x, y)
    # dermaga perahu sungai rimba
    g = rakit.G(23, 71, 0, 1, "occ", (6, .6))
    g.kotak("kayu", 0, 1, -.5, 30, 3, .6)
    for a in np.linspace(-14, 14, 8):
        g.tiang("kayutua", a, -.5, -1.6, .25, 3.2, n=6)
    g.selesai()
    perahu(16, 78, "#4fae92", 6), perahu(32, 81, "#e98a64", -8), perahu(4, 84, "#d85f8f", 10, .9)
    papan_info(13, 63, "ジャングルリバー", "のりば  待ち時間 20分", "mintua")
    kapal_bajak(76, 84)
    pagar_taman(58, 69, 100.5, 69), pagar_taman(36, 71, 44, 71)
    papan_info(70, 62.5, "うみかぜ号", "冒険船  Umikaze-go", "biruangkasa")
    # rimba: kelapa, bambu, semak di tepi
    for x, y, s in ((4, 50, 1), (2, 64, .95), (40, 70, .9), (52, 72, .9), (60, 32, .95), (99, 30, 1), (62, 8, 1), (74, 18, .95), (90, 10, 1), (98, 60, .9),
                    (2, 96, 1), (14, 99, .95), (28, 97, 1), (40, 99, .9), (38, 6, 1), (3, 4, .95)):
        palem(x, y, s)
    for x, y in ((80, 24), (68, 26), (88, 28), (40, 30), (40, 18)):
        b.semak(x, y, 1.1, "bungak")
    b.bambu(50, 96, 8, .7), b.bambu(8, 40, 7, .6)
    for x, y in ((60, 60), (90, 60)):
        b.bangku(x, y)
    kota.lampu_taman(((42, 46), (58, 46), (42, 64), (58, 30), (42, 20), (99, 63)))
    lampu_untai([(60, 52), (74, 52), (88, 52), (100, 52)], 5.6)
    for x, y, z, p in ((15, 68, 5, 900), (30, 68, 5, 900), (12, 38, 7, 900), (30, 38, 7, 900), (20, 60, 5, 600), (80, 60, 5, 600)):
        titik(x, y, z, p, (1, .66, .38))
    gapura_kayu(50, 22, "アドベンチャーランド")
    for x, y, j in ((39, 50, 0), (40.5, 51.5, 1), (60, 58.5, 2), (31, 60, 1)):
        b.peti(x, y, .9, j)
    papan_info(58.5, 4, "↑ エントランス", "Gerbang", "persiktua")
    papan_info(96, 49.5, "フューチャー →", "Area Masa Depan", "biruangkasa")
    natal(pohon=((80, 27, 1.2), (60, 15, .8), (93, 42, .65)), salju=((68, 33), (90, 17), (35, 12, .9), (72, 12), (6, 62, .8)), hadiah=((75, 31), (85, 31), (63, 19)), untai=([(62, 38), (74, 36), (86, 38), (97, 36)], [(56, 8), (68, 6), (82, 8), (96, 6)]), lapak=((70, 45, "ホットココア", "#b4383a"), (87, 47, "やきいも", "#8a5d3e")))



# ------------------------------------------------------------ taman4: area masa depan
def tiang_neon(daftar, warna=("lbiru", "lpink")):
    """tiang lampu ramping bercincin menyala"""
    for i, (x, y) in enumerate(daftar):
        g = rakit.G(x, y, 0, 1, "occ", (.5, .35))
        g.tiang("perak", 0, 0, 0, .5, .4, n=10), g.tiang("perak", 0, 0, .4, .14, 7.4, n=8)
        m = warna[i % len(warna)]
        g.tabung(m, [(math.cos(t) * .9, math.sin(t) * .9, 7) for t in np.linspace(0, 2 * math.pi, 17)], .14, 5)
        g.gumpal(m, 0, 0, 7.9, .3, 1, 0, 6)
        g.selesai()
        titik(x, y - 1, 7.5, 600, (.55, .75, 1) if m == "lbiru" else (1, .5, .8))


def kubah_angkasa(x, y):
    """kubah putih raksasa bergaris biru menyala dengan rel roller coaster melingkar"""
    g = rakit.G(x, y, 0, 1.2)
    R = 17
    g.tiang("perak", 0, 8, 0, R + 1.5, 1.2, n=40)
    g.gumpal("putih", 0, 8, 1, R, .8, 0, 24)
    for k in range(10):   # rusuk bercahaya
        a = k * math.pi / 10
        g.tabung("lbiru", [(math.cos(a) * R * math.sin(t) * 1.01, 8 - math.sin(a) * R * math.sin(t) * 1.01, 1 + math.cos(t) * R * .8 * 1.01) for t in np.linspace(-1.5, 1.5, 15)], .16, 5)
    g.tabung("lpink", [(math.cos(t) * R * .62, 8 + math.sin(t) * R * .62, 1 + R * .8 * .78) for t in np.linspace(0, 2 * math.pi, 41)], .22, 5)
    # pintu masuk berkanopi
    g.kotak("perak", 0, -7, 0, 12, 4, 5.5), g.kotak("biruangkasa", 0, -9.05, .5, 9, .1, 4)
    g.kotak("lbiru", 0, -9.1, .5, 3, .1, 3.2)
    sb.papan(g, 0, -9.2, 6, "ほしぞらコースター", .8, "biruangkasa", "nkuning", tebal=.3)
    g.selesai()
    # rel coaster mengitari kubah, naik-turun
    r = rakit.G(x, y, 0, 1.2, "occ", (.5, .4))
    P = [(math.cos(t) * (R + 5), 6 - math.sin(t) * (R + 2), 4 + 3.5 * math.sin(3 * t) + 3) for t in np.linspace(-.25, math.pi + .25, 44)]
    for s in (-.5, .5):
        r.tabung("perak", [(p[0], p[1] + s, p[2]) for p in P], .18, 6)
    r.tabung("lpink", [(p[0], p[1] - .7, p[2] - .3) for p in P], .07, 4)
    for i, p in enumerate(P):
        if i % 4 == 0:
            r.tiang("perak", p[0], p[1], 0, .25, p[2], n=6)
    for k, i in enumerate(range(16, 28, 3)):   # kereta roket
        p = P[i]
        r.tabung(("langitp", "putih", "pinkp", "putih")[k], [(p[0] - 1.4, p[1], p[2] + 1.1), (p[0] + 1.4, p[1], p[2] + 1.1)], 1, 10)
        r.gumpal("kacabening", p[0], p[1] - .2, p[2] + 1.9, .6, .8, 0, 6)
    r.selesai()
    titik(x, y - 6, 6, 1500, (.5, .7, 1)), titik(x, y + 6, 18, 2200, (.6, .65, 1))


def roket_putar(x, y):
    """くるくるロケット: menara pusat, enam lengan memegang roket pastel"""
    g = rakit.G(x, y, 0, 1.45, "occ", (6.4, 4))
    g.tiang("perak", 0, 0, 0, 8, .6, n=32), g.tiang("biruangkasa", 0, 0, .6, 7.6, .2, n=32)
    for k in range(16):
        a = k * math.pi / 8
        g.gumpal("lkuning" if k % 2 else "lbiru", math.cos(a) * 7.8, math.sin(a) * 7.8, .8, .2, 1, 0, 5)
    g.tiang("perak", 0, 0, .8, 1.2, 8, .8, 14)
    for z in (3, 6):
        g.tiang("lbiru", 0, 0, z, 1.15, .3, n=14)
    g.gumpal("langitp", 0, 0, 10, 2, .9, 0, 12), g.tiang("perak", 0, 0, 11.5, .1, 2, n=5), g.gumpal("lpink", 0, 0, 13.6, .35, 1, 0, 6)
    warna = ("pinkp", "mint", "persik", "langitp", "lavender", "kuningcat")
    for k in range(6):
        a = k * math.pi / 3 + .3
        ex, ey = math.cos(a) * 6.2, math.sin(a) * 6.2
        zr = 5 + (k % 2) * 1.5
        g.tabung("perak", [(0, 0, 9), (ex, ey, zr + .8)], .2, 6)
        m = warna[k]
        g.tabung(m, [(ex, ey - 1.8, zr), (ex, ey - .5, zr), (ex, ey + 1.6, zr)], [.4, 1, .8], 10)
        g.gumpal("putih", ex, ey - 1.9, zr, .45, 1, 0, 6)
        g.gumpal("kacabening", ex, ey - .4, zr + .8, .55, .8, 0, 6)
        for sx in (-1, 1):
            g.kotak("merah", ex + sx * .9, ey + 1.6, zr - .6, .2, 1, 1)
    g.selesai()
    titik(x, y, 6, 1100, (1, .55, .85))


def panggung(x, y):
    """teater pertunjukan: gedung lengkung ungu tua dengan marquee bohlam dan layar jadwal"""
    g = rakit.G(x, y)
    W, D, H = 30, 13, 9
    g.kotak("perak", 0, D / 2, 0, W + 1, D + 1, .5)
    g.kotak("biruangkasa", 0, D / 2, .5, W, D, H)
    g.tabung("biruangkasa", [(a, D / 2, H + .5 + 3.5 * math.cos(a / W * math.pi)) for a in np.linspace(-W / 2, W / 2, 17)], 6.4, 12)
    g.kotak("lavender", 0, -.1, .5, 14, .4, 6.4), g.kotak("ungutua", 0, -.2, 1, 11, .2, 4.8)
    g.kotak("terang", 0, -.3, 1, 4, .2, 3)
    for a in (-11, 11):   # poster pertunjukan
        g.kotak("krimp", a, -.15, 1.6, 4.4, .2, 5)
        shiro(g, a, -.5, 2, .5, "awan")
    g.kotak("perak", 0, -1, 7.2, 18, 1.8, 2.6)
    sb.papan(g, 0, -1.95, 7.5, "スターライトシアター", .85, "ungutua", "nkuning", tebal=.25)
    for a in np.linspace(-8.6, 8.6, 15):
        g.gumpal("lkuning", a, -2.1, 9.6, .2, 1, 0, 5), g.gumpal("lkuning", a, -2.1, 7.3, .2, 1, 0, 5)
    g.selesai()
    titik(x, y - 4, 6, 1600, (1, .75, .5)), titik(x, y - 2, 12, 900, (.75, .55, 1))


def papan_jadwal(x, y):
    g = rakit.G(x, y, 0, 1, "occ", (1, .4))
    for a in (-1.8, 1.8):
        g.tiang("perak", a, 0, 0, .14, 5.4, n=6)
    g.kotak("biruangkasa", 0, -.05, 2, 4.4, .25, 3.4)
    g.tulis("ショー", 0, -.22, 4.8, .55, "nkuning", tebal=.01)
    g.tulis("15:00", 0, -.22, 3.6, .6, "putih", tebal=.01), g.tulis("19:30", 0, -.22, 2.6, .6, "putih", tebal=.01)
    g.selesai()


def kios_robot(x, y):
    """kios jajanan berbentuk kepala robot: mata bulat menyala, antena, jendela layan di mulut"""
    g = rakit.G(x, y, 0, 1.3)
    g.kotak("perak", 0, 3.5, 0, 11, 7, .5)
    g.kotak("langitp", 0, 3.5, .5, 10, 7, 7.5)
    g.kotak("perak", 0, 3.5, 8, 10.6, 7.6, .6)
    for sx in (-1, 1):
        cakram(g, "perak", sx * 2.6, -.05, 5.6, 1.6, .2, 20), cakram(g, "lbiru", sx * 2.6, -.2, 5.6, 1.1, .1, 20)
        g.kotak("perak", sx * 5.3, 3.5, 3.4, .8, 2.6, 2.6)
    g.kotak("ungutua", 0, -.05, 1.1, 6.6, .2, 2.4), g.kotak("terang", 0, -.12, 1.3, 6, .2, 2)
    g.kotak("perak", 0, -.8, 1.1, 7.2, 1.4, .3)
    g.tiang("perak", 0, 3.5, 8.6, .15, 3, n=6), g.gumpal("lpink", 0, 3.5, 11.8, .45, 1, 0, 8)
    sb.papan(g, 0, -.4, 8.9, "ロボット・スナック", .7, "biruangkasa", "nkuning", tebal=.2)
    g.selesai()
    titik(x, y - 2, 4, 800, (.6, .8, 1))


def meja_payung(x, y, warna="#4fae92"):
    g = rakit.G(x, y, 0, 1, "occ", (1.2, .8))
    g.tiang("putih", 0, 0, 1.9, 1.4, .2, n=16)
    g.tiang("perak", 0, 0, 0, .12, 6, n=6)
    for sx in (-1, 1):
        g.tiang("putih", sx * 2.2, 0, 0, .5, 1.2, n=10)
    for i in range(8):
        a0, a1 = i * math.pi / 4, (i + 1) * math.pi / 4
        g.mesh(rakit.kain(warna) if i % 2 else "putih", [(0, 0, 6.3), (math.cos(a0) * 2.8, math.sin(a0) * 2.8, 5.2), (math.cos(a1) * 2.8, math.sin(a1) * 2.8, 5.2)], [(0, 1, 2), (2, 1, 0)])
    g.selesai()


def patung_astronot(x, y):
    """Shiro-chan berhelm antariksa di atas tiang cincin menyala, tengah alun-alun"""
    g = rakit.G(x, y, 0, 1, "occ", (2.6, 1.6))
    g.tiang("perak", 0, 0, 0, 4, .6, n=24), g.tiang("biruangkasa", 0, 0, .6, 3.2, 2, 2.8, 24)
    for z, m in ((3.2, "lbiru"), (4.4, "lpink")):
        g.tabung(m, [(math.cos(t) * 3.4, math.sin(t) * 2.4, z + math.sin(t) * .5) for t in np.linspace(0, 2 * math.pi, 25)], .13, 5)
    shiro(g, 0, 0, 2.6, .9)
    g.gumpal("kacabening", 0, 0, 4.7, 2.5, .95, 0, 14)
    g.selesai()
    titik(x, y, 4, 900, (.6, .75, 1))


def planet(x, y, m, cincin=None, s=1.):
    """patung planet di atas tiang"""
    g = rakit.G(x, y, 0, s, "occ", (.8 * s, .5 * s))
    g.tiang("perak", 0, 0, 0, 1, .5, n=12), g.tiang("perak", 0, 0, .5, .2, 4, n=8)
    g.gumpal(m, 0, 0, 6.2, 2.2, 1, .03, 14)
    if cincin:
        g.tabung(cincin, [(math.cos(t) * 3.4, math.sin(t) * 3.4 * .5, 6.2 + math.sin(t) * 1.2) for t in np.linspace(0, 2 * math.pi, 33)], .2, 5)
    g.selesai()


def taman4():
    bahan_taman()
    t = Tanah("rumput")
    t.poli("beton", [(43, -5), (57, -5), (57, 60), (43, 60)])
    t.poli("beton", [(-5, 53), (40, 53), (40, 64), (-5, 64)])
    t.elips("ubin", 50, 59, 18, 13)
    t.poli("beton", [(62, 64), (88, 64), (88, 84), (62, 84)])
    t.poli("beton", [(14, 64), (38, 64), (38, 84), (14, 84)])
    t.poli("beton", [(62, 38), (94, 38), (94, 50), (62, 50)])
    t.jalan("beton", [(57, 48), (66, 44)], 6)
    t.poli("beton", [(8, 40), (36, 40), (36, 53), (8, 53)])
    for x0, y0, x1, y1 in ((44, 10, 44.3, 46), (55.7, 10, 56, 46), (0, 53.4, 32, 53.7), (0, 63.4, 32, 63.7)):   # garis lampu di tepi jalan
        t.poli("marka", [(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
    t.bangun(4000)

    kubah_angkasa(78, 24)
    planet(36, 16, "persik", "lkuning"), planet(64, 8, "langitp"), planet(98, 44, "lavender", "lbiru", .9), planet(4, 72, "mint", "lpink", .9)
    papan_antri(66, 46, 60, "ほしぞらコースター")
    papan_info(90, 47, "身長制限 120cm", "ここで はかってね", "biruangkasa")
    pagar_antri([(68, 43.5), (75, 43.5)])
    roket_putar(22, 30)
    papan_antri(34, 47.5, 25, "くるくるロケット")
    pagar_antri([(14, 44), (30, 44)])
    patung_astronot(50, 57)
    panggung(75, 85)
    papan_jadwal(64, 79)
    kios_robot(26, 85)
    for x, y, c in ((17, 74, "#4fae92"), (34, 75, "#d85f8f")):
        meja_payung(x, y, c)
    tiang_neon(((41, 50), (59, 50), (41, 67), (59, 67), (40, 30), (60, 30), (40, 10), (60, 10), (6, 66), (30, 51), (94, 66), (12, 51)))
    pohon_hias(((4, 8, "daun", .9), (14, 14, "sakura", .85), (30, 6, "daun", .9), (2, 36, "sakura", .85), (98, 52, "daun", .85), (92, 99, "daun", .85),
                (52, 99, "sakura", .85), (6, 98, "sakura", .85), (98, 76, "sakura", .8), (56, 80, "daun", .75)))
    for x, y in ((44, 76), (56, 72)):
        b.bangku(x, y)
    bedeng(35, 64.5, 2, 1.2, ("lavender", "langitp", "bunga")), bedeng(65, 64.5, 2, 1.2, ("lavender", "langitp", "bunga"))
    papan_info(38.5, 4, "↑ キャッスル", "Area Kastil", "mintua")
    papan_info(8, 50, "← アドベンチャー", "Area Petualangan", "batuantua")
    natal(pohon=((33, 27, 1.0), (7, 14, .9), (93, 22, 1.0), (62, 93, .5)), salju=((38, 14), (6, 40, .9), (61, 13), (95, 45, .9), (25, 93), (8, 93, .9)), hadiah=((28, 31), (38, 31), (89, 27)), untai=([(3, 30), (14, 34), (26, 30)], [(3, 90), (14, 93), (28, 90)], [(70, 36), (84, 40), (97, 36)]), lapak=((34, 45, "ホットココア", "#b4383a"), (60, 45, "クリスマス", "#2f7d4a")))

