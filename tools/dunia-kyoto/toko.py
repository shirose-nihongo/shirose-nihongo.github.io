"""Ruangan untuk gedung kota yang dulu hanya papan nama: rumah warga, toko bunga, apotek, toko roti, toko musik, izakaya, karaoke, kantor, toko baju, perpustakaan, salon, kedai permainan, dojo ujian, istana. Alat dan satuannya sama dengan dalam.py; semua merek rekaan."""
import math

import rakit
import ruang as r
from dalam import arkade, bangku, dinding, gantung, hias, kasir, keset, kulkas_terbuka, kursi, lampu, manekin, mangkuk, mulai, noren, rak
from rakit import bahan, kain
from ruang import R, WARNA, barisan, boneka, buku, karpet, meja_bulat, papan_nama, pigura, tanam, tempat_sampah


def spanduk(teks, m, w):
    d = dinding()
    d.kotak(m, 0, -.2, 8.2, w, .3, 1.5), d.tulis(teks, 0, -.42, 8.95, 1.1, "nasi")
    return d


def rumahwarga():
    mulai(50, "kayu", "krem", "kayutua", 9.4, 4)
    d = dinding()
    pigura(d, -17, -.1, 4.8, 5, 3.4, "fuji"), pigura(d, 18, -.1, 4.8, 4, 3.2, "torii")
    d.selesai()
    g = R(-1, 13.4, 13, 3, "solid")   # TV dan lemari
    g.kotak("kayutua", 0, 1.5, 0, 13, 3, 2.4), g.kotak("karet", 0, 1.5, 2.7, 8.4, .4, 4.6), g.kotak("layar", 0, 1.26, 2.95, 7.9, .08, 4.1), g.kotak("karet", 0, 1.5, 2.4, 3, 1.2, .3)
    for a in (-4.3, 0, 4.3):
        g.kotak("kayumuda", a, -.03, .4, 3.9, .08, 1.6), g.kotak("logam", a, -.1, 1.3, .8, .08, .14)
    tanam(g, -5.6, 1.5, .5, 1), boneka(g, 5.4, 1.4, 2.4, "sakura", .7)
    g.selesai()
    karpet(-1, -1, 19, 13, "#2f5f9e", "#e8eef8")
    g = R(-1, -2.6, 8.4, 5.4)   # kotatsu
    g.kotak(kain("#c8453f"), 0, 2.7, 0, 8.8, 5.8, 1.5), g.kotak(kain("#e8b04a"), 0, 2.7, 1.45, 8, 5, .12), g.kotak("kayumuda", 0, 2.7, 1.6, 6.6, 4, .3)
    g.tiang("anyam", 0, 2.7, 1.9, 1, .4, 1.2, 18)
    for k in range(6):
        a = k * math.tau / 6
        g.gumpal("jeruk", math.cos(a) * .5, 2.7 + math.sin(a) * .5, 2.5, .38, .85, 0, 10)
    g.gumpal("jeruk", 0, 2.7, 2.95, .38, .85, 0, 10), g.tiang("nasi", 2.3, 1.7, 1.9, .3, .55, .36, 14), g.tiang("nasi", -2.3, 3.6, 1.9, .3, .55, .36, 14)
    g.selesai()
    for x, y, m in ((-7.6, -.6, "#3d74b8"), (5.6, -.6, "#3d74b8"), (-1, -6.4, "#4d9a63")):
        g = R(x, y, 2.6, 2.6, "hias")
        g.kotak(kain(m), 0, 1.3, 0, 2.7, 2.7, .5)
        g.selesai()
    g = R(17.4, 11.6, 14, 4, "solid")   # dapur
    g.kotak("nasi", 0, 2, 0, 14, 4, 3.2), g.kotak("kayumuda", 0, 2, 3.2, 14.2, 4.2, .25), g.kotak("logam", 3.6, 2, 3.44, 3.4, 2.6, .06), g.tabung("logam", [(3.6, 3.4, 3.4), (3.6, 3.4, 4.9), (3.6, 2.2, 4.9), (3.6, 2.2, 4.5)], .11, 8)
    for a in (-4.8, -2.4):
        g.tiang("karet", a, 2, 3.45, .9, .12, n=18)
    g.tiang("tomat", -4.8, 2, 3.56, .8, 1, n=20), g.tiang("nasi", .6, 2.4, 3.45, .75, 1.1, .6, 18)
    for a in (-5.2, -1.7, 1.8, 5.3):
        g.kotak("kayumuda", a, -.03, .3, 3.2, .08, 2.6), g.kotak("logam", a, -.1, 2.4, .9, .08, .14)
    g.selesai()
    g = R(16.6, .4, 7, 4.2)   # meja makan
    g.kotak("kayumuda", 0, 2.1, 2.6, 7, 4.2, .3)
    for a in (-3, 3):
        g.kotak("kayutua", a, 2.1, 0, .4, 3.6, 2.6)
    mangkuk(g, -1.8, 1.4, 2.9), mangkuk(g, 1.8, 1.4, 2.9), g.tiang("biru", 0, 2.8, 2.9, .5, .9, .35, 14)
    g.selesai()
    g = R(-20.6, 9.6, 7, 5, "solid")   # rak buku + altar kecil
    g.kotak("kayutua", 0, 4.2, 0, 7, .5, 7)
    for z in (0, 2.2, 4.4, 6.6):
        g.kotak("kayumuda", 0, 3, z, 7, 2.6, .2)
    buku(g, 0, 2.2, .2, 6.6, 1.5), buku(g, 0, 2.2, 2.4, 6.6, 1.5), boneka(g, -2, 2.8, 4.6, "langit", .7), tanam(g, 1.8, 2.8, .5, 2)
    g.selesai()
    g = R(-20.2, -7.6, 5, 8)   # sofa
    m = kain("#5b8f6b")
    g.kotak(m, 0, 4, 0, 4.4, 8, 1.6), g.kotak(m, -1.8, 4, 1.6, .9, 8, 1.9), g.kotak(m, 0, .4, 1.6, 4.4, .8, 1), g.kotak(m, 0, 7.6, 1.6, 4.4, .8, 1), g.gumpal("kuningcat", -.8, 2, 2.3, .9, .8, 0, 10), g.gumpal("sakura", -.8, 6, 2.3, .9, .8, 0, 10)
    g.selesai()
    g = R(20.8, -17, 5, 2.4)   # rak sepatu
    g.kotak("kayutua", 0, 1.2, 0, 5, 2.4, 2.6)
    for k in range(4):
        g.kotak(WARNA[k], -1.7 + k * 1.15, .3, 2.6, .5, 1.2, .5)
    g.selesai()
    hias((-22.6, -20.4, 1.2, 0), (13.4, -20.6, 1, 2)), keset("おかえり", "hijautoko", 7), lampu((-15, 0, 15), 5600, (1, .82, .58), 9.2)


def ember_bunga(g, x, y, z, m, s=1, n=9):
    g.tiang("logam", x, y, z, .75 * s, 1.5 * s, .95 * s, 18)
    for k in range(n):
        a, q = k * 2.4, .75 * s * math.sqrt((k + .5) / n)
        p, c, h = x + math.cos(a) * q, y + math.sin(a) * q, z + (2.7 + .35 * (k % 3)) * s
        g.tabung("daun", [(x + math.cos(a) * q * .4, y + math.sin(a) * q * .4, z + 1.2 * s), (p, c, h)], .06 * s, 5), g.gumpal(m, p, c, h, .36 * s, .85, .08, 8), g.gumpal("kuningcat", p, c - .22 * s, h + .12 * s, .13 * s, 1, 0, 6)
    g.gumpal("daunm", x, y, z + 1.7 * s, .8 * s, .5, .15, 8)


BUNGA = ("sakura", "tomat", "kuningcat", "fuji", "nasi", "magenta", "jingga")


def bunga():
    mulai(50, "ubin", "krem", "hijautoko", 9.8, 4.5)
    spanduk("花屋 はなさき", "hijautoko", 22).selesai()
    for i, x in enumerate((-18, -6, 6)):   # rak bertingkat di dinding
        g = R(x, 11.6, 11, 5, "solid")
        for k, z in enumerate((1.2, 2.6, 4)):
            g.kotak("kayumuda", 0, 1 + k * 1.5, 0, 11, 1.6, z)
            for j in range(5):
                ember_bunga(g, -4.3 + j * 2.15, 1 + k * 1.5, z, BUNGA[(i * 2 + j + k * 3) % 7], .78, 7)
        g.selesai()
    kulkas_bunga = R(18, 12.4, 11, 4, "solid")
    g = kulkas_bunga
    g.kotak("logam", 0, 3.6, 0, 11, .6, 7.4), g.kotak("logam", 0, 2, 0, 11, 3.8, .7), g.kotak("logam", 0, 2, 6.9, 11, 3.8, .6), g.kotak("dingin", 0, .5, 6.7, 10.4, .2, .15), g.kotak("kacabening", 0, .1, .7, 10.8, .06, 6.2)
    for j in range(4):
        ember_bunga(g, -3.9 + j * 2.6, 1.9, .7, ("tomat", "nasi", "sakura", "tomat")[j], 1.1, 9)
    g.selesai()
    for i, (x, y) in enumerate(((-16.6, -.6), (-16.6, -10), (-3.4, -4.4))):   # meja pajangan
        g = R(x, y, 10, 4.4)
        g.kotak("kayutua", 0, 2.2, 0, 10, 4.4, 1.6), g.kotak("kayumuda", 0, 2.2, 1.6, 10.4, 4.8, .25)
        for j in range(4):
            ember_bunga(g, -3.7 + j * 2.45, 2.2, 1.85, BUNGA[(j + i * 3) % 7], .8, 9)
        papan_nama(g, ("季節の花", "バラ 一本 300円", "花束 1500円")[i], 0, -.2, .3, 8, ("magenta", "tomat", "biru")[i])
        g.selesai()
    kasir(14.6, .4, 13, "hijautoko", "レジ")
    g = R(14.6, -11, 9, 4)   # meja merangkai buket
    g.kotak("kayumuda", 0, 2, 2.5, 9, 4, .3)
    for a in (-4, 4):
        g.kotak("kayutua", a, 2, 0, .4, 3.6, 2.5)
    for k, a in enumerate((-2.6, 0, 2.6)):
        g.gumpal(("sakura", "kuningcat", "fuji")[k], a, 2.4, 3.5, .85, .7, .22, 10), g.tiang("nasi", a, 2, 2.8, .2, .8, .8, 12)
    g.tiang("tomat", 3.9, 1, 2.8, .4, .4, n=16)
    g.selesai()
    hias((-22.6, -20.4, 1.3, 0), (22.4, -20.4, 1.3, 2), (22.8, 5, 1.1, 1), (-22.8, 5.4, 1, 2)), keset("花", "magenta", 6), lampu((-16, 0, 16), 7200, (1, .93, .8))


def apotek():
    mulai(52, "ubin", "krem", "biru", 9.8, 4.5)
    spanduk("くすり しろせ薬局", "biru", 26).selesai()
    for i, x in enumerate((-19, -8.6)):
        g = R(x, 12.6, 10, 3.8, "solid")
        g.kotak("nasi", 0, 3.4, 0, 10, .5, 7.4)
        for z in (0, 1.8, 3.6, 5.4, 7.2):
            g.kotak("logam", 0, 2, z, 10, 2.8, .15)
        for k, z in enumerate((.2, 2, 3.8, 5.6)):
            barisan(g, 0, 1.4, z, 9.6, ("kotak", "botol")[(k + i) % 2])
        g.selesai()
    g = R(12, 12.2, 26, 4, "solid")   # lemari resep berlaci
    g.kotak("kayutua", 0, 2.4, 0, 26, 3, 7.2)
    for a in range(12):
        for z in range(5):
            g.kotak("kayumuda", -11.9 + a * 2.16, .85, .4 + z * 1.34, 1.95, .1, 1.18), g.tiang("logam", -11.9 + a * 2.16, .72, .8 + z * 1.34, .14, .14, n=8)
    g.kotak("nasi", 0, .7, 7.2, 14, .2, 1.3), g.tulis("処方せん受付", 0, .55, 7.85, .95, "biru")
    g.selesai()
    kasir(12, 1.6, 22, "biru", "受付", 2)
    for y, i in ((-1.4, 0), (-9.6, 1)):
        rak(-14.6, y, 19, ("kotak", "botol", "kotak"), ("かぜ薬・頭痛薬", "目薬・ばんそうこう")[i], ("tomat", "hijautoko")[i], .85)
    bangku(12, -10, 4, "biru", "hijautoko")
    g = R(22.4, -9, 3, 3)   # timbangan
    g.kotak("logam", 0, 1.5, 0, 2.6, 2.6, .4), g.kotak("logam", 0, 2.6, .4, .3, .3, 4.4), g.kotak("nasi", 0, 2.4, 4.6, 2, .5, 1.6), g.kotak("layar", 0, 2.12, 4.8, 1.6, .06, 1)
    g.selesai()
    hias((-23.8, -20.4, 1.2, 1), (23.6, -20.4, 1.2, 0)), tempat_sampah(8.6, -21.4), keset("おだいじに", "biru", 8), lampu((-17, 0, 17), 8000, (1, .98, .94))


def roti():
    mulai(50, "kayu", "krem", "jingga", 9.8, 4.5)
    bahan("rotiku", "#c98238", .55, .18, 2), bahan("rotimuda", "#e8b568", .55, .14, 2)
    spanduk("パン工房 こむぎ", "jingga", 24).selesai()
    g = R(-16, 12, 14, 4.4, "solid")   # oven bata
    g.kotak("tomat", 0, 2.4, 0, 14, 4, 7)
    for a in (-3.4, 3.4):
        g.kotak("karet", a, .3, 2, 5, .3, 3), g.kotak("lampion", a, .12, 2.3, 4.2, .1, 1.1)
        for k in range(3):
            g.gumpal("rotiku", a - 1.3 + k * 1.3, .1, 2.8, .5, .7, .05, 8)
    g.selesai()
    for x in (0, 13):
        g = R(x, 12.8, 12, 3.4, "solid")
        g.kotak("kayutua", 0, 2.8, 0, 12, .5, 7)
        for k, z in enumerate((.6, 2.7, 4.8)):
            g.kotak("kayumuda", 0, 1.5, z, 12, 2.6, .2)
            for j in range(5):
                g.kotak("anyam", -4.7 + j * 2.35, 1.3, z + .2, 2.1, 2, .3)
                for q in range(3):
                    a = -4.7 + j * 2.35 + (q - 1) * .55
                    if (j + k) % 2:
                        g.gumpal(("rotiku", "rotimuda")[q % 2], a, 1.2, z + .85, .5, .8, .04, 9)
                    else:
                        g.tabung("rotiku", [(a, 2.1, z + .6), (a, .6, z + 1.2)], .3, 9)
        g.selesai()
    for x, y, t_, m in ((-14, -.8, "メロンパン 180円", "hijautoko"), (-14, -10, "あんパン 150円", "tomat"), (0, -5, "カレーパン 200円", "jingga")):
        g = R(x, y, 9.6, 4.4)
        g.kotak("kayutua", 0, 2.2, 0, 9.6, 4.4, 2.2), g.kotak("nasi", 0, 2.2, 2.2, 10, 4.8, .2)
        for j in range(5):
            for q in range(2):
                a, c = -3.7 + j * 1.85, 1.2 + q * 1.8
                g.gumpal(("rotimuda", "rotiku")[(j + q) % 2], a, c, 2.9, .78, .62, .04, 10)
                if q:
                    g.gumpal("nasi", a, c, 3.25, .26, .5, 0, 6)
        papan_nama(g, t_, 0, -.2, .6, 8.4, m)
        g.selesai()
    kasir(15, .4, 13, "jingga", "レジ")
    meja_bulat(14, -11, "kayumuda", (("kopi", -.9, -.4), ("kue", .9, .3)))
    hias((-22.8, -20.4, 1.2, 0), (22.6, -20.4, 1.2, 2)), keset("やきたて", "jingga", 7.4), lampu((-16, 0, 16), 6400, (1, .84, .6))


def gitar(g, x, y, z, m, s=1, listrik=False):
    g.gumpal(m, x, y, z + .95 * s, .95 * s, .95, 0, 14), g.gumpal(m, x, y, z + 2.2 * s, .7 * s, .95, 0, 14)
    g.tiang("karet", x, y - .9 * s, z + 1.5 * s, .28 * s, .1, n=14) if not listrik else g.kotak("nasi", x, y - .85 * s, z + 1 * s, .8 * s, .1, .5 * s)
    g.kotak("kayutua", x, y - .5 * s, z + 2.6 * s, .28 * s, .24 * s, 2.9 * s), g.kotak("karet", x, y - .5 * s, z + 5.4 * s, .46 * s, .26 * s, .8 * s), g.kotak("nasi", x, y - .92 * s, z + .5 * s, .5 * s, .08, .12)


def musik():
    mulai(54, "kayu", "krem", "tomat", 10.2, 4.5)
    d = spanduk("楽器店 おとや", "tomat", 24)
    for i in range(12):   # gitar di dinding
        gitar(d, -23.4 + i * 4.25, -1, 2.2, WARNA[(i * 2) % 8] if i % 3 else "kayumuda", .86, i % 3 > 0)
    d.selesai()
    g = R(-16, 2.4, 12, 7)   # drum
    g.kotak(kain("#3a3560"), 0, 3.4, 0, 12, 7, .12)
    g.tiang("tomat", 0, 3.6, .3, 1.9, 2.8, n=26), g.tiang("nasi", 0, 3.6, 3.1, 1.85, .08, n=26)
    for a, c, z, s in ((-2.9, 2, 1.9, 1), (2.9, 2, 1.9, 1.15), (-1.3, 4.6, 3.4, .85), (1.3, 4.6, 3.4, .85)):
        g.tiang("logam", a, c, 0, .1, z, n=8), g.tiang("tomat", a, c, z, s, 1, n=22), g.tiang("nasi", a, c, z + 1, s * .96, .06, n=22)
    for a, c, z in ((-4.4, 4, 4.6), (4.4, 4, 4.9), (-4.6, 1.6, 3.6)):
        g.tiang("logam", a, c, 0, .09, z, n=8), g.tiang("kuningcat", a, c, z, 1.25, .08, n=26)
    g.selesai()
    g = R(0, 3, 10, 4.6)   # piano
    g.kotak("karet", 0, 3.4, 0, 10, 2.4, 5.4), g.kotak("karet", 0, 1.4, 2.6, 10, 2.2, .6), g.kotak("nasi", 0, 1.1, 3.2, 9.2, 1.4, .12)
    for k in range(18):
        if k % 7 not in (2, 6):
            g.kotak("hitam", -4.2 + k * .5, 1.4, 3.3, .26, .85, .14)
    g.kotak("kayumuda", 0, 2.1, 4.2, 3, .1, 1.1), g.kotak("nasi", 0, 2, 4.2, 2.4, .08, 1.3)
    g.selesai()
    kursi(0, -.6, "karet")
    kasir(17, 1, 14, "tomat", "レジ")
    for x, y in ((-15.6, -10.4), (2, -11.4)):   # gitar berdiri
        g = R(x, y, 12, 3)
        g.kotak("kayutua", 0, 1.5, 0, 12, 3, .5)
        for k in range(6):
            gitar(g, -4.9 + k * 1.96, 1.6, .5, ("kayumuda", "tomat", "biru", "jingga", "nasi", "hijautoko")[k], .74, k % 2 > 0)
        g.selesai()
    for k in range(3):   # pengeras suara
        g = R(15.6 + k * 3.8, -10, 3.2, 2.4)
        g.kotak("karet", 0, 1.2, 0, 3.2, 2.4, 3 + k * .7), g.kotak("abu", 0, -.04, .3, 2.7, .06, 2 + k * .7), g.tulis("OTOYA", 0, -.1, 2.65 + k * .7, .4, "nasi", tebal=.01)
        g.selesai()
    hias((-24.6, -20.4, 1.2, 1), (24.4, -20.4, 1.2, 0)), keset("音楽", "tomat", 6), lampu((-17, 0, 17), 6600, (1, .88, .7))


def izakaya():
    mulai(52, "kayu", "kayutua", "kayutua", 9.6, 4)
    d = spanduk("居酒屋 しろせ", "tomat", 24)
    for i, (t_, h) in enumerate((("焼き鳥", 180), ("枝豆", 300), ("刺身", 780), ("唐揚げ", 480), ("冷奴", 280), ("おでん", 420), ("焼き魚", 620), ("お茶漬け", 380))):
        a = -17.5 + i * 5
        d.kotak("nasi", a, -.1, 4.7, 2.7, .08, 3.2), d.tulis(t_, a, -.2, 6.8, min(.95, 2.5 / len(t_)), "hitam", tebal=.01), d.tulis(f"{h}円", a, -.2, 5.4, .7, "tomat", tebal=.01)
    d.selesai()
    g = R(3, 11.6, 34, 3.2, "solid")   # dapur dan rak botol
    g.kotak("logam", 0, 1.6, 0, 34, 3.2, 3.2), barisan(g, -9, 1.6, 3.2, 13, "botol"), g.kotak("karet", 5, 1.6, 3.2, 8, 2.4, .8), g.kotak("lampion", 5, 1.6, 4, 7.4, 1.8, .06)
    for k in range(9):
        g.tabung("kayumuda", [(1.8 + k * .8, .2, 4.2), (1.8 + k * .8, 2.8, 4.2)], .06, 5)
        for q in range(3):
            g.gumpal("jingga" if q % 2 else "kopi", 1.8 + k * .8, .9 + q * .6, 4.25, .27, .8, .05, 7)
    g.selesai()
    g = R(3, 2, 36, 3)
    g.kotak("kayutua", 0, 1.5, 0, 36, 2.6, 3.3), g.kotak("kayumuda", 0, 1.5, 3.3, 36.6, 3.2, .3)
    for k in range(6):
        a = -15 + k * 6
        g.tiang("nasi", a, 1.2, 3.6, .9, .12, n=18), g.gumpal(("sayur", "jingga", "salem")[k % 3], a, 1.2, 3.8, .5, .6, .1, 8), g.tiang("kacabening", a + 1.8, 1.4, 3.6, .42, 1.1, n=14), g.tiang("daunm", a + 1.8, 1.4, 3.6, .38, .8, n=14)
    g.selesai()
    kursi(3, -.6, "tomat", 11, 3)
    for x, y in ((-16, -12), (-2.6, -13), (12, -12.4)):   # meja rendah di panggung tatami
        g = R(x, y, 10, 5.6, "hias")
        g.kotak("tatami", 0, 2.6, 0, 11, 7, .16)
        g.selesai()
        g = R(x, y + .6, 6.4, 3.6)
        g.kotak("kayutua", 0, 1.8, 1.4, 6.4, 3.6, .3)
        for a in (-2.8, 2.8):
            g.kotak("kayutua", a, 1.8, 0, .3, 3, 1.4)
        g.tiang("karet", 0, 1.8, 1.7, 1, .7, .8, 18), g.gumpal("sayur", 0, 1.8, 2.4, .7, .5, .2, 8), g.gumpal("tomat", .3, 1.5, 2.6, .24, .8, 0, 7), g.tiang("nasi", -2, 1.2, 1.7, .7, .1, n=16), g.tiang("nasi", 2, 1.2, 1.7, .7, .1, n=16), g.tiang("kacabening", 2.2, 2.8, 1.7, .36, 1, n=12)
        g.selesai()
    for a in range(-18, 25, 6):
        g = R(a, 4.8, .1, .1, "hias")
        g.gumpal("lampion", 0, 0, 7.4, .85, 1.15, 0, 14), g.tiang("karet", 0, 0, 8.3, .3, .2, n=12), g.tiang("karet", 0, 0, 6.3, .3, .2, n=12)
        g.selesai()
    hias((-24, 12.6, 1.1, 1), (-23.8, -20.4, 1.2, 0), (23.6, -20.4, 1.2, 1)), keset("いらっしゃいませ", "biru", 8.4), lampu((-16, 0, 16), 4600, (1, .7, .42), 9.2)


def karaoke():
    mulai(48, "kayu", "fuji", "magenta", 9.8, 4)
    d = dinding()
    d.kotak("neon1", 0, -.1, 9, 44, .2, .2), d.kotak("neon2", 0, -.1, 1.2, 44, .2, .16)
    d.kotak("karet", 0, -.2, 2.6, 17, .4, 5.8), d.kotak("langit", 0, -.44, 2.85, 16.4, .06, 5.3)
    for k in range(14):
        d.gumpal("sakura", -7.4 + k * 1.14, -.5, 3.4 + (k * 37 % 40) / 9, .22, .8, 0, 6)
    d.tulis("さくら さくら", 0, -.52, 5.7, 1.5, "biru"), d.tulis("カラオケ", -16.4, -.2, 6, 2, "neon1"), d.tulis("SONG", 16.4, -.2, 6, 2, "neon2")
    d.selesai()
    g = R(0, 7, 20, 5.6, "lantai")   # panggung pendek
    g.kotak("karet", 0, 2.8, 0, 20, 5.6, .3), g.kotak("neon3", 0, -.04, .06, 20, .08, .16)
    g.selesai()
    for s in (-1, 1):
        g = R(s * 13.2, 10, 3, 3)
        g.kotak("karet", 0, 1.5, 0, 3, 3, 5.6), g.tiang("abu", 0, .02, 1.4, .02, .02)
        for z, q in ((1.7, 1.1), (4.2, .7)):
            g.gumpal("abu", 0, .1, z, q, 1, 0, 14)
        g.selesai()
    for s in (-1, 1):   # sofa panjang di kiri dan kanan
        g = R(s * 19, -9, 5, 16)
        m = kain("#b83a78")
        g.kotak(m, 0, 8, 0, 4.4, 16, 1.6), g.kotak(m, s * 1.8, 8, 1.6, .9, 16, 2.2)
        for q in (3, 8, 13):
            g.gumpal(("kuningcat", "langit")[q % 2], s * .9, q, 2.4, .9, .8, 0, 10)
        g.selesai()
    g = R(0, -9, 12, 5.4)   # meja camilan
    g.kotak("karet", 0, 2.7, 0, 3, 2, 2), g.kotak("nasi", 0, 2.7, 2, 12, 5.4, .3), g.kotak("neon2", 0, -.02, 2.05, 12, .06, .16)
    for k, a in enumerate((-4, -1.2, 1.6, 4.4)):
        g.tiang("kacabening", a, 1.4, 2.3, .45, 1.4, n=14), g.tiang(("jeruk", "daunm", "tomat", "kopi")[k], a, 1.4, 2.3, .4, 1.05, n=14)
    g.tiang("anyam", -2.6, 3.8, 2.3, 1.1, .6, 1.4, 18), g.tiang("nasi", 2.6, 3.8, 2.3, 1.3, .12, n=20)
    for k in range(9):
        g.gumpal("kuningcat", -2.6 + math.cos(k * 2.4) * .7, 3.8 + math.sin(k * 2.4) * .7, 3, .36, .6, .1, 6), g.kotak("jingga", 2.6 + math.cos(k * 2.4) * .7, 3.8 + math.sin(k * 2.4) * .6, 2.42 + k * .06, .9, .2, .18)
    for a in (-.6, 5):
        g.tabung("karet", [(a, 4.6, 2.45), (a + 1, 4.9, 2.45)], .14, 8), g.gumpal("logam", a + 1.2, 4.95, 2.5, .3, 1, 0, 10)
    g.selesai()
    g = R(19.6, 11, 4, 3)   # mesin lagu
    g.kotak("karet", 0, 1.5, 0, 4, 3, 5), g.kotak("layar", 0, -.04, 2.8, 3.2, .08, 1.7), g.kotak("neon1", 0, -.04, .8, 3.2, .08, .2), g.tulis("1000曲", 0, -.1, 2, .7, "nasi", tebal=.01)
    g.selesai()
    hias((-21.6, 12.6, 1.1, 1), (-21.6, -20.6, 1, 0), (21.4, -20.6, 1, 0)), keset("歌", "magenta", 6), lampu((-15, 15), 3800, (1, .6, .85), 9), lampu((0,), 4600, (.75, .82, 1), 9)


def kantor():
    mulai(56, "ubin", "krem", "biru", 9.8, 4.5)
    d = spanduk("しろせ商事", "biru", 20)
    d.kotak("nasi", -19, -.1, 2.6, 9, .1, 4.6), d.tulis("今月の目標", -19, -.2, 6.2, .9, "hitam", tebal=.01), d.tulis("ほう・れん・そう", -19, -.2, 4.5, .9, "tomat", tebal=.01), pigura(d, 20, -.1, 3.4, 6, 3.8, "kota")
    d.selesai()
    for x in (-15.6, 2.4):   # pulau meja
        for y in (2.6, -7.6):
            g = R(x, y, 15, 4.4)
            g.kotak("nasi", 0, 2.2, 2.5, 15, 4.4, .3)
            for a in (-7.2, 0, 7.2):
                g.kotak("logam", a, 2.2, 0, .3, 4, 2.5)
            for k in range(3):
                a = -5 + k * 5
                g.kotak("karet", a, 3, 2.8, .4, .4, 1), g.kotak("karet", a, 3, 3.4, 2.8, .3, 1.9), g.kotak("layar", a, 2.82, 3.5, 2.6, .06, 1.65), g.kotak("abu", a, 1.3, 2.8, 2.2, .8, .12), g.kotak(WARNA[k * 2], a + 1.9, 1.6, 2.8, .8, 1.2, .3 + k * .15), g.tiang("biru", a - 1.8, 1.4, 2.8, .26, .55, n=10)
            g.selesai()
            for k in range(3):
                g = R(x - 5 + k * 5, y - 2.4, 2, 2)
                g.tiang("logam", 0, 1, 0, .9, .2, n=10), g.tiang("logam", 0, 1, .2, .14, 1.2), g.kotak("biru", 0, 1, 1.4, 2, 1.9, .35), g.kotak("biru", 0, .16, 1.9, 1.9, .3, 1.7)
                g.selesai()
    g = R(19.6, 3.4, 9, 4.4)   # meja kepala bagian
    g.kotak("kayutua", 0, 2.2, 0, 9, 4, 2.9), g.kotak("kayumuda", 0, 2.2, 2.9, 9.4, 4.4, .25), g.kotak("karet", -1, 3, 3.15, 3, .3, 2), g.kotak("nasi", 2.6, 1, 3.15, 2.4, .5, .7), g.tulis("部長", 2.6, .72, 3.5, .5, "hitam", tebal=.01)
    g.selesai()
    g = R(20.6, -8.4, 6, 4)   # mesin fotokopi
    g.kotak("nasi", 0, 2, 0, 6, 4, 3.6), g.kotak("abu", 0, 2, 3.6, 6, 4, .7), g.kotak("layar", 1.7, .4, 4.3, 1.8, 1, .1), g.kotak("nasi", -1, 1, 4.3, 2.6, 2, .1)
    for z in (.5, 1.5, 2.5):
        g.kotak("abu", 0, -.03, z, 5, .08, .8)
    g.selesai()
    g = R(6, 14, 12, 2.6, "solid")
    g.kotak("abu", 0, 1.3, 0, 12, 2.6, 4)
    for k in range(4):
        g.kotak("nasi", -4.5 + k * 3, -.03, .3, 2.8, .08, 3.4), g.kotak("karet", -3.5 + k * 3, -.1, 1.9, .2, .08, .6)
    g.selesai()
    hias((-26, 12.8, 1.2, 1), (-25.8, -20.4, 1.2, 0), (25.4, -20.4, 1.2, 1)), keset("会社", "biru", 6.4), lampu((-18, 0, 18), 8000, (1, .98, .94))


def jaket(g, x, y, z, m, s=1):
    k = kain(m)
    g.kotak("logam", x, y, z + 2.5 * s, .9 * s, .1, .1), g.kotak(k, x, y, z, 1.5 * s, .5, 2.4 * s), g.kotak(k, x - .95 * s, y, z + .7 * s, .55 * s, .45, 1.7 * s), g.kotak(k, x + .95 * s, y, z + .7 * s, .55 * s, .45, 1.7 * s)


def kimono(g, x, y, z, m, m2):
    k = kain(m)
    g.tiang("kayutua", x, y, z, .12, 5.6, n=8), g.kotak("kayutua", x, y, z + 5, 5, .2, .2), g.kotak(k, x, y - .1, z + .7, 2.6, .5, 4.3), g.kotak(k, x - 1.9, y - .1, z + 2.6, 1.5, .45, 2.4), g.kotak(k, x + 1.9, y - .1, z + 2.6, 1.5, .45, 2.4), g.kotak(kain(m2), x, y - .2, z + 2.3, 2.7, .56, 1)
    for a, c in ((-.7, 1.3), (.5, 1.8), (-1.9, 3), (1.9, 3.6)):
        g.gumpal("nasi", x + a, y - .42, z + c, .24, .5, 0, 8)


CORAK = ("#d8433a", "#3d74b8", "#f0b83a", "#4d9a63", "#c65a96", "#e9e4d8", "#e8803a", "#6b57a8")


def baju():
    mulai(52, "kayu", "krem", "magenta", 9.8, 4.5)
    spanduk("服の店 しろせ", "magenta", 22).selesai()
    for x, w in ((-15, 17), (15.5, 15)):   # lemari kaos dan handuk
        g = R(x, 12.6, w, 3.6, "solid")
        g.kotak("kayutua", 0, 3.2, 0, w, .5, 7)
        for z in (0, 2.2, 4.4, 6.6):
            g.kotak("kayumuda", 0, 1.7, z, w, 2.9, .2)
        n = int(w / 2.4)
        for k, z in enumerate((.2, 2.4, 4.6)):
            for j in range(n):
                for q in range(3):
                    g.kotak(kain(CORAK[(j + k * 3) % 8]), (j - (n - 1) / 2) * 2.35, 1.5, z + q * .46, 1.9, 2, .4)
        g.selesai()
    for x, y, d_ in ((-17, .6, 0), (-17, -9, 3)):   # gantungan baju
        g = R(x, y, 12, 2.6)
        for a in (-5.6, 5.6):
            g.tiang("logam", a, 1.3, 0, .16, 4.4, n=10), g.kotak("logam", a, 1.3, 0, .3, 2.4, .2)
        g.tabung("logam", [(-5.6, 1.3, 4.3), (5.6, 1.3, 4.3)], .13, 8)
        for k in range(5):
            jaket(g, -4.4 + k * 2.2, 1.3, 1.5, CORAK[(k * 3 + d_) % 8], .86)
        g.selesai()
    kasir(0, 3.2, 14, "magenta", "レジ")
    g = R(-2, -8, 11, 5)   # meja obral
    g.kotak("kayumuda", 0, 2.5, 2, 11, 5, .3), g.kotak("kayutua", 0, 2.5, 0, 9.6, 4, 2)
    for k in range(4):
        for q in range(4):
            g.kotak(kain(CORAK[(k * 2 + q) % 8]), -3.8 + k * 2.55, 2.4, 2.3 + q * .36, 2, 2.4, .32)
    papan_nama(g, "セール 半額", 0, -.1, .3, 8, "tomat")
    g.selesai()
    for k, (m, m2) in enumerate((("tomat", "karet"), ("biru", "nasi"), ("kuningcat", "kayutua"))):   # manekin
        g = R(-21 + k * 4, -17.6, 2.6, 2.6)
        g.tiang("nasi", 0, 1.3, 0, 1.2, .3, n=20), manekin(g, 0, 1.3, .3, m, m2)
        g.selesai()
    g = R(17.6, -3, 11, 9, "hias")   # panggung tatami kimono
    g.kotak("kayutua", 0, 4.5, 0, 11.4, 9.4, .34), g.kotak("tatami", 0, 4.5, .34, 10.8, 8.8, .12)
    g.selesai()
    g = R(17.6, 1.6, 10, 2)
    kimono(g, -2.7, 1, .4, "#c65a96", "#f0b83a"), kimono(g, 2.7, 1, .4, "#3d5fa8", "#d8433a")
    g.selesai()
    g = R(18.6, -16.4, 7, 4)   # kamar pas dan cermin
    g.kotak("kayumuda", 0, 3.6, 0, 7, .4, 7), g.kotak("kayumuda", -3.4, 1.9, 0, .3, 3.6, 7), g.kotak("kayumuda", 3.4, 1.9, 0, .3, 3.6, 7), g.kotak(kain("#c65a96"), 1.6, .3, .3, 3, .3, 6), g.kotak("logam", 0, .3, 6.5, 6.8, .18, .18), g.kotak("layar", -1.6, 3.3, 1, 2.6, .12, 5.2)
    g.selesai()
    hias((-24, 4.4, 1.1, 1), (24, 5, 1.1, 0), (8.6, -20.4, 1.1, 2)), keset("いらっしゃいませ", "magenta", 8.4), lampu((-16, 0, 16), 7000, (1, .93, .84))


def rakbuku(x, y, w, t=8.4, kelas="solid"):
    g = R(x, y, w, 3, kelas)
    g.kotak("kayutua", 0, 2.6, 0, w, .5, t), g.kotak("kayutua", -w / 2 + .15, 1.4, 0, .3, 2.6, t), g.kotak("kayutua", w / 2 - .15, 1.4, 0, .3, 2.6, t)
    n = int(t / 2.05)
    for k in range(n + 1):
        g.kotak("kayumuda", 0, 1.4, k * 2.05, w, 2.6, .2)
        if k < n:
            buku(g, 0, 1.2, k * 2.05 + .2, w - .8, 1.55)
    g.selesai()


def perpus():
    mulai(54, "kayu", "krem", "hijautoko", 10, 4.5)
    d = spanduk("図書館", "hijautoko", 12)
    d.selesai()
    for x in (-20.6, -11.4, 11.4, 20.6):
        rakbuku(x, 13, 8.8)
    kasir(0, 4.4, 14, "hijautoko", "貸出・返却")
    for y in (.4, -7.4):   # rak rendah di kiri
        rakbuku(-20, y, 11, 4.2, "occ")
    karpet(1, -10, 21, 13, "#2f6b52", "#e9f3ea")
    for x in (-4.4, 6.4):   # meja baca
        g = R(x, -11.4, 8.4, 4.6)
        g.kotak("kayumuda", 0, 2.3, 2.5, 8.4, 4.6, .3)
        for a in (-3.8, 3.8):
            g.kotak("kayutua", a, 2.3, 0, .4, 4, 2.5)
        g.kotak("nasi", -1.9, 1.4, 2.8, 2, 1.5, .12), g.kotak("nasi", 1.8, 3, 2.8, 2, 1.5, .12), g.kotak("tomat", 1.4, 1.2, 2.8, 1.3, 1.7, .4), g.kotak("biru", 1.5, 1.2, 3.2, 1.3, 1.7, .36)
        g.tiang("logam", 0, 2.6, 2.8, .4, .12, n=14), g.tiang("logam", 0, 2.6, 2.8, .09, 1.7, n=8), g.tiang("lampion", 0, 2.6, 4.3, .7, .7, .4, 16)
        g.selesai()
        kursi(x, -13.8, "hijautoko", 2, 3.6)
    g = R(20, -.6, 9, 4)   # kaligrafi
    g.kotak("kayutua", 0, 2, 0, 9, 4, 2.5), g.kotak("nasi", -1, 2, 2.5, 3.4, 3, .06), g.tulis("夢", -1, 1.2, 2.58, 2, "hitam", miring=0), g.kotak("karet", 2.6, 2.4, 2.5, 1.5, 1.1, .35), g.tabung("kayumuda", [(3.8, 1, 2.65), (3.8, 3.2, 2.65)], .11, 8)
    g.selesai()
    g = R(20.4, -10.4, 8, 3.4)   # troli buku yang dikembalikan
    for z in (.7, 2.6):
        g.kotak("logam", 0, 1.7, z, 8, 3.2, .2), buku(g, 0, 1.7, z + .2, 7, 1.5)
    for a in (-3.7, 3.7):
        g.kotak("logam", a, 1.7, 0, .2, 3, 4.3)
    papan_nama(g, "返す本", 0, -.1, 2.1, 4, "tomat")
    g.selesai()
    hias((-25, -20.4, 1.2, 1), (24.6, -20.4, 1.2, 0), (-13, -20.6, 1, 2)), keset("静かに", "hijautoko", 6.4), lampu((-17, 0, 17), 7000, (1, .92, .78))


def salon():
    mulai(50, "ubin", "krem", "sakura", 9.8, 4.5)
    d = spanduk("美容室 しろせ", "magenta", 20)
    d.selesai()
    for k in range(4):   # cermin dan kursi potong
        x = -18.6 + k * 6.4
        g = R(x, 13.4, 5, 2.4, "solid")
        g.kotak("kayumuda", 0, 1.2, 2.4, 5, 2.4, .3), g.kotak("kayutua", 0, 2.1, 0, 5, .4, 2.4), g.kotak("nasi", 0, 2.1, 2.9, 4.2, .2, 4.8), g.kotak("layar", 0, 1.95, 3.1, 3.7, .1, 4.4), barisan(g, 0, 1.1, 2.7, 3.6, "botol")
        g.selesai()
        g = R(x, 6.4, 3, 3)
        m = kain(("#c65a96", "#3d74b8")[k % 2])
        g.tiang("logam", 0, 1.5, 0, 1.2, .2, n=20), g.tiang("logam", 0, 1.5, .2, .3, 1.2, n=12), g.kotak(m, 0, 1.5, 1.4, 2.7, 2.5, .6), g.kotak(m, 0, .4, 2, 2.6, .5, 2.6), g.kotak("karet", -1.5, 1.6, 2, .35, 2, .9), g.kotak("karet", 1.5, 1.6, 2, .35, 2, .9)
        g.selesai()
    for k in range(3):   # keramas
        g = R(13 + k * 4.6, 10, 3.6, 5.4)
        g.kotak("nasi", 0, 4.4, 0, 3.4, 1.9, 3), g.kotak("air", 0, 4.4, 3, 2.4, 1.3, .06), g.tabung("logam", [(0, 5.2, 3), (0, 5.2, 4), (0, 4.6, 4)], .12, 8), g.kotak(kain("#3d3a4a"), 0, 1.9, 1, 2.6, 3.4, .5), g.kotak("logam", 0, 1.9, 0, 1.4, 1.4, 1)
        g.selesai()
    kasir(-14, -5.4, 14, "magenta", "予約・レジ")
    rak(9.6, -3.4, 12, ("botol", "botol"), "シャンプー", "magenta", .85)
    g = R(21, -4.4, 6, 3)   # handuk
    g.kotak("kayumuda", 0, 2.6, 0, 6, .4, 5)
    for z in (0, 1.6, 3.2):
        g.kotak("kayumuda", 0, 1.4, z, 6, 2.6, .2)
        for q in range(3):
            g.kotak(kain(("#f3e6ec", "#c65a96", "#9fd0e8")[q]), -1.8 + q * 1.8, 1.3, z + .2, 1.5, 1.9, 1)
    g.selesai()
    karpet(12, -13.4, 17, 9, "#c65a96", "#fff0f5")
    bangku(12, -14.4, 4, "magenta", "nasi")
    hias((-22.8, -20.4, 1.2, 0), (22.8, -20.4, 1.2, 2), (-22.8, 1, 1.1, 1), (3.4, -20.6, 1, 0)), keset("ようこそ", "magenta", 7), lampu((-16, 0, 16), 8000, (1, .95, .92))


def meja_papan(x, y, papan, m1, m2):
    g = R(x, y, 9, 6, "hias")
    g.kotak("tatami", 0, 3, 0, 10, 7, .16)
    g.selesai()
    g = R(x, y + 1, 4, 3.6)
    g.kotak("kayumuda", 0, 1.8, .4, 3.8, 3.6, 1.2)
    for q in range(8):
        g.kotak("karet", -1.65 + q * .47, 1.8, 1.6, .05, 3.3, .02), g.kotak("karet", 0, .2 + q * .46, 1.6, 3.4, .05, .02)
    for k in range(11):
        a, c = -1.41 + (k * 5 % 7) * .47, .43 + (k * 3 % 7) * .46
        if papan == "go":
            g.gumpal(("karet", "nasi")[k % 2], a, c, 1.66, .2, .45, 0, 9)
        else:
            g.kotak("jeruk" if k % 3 == 0 else "anyam", a, c, 1.62, .34, .38, .16)
    g.selesai()
    for s, m in ((-1, m1), (1, m2)):
        g = R(x + s * 3.6, y + 1.6, 2.2, 2.2, "hias")
        g.kotak(kain(m), 0, 1.1, .1, 2.2, 2.2, .45)
        g.selesai()


def kedai():
    mulai(52, "kayu", "krem", "biru", 9.8, 4.5)
    spanduk("ゲーム茶屋 しろせ", "biru", 26).selesai()
    kasir(0, 3.6, 15, "biru", "注文")
    g = R(-16.6, 12.6, 15, 3.4, "solid")   # rak permainan
    g.kotak("kayutua", 0, 3, 0, 15, .5, 7)
    for k, z in enumerate((0, 2.2, 4.4, 6.6)):
        g.kotak("kayumuda", 0, 1.6, z, 15, 2.8, .2)
        if k < 3:
            for j in range(6):
                if (j + k) % 3 == 0:
                    boneka(g, -6.1 + j * 2.45, 1.5, z + .2, ("sakura", "langit", "kuningcat")[(j + k) % 3], .55)
                else:
                    for q in range(2):
                        g.kotak(kain(CORAK[(j * 2 + k + q) % 8]), -6.1 + j * 2.45, 1.5, z + .2 + q * .66, 2, 2, .6)
    g.selesai()
    arkade(13, 11.4, "tomat"), arkade(17.6, 11.4, "biru"), arkade(22.2, 11.4, "kuningcat")
    for x in (13, 17.6, 22.2):
        kursi(x, 7.6, "karet")
    meja_papan(-17.4, -2, "go", "#c8453f", "#3d74b8"), meja_papan(-17.4, -13, "shogi", "#4d9a63", "#e8b04a")
    g = R(16.4, -12, 14, 11, "hias")   # panggung tatami minum teh
    g.kotak("kayutua", 0, 5.5, 0, 14.4, 11.4, .34), g.kotak("tatami", 0, 5.5, .34, 13.8, 10.8, .12)
    g.selesai()
    g = R(16.4, -8.6, 6.6, 4)
    g.kotak("kayutua", 0, 2, 1.7, 6.6, 4, .3)
    for a in (-2.9, 2.9):
        g.kotak("kayutua", a, 2, .4, .3, 3.4, 1.4)
    g.tiang("karet", 0, 2.2, 2, .75, .9, .6, 16), g.tabung("karet", [(-.6, 2.2, 2.7), (0, 2.2, 3.5), (.6, 2.2, 2.7)], .08, 8)
    for a in (-2, 2):
        g.tiang("daunm", a, 1.5, 2, .36, .6, .44, 14)
    g.selesai()
    for x, y, m in ((11.4, -7.4, "#c8453f"), (21.4, -7.4, "#c8453f"), (16.4, -12.4, "#3d74b8")):
        g = R(x, y, 2.4, 2.4, "hias")
        g.kotak(kain(m), 0, 1.2, .46, 2.4, 2.4, .45)
        g.selesai()
    meja_bulat(1, -10.6, "kayumuda", (("kopi", -.9, -.4), ("kue", .9, .3)))
    hias((-24, -20.4, 1.1, 0), (24.2, -20.4, 1.1, 1), (24.4, 3, 1.1, 1)), keset("遊ぼう", "biru", 6.4), lampu((-16, 0, 16), 6400, (1, .86, .64))


def katana(g, x, y, z, m):
    g.tabung("karet", [(x - 2.4, y, z), (x, y, z + .3), (x + 1.1, y, z + .2)], .15, 8), g.tabung(m, [(x + 1.2, y, z + .2), (x + 2.6, y, z)], .17, 8), g.kotak("kuningcat", x + 1.15, y, z - .1, .14, .6, .6)


def zirah(g, x, y, z, m):
    g.kotak("kayutua", x, y, z, 2.4, 1.8, 1.6), g.kotak(m, x, y, z + 1.6, 2.2, 1.3, 2.3), g.kotak("kuningcat", x, y - .7, z + 2.3, 1.2, .1, 1)
    for k in range(3):
        g.kotak("karet", x, y - .72, z + 1.7 + k * .25, 2.1, .08, .08)
    for s in (-1, 1):
        g.kotak(m, x + s * 1.5, y, z + 2.4, .8, 1.1, 1.4)
    g.gumpal("karet", x, y, z + 4.7, .85, .95, 0, 14), g.tiang("karet", x, y, z + 4.3, 1.2, .3, .9, 18)
    for s in (-1, 1):
        g.tabung("kuningcat", [(x + s * .2, y - .7, z + 5), (x + s * .9, y - .7, z + 5.6), (x + s * 1, y - .7, z + 6.4)], .1, 6)


def senjata():
    mulai(54, "kayu", "krem", "kayutua", 10, 4.5)
    d = spanduk("試験道場", "tomat", 14)
    for s in (-1, 1):
        for k in range(3):
            d.kotak("kayutua", s * 15.6, -.1, 2.7 + k * 1.75, 9.6, .3, .2), katana(d, s * 15.6 - 2.2, -.5, 3 + k * 1.75, ("tomat", "biru", "hijautoko")[k]), katana(d, s * 15.6 + 2.8, -.5, 3 + k * 1.75, ("kuningcat", "magenta", "tomat")[k])
    d.selesai()
    for x, m in ((-23, "tomat"), (23, "biru")):
        g = R(x, 9.6, 3.6, 2.4)
        zirah(g, 0, 1.2, 0, m)
        g.selesai()
    kasir(0, 4.6, 14, "tomat", "試験受付")
    g = R(0, -8, 25, 14, "hias")   # matras latihan
    g.kotak("kayutua", 0, 7, 0, 25.6, 14.6, .16), g.kotak("tatami", 0, 7, .16, 25, 14, .12), g.kotak("tomat", 0, 7, .28, 18, 9, .02), g.kotak("tatami", 0, 7, .3, 17.2, 8.2, .02)
    g.selesai()
    g = R(-21.4, -1.4, 7, 2.6)   # rak pedang latihan
    g.kotak("kayutua", 0, 1.3, 0, 7, 2.4, .5), g.kotak("kayutua", 0, 2.2, 2.4, 7, .3, .3)
    for k in range(7):
        g.tabung("kayumuda", [(-2.9 + k * .97, .9, .5), (-2.9 + k * .97, 2.1, 4.6)], .16, 8), g.kotak("karet", -2.9 + k * .97, 1.2, 1.5, .5, .5, .14)
    g.selesai()
    g = R(-21.6, -12.4, 5.6, 4.6)   # meja choukai: radio dan pelantang
    g.kotak("kayumuda", 0, 2.3, 2.4, 5.6, 4.2, .3)
    for a in (-2.4, 2.4):
        g.kotak("kayutua", a, 2.3, 0, .4, 3.8, 2.4)
    g.kotak("karet", 0, 2.8, 2.7, 3.6, 1.2, 1.7), g.tiang("abu", -1, 2.1, 3.2, .02, .02), g.gumpal("abu", -1, 2.25, 3.5, .55, 1, 0, 14), g.gumpal("abu", 1, 2.25, 3.5, .55, 1, 0, 14)
    papan_nama(g, "聴解", 0, -.1, .5, 4, "biru")
    g.selesai()
    g = R(20.6, -.4, 7, 5)   # tungku
    g.kotak("abu", 0, 2.6, 0, 6.6, 4.4, 2.6), g.kotak("karet", 0, 2.6, 2.6, 5, 3, .2), g.kotak("lampion", 0, 2.6, 2.7, 4.2, 2.3, .16), g.kotak("abu", 0, 4.4, 2.6, 6.6, .9, 2)
    for k in range(7):
        g.gumpal("jingga", -1.6 + k * .55, 2.2 + (k % 3) * .4, 3, .36, .7, .2, 7)
    g.selesai()
    g = R(20.4, -9, 4, 2.6)   # landasan besi
    g.tiang("kayutua", 0, 1.3, 0, 1.2, 1.5, n=16), g.kotak("logam", 0, 1.3, 1.5, 1.6, 1.1, .7), g.kotak("logam", 0, 1.3, 2.2, 3.4, 1.4, .6), g.tabung("kayutua", [(1, .9, 3), (2.8, .7, 3)], .13, 8), g.kotak("karet", .8, .9, 2.85, .7, 1, .6)
    g.selesai()
    g = R(21, -16.4, 6, 3)   # peti pedang
    g.kotak("kayutua", 0, 1.5, 0, 6, 3, 2.2), g.kotak("kuningcat", 0, -.04, 1, .8, .1, .7), katana(g, 0, 1.2, 2.5, "tomat"), katana(g, 0, 2, 2.5, "biru")
    g.selesai()
    hias((-25, -20.4, 1.1, 1), (25, -20.6, 1, 0)), keset("がんばれ", "tomat", 7), lampu((-17, 0, 17), 5800, (1, .84, .62))


def istana():
    mulai(58, "kayu", "krem", "kayutua", 11, 5)
    bahan("emaslipat", "#e3b640", .32, .14, 2, logam=.6)
    d = dinding()
    for s in (-1, 1):
        for k in range(2):
            x = s * (15 + k * 8)
            d.kotak(kain("#7a1f2e"), x, -.1, 3.2, 3.4, .16, 5.6), d.kotak("emaslipat", x, -.2, 8.7, 3.8, .2, .3), d.tulis("白", x, -.22, 5.4, 1.8, "kuningcat", tebal=.02)
    d.selesai()
    g = R(0, 13.4, 24, 1.6, "solid")   # layar lipat emas
    for k in range(6):
        g.kotak("emaslipat", -9.4 + k * 3.76, .8 + (k % 2) * .5, .9, 3.8, .2, 7, (k % 2 * 2 - 1) * .16)
        g.gumpal("daunm", -9.4 + k * 3.76, .5, 4 + (k % 3), 1, .6, .1, 8)
    g.selesai()
    g = R(0, 7, 20, 7, "lantai")   # panggung takhta
    g.kotak("kayutua", 0, 3.6, 0, 20, 7.2, .8), g.kotak("tatami", 0, 3.7, .8, 18.6, 6, .12)
    g.selesai()
    g = R(0, 9.4, 5, 3.4)   # takhta
    m = kain("#8f2436")
    g.kotak("emaslipat", 0, 1.7, .9, 4.6, 3.2, 1.2), g.kotak(m, 0, 1.6, 2.1, 3.8, 2.8, .5), g.kotak("emaslipat", 0, 3.1, 2.1, 4.6, .5, 4.2), g.kotak(m, 0, 2.8, 2.7, 3.6, .2, 3.1), g.kotak("emaslipat", -2.2, 1.6, 2.1, .5, 2.8, 1.2), g.kotak("emaslipat", 2.2, 1.6, 2.1, .5, 2.8, 1.2)
    for a in (-1.8, 0, 1.8):
        g.gumpal("kuningcat", a, 3.1, 6.6, .42, 1.1, 0, 10)
    g.selesai()
    karpet(0, -7.6, 7.4, 28, "#a5273a", "#e3b640")
    for s in (-1, 1):
        for y in (3, -7, -17):   # tiang merah
            g = R(s * 13, y, 1.8, 1.8)
            g.tiang("tomat", 0, .9, 0, .8, 10, n=20), g.tiang("emaslipat", 0, .9, 0, 1, .5, n=20), g.tiang("emaslipat", 0, .9, 8.8, .9, .5, n=20)
            g.selesai()
        for k, m in enumerate(("tomat", "biru")):   # baju zirah berjajar
            g = R(s * 23, 2.4 - k * 9, 3.6, 2.4)
            zirah(g, 0, 1.2, 0, m)
            g.selesai()
        g = R(s * 8, 1.4, 1.8, 1.8)   # lampion berdiri
        g.kotak("kayutua", 0, .9, 0, 1.7, 1.7, .3), g.kotak("lampion", 0, .9, .5, 1.3, 1.3, 2.4), g.kotak("kayutua", 0, .9, 2.9, 1.7, 1.7, .25)
        g.selesai()
        g = R(s * 21, -17.4, 8, 3)   # lemari harta
        g.kotak("kayutua", 0, 1.5, 0, 8, 3, 2.4), g.kotak("kacabening", 0, 1.5, 2.4, 7.6, 2.6, 2), g.gumpal(("fuji", "tomat")[s > 0], -2.2, 1.5, 3.2, .8, 1.1, 0, 12), g.tiang("emaslipat", 0, 1.5, 2.4, .5, 1.3, .7, 14), g.gumpal("nasi", 2.2, 1.5, 3.1, .75, 1, 0, 12)
        g.selesai()
        g = R(s * 18, -6.6, 7, 9, "hias")
        g.kotak("tatami", 0, 4.5, 0, 7, 9, .16)
        g.selesai()
    keset("しろせ城", "tomat", 7.4), lampu((-19, 0, 19), 6200, (1, .86, .62))


SEMUA = {f.__name__: f for f in (rumahwarga, bunga, apotek, roti, musik, izakaya, karaoke, kantor, baju, perpus, salon, kedai, senjata, istana)}
