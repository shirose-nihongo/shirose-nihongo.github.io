"""Tokyo Skytree (東京スカイツリー): menara putih kebiruan 634 m menjulang utuh di tengah plaza, gedung hanya di pinggir (gaya peta Tokyo Tower).
Kiri pusat belanja Solamachi, kanan kafe dan kios, depan stasiun Oshiage, halte bus, dan Asakusa-dori."""
import math

import numpy as np
from mathutils import Matrix

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia

DASAR = 69   # garis tengah kaki menara (persen y)


def menara(x, y, lebar=1.3, tinggi=1.06):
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


def skytree():
    kota.bahan_kota()
    n = rakit.MALAM
    bahan("menarasky", "#b4ccf2" if n else "#dfe9f6", .5, .03, nyala=.35 if n else 0)
    bahan("intisky", "#7f97c8" if n else "#93a7c4", .6, .03, nyala=.25 if n else 0)
    bahan("birutua", "#1f3f78", .25, .04), bahan("langit", "#8fc8ee", .5, .06), bahan("kacakota", "#4f86ab", .25, .04), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04)
    bahan("strip", "#bfe9ff", .6, 0, nyala=2), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    t = Tanah("rumput")
    t.poli("beton", [(-5, -5), (105, -5), (105, 20.4), (-5, 20.4)]), t.poli("aspal", [(-4, 20), (104, 20), (104, 26), (-4, 26)]), kota.garis_putus(t, [(-2, 23), (102, 23)])
    t.poli("trotoar", [(-4, 26), (104, 26), (104, 28.5), (-4, 28.5)])
    t.poli("ubin", [(34, 48), (66, 48), (68, 70), (68, 86), (32, 86), (32, 70)])
    t.poli("ubin", [(-4, 62), (104, 62), (104, 86), (-4, 86)])
    t.elips("beton", 50, 79, 9, 6), t.elips("ubin", 50, 79, 8, 5.2)
    t.poli("trotoar", [(-4, 86), (104, 86), (104, 92.5), (-4, 92.5)]), t.poli("aspal", [(-4, 92.5), (104, 92.5), (104, 104), (-4, 104)])
    kota.garis_putus(t, [(-2, 98), (102, 98)])
    for i in range(7):   # zebra cross
        t.poli("marka", [(46.2 + i * 1.2, 93.2), (46.9 + i * 1.2, 93.2), (46.9 + i * 1.2, 104), (46.2 + i * 1.2, 104)])
    t.bangun(4500)
    for i, x in enumerate(np.arange(1, 101, 8.2)):   # kota di kejauhan, dibuat rendah supaya menara menonjol
        teluk.menara(x, 9.5, 11, 6, (7, 9, 6, 8, 6.5, 8.5)[i % 6], ("beton2", "dindingputih", "langit", "krempucat", "beton3")[i % 5], 0)
    for x, w, h, m in ((4, 10, 8, "dindingputih"), (12.5, 9, 10, "biru"), (21, 10, 7, "salem"), (29.5, 9, 9, "beton2"), (70.5, 9, 8.5, "beton2"), (79, 10, 10, "dindinggelap"), (87.5, 10, 7.5, "krem"), (96, 9, 9.5, "biru")):
        teluk.menara(x, 19, w, 6, h, m, 0)
    for x in (39.5, 60.5):
        b.pohon(x, 19, "daun", 1.15)
    menara(50, DASAR)
    # pinggir kiri: pusat belanja; pinggir kanan: kafe dan oleh-oleh
    kota.SKALA = 1.35
    kota.ruko(10, 57, 16, 3, "dindingputih", (), "ソラマチ", "#2c5bb8"), kota.ruko(26.5, 57, 14, 2, "krem", (), "水族館", "#2f8fc4")
    kota.ruko(76, 57, 15, 2, "krem", (), "喫茶", "#d9822b"), kota.ruko(91.5, 57, 13, 2, "salem", (), "お土産", "#c8402f")
    kota.SKALA = 1.25
    b.kios(73, 74.5, "#2c5bb8", "buah", s=1.25), b.kios(85, 74.5, "#c8402f", "sayur", s=1.25)
    b.payung(94.5, 69), b.payung(68.8, 66.5)
    kota.mesin_minum(97.6, 62, "biru")
    g = rakit.G(50, 81.5, 0, 1, "occ", {"kotak": [15, 2]})   # huruf untuk berfoto
    g.kotak("beton2", 0, 1, 0, 24, 2.6, .5), g.tulis("SKYTREE", 0, 1, 2.9, 4.6, "birutua", 90, .5, .14)
    g.selesai()
    kota.SKALA = 1.35
    kota.stasiun(17, 88, nama="押上駅")
    kota.halte(84, 91, .8, tujuan="浅草・錦糸町")
    kota.SKALA = 1.0
    for x, y, j, q in ((3, 34, "sakura", 1.3), (11, 33, "daun", 1.3), (19, 35, "sakura", 1.3), (27, 33, "daun", 1.25), (33, 40, "sakura", 1.25), (31, 55, "sakura", 1.15),
                       (67, 40, "sakura", 1.25), (73, 33, "daun", 1.25), (81, 35, "sakura", 1.35), (89, 33, "daun", 1.3), (97, 35, "sakura", 1.3), (68.5, 54, "sakura", 1.15),
                       (3, 73, "sakura", 1.2), (32, 70, "sakura", 1.1), (4, 91, "sakura", 1.1), (96, 90, "sakura", 1.15)):
        b.pohon(x, y, kota.pohon_musim(j), q)
    for x, y in ((40, 71), (60, 71), (8, 72), (44.5, 90.5), (66, 90.5)):
        b.semak(x, y, 1.1, "azalea")
    for x, y in ((38, 83), (62, 83), (26, 72), (92, 81)):
        b.bangku(x, y, 0)
    kota.lampu_taman(((35, 68), (65, 68), (40, 87), (60, 87), (30, 90.5), (72, 90.5), (8, 80), (93, 74)))
    for x, y, z, p in ((10, 61, 7, 1200), (26, 61, 7, 900), (76, 61, 6, 900), (91, 61, 6, 900), (73, 76, 7, 900), (85, 76, 7, 900)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y, z, p, (1, .72, .42)))
