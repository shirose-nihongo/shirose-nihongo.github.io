"""Gunung Fuji & Danau Kawaguchi (富士山・河口湖): Fuji bersalju sebagai latar besar di atas, bukit Arakurayama di kiri dengan pagoda lima tingkat Chūreitō (忠霊塔),
tangga panjang, sakura dan anjungan pandang; Danau Kawaguchi di kanan dengan perahu angsa dan dermaga sewa; jalan kota tepi danau di bawah dengan kedai hōtō dan ryokan.

Denah dipadatkan: Chūreitō (Fujiyoshida) dan Danau Kawaguchi aslinya berjarak beberapa kilometer; di sini didekatkan dalam satu layar, Fuji di utara seperti pemandangan dari pagoda.
Semua toko rancangan sendiri, nama usaha rekaan. Halte bus di (16, 91)."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, rng

H, TEPI, KANAN = 8., 40., 42.   # tinggi bukit, tepi atas tebing (persen y), bukit turun di x 42-46
TX, TW = 22, 6.5               # tangga Chūreitō (persen x, lebar satuan)


def tinggi(x, y):
    belakang = min(1, max(0, (y - 18) / 5))   # bukit turun lagi di belakang supaya kaki Fuji terlihat
    return H * min(1, max(0, (TEPI + PITA - y) / PITA)) * min(1, max(0, (KANAN + 4 - x) / 4)) * belakang


PITA = rakit.persen((0, 0, 0))[1] - rakit.persen((0, 0, H))[1]


def lampu(x, y, z, daya, warna=(1, .72, .45)):
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y, z + rakit.tinggi(x, y), daya, warna))


def fujisan(x=60, y=29.5, RX=78, RY=6, HF=26.5):
    """kerucut cekung elips; puncak bersalju dengan tepi bergerigi; kaki berhutan"""
    simpan, rakit.TINGGI = rakit.TINGGI, None
    g = rakit.G(x, y, 0, 1, "solid")
    rakit.TINGGI = simpan
    n, m = 64, 18
    r = lambda t: (1 - t) ** 1.6 * .96 + .04   # jari relatif pada tinggi relatif t
    sudut = np.linspace(0, 2 * math.pi, n, endpoint=False)

    def kulit(mat, t0, t1, tepi=None, besar=1.0):
        v, f = [], []
        ts = np.linspace(0, 1, m)
        for i, q in enumerate(ts):
            for a in sudut:
                lo = t0 if tepi is None else tepi(a)
                t = lo + (t1 - lo) * q
                v.append((math.cos(a) * RX * r(t) * besar, RY + math.sin(a) * RY * r(t) * besar, HF * t))
        for i in range(m - 1):
            for k in range(n):
                k2 = (k + 1) % n
                f.append((i * n + k, i * n + k2, (i + 1) * n + k2, (i + 1) * n + k))
        f.append(tuple(range((m - 1) * n, m * n)))
        g.mesh(mat, v, f)
    gerigi = lambda a: .58 + .07 * math.sin(a * 7 + .5) + .05 * math.sin(a * 13) + .04 * math.sin(a * 23 + 1)
    kulit("fujihutan", 0, .1)
    kulit("fujibiru", .09, .62)
    kulit("salju", 0, .995, tepi=gerigi, besar=1.012)
    for k in range(11):   # alur salju turun di lereng depan
        a = -math.pi / 2 + (k - 5) * .1
        t0, t1 = gerigi(a) - .07 - .04 * (k % 3), gerigi(a)
        P = [(math.cos(a) * RX * r(t) * 1.015, RY + math.sin(a) * RY * r(t) * 1.015, HF * t) for t in np.linspace(t0, t1, 5)]
        g.tabung("salju", P, [.08, .18, .28, .34, .36], 5)
    g.selesai()
    return g


def tebing():
    """dinding batu berlumut bukit Arakurayama, terputus di tangga"""
    g = rakit.G(50, 50)
    for k in range(-3, int(KANAN) + 5):
        if abs(k - TX) < TW / 3.2:
            continue
        h = H * min(1, max(0, (KANAN + 4 - k) / 4))
        if h < .3:
            continue
        X, Y = dunia(k, TEPI + PITA, 0)
        for z in range(4):
            g.kotak(("batu", "batumuda", "batu", "lumut")[int(rng.integers(4))], X + (z % 2) * .8, Y + .7 + rng.uniform(-.14, .14), z * h / 4, 1.54, 1.6, h / 4 - .08)
        g.kotak("rumput", X, Y + .9, h, 1.62, 2, .4)
    g.selesai()


def tangga():
    X, Y = dunia(TX, TEPI + PITA, 0)
    n, run = 16, 1.15
    g, p = rakit.G(50, 50, kelas="lantai"), rakit.G(50, 50)
    for k in range(n):
        g.kotak("dakabu" if k % 2 else "dakterang", X, Y + .5 - k * run / 2, 0, TW, 1.6 + k * run, H - k * H / n)
        for a in (-1, 1):
            p.kotak("merah", X + a * (TW / 2 + .3), Y + .8 - (k + .5) * run, H + .9 - k * H / n, .25, run, .25)
            p.kotak("batu", X + a * (TW / 2 + .5), Y + .8 - (k + .5) * run, 0, 1.1, run, H + .2 - k * H / n)
    for a in (-1, 1):
        for k in range(0, n + 1, 4):
            p.tiang("merah", X + a * (TW / 2 + .3), Y + .8 - k * run, H + .2 - k * H / n, .12, .9)
    g.selesai(), p.selesai()
    s = rakit.G(*rakit.persen((X - TW / 2 - 2.2, Y - .6, 0)), kelas="occ", jari=(.6, .5))
    s.kotak("batumuda", 0, 0, 0, 1.2, 1.2, 4.6), s.kotak("batu", 0, 0, 4.6, 1.5, 1.5, .3)
    for i, c in enumerate("忠霊塔"):
        s.tulis(c, 0, -.62, 3.7 - i * 1.15, .95, "hitam", tebal=.03)
    s.selesai()


def anjungan(x, y):
    """anjungan pandang kayu di bibir bukit, pagar dan teropong koin"""
    g = rakit.G(x, y, 0, 1, "lantai")
    g.kotak("papan", 0, 0, 0, 13, 5, .4)
    g.selesai()
    p = rakit.G(x, y + .2, 0, 1, "occ", (5, .5))
    for a in np.linspace(-6.4, 6.4, 9):
        p.tiang("kayutua", a, -2.4, 0, .12, 1.6)
    p.tabung("kayutua", [(-6.4, -2.4, 1.5), (6.4, -2.4, 1.5)], .1, 6)
    for a in (-6.4, 6.4):
        p.tabung("kayutua", [(a, -2.4, 1.5), (a, 2.4, 1.5)], .1, 6)
    p.tiang("beton3", 3.5, 1, .4, .25, 2.6), p.kotak("biru", 3.5, 1, 3, 1.2, 1.2, .8), p.tabung("logam", [(3.2, .3, 3.4), (3.2, -.4, 3.5)], .22, 8), p.tabung("logam", [(3.8, .3, 3.4), (3.8, -.4, 3.5)], .22, 8)
    p.kotak("kayumuda", -3.5, 2.2, 0, 3.4, .2, 2.4), p.kotak("kayutua", -3.5, 2.1, 2.4, 3.8, .4, .2), p.tulis("展望台", -3.5, 2, 1.6, .7, "hitam", tebal=.02)
    p.selesai()


def angsa(x, y, a, s=1.3):
    """perahu kayuh angsa"""
    g = rakit.G(x, y, a, s, "hias", z=-.7)
    g.gumpal("nasi", 0, 0, .2, 1.8, .55, .05, 10), g.kotak("biru", -.5, 0, .5, 1.5, 1.9, .55), g.kotak("biru", -.9, 0, .5, .3, 1.9, 1.4)
    g.tabung("nasi", [(1.3, 0, .5), (1.8, 0, 1.7), (2, 0, 2.6)], .3, 7), g.gumpal("nasi", 2.2, 0, 2.7, .52, 1, 0, 7), g.gumpal("jingga", 2.78, 0, 2.62, .22, 1, 0, 5)
    for q in (-1, 1):
        g.mesh("nasi", [(-.2, q * 1.3, .5), (-1.9, q * 1.6, 1.6), (-1.7, q * 1.2, .5)], [(0, 1, 2), (2, 1, 0)])
    g.selesai()


def dermaga(x, y):
    """dermaga kayu menjorok ke danau, kios sewa perahu angsa"""
    g = rakit.G(x, y, 0, 1, "lantai")
    L = dunia(x, y - 9)[1] - dunia(x, y)[1]
    g.kotak("papan", 0, L / 2, -.25, 4, L, .35)
    for q in np.linspace(.5, L - .5, 5):
        for a in (-1.8, 1.8):
            g.tiang("kayutua", a, q, -2, .18, 2.3)
    g.selesai()
    kota.SKALA = 1.1
    b.kios(x + 9, y + 3.5, "#2c5aa0", "buah", s=1.1)
    b.nobori(x + 4.5, y + 3, "#2c5aa0", "貸ボート")
    kota.SKALA = 1.0


def fuji():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("fujibiru", "#5f7fb4", .85, .08, .3), bahan("fujihutan", "#3d6b4a", .9, .2, .4), bahan("beton3", "#bcc3ca", .8, .04), bahan("lumut", "#7f9a62", .95, .2, .5)
    rakit.TINGGI = tinggi
    t = Tanah("rumput")
    t.poli("air", [(46, 32), (70, 31.5), (104, 32), (104, 63), (82, 64.5), (62, 63.5), (52, 61), (47, 52), (45.5, 42)])
    t.poli("kerikil", [(4, 24), (30, 24), (30, 38), (4, 38)])
    t.jalan("tanah", [(17, 38), (TX, 39.5), (31, 38.5)], 2.6)
    t.poli("batu", [(TX - 3, TEPI + PITA), (TX + 3, TEPI + PITA), (TX + 3.2, 72), (TX - 3.2, 72)])
    t.jalan("tanah", [(44, 70), (52, 67.5), (70, 67.5), (88, 68.5), (104, 68)], 3.6)
    t.poli("ubin", [(-5, 72), (50, 72), (50, 88), (-5, 88)])
    t.jalan("ubin", [(48, 80), (62, 74), (78, 72)], 3)
    t.poli("trotoar", [(-5, 87.5), (105, 87.5), (105, 94), (-5, 94)]), t.poli("aspal", [(-5, 94), (105, 94), (105, 105), (-5, 105)])
    kota.garis_putus(t, [(-4, 99.5), (104, 99.5)])
    t.bangun(4000)

    fujisan()
    # bukit Chūreitō
    tebing(), tangga()
    b.pagoda(16, 31, s=.95)
    b.torii(TX, TEPI + .2, .72)
    anjungan(34, 37.5)
    for x, y, j, s in ((5, 27, "sakura", 1), (27.5, 27.5, "sakura", 1), (36, 28.5, "sakura", .95), (5, 39, "sakura", 1.05), (11, 40, "sakura", .9), (30, 40.5, "sakura", .85), (41, 34, "daun", .95), (39, 41, "sakura", .85)):
        b.pohon(x, y, kota.pohon_musim(j), s)
    b.lentera(18.5, 39.2, .7), b.lentera(25.5, 39.2, .7)
    for x in (4, 9, 14, 29, 35, 40):   # semak di bibir tebing
        b.semak(x, TEPI + .6, .9, "azalea" if x % 2 else None)
    # danau: perahu angsa, dermaga
    for x, y, a in ((62, 50, 160), (70, 43, 30), (80, 52, 200), (90, 41, 340), (57.5, 59.5, 90), (61, 59.8, 90)):
        angsa(x, y, a)
    dermaga(54.5, 66.5)
    for x, y in ((48, 33), (99, 33), (68, 32.5), (85, 32.5)):   # pohon di tepi seberang
        b.matsu(x, y, .7)
    for x, y in ((3, 9), (30, 11), (38, 5), (45, 15), (97, 7), (89, 3)):   # hutan kaki gunung
        b.matsu(x, y, 1)
    # kota tepi danau
    b.machiya(9, 72, 18, 10, "#5a3d2a", "湖月", "旅館", lantai=2, lampu="lampionk")
    b.machiya(34, 72, 16, 10, "#7a5230", "ほうとう", "ほうとう", lantai=1)
    b.nobori(42, 71.5, "#c8402f", "ほうとう"), b.nobori(26.5, 71.5, "#2f8f45", "名物")
    for x, y in ((66, 71.5), (77, 71), (88, 71.5), (98, 71)):
        b.pohon(x, y, kota.pohon_musim("sakura"), .95)
    for x, y in ((71, 78), (84, 78), (94, 80)):
        b.bangku(x, y)
    b.pohon(60, 84, kota.pohon_musim("sakura"), .9), b.pohon(90, 85, kota.pohon_musim("sakura"), .9)
    kota.SKALA = 1.15
    kota.halte(16, 91.5, .8, tujuan="河口湖駅・富士山駅")
    kota.mesin_minum(46, 86, "tomat")
    kota.SKALA = 1.0
    kota.lampu_taman(((4, 86.5), (28, 86.5), (46, 74), (64, 69.5), (82, 69.5), (98, 86.5), (TX + 4.5, 70)))
    for x, y, z, p in ((9, 75, 5, 1100), (34, 75, 5, 1000), (59, 69, 5, 800), (16, 35, 6, 1800), (16, 35, 18, 1300), (34, 39, 4, 600), (TX, 42, 4, 700)):
        lampu(x, y, z, p)
