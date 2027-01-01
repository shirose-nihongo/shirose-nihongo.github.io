"""Tokyo Skytree (東京スカイツリー): menara 634 m di tengah, sekelilingnya isi Tokyo Skytree Town yang asli (dipadatkan):
kiri Tokyo Solamachi dan Akuarium Sumida, kanan East Yard berkubah planetarium dan East Tower, depan sungai Kitajukken
dengan dua jembatan, tepian sakura, pintu stasiun Oshiage, dan halte bus."""
import math

import numpy as np
from mathutils import Matrix

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, rng

DASAR = 66     # garis tengah kaki menara (persen y)
BESAR = 1.6    # perbesaran gedung Skytree Town
HANGAT = (1, .72, .42)


def G(x, y, skala=1, kelas="solid", jari=None, yaw=0):
    return rakit.G(x, y, yaw, skala * BESAR, kelas, jari and tuple(j * skala * BESAR for j in jari))


def menara(x, y, lebar=1.3, tinggi=1.0):
    """634 m: kaki segitiga yang berubah bulat, rangka diagrid putih kebiruan, dek pandang (350 m), galeri (450 m), antena"""
    g = rakit.G(x, y, 0, 1, "occ", (6.4, 3.4))
    g.M = g.M @ Matrix.Diagonal((lebar, lebar, tinggi, 1))   # gemuk sedikit supaya terbaca di HP
    R0, DEK, GAL, PUNCAK, H = 6.4, 29.5, 38.6, 42.5, 55
    z_rangka = lambda z: 2.2 + (R0 - 2.2) * max(0, 1 - z / DEK) ** 1.5 if z <= DEK else 2.2 - .75 * (z - DEK) / (PUNCAK - DEK)

    def titik(th, z, k=1.0):
        w = max(0, 1 - z / 24)   # 1 = segitiga, 0 = lingkaran
        phi = (th + math.pi / 2) % (2 * math.pi / 3)
        r = z_rangka(z) * k * (w * .5 / math.cos(phi - math.pi / 3) * 1.25 + (1 - w))
        return (math.cos(th) * r, math.sin(th) * r, z)

    g.tabung("intisky", [(0, 0, 0), (0, 0, DEK), (0, 0, PUNCAK)], [1.7, 1.15, .9], 16)
    zs = np.linspace(0, PUNCAK, 48)
    for i in range(12):
        for s in (-1, 1):
            g.tabung("menarasky", [titik(i * math.pi / 6 + s * z * .075, z) for z in zs], .17, 5)
    for z in np.arange(1.6, PUNCAK, 2.7):
        g.tabung("menarasky", [titik(t, z) for t in np.linspace(0, 2 * math.pi, 37)], .11, 5)
    for i in range(3):   # tiga tiang sudut kaki
        a = -math.pi / 2 + i * 2 * math.pi / 3
        g.tabung("menarasky", [titik(a, z) for z in np.linspace(0, DEK, 24)], [.62 - .32 * t for t in np.linspace(0, 1, 24)], 9)
        g.kotak("batumuda", *titik(a, 0)[:2], 0, 1.9, 1.9, .8)
    kaca = "strip" if rakit.MALAM else "kacakota"

    def dek(z, lapis):
        """tumpukan cakram: (tinggi, jari bawah, jari atas, bahan)"""
        for h, r1, r2, m in lapis:
            g.tiang(m, 0, 0, z, r1, h, r2, 36)
            if m == kaca:
                for k in range(24):
                    a = k * math.pi / 12
                    g.tabung("nasi", [(math.cos(a) * r1, math.sin(a) * r1, z), (math.cos(a) * r2, math.sin(a) * r2, z + h)], .07, 4)
            z += h

    dek(DEK - 1.8, ((1.8, 2.1, 4.2, "menarasky"), (.35, 4.35, 4.35, "nasi"), (1.25, 4.25, 4.75, kaca), (.35, 4.95, 4.95, "nasi"), (1.15, 4.6, 5.0, kaca), (.45, 5.15, 4.9, "nasi"), (1.0, 3.9, 2.0, "menarasky")))
    dek(GAL - .9, ((.9, 1.6, 2.9, "menarasky"), (.25, 3.0, 3.0, "nasi"), (1.3, 2.85, 3.2, kaca), (.3, 3.4, 3.3, "nasi"), (.8, 2.6, 1.5, "menarasky")))
    # lorong spiral galeri (Tembo Galleria)
    g.tabung("strip" if rakit.MALAM else "kacabening", [(math.cos(a) * 3.35, math.sin(a) * 3.35, GAL - 1.2 + 2.9 * (a / (2 * math.pi))) for a in np.linspace(-math.pi * 1.4, math.pi * .45, 30)], .34, 8)
    g.tiang("menarasky", 0, 0, PUNCAK - .4, 1.75, .8, 1.75, 16)
    g.tiang("intisky", 0, 0, PUNCAK, 1.0, 5, .75, 12), g.tiang("menarasky", 0, 0, PUNCAK + 5, .55, H - PUNCAK - 5, .3, 8)
    for z in np.arange(PUNCAK + 1.2, H - .5, 1.5):
        g.tiang("menarasky", 0, 0, z, 1.15 if z < PUNCAK + 5 else .75, .3, n=12)
    g.gumpal("lampumerah", 0, 0, H + .25, .42, 1, 0, 6)
    g.selesai()
    X, Y = dunia(x, y)
    for z, p in ((5, 900), (14, 900), (23, 900), (31, 1600), (40, 900), (49, 500)):
        rakit.LAMPU.append((X, Y - 9, z * tinggi, p, (.45, .62, 1)))


def sayap(x, y, w, H, d=8):
    """blok Solamachi: dasar batu krem, lantai atas kaca bergaris putih, taman atap berundak"""
    g = G(x, y)
    g.kotak("krem", 0, d / 2, 0, w, d, 2.6)
    g.kotak("terang" if rakit.MALAM else "kacakota", 0, -.04, .2, w - .8, .14, 1.9)
    g.kotak("kacabiru", 0, d / 2 + .3, 2.6, w - .6, d - .6, H - 2.6)
    for z in np.arange(2.6, H + .1, 1.35):
        g.kotak("nasi", 0, d / 2 + .25, z, w, d, .28)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, int(w / 1.5) + 1):
        g.kotak("nasi", a, .24, 2.6, .18, .18, H - 2.6)
    g.kotak("dakterang", 0, d / 2 + .3, H + .28, w - .4, d - .8, .25)
    for a in np.linspace(-w / 2 + 1.2, w / 2 - 1.2, max(2, int(w / 3))):
        g.gumpal("daunm", a, d * .72, H + .95, .9, .7, .2, 6)
    for i in range(int(w / 2.4)):   # kanopi toko warna-warni
        a = -w / 2 + 1.3 + i * 2.4
        g.atap("pelana", 2.1, 1.3, .35, 2.05, x=a, y=-.55, m=("tomat", "nasi", "hijautoko", "kuningcat")[i % 4], rusuk=0, naik=0, nok="nasi", tebal=.14)
    g.selesai()


def papan_gedung(g, teks, x, y, z, u, latar="birutua", huruf="nasi"):
    g.kotak(latar, x, y, z, len(teks) * u + .7, .2, u + .55), g.tulis(teks, x, y - .14, z + (u + .55) / 2, u, huruf)


def akuarium(x, y):
    """Sumida Aquarium: jendela tangki biru berisi ubur-ubur dan ikan, penguin di depan"""
    g = G(x, y, 1, "occ", (5, 1.6))
    g.kotak("birutua", 0, .6, 0, 10, 1.2, 5.6)
    g.kotak("airtangki", 0, -.05, .5, 9, .14, 3.4)
    for a, z in ((-3.2, 3), (-1.4, 2.2), (3.1, 2.8)):   # ubur-ubur
        g.gumpal("nasi", a, -.3, z, .55, .6, 0, 8)
        for k in (-.25, 0, .25):
            g.tabung("nasi", [(a + k, -.3, z - .25), (a + k * 1.5, -.3, z - .7), (a + k, -.3, z - 1.2)], .05, 4)
    for a, z, m in ((1, 1.6, "jingga"), (.2, 3.2, "kuningcat"), (-3.6, 1.2, "tomat")):
        g.gumpal(m, a, -.25, z, .38, .55, 0, 8), g.kotak(m, a - .45, -.25, z - .18, .28, .1, .36)
    g.kotak("nasi", 0, -.1, 4.15, 9.2, .2, 1.25), g.tulis("すみだ水族館", 0, -.24, 4.77, .95, "birutua")
    g.selesai()
    for i, dx in enumerate((-40, 44)):
        g = G(x + dx / 14 * BESAR, y + 2.8 * BESAR, 1.15, "occ", (1, .7))
        g.kotak("batumuda", 0, 0, 0, 1.9, 1.4, .5), g.gumpal("karet", 0, 0, 1.7, .8, 1.5, 0, 10), g.gumpal("nasi", 0, -.4, 1.55, .58, 1.5, 0, 10)
        g.gumpal("karet", 0, -.05, 3.05, .58, 1, 0, 10), g.gumpal("jingga", 0, -.66, 2.95, .18, .8, 0, 6)
        for s in (-1, 1):
            g.gumpal("nasi", s * .24, -.52, 3.22, .12, 1, 0, 6), g.gumpal("karet", s * .24, -.62, 3.22, .06, 1, 0, 5)
            g.tabung("karet", [(s * .65, 0, 2.2), (s * 1.15, -.1, 1.3)], [.22, .08], 6), g.gumpal("jingga", s * .36, -.5, .6, .28, .4, 0, 6)
        g.selesai()


def planetarium(x, y):
    """kubah planetarium Tenku di atap East Yard"""
    g = G(x, y, 1, "hias")
    z = 7.6
    g.tiang("birutua", 0, 0, z, 3.4, .7, n=28), g.gumpal("birutua", 0, 0, z + .6, 3.2, .85, 0, 20)
    for i in range(26):
        a, e = rng.uniform(math.pi, 2 * math.pi), rng.uniform(.15, 1.2)
        g.gumpal("emas", math.cos(a) * math.cos(e) * 3.25, math.sin(a) * math.cos(e) * 3.25, z + .6 + math.sin(e) * 2.75, rng.uniform(.09, .18), 1, 0, 4)
    papan_gedung(g, "プラネタリウム天空", 0, -3.6, z + .1, .62, "nasi", "birutua")
    g.selesai()


def jembatan(x, y0, y1, w=5.4, rel="biru"):
    """jembatan beton datar dengan pagar, membentang utara-selatan dari y0 (utara) ke y1 (selatan)"""
    p = dunia(x, y0)[1] - dunia(x, y1)[1]
    g = rakit.G(x, y1, 0, 1, "lantai")
    W = w * 1.6
    g.kotak("dakterang", 0, p / 2, -.2, W, p, .7)
    g.kotak("dakabu", 0, p / 2, -1.6, W - 1, p - 2, 1.4)
    for s in (-1, 1):
        g.kotak(rel, s * (W / 2 - .2), p / 2, .5, .3, p, .25, ), g.kotak(rel, s * (W / 2 - .2), p / 2, 1.6, .35, p, .22)
        for q in np.linspace(.5, p - .5, int(p / 1.6)):
            g.kotak(rel, s * (W / 2 - .2), q, .5, .14, .14, 1.2)
        for q in (1, p - 1):
            g.tiang("logam", s * (W / 2 - .2), q, .5, .14, 4.2), g.gumpal("terang", s * (W / 2 - .2), q, 4.9, .38, 1, 0, 8)
    g.selesai()
    X, Y = dunia(x, (y0 + y1) / 2)
    rakit.LAMPU.append((X, Y, 4, 600, HANGAT))


def perahu(x, y):
    """perahu wisata kecil beratap di kanal"""
    g = rakit.G(x, y, 0, 1, "hias")
    L = 11
    v = [(a * L / 2, q * (1.6 - abs(a) ** 3 * 1.1), z) for a in np.linspace(-1, 1, 9) for q, z in ((-1, 1.2), (-.6, -.3), (.6, -.3), (1, 1.2))]
    f = [(i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4) for i in range(8) for k in range(3)]
    g.mesh("nasi", v, f), g.kotak("biru", 0, 0, 1, L - 1.4, 2.6, .3)
    g.kotak("kacabiru", 0, 0, 1.3, L * .55, 2.2, 1.4), g.kotak("nasi", 0, 0, 2.7, L * .6, 2.6, .25)
    g.selesai()


def east_tower(x, y):
    """East Tower: menara kantor di ujung timur"""
    g = G(x, y)
    g.kotak("kacakota", 0, 3, 0, 7, 6, 17)
    for z in np.arange(1.2, 17, 1.25):
        g.kotak("terang" if rakit.MALAM and int(z) % 3 == 0 else "dakterang", 0, 3, z, 7.2, 6.2, .22)
    for a in (-3.5, 0, 3.5):
        g.kotak("nasi", a, -.1, 0, .35, .3, 17)
    g.kotak("nasi", 0, 3, 17, 7.6, 6.6, .5), g.kotak("dakabu", 0, 3.4, 17.5, 4, 3.4, 1.2)
    g.selesai()


def skytree():
    kota.bahan_kota()
    n = rakit.MALAM
    bahan("menarasky", "#b4ccf2" if n else "#dfe9f6", .5, .03, nyala=.35 if n else 0)
    bahan("intisky", "#7f97c8" if n else "#93a7c4", .6, .03, nyala=.25 if n else 0)
    for m, w in (("kacakota", "#4f86ab"), ("kacabiru", "#79abd0"), ("birutua", "#1f3f78"), ("airtangki", "#2f8fc4"), ("langit", "#8fc8ee"), ("beton2", "#d6dade"), ("beton3", "#bcc3ca")):
        bahan(m, w, .25 if m != "beton2" and m != "beton3" else .8, .04)
    bahan("strip", "#bfe9ff", .6, 0, nyala=2), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    t = Tanah("rumput")
    t.poli("beton", [(-5, -5), (105, -5), (105, 24), (-5, 24)])
    t.poli("aspal", [(-5, 15), (105, 15), (105, 21), (-5, 21)]), kota.garis_putus(t, [(-2, 18), (102, 18)])
    t.poli("ubin", [(-5, 36), (105, 36), (105, 72), (-5, 72)])   # pelataran Skytree Town
    t.poli("rumput", [(40, 36), (60, 36), (58, 52), (42, 52)])
    t.elips("beton", 50, DASAR, 12, 8), t.elips("ubin", 50, DASAR, 10.8, 7)
    t.poli("air", [(-5, 73), (105, 73), (105, 82), (-5, 82)])   # sungai Kitajukken
    t.poli("ubin", [(-5, 83), (105, 83), (105, 105), (-5, 105)])
    t.bangun(0)
    for i, x in enumerate(np.arange(1, 101, 8.3)):   # kota di kejauhan
        teluk.menara(x, 12, 10, 6, (7, 10, 6, 9, 7.5, 11)[i % 6], ("beton2", "dindingputih", "krempucat", "beton3", "salem")[i % 5], 0)
    for x in (5, 13, 22, 31, 39, 61, 69, 78, 97):
        b.pohon(x, 29, kota.pohon_musim("sakura" if x % 2 else "daun"), 1.15)

    menara(50, DASAR)
    # barat: Tokyo Solamachi dan Akuarium Sumida
    sayap(12, 53, 15, 9.5), sayap(31.5, 47, 10, 7.4)
    g = G(12, 52.7, kelas="occ", jari=(.5, .5))
    papan_gedung(g, "東京ソラマチ", 0, -.3, 7, 1.7)
    g.selesai()
    akuarium(23, 66)
    # timur: East Yard berkubah planetarium, lalu East Tower
    sayap(70, 53, 13, 7.4), planetarium(70, 54.6), east_tower(90, 55)
    # prasasti di kaki menara
    g = rakit.G(38.5, 69, 0, .85, "occ", (5, .8))
    g.kotak("batumuda", 0, 0, 0, 17, 1.6, .5), g.kotak("nasi", 0, 0, .5, 16.4, 1.1, 2.8)
    g.tulis("東京スカイツリー", 0, -.6, 2.4, 1.5, "birutua", tebal=.03), g.tulis("TOKYO SKYTREE  634m", 0, -.6, .95, .9, "biru", tebal=.03)
    g.selesai()
    # sungai dan tepiannya
    jembatan(30, 72, 83.6, rel="biru"), jembatan(70, 72, 83.6, rel="merah")
    perahu(50, 79.5), perahu(9, 79), perahu(89, 78.6)
    for x in (4, 11, 61.5, 81, 89, 96):
        b.pohon(x, 71.5, kota.pohon_musim("sakura"), .85)
    for x in (41, 59):
        b.bangku(x, 70.5, 0)
    kota.SKALA = 1.25
    kota.stasiun(12, 97, nama="押上駅")
    kota.halte(85, 96, .8, tujuan="浅草・錦糸町")
    kota.SKALA = 1.0
    for x, y, q in ((25, 92, 1.0), (40, 99, 1.05), (61, 99, 1.05), (73, 92, 1.0), (97, 98, 1.1)):
        b.pohon(x, y, kota.pohon_musim("sakura"), q)
    for x, y in ((35, 88), (65, 88)):
        b.bangku(x, y, 0)
    kota.lampu_taman(((15, 71), (37, 71), (64, 71), (76, 71), (44, 87), (56, 87), (22, 97), (75, 97)))
    for x, y, z, p in ((12, 53, 7, 1500), (31, 49, 6, 900), (22, 68, 6, 1400), (70, 53, 7, 1300), (90, 56, 8, 1200), (50, 75, 4, 900), (30, 78, 4, 600), (70, 78, 4, 600)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y, z, p, HANGAT))
