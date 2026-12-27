"""Tokyo Skytree & Oshiage (東京スカイツリー・押上): menara rangka putih kebiruan (terpotong tepi atas, dek pandang terlihat),
kompleks belanja di kakinya (nama rekaan), kanal Kitajukken (北十間川) dengan dua jembatan, tepian sakura, jalan Asakusa-dori dan pintu masuk stasiun Oshiage.

Denah dipadatkan: utara di atas (menara dan kompleks), kanal mendatar di tengah, jalan dan stasiun di depan. Kiri = barat (arah Asakusa), kanan = timur.
Semua bangunan rancangan sendiri, nama usaha rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import pelabuhan as teluk
import rakit
import sendagi as kota
from rakit import G, Tanah, bahan, dunia, kain, rng
from sendagi import cakram, garis_putus, pohon_musim
from shibuya import BIRU, HANGAT, bahan_neon, neon, papan, zebra

MX, MY = 50, 41     # kaki menara (persen)
KOMPLEKS = 53       # garis depan kompleks belanja


def menara(x, y):
    """Skytree: kaki segitiga melebar, rangka silang, poros tengah, dek pandang bundar besar dan galeri di atasnya"""
    g = G(x, y, 0, 1, "occ", {"kotak": [14, 7]})
    H, T = 80, 40
    jari = lambda z: 2.3 + 10 * max(0, 1 - z / T) ** 1.6
    zs = np.linspace(0, T, 26)
    g.tabung("menarasky", [(0, 0, z) for z in zs], [jari(z) * .55 for z in zs], 20)
    for i in range(10):   # rangka berpilin dua arah
        for s in (-1, 1):
            g.tabung("menarasky", [(math.cos(i * 2 * math.pi / 10 + s * z / 8) * jari(z), math.sin(i * 2 * math.pi / 10 + s * z / 8) * jari(z), z) for z in np.linspace(0, T, 32)], .2, 5)
    for z in np.arange(2, T - 1, 3):   # cincin rangka
        g.tiang("menarasky", 0, 0, z, jari(z), .25, n=28)
    for i in range(3):   # tiga kaki segitiga
        a = i * 2 * math.pi / 3 - math.pi / 2
        g.tabung("menarasky", [(math.cos(a) * 12.5, math.sin(a) * 12.5, 0), (math.cos(a) * 8, math.sin(a) * 8, 9), (math.cos(a) * 4, math.sin(a) * 4, 22)], [1.2, .9, .5], 8)
        g.kotak("beton3", math.cos(a) * 12.5, math.sin(a) * 12.5, 0, 3, 3, .8)
    for z0, r, h in ((29, 6.4, 4), (38.5, 4.2, 2.4)):   # dek pandang dan galeri
        g.tiang("nasi", 0, 0, z0 - 1, r * .6, 1, r, 30), g.tiang("strip" if rakit.MALAM else "kacakota", 0, 0, z0, r, h, n=36)
        for k in range(18):
            a = k * math.pi / 9
            g.kotak("nasi", math.cos(a) * r, math.sin(a) * r, z0, .24, .24, h, rot=a)
        g.tiang("nasi", 0, 0, z0 + h, r, .8, r * .8, 30)
    g.tiang("menarasky", 0, 0, T, 2.3, H - T, 1.4, 14)
    for z in (44, 52, 60, 68):
        g.gumpal("lampumerah" if rakit.MALAM else "nasi", 2.2, -1.2, z, .25, 1, 0, 5)
    g.selesai()
    X, Y = dunia(x, y)
    for z, p in ((8, 600), (18, 500), (31, 900), (40, 400)):
        rakit.LAMPU.append((X, Y - 9, z, p, (.5, .68, 1)))

def kompleks(x, w, nama, sisi):
    """gedung belanja rendah berkaca di kaki menara; sisi = -1 kiri / 1 kanan (papan tegak di ujung luar)"""
    g = G(x, KOMPLEKS)
    d, H = 22, 16
    g.kotak("dakabu", 0, d / 2, 0, w + .6, d + .6, .4)
    g.kotak("nasi", 0, d / 2, .4, w, d, H)
    for z, h in ((.6, 4.2), (5.8, 3.6), (10.4, 3.6)):   # pita kaca tiap lantai
        g.kotak("terang" if z < 1 or rakit.MALAM else "kacabiru", 0, -.05, z, w - 1, .2, h)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, int(w / 2.6)):
        g.kotak("nasi", a, -.18, .4, .26, .22, H - .2)
    for a in np.linspace(-w / 2 + 3, w / 2 - 3, 3):   # pintu masuk berkanopi
        g.kotak("logam", a, -1.2, 4.6, 5.4, 2.4, .3), g.kotak("kaca", a, -.3, .4, 3, .15, 3.8)
    g.kotak("dakterang", 0, d / 2, H + .4, w + .4, d + .4, .4)
    for a in np.linspace(-w / 2 + 2, w / 2 - 2, int(w / 6)):   # taman atap
        g.gumpal("daunm", a, d * .6, H + 1.2, 1.3, .6, .2, 6)
    papan(g, 0, -.4, 4.8, nama, 1.6, "birutua", "nputih")
    kota.ac(g, sisi * w / 3, d * .4, H + .8)
    for i, a in enumerate(np.linspace(-w / 2 + 6, w / 2 - 6, 6)):   # spanduk musim semi di muka kaca
        if abs(a) > 6:
            g.kotak(kain(("#f28fb1", "#4f9ed8", "#f6c445")[i % 3]), a, -.4, 6, 1.6, .1, 7.6), g.tulis("春", a, -.48, 12, 1.1, "nputih", tebal=.02)
    g.selesai()
    neon(x, KOMPLEKS, HANGAT, 1000, 5, 3), neon(x - sisi * w / 6, KOMPLEKS, BIRU, 600, 9, 2)


def jembatan(x, y0, y1, w=5.4, rel="biru"):
    """jembatan beton datar dengan pagar, membentang utara-selatan dari y0 (utara) ke y1 (selatan)"""
    p = dunia(x, y0)[1] - dunia(x, y1)[1]
    g = G(x, y1, 0, 1, "lantai")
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
    g = G(x, y, 0, 1, "hias")
    L = 11
    v = [(a * L / 2, q * (1.6 - abs(a) ** 3 * 1.1), z) for a in np.linspace(-1, 1, 9) for q, z in ((-1, 1.2), (-.6, -.3), (.6, -.3), (1, 1.2))]
    f = [(i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4) for i in range(8) for k in range(3)]
    g.mesh("nasi", v, f), g.kotak("biru", 0, 0, 1, L - 1.4, 2.6, .3)
    g.kotak("kacabiru", 0, 0, 1.3, L * .55, 2.2, 1.4), g.kotak("nasi", 0, 0, 2.7, L * .6, 2.6, .25)
    g.selesai()


def skytree():
    bahan_neon()
    m = rakit.MALAM
    bahan("menarasky", "#b9cff5" if m else "#eef2f8", .5, .03, nyala=.12 if m else 0), bahan("lampumerah", "#ff3b2a", .6, 0, nyala=2.4)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6)
    t = Tanah("rumput")
    t.poli("beton", [(-5, -5), (105, -5), (105, 53), (-5, 53)])
    t.poli("ubin", [(-5, 53), (105, 53), (105, 60.5), (-5, 60.5)])   # tepian utara
    t.poli("air", [(-5, 61.5), (105, 61.5), (105, 69.5), (-5, 69.5)])   # kanal Kitajukken
    t.poli("ubin", [(-5, 70.4), (105, 70.4), (105, 75.5), (-5, 75.5)])   # tepian selatan
    t.poli("aspal", [(-5, 76.5), (105, 76.5), (105, 85.5), (-5, 85.5)])   # Asakusa-dori
    t.poli("trotoar", [(-5, 75.5), (105, 75.5), (105, 76.5), (-5, 76.5)]), t.poli("trotoar", [(-5, 85.5), (105, 85.5), (105, 105), (-5, 105)])
    garis_putus(t, [(-4, 81), (104, 81)])
    for x in (28, 72):
        zebra(t, (x, 76.6), (x, 85.4), 4.6)
    t.bangun(0)

    for i, x in enumerate(np.arange(1., 101, 8.3)):   # kota di kejauhan
        teluk.menara(x, 14, 10, 6, (9, 12, 8, 11, 9.5, 13)[i % 6], ("beton2", "dindingputih", "krempucat", "beton3", "salem")[i % 5], 0)
    teluk.menara(91, 33, 16, 10, 34, "kacakota", 3), teluk.menara(9, 33, 15, 9, 24, "beton3", 0)   # gedung kantor timur dan hotel barat
    menara(MX, MY)
    kompleks(21.5, 62, "おしあげ天空タウン", -1), kompleks(78.5, 62, "天空タウン イースト", 1)
    # plaza depan menara di antara dua sayap kompleks
    g = G(MX, KOMPLEKS - .6, kelas="occ", jari=(3, .9))
    g.kotak("batumuda", 0, 0, 0, 9, 1.8, .9), g.kotak("nasi", 0, 0, .9, 8.4, 1.3, 2.6)
    g.tulis("東京スカイツリー", 0, -.7, 2.6, .85, "birutua", tebal=.02), g.tulis("TOKYO SKYTREE", 0, -.7, 1.5, .55, "biru", tebal=.02)
    g.selesai()

    # tepian sakura dan kanal
    for x in (4, 14, 40, 60, 86, 96):
        b.pohon(x, 59.5, pohon_musim("sakura"), .8)
    for x in (9, 91):
        b.bangku(x, 58.8)
    jembatan(28, 61, 70.6, rel="biru"), jembatan(72, 61, 70.6, rel="merah")
    perahu(50, 67.5)
    for x in (8, 19, 38, 50, 62, 81, 92):
        b.pohon(x, 74.8, pohon_musim("sakura"), .62)
    # Asakusa-dori: pintu masuk stasiun, halte, rambu
    kota.stasiun(16, 90.2, nama="押上駅")
    kota.halte(84, 90.6, .8, tujuan="浅草・錦糸町")
    g = G(36, 86.6, 0, 1, "occ", (.5, .4))
    g.tiang("logam", 0, 0, 0, .16, 8.6), g.kotak("biru", 0, -.25, 7, 7.4, .12, 1.6), g.tulis("浅草通り", 0, -.34, 7.8, .9, "putih", tebal=.02)
    g.selesai()
    kota.mesin_minum(60, 88.4, "biru"), kota.mesin_minum(63, 88.4, "tomat")
    kota.lampu_taman(((33, 59.2), (46.5, 59.2), (53.5, 59.2), (67, 59.2), (44, 88.2), (75, 88.2)))
    for x in (30, 52):
        b.bangku(x, 97.4)
