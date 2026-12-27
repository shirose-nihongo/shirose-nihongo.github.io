"""Nezu (根津): Kuil Nezu dengan gerbang dua tingkat, aula merah beratap tembaga, terowongan seribu torii menaiki bukit azalea ke kuil Otome Inari,
perempatan Nezu (Shinobazu-dori x Kototoi-dori) dengan pintu masuk kereta bawah tanah, deret toko lama Yanesen dan lorong berkelok Hebimichi,
serta tempat sehari-hari: rumah sakit, kantor kelurahan, kantor pos, bank, supermarket, toko HP, taman evakuasi.

Denah dipadatkan dan dicerminkan supaya muat satu layar dan kuil ada di atas: kiri = utara (arah Sendagi), kanan = selatan (arah Yushima),
atas = barat (kuil, tanjakan Kototoi ke Yayoi), bawah = timur (Yanaka, Hebimichi). Shinobazu-dori mendatar di y 54-63, Kototoi-dori tegak di x 56-64.
Semua bangunan rancangan sendiri, nama usaha rekaan, tanpa logo asli."""
import math

import numpy as np
from mathutils import Vector

import benda as b
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, rng
from sendagi import cakram, pohon_musim

HB = 5.          # tinggi bukit azalea di kiri atas
SX, SY = (8.4, 3.8), (37.6, 18)   # kaki dan puncak terowongan seribu torii (persen x, y)


def tinggi(x, y):
    """bukit landai di kiri atas: penuh di x < 12, y < 16, rata lagi di x 15 / y 36"""
    return HB * min(1, max(0, (36 - y) / 20)) * min(1, max(0, (15 - x) / 3))


def lokal(g, x, y, z=None):
    """titik persen di tanah (atau setinggi z) -> koordinat lokal grup g"""
    z = rakit.tinggi(x, y) if z is None else z
    return tuple(g.M.inverted() @ Vector((*dunia(x, y, z), z)))


# ------------------------------------------------------------ perabot jalan
def papan_jalan(x, y, teks):
    """rambu nama jalan biru di tiang"""
    g = rakit.G(x, y, 0, 1, "occ", (.4, .4))
    g.tiang("logam", 0, 0, 0, .16, 8.6)
    g.kotak("biru", 0, -.25, 7, len(teks) * 1.05 + 1, .12, 1.6), g.tulis(teks, 0, -.34, 7.8, .9, "putih", tebal=.02)
    g.selesai()


def lampu_lalin(x, y):
    g = rakit.G(x, y, kelas="occ", jari=(.4, .35))
    g.tiang("logam", 0, 0, 0, .2, 9), g.kotak("karet", 0, -.1, 8.2, 4, .6, 1.4)
    for a, c in ((-1.25, "hijautoko"), (0, "kuningcat"), (1.25, "tomat")):
        cakram(g, c, a, -.42, 8.9, .48, .12, 14)
    g.selesai()


def papan_kayu(x, y, teks, s=1.):
    """papan nama kayu berkaki dua: へび道, つつじ苑"""
    g = rakit.G(x, y, 0, s, "occ", (1.2 * s, .4))
    for a in (-1.6, 1.6):
        g.tiang("kayutua", a, 0, 0, .16, 3.6)
    L = len(teks) * 1.3 + 1
    g.kotak("kayumuda", 0, -.1, 2, L, .2, 1.7), g.kotak("kayutua", 0, -.1, 3.6, L + .5, .5, .25)
    g.tulis(teks, 0, -.25, 2.85, 1.1, "hitam", tebal=.02)
    g.selesai()


def posuto(x, y):
    """kotak pos merah berkaki"""
    g = rakit.G(x, y, 0, 1, "occ", (.45, .35))
    g.tiang("batumuda", 0, 0, 0, .7, .3), g.tiang("merah", 0, 0, .3, .55, 2.6, n=16), g.gumpal("merah", 0, 0, 2.9, .56, .5, 0, 8)
    g.kotak("hitam", 0, -.5, 2.3, .7, .1, .14), g.kotak("putih", 0, -.55, 1.3, .55, .05, .5), g.tulis("〒", 0, -.6, 1.55, .4, "merah", tebal=.01)
    g.selesai()


def papan_hinan(x, y):
    """papan hijau tempat evakuasi"""
    g = rakit.G(x, y, 0, 1.3, "occ", (1.8, .5))
    for a in (-2.3, 2.3):
        g.tiang("logam", a, 0, 0, .14, 4.6)
    g.kotak("hijautoko", 0, -.1, 2.2, 5.6, .15, 2.8), g.kotak("putih", 0, -.2, 2.35, 5.2, .05, .7)
    g.tulis("避難場所", 0, -.25, 3.95, 1.1, "putih", tebal=.02), g.tulis("ねづ公園", 0, -.27, 2.7, .5, "hijautoko", tebal=.01)
    g.selesai()


# ------------------------------------------------------------ gedung kota
def gedung(x, y, w, lantai, warna, papan="", pita="biru", huruf="putih", s=1., d=10.):
    """gedung beton: muka kaca di lantai dasar, pita papan nama di atas pintu, jendela di lantai atas. Mengembalikan (grup, tinggi)"""
    g = kota.G(x, y, 0, s)
    H = 6.4 + 4.4 * (lantai - 1)
    g.kotak("batumuda", 0, d / 2, 0, w + .6, d + .6, .4)
    g.kotak(warna, 0, d / 2, .4, w, d, H)
    kota.atap_datar(g, w, d, H + .4)
    g.kotak("terang", 0, -.05, .6, w - 1.6, .2, 3.6)
    for a in np.linspace(-w / 2 + .8, w / 2 - .8, max(3, int(w / 2.6))):
        g.kotak("logam", a, -.2, .5, .22, .22, 3.8)
    g.kotak("kaca", 0, -.26, .5, 3, .12, 3.4), g.kotak("batumuda", 0, -1, 0, 4, 1.6, .3)
    if papan:
        g.kotak(pita, 0, -.3, 4.4, w + .2, .5, 2.1)
        g.tulis(papan, 0, -.6, 5.45, min(1.6, (w - 1.2) / len(papan)), huruf)
    for l in range(1, lantai):
        for i, a in enumerate(np.linspace(-w / 2 + 2.4, w / 2 - 2.4, max(2, round(w / 4.5)))):
            kota.jendela(g, a, 0, 6.4 + 4.4 * (l - 1) + 1.2, 2.6, 1.8, None, (i + l) % 3 == 0)
    kota.ac(g, -w / 4, d * .6, H + .7)
    return g, H


def byoin(x, y):
    """rumah sakit putih empat lantai, salib merah dan papan 病院 besar di atap"""
    g, H = gedung(x, y, 16, 4, "putih", "ねづ記念病院", "hijautoko")
    g.kotak("putih", 0, .8, H + .4, 10, .4, 3.6)
    g.kotak("merah", -3, .5, H + 1.3, 2.4, .3, .7), g.kotak("merah", -3, .5, H + .75, .7, .3, 1.8)
    g.tulis("病院", 1.5, .45, H + 2.2, 2.2, "merah")
    for a in (-3, 3):   # kanopi pintu masuk
        g.tiang("logam", a, -3, 0, .15, 3.9)
    g.kotak("putih", 0, -1.5, 3.9, 7.2, 3.4, .35)
    for a in (-6, 6):
        kota.pot(g, a, -1, .8, "bunga")
    g.selesai()


def supermarket(x, y):
    g, H = gedung(x, y, 18, 1, "putih", "スーパーまるね", "tomat", d=11)
    kota.kanopi(g, 0, -.4, 4.3, 17, 1.8, "#d5402e")
    for i, q in enumerate(np.arange(-7.6, 8, 1.6)):   # peti buah sayur di depan
        if abs(q) > 2.2:
            g.kotak("papan", q, -1.9, .3, 1.4, 1.4, .9)
            for k in range(6):
                g.gumpal(("tomat", "sayur", "jeruk")[i % 3], q - .4 + .4 * (k % 3), -2.2 + .45 * (k // 3), 1.35, .26, .9, .1, 5)
    g.kotak("tanda", 0, 5, H + .4, 9, .4, 2.4), g.tulis("スーパー", 0, 4.75, H + 1.6, 1.7, "tomat")
    g.selesai()


def sento(x, y):
    """pemandian umum: rumah kayu bernoren ゆ, cerobong bata tinggi di belakang"""
    b.machiya(x, y, 13, 10, "#2f4f86", "ゆ", "銭湯", lantai=1, s=1.05)
    g = rakit.G(x + 3.4, y - 8, 0, 1, "occ", (.9, .6))
    g.tiang("batamerah", 0, 0, 0, 1.05, 17, .75, 14)
    for z in (6, 16.4):
        g.tiang("hitam", 0, 0, z, 1.06 - z * .018, .5, n=14)
    for i, c in enumerate("ねづ湯"):
        g.tulis(c, 0, -1.02 + i * .03, 14.6 - i * 1.5, 1.2, "putih", tebal=.02)
    g.selesai()


# ------------------------------------------------------------ kuil Nezu
def tamagaki(x1, x2, y):
    """pagar batu rendah di tepi jalan"""
    (X1, Y1), (X2, _) = dunia(x1, y), dunia(x2, y)
    g = rakit.G(x1, y, 0, 1, "solid")
    L = X2 - X1
    for a in np.arange(0, L + .1, 1.4):
        g.kotak("batumuda", a, 0, 0, .45, .45, 1.7)
    g.kotak("batumuda", L / 2, 0, 1.25, L, .5, .3), g.kotak("batu", L / 2, 0, 0, L, .55, .3)
    g.selesai()


def sukibei(x1, y1, x2, y2):
    """tembok kisi (透塀): papan merah bawah, kisi emas, atap tembaga"""
    (X1, Y1), (X2, Y2) = dunia(x1, y1), dunia(x2, y2)
    L, a = math.hypot(X2 - X1, Y2 - Y1), math.degrees(math.atan2(Y2 - Y1, X2 - X1))
    g = rakit.G(x1, y1, a, 1, "solid")
    for i in range(int(L / 1.8) + 1):
        g.kotak("merah", min(L, i * 1.8), 0, 0, .35, .35, 3.4)
    g.kotak("merah", L / 2, 0, 0, L, .3, 1.1), g.kotak("hitam", L / 2, 0, 1.1, L, .34, .14)
    for k in np.arange(.2, L, .42):
        g.kotak("emas", k, 0, 1.24, .08, .12, 1.5)
    g.kotak("merah", L / 2, 0, 2.7, L, .34, .22), g.kotak("hitam", L / 2, 0, 3.3, L, .4, .2)
    g.kotak("atapdo", L / 2, 0, 3.5, L + .4, 1.5, .3), g.kotak("atapdo", L / 2, 0, 3.8, L + .4, .6, .25)
    g.selesai()


def jalur(y):
    """garis tengah terowongan torii: miring dari kaki bukit (kanan bawah) ke Otome Inari (kiri atas)"""
    return SX[0] + (y - SY[0]) / (SY[1] - SY[0]) * (SX[1] - SX[0])


def senbon(n=24, potong=4):
    """terowongan seribu torii kecil menaiki bukit, miring supaya tiangnya terbaca; dipecah beberapa grup supaya tutupan depannya bertahap"""
    A, B = np.array(dunia(SX[0], SY[0])), np.array(dunia(SX[1], SY[1]))
    d = (B - A) / np.linalg.norm(B - A)
    nx, ny = -d[1], d[0]
    rot = math.atan2(ny, nx)
    for bag in np.array_split(np.linspace(SY[0], SY[1], n), potong):
        g = rakit.G(jalur(bag[0]), bag[0], 0, 1, "occ")
        tiang = []
        for y in bag:
            cx, cy, cz = lokal(g, jalur(y), y)
            for s in (-2.2, 2.2):
                px, py = cx + s * nx, cy + s * ny
                g.tiang("hitam", px, py, cz - .2, .32, .9), g.tiang("merah", px, py, cz + .6, .24, 4.6, .21)
                tiang.append(g.di(px, py, cz))
            g.kotak("merah", cx, cy, cz + 4, 5.2, .3, .32, rot)
            g.kotak("merah", cx, cy, cz + 4.9, 6.2, .5, .38, rot), g.kotak("hitam", cx, cy, cz + 5.28, 6.6, .6, .26, rot)
        rakit.GRUP[g.id - 1][3] = {"tiang": tiang, "r": [.32, .3]}
        g.selesai()


def tsutsuji():
    """kebun azalea di lereng bukit di kedua sisi terowongan torii; mekar di musim semi"""
    m = rakit.MUSIM
    hijau = "daunbeku" if m == "dingin" else "daunzamrud" if m == "panas" else "daun"
    warna = {"semi": ("azalea", "magenta", "bunga", "azalea", "sakura")}.get(m, ())
    for sisi in (-1, 1):
        g = rakit.G(7 + sisi * 4, 37, kelas="solid")
        for y in np.arange(13, 37, 2):
            for x in np.arange(.8, 14.8, 1.9):
                q = x - jalur(y)
                if q * sisi < 2.6 or (x > 12.5 and y > 34) or (x < 8 and y < 17.5):
                    continue
                p = lokal(g, x + rng.uniform(-.35, .35), y + rng.uniform(-.35, .35))
                r = rng.uniform(1.2, 1.6)
                g.gumpal(hijau, p[0], p[1], p[2] + .5, r, .7, .12, 6)
                if warna:
                    c = warna[int(rng.integers(len(warna)))]
                    g.gumpal(c, p[0], p[1] - .15, p[2] + .85, r * .86, .62, .2, 6)
                    g.daun(c, [(p[0], p[1], p[2] + .9)], [r * .9], 60, .2, .6)
        g.selesai()


def kuil():
    # tembok kisi di sekeliling aula, celah depan menghadap gerbang
    for p, q in (((15, 29.5), (22.5, 29.5)), ((29.5, 29.5), (37, 29.5)), ((15, 29.5), (15, 8.5)), ((37, 29.5), (37, 8.5)), ((15, 8.5), (37, 8.5))):
        sukibei(*p, *q)
    b.balai(26, 19.6, 22, 11, atap="atapdo", H=6.5, tiang="merah", dinding="merah", papan="根津権現")
    b.gerbang(26, 36.6, w=9, h=6.5, merah=True, atap="atapdo", s=.85, d=5, H=4, papan="根津神社", tingkat=2)
    b.torii(26, 47.8, 1.05)
    tamagaki(.5, 22.4, 48.6), tamagaki(29.6, 38.6, 48.6)
    for x, y in ((21.6, 45.5), (30.4, 45.5), (19.4, 33.6), (32.6, 33.6)):
        b.lentera(x, y, .8)
    # kolam koi dan jembatan merah kecil menuju terowongan torii
    p = dunia(20.6, 42)[0] - dunia(7.2, 42)[0]
    b.jembatan(20.6, 42, 2.8, p, .8, yaw=90, merah=True)
    g = rakit.G(14, 42.6, kelas="hias", z=-.75)
    for x, y, c in ((-4, -1, "jingga"), (2, .8, "putih"), (5, -.6, "jingga"), (-1, 1.6, "tomat"), (8, .5, "putih")):
        g.gumpal(c, x, y, .05, .45, .3, .1, 5)
    g.selesai()
    senbon()
    tsutsuji()
    b.balai(SX[1], 16, 10, 7, atap="atapdo", H=3.4, tiang="merah", dinding="merah", s=.6, karahafu=False, papan="乙女稲荷")
    papan_kayu(12.4, 37.4, "つつじ苑"), papan_kayu(3.6, 39.4, "千本鳥居", .9), papan_kayu(8.2, 16.6, "乙女稲荷", .8)
    b.nobori(33.2, 47.4, "#c8321f", "根津神社"), b.nobori(16, 37.4, "#e0559a", "つつじ")
    for x, y, j in ((2, 6, "daun"), (12, 4, "momiji"), (19, 5, "daun"), (33.5, 4.5, "daun"), (39, 9, "sakura"), (44.5, 16, "daun"), (38.4, 22, "momiji"), (2.5, 45, "sakura"), (35.6, 44.5, "sakura")):
        b.pohon(x, y, pohon_musim(j), .82)
    b.matsu(36.4, 33, .75), b.matsu(45, 4, .85)


def taman():
    """taman kecil tempat evakuasi di pojok perempatan"""
    papan_hinan(46.2, 39.4)
    b.bangku(42.6, 33), b.bangku(49.4, 33)
    b.pohon(41.8, 27.5, pohon_musim("ginkgo"), .72), b.pohon(49.6, 27, pohon_musim("sakura"), .72)
    kota.bak_bunga(46, 30)


# ------------------------------------------------------------ peta
def nezu():
    kota.bahan_kota()
    bahan("atapdo", "#5e9a85", .6, .14, .5), bahan("beton2", "#d6dade", .8, .04)
    rakit.TINGGI = tinggi
    t = Tanah("rumput")
    # kuil: kerikil, jalan batu (sando), kolam, jalan setapak ke bukit
    t.poli("kerikil", [(15, 8.5), (37, 8.5), (38.6, 48.6), (13, 48.6), (13, 44.5)])
    t.poli("tanah", [(1, 44.5), (13, 44.5), (13, 48.6), (1, 48.6)])
    t.poli("batu", [(23.6, 22), (28.4, 22), (28.4, 49), (23.6, 49)])
    t.jalan("batu", [(SX[1], 16.5), (SX[1], 18), (SX[0], SY[0]), (7.6, 40), (7.2, 42.5), (7.4, 45)], 2.6)
    t.poli("kerikil", [(.5, 13), (8, 13), (8, 18.5), (.5, 18.5)])
    t.elips("air", 14, 42, 5.6, 3.4)
    # taman evakuasi
    t.poli("tanah", [(40, 25), (51, 25), (51, 48.6), (40, 48.6)])
    # jalan utama Shinobazu-dori (mendatar) dan Kototoi-dori (tegak)
    t.poli("trotoar", [(-5, 48.6), (105, 48.6), (105, 54), (-5, 54)]), t.poli("trotoar", [(-5, 63), (105, 63), (105, 75.5), (-5, 75.5)])
    t.poli("trotoar", [(52, -5), (68, -5), (68, 105), (52, 105)])
    t.poli("trotoar", [(-5, 89.5), (105, 89.5), (105, 105), (-5, 105)])
    t.poli("aspal", [(-5, 54), (105, 54), (105, 63), (-5, 63)]), t.poli("aspal", [(56, -5), (64, -5), (64, 105), (56, 105)])
    kota.garis_putus(t, [(-4, 58.5), (48.5, 58.5)]), kota.garis_putus(t, [(71.5, 58.5), (104, 58.5)])
    kota.garis_putus(t, [(60, -4), (60, 42)]), kota.garis_putus(t, [(60, 69.5), (60, 104)])
    for i in range(6):   # zebra cross di empat sisi perempatan Nezu
        for x0 in (49.3, 64.8):
            t.poli("marka", [(x0 + i * 1.1, 54.6), (x0 + .55 + i * 1.1, 54.6), (x0 + .55 + i * 1.1, 62.4), (x0 + i * 1.1, 62.4)])
        for y in (47.6 - i * .95, 63.8 + i * .95):
            t.poli("marka", [(56.5, y), (63.5, y), (63.5, y + .5), (56.5, y + .5)])
    # Hebimichi: lorong sempit berkelok dari jalan utama ke bawah
    t.jalan("beton", [(26, 74), (23.5, 77), (28.4, 80.5), (23.6, 84), (27.6, 88), (24.5, 94), (26, 103)], 3.2)
    t.bangun(5000)

    kuil()
    taman()
    kota.stasiun(45.5, 53.6, nama="根津駅"), kota.stasiun(74, 69.6, nama="根津駅")
    papan_jalan(51.6, 64.4, "不忍通り"), papan_jalan(68.4, 49.6, "言問通り")
    for x, y in ((51.8, 53.4), (68.2, 53.4), (51.8, 64.4), (68.2, 64.6)):
        lampu_lalin(x, y)
    # utara jalan, sisi kanan: rumah sakit, kantor pos, bank
    byoin(73.6, 50)
    g, _ = gedung(85, 50, 13, 2, "putih", "〒 郵便局", "merah")
    g.selesai()
    posuto(79.8, 51.8)
    g, H = gedung(95.2, 50, 11, 2, "dindingabu", "しのばず銀行", "biru")
    g.kotak("biru", 3.8, -.3, 1.6, 2, .1, 1), g.tulis("ATM", 3.8, -.38, 2.1, .6, "putih", tebal=.01)
    g.selesai()
    for x, y, w, l in ((89, 29, 20, 4), (75, 13, 14, 3)):   # rumah susun di latar belakang
        g, _ = gedung(x, y, w, l, "beton2", d=9)
        g.selesai()
    for x, y, j in ((99.5, 31, "daun"), (81.6, 30, "sakura"), (68.5, 22, "ginkgo"), (98, 12, "daun"), (52.5, 20, "ginkgo"), (52.5, 6, "ginkgo")):
        b.pohon(x, y, pohon_musim(j), .72)
    # selatan jalan, sisi kanan: supermarket, kantor kelurahan, toko HP
    supermarket(77, 89.5)
    g, H = gedung(91, 89.5, 14, 2, "krempucat", "根津区民事務所", "hijautoko")
    g.tiang("logam", -7.6, -1.2, 0, .12, 11), g.kotak("hijautoko", -6.7, -1.2, 9.6, 1.8, .06, 1.2), g.tulis("区", -6.7, -1.27, 10.2, .8, "putih", tebal=.01)
    g.selesai()
    g, H = gedung(45.6, 89.5, 11, 2, "dindingputih", "携帯ショップ", "jingga")
    g.kotak("jingga", 0, .5, H + .4, 6, .4, 2.2), g.tulis("スマホ", 0, .25, H + 1.5, 1.3, "putih")
    g.selesai()
    # selatan jalan, sisi kiri: deret toko lama Yanesen
    sento(6.5, 89.5)
    b.machiya(17, 89.5, 10, 9.5, "#b8312f", "たい焼", "鯛焼き", lantai=1)
    b.machiya(35.3, 89.5, 10, 9.5, "#7a5230", "煎餅", "せんべい", lantai=1)
    papan_kayu(30.4, 74.2, "へび道")
    g = rakit.G(26, 80, kelas="hias")   # pot tanaman di sepanjang Hebimichi
    for x, y in ((21.6, 76.6), (30.3, 80), (21.8, 84.5), (29.6, 87.6), (22.2, 80.6)):
        p = lokal(g, x, y)
        kota.pot(g, p[0], p[1], .8, ("bunga", "azalea", "bungak")[int(x) % 3])
    g.selesai()
    b.nobori(21.4, 89.2, "#b8312f", "たい焼"), b.nobori(31, 89.2, "#7a5230", "せんべい")
    kota.halte(88, 67.6, .8, tujuan="上野・湯島")
    kota.mesin_minum(39, 69.5, "tomat"), kota.mesin_minum(67, 89, "biru")
    kota.SKALA = .8
    kota.sepeda(11, 74.6, "biru"), kota.sepeda(41.5, 74.4, "kuningcat")
    kota.SKALA = 1.0
    kota.kabel([kota.tiang_listrik(x, 68.4) for x in (2, 26, 50.5, 80, 101)])
    for x, y, j in ((14, 70, "ginkgo"), (35, 70, "ginkgo"), (94, 70, "ginkgo")):
        b.pohon(x, y, pohon_musim(j), .66)
    for x, y in ((12, 96), (40, 96), (82, 96)):
        b.bangku(x, y)
    for x, y in ((33.5, 52.5), (90, 53), (3, 71)):
        kota.bak_bunga(x, y)
    kota.lampu_taman(((10, 52.8), (38, 52.8), (80, 52.8), (98, 53), (20, 72), (46, 72.6), (98, 72.6)))
    # cahaya malam: kuil, terowongan torii, toko
    for x, y, z, p in ((26, 21, 9, 2200), (26, 34, 9, 600), (26, 46, 6, 900), (4, 17, HB + 4, 700), (jalur(22), 22, HB + 4, 600), (jalur(31), 31, 5, 600), (14, 42, 3, 500), (45.5, 56, 5, 700), (74, 72, 5, 700),
                       (73.6, 53, 6, 1100), (85, 53, 5, 800), (95.2, 53, 5, 700), (77, 92, 5, 900), (91, 92, 5, 700), (45.6, 92, 5, 700), (6.5, 92, 5, 900), (17, 92, 5, 700), (35.3, 92, 5, 700)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y, z, p, (1, .7, .42)))
