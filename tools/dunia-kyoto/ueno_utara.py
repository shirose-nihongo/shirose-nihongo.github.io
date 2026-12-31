"""Peta uenokoen: Taman Ueno utara. Tapak gedung, jalan, kolam, dan letak ikon dari data asli (nyata.py, (c) OpenStreetMap contributors).

Denahnya dipetakan seragam dari meter ke tanah diorama (bentuk asli tidak digepengkan), jadi TIDAK memakai nyata.persen:
kotak 16:9 di sana menarik peta utara-selatan hampir dua kali dan memotong Honkan serta pintu Koen.
Ikon kecil (pagoda, Toshogu, The Thinker, panda, lentera) sengaja dibesarkan supaya terbaca di HP."""
import math

import numpy as np

import benda as b
import nyata
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, kain, rng

S = .22                 # satuan dunia per meter
CX, YB = 15.0, -118.0   # meter di tengah peta dan di tepi bawah gambar


def P(mx, my):
    """meter -> persen gambar (titik di tanah)"""
    return rakit.persen(((mx - CX) * S, dunia(50, 100)[1] + (my - YB) * S, 0))


def W(mx, my):
    """meter -> titik tanah (satuan dunia)"""
    return np.array([(mx - CX) * S, dunia(50, 100)[1] + (my - YB) * S])


def G(mx, my, yaw=0, skala=1, kelas="solid", jari=None, z=0):
    return rakit.G(*P(mx, my), yaw, skala, kelas, jari, z)


# ---------------------------------------------------------------- data asli
def data():
    return nyata.muat("ueno")


def tapak(o):
    q = o["garis"]
    return q[:-1] if q[0] == q[-1] else q


def di_dalam(x, y, q):
    return sum(((q[i][1] > y) != (q[i - 1][1] > y)) and x < (q[i - 1][0] - q[i][0]) * (y - q[i][1]) / (q[i - 1][1] - q[i][1]) + q[i][0] for i in range(len(q))) % 2 == 1


def jarak_garis(x, y, q):
    p = np.array((x, y), float)
    hasil = 1e9
    for a, c in zip(q, q[1:]):
        a, c = np.array(a, float), np.array(c, float)
        v = c - a
        t = np.clip((p - a) @ v / max(v @ v, 1e-9), 0, 1)
        hasil = min(hasil, float(np.linalg.norm(p - a - v * t)))
    return hasil


# ---------------------------------------------------------------- tanah
def t_poli(t, jenis, q):
    t.poli(jenis, [P(*p) for p in q])


def t_jalan(t, jenis, q, lebar):
    """pita selebar `lebar` meter mengikuti jalur, dengan sambungan bulat"""
    r = lebar / 2
    for a, c in zip(q, q[1:]):
        v = np.array(c, float) - a
        L = np.linalg.norm(v)
        if L < .1:
            continue
        n = np.array([-v[1], v[0]]) / L * r
        t_poli(t, jenis, [a - n, c - n, c + n, a + n])
    for p in q:
        t_poli(t, jenis, [(p[0] + math.cos(a) * r, p[1] + math.sin(a) * r) for a in np.linspace(0, 2 * math.pi, 12)])


# ---------------------------------------------------------------- bangunan umum
def prisma(g, q, asal, H, dinding, atap, lantai=2, jendela="kaca", pinggir="putih", z0=0, bingkai="putih", tinggi_jendela=.55):
    """badan gedung dari tapak asli (meter) di dalam grup g yang berpusat di `asal`; jendela hanya di dinding yang terlihat"""
    Q = np.array([W(*p) - W(*asal) for p in q])
    if sum(Q[i - 1][0] * Q[i][1] - Q[i][0] * Q[i - 1][1] for i in range(len(Q))) < 0:
        Q = Q[::-1]
    m = len(Q)
    g.mesh(dinding, [(*p, z0) for p in Q] + [(*p, z0 + H) for p in Q], [(i, (i + 1) % m, (i + 1) % m + m, i + m) for i in range(m)])
    g.mesh(atap, [(*p, z0 + H + .02) for p in Q], [tuple(range(m))])
    t = H / lantai
    for i in range(m):
        a, c = Q[i], Q[(i + 1) % m]
        v = c - a
        l = float(np.linalg.norm(v))
        if l < .05:
            continue
        rot = math.atan2(v[1], v[0])
        if pinggir:
            g.kotak(pinggir, *((a + c) / 2), z0 + H - .15, l + .2, .35, .55, rot=rot)
        if l < 1.4 or math.cos(rot) < .25 or not jendela:
            continue
        o = np.array([v[1], -v[0]]) / l
        n = max(1, int(l / 1.7))
        for lt in range(lantai):
            for j in range(n):
                p = a + v * (j + .5) / n + o * .08
                w, h = l / n * .55, t * tinggi_jendela
                z = z0 + lt * t + t * (1 - tinggi_jendela) / 2
                if bingkai:
                    g.kotak(bingkai, *p, z - .08, w + .22, .12, h + .16, rot=rot)
                g.kotak(jendela, *(p + o * .06), z, w, .12, h, rot=rot)
    return Q


def gedung_umum(q, H, dinding, atap, id_=None, **kw):
    c = np.mean(q, 0)
    g = G(*c)
    if id_:
        rakit.GRUP.pop()
        g.id = id_
    prisma(g, q, c, H, dinding, atap, **kw)
    g.selesai()
    return g.id


def cari(d, nama, bangunan=True):
    return [tapak(o) for o in d if o["t"].get("name") == nama and len(o.get("garis", [])) > 3 and (not bangunan or "building" in o["t"])]


# ---------------------------------------------------------------- pohon ringan
def pohon(g, x, y, m, s=1.0):
    """pohon hemat (untuk ratusan batang): batang, 4 gumpal tajuk, sedikit daun"""
    X, Y = W(x, y) - np.array(g.M.translation[:2])
    m2 = {"sakura": "sakuram", "daun": "daunm"}.get(m, m)
    g.tabung("batang", [(X, Y, 0), (X, Y, 3 * s)], [.42 * s, .25 * s], 6)
    pusat = [(X, Y, 4.4 * s)] + [(X + math.cos(a) * 1.25 * s, Y + math.sin(a) * 1.0 * s, (3.6 + rng.uniform(-.3, .5)) * s) for a in (rng.uniform(0, 2) + k * 2.1 for k in range(3))]
    jari = [1.75 * s] + [1.3 * s] * 3
    for p, r in zip(pusat, jari):
        g.gumpal(m, *p, r * .86, .8, .12, 5)
    g.daun(m, pusat, jari, 150, .27 * s)
    g.daun(m2, np.array(pusat) + [0, 0, .25 * s], jari, 110, .25 * s)


# ---------------------------------------------------------------- ikon
def daifunsui(q):
    """kolam air mancur panjang di alun-alun: bibir batu mengikuti tapak asli + deretan pancuran"""
    c = np.mean(q, 0)
    g = G(*c, kelas="solid")
    Q = [W(*p) - W(*c) for p in q]
    for a, e in zip(Q, Q[1:] + Q[:1]):
        v = e - a
        g.kotak("batumuda", *((a + e) / 2), 0, np.linalg.norm(v) + .5, .9, .7, rot=math.atan2(v[1], v[0]))
    g.selesai()
    a = np.array((129.0, 248.0))
    e = np.array((153.0, 283.0))   # sumbu panjang kolam (menuju Honkan)
    for k, f in enumerate(np.linspace(0, 1, 5)):
        p = a + (e - a) * f
        h = (4, 5.5, 8.5, 5.5, 4)[k]
        g = G(*p, kelas="solid")
        g.tiang("batu", 0, 0, -.5, .7, 1, n=12)
        g.tabung("nasi", [(0, 0, .3), (0, 0, h * .6), (0, 0, h)], [.3, .16, .05], 8)
        for i in range(8):
            u, v = math.cos(i * math.pi / 4), math.sin(i * math.pi / 4)
            g.tabung("kacabening", [(0, 0, h * .9), (u * .8, v * .8, h), (u * 1.6, v * 1.6, h * .65), (u * 2.1, v * 2.1, .1)], [.06, .09, .07, .04], 5)
        for _ in range(30):
            g.gumpal("nasi", rng.normal(0, .8), rng.normal(0, .8), rng.uniform(.1, h * .5), rng.uniform(.06, .14), 1, 0, 3)
        g.selesai()


def honkan():
    """Honkan Museum Nasional Tokyo (gaya teikan): badan batu krem, paviliun tengah, atap genteng irimoya"""
    g = G(271, 489, -29)
    L, D = 126 * S, 58 * S
    g.kotak("batumuda", 0, 0, 0, L + 1.6, D + 1.6, 1)
    g.kotak("batuhonkan", 0, 0, 1, L, D, 7.4)

    def jendela(x, y, z, w=1.0, h=2.2):
        g.kotak("putih", x, y - .05, z - .15, w + .35, .14, h + .3)
        g.kotak("kacagelap", x, y - .16, z, w, .14, h)
        g.kotak("putih", x, y - .25, z, .1, .08, h)

    for x in np.arange(-L / 2 + 1.1, L / 2 - .8, 1.7):
        if abs(x) > 6:
            jendela(x, -D / 2, 1.8), jendela(x, -D / 2, 5, 1.0, 2.4)
    for z in (4.5, 8):
        g.kotak("putih", 0, -D / 2 - .05, z, L + .3, .2, .35)
    g.atap("irimoya", L + 2.6, D + 2.6, 4.6, 8.4, m="gentengmuseum", nok="nokmuseum", naik=.7, rusuk=.8, tebal=.45)
    for sx in (-1, 1):   # paviliun ujung
        x = sx * (L / 2 - 2.6)
        g.kotak("batuhonkan", x, -D / 2 - .2, 1, 5.6, 1.6, 8.2)
        for q in (-1.4, 0, 1.4):
            jendela(x + q, -D / 2 - 1, 1.8, .9), jendela(x + q, -D / 2 - 1, 5.2, .9, 2.4)
        g.atap("irimoya", 7.6, 5, 2.8, 9.2, x=x, y=-D / 2 + .4, m="gentengmuseum", nok="nokmuseum", naik=.5, rusuk=.7, tebal=.35)
    # paviliun tengah menonjol + pintu lengkung
    f = -D / 2 - 2.6
    g.kotak("batuhonkan", 0, -D / 2 - 1, 1, 11.4, 3.2, 9.6)
    for x in (-3.2, 0, 3.2):
        g.kotak("putih", x, f - .06, 1, 2.6, .14, 4.4)
        kota.cakram(g, "putih", x, f - .02, 5.4, 1.3, .12)
        g.kotak("kayutua", x, f - .18, 1, 1.9, .14, 4.3)
        kota.cakram(g, "kayutua", x, f - .14, 5.3, .95, .14)
    for x in (-5.1, -1.6, 1.6, 5.1):
        g.tiang("putih", x, f - .3, 1, .32, 7, n=10)
    g.kotak("putih", 0, f - .1, 8, 11.8, .3, .5)
    g.kotak("kayutua", 0, f - .25, 8.7, 9.4, .2, 1.5)
    g.tulis("東京国立博物館", 0, f - .4, 9.45, 1.2, "emas")
    g.atap("irimoya", 13.6, 8, 4.6, 10.6, y=-D / 2 + .2, m="gentengmuseum", nok="nokmuseum", naik=.9, rusuk=.7, tebal=.45)
    for i in range(3):   # tangga depan
        g.kotak("batumuda", 0, f - .7 - i * .6, 0, 11 + i, .7, 1 - i * .3)
    for x in (-6.8, 6.8):   # spanduk pameran
        g.tiang("logam", x, f - 1.2, 0, .12, 6.4)
        g.kotak(kain("#8d2438"), x, f - 1.35, 2, 1.3, .1, 4.2)
    g.selesai()


def gerbang_museum():
    """gerbang depan dan pagar besi Museum Nasional di tepi jalan raya"""
    a, c = np.array((297.0, 273.0)), np.array((71.0, 408.0))
    u = (c - a) / np.linalg.norm(c - a)
    tengah = np.array((188.0, 338.0))
    sudut = math.degrees(math.atan2(-u[1], -u[0]))
    for dari, ke in ((tengah - u * 17, a), (tengah + u * 17, c)):
        p = (dari + ke) / 2
        g = G(*p, sudut, kelas="solid")
        L = np.linalg.norm(ke - dari) * S
        g.kotak("batu", 0, 0, 0, L, .6, .5)
        for x in np.arange(-L / 2, L / 2 + .1, .7):
            g.kotak("karet", x, 0, .5, .14, .14, 1.7)
        g.kotak("karet", 0, 0, 1.9, L, .18, .14)
        g.selesai()
    g = G(*tengah, sudut, kelas="occ", jari=(.6, .5))
    for x in (-3.9, -2.5, 2.5, 3.9):
        g.kotak("batumuda", x, 0, 0, .9, 1, 3.6), g.kotak("nokmuseum", x, 0, 3.6, 1.2, 1.3, .35), g.gumpal("lampionk", x, 0, 4.4, .42, 1, 0, 6)
    g.selesai()
    for x in (-24, 24):   # loket tiket beratap
        p = tengah - u * x
        g = G(*p, sudut)
        g.kotak("putih", 0, .5, 0, 4.4, 2.2, 2.6), g.kotak("kaca", 0, -.62, 1, 3.4, .1, 1.1), g.kotak("nokmuseum", 0, .5, 2.6, 5.2, 3, .4)
        g.tulis("チケット", 0, -.7, .6, .6, "hitam")
        g.selesai()


def sains(d):
    """Museum Sains: Nihonkan (bata tempel, kubah tengah), Chikyukan, lokomotif D51, patung paus biru"""
    q = cari(d, "日本館")[0]
    c = (266.0, 206.0)
    g = G(*c)
    prisma(g, q, c, 6.4, "batasains", "dakabu", lantai=3, tinggi_jendela=.66)
    g.selesai()
    g = G(262, 192, -29)
    g.kotak("batasains", 0, 0, 0, 7.6, 5, 8), g.kotak("putih", 0, 0, 8, 8.2, 5.6, .5)
    for x in (-2.4, 0, 2.4):
        g.kotak("putih", x, -2.55, .4, 1.6, .2, 3.4), kota.cakram(g, "putih", x, -2.5, 3.8, .8, .15), g.kotak("kayutua", x, -2.65, .4, 1.15, .15, 3.3)
        g.kotak("kaca", x, -2.6, 5.4, 1.2, .15, 1.8)
    g.tiang("batumuda", 0, .3, 8.5, 2.6, 1.6, n=8), g.gumpal("tembaga", 0, .3, 10.1, 2.7, .85, 0, 9), g.tiang("tembaga", 0, .3, 12.2, .3, 1.4, .05)
    g.tulis("科学博物館", 0, -2.75, 7.2, 1.05, "putih")
    g.selesai()
    q = cari(d, "地球館")[0]
    c = np.mean(q, 0)
    g = G(*c)
    Q = prisma(g, q, c, 8.4, "dindingputih", "dakterang", lantai=4, bingkai=None, tinggi_jendela=.4)
    for _ in range(9):
        p = Q.mean(0) + rng.uniform(-3, 3, 2)
        g.kotak("logam", *p, 8.4, 1.4, 1.0, .9)
    g.tulis("地球館", float(Q.mean(0)[0]) - 1.5, float(Q.mean(0)[1]) - 6, 9.4, 1.4, "biru")
    g.selesai()
    # lokomotif uap D51 di halaman barat
    g = G(226, 178, -29, 1.15, "occ", (3, 1.2))
    g.kotak("batu", 0, 0, 0, 10, 2.6, .35), g.kotak("karet", 0, 0, .9, 8.6, 1.3, .5)
    g.tabung("karet", [(-3.9, 0, 2.3), (1.4, 0, 2.3)], 1.05, 14), g.kotak("karet", 2.9, 0, 1.4, 2.6, 2.1, 2.5), g.kotak("karet", 2.9, 0, 3.9, 3, 2.4, .25)
    g.tiang("karet", -3, 0, 3.2, .32, 1.1, .45), g.gumpal("emas", -1.2, 0, 3.4, .42, .8, 0, 6)
    for x in (-3.4, -1.7, 0, 1.7, 3.3):
        kota.cakram(g, "karet", x, -.95, .85, .7 if x < 3 else .5, .3, 14), kota.cakram(g, "tomat", x, -1.27, .85, .25, .05, 8)
    g.kotak("putih", -3.6, -1.08, 2.2, 1.2, .06, .45), g.tulis("D51", -3.6, -1.15, 2.42, .45, "hitam")
    g.selesai()
    # paus biru seukuran asli (30 m), menukik di depan Nihonkan
    g = G(284, 262, -15, 1.4, "occ", (3.5, 1.4))
    g.kotak("batumuda", 1, 0, 0, 4, 2.6, 1.6), g.tiang("logam", 1, 0, 1.6, .6, 2.4)
    titik = [(-5.4, 0, 2.1), (-4.2, 0, 2.9), (-2, 0, 4.4), (1, 0, 5.2), (3.4, 0, 4.9), (5.2, 0, 4.3)]
    g.tabung("biru", titik, [.25, .55, 1.25, 1.75, 1.4, .3], 14)
    g.tabung("nasi", [(x, -.25, z - .45) for x, _, z in titik[2:]], [.8, 1.3, 1.1, .2], 10)
    for s_ in (-1, 1):
        g.mesh("biru", [(-5.2, 0, 2.2), (-6.8, s_ * 1.7, 2.1), (-6.2, 0, 1.7)], [(0, 1, 2)])
    g.mesh("biru", [(.6, -1.6, 4.3), (-1, -3.2, 2.9), (1.8, -1.7, 4.1)], [(0, 1, 2)])
    g.gumpal("karet", 4.1, -1.25, 5.0, .18, 1, 0, 5)
    g.selesai()


def seni_barat(d):
    """Museum Seni Barat: kotak Le Corbusier di atas tiang pilotis, The Thinker, Gerbang Neraka, warga Calais"""
    g = G(211, 96, -29)
    w = 46 * S
    for x in np.linspace(-w / 2 + .6, w / 2 - .6, 6):
        for y in (-w / 2 + .6, -w / 2 + 2.6, w / 2 - .6):
            g.tiang("beton_", x, y, 0, .28, 3.4, n=12)
    g.kotak("kacagelap", 0, 1.4, 0, w - 2.4, w - 4.4, 3.3)
    for x in np.arange(-w / 2 + 1.6, w / 2 - 1.4, 1.1):
        g.kotak("logam", x, -w / 2 + 3.5, 0, .1, .15, 3.3)
    g.kotak("beton_", 0, 0, 3.4, w, w, 5.2)
    for x in np.arange(-w / 2 + .35, w / 2, .62):   # panel kerikil hijau-abu bergaris tegak
        g.kotak("panel", x, -w / 2 - .03, 4, .36, .1, 4.3)
    g.kotak("putih", 0, -w / 2 - .12, 8.35, w + .1, .12, .3)
    g.kotak("kacagelap", -2.6, -w / 2 - .16, 3.9, 2.6, .12, 2.2)
    g.kotak("putih", .9, -w / 2 - .2, 5.5, 8.2, .1, 1.5)
    g.tulis("国立西洋美術館", .9, -w / 2 - .32, 6.25, 1.05, "hitam")
    g.kotak("kaca", 0, .5, 8.6, 3.4, 3.4, 1.2), g.kotak("beton_", 0, .5, 9.8, 3.8, 3.8, .3)
    g.selesai()
    wing = [q for o in d if o["t"].get("building") == "museum" and "name" not in o["t"] for q in [tapak(o)] if abs(np.mean(q, 0)[0] - 225) < 8 and abs(np.mean(q, 0)[1] - 134) < 8]
    for q in wing:
        gedung_umum(q, 3.8, "beton_", "dakabu", lantai=2, bingkai=None, tinggi_jendela=.35)
    # The Thinker (Rodin), dibesarkan
    g = G(166, 62, -12, 1.7, "occ", (1.6, 1.2))
    g.kotak("batumuda", 0, 0, 0, 3, 2.6, .5), g.kotak("batumuda", 0, 0, .5, 2.2, 1.9, 2.6), g.kotak("batumuda", 0, 0, 3.1, 2.5, 2.2, .3)
    B = "perunggu"
    g.gumpal(B, .25, .35, 4.1, .8, .9, .1, 7)                                      # batu duduk
    g.tabung(B, [(.2, .25, 4.6), (0, .15, 5.5), (-.3, -.1, 6.2)], [.55, .5, .42], 9)   # badan membungkuk
    g.gumpal(B, -.42, -.35, 6.85, .46, 1.05, .04, 9)                               # kepala
    for s_ in (-1, 1):
        g.tabung(B, [(.1 + s_ * .35, .2, 4.6), (-.35 + s_ * .4, -.75, 5.0), (-.25 + s_ * .4, -.6, 3.45)], [.34, .25, .18], 8)   # kaki
    g.tabung(B, [(-.7, 0, 5.9), (-.85, -.75, 5.2), (-.5, -.6, 6.5)], [.24, .19, .15], 7)   # siku di paha, tangan menopang dagu
    g.tabung(B, [(.3, .05, 5.9), (.55, -.55, 5.2), (-.15, -.8, 5.0)], [.23, .18, .14], 7)
    g.selesai()
    g = G(150, 90, -29, 1.0, "occ", (2.4, .8))   # Gerbang Neraka
    g.kotak("batumuda", 0, 0, 0, 5, 1.2, .4)
    for x in (-1.9, 1.9):
        g.kotak("perunggu", x, 0, .4, .9, .8, 6)
    g.kotak("perunggu", 0, .1, .4, 3, .4, 5.2), g.kotak("perunggu", 0, 0, 5.6, 4.8, .9, 1.3), g.kotak("karet", 0, -.14, .4, .12, .1, 5.2)
    for _ in range(60):
        g.gumpal("perunggu", rng.uniform(-1.7, 1.7), -.25, rng.uniform(.8, 6.6), rng.uniform(.14, .3), 1.2, .3, 4)
    g.selesai()
    g = G(196, 68, -20, 1.0, "occ", (2.4, 1))   # Warga Calais
    g.kotak("batumuda", 0, 0, 0, 4.8, 2.2, 1)
    for x, y, h in ((-1.6, .2, 2.6), (-.7, -.4, 2.3), (.2, .4, 2.8), (1, -.3, 2.4), (1.7, .3, 2.5)):
        g.tabung("perunggu", [(x, y, 1), (x, y, 1 + h * .7), (x + .1, y, 1 + h)], [.45, .35, .2], 8), g.gumpal("perunggu", x + .1, y - .1, 1.35 + h, .3, 1, .05, 6)
    g.selesai()


def panda(g, x, y, z, s=1.0, badan=True):
    """panda duduk (atau hanya kepalanya)"""
    if badan:
        g.gumpal("nasi", x, y, z + 1.0 * s, 1.05 * s, .95, .02, 10)
        for a in (-1, 1):
            g.gumpal("karet", x + a * .85 * s, y - .25 * s, z + 1.25 * s, .42 * s, 1.3, .02, 7)
            g.gumpal("karet", x + a * .7 * s, y - .7 * s, z + .4 * s, .5 * s, .85, .02, 7)
        z += 1.7 * s
    g.gumpal("nasi", x, y, z + .8 * s, .95 * s, .9, 0, 12)
    for a in (-1, 1):
        g.gumpal("karet", x + a * .72 * s, y, z + 1.55 * s, .36 * s, 1, 0, 8)
        g.gumpal("karet", x + a * .38 * s, y - .82 * s, z + .9 * s, .25 * s, 1.15, 0, 8)
        g.gumpal("nasi", x + a * .35 * s, y - 1.04 * s, z + .93 * s, .07 * s, 1, 0, 5)
    g.gumpal("karet", x, y - .93 * s, z + .55 * s, .14 * s, .8, 0, 6)


def kebun_binatang(d):
    """gerbang utama Kebun Binatang Ueno dengan panda, pagar hijau, pagoda, dan penghuni yang terlihat"""
    g = G(-57, 164, 28)
    for x in (-7.6, -2.7, 2.7, 7.6):
        g.kotak("dindingputih", x, 0, 0, 1.2, 2.4, 5)
    for x in (-5.15, 0, 5.15):
        for q in np.arange(-1.3, 1.4, .65):
            g.kotak("logam", x + q, -.3, 0, .1, .1, 1.5)
        g.kotak("logam", x, -.3, 1.5, 3, .14, .14), g.kotak("karet", x, .9, 0, 3.6, .2, 3.4)
    g.kotak("hijautoko", 0, -.1, 5, 18, 3.4, .6)
    g.kotak("dindingputih", 0, -.3, 5.6, 16.4, 2.6, 2.9)
    g.kotak("hijautoko", 0, -.3, 8.5, 17.2, 3, .5)
    g.tulis("上野動物園", 0, -1.68, 7.05, 2.15, "hijautoko", gemuk=.02)
    panda(g, 0, -.3, 8.9, 1.9, False)
    for a in (-6, 6):
        panda(g, a, -.3, 9, .9, False)
    g.selesai()
    for x, y in ((-55, 138), (-33, 168)):
        g = G(x, y, 28, 1.15, "occ", (1.5, 1))
        g.kotak("batumuda", 0, 0, 0, 2.8, 2.2, .7), panda(g, 0, 0, .7)
        g.tabung("bambu", [(.5, -1.1, 1), (1.5, -1.0, 3.2)], .12, 6), g.daun("daunm", [(1.5, -1.0, 3.3)], [.5], 40, .25)
        g.selesai()
    # pagar hijau mengikuti batas asli Taman Timur (sisi yang menghadap taman)
    zoo = cari(d, "恩賜上野動物園（東園）", False)
    if zoo:
        gbr = None
        for a, c in zip(zoo[0], zoo[0][1:] + zoo[0][:1]):
            a, c = np.array(a, float), np.array(c, float)
            p = (a + c) / 2
            L = np.linalg.norm(c - a)
            if not (-300 < p[0] < 80 and 60 < p[1] < 420) or np.linalg.norm(p - (-54, 168)) < 36 or L < 2:
                continue
            g = G(*p, math.degrees(math.atan2(*(c - a)[::-1])), kelas="solid")
            if gbr:
                rakit.GRUP.pop()
                g.id = gbr
            gbr = g.id
            for x in np.arange(-L * S / 2, L * S / 2, .8):
                g.kotak("hijautoko", x, 0, 0, .14, .14, 1.3)
            g.kotak("hijautoko", 0, 0, 1.1, L * S, .14, .14)
            g.selesai()
    b.pagoda(*P(-154, 120), s=.62)
    # penghuni: gajah, jerapah, dan flamingo di kandang dekat kolam asli
    g = G(-132, 218, 10, 1.2, "occ", (2.6, 1.6))
    g.gumpal("abu", 0, 0, 2.6, 2.1, .85, .03, 12), g.gumpal("abu", -2, -.4, 3.2, 1.25, 1, .02, 10)
    g.tabung("abu", [(-2.8, -.7, 3), (-3.6, -.8, 2), (-3.5, -.8, .7), (-4, -.8, .5)], [.55, .35, .25, .18], 9)
    for x, y in ((-1.2, -.8), (1.2, -.8), (-1.2, .8), (1.2, .8)):
        g.tiang("abu", x, y, 0, .55, 2.2, .45)
    for a in (-1, 1):
        g.gumpal("abu", -1.5, a * 1.15, 3.5, .9, 1.25, .02, 8)
    g.gumpal("karet", -2.6, -1.4, 3.6, .14, 1, 0, 5)
    g.selesai()
    g = G(-192, 205, -8, 1.1, "occ", (1.6, 1))
    for x, y in ((-.9, -.5), (.9, -.5), (-.9, .5), (.9, .5)):
        g.tiang("kuningcat", x, y, 0, .2, 3)
    g.gumpal("kuningcat", 0, 0, 3.6, 1.4, .7, .02, 9), g.tabung("kuningcat", [(-.8, 0, 3.8), (-2.1, 0, 7.6)], [.5, .28], 9), g.gumpal("kuningcat", -2.5, -.1, 8, .55, .8, .02, 8)
    for i in range(12):
        g.gumpal("gentercokelat", -.8 - rng.uniform(0, 1.2), -.4, 3.6 + i * .3, .2, 1, .2, 4)
    g.gumpal("gentercokelat", .4, -1.0, 3.7, .35, .8, .2, 5)
    g.selesai()


def toshogu():
    """Ueno Toshogu: torii batu, deret lentera di kedua sisi sando, Karamon dan balai emas"""
    a, c = np.array((-70.0, 80.0)), np.array((-222.0, 95.0))   # sando asli: dari torii ke arah barat
    g = G(*a, 62, 1.0, "occ", (.6, .5))
    for x in (-2.8, 2.8):
        g.tiang("batu", x, 0, 0, .5, 6.4, .42, 12)
    g.kotak("batu", 0, 0, 5, 7, .55, .55), g.tabung("batu", [(-4.2, 0, 7.1), (-2, 0, 6.6), (0, 0, 6.55), (2, 0, 6.6), (4.2, 0, 7.1)], .48, 8), g.kotak("batu", 0, 0, 5.5, .6, .4, 1)
    g.selesai()
    for i, f in enumerate(np.linspace(.12, .93, 8)):
        p = a + (c - a) * f
        for s_ in (-1, 1):
            x, y = p[0], p[1] + s_ * 9
            if i < 5:   # lentera batu
                b.lentera(*P(x, y), s=.55)
            else:   # lentera perunggu
                g = G(x, y, kelas="occ", jari=(.5, .4))
                g.tiang("batu", 0, 0, 0, .8, .4, n=8), g.tiang("tembaga", 0, 0, .4, .28, 1.9, .22), g.tiang("tembaga", 0, 0, 2.3, .72, .18, n=6)
                g.kotak("lampionk", 0, 0, 2.48, .75, .75, .75), g.tiang("tembaga", 0, 0, 3.2, 1.0, .65, .18, 6), g.gumpal("emas", 0, 0, 4.0, .18, 1.3, 0, 5)
                g.selesai()
    # Karamon: gerbang emas beratap lengkung, diapit pagar tembus sukibei
    g = G(-229, 95, 38, 1.0, "solid")
    for s_ in (-1, 1):
        x = s_ * 5.6
        g.kotak("batu", x, 0, 0, 5.4, .9, .5), g.kotak("emas", x, 0, .5, 5.2, .5, 2.7)
        for q in np.arange(-2.2, 2.3, .55):
            g.kotak("hitam", x + q, -.28, 1.2, .2, .08, 1.3)
        g.kotak("merah", x, 0, 3.2, 5.6, .9, .3), g.kotak("tembaga", x, 0, 3.5, 5.8, 1.3, .3)
    g.kotak("batu", 0, 0, 0, 6, 2.8, .7)
    for x in (-2.2, 2.2):
        for y in (-.9, .9):
            g.tiang("hitam", x, y, .7, .3, 4.2), g.tiang("emas", x, y, 1.6, .34, .5)
    g.kotak("emas", 0, .2, .7, 3.6, .4, 3.6), g.kotak("hitam", 0, -.05, .7, .12, .1, 3.6), g.kotak("emas", 0, 0, 4.6, 5.6, 2.4, .8)
    xs = np.linspace(-4, 4, 25)
    lengkung = 5.5 + 2.1 * np.exp(-(xs / 1.9) ** 2) + .5 * np.abs(xs / 4) ** 4   # atap karahafu
    for y0, y1, m, dz in ((-2.2, 2.2, "tembaga", 0), (-2.35, -2.2, "emas", -.2)):
        g.mesh(m, [(x, y0, z + dz) for x, z in zip(xs, lengkung)] + [(x, y1, z + dz) for x, z in zip(xs, lengkung)], [(i, i + 1, i + 26, i + 25) for i in range(24)])
    g.tabung("emas", [(x, -2.3, z + .1) for x, z in zip(xs, lengkung)], .2, 6)
    g.gumpal("emas", 0, -2.2, 6.6, .7, .8, .1, 8)
    g.selesai()
    # balai utama (Konjikiden): dinding emas, atap tembaga gelap berpinggir emas
    g = G(-262, 108, 38, 1.0, "solid")
    g.kotak("batu", 0, 1, 0, 13, 10, .9), g.kotak("emas", 0, 1.4, .9, 10, 7, 5.2)
    for x in np.linspace(-4.6, 4.6, 7):
        g.tiang("hitam", x, -2.2, .9, .25, 5.2)
    for x in (-3, 0, 3):
        g.kotak("hitam", x, -2.14, 1.4, 1.9, .1, 3.2)
        for q in (-.55, 0, .55):
            g.kotak("emas", x + q, -2.22, 1.4, .12, .08, 3.2)
        g.kotak("emas", x, -2.24, 3, 1.9, .08, .14)
    g.kotak("merah", 0, 1.4, 5.3, 10.4, 7.4, .35), g.kotak("hijautoko", 0, 1.4, 5.65, 10.5, 7.5, .5)
    g.atap("irimoya", 14.4, 11, 4.6, 6.1, y=1.4, m="tembaga", nok="emas", naik=1.1, rusuk=.6, tebal=.45)
    g.kotak("kayutua", 0, -3.4, 6.6, 3.6, .2, 1.2), g.tulis("東照宮", 0, -3.55, 7.2, .9, "emas")
    for x in (-3.6, 0, 3.6):
        g.gumpal("emas", x, -2.6, 5.6, .4, .8, .1, 6)
    g.selesai()
    b.nobori(*P(-92, 66), "#c8402f", "東照宮")


def bunka_kaikan(d):
    """Tokyo Bunka Kaikan: beton, atap lempeng lebar bertepi melengkung ke atas"""
    q = cari(d, "東京文化会館")[0]
    c = np.mean(q, 0)
    q = [c + (np.array(p) - c) * .84 + (-6, -12) for p in q]
    c = np.mean(q, 0)
    g = G(*c)
    prisma(g, q, c, 3.2, "beton_", "abu", lantai=1, bingkai=None, jendela="kacagelap", pinggir=None, tinggi_jendela=.8)
    luar = [c + (np.array(p) - c) * 1.07 for p in q]
    Q = [W(*p) - W(*c) for p in luar]
    m = len(Q)
    g.mesh("beton_", [(*p, 3.2) for p in Q] + [(*(p * 1.04), 5) for p in Q], [(i, (i + 1) % m, (i + 1) % m + m, i + m) for i in range(m)])
    g.mesh("abu", [(*(p * 1.0), 4.4) for p in Q], [tuple(range(m))])
    for a, e in zip(Q, Q[1:] + Q[:1]):
        v = e * 1.04 - a * 1.04
        g.kotak("putih", *((a + e) * .52), 4.9, np.linalg.norm(v) + .2, .35, .3, rot=math.atan2(v[1], v[0]))
    g.kotak("beton_", 1, 1, 4.4, 5, 4, 2), g.kotak("dakabu", -4, 2, 4.4, 3, 3, 1)
    g.tulis("東京文化会館", -1, -7.4, 4, 1.15, "hitam")
    g.selesai()


def stasiun_koen():
    """Stasiun JR Ueno pintu Koen: aula kaca berkanopi di seberang penyeberangan"""
    g = G(226, -88, -16)
    L = 19
    g.kotak("dindingputih", 0, 2.2, 0, L, 5, 4.6), g.kotak("terang", 0, -.35, .2, 12, .1, 3.2)
    for x in np.arange(-6, 6.1, 1.5):
        g.kotak("logam", x, -.45, .2, .16, .12, 3.3)
    for x in np.arange(-L / 2 + .4, L / 2, .55):
        if abs(x) > 6.4:
            g.kotak("kayumuda", x, -.35, .2, .22, .12, 3.6)
    g.kotak("logam", 0, .6, 4.6, L + 2, 8.4, .45), g.kotak("dakabu", 0, 1, 5.05, L, 6.6, .3)
    g.kotak("hijautoko", 0, -3.55, 4.55, L + 2.1, .2, .6)
    g.kotak("putih", 0, -2.8, 5.35, 15, .4, 2.6)
    g.kotak("hijautoko", 0, -2.95, 5.45, 15, .2, .4)
    g.tulis("上野駅 公園口", -.4, -3.1, 6.85, 1.55, "hitam")
    g.selesai()


def museum_lain(d):
    for q in cari(d, "東洋館"):
        c = np.mean(q, 0)
        gbr = gedung_umum(q, 6.6, "krempucat", "dakterang", lantai=3, jendela="kacagelap", bingkai=None, tinggi_jendela=.7)
        g = G(*c, -29)
        rakit.GRUP.pop()
        g.id = gbr
        g.kotak("dakterang", 0, -1, 6.6, 17, 13, .5), g.kotak("krempucat", 0, 0, 7.1, 9, 6, 2), g.kotak("dakterang", 0, 0, 9.1, 12, 8.6, .5)
        g.tulis("東洋館", 0, -6.8, 6.6, 1.3, "hitam")
        g.selesai()
    for q in cari(d, "表慶館"):   # Hyokeikan: batu putih, tiga kubah tembaga
        c = np.mean(q, 0)
        gbr = gedung_umum(q, 6, "dindingputih", "dakabu", lantai=2)
        for p, r in ((c, 2.8), (np.array((140, 428)), 1.6), (np.array((176, 486)), 1.6)):
            g = G(*p)
            rakit.GRUP.pop()
            g.id = gbr
            g.tiang("dindingputih", 0, 0, 6, r, 1.6, n=16), g.gumpal("tembaga", 0, 0, 7.6, r * 1.02, .9, 0, 10), g.tiang("tembaga", 0, 0, 7.6 + r * .85, .15, 1.1, .03)
            g.selesai()
    for q in cari(d, "法隆寺宝物館"):
        gedung_umum(q, 5.4, "logam", "dakterang", lantai=1, jendela="kacagelap", bingkai=None, tinggi_jendela=.85)
    for nama in ("東京都美術館 中央棟", "東京都美術館 企画棟"):
        for q in cari(d, nama):
            gedung_umum(q, 4.8, "batamerah", "dakabu", lantai=2, jendela="kacagelap", bingkai=None, tinggi_jendela=.45)
    for q in cari(d, "奏樂堂"):   # Sogakudo: gedung konser kayu tua
        c = np.mean(q, 0)
        gbr = gedung_umum(q, 4.6, "dindingabu", "gentergelap", lantai=2)
        g = G(*c, -8)
        rakit.GRUP.pop()
        g.id = gbr
        g.atap("limas", 10, 6.4, 3, 4.6, m="gentergelap", nok="nok", naik=0, tebal=.3)
        g.selesai()


# ---------------------------------------------------------------- peta
IKON_KOSONG = (   # (x, y, jari-jari meter) tanpa pohon: ikon dan halaman depannya harus kelihatan
    (271, 470, 80), (236, 425, 50), (188, 338, 34), (140, 262, 48), (120, 235, 34), (166, 62, 36), (205, 75, 52), (190, 45, 38), (150, 90, 24), (226, 178, 26), (276, 250, 32), (262, 185, 40), (290, 125, 55),
    (-57, 160, 46), (-45, 132, 32), (-154, 112, 34), (-229, 92, 44), (-262, 108, 40), (-262, 70, 40), (-132, 210, 28), (-192, 200, 26), (226, -85, 60), (150, -40, 68), (60, 220, 30), (-70, 72, 20), (211, 431, 24), (312, 388, 55), (156, 450, 40))


def uenokoen():
    kota.bahan_kota()
    for n, w in (("batuhonkan", "#d9cbab"), ("gentengmuseum", "#56706a"), ("nokmuseum", "#3c524d"), ("batasains", "#a4644a"), ("tembaga", "#4f8a78"), ("beton_", "#b9b6ae"), ("panel", "#8b968c"),
                 ("perunggu", "#35423c"), ("kacagelap", "#35525f")):
        bahan(n, w, .7, .06)
    d = data()
    jalan_q = [(o["t"], o["garis"]) for o in d if "highway" in o["t"] and len(o.get("garis", [])) > 1 and o["t"].get("tunnel") != "yes" and not o["t"].get("layer", "0").startswith("-")]
    air = [(o["t"], tapak(o)) for o in d if o["t"].get("natural") == "water" and len(o.get("garis", [])) > 3 and o.get("peran") != "inner"]
    rumah = [tapak(o) for o in d if "building" in o["t"] and len(o.get("garis", [])) > 3 and o.get("peran") != "inner"]
    zoo = cari(d, "恩賜上野動物園（東園）", False)

    t = Tanah("rumput")
    for q in zoo:
        t_poli(t, "tanah", q)
    rel_q = [(228, -110), (430, -110), (430, 420), (370, 250), (345, 90), (318, 10), (300, -10)]
    t_poli(t, "gelap", rel_q)
    for q in (   # pelataran: alun-alun air mancur, depan Honkan, depan Seni Barat, depan stasiun
            [(20, 215), (95, 150), (180, 150), (215, 215), (235, 290), (185, 325), (80, 385), (35, 300)],
            [(178, 342), (203, 372), (300, 480), (245, 500), (200, 480), (120, 420), (150, 372)],
            [(140, 55), (190, 30), (215, 55), (175, 90), (158, 82)],
            [(180, -112), (262, -100), (240, -52), (262, 5), (232, 25), (200, 5), (140, 35), (90, -30), (100, -80)]):
        t_poli(t, "ubin", q)
    for tg, q in jalan_q:
        h = tg["highway"]
        if h == "pedestrian" and len(q) > 3 and q[0] == q[-1]:
            t_poli(t, "ubin", q)
        elif h in ("pedestrian",):
            t_jalan(t, "ubin", q, 9)
        elif h in ("footway", "path", "steps", "corridor"):
            t_jalan(t, "kerikil", q, 4.6)
        elif h == "service":
            t_jalan(t, "batu", q, 5)
    for tg, q in jalan_q:
        if tg["highway"] in ("secondary", "tertiary", "unclassified", "residential"):
            t_jalan(t, "trotoar", q, 19 if tg["highway"] == "secondary" else 13)
    for tg, q in jalan_q:
        if tg["highway"] in ("secondary", "tertiary", "unclassified", "residential"):
            t_jalan(t, "aspal", q, 13 if tg["highway"] == "secondary" else 8)
    for i in range(8):   # zebra cross: depan gerbang museum dan pintu Koen
        for p, u, v in (((182, 326), (.86, -.51), (.51, .86)), ((219, -52), (.7, .71), (-.71, .7))):
            a = np.array(p) + np.array(u) * (i - 4) * 3.2
            u_, v_ = np.array(u) * 1.6, np.array(v) * 13
            t_poli(t, "marka", [a - v_ / 2, a + u_ - v_ / 2, a + u_ + v_ / 2, a + v_ / 2])
    for tg, q in air:
        t_poli(t, "air", q)
    t.bangun(5000)

    daifunsui(cari(d, "大噴水", False)[0])
    honkan()
    gerbang_museum()
    sains(d)
    seni_barat(d)
    museum_lain(d)
    kebun_binatang(d)
    toshogu()
    bunka_kaikan(d)
    stasiun_koen()

    # kolam lain diberi bibir batu
    batu_id = None
    for tg, q in air:
        c = np.mean(q, 0)
        if tg.get("name") == "大噴水" or not (-300 < c[0] < 320 and 60 < c[1] < 540):
            continue
        g = G(*c, kelas="solid")
        if batu_id:
            rakit.GRUP.pop()
            g.id = batu_id
        batu_id = g.id
        for a, e in zip(q, q[1:] + q[:1]):
            u, v = W(*a) - W(*c), W(*e) - W(*c)
            g.kotak("batu", *((u + v) / 2), 0, np.linalg.norm(v - u) + .3, .6, .45, rot=math.atan2(*(v - u)[::-1]))
        g.selesai()

    # gedung lain dari tapak aslinya (satu id bersama)
    khusus = ("日本館", "地球館", "本館", "東洋館", "表慶館", "法隆寺宝物館", "東京都美術館 中央棟", "東京都美術館 企画棟", "奏樂堂", "東京文化会館", "上野動物園正門", "上野東照宮", "旧寛永寺五重塔", "唐門")
    umum_id = None
    for o in d:
        tg = o["t"]
        if "building" not in tg or len(o.get("garis", [])) < 4 or o.get("peran") == "inner" or tg.get("name") in khusus or tg["building"] in ("train_station", "museum", "roof"):
            continue
        q = tapak(o)
        c = np.mean(q, 0)
        luas = abs(sum(q[i - 1][0] * q[i][1] - q[i][0] * q[i - 1][1] for i in range(len(q)))) / 2
        if not (-330 < c[0] < 345 and -105 < c[1] < 640) or luas < (170 if c[0] < 80 else 70) or abs(c[0] - 285) < 75 and c[1] < 20 or math.dist(c, (-258, 100)) < 40 or math.dist(c, (-57, 164)) < 34 \
                or math.dist(c, (271, 489)) < 60 or math.dist(c, (211, 96)) < 30:
            continue
        kuil = tg.get("religion") or tg.get("amenity") == "place_of_worship" or c[0] > 300 and c[1] > 420
        kampus = c[0] < 60 and c[1] > 380
        satwa = c[0] < -40 and 50 < c[1] < 380
        umum_id = gedung_umum(q, 2.4 if satwa else min(5, 2.4 + luas / 600), "cokelatmuda" if kampus or satwa else "krempucat" if kuil else ("dindingputih", "dindingabu", "krempucat", "cokelatmuda")[int(c[0] + c[1]) % 4],
                              "gentergelap" if kuil else "gentercokelat" if kampus else "atapkebun" if satwa else "dakabu", umum_id, lantai=1 if satwa or luas <= 150 else 2)

    # rel JR di sisi timur + kereta Yamanote
    g = G(360, 120, kelas="solid")
    o0 = W(360, 120)
    for off in (0, 9, 24, 33):
        q = [W(x + off, y) - o0 for x, y in ((302, -115), (340, 60), (368, 200), (405, 320), (455, 440))]
        for a, e in zip(q, q[1:]):
            v = e - a
            n = np.array([-v[1], v[0]]) / np.linalg.norm(v) * .45
            for s_ in (-1, 1):
                g.tabung("logam", [(*(a + n * s_), .25), (*(e + n * s_), .25)], .1, 4)
            for f in np.linspace(0, 1, max(2, int(np.linalg.norm(v) / .9))):
                g.kotak("kayutua", *(a + v * f), 0, 1.6, .3, .15, rot=math.atan2(v[1], v[0]) - math.pi / 2)
    g.selesai()
    b.bangku(*P(60, 240)), b.bangku(*P(105, 180)), b.bangku(*P(198, 225)), b.bangku(*P(45, 300))
    for x, y, c in ((62, 222, "#1f7a68"),):   # kafe taman di sisi alun-alun
        g = G(x, y)
        g.kotak("kayumuda", 0, 1.5, 0, 7, 3.4, 2.8), g.kotak("terang", 0, -.25, .5, 5.6, .1, 1.8), g.kotak("karet", 0, 1.5, 2.8, 8, 4.6, .35)
        g.kotak(kain(c), 0, -.6, 2.5, 7.4, .8, .35), g.tulis("カフェ", 0, -.95, 3.5, 1, "putih")
        g.selesai()
    kota.halte(*P(236, 292), .48, 0, "博物館")
    kota.halte(*P(258, 26), .45, 0, "公園口")
    b.nobori(*P(-18, 118), "#2f7d5b", "どうぶつ")
    kota.papan_lipat(*P(20, 120), ("上野公園",))

    # petak bunga di sekeliling air mancur
    g = G(140, 266, kelas="hias")
    for x, y in ((100, 250), (108, 232), (178, 270), (170, 298), (130, 312), (150, 225)):
        X, Y = W(x, y) - W(140, 266)
        g.kotak("batumuda", X, Y, 0, 4.4, 2.2, .35)
        for _ in range(46):
            g.gumpal(("tomat", "kuningcat", "sakura", "nasi", "fuji")[int(rng.integers(5))] if rng.random() < .7 else "daun", X + rng.uniform(-2, 2), Y + rng.uniform(-.9, .9), .55, rng.uniform(.2, .34), .9, .1, 4)
    g.selesai()

    # pohon: dari titik pohon asli + sebaran di petak hijau, menyingkir dari gedung, jalan, air, dan ikon
    ada = []

    def boleh(x, y):
        if not (-330 < x < 345 and -105 < y < 650) or (x > 290 and y < 230) or math.dist((x, y), (282, 24)) < 24:
            return False
        if any(math.dist((x, y), (a, c)) < r for a, c, r in IKON_KOSONG) or di_dalam(x, y, rel_q):
            return False
        if -250 < x < -55 and 52 < y < 118:   # sando Toshogu
            return False
        for q in rumah:
            if di_dalam(x, y, q) or jarak_garis(x, y, q + q[:1]) < 10 or di_dalam(x, y + 18, q):
                return False
        for tg, q in air:
            if di_dalam(x, y, q) or jarak_garis(x, y, q + q[:1]) < 8:
                return False
        for tg, q in jalan_q:
            h = tg["highway"]
            r = 15 if h == "secondary" else 9 if h in ("pedestrian", "tertiary", "unclassified") else 4.5
            if jarak_garis(x, y, q) < r or h in ("pedestrian", "secondary") and jarak_garis(x, y + 13, q) < r:
                return False
        return True

    calon = [(o["titik"][0], o["titik"][1]) for o in d if o["t"].get("natural") == "tree" and "titik" in o]
    for y in np.arange(-100, 650, 16):
        for x in np.arange(-325, 345, 16):
            calon.append((x + rng.uniform(-7, 7), y + rng.uniform(-7, 7)))
    for x, y in calon:
        if boleh(x, y) and all(math.dist((x, y), p) > 12 for p in ada):
            ada.append((float(x), float(y)))
    petak = {}
    for x, y in ada:
        petak.setdefault((int((x + 330) // 75), int((y + 105) // 60)), []).append((x, y))
    for isi in petak.values():
        isi.sort(key=lambda p: p[1])
        g = G(*isi[0], kelas="occ", jari=(.7, .6))
        for x, y in isi:
            dekat = math.dist((x, y), (100, 250)) < 170
            m = ("sakura", "sakura", "daun")[int(rng.integers(3))] if dekat else ("daun", "daun", "matsu", "daun", "sakura", "ginkgo", "momiji")[int(rng.integers(7))]
            pohon(g, x, y, "matsu" if m == "matsu" and not rakit.SALJU else kota.pohon_musim("daun" if m == "matsu" else m), rng.uniform(.8, 1.08))
        g.selesai()
    b.pohon(*P(214, 424), kota.pohon_musim("ginkgo"), 1.05)   # pohon yurinoki besar di depan Honkan
    for x, y in ((84, 214), (96, 196), (188, 255), (200, 290), (75, 330), (-10, 140), (110, 135), (170, 130)):
        pohon_g = G(x, y, kelas="occ", jari=(.7, .6))
        pohon(pohon_g, x, y, kota.pohon_musim("sakura"), 1.1)
        pohon_g.selesai()

    kota.lampu_taman([P(x, y) for x, y in ((75, 215), (110, 190), (190, 240), (215, 300), (60, 310), (40, 130), (-20, 100), (-100, 76), (-180, 80), (-40, 190), (100, 350), (175, 360))])
    for x, y, z, daya in ((271, 455, 9, 2500), (-240, 85, 7, 1400), (-57, 148, 7, 1300), (211, 60, 6, 1200), (226, -100, 6, 1200), (140, 266, 6, 1200)):
        rakit.LAMPU.append((*W(x, y), z, daya, (1, .72, .42)))
    for _, x, y, _r in rakit.GRUP:
        assert np.isfinite(x + y)
    print("uenokoen: grup", len(rakit.GRUP), "pohon", len(ada))
    for n, p in (("daifunsui", (141, 266)), ("honkan", (255, 455)), ("sains", (262, 180)), ("senibarat", (205, 80)), ("thinker", (166, 62)), ("gerbang_zoo", (-57, 160)), ("toshogu", (-229, 92)),
                 ("pagoda", (-154, 116)), ("bunka", (151, -40)), ("stasiun", (226, -104)), ("spawn", (240, -30)), ("ke_selatan_barat", (-20, -100)), ("ke_selatan_tengah", (75, -100)),
                 ("halte_museum", (236, 290)), ("halte_koen", (258, 24))):
        print("  titik", n, p, "->", tuple(round(float(v), 1) for v in P(*p)))
