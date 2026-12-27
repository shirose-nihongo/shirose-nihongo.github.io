"""Yushima (湯島): kuil Yushima Tenmangu di atas bukit dengan kebun plum, tangga Otokozaka dan Onnazaka,
perempatan Tenjin-shita (jalan Shinobazu ke Kasuga) dengan pintu masuk kereta bawah tanah, dan tepi tenggara kolam Shinobazu.
Denah dipadatkan dan diputar supaya muat satu layar: kiri = arah Nezu, kanan = arah Shin-Ochanomizu.
Semua bangunan rancangan sendiri, nama usaha rekaan, tanpa logo asli."""
import math

import numpy as np

import benda as b
import rakit
import sendagi as kota
from rakit import Tanah, bahan, dunia, rng

H, TEPI = 7., 30.          # tinggi bukit kuil dan tepi atas tebingnya (persen y)
KIRI = 44.                 # bukit mulai naik dari x ini, penuh 4 persen kemudian


def ume(x, y, s=.72, putih=False):
    """pohon plum: berbunga di musim dingin (festival Februari) dan semi"""
    m = {"panas": "daun", "gugur": "ginkgo"}.get(rakit.MUSIM, "umeputih" if putih else "umemerah")
    b.pohon(x, y, m, s)


def torii_tembaga(x, y, s=1.0):
    """torii perunggu kelabu seperti di Tenmangu, bukan merah"""
    g = rakit.G(x, y, 0, s, "occ")
    for a in (-1, 1):
        g.tabung("perunggu", [(a * 3.7, 0, 0), (a * 3.4, 0, 8.4)], [.46, .4]), g.tiang("batu", a * 3.7, 0, 0, .7, 1)
    g.kotak("perunggu", 0, 0, 6.3, 8.8, .5, .7), g.kotak("perunggu", 0, -.05, 7, .7, .4, 1.4)
    for i in range(14):
        u = (i + .5) / 14 * 2 - 1
        g.kotak("perunggu", u * 5.3, 0, 8.3 + .75 * abs(u) ** 3, 10.8 / 14 + .05, .75, .6)
        g.kotak("hitam", u * 5.5, 0, 8.9 + .8 * abs(u) ** 3, 11.2 / 14 + .05, 1.05, .45)
    g.kotak("hitam", 0, -.3, 6.9, 1.4, .1, 1.3), g.tulis("天満宮", 0, -.38, 7.55, .38, "emas", tebal=.02)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a * 3.7, 0) for a in (-1, 1)], "r": [.7 * s, .7 * s]}
    g.selesai()


def tebing(tangga):
    """dinding batu tebing bukit, terputus di tiap tangga (x persen, lebar satuan)"""
    pita = rakit.persen((0, 0, 0))[1] - rakit.persen((0, 0, H))[1]
    g = rakit.G(50, 50)
    for k in range(int(KIRI) + 1, 106):
        if any(abs(k - x) < w / 3.2 for x, w in tangga):
            continue
        h = H * min(1, (k - KIRI) / 4)
        X, Y = dunia(k, TEPI + pita)
        for z in range(5):
            g.kotak(("batu", "batumuda", "dakabu")[int(rng.integers(3))], X + (z % 2) * .8, Y + .7 + rng.uniform(-.14, .14), z * h / 5, 1.54, 1.6, h / 5 - .08)
        g.kotak("batumuda", X, Y + .8, h, 1.62, 1.9, .5)
    g.selesai()
    return pita


def tangga(x, w, n, run, pita, nama):
    """anak tangga batu dari dataran kuil turun ke jalan; nama ditulis di tiang batu kaki tangga"""
    X, Y = dunia(x, TEPI + pita)
    g, p = rakit.G(50, 50, kelas="lantai"), rakit.G(50, 50)
    for k in range(n):
        g.kotak("dakabu" if k % 2 else "dakterang", X, Y + .5 - k * run / 2, 0, w, 1.6 + k * run, H - k * H / n)
        for a in (-1, 1):
            p.kotak("batu", X + a * (w / 2 + .5), Y + .8 - (k + .5) * run, 0, 1.1, run, H + .9 - k * H / n)
    q = [(X, Y + .4, H + 2.4), (X, Y + .6 - n * run, 2.4)]   # pegangan tengah
    p.tabung("logam", q, .14, 6)
    for t in np.linspace(0, 1, 4):
        x_, y_, z_ = np.array(q[0]) * (1 - t) + np.array(q[1]) * t
        p.tiang("logam", x_, y_, z_ - 2.4 - (t > .99) * .1, .12, 2.4)
    g.selesai(), p.selesai()
    s = rakit.G(*rakit.persen((X - w / 2 - 2.2, Y - n * run - .6, 0)), kelas="occ", jari=(.6, .5))
    s.kotak("batumuda", 0, 0, 0, 1.2, 1.2, 4.2), s.kotak("batu", 0, 0, 4.2, 1.5, 1.5, .3)
    for i, c in enumerate(nama):
        s.tulis(c, 0, -.62, 3.2 - i * 1.1, .95, "hitam", tebal=.03)
    s.selesai()


def ema(x, y):
    """rak papan doa kayu, penuh ema bergantung"""
    g = rakit.G(x, y, 0, 1.1, "occ", (3.2, 1))
    for a in (-4, 4):
        g.tiang("kayutua", a, 0, 0, .22, 4.6)
    for z in (1.6, 2.8, 4):
        g.kotak("kayutua", 0, 0, z, 8.6, .2, .16)
        for i in range(15):
            a = -3.6 + i * .52 + rng.uniform(-.05, .05)
            g.kotak("kayumuda", a, -.18, z - .85, .44, .07, .62, ry=rng.uniform(-.1, .1))
            g.kotak("kayumuda", a, -.18, z - .23, .3, .07, .14)
    g.atap("pelana", 10, 2.6, 1, 4.8, naik=.2, tebal=.25, m="hiwada")
    g.kotak("putih", -3.4, -.3, 4.6, 2, .1, .6), g.tulis("絵馬", -3.4, -.38, 4.9, .48, "merah", tebal=.02)
    g.selesai()


def ushi(x, y):
    """sapi perunggu berbaring (nade-ushi), utusan Tenjin"""
    g = rakit.G(x, y, -20, 1, "occ", (1.6, .9))
    g.kotak("batumuda", 0, 0, 0, 4.6, 2.6, .9)
    g.gumpal("perunggu", 0, 0, 1.7, 1.6, .55, .05, 10), g.gumpal("perunggu", 1.9, -.2, 2.1, .7, .9, .05, 8)
    for a in (-.4, .4):
        g.tabung("perunggu", [(2.1, a, 2.6), (2.3, a * 1.8, 3.1)], .1, 5)
    g.selesai()


def eki(x, y, s=.78):
    """pintu masuk kereta bawah tanah kecil (jalur hijau), tangga turun ke utara"""
    g = rakit.G(x, y, 0, s)
    w, d = 11, 8.5
    g.kotak("batumuda", 0, d / 2, 0, w, d, .3)
    for a in (-w / 2, w / 2):
        g.kotak("putih", a, d / 2, .3, .8, d, 2.2), g.kotak("hijautoko", a, d / 2, 2.5, .9, d, .35)
        for q in (.2, d - .2):
            g.kotak("logam", a, q, .3, .45, .45, 6.6)
    g.kotak("krem", 0, d - .2, .3, w, .5, 6.2)
    for i in range(9):
        g.kotak("batu" if i < 3 else "batugelap" if i < 6 else "karet", 0, .8 + i * .75, .32, w - 1.6, .72, .2 - .015 * i)
        g.kotak("kuningcat", 0, .47 + i * .75, .5, w - 1.6, .1, .06)
    g.kotak("logam", 0, d / 2 + .8, 6.8, w + 1.4, d - .4, .35)
    g.kotak("hijautoko", 0, 0, 6.2, w + 1.6, .5, 2.1)
    g.tulis("湯島駅", -1.4, -.3, 7.25, 1.35, "putih")
    kota.cakram(g, "putih", 4.4, -.26, 7.25, .85, .1, 20), kota.cakram(g, "hijautoko", 4.4, -.37, 7.25, .7, .06, 20)
    g.tulis("C", 4.4, -.5, 7.25, .9, "putih")
    g.kotak("tanda", -w / 2 - .6, -.4, .3, .9, .5, 3.8), g.tulis("地下鉄", -w / 2 - .6, -.7, 2.6, .5, "hijautoko", tebal=.02)
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 2, 6, 900, (.85, 1, .9)))


def papan_jalan(x, y, teks):
    """rambu nama jalan biru di tiang"""
    g = rakit.G(x, y, 0, 1, "occ", (.4, .4))
    g.tiang("logam", 0, 0, 0, .16, 8.6)
    L = len(teks) * 1.05 + 1
    g.kotak("biru", 0, -.25, 7, L, .12, 1.6), g.tulis(teks, 0, -.34, 7.8, .9, "putih", tebal=.02)
    g.selesai()


def lampu_lalin(x, y):
    g = rakit.G(x, y, kelas="occ", jari=(.4, .35))
    g.tiang("logam", 0, 0, 0, .2, 9), g.kotak("karet", 0, -.1, 8.2, 4, .6, 1.4)
    for a, c in ((-1.25, "hijautoko"), (0, "kuningcat"), (1.25, "tomat")):
        kota.cakram(g, c, a, -.42, 8.9, .48, .12, 14)
    g.selesai()


def kolam():
    """daun teratai, perahu angsa, dan Bentendo di pulau kecil"""
    if rakit.MUSIM != "dingin":
        g = rakit.G(15, 30, kelas="hias")
        for _ in range(70):
            x, y = rng.uniform(-30, 14), rng.uniform(-8, 24)
            if y > 10 and x > 4:   # biarkan jalur perahu terbuka
                continue
            g.tiang("daun" if rng.random() < .6 else "daunm", x, y, -.72, rng.uniform(.6, 1.05), .06, n=12)
            if rakit.MUSIM == "panas" and rng.random() < .35:
                g.gumpal("sakura", x, y, -.4, .32, .8, .2, 6)
        g.selesai()
    for x, y, a in ((22, 36, 160), (13.5, 31, 20)):
        g = rakit.G(x, y, a, 1, "hias", z=-.7)
        g.gumpal("putih", 0, 0, .2, 1.7, .5, .05, 10), g.kotak("kuningcat", -.4, 0, .4, 1.6, 1.8, .5)
        g.tabung("putih", [(1.2, 0, .5), (1.7, 0, 1.6), (1.9, 0, 2.4)], .28, 7), g.gumpal("putih", 2.1, 0, 2.5, .5, 1, 0, 7), g.gumpal("jingga", 2.65, 0, 2.45, .22, 1, 0, 5)
        g.selesai()
    b.balai(11, 15, 11, 8, H=4, tiang="merah", dinding="merah", s=.6, karahafu=False, papan="弁天堂")
    b.lentera(5.5, 17, .7), b.lentera(16.5, 17, .7)


def yushima():
    kota.bahan_kota()
    m = rakit.MALAM
    bahan("perunggu", "#5d6b63", .45, .12, logam=.3), bahan("atapdo", "#5e9a85", .6, .14, .5), bahan("umemerah", "#e2557e", .9, .16, .5), bahan("umeputih", "#fbeef0", .9, .08, .5)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("beton2", "#d6dade", .8, .04)
    rakit.TINGGI = lambda x, y: H * min(1, max(0, (TEPI + pita - y) / pita)) * min(1, max(0, (x - KIRI) / 4))
    pita = rakit.persen((0, 0, 0))[1] - rakit.persen((0, 0, H))[1]
    t = Tanah("rumput")
    # kolam Shinobazu di kiri atas, jalan kolam dan pagar
    t.poli("air", [(-5, 6), (12, 4.5), (26, 6), (30.5, 12), (31, 30), (29.5, 40), (24, 43), (-5, 43.5)])
    t.elips("air", 11, 16.5, 7.5, 3.6, isi=0)
    t.poli("ubin", [(-5, 43.5), (31, 43.5), (33, 49), (-5, 49)])
    # dataran kuil: kerikil, jalan batu ke aula, kebun plum berumput
    t.poli("kerikil", [(57, 8), (90, 8), (92, TEPI + 1), (55, TEPI + 1)])
    t.jalan("batu", [(60, TEPI + 1), (62, 26), (70, 26), (76, 25.5)], 3.4), t.jalan("batu", [(91, TEPI + 1), (89, 26.5), (82, 26), (76, 25.5)], 3)
    # kaki tangga: pelataran batu
    t.poli("batu", [(54, 38), (66, 38), (67, 49), (53, 49)]), t.poli("batu", [(86.5, 38), (95.5, 38), (96, 49), (86, 49)])
    # jalan utama (Shinobazu-dori -> Kasuga-dori) dan jalan silang ke Ueno-Hirokoji / Kiridoshi-zaka
    t.poli("trotoar", [(-5, 49), (105, 49), (105, 54), (-5, 54)]), t.poli("trotoar", [(-5, 63), (105, 63), (105, 69), (-5, 69)])
    t.poli("trotoar", [(31, -5), (46, -5), (46, 49), (31, 49)]), t.poli("trotoar", [(31, 69), (46, 69), (46, 105), (31, 105)])
    t.poli("aspal", [(-5, 54), (105, 54), (105, 63), (-5, 63)]), t.poli("aspal", [(34.5, -5), (42.5, -5), (42.5, 105), (34.5, 105)])
    kota.garis_putus(t, [(-4, 58.5), (33, 58.5)]), kota.garis_putus(t, [(44, 58.5), (104, 58.5)])
    kota.garis_putus(t, [(38.5, -4), (38.5, 52)]), kota.garis_putus(t, [(38.5, 65), (38.5, 104)])
    for i in range(6):   # zebra cross di empat sisi perempatan Tenjin-shita
        for x0 in (27.8, 44.2):
            t.poli("marka", [(x0 + i * 1.1, 54.6), (x0 + .55 + i * 1.1, 54.6), (x0 + .55 + i * 1.1, 62.4), (x0 + i * 1.1, 62.4)])
        for y in (47.6 - i * .95, 63.8 + i * .95):
            t.poli("marka", [(35, y), (42, y), (42, y + .5), (35, y + .5)])
    # deret toko bawah dan jalan kaki paling bawah
    t.poli("trotoar", [(-5, 86), (105, 86), (105, 105), (-5, 105)])
    t.poli("ubin", [(-5, 93), (31, 93), (31, 105), (-5, 105)]), t.poli("ubin", [(46, 93), (105, 93), (105, 105), (46, 105)])
    t.bangun(5000)
    pita = tebing(((60, 7), (91, 6)))
    tangga(60, 7, 10, 1.5, pita, "男坂"), tangga(91, 6, 13, 2.1, pita, "女坂")
    # kuil di atas bukit
    b.balai(76, 21.5, 24, 11, atap="atapdo", H=6.5, tiang="kayu", dinding="putih", papan="湯島天神", s=1.15)
    ema(63.5, 23.5), ushi(87, 26.5)
    b.lentera(70, 26.5, .95), b.lentera(82.5, 26.5, .95)
    for x, y, p in ((93, 6, 0), (99, 11, 1), (94, 17, 1), (99.5, 23, 0), (89.5, 13, 1), (100, 1, 1), (52, 11, 1), (49.5, 21, 0), (55.5, 2, 0), (88, 1, 0)):
        ume(x, y, .9, p)
    for x, y in ((56, 28.5), (64.5, 28.5)):
        b.nobori(x, y, "#c2345a", "梅まつり")
    b.matsu(51, 28.5, .9), b.matsu(67, 3, .85)
    torii_tembaga(60, 46.5, 1.0)
    for x in (55.5, 64.5):
        b.lentera(x, 45, .75)
    # kolam Shinobazu
    kolam()
    for x, y, j in ((3, 3, "daun"), (19, 3.5, "sakura"), (27, 8, "daun"), (32.5, 33, "ginkgo"), (32.5, 18, "ginkgo"), (32.5, 3, "ginkgo"), (45, 36, "momiji"), (45.5, 22, "daun"), (45.5, 8, "sakura")):
        b.pohon(x, y, kota.pohon_musim(j), .8)
    b.pagar(-3, 43.8, 30, 43.8, "kayutua", "occ")
    for x in (6, 30):
        b.bangku(x, 47.5)
    eki(18.5, 53.2)
    papan_jalan(33.2, 50, "不忍通り"), papan_jalan(44.2, 49.6, "春日通り")
    lampu_lalin(33.4, 53.6), lampu_lalin(43.6, 64.6)
    # bangunan di kaki bukit
    kota.SKALA = 1.1
    kota.ruko(49.4, 51.5, 9, 2, "krempucat", ("tomat", "jeruk"), "甘味", "#c2345a")
    kota.ruko(76, 51.5, 16, 3, "dindingputih", (), "ホテル梅坂", "#2f6a8a")
    kota.mesin_minum(67, 51.5, "tomat"), kota.mesin_minum(98.5, 51.5, "biru")
    # deret toko di selatan jalan (menghadap pemain, ada gang di antaranya)
    kota.ruko(9.5, 88, 13, 2, "salem", (), "らーめん", "#c8402f", s=1.1)
    kota.SKALA = 1.0
    kota.konbini(24, 88, 0, .74)
    b.machiya(55, 88.5, 14, 9.5, "#7a2f3a", "酒", "居酒屋", s=1.05)
    kota.SKALA = 1.1
    kota.ruko(70, 88, 11, 2, "krem", ("anyam",), "喫茶", "#7a5230", s=1.1)
    kota.SKALA = 1.0
    b.machiya(84, 88.5, 13, 9.5, "#c2345a", "梅", "和菓子", s=1.05)
    kota.SKALA = 1.1
    kota.ruko(96.5, 88, 8, 2, "dindingabu", (), "古書", "#2f4a8a")
    kota.halte(60, 67.6, .8, tujuan="上野広小路・御茶ノ水")
    kota.SKALA = 1.0
    b.nobori(48, 87.5, "#7a2f3a", "やきとり"), b.nobori(90.5, 87.5, "#c2345a", "梅大福")
    kota.kabel([kota.tiang_listrik(x, 68.4) for x in (3, 27, 48, 76, 101)])
    for x, y, j in ((16, 68, "ginkgo"), (88, 68, "ginkgo"), (2, 97, "sakura"), (33, 97, "ginkgo"), (44.5, 97, "ginkgo"), (63, 97, "sakura"), (99, 97, "daun"), (2, 51, "sakura"), (99, 36, "daun"), (51.5, 36, "daun")):
        b.pohon(x, y, kota.pohon_musim(j), .72)
    for x, y in ((14, 95.5), (77, 95.5), (91, 95.5)):
        b.bangku(x, y)
    for x, y in ((28, 47.5), (8, 95), (52, 95), (80.5, 47), (46, 69.5)):
        kota.bak_bunga(x, y)
    kota.SKALA = .8
    for x, y, c in ((29.5, 87.5, "biru"), (75.4, 88, "kuningcat")):
        kota.sepeda(x, y, c)
    kota.SKALA = 1.0
    kota.lampu_taman(((12, 48.8), (25, 48.6), (52, 48.6), (68.5, 48.6), (84, 48.6), (5, 92), (39, 93), (66, 93), (95, 92)))
    # cahaya malam: aula, tangga, kolam, toko
    for x, y, z, p in ((76, 22, H + 8, 2400), (95, 14, H + 6, 1000), (52, 16, H + 6, 800), (64, 24, H + 5, 900), (86, 27, H + 4, 600), (60, 40, 6, 900), (91, 40, 6, 700), (60, 48, 6, 900), (11, 18, 5, 700),
                       (49.4, 55, 5, 600), (76, 55, 6, 900), (9.5, 91, 5, 700), (23.5, 91, 5, 900), (55, 92, 5, 800), (70, 91, 5, 700), (84, 92, 5, 700), (96.5, 91, 5, 600)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y, z, p, (1, .7, .42)))
