"""Shibuya (perempatan serong, patung anjing setia, menara silinder) dan Shinjuku (gerbang Kabukicho, kucing 3D, gang lentera).

Terinspirasi suasana kawasannya: tata letak dipadatkan, semua bangunan rancangan sendiri, nama usaha rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import osm
import rakit
import sendagi as kota
from rakit import G, Tanah, bahan, dunia, persen, rng
from sendagi import ac, atap_datar, cakram, garis_putus, lampu_taman, pohon_musim

LT = 3.4   # tinggi satu lantai


def bahan_neon():
    kota.bahan_kota()
    for n, w, k in (("nmerah", "#f0303c", .5), ("nbiru", "#1f8fe8", .5), ("nhijau", "#1fb870", .45), ("nkuning", "#ffd23a", .9), ("nungu", "#8a45e6", .55), ("noranye", "#f07a1e", .5), ("nputih", "#fff6ea", 1.1),
                    ("lbiru", "#3f8fe0", .5), ("lsenja", "#ff9a76", .5), ("lmuda", "#ffd0b0", .45), ("lgelap", "#26306e", .5), ("lpink", "#ff6fa8", .5), ("lputih", "#ffffff", .6), ("lmerah", "#f0414f", .6), ("lhijau", "#3fbf8a", .5), ("lkuning", "#ffd84a", .55)):
        bahan(n, w, .6, 0, nyala=k)
    bahan("kacabiru", "#4f86a8", .12, .06)
    bahan("kacatua", "#2f4a63", .14, .05)
    bahan("perunggu", "#6b5138", .45, .08, logam=.35)
    for n, w in (("peron", "#cfccc4"), ("rel", "#6d6864"), ("keretahijau", "#7cc142"), ("keretajingga", "#f0762a"), ("kuningtoko", "#ffcf1f"), ("merahtoko", "#d8322f"), ("ungutoko", "#5b3a8c"), ("birutua", "#22406e"), ("naga", "#3f8f6a"), ("nagaperut", "#e7d59a"), ("rusa", "#e8955a")):
        bahan(n, w, .8, .06)


def neon(x, y, warna=(1, .7, .42), daya=520, z=5, maju=3):
    """lampu malam di depan titik (persen)"""
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - maju, z, daya, warna))


MERAH, BIRU, PINK, HANGAT, UNGU = (1, .3, .28), (.35, .62, 1), (1, .36, .62), (1, .7, .42), (.65, .4, 1)


def lebar_teks(teks, uk):
    return sum(.56 if ord(c) < 256 else 1.02 for c in teks) * uk


def tegak(g, x, y, z, teks, uk, latar, huruf):
    """papan samping: huruf disusun ke bawah, menonjol dari dinding"""
    h = len(teks) * uk * 1.12 + .7
    g.kotak("karet", x, y + .1, z - .15, uk + .9, .9, h + .3)
    g.kotak(latar, x, y, z, uk + .6, .9, h)
    for i, c in enumerate(teks):
        g.tulis(c, x, y - .5, z + h - .35 - uk * .56 - i * uk * 1.12, uk, huruf)


def papan(g, x, y, z, teks, uk, latar, huruf, w=None, tebal=.4):
    w = w or lebar_teks(teks, uk) + 1.2
    g.kotak("karet", x, y + .12, z - .12, w + .24, tebal, uk * 1.6 + .24)
    g.kotak(latar, x, y, z, w, tebal, uk * 1.6)
    g.tulis(teks, x, y - tebal / 2 - .06, z + uk * .8, uk, huruf)


def layar(g, x, y, z, w, h, jenis):
    """layar raksasa: gambar disusun dari bidang menyala"""
    g.kotak("karet", x, y, z - .3, w + .7, .5, h + .6)
    bidang = lambda m, titik, k: g.mesh(m, [(x + a * w / 2, y - .28 - k * .05, z + c * h) for a, c in titik], [tuple(range(len(titik)))])
    datar = lambda m, k: bidang(m, [(-1, 0), (1, 0), (1, 1), (-1, 1)], k)
    bulat = lambda m, a, c, r, k: g.mesh(m, [(x + a * w / 2 + math.cos(t) * r, y - .28 - k * .05, z + c * h + math.sin(t) * r) for t in np.linspace(0, 2 * math.pi, 25)[:-1]], [tuple(range(24))])
    if jenis == "fuji":
        datar("lmuda", 0), bidang("lsenja", [(-1, .55), (1, .55), (1, 1), (-1, 1)], 1), bulat("lmerah", .45, .68, h * .17, 2)
        bidang("lbiru", [(-1, .12), (-.2, .74), (.02, .74), (.85, .12)], 3), bidang("lputih", [(-.42, .57), (-.2, .74), (.02, .74), (.26, .56), (.1, .61), (-.04, .53), (-.2, .62), (-.32, .53)], 4)
        bidang("lgelap", [(-1, 0), (1, 0), (1, .2), (.4, .14), (-.2, .22), (-1, .16)], 5)
        g.tulis("日本へようこそ", x, y - .62, z + h * .1, h * .11, "lputih")
    elif jenis == "belajar":
        datar("lpink", 0)
        for i in range(5):   # berkas serong
            bidang("lkuning" if i % 2 else "lputih", [(-1 + i * .37, 0), (-.86 + i * .37, 0), (-.5 + i * .37, 1), (-.64 + i * .37, 1)], 1)
        g.kotak("lgelap", x, y - .4, z + h * .24, w * .82, .08, h * .52)
        g.tulis("日本語", x, y - .55, z + h * .5, h * .34, "lputih")
    else:   # gelombang musik
        datar("lgelap", 0)
        n = 14
        for i in range(n):
            t = .2 + .5 * abs(math.sin(i * 1.9 + 1))
            a = -1 + (i + .5) * 2 / n
            bidang(("lbiru", "lpink", "lhijau", "lkuning")[i % 4], [(a - .045, .1), (a + .045, .1), (a + .045, .1 + t), (a - .045, .1 + t)], 1)


def isi_atap(g, w, d, H):
    for a in np.arange(-w / 2 + 2.2, w / 2 - 1.6, 4.4):
        ac(g, a, d * .6, H + .2)
    if w > 11:
        g.tiang("logam", w / 2 - 2.6, d * .45, H + .2, 1, 1.9, n=14), g.tiang("biru", w / 2 - 2.6, d * .45, H + 2.1, 1.05, .3, .5, 14)


def gedung_kota(x, y, w, d, n, dinding, gaya="pita", nama=None, tegak_=(), atas=None, layar_=None, rak=False):
    """gedung toko bertingkat. nama = (teks, latar, huruf) di atas toko; tegak_ = [(sisi -1/1, teks, latar, huruf)]; atas = papan di atap; layar_ = (jenis, lantai awal, jumlah lantai)"""
    g = G(x, y)
    G0, H = 5.2, 5.2 + (n - 1) * LT + .5
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3)
    g.kotak(dinding, 0, d / 2, .3, w, d, H)
    kiri = 1.9 if any(s < 0 for s, *_ in tegak_) else 0
    kanan = 1.9 if any(s > 0 for s, *_ in tegak_) else 0
    W, cx = w - kiri - kanan - 1.2, (kiri - kanan) / 2
    # lantai dasar: etalase menyala
    g.kotak("terang", 0, -.02, .5, w - .8, .2, 3.4)
    for a in np.linspace(-w / 2 + .4, w / 2 - .4, max(3, round(w / 2.6))):
        g.kotak("logam", a, -.18, .3, .2, .2, 3.8)
    if rak:
        for a in np.arange(-w / 2 + 1.2, w / 2 - .8, .62):
            if abs(a) > 1.7:
                g.kotak(("tomat", "jingga", "hijautoko", "kuningcat", "biru", "sakura")[int(rng.integers(6))], a, -.22, .6, .46, .22, rng.uniform(.8, 2))
    for a in (-.75, .75):
        g.kotak("kaca", a, -.26, .35, 1.4, .12, 3.2)
    if nama:
        g.kotak(nama[1], 0, -.35, 3.9, w + .3, .9, 1.75), g.tulis(nama[0], 0, -.86, 4.78, min(1.35, (w - 1) / lebar_teks(nama[0], 1)), nama[2])
    tutup = range(layar_[1], layar_[1] + layar_[2]) if layar_ else ()
    for l in range(1, n):
        z = G0 + (l - 1) * LT + .7
        if gaya == "pita":
            g.kotak("kacatua", 0, d / 2, z, w + .08, d - 1, LT * .5)
        if l in tutup:
            continue
        if gaya == "kaca":
            g.kotak("kacabiru", cx, -.04, z - .4, W, .16, LT - .3)
            for a in np.linspace(-W / 2, W / 2, max(3, round(W / 1.9)) + 1):
                g.kotak("logam", cx + a, -.16, z - .4, .12, .14, LT - .1)
        m = max(2, round(W / 2.7))
        for j in range(m):
            a = cx - W / 2 + (j + .5) * W / m
            nyala = rng.random() < .38
            if gaya == "kotak":
                g.kotak("putih", a, -.04, z - .15, W / m - .5, .14, 2.1), g.kotak("terang" if nyala else "kaca", a, -.12, z, W / m - .8, .14, 1.8)
                g.kotak("putih", a, -.2, z, .1, .1, 1.8)
            elif nyala:
                g.kotak("terang", a, -.1, z + .05, W / m - .35, .16, LT * .5 - .1)
    atap_datar(g, w, d, H + .3)
    isi_atap(g, w, d, H + .3)
    if layar_:
        z = G0 + (layar_[1] - 1) * LT + .5
        layar(g, cx, -.45, z, W, layar_[2] * LT - .5, layar_[0])
    for s, teks, latar, huruf in tegak_:
        uk = min(1.5, (H - 7) / len(teks) / 1.12)
        tegak(g, s * (w / 2 - 1.15), -.75, 6.3 + max(0, (H - 7 - len(teks) * uk * 1.12) / 2), teks, uk, latar, huruf)
    if atas:
        uk = 2
        L = max(w * .72, lebar_teks(atas[0], uk) + 1.6)
        for a in (-L * .38, 0, L * .38):
            g.kotak("besi", a, 1.6, H + .3, .25, .25, 2.4)
        papan(g, 0, 1.2, H + 2, atas[0], uk, atas[1], atas[2], L)
    g.selesai()
    neon(x, y, HANGAT, 420, 4.5)
    return H


def zebra(t, p, q, lebar, rapat=1.5):
    """penyeberangan dari p ke q (persen): palang melintang arah jalan kaki"""
    P, Q = np.array(dunia(*p, 0)), np.array(dunia(*q, 0))
    L = np.linalg.norm(Q - P)
    u = (Q - P) / L
    n = np.array([-u[1], u[0]]) * lebar / 2
    ke = lambda v: persen((v[0], v[1], 0))
    for d in np.arange(.3, L - .7, rapat):
        a, c = P + u * d, P + u * (d + rapat * .52)
        t.poli("marka", [ke(a - n), ke(c - n), ke(c + n), ke(a + n)])


def gerbong(g, x0, L, y, z, garis, ujung=0):
    """satu gerbong komuter sejajar sumbu x lokal; ujung = sisi yang berkabin masinis"""
    x = x0 + L / 2
    g.kotak("besi", x, y, z, L - 1, 4, .8)
    g.kotak("logam", x, y, z + .7, L - .3, 5.2, 4.9)
    g.kotak("putih", x, y, z + 5.6, L - .8, 4.6, .3)
    for a in (-L * .25, L * .25):
        g.kotak("dakabu", x + a, y, z + 5.9, L * .22, 3, .5)
    for q in (0, 1):   # kedua sisi
        s = y - 2.6 if not q else y + 2.6
        g.kotak(garis, x, s, z + 1.7, L - .3, .12, .5), g.kotak(garis, x, s, z + 4.9, L - .3, .12, .45)
        for k in range(4):
            a = x0 + L * (k + .5) / 4
            g.kotak(garis, a, s, z + .9, 2, .16, 4), g.kotak("kaca", a, s, z + 2.6, 1.5, .24, 1.8)
            if k < 3:
                g.kotak("terang" if rng.random() < .5 else "kacatua", a + L / 8, s, z + 2.6, L / 4 - 2.7, .2, 1.8)
    if ujung:
        a = x + ujung * (L / 2 - .12)
        g.kotak(garis, a, y, z + .8, .2, 5, 1.5), g.kotak("karet", a, y, z + 2.4, .26, 4.6, 2.7), g.kotak("kaca", a + ujung * .06, y, z + 2.7, .26, 3.9, 1.9)
        for s in (-1.8, 1.8):
            g.kotak("nputih", a + ujung * .06, y + s, z + 1.3, .24, .7, .45)


def rel_layang(x0, x1, y, garis, z=6.6, mulai=.1, gerbong_=3, tegak_=False, ujung=-1, kelas="solid"):
    """jalur kereta layang. x0..x1 persen sepanjang sumbu x di garis y; tegak_ = membujur utara-selatan (x tetap = y, x0..x1 = persen-y)"""
    if tegak_:
        X = dunia(y, 50)[0]
        A, B = dunia(50, x1)[1], dunia(50, x0)[1]   # selatan -> utara
        g, L = G(*persen((X, (A + B) / 2, 0)), 90, kelas=kelas), B - A
    else:
        (A, Y), (B, _) = dunia(x0, y), dunia(x1, y)
        g, L = G(*persen(((A + B) / 2, Y, 0)), kelas=kelas), B - A
    if kelas == "occ":
        rakit.GRUP[g.id - 1][2] = 99   # selalu di atas orang yang lewat di bawahnya
    d = 8.4
    g.kotak("peron", 0, 0, z, L, d, 1.1), g.kotak("dakabu", 0, 0, z - .7, L, d - 2.4, .7)
    for s in (-1, 1):
        g.kotak("dakterang", 0, s * (d / 2 - .2), z + 1, L, .35, 1.3)
        g.kotak("rel", 0, s * 1.3, z + 1.1, L, .2, .25)
    for a in np.arange(-L / 2 + .6, L / 2, 1.3):
        g.kotak("gentercokelat", a, 0, z + 1.1, .5, 4, .12)
    for a in np.arange(-L / 2 + 2, L / 2, 13):
        for s in (-2.4, 2.4):
            g.kotak("dakabu", a, s, 0, 1.7, 1.5, z)
    p = 19
    for k in range(gerbong_):
        a = -L / 2 + L * mulai + k * p
        if a + p < L / 2:
            gerbong(g, a, p, 0, z + 1.2, garis, ujung if (k == 0) == (ujung < 0) and k in (0, gerbong_ - 1) else 0)
    for a in np.arange(-L / 2 + 6, L / 2, 22):   # tiang listrik kereta
        g.kotak("besi", a, d / 2 - .3, z + 1, .3, .3, 9), g.kotak("besi", a, 1.6, z + 9.4, .22, 5, .22)
    g.selesai()


def pintu_masuk(g, x, w, h=4.4):
    g.kotak("karet", x, -.05, .3, w + .6, .25, h + .4), g.kotak("terang", x, -.15, .4, w, .2, h)
    for a in np.linspace(-w / 2, w / 2, max(3, round(w / 2.2)) + 1):   # gerbang tiket terlihat di dalam
        g.kotak("logam", x + a, -.3, .3, .3, .3, h), g.kotak("hijautoko", x + a, -.35, .3, .55, .3, 1.5)


def pos_polisi(x, y):
    g = G(x, y, 0, 1, "occ", (3.1, 2.2))
    g.kotak("dakabu", 0, 2.5, 0, 8.4, 5.6, .3), g.kotak("dindingputih", 0, 2.5, .3, 7.6, 5, 5)
    g.kotak("terang", 0, -.05, .6, 5.4, .2, 3), g.kotak("birutua", 0, -.2, 4, 8, .6, 1.4), g.tulis("交番 KOBAN", 0, -.55, 4.7, 1, "nasi")
    for a in (-1.4, 1.4):
        g.kotak("logam", a, -.2, .4, .2, .2, 3.3)
    g.mesh("gentergelap", [(-4.4, -.8, 5.3), (4.4, -.8, 5.3), (4.4, 5.6, 5.3), (-4.4, 5.6, 5.3), (0, 2.4, 8)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)])
    g.gumpal("nmerah", 0, -.5, 6, .42, 1, 0, 8)
    g.selesai()


def anjing(x, y, s=1):
    """patung perunggu anjing setia, duduk menunggu di atas alas batu"""
    g = G(x, y, 0, s, "occ", (2.5 * s, 1.7 * s))
    g.kotak("batu", 0, 1.6, 0, 5.4, 4.2, .5), g.kotak("batumuda", 0, 1.6, .5, 4, 3, 2.7), g.kotak("dakterang", 0, 1.6, 3.2, 4.3, 3.3, .3)
    g.kotak("perunggu", 0, .05, 1.2, 2.8, .12, 1.2), g.tulis("ハチ公", 0, -.06, 1.8, .85, "emas")
    p = "perunggu"
    g.gumpal(p, .1, 2.2, 4.6, 1.05, .95, .02, 12), g.gumpal(p, 0, 1.7, 5.7, .85, 1.25, .02, 12)   # pinggul, dada
    for a in (-.42, .42):
        g.tabung(p, [(a, 1.15, 5.7), (a * 1.05, .95, 4.4), (a * 1.05, .85, 3.55)], [.36, .27, .25], 9), g.gumpal(p, a * 1.05, .62, 3.68, .3, .6, 0, 7)
        g.gumpal(p, a * 2.2, 1.7, 3.85, .55, .6, 0, 8)
    g.gumpal(p, 0, 1.35, 7.25, .82, .92, .01, 12), g.gumpal(p, 0, .6, 7, .4, .8, 0, 9), g.gumpal("karet", 0, .24, 7.12, .14, .8, 0, 6)   # kepala, moncong, hidung
    for a, miring in ((-.5, -.12), (.5, .3)):   # telinga: satu tegak, satu terkulai
        g.tabung(p, [(a, 1.45, 7.75), (a + miring, 1.35, 8.65 if a < 0 else 8.3)], [.33, .05], 7)
        g.gumpal("karet", a * .62, .62, 7.42, .1, 1, 0, 5)
    g.tabung(p, [(.3, 3.1, 4.2), (1.1, 3.1, 4.7), (1.1, 2.8, 5.5), (.6, 2.7, 5.6)], [.3, .32, .28, .14], 8)
    g.tabung("tomat", [(math.cos(k) * .72, 1.5 + math.sin(k) * .66, 6.5) for k in np.linspace(0, 2 * math.pi, 15)], .11, 6)
    g.selesai()


def lampu_lalin(x, y):
    g = G(x, y, 0, 1, "occ", (.4, .35))
    g.tiang("logam", 0, 0, 0, .2, 8.4), g.kotak("karet", 0, -.1, 7.8, 3.6, .6, 1.3)
    for a, c in ((-1.1, "nhijau"), (0, "kuningcat"), (1.1, "tomat")):
        cakram(g, c, a, -.42, 8.45, .43, .12, 14)
    g.kotak("karet", 0, -.25, 4.6, .95, .5, 1.7), g.kotak("nhijau", 0, -.52, 4.75, .6, .08, .6), g.kotak("tomat", 0, -.52, 5.55, .6, .08, .6)
    g.selesai()


def gapura(x, y, teks, m, huruf, s=1, besar=False):
    """gerbang jalan perbelanjaan; lorong di tengahnya terbuka. besar = gerbang merah Kabukicho bertabur lampu"""
    w, h = (18, 8.6) if besar else (12, 7)
    p = w / 2 * s / 1.6
    g = G(x, y, 0, s, "occ", {"tiang": [(x - p, y), (x + p, y)], "r": (.9 * s, 1.0 * s)})
    for a in (-w / 2, w / 2):
        g.kotak("batumuda", a, 0, 0, 1.9, 1.7, .7), g.kotak(m, a, 0, .7, 1.2, 1.1, h)
        for z in np.arange(1.2, h, .9):
            g.gumpal("nputih", a, -.62, z, .17, 1, 0, 5)
    if besar:
        P = [(a, 0, h + 3.4 - 1.7 * (a / (w / 2)) ** 2) for a in np.linspace(-w / 2, w / 2, 19)]
        g.mesh(m, [(a, q, z) for q in (-.55, .55) for a, _, z in P] + [(a, q, h - 1.2) for q in (-.55, .55) for a, _, z in P],
               [(i, i + 1, i + 39, i + 38) for i in range(18)] + [(i + 19, i + 20, i + 58, i + 57) for i in range(18)] + [(i, i + 1, i + 20, i + 19) for i in range(18)] + [(i + 38, i + 39, i + 58, i + 57) for i in range(18)])
        g.tabung("nmerah", [(a, -.6, z + .1) for a, _, z in P], .22, 7)
        for a, _, z in P:
            g.gumpal("nputih", a, -.7, z - .5, .2, 1, 0, 5), g.gumpal("nputih", a, -.7, h - .85, .2, 1, 0, 5)
        g.tulis(teks, 0, -.7, h + .75, 2.05, huruf)
    else:
        g.kotak(m, 0, 0, h - .4, w + 1.4, 1, 2.6), g.kotak("tanda", 0, -.55, h - .1, w + .6, .1, 2), g.tulis(teks, 0, -.68, h + .9, 1.55, huruf)
        g.tabung("nkuning", [(a, 0, h + 2.4 + 1.2 * (1 - (a / (w / 2)) ** 2)) for a in np.linspace(-w / 2, w / 2, 13)], .22, 7)
    g.selesai()
    neon(x, y, MERAH if besar else HANGAT, 1300 if besar else 700, h - 1, 3)


def taksi(x, y, yaw=0, warna="kuningcat", s=.72):
    kota.mobil(x, y, warna, yaw, s)


# ---------------------------------------------------------------- Shibuya: susunan asli (data (c) OpenStreetMap contributors)
# meter dari pusat data (x timur, y utara) -> persen gambar; perempatan dibesarkan seperti peta wisata, utara tetap di atas
_XM, _XP = (-700, -260, -200, -130, -69, -54, -47, -27, -23, 0, 25, 60, 115, 170, 600), (-68, -8, 4, 14, 22, 36.5, 43, 61, 65, 72, 76, 83, 93, 103, 180)
_YM, _YP = (-500, -220, -105, -45, -27, 6, 12, 22, 35, 38, 65, 100, 180, 300, 420, 700), (150, 116, 103, 92, 86, 75.5, 70, 58, 43, 41, 33, 27, 17, 7, -4, -34)


def nyata(x, y):
    return float(np.interp(x, _XM, _XP)), float(np.interp(y, _YM, _YP))


# sudut penyeberangan scramble (meter, dari garis penyeberangan OSM): barat laut QFRONT, timur laut MAGNET, tenggara Hachiko, barat daya
SUDUT = {"bl": (-54, 35), "tl": (-23, 38), "tg": (-27, 6), "bd": (-69, 12)}


def jalan_asli(t):
    """jalan raya dan gang dari data OSM; terowongan dan jembatan penyeberangan dilewati"""
    raya = {"primary": (7.4, 5.4), "secondary": (6.4, 4.6), "tertiary": (11, 8.8)}
    gang = ("unclassified", "residential", "pedestrian", "living_street")
    ada = [o for o in osm.muat("shibuya") if len(o.get("garis", [])) > 1 and "highway" in o["t"] and not o["t"].get("tunnel") and not o["t"].get("bridge") and "building" not in o["t"]]
    ada = [(o["t"], [nyata(*p) for p in o["garis"]]) for o in ada if any(-330 < x < 210 and -190 < y < 400 for x, y in o["garis"])]
    for tag, q in ada:
        if tag["highway"] in gang and "area" not in tag and q[0] != q[-1]:
            t.jalan("trotoar", q, 2.6 if "センター街" in tag.get("name", "") else 1.7)
    for lebar, jenis in ((0, "ubin"), (1, "aspal")):
        for tag, q in ada:
            if tag["highway"] in raya:
                t.jalan(jenis, q, raya[tag["highway"]][lebar])
    for tag, q in ada:
        if "センター街" in tag.get("name", ""):   # Center-gai: jalan pejalan kaki berubin terang
            t.jalan("ubin", q, 3.6)
    for tag, q in ada:
        if tag["highway"] in raya:
            garis_putus(t, [p for p in q if not (18 < p[0] < 70 and 36 < p[1] < 80)] or q[:1])


def menara_109(x, y, s=1):
    """Shibuya 109: menara silinder aluminium di percabangan Dogenzaka dan Bunkamura-dori, sayap gedung di belakangnya"""
    g = G(x, y, 0, s)
    r, H = 6.6, 29
    g.kotak("dakabu", -4.5, r + 5, 0, 15, 10, .3), g.kotak("dindingputih", -4.5, r + 5, .3, 14.4, 9.4, 21)
    for z in np.arange(5.5, 20, 3.4):
        g.kotak("kacatua", -4.5, r + .2, z, 13.6, .3, 1.5)
    g.tiang("dakabu", 0, r, 0, r + .5, .35, n=40), g.tiang("terang", 0, r, .35, r - .1, 4, n=40)
    for k in range(18):
        a = k / 18 * 2 * math.pi
        g.tiang("logam", math.cos(a) * r, r + math.sin(a) * r, .3, .18, 4.2, n=6)
    g.tiang("karet", 0, r, 4.3, r + .45, 1.5, n=40)
    g.tiang("logam", 0, r, 5.8, r, H - 5.8, n=48)
    for z in np.arange(7.2, H - 8, 1.5):
        g.tiang("dakterang", 0, r, z, r + .08, .14, n=48)
    g.kotak("karet", 0, -.2, 7.4, 5.2, .5, 10.6), g.kotak("lpink", 0, -.4, 7.7, 4.7, .4, 10)   # iklan tegak raksasa
    for i, c in enumerate("新春服"):
        g.tulis(c, 0, -.72, 15.6 - i * 3.2, 2.7, "nputih")
    g.tiang("putih", 0, r, H - 8, r + .25, 6.4, n=48)
    g.tiang("merahtoko", 0, r, H - 8.2, r + .4, .35, n=48), g.tiang("merahtoko", 0, r, H - 1.8, r + .4, .35, n=48)
    for i, c in enumerate("109"):   # angka besar mengikuti lengkungan
        a = (i - 1) * .5
        h = G(x, y)
        rakit.GRUP.pop()
        h.id, h.M = g.id, g.M @ rakit.Matrix.Translation((math.sin(a) * (r + .55), r - math.cos(a) * (r + .55), 0)) @ rakit.Matrix.Rotation(a, 4, "Z")
        h.tulis(c, 0, 0, H - 4.8, 5.4, "merahtoko", gemuk=.05)
    g.kotak("karet", 0, -.5, 4.5, 8.4, .6, 1.3), g.tulis("SHIBUYA 109", 0, -.85, 5.15, 1.15, "nputih")
    g.tiang("dakabu", 0, r, H, r - .1, .5, n=48), g.tiang("putih", 0, r, H + .5, r * .5, 1.6, n=24)
    g.selesai()
    neon(x, y, PINK, 1300, 9, 5)


def qfront(x, y, s=1):
    """QFRONT: muka kaca dengan layar raksasa menghadap penyeberangan (SHIBUYA TSUTAYA, kafe dan buku)"""
    g = G(x, y, 0, s)
    w, d, H = 18.5, 10, 25
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("kacatua", 0, d / 2, .3, w, d, H)
    for z in np.arange(5.4, H, 3.4):
        g.kotak("dakterang", 0, d / 2, z, w + .3, d + .3, .25)
    for a in np.linspace(-w / 2, w / 2, 9):
        g.kotak("logam", a, -.12, 5.4, .14, .16, H - 5.2)
    g.kotak("terang", 0, -.05, .4, w - .8, .2, 3.7), g.kotak("birutua", 0, -.35, 4, w + .4, .9, 1.7), g.tulis("SHIBUYA TSUTAYA", 0, -.86, 4.85, 1.35, "nasi")
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 8):
        g.kotak("logam", a, -.2, .3, .2, .2, 3.8)
    layar(g, 0, -.6, 7.4, 16.6, 13.6, "fuji")
    g.kotak("karet", 0, -.5, 22, w + .3, .5, 3), g.tulis("QFRONT", 0, -.82, 23.5, 2.5, "nputih")
    atap_datar(g, w, d, H + .3), isi_atap(g, w, d, H + .3)
    g.selesai()
    neon(x, y, BIRU, 1500, 10, 6), neon(x - 4, y, HANGAT, 420, 4.5), neon(x + 4, y, HANGAT, 420, 4.5)


def magnet(x, y, s=1):
    """MAGNET: gedung di sudut timur laut perempatan, layar di muka dan teras pandang di atap"""
    g = G(x, y, 0, s)
    w, d, H = 11.5, 9, 17
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("dindingputih", 0, d / 2, .3, w, d, H)
    g.kotak("terang", 0, -.05, .4, w - .8, .2, 3.4), g.kotak("karet", 0, -.35, 3.9, w + .3, .9, 1.9), g.tulis("MAGNET", 0, -.86, 4.85, 1.6, "nputih")
    layar(g, 0, -.5, 7, 10, 8.4, "musik")
    atap_datar(g, w, d, H + .3)
    for a in np.linspace(-w / 2, w / 2, 9):   # pagar teras pandang
        g.kotak("logam", a, .1, H + .3, .15, .15, 2)
    g.kotak("kacabening", 0, .1, H + .9, w, .08, 1.2), g.kotak("logam", 0, .1, H + 2.3, w, .2, .18)
    g.selesai()
    neon(x, y, UNGU, 800, 7, 5)


def scramble_square(x, y):
    """Shibuya Scramble Square: menara kaca tertinggi; di atapnya dek pandang terbuka Shibuya Sky berpagar kaca"""
    g = G(x, y)
    w, d, H = 14.5, 11, 45
    g.kotak("dakabu", 0, d / 2, 0, w + 3.5, d + 1, .3)
    g.kotak("dindingputih", 0, d / 2, .3, w + 2.6, d + .4, 9)   # podium
    for z in (2.8, 5.8):
        g.kotak("kacabiru", 0, -.24, z, w + 1.6, .2, 2)
    g.kotak("terang", 0, -.3, .4, 8, .2, 2.2)
    g.kotak("kacatua", 0, d / 2, 9.3, w, d, H - 9.3)
    for z in np.arange(10, H - 1, 2.5):
        g.kotak("kacabiru", 0, d / 2, z, w + .2, d + .2, 1.5)
        for a in np.linspace(-w / 2 + 1.4, w / 2 - 1.4, 5):
            if rng.random() < .3:
                g.kotak("terang", a, -.06, z + .1, 2.1, .16, 1.3)
    for a in np.linspace(-w / 2, w / 2, 7):
        g.kotak("logam", a, -.16, 9.3, .2, .25, H - 9.3)
    for s in (-1, 1):   # sirip putih di kedua sudut
        g.kotak("putih", s * (w / 2), -.1, 9.3, .9, .7, H - 9.3)
    g.kotak("birutua", 0, -.35, 7.4, w + .8, .6, 2), g.tulis("SCRAMBLE SQUARE", 0, -.72, 8.4, 1.35, "nputih")
    g.kotak("birutua", 0, -.35, H - 4.4, w + .4, .6, 3), g.tulis("SHIBUYA SKY", 0, -.72, H - 2.9, 2.1, "nputih")
    g.kotak("putih", 0, d / 2, H, w + .6, d + .6, .6), g.kotak("peron", 0, d / 2, H + .6, w - .4, d - .4, .15)
    for p, q, l, t in ((0, -.1, w + .4, .12), (0, d + .1, w + .4, .12), (-w / 2 - .1, d / 2, .12, d), (w / 2 + .1, d / 2, .12, d)):
        g.kotak("kacabening", p, q, H + .6, l, t, 2.6), g.kotak("logam", p, q, H + 3.2, l + .1, t + .12, .18)
    g.kotak("daunm", -3.5, d * .6, H + .75, 5, 4.4, .12)
    cakram(g, "nkuning", 4.2, d * .55, H + 1.1, .2)
    g.tiang("putih", 4, d * .55, H + .7, 2.2, .14, n=24), g.tiang("nmerah", 4, d * .55, H + .85, 1.6, .06, n=24)   # lingkaran helipad
    for a, c, m in ((-1, 2.4, "tomat"), (1.2, 1.5, "biru"), (-5.4, 1.8, "kuningcat")):   # pengunjung di dek
        g.tiang(m, a, c, H + .75, .34, 1.1, .22, 8), g.gumpal("salem", a, c, H + 2.2, .34, 1, 0, 6)
    g.selesai()
    neon(x, y, BIRU, 1200, 8, 5), neon(x, y, HANGAT, 500, 3.5)


def miyashita_park(x, y, w=12.5, d=44):
    """Miyashita Park: gedung toko memanjang utara-selatan, atapnya taman dengan lengkung-lengkung kanopi baja"""
    g = G(x, y)
    H = 8.6
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("dindingabu", 0, d / 2, .3, w, d, H)
    g.kotak("terang", 0, -.05, .4, w - 1, .2, 3), g.kotak("putih", 0, d / 2, 3.9, w + .8, d + .8, .45)
    g.kotak("karet", 0, -.5, 5.1, w + .2, .5, 2.6), g.tulis("MIYASHITA PARK", 0, -.82, 6.4, 1.38, "nputih")
    for z in (1.2, 5.6):
        for a in np.arange(2.5, d - 1.5, 3.6):
            for s in (-1, 1):
                g.kotak("terang" if rng.random() < .35 else "kacatua", s * w / 2, a, z, .25, 2.6, 2.2)
    g.kotak("daunm", 0, d / 2, H + .3, w - .6, d - .6, .2), g.kotak("peron", 0, d / 2, H + .5, 3, d - 1, .08)
    for s in (-1, 1):
        g.kotak("putih", s * (w / 2 - .1), d / 2, H + .3, .3, d, 1.1)
    for a in np.arange(3, d, 6.4):   # lengkung kanopi
        P = [(math.cos(k) * (w / 2 - .2), a, H + .5 + math.sin(k) * 5.2) for k in np.linspace(0, math.pi, 17)]
        g.tabung("putih", P, .22, 6)
    for k in (.6, math.pi / 2, math.pi - .6):
        g.tabung("logam", [(math.cos(k) * (w / 2 - .2), a, H + .5 + math.sin(k) * 5.2) for a in (3, 3 + 6.4 * int((d - 3) / 6.4))], .1, 5)
    for i, a in enumerate(np.arange(6, d - 2, 6.4)):
        s = -1 if i % 2 else 1
        g.tiang("batang", s * 3.6, a, H + .4, .2, 1.4), g.gumpal("sakura" if rakit.MUSIM in ("", "semi") else "momiji" if rakit.MUSIM == "gugur" else "daun", s * 3.6, a, H + 2.5, 1.35, .85, .2, 8)
        g.kotak("kayumuda", -s * 3.4, a, H + .5, 2.4, .8, .6)
    g.selesai()
    neon(x, y, HANGAT, 700, 4.5)


def pejalan(titik, sebar=1.6):
    """kerumunan pejalan kaki kecil di sekitar titik-titik (persen); hiasan, tidak menghalangi"""
    g = G(50, 50, kelas="hias")
    O = np.array(dunia(50, 50))
    for x, y in titik:
        a, c = np.array(dunia(x, y)) - O + rng.uniform(-sebar, sebar, 2) * .5
        baju = ("tomat", "biru", "kuningcat", "hijautoko", "nasi", "magenta", "karet", "jingga")[int(rng.integers(8))]
        for q in (-.24, .24):
            g.tiang("karet", a + q, c, 0, .17, 1, n=6)
        g.tiang(baju, a, c, .9, .55, 1.45, .36, 8), g.gumpal("salem", a, c, 2.85, .48, 1, 0, 6), g.gumpal("karet" if rng.random() < .6 else "gentercokelat", a, c + .1, 3.08, .46, .75, 0, 6)
        if rng.random() < .18:   # payung
            g.tiang("logam", a + .4, c, 1.8, .05, 2.2, n=5), g.tiang(("tomat", "biru", "nasi")[int(rng.integers(3))], a + .4, c, 3.9, 1.35, .5, .05, 10)
    g.selesai()


def shibuya():
    kota.SKALA = 1.0
    bahan_neon()
    t = Tanah("beton")
    jalan_asli(t)
    S = {k: np.array(nyata(*v)) for k, v in SUDUT.items()}   # bl (36.5,43) tl (65,41) tg (61,75.5) bd (22,70)
    t.poli("trotoar", [(63, 73), (88, 73), (88, 101), (52, 101), (55, 86)])   # alun-alun Hachiko
    tengah = np.mean(list(S.values()), 0)
    t.poli("trotoar", [tuple(tengah + (S[k] - tengah) * 1.34) for k in ("bl", "tl", "tg", "bd")])
    t.poli("aspal", [tuple(tengah + (S[k] - tengah) * 1.2) for k in ("bl", "tl", "tg", "bd")])
    # empat sisi + satu garis serong (dari Center-gai ke Hachiko), palang tebal
    for a, c, k in (("bl", "tl", .11), ("tl", "tg", .11), ("tg", "bd", .11), ("bd", "bl", .11), ("bl", "tg", .09)):
        P, Q = S[a], S[c]
        zebra(t, tuple(P + (Q - P) * k), tuple(Q - (Q - P) * k), 9.6, 3)
    t.poli("kuning", [(67, 98.4), (83, 98.4), (83, 99.3), (67, 99.3)])
    t.bangun(0)

    # gedung berlayar memagari perempatan
    qfront(35.4, 35.6, 1.16)
    magnet(64.4, 34.4, 1.16)
    menara_109(10.6, 60, 1.1)
    gedung_kota(11.4, 99, 14, 8, 4, "dindinggelap", "kaca", ("渋谷駅前ビル", "birutua", "nputih"), layar_=("belajar", 2, 2))
    neon(11.4, 99, PINK, 900, 8, 5)
    # Center-gai: gerbang + toko
    gapura(25.6, 38.4, "センター街", "biru", "merahtoko", .72)
    gedung_kota(23.2, 52.6, 8.6, 6, 2, "bata", "kotak", ("らーめん", "merahtoko", "nputih"))
    gedung_kota(15, 17.6, 9.6, 6, 2, "dindinggelap", "pita", ("ゲームセンター", "ungutoko", "nkuning"))
    neon(30, 34, PINK, 500, 6, 0), neon(19, 32, BIRU, 500, 6, 0)
    # utara: Seibu, Tower Records di ujung jalan
    gedung_kota(23, 18.6, 14, 8, 3, "dindingputih", "kotak", ("SEIBU 西武渋谷店", "birutua", "nputih"))
    gedung_kota(50.4, 11.6, 13, 8, 2, "kuningtoko", "pita", ("TOWER RECORDS", "merahtoko", "nkuning"))
    gedung_kota(2.6, 17, 9, 8, 3, "dindingabu", "pita", ("楽器", "gelapkayu", "nkuning"))
    # timur laut
    miyashita_park(86, 33, 11.5, 38)
    gedung_kota(96.8, 17.4, 9, 8, 3, "krempucat", "kaca", ("まんが喫茶", "birutua", "nkuning"))
    # rel Yamanote di atas jalan layang: masuk Stasiun Shibuya dari utara (orang lewat di bawahnya)
    rel_layang(-6, 84, 74.6, "keretahijau", mulai=.08, gerbong_=3, tegak_=True, kelas="occ")
    # Stasiun Shibuya, pintu Hachiko
    g = G(75.8, 97)
    w, d = 18, 10
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("dindingputih", 0, d / 2, .3, w, d, 10)
    g.kotak("kacabiru", 0, -.05, 7.2, w - 1.6, .2, 2.4)
    for a in np.linspace(-w / 2 + .8, w / 2 - .8, 11):
        g.kotak("logam", a, -.18, 7.2, .16, .16, 2.4)
    g.kotak("keretahijau", 0, -.3, 6.7, w + .3, .7, .45), g.kotak("tanda", 0, -.3, 4.4, w + .3, .8, 2.3)
    g.tulis("JR 渋谷駅", -3.9, -.76, 5.5, 1.65, "hijautoko"), g.tulis("ハチ公口", 4.6, -.76, 5.5, 1.35, "karet")
    pintu_masuk(g, 0, 9.6, 3.6), g.kotak("dakterang", 0, -1.3, 4, 12, 2.6, .35)
    for a in (-7.2, 7.2):
        g.kotak("terang", a, -.05, .8, 3.2, .2, 2.9)
    atap_datar(g, w, d, 10.3)
    for a in (-5.8, 0, 5.8):
        ac(g, a, 5.6, 10.6)
    g.selesai()
    neon(75.8, 97, HANGAT, 1100, 4.6), neon(70.4, 97, HANGAT, 500, 4.4), neon(81.2, 97, HANGAT, 500, 4.4)
    scramble_square(89.8, 96)
    # alun-alun Hachiko
    g = G(63.6, 88.6, kelas="lantai")
    g.tiang("batumuda", 0, 1.2, 0, 6.2, .12, n=32), g.tiang("siar", 0, 1.2, .02, 5.3, .14, n=32)
    g.selesai()
    anjing(63.6, 88.6, 1.5)
    X, Y = dunia(63.6, 91)
    rakit.LAMPU.append((X + 3, Y - 4, 9, 1100, HANGAT))
    pos_polisi(71.6, 70.4)
    # sisi barat: depan stasiun dan Mark City
    gedung_kota(2.6, 82, 10, 8, 3, "salem", "kotak", ("牛丼", "noranye", "nputih"))
    kota.halte(31, 96.6, .82, tujuan="千駄木・新宿")
    # kerumunan di penyeberangan dan di sudut-sudut jalan
    jalan_kaki = []
    for a, c, n in (("bl", "tl", 7), ("tl", "tg", 8), ("tg", "bd", 10), ("bd", "bl", 8), ("bl", "tg", 11)):
        jalan_kaki += [tuple(S[a] + (S[c] - S[a]) * k) for k in rng.uniform(.14, .86, n)]
    pejalan(jalan_kaki, 5)
    pejalan([(30, 42), (31.6, 41), (33, 43), (68.4, 42), (70, 44), (69, 40), (17, 70.6), (18.6, 72), (16, 73.4), (57, 81), (60, 82.6), (73, 79), (75.4, 78), (58, 91), (72, 92), (44, 37), (55, 36.6), (46.6, 33)], 2)
    for x, y, m, s in ((57.6, 96.4, "sakura", .68), (73, 84, "ginkgo", .62), (2, 68, "sakura", .6), (89.6, 52, "ginkgo", .6), (96.6, 60, "sakura", .58), (70, 30, "ginkgo", .46),
                       (93.4, 18, "ginkgo", .6), (93, 5, "sakura", .56), (38, 10, "ginkgo", .5), (63, 8, "sakura", .46), (2, 34, "sakura", .58), (18, 103, "ginkgo", .6), (22.6, 82, "ginkgo", .64)):
        b.pohon(x, y, pohon_musim(m), s)
    for x, y in ((59, 94.6), (72.6, 88), (43, 88)):
        b.bangku(x, y)
    for k, dx, dy in (("bl", -4.6, -.4), ("tl", 4.6, -.4), ("tg", 4.6, 2.6), ("bd", -4.8, 2.4)):
        lampu_lalin(S[k][0] + dx, S[k][1] + dy)
    taksi(8, 70, -6, "tomat"), taksi(87, 59, 0, "putih"), taksi(46.6, 91, 82, "kuningcat"), taksi(50.6, 24, 90, "biru")
    kota.SKALA = .72
    for x, y, c in ((22, 90, "tomat"), (43.6, 83, "biru"), (94, 38, "hijautoko")):
        kota.mesin_minum(x, y, c)
    for x, y, c in ((19.4, 84, "biru"), (17.6, 50, "tomat")):
        kota.sepeda(x, y, c)
    kota.SKALA = 1.0
    kota.papan_lipat(28, 55, ("らーめん", "850円"), True), kota.papan_lipat(71, 93.4, ("待合せ",))
    b.nobori(18, 42, "#c8402f", "セール"), b.nobori(2.6, 45, "#2f67a8", "古着")
    kota.bak_bunga(60.6, 78.6), kota.bak_bunga(56, 90)
    lampu_taman(((57, 86), (74, 80), (45, 85), (20, 78), (2, 96), (88, 66), (72, 52), (30, 24), (44, 24), (58, 22), (80, 40), (93, 28), (18, 34)))


def menara_kembar(x, y):
    """kantor pemerintah kota: dua menara di atas badan gedung"""
    g = G(x, y)
    g.kotak("dakabu", 0, 5, 0, 23, 10.6, .3), g.kotak("dindingabu", 0, 5, .3, 22, 10, 12)
    for z in np.arange(1.2, 12, 1.6):
        g.kotak("kacatua", 0, -.03, z, 21, .16, .85)
    for a in np.linspace(-11, 11, 17):
        g.kotak("dakterang", a, -.12, .3, .4, .22, 12)
    g.kotak("terang", 0, -.2, .4, 6, .2, 3.4), g.kotak("dakterang", 0, -1, 3.9, 8, 2.2, .4)
    for s in (-1, 1):
        a = s * 7
        g.kotak("dindingabu", a, 5, 12, 7, 7.4, 13)
        for z in np.arange(12.6, 25, 1.45):
            g.kotak("kacatua", a, 1.26, z, 6.2, .16, .75)
        for q in (-3.3, -1.1, 1.1, 3.3):
            g.kotak("dakterang", a + q, 1.16, 12, .4, .24, 13)
        g.kotak("dakterang", a, 5, 25, 7.5, 7.9, .5), g.kotak("terang", a, 5, 25.5, 6.4, 6.8, 1.4), g.kotak("dindingabu", a, 5, 26.9, 6, 6.4, 1.6)
        g.tiang("dindingabu", a, 5, 28.5, 2.4, 1.4, 1.7, 8), g.tiang("putih", a, 5, 29.9, .14, 3, .05), g.gumpal("nmerah", a, 5, 33, .22, 1, 0, 5)
    g.kotak("dindingabu", 0, 5, 12, 7.2, 6, 4), g.kotak("kacatua", 0, 1.95, 13, 5.6, .16, 2)
    g.selesai()
    neon(x, y, HANGAT, 700, 5)


def menara_kepompong(x, y):
    """menara kaca lonjong berjalin pita putih"""
    g = G(x, y)
    R, H, n = 5.6, 38, 40
    r = lambda z: R * (.8 + .2 * math.sin(math.pi * min(1, z / H * 1.25))) * max(.12, 1 - max(0, (z / H - .62) / .38) ** 2.2)
    zs = np.linspace(0, H, 31)
    v = [(math.cos(2 * math.pi * k / n) * r(z), R + math.sin(2 * math.pi * k / n) * r(z), z) for z in zs for k in range(n)]
    g.mesh("kacatua", v, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(30) for k in range(n)] + [tuple(range(30 * n, 31 * n))])
    for arah in (-1, 1):
        for k in range(12):
            a0 = k * math.pi / 6
            P = [(math.cos(a0 + arah * z * .075) * (r(z) + .06), R + math.sin(a0 + arah * z * .075) * (r(z) + .06), z) for z in np.linspace(0, H, 34)]
            g.tabung("nasi", P, .2, 5)
    for z in np.arange(3, 28, 3.2):
        g.tiang("kacabiru", 0, R, z, r(z) + .05, .5, n=40)
    g.tiang("dakabu", 0, R, 0, R + 1, .4, n=32), g.kotak("terang", 0, .6, .4, 4.4, .6, 3.2)
    g.selesai()
    neon(x, y, BIRU, 600, 5)


def kucing_layar(x, y):
    """gedung sudut dengan layar lengkung: kucing belang raksasa mengintip keluar"""
    g = G(x, y)
    w, d, H = 19, 10, 23
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("dindingputih", 0, d / 2 + 1.6, .3, w, d - 3.2, H)
    g.kotak("dindingputih", 0, d / 2, .3, w, d, 8.6)
    g.kotak("terang", 0, -.05, .4, w - 1, .2, 3.4), g.kotak("birutua", 0, -.35, 4, w + .3, .9, 1.7), g.tulis("めがね・時計", 0, -.86, 4.85, 1.3, "nputih")
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 8):
        g.kotak("logam", a, -.2, .3, .2, .2, 3.6)
    for a in np.linspace(-7.4, 7.4, 6):
        g.kotak("kacatua", a, -.05, 6.3, 2.2, .16, 1.7)
    g.kotak("karet", 0, 1.5, 8.9, w - .6, 3, .3)   # bibir panggung layar
    g.kotak("lbiru", 0, 3, 9.2, w - 1.4, .2, 12.4), g.kotak("lputih", 0, 2.86, 9.2, w - 1.4, .1, 3.4)
    for a in (-1, 1):
        g.kotak("putih", a * (w / 2 - .5), 1.6, 8.9, .8, 3.2, 13), g.kotak("nbiru", a * (w / 2 - .5), -.05, 8.9, .3, .1, 13)
    g.kotak("putih", 0, 1.6, 21.7, w - .2, 3.2, 1), g.kotak("nbiru", 0, -.05, 22, w - .6, .1, .3)
    p, j = "nasi", "rusa"   # tubuh putih, belang jingga + hitam
    g.gumpal(p, 2.6, 1.3, 11.9, 3.5, .82, .02, 16), g.gumpal(j, 3.9, 1.1, 13, 2.5, .8, .02, 14), g.gumpal("karet", 5.3, 1.2, 11.9, 1.5, .85, .02, 12)
    g.gumpal(p, -3, .2, 14.3, 2.75, .88, .01, 18), g.gumpal(j, -4.2, .15, 15.4, 1.6, .85, .01, 12), g.gumpal("karet", -1.7, .15, 15.5, 1.5, .8, .01, 12)
    for a, m in ((-4.8, j), (-1.2, "karet")):
        g.tabung(m, [(a, .2, 15.9), (a + (.25 if a > -3 else -.25), .1, 18.1)], [1, .1], 8), g.tabung("lpink", [(a, -.55, 16.1), (a + (.2 if a > -3 else -.2), -.35, 17.4)], [.5, .06], 6)
    for a in (-4.1, -1.9):
        g.gumpal("lkuning", a, -2.2, 14.6, .52, 1.1, 0, 10), g.gumpal("karet", a, -2.68, 14.6, .2, 1.9, 0, 8), g.gumpal("lputih", a + .15, -2.84, 14.9, .09, 1, 0, 5)
    g.gumpal(p, -3.45, -2.25, 13.4, .72, .75, 0, 9), g.gumpal(p, -2.55, -2.25, 13.4, .72, .75, 0, 9), g.gumpal("lpink", -3, -2.85, 13.85, .24, .7, 0, 7)
    for s in (-1, 1):
        for q in (-.12, .12, .36):
            g.tabung("karet", [(-3 + s * 1.1, -2.6, 13.45 + q * .6), (-3 + s * 3, -2.4, 13.45 + q * 2)], .04, 4)
    for a in (-4.9, -1.2):   # dua kaki depan menjulur keluar layar
        g.tabung(p, [(a, .8, 11.4), (a, -.9, 10), (a, -1.5, 8.9)], [.95, .85, .8], 10), g.gumpal(p, a, -1.7, 8.4, 1, .75, 0, 10)
        for q in (-.35, 0, .35):
            g.gumpal("lpink", a + q, -2.6, 8.35, .13, 1, 0, 5)
    g.tabung("karet", [(6, 1, 11), (7.6, .4, 10.4), (8, -.4, 11.9), (7.4, -.6, 13.4)], [.55, .5, .45, .3], 9)
    atap_datar(g, w, d, H + .3), isi_atap(g, w, d, H + .3)
    g.selesai()
    neon(x, y, BIRU, 1500, 11, 7), neon(x, y, HANGAT, 500, 4.5)


def hotel_naga(x, y):
    """hotel bioskop di ujung jalan; naga raksasa mengintip dari atapnya"""
    g = G(x, y)
    w, d, H = 21, 10, 19
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("dindingabu", 0, d / 2, .3, w, d, H)
    g.kotak("terang", 0, -.05, .4, w - 1.4, .2, 3.6), g.kotak("nmerah", 0, -.6, 4.2, w + .3, 1.5, .4), g.kotak("tanda", 0, -.5, 4.6, w, 1.2, 1.9), g.tulis("映画館 SHIROSE CINEMA", 0, -1.18, 5.55, 1.25, "merahtoko")
    for a in np.linspace(-w / 2 + .8, w / 2 - .8, 9):
        g.kotak("logam", a, -.2, .3, .2, .2, 3.8)
    for i, m in enumerate(("lpink", "lbiru", "lkuning", "lhijau")):   # poster film
        a = -7.5 + i * 5
        g.kotak("karet", a, -.1, 7.3, 3.7, .24, 4.9), g.kotak(m, a, -.24, 7.5, 3.3, .1, 4.5), g.gumpal("lputih", a, -.3, 10.2, .85, 1, .02, 9), g.kotak("lgelap", a, -.34, 7.9, 2.6, .1, .8)
    for z in (13.4, 16.3):
        for a in np.linspace(-8.8, 8.8, 9):
            g.kotak("terang" if rng.random() < .5 else "kaca", a, -.06, z, 1.4, .16, 1.7)
    atap_datar(g, w, d, H + .3)
    k, q = "naga", "nagaperut"
    Z = H + 1
    g.tabung(k, [(0, 7, Z - 2), (0, 5.6, Z + 1.6), (0, 3.6, Z + 3.4)], [3.4, 3, 2.5], 14)
    g.gumpal(k, 0, 2.2, Z + 4, 2.9, .86, .03, 16), g.gumpal(k, 0, -.6, Z + 3.1, 2.05, .62, .02, 14), g.gumpal(q, 0, -.5, Z + 1.9, 1.75, .4, .02, 12)   # tengkorak, moncong, rahang
    for s in (-1, 1):
        g.gumpal(k, s * 1.5, .3, Z + 5.4, .95, .8, .02, 10), g.gumpal("nkuning", s * 1.55, -.42, Z + 5.35, .58, .95, 0, 10), g.gumpal("karet", s * 1.5, -.95, Z + 5.35, .2, 2, 0, 7)
        g.gumpal("karet", s * .7, -2.45, Z + 3.7, .24, .7, 0, 6)
        g.tabung(q, [(s * 1.6, 2.6, Z + 6), (s * 2.7, 3.2, Z + 7.6), (s * 2.7, 3.4, Z + 9.2)], [.55, .38, .06], 8)
        g.tabung("nkuning", [(s * 1.2, -2.1, Z + 3.2), (s * 3.2, -2.3, Z + 3.6), (s * 4.6, -1.6, Z + 2.4)], [.14, .11, .03], 6)
        for i in range(4):
            g.tabung("nasi", [(s * (.35 + i * .42), -2.2 + i * .42, Z + 2.7), (s * (.35 + i * .42), -2.25 + i * .42, Z + 1.95)], [.17, .02], 5)
        for i in range(3):   # cakar mencengkeram tepi atap
            a = s * (5.2 + i * 1.15)
            g.tabung(k, [(a, 1.6, H + 1.5), (a, .2, H + 1.9), (a, -.7, H + .7)], [.62, .55, .42], 8), g.tabung("nasi", [(a, -.7, H + .8), (a, -.95, H - .5)], [.3, .04], 6)
        g.gumpal(k, s * 6.3, 2.2, H + 1.6, 1.8, .7, .03, 10)
    for i in range(5):
        g.tabung("noranye", [(0, 2.4 + i * 1.1, Z + 6.2 - i * .8), (0, 3 + i * 1.1, Z + 8 - i * .9)], [.6, .05], 6)
    g.selesai()
    neon(x, y, MERAH, 1200, 9, 6), neon(x, y, HANGAT, 700, 4.5)


def warung_gang(x, y, n, nama, s=1, lebar=5.6):
    """deret warung mungil: tiap petak beda warna, berlampion"""
    g = G(x, y, 0, s)
    W = n * lebar
    for i in range(n):
        a = -W / 2 + (i + .5) * lebar
        teks, latar = nama[i % len(nama)]
        h = 7 + (i * 7 % 3) * .5
        g.kotak(("kayutua", "gelapkayu", "kayu", "bata")[i % 4], a, 3.2, 0, lebar - .15, 6.4, h)
        g.kotak("terang", a, -.04, 1.2, lebar - 1.4, .16, 2.3), g.kotak("kayumuda", a, -.4, .9, lebar - 1, .8, .25)
        for q in np.linspace(-lebar / 2 + .8, lebar / 2 - .8, 5):
            g.kotak("kayutua", a + q, -.14, 1.2, .1, .1, 2.3)
        for q in range(4):   # noren
            g.kotak(rakit.kain(latar), a - (lebar - 1.6) / 2 + (q + .5) * (lebar - 1.6) / 4, -.5, 2.8, (lebar - 1.6) / 4 - .08, .08, 1.1)
        g.kotak("tanda", a, -.2, 4.4, lebar - .7, .3, 1.5), g.tulis(teks, a, -.4, 5.15, min(1.15, (lebar - 1) / lebar_teks(teks, 1)), "hitam")
        g.kotak("kaca", a, -.04, 6.1, lebar * .4, .14, .8)
        g.mesh("gentergelap", [(a - lebar / 2, -.6, h - .1), (a + lebar / 2, -.6, h - .1), (a + lebar / 2, 6.6, h + 1), (a - lebar / 2, 6.6, h + 1)], [(0, 1, 2, 3)])
        g.kotak("kayutua", a, -.6, h - .3, lebar, .15, .3)
        b.lampion(g, a - lebar / 2 + .45, -.7, 3.6, "lampion", .46)
        for q in (-1, 1):   # bangku
            g.tiang("tomat", a + q, -1.3, .9, .36, .16), g.tiang("kayutua", a + q, -1.3, 0, .1, .9, n=5)
        ac(g, a, 4.4, h + .8) if i % 2 else None
    b.lampion(g, W / 2 - .2, -.7, 3.6, "lampion", .46)
    g.selesai()
    for i in range(0, n, 2):
        q = x + (-W / 2 + (i + 1) * lebar) * s / 1.6
        neon(q, y, (1, .52, .26), 330, 3.4, 2)


def shinjuku():
    kota.SKALA = 1.0
    bahan_neon()
    t = Tanah("beton")
    UTAMA = [(-5, 71), (20, 70), (50, 70), (80, 70), (105, 70)]
    t.jalan("ubin", UTAMA, 13)
    t.poli("trotoar", [(-4, 76), (104, 76), (104, 104), (-4, 104)])
    t.poli("trotoar", [(42, 34), (58, 34), (58, 66), (42, 66)])   # jalan Kabukicho
    t.poli("trotoar", [(-4, 33), (104, 33), (104, 40), (-4, 40)])
    t.poli("ubin", [(-4, 46), (43, 46), (43, 53), (-4, 53)]), t.poli("ubin", [(57, 46), (104, 46), (104, 53), (57, 53)])
    t.poli("rumput", [(80, 79), (100, 79), (100, 91), (80, 91)])
    t.jalan("aspal", UTAMA, 8.8)
    t.jalan("aspal", [(37.6, 70), (38, 50), (37.4, 34), (37, 14), (37, -5)], 4.6)   # jalan kecil di kiri
    garis_putus(t, [(-3, 71), (20, 70), (42, 70)]), garis_putus(t, [(58, 70), (80, 70), (102, 70)])
    zebra(t, (50, 65.2), (50, 74.8), 8), zebra(t, (34.8, 60.5), (40.6, 60.5), 3)
    t.poli("kuning", [(7, 95.6), (28, 95.6), (28, 96.5), (7, 96.5)])
    t.bangun(300)

    # gedung tinggi di barat laut
    menara_kembar(9.4, 31), menara_kepompong(25, 31)
    gedung_kota(32.4, 17, 9, 7, 5, "dindinggelap", "kaca")
    gedung_kota(43.4, 12, 9, 7, 5, "krempucat", "kotak", ("旅館", "gelapkayu", "nkuning"))
    # Kabukicho
    hotel_naga(50, 37.5)
    gapura(50, 63.6, "歌舞伎町一番街", "merahtoko", "nputih", .92, True)
    gedung_kota(42.1, 53, 6.4, 8, 4, "dindinggelap", "pita", ("居酒屋", "merahtoko", "nputih"), [(1, "カラオケ", "nungu", "nputih")])
    gedung_kota(58.6, 53, 7.4, 8, 4, "bata", "pita", ("焼肉", "karet", "noranye"), [(-1, "ホテル", "nbiru", "nputih")])
    neon(47, 47, PINK, 700, 6, 0), neon(53.6, 47, BIRU, 700, 6, 0), neon(50, 56, UNGU, 700, 7, 0)
    # Omoide Yokocho: dua deret warung mengapit gang
    warung_gang(17.6, 48.2, 9, (("やきとり", "#c8402f"), ("もつ煮", "#2f4a8a"), ("おでん", "#c8402f"), ("酒", "#5a3b7a"), ("うなぎ", "#2f7d5b")))
    warung_gang(17.6, 62.4, 9, (("そば", "#2f7d5b"), ("焼き鳥", "#c8402f"), ("餃子", "#d9822b"), ("立ち飲み", "#2f4a8a"), ("寿司", "#c8402f")))
    for x in (4, 12, 20, 28):
        neon(x, 52, (1, .5, .26), 300, 5, 0)
    # timur: layar kucing, toko elektronik, Golden Gai
    kucing_layar(74, 31.5)
    gedung_kota(89.4, 31, 18, 9, 5, "dindingputih", "pita", ("家電 CAMERA", "kuningtoko", "merahtoko"), [(-1, "カメラ", "nmerah", "nputih")], ("SHIROSE", "nbiru", "nputih"), rak=True)
    gedung_kota(61.4, 24, 13, 8, 5, "salem", "kotak", ("本 BOOKS", "birutua", "nputih"), [(1, "本屋", "nbiru", "nputih")])
    gedung_kota(68.5, 46.5, 11, 7, 2, "dindinggelap", "kaca", ("パチンコ", "nungu", "nkuning"))
    gedung_kota(77.1, 46.5, 11, 7, 3, "dindinggelap", "pita", ("クラブ DISCO", "ungutoko", "nputih"), [(-1, "クラブ", "nungu", "nputih")])
    gedung_kota(85.7, 46.5, 11, 7, 2, "krempucat", "kotak", ("ドラッグストア", "hijautoko", "nputih"), rak=True)
    gedung_kota(94.6, 46.5, 12.4, 7, 2, "bata", "kotak", ("らーめん 白瀬", "merahtoko", "nputih"))
    neon(77.1, 46.5, PINK, 800, 5)
    warung_gang(80.6, 62.6, 11, (("BAR 月", "#5a3b7a"), ("スナック", "#b8315f"), ("BAR 猫", "#2f4a8a"), ("酒場", "#c8402f"), ("BAR 花", "#2f7d5b")), .92)
    b.nobori(62.4, 64.8, "#5b3a8c", "BAR")
    neon(68.8, 46.5, UNGU, 600, 5)
    for x, w, n, m, ga, nm in ((58, 11, 3, "dindingabu", "kaca", None), (70, 13, 4, "krempucat", "kotak", ("ホテル", "birutua", "nputih")), (82.8, 14, 4, "salem", "pita", ("カラオケ館", "ungutoko", "nkuning")), (96, 14, 3, "dindinggelap", "kaca", ("ビリヤード", "hijautoko", "nputih"))):
        gedung_kota(x, 4.8, w, 7, n, m, ga, nm)
    # stasiun + kereta di tepi bawah
    g = G(17.6, 93)
    w, d = 40, 11
    g.kotak("dakabu", 0, d / 2, 0, w + .5, d + .5, .3), g.kotak("krempucat", 0, d / 2, .3, w, d, 11)
    for a in np.linspace(-w / 2 + 2, w / 2 - 2, 13):
        g.kotak("kacatua", a, -.05, 8.4, 2.1, .16, 2)
    g.kotak("keretajingga", 0, -.3, 7.6, w + .3, .7, .5), g.kotak("birutua", 0, -.3, 5.1, w + .3, .8, 2.5)
    g.tulis("新宿駅 東口", -8.4, -.76, 6.35, 1.9, "nputih"), g.tulis("SHINJUKU STATION", 9, -.76, 6.35, 1.45, "nputih")
    pintu_masuk(g, 0, 14, 4.2)
    for a in (-14.4, 14.4):
        g.kotak("terang", a, -.05, .8, 8, .2, 3.4), kota.kanopi(g, a, -.1, 4.9, 9, 1.7, "#2f67a8" if a < 0 else "#d9822b")
    atap_datar(g, w, d, 11.3)
    papan(g, 0, 2, 11.8, "SHIROSE EST", 2, "nmerah", "nputih")
    for a in (-15, -10.5, 10.5, 15):
        ac(g, a, 6.4, 11.6)
    g.selesai()
    neon(17.6, 93, HANGAT, 1000, 4.4), neon(8.6, 93, HANGAT, 450, 4.2), neon(26.6, 93, HANGAT, 450, 4.2)
    rel_layang(43, 108, 105.5, "keretajingga", z=5, mulai=.04, gerbong_=5)
    # alun-alun selatan, halte, taman kecil
    kota.halte(62, 86, .85, tujuan="千駄木・渋谷")
    pos_polisi(42, 85)
    g = G(52, 87.4, kelas="occ", jari=(3.4, 2.4))   # air mancur kecil
    g.tiang("batumuda", 0, 2, 0, 4.2, .9, n=24), g.tiang("airpanas", 0, 2, .9, 3.7, .06, n=24), g.tiang("batumuda", 0, 2, .6, .6, 2, .45), g.tiang("batumuda", 0, 2, 2.6, 1.8, .35, 2, 18), g.gumpal("airpanas", 0, 2, 3.2, 1.1, .6, .05, 10)
    for k in range(8):
        a = k * math.pi / 4
        g.tabung("kacabening", [(math.cos(a) * .5, 2 + math.sin(a) * .5, 3.6), (math.cos(a) * 1.8, 2 + math.sin(a) * 1.8, 3.7), (math.cos(a) * 2.7, 2 + math.sin(a) * 2.7, 1)], .11, 5)
    g.selesai()
    for x, y, m, s in ((82, 84, "sakura", .95), (90, 82.6, "sakura", 1), (97.6, 85, "ginkgo", .95), (86, 90, "momiji", .9), (94, 90.6, "sakura", .95), (76, 82, "ginkgo", .75), (35.4, 81, "ginkgo", .75), (64.4, 13, "ginkgo", .7), (76.6, 8.4, "sakura", .6), (89.6, 8.4, "sakura", .6), (47.6, 23, "ginkgo", .62), (18.6, 9, "sakura", .8), (1.4, 9, "ginkgo", .8),
                       (31.6, 25, "sakura", .62), (47, 79.8, "sakura", .7), (71, 90, "sakura", .8), (33.4, 41, "ginkgo", .62), (41.4, 40.6, "ginkgo", .6), (59.4, 40.6, "ginkgo", .6)):
        b.pohon(x, y, pohon_musim(m), s)
    for x, y in ((57, 81), (79, 87), (90, 86.6), (47, 91)):
        b.bangku(x, y)
    for x, y in ((59, 65), (41.6, 65), (56.6, 76.4), (43.4, 76.4)):
        lampu_lalin(x, y)
    taksi(37.4, 25, 90, "biru")   # jalur jalan dibiarkan kosong: kendaraannya bergerak (js/dunia-kendaraan.js)
    kota.SKALA = .72
    for x, y, c in ((61.4, 40, "tomat"), (38.6, 83.6, "hijautoko"), (65, 33, "tomat")):
        kota.mesin_minum(x, y, c)
    for x, y, c in ((98.4, 51, "tomat"), (4, 64.4, "kuningcat"), (62, 25, "tomat")):
        kota.sepeda(x, y, c)
    kota.SKALA = 1.0
    kota.papan_lipat(45.8, 54.6, ("飲み放題",)), kota.papan_lipat(54.6, 55, ("カラオケ",), True), kota.papan_lipat(34.6, 95, ("待合せ",))
    b.nobori(34, 64.6, "#c8402f", "やきとり"), b.nobori(62.4, 38.6, "#2f67a8", "セール")
    kota.bak_bunga(66, 79), kota.bak_bunga(52, 78.4)
    lampu_taman(((37.4, 90), (58, 91), (75, 90), (86, 79.6), (97, 79.4), (47.4, 84), (66.4, 36), (97, 36), (30.6, 36)))
