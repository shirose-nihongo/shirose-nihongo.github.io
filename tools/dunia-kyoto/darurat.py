"""Bagian dalam tempat urusan penting: rumah sakit, pemadam, kantor pos (dari Nezu), kantor kelurahan dan agen kamar sewa (dari kota Kuyaku).
Satuan dan alatnya sama dengan dalam.py. Dirender pada musim dingin: di luar bersalju, di dalam tidak. Semua nama rekaan."""
import math

import numpy as np

import dalam
import rakit
import ruang as r
import sendagi as kota
from dalam import bangku, dinding, gantung, hias, keset, lampu, mesin
from rakit import bahan, kain
from ruang import P, R, WARNA, apar, buku, papan_nama, tanam, tempat_sampah


def mulai(w, lantai, dinding_, lis, h=10, pintu=4.5):
    bahan("mint", "#4fae9d", .75, .06), bahan("kardus", "#c99a62", .9, .1), bahan("merahpos", "#d3281e", .6, .05), bahan("birupucat", "#a9d8ef", .5, .06)   # "langit" menggelap pada malam hari
    dalam.mulai(w, lantai, dinding_, lis, h, pintu)
    for o in rakit.bpy.data.objects:   # benda 2-5 = bak tanaman dan lampu di depan pintu: ikut bersalju
        if 2 <= round(o.color[0] * 255) <= 5:
            o["luar"] = 1.0


def lapis():
    """benda tipis di lantai: boleh diinjak"""
    return rakit.G(*P(0, 0), 0, r.K, "lantai")


def tik(g, teks, x, y, z, u, m="hitam"):
    g.tulis(teks, x, y, z, u, m, tebal=.01)


def monitor(g, a, q, z, m="layar"):
    g.kotak("karet", a, q + .2, z, 1.2, .8, .12), g.kotak("karet", a, q + .3, z, .3, .2, .6), g.kotak("karet", a, q + .2, z + .45, 2.7, .2, 1.8), g.kotak(m, a, q + .08, z + .57, 2.4, .06, 1.55)
    g.kotak("nasi", a, q - .7, z, 2, .7, .1)


def telepon(g, a, q, z, m="karet"):
    g.kotak(m, a, q, z, 1.3, 1.1, .4), g.kotak("nasi", a + .2, q - .1, z + .4, .6, .6, .05), g.tabung(m, [(a - .45, q - .5, z + .62), (a - .45, q + .5, z + .62)], .17, 8)


def konter(x, y, w, m, teks, atas="kayumuda", d=3.4, tinta="nasi"):
    """meja panjang berpapan depan besar; pemanggil menambah isinya lalu selesai()"""
    g = R(x, y, w, d)
    g.kotak("nasi", 0, d / 2, 0, w, d, 3.4), g.kotak(atas, 0, d / 2, 3.4, w + .4, d + .4, .25)
    if teks:
        g.kotak(m, 0, -.05, .7, w - .6, .14, 2), tik(g, teks, 0, -.14, 1.7, min(1.5, (w - 2) / len(teks)), tinta)
    return g


def papan(x, y, w, h, m, judul, u=.95):
    """papan berdiri menghadap depan; bidang isinya z 1.5 .. h - 1.5"""
    g = R(x, y, w, 1.6)
    for a in (-w / 2 + .5, w / 2 - .5):
        g.kotak("logam", a, .8, 0, .28, 1.6, .2), g.kotak("logam", a, .8, 0, .24, .24, h)
    g.kotak(m, 0, .6, 1.2, w, .3, h - 1.2), g.kotak("nasi", 0, .42, 1.4, w - .4, .08, h - 2.9), tik(g, judul, 0, .4, h - .75, u, "nasi")
    return g


def bunga(g, x, y, z, s=1, m=("sakura", "tomat", "kuningcat")):
    """buket dalam vas"""
    g.tiang("birupucat", x, y, z, .34 * s, .9 * s, .46 * s, 12)
    for k in range(9):
        a = k * 2.4
        q = .2 + .42 * (k % 3) / 2
        p = (x + math.cos(a) * q * s, y + math.sin(a) * q * s, z + (1.6 + .22 * (k % 3)) * s)
        g.tabung("daun", [(x, y, z + .8 * s), p], .05 * s, 5), g.gumpal(m[k % len(m)], *p, .27 * s, .85, .1, 6)


def garis(g, m, titik):
    """garis penunjuk di lantai, siku-siku"""
    for k, ((a, b), (c, d)) in enumerate(zip(titik, titik[1:])):   # beda tinggi supaya sudutnya tidak berkedip hitam
        g.kotak(m, (a + c) / 2, (b + d) / 2, 0, abs(a - c) + .5, abs(b - d) + .5, .03 + .02 * k)


def kardus(g, x, y, z, w, d, h, m="kardus"):
    g.kotak(m, x, y, z, w, d, h), g.kotak("krem", x, y, z + .02, .34, d + .04, h), g.kotak("nasi", x + w * .28, y - d / 2 - .02, z + h * .35, w * .3, .03, h * .35)


# ---------------------------------------------------------------- rumah sakit
def rumahsakit():
    mulai(66, "ubin", "putih", "mint", 11, 5)
    d = dinding()
    gantung(d, "入院", -26, 8.7, 8, "mint"), gantung(d, "レントゲン", -11.5, 8.7, 9, "biru"), gantung(d, "エレベーター", 1.5, 8.7, 9, "abu")
    d.kotak("karet", -8.2, -.1, 3.7, 5, .2, 4.8), d.kotak("kacagelap", -8.2, -.22, 3.95, 4.5, .08, 4.3)   # foto rontgen: rusuk
    d.kotak("dingin", -8.2, -.3, 4.3, .3, .04, 3.6)
    for k in range(5):
        for s in (-1, 1):
            d.tabung("dingin", [(-8.2, -.32, 7.4 - k * .62), (-8.2 + s * 1.1, -.32, 7.5 - k * .62), (-8.2 + s * (1.5 - .07 * k), -.32, 7 - k * .62)], .09, 5)
    d.selesai()
    g = R(-26.4, 4, 7, 11)   # ranjang rawat inap
    g.kotak("logam", 0, 5.4, 1, 6, 10.4, .3), g.kotak("nasi", 0, 5.4, 1.3, 6, 10.4, 1), g.kotak("mint", 0, 3.6, 2.3, 6.2, 7, .2), g.kotak("nasi", 0, 7, 2.32, 6.2, .9, .24), g.gumpal("nasi", 0, 9, 2.7, 1.9, .4, .04, 9), g.kotak("kayumuda", 0, 10.7, .8, 6.2, .3, 4), g.kotak("kayumuda", 0, .05, .8, 6.2, .3, 2.2)
    for a in (-2.7, 2.7):
        for q in (.6, 10.2):
            g.gumpal("karet", a, q, .3, .3, 1, 0, 6), g.tiang("logam", a, q, .4, .15, .8)
    g.selesai()
    g = R(-21.2, 6.4, 1.8, 1.8)   # tiang infus
    for t in np.linspace(0, 5.03, 5):
        g.tabung("logam", [(0, .9, .35), (math.cos(t) * .85, .9 + math.sin(t) * .85, .12)], .09, 5)
    g.tiang("logam", 0, .9, .3, .11, 7.2), g.tabung("logam", [(-.8, .9, 7.2), (0, .9, 7.5), (.8, .9, 7.2)], .08, 5)
    g.kotak("kacabening", -.7, .85, 5.4, 1, .4, 1.6), g.kotak("airjernih", -.7, .85, 5.45, .86, .3, 1.1), g.tabung("nasi", [(-.7, .85, 5.4), (-.6, .6, 3.8), (-1.6, .8, 2.9), (-2.6, 1, 2.7)], .06, 5)
    g.selesai()
    g = R(-31.2, 12, 2.6, 2.4)   # nakas + bunga jenguk
    g.kotak("kayumuda", 0, 1.2, 0, 2.4, 2.4, 2.7), g.kotak("krem", 0, -.03, 1.5, 2, .08, .9), bunga(g, 0, 1.1, 2.7, 1.1)
    g.selesai()
    g = R(-19, 5, .8, 11)   # tirai
    g.tabung("logam", [(0, 0, 0), (0, 0, 7.6), (0, 11, 7.6)], .12)
    for i in range(14):
        g.kotak("mint" if i % 2 else "nasi", .16 * (i % 2), .5 + i * .76, 1.2, .24, .78, 6.2)
    g.selesai()
    g = R(-12, 8.6, 9, 5)   # meja rontgen
    g.kotak("logam", .4, 2.6, 0, 2.4, 2.4, 2.1), g.kotak("nasi", .4, 2.5, 2.1, 8, 3.8, .5), g.kotak("karet", .4, 2.5, 2.6, 7, 2.6, .12)
    g.kotak("nasi", -3.4, 4.4, 0, 1.2, 1, 7.4), g.kotak("nasi", -2.1, 3.4, 6.4, 3.4, .9, .8), g.kotak("biru", -1, 3, 5, 1.7, 1.7, 1.4), g.tiang("karet", -1, 3, 4.6, .7, .4, .5, 16)
    g.selesai()
    g = R(1.5, 15.6, 8.4, 1.2, "solid")   # lift
    g.kotak("abu", 0, .6, 0, 8.4, .8, 8)
    for s in (-1, 1):
        g.kotak("logam", s * 1.5, .1, .1, 2.9, .2, 6.6)
    g.kotak("karet", 0, .1, 6.95, 2.4, .2, .8), tik(g, "1F", 0, -.02, 7.35, .7, "neon3"), g.kotak("nasi", 3.6, .1, 2.8, .7, .2, 1.6), g.gumpal("neon3", 3.6, -.05, 3.9, .2, 1, 0, 8), g.gumpal("terang", 3.6, -.05, 3.3, .2, 1, 0, 8)
    g.selesai()
    g = R(15.5, 10, 15, 6)   # apotek
    g.kotak("nasi", 0, 1.5, 0, 15, 3, 3.3), g.kotak("hijautoko", 0, -.05, .7, 14.4, .12, 1.9), tik(g, "くすり・処方せん", 0, -.14, 1.65, 1.2, "nasi"), g.kotak("kayumuda", 0, 1.5, 3.3, 15.4, 3.3, .22)
    g.kotak("putih", 0, 5.6, 0, 15, .5, 7)
    for z in (3.4, 4.7, 5.9):
        g.kotak("kayumuda", 0, 5, z, 14.4, .9, .1)
        for i in range(17):
            a = -6.8 + i * .85
            if (i + int(z)) % 3:
                g.tiang(WARNA[(i * 2 + int(z * 3)) % 8], a, 4.9, z + .1, .27, .6, n=10), g.tiang("nasi", a, 4.9, z + .7, .2, .14, n=10)
            else:
                g.kotak(("nasi", "birupucat", "sakura")[i % 3], a, 4.9, z + .1, .62, .5, .8)
    for a in (-7.3, 7.3):
        g.kotak("hijautoko", a, .3, 3.5, .4, .4, 3.6)
    g.kotak("hijautoko", 0, .3, 7, 15, .5, 1.8), tik(g, "薬局", 0, 0, 7.9, 1.4, "nasi")
    for s in (-1, 1):
        g.kotak("kacabening", s * 4.9, .3, 3.52, 4.4, .06, 3.4)
    g.kotak("nasi", 0, .9, 3.52, 2, 1.2, .1), g.kotak("nasi", .1, .9, 3.62, .9, .5, .8), tik(g, "薬", .1, .62, 4.02, .5, "tomat")
    g.selesai()
    g = R(28.4, 15.6, 8, 1.2, "solid")   # pintu darurat
    g.kotak("tomat", 0, .6, 0, 8, .8, 7.6)
    for s in (-1, 1):
        g.kotak("nasi", s * 1.8, .1, .1, 3.4, .2, 6.8), kota.cakram(g, "karet", s * 1.8, -.02, 4.8, .85, .06, 20), kota.cakram(g, "birupucat", s * 1.8, -.1, 4.8, .7, .06, 20), g.kotak("logam", s * .5, -.1, 2.4, .2, .2, 1.4), g.kotak("logam", s * 1.8, -.03, .3, 3, .06, .9)
    g.kotak("tomat", 0, .1, 7.6, 8, .5, 2), tik(g, "救急", 0, -.2, 8.6, 1.6, "nasi")
    g.selesai()
    g = konter(16, -4, 20, "mint", "総合受付")   # resepsionis
    monitor(g, -6.6, 1.8, 3.65), monitor(g, 5, 1.8, 3.65), g.kotak("nasi", -1.6, 1, 3.65, 1.6, 1.2, .08), g.kotak("biru", 1.4, 1, 3.65, 1.5, 1.2, .1), bunga(g, 8.4, 1.4, 3.65, .95, ("nasi", "sakura")), telepon(g, -9, 1.7, 3.65, "nasi")
    g.selesai()
    mesin(2.4, -4.6, "mint", "番号札", 3.4, 5.6)
    bangku(-13, -7.4, 5, "mint", "nasi"), bangku(-13, -15.4, 5, "mint", "nasi")
    g = R(-27.4, -8, 4, 3)   # kursi roda
    for s in (-1, 1):
        g.tabung("karet", [(s * 1.35, 1.5 + math.cos(t) * 1.25, 1.3 + math.sin(t) * 1.25) for t in np.linspace(0, 6.3, 25)], .12, 6), g.tabung("logam", [(s * 1.2, .2, .3), (s * 1.2, .4, 2.6), (s * 1.2, 2.6, 2.8), (s * 1.2, 2.8, 4.2)], .1, 6), g.kotak("karet", s * 1.2, 1.4, 2.7, .4, 1.8, .16)
    g.kotak("biru", 0, 1.4, 1.5, 2.2, 2, .3), g.kotak("biru", 0, 2.5, 1.8, 2.2, .25, 2.2), g.kotak("karet", 0, -.2, .3, 1.8, .7, .12)
    g.selesai()
    g = R(-26.4, -17.6, 7, 3)   # alat ukur tekanan darah
    g.kotak("kayumuda", 0, 1.5, 2.3, 7, 3, .25)
    for a in (-3.2, 3.2):
        g.kotak("logam", a, 1.5, 0, .25, 2.6, 2.3)
    g.kotak("nasi", -.6, 1.6, 2.55, 3.2, 2.2, 1), g.tabung("nasi", [(.4, .2, 3.8), (.4, 2.4, 3.8)], 1.05, 20), g.tabung("karet", [(.4, .1, 3.8), (.4, .22, 3.8)], .78, 20), g.kotak("layar", -1.5, .45, 2.75, 1.2, .1, .7), tik(g, "血圧", -1.4, .5, 3.9, .7, "tomat"), g.kotak("nasi", -.6, -.06, 1.1, 5, .1, 1.2), tik(g, "血圧計", -.6, -.13, 1.7, .9, "tomat")
    g.selesai()
    g = R(22.4, -17.4, 12, 3)   # bunga untuk menjenguk
    g.kotak("kayumuda", 0, 1.5, 0, 12, 3, 1.4), g.kotak("kayumuda", 0, 2.3, 1.4, 12, 1.4, 1.2), g.kotak("nasi", 0, -.05, .15, 7, .1, 1.1), tik(g, "お見舞いの花", 0, -.12, .7, .95, "magenta")
    for i in range(6):
        bunga(g, -5 + i * 2, .8, 1.4, .85, (("tomat", "nasi"), ("kuningcat", "jingga"), ("sakura", "nasi"))[i % 3]), bunga(g, -5 + i * 2, 2.3, 2.6, .95, (("fuji", "sakura"), ("tomat", "sakura"), ("nasi", "kuningcat"))[i % 3])
    g.selesai()
    g = R(9, -19, 1.8, 1.6)   # penyanitasi tangan
    g.tiang("logam", 0, .8, 0, .7, .15, n=18), g.tiang("logam", 0, .8, .1, .12, 3), g.kotak("nasi", 0, .8, 2.8, 1.3, 1, .15), g.tiang("mint", 0, .8, 2.95, .36, .9, n=12), g.tabung("nasi", [(0, .8, 3.8), (0, .8, 4.2), (0, .3, 4.2)], .1, 6), g.kotak("nasi", 0, .3, 1.4, 1.5, .08, 1.1), tik(g, "消毒", 0, .22, 1.95, .6, "biru")
    g.selesai()
    g = lapis()   # garis penunjuk arah
    garis(g, "biru", [(-3.8, -19), (-3.8, 6.4), (-11.5, 6.4)]), garis(g, "hijautoko", [(-2.9, -19), (-2.9, 7.6), (11, 7.6)]), garis(g, "tomat", [(-2, -19), (-2, 6.4), (28.4, 6.4), (28.4, 14.6)])
    g.selesai()
    hias((-31, -20.8, 1.2, 0), (30.8, -20.8, 1.2, 1), (7.4, 14.4, 1.1, 0)), tempat_sampah(30.6, -11, "birupucat"), keset("お大事に", "mint", 9), lampu((-22, 0, 22), 8600, (1, .96, .9))


# ---------------------------------------------------------------- pemadam kebakaran
def pemadam():
    mulai(66, "ubin", "krem", "tomat", 11, 5)
    g = lapis()   # lantai garasi
    g.kotak("dindingabu", -21, 6.4, 0, 23.6, 21, .04)
    for x0 in (-24.6, -10):
        g.kotak("kuningcat", x0, 6.4, .03, .5, 21, .04)
    for k in range(9):
        g.kotak("kuningcat", -24 + k * 1.7, -3.4, .03, .85, .8, .04)
    g.selesai()
    d = dinding()
    for k in range(12):   # pintu garasi gulung
        d.kotak("abu" if k % 2 else "logam", -17.4, -.1, k * .68, 14.4, .2, .66)
    gantung(d, "シロセ消防署", -17.4, 8.6, 16, "tomat")
    d.kotak("kayutua", 23.4, -.1, 3.2, 17.4, .2, 5.7), d.kotak("krem", 23.4, -.22, 3.4, 16.8, .08, 5.2)   # peta wilayah
    for q in (4.4, 5.9, 7.2):
        d.kotak("nasi", 23.4, -.3, q, 16.6, .05, .28)
    for a in (17.6, 21.4, 26.4, 29.6):
        d.kotak("nasi", a, -.3, 3.5, .28, .05, 4.9)
    d.kotak("airjernih", 24, -.29, 4.8, 3.6, .04, .9), d.kotak("daun", 28, -.29, 6.3, 2.4, .04, .7), d.kotak("daun", 19.4, -.29, 3.6, 2.6, .04, .6)
    for a, z, t in ((19.6, 6.6, "病院"), (28, 4.9, "学校"), (24, 7.6, "消防署")):
        d.kotak("nasi", a, -.36, z - .6, len(t) * 1.05 + .4, .06, 1.2), tik(d, t, a, -.44, z, 1, "tomat" if t == "消防署" else "hitam")
    gantung(d, "管内地図", 23.4, 9, 9, "biru")
    d.selesai()
    g = R(-17.4, 0, 11, 15)   # mobil pemadam
    M = "merahpos"
    for a in (-4.5, 4.5):
        for q in (2.6, 11.6):
            g.tabung("karet", [(a - .7, q, 1.25), (a + .7, q, 1.25)], 1.25, 22), g.tabung("logam", [(a - .74, q, 1.25), (a + .74, q, 1.25)], .6, 14)
    g.kotak("logam", 0, .1, .8, 10.4, .9, 1.1), g.kotak(M, 0, 3, 1.9, 10, 5.6, 3), g.kotak(M, 0, 7.6, 1.5, 9.6, 14.4, .8)
    g.kotak("karet", 0, 3.1, 4.9, 9.7, 5.2, 2.5), g.kotak("kacakota", 0, .44, 5.05, 9, .1, 2.1), g.kotak("karet", 0, .36, 5.05, .16, .08, 2.1), g.kotak("kacakota", 4.9, 3.2, 5.1, .12, 3.6, 2), g.kotak(M, 0, 3.1, 7.4, 10.2, 5.6, .6)
    for s in (-1, 1):
        g.kotak(M, s * 4.7, .5, 4.9, .5, .4, 2.5), g.tabung("karet", [(s * .4, .36, 5.2), (s * 2.4, .34, 6.4)], .06, 5)
        g.kotak("nasi", s * 4, .12, 2.3, 1.7, .16, 1), g.kotak("terang", s * 4.1, .02, 2.4, 1, .1, .8), g.kotak("jingga", s * 3.3, .02, 2.4, .4, .1, .8), g.kotak("karet", s * 5.7, .3, 5.4, .5, .5, 1.5), g.tabung("karet", [(s * 5, .5, 6.4), (s * 5.7, .3, 6.4)], .08, 5)
    g.kotak("karet", 0, .14, 2.2, 5.6, .14, 1), g.kotak("logam", 0, .04, 2.4, 5.2, .1, .1), g.kotak("logam", 0, .04, 2.8, 5.2, .1, .1), g.kotak("nasi", 0, .16, 3.5, 9.9, .12, .3)
    g.tulis("消防", 0, .16, 4.35, 1.1, "nasi"), g.kotak("nasi", 0, -.4, 1, 2.6, .08, .75), tik(g, "119", 0, -.46, 1.38, .72, "hijautoko")
    g.kotak("logam", 0, 1.3, 8, 7.6, 1, .25)
    for a in (-2.6, 2.6):
        g.kotak("neon", a, 1.3, 8.2, 2.2, 1, .7)
    g.kotak("nasi", 0, 1.3, 8.2, 2.6, .9, .6), tik(g, "119", 0, .82, 8.5, .5, "tomat")
    g.kotak(M, 0, 10.4, 2.3, 9.8, 8.8, 5), g.kotak("nasi", 4.94, 10.4, 3.4, .1, 8.8, .35)   # badan belakang + tangga
    for k in range(3):
        g.kotak("logam", 4.96, 7.6 + k * 2.8, 4, .1, 2.4, 2.9)
        for z in range(5):
            g.kotak("abu", 5.03, 7.6 + k * 2.8, 4.2 + z * .55, .06, 2.4, .08)
    for a in (-1.6, 1.6):
        g.kotak("logam", a, 9, 8.3, .3, 12, .4)
    for k in range(9):
        g.kotak("logam", 0, 3.6 + k * 1.35, 8.4, 3.2, .25, .2)
    g.selesai()
    g = R(-28.8, 8.6, 6.8, 3)   # rak selang
    g.kotak("logam", 0, 2.7, 0, 6.8, .2, 6.6)
    for z in (0, 2.5, 5):
        g.kotak("logam", 0, 1.5, z, 6.8, 2.8, .16)
    for i in range(6):
        a, z = -2.15 + (i % 3) * 2.15, 1.2 + (i // 3) * 2.5
        for q, m in ((.98, "nasi" if i % 2 else "krem"), (.74, "tomat"), (.52, "nasi" if i % 2 else "krem"), (.3, "karet")):
            kota.cakram(g, m, a, .9 - (1 - q) * .3, z, q, .5, 24)
    for i in range(3):   # nozel
        a = -2 + i * 2
        g.tabung("logam", [(a, 1.9, 5.5), (a, .9, 5.5), (a, .3, 5.5)], [.42, .34, .2], 14), g.tabung("tomat", [(a, 1.5, 5.5), (a, 1.2, 5.5)], .48, 14)
    g.kotak("tomat", 0, 1.6, 6.6, 7, .4, 1.4), tik(g, "ホース", 0, 1.34, 7.3, 1.05, "nasi")
    g.selesai()
    g = R(-1.4, 13, 14.4, 3)   # helm, baju tahan api, sepatu bot
    g.kotak("kayumuda", 0, 2.4, 0, 14.4, .3, 7.4), g.kotak("kayumuda", 0, 1.5, 0, 14.4, 2.6, .3), g.kotak("kayumuda", 0, 1.6, 6, 14.4, 1.8, .2), g.kotak("tomat", 0, 2.1, 7.4, 14.4, .4, 1.5), tik(g, "防火服・ヘルメット", 0, 1.84, 8.15, 1.05, "nasi")
    for i in range(5):
        a, m = -5.6 + i * 2.8, ("jingga", "genterabu")[i % 2]
        g.tiang("logam", a, 1.5, 5.4, .06, .6), g.tabung(m, [(a, 1.5, 2.1), (a, 1.5, 4.3), (a, 1.5, 5.1), (a, 1.5, 5.4)], [.95, .85, .8, .35], 14)
        for s in (-1, 1):
            g.tabung(m, [(a + s * .7, 1.5, 5), (a + s * 1.1, 1.3, 4), (a + s * 1.15, 1.2, 3)], .3, 8), g.tabung("kuningcat", [(a + s * 1.14, 1.24, 3.5), (a + s * 1.15, 1.2, 3.2)], .34, 8), g.kotak("karet", a + s * .4, 1.1, .3, .6, 1.2, .5), g.tiang("karet", a + s * .4, 1.4, .3, .32, 1.3, n=10)
        for z in (2.5, 3.6):
            g.tabung("kuningcat", [(a, 1.5, z), (a, 1.5, z + .3)], .98, 14)
        g.kotak("nasi", a, .66, 2.8, .08, .06, 2.3)
        g.gumpal("nasi" if i % 2 else "tomat", a, 1.3, 6.45, .72, .75, 0, 12), g.tiang("nasi" if i % 2 else "tomat", a, 1.2, 6.25, .92, .12, n=20), g.gumpal("emas", a, .62, 6.6, .17, 1, 0, 8)
    g.selesai()
    g = R(11, 10.4, 4, 3.6)   # tiang luncur
    g.tiang("biru", 0, 1.8, 0, 1.9, .45, n=30), g.tiang("nasi", 0, 1.8, .42, 1.5, .08, n=30), g.tiang("logam", 0, 1.8, .4, .24, 10.4, n=18)
    g.tabung("kuningcat", [(math.cos(t) * 1.7, 1.8 + math.sin(t) * 1.7, 10.6) for t in np.linspace(0, 6.3, 31)], .26, 8)
    for a in (-1.7, 1.7):
        g.tabung("logam", [(a, 1.8, 10.6), (a, 6.2, 10.6)], .14, 6)
    g.kotak("nasi", 0, 1.5, 6.6, 4, .12, 1.2), tik(g, "すべり棒", 0, 1.4, 7.2, .85, "biru")
    g.selesai()
    g = konter(20.4, -2, 20, "tomat", "119番 通信指令", d=4)   # meja panggilan darurat
    monitor(g, -8, 2.4, 3.65, "neon2"), monitor(g, 3.4, 2.4, 3.65), monitor(g, 6.6, 2.4, 3.65, "hijautoko"), telepon(g, -5.4, 1.4, 3.65, "tomat"), telepon(g, 1, 1.4, 3.65, "tomat"), telepon(g, 9, 1.6, 3.65), g.kotak("nasi", -2.4, 1.2, 3.65, 1.6, 1.2, .08), g.tabung("biru", [(-2.6, .9, 3.8), (-1.9, 1.4, 3.8)], .06, 5)
    g.selesai()
    g = R(6, -2, 3, 2)   # AED
    g.kotak("nasi", 0, 1, 0, 3, 2, 5.8), g.kotak("jingga", 0, -.04, 4.3, 3, .1, 1.5), g.tulis("AED", 0, -.12, 5.05, 1.15, "nasi"), g.kotak("karet", 0, -.03, 1.4, 2.5, .06, 2.7), g.kotak("jingga", 0, -.1, 1.7, 1.9, .1, 1.7)
    for s in (-1, 1):
        g.gumpal("nasi", s * .26, -.18, 2.75, .34, 1, 0, 10)
    g.mesh("nasi", [(-.56, -.3, 2.62), (.56, -.3, 2.62), (0, -.3, 1.95)], [(0, 2, 1)])
    g.selesai()
    g = papan(-24.6, -13.4, 10, 6.4, "tomat", "消火器 訓練", 1.15)   # latihan pemadam api ringan
    for a, q, m in ((-2.9, 1, "jingga"), (0, 1.25, "tomat"), (2.9, 1, "jingga")):
        g.mesh(m, [(a - 1.3 * q, .32, 1.6), (a + 1.3 * q, .32, 1.6), (a + 1.1 * q, .32, 2.7), (a + .3 * q, .32, 3), (a, .32, 1.6 + 2.6 * q), (a - .5 * q, .32, 3), (a - 1.2 * q, .32, 2.6)], [tuple(range(7))]), g.mesh("kuningcat", [(a - .6 * q, .26, 1.6), (a + .6 * q, .26, 1.6), (a + .4 * q, .26, 2.3), (a, .26, 3), (a - .5 * q, .26, 2.3)], [tuple(range(5))])
    g.selesai()
    for i in range(3):
        apar(-17.4 + i * 2, -14)
    g = R(-6.6, -13, 7, 3.6)   # boneka latihan pijat jantung
    g.kotak("biru", 0, 1.8, 0, 7, 3.6, .3), g.gumpal("salem", -2.4, 1.8, .85, .62, .95, 0, 12), g.kotak("tomat", -.5, 1.8, .3, 2.6, 1.9, .8), g.gumpal("nasi", -.6, 1.8, 1.12, .3, .3, 0, 10), g.kotak("genterabu", 1.9, 1.8, .3, 2.3, 1.5, .6)
    for q in (.7, 2.9):
        g.kotak("salem", -.4, q, .3, 2.4, .4, .4)
    g.selesai()
    g = papan(22, -16.4, 13, 7, "hijautoko", "地震のとき・避難場所", 1.05)   # papan siaga bencana
    for a, m, t in ((-4.2, "jingga", "机の下"), (0, "tomat", "火を消す"), (4.2, "hijautoko", "避難")):
        g.kotak(m, a, .34, 1.6, 3.8, .06, .95), tik(g, t, a, .28, 2.08, .82, "nasi")
    g.kotak("kayutua", -4.2, .32, 4.3, 3, .05, .25), g.kotak("kayutua", -5.4, .32, 2.8, .22, .05, 1.5), g.kotak("kayutua", -3, .32, 2.8, .22, .05, 1.5), g.gumpal("salem", -4.2, .28, 3.7, .36, 1, 0, 10), g.kotak("biru", -4.2, .3, 2.8, .9, .05, .6)
    g.kotak("logam", 0, .32, 2.8, 2.6, .05, .5), g.mesh("tomat", [(-.6, .3, 3.3), (.6, .3, 3.3), (.45, .3, 4), (0, .3, 4.7), (-.45, .3, 4)], [tuple(range(5))]), g.tabung("hitam", [(-1.3, .22, 3), (1.3, .22, 4.7)], .1, 6)
    g.gumpal("hijautoko", 4, .28, 4.45, .32, 1, 0, 10), g.tabung("hijautoko", [(4, .28, 4.2), (3.7, .28, 3.5), (4.3, .28, 3.1), (4.1, .28, 2.75)], .16, 6), g.tabung("hijautoko", [(3.7, .28, 3.5), (3.2, .28, 3.1), (2.8, .28, 3.2)], .15, 6), g.tabung("hijautoko", [(3.4, .28, 4), (4.6, .28, 3.8)], .13, 6), g.tabung("hijautoko", [(5, .28, 3.6), (5.8, .28, 3.6)], .1, 6), g.mesh("hijautoko", [(5.6, .24, 3.3), (6.1, .24, 3.6), (5.6, .24, 3.9)], [(0, 1, 2)])
    g.selesai()
    g = R(30.4, -16.4, 2.8, 2)   # ransel siaga
    r.tas(g, 0, 1, 0, "tomat", 1.35), g.kotak("nasi", 0, -.24, .15, 1.9, .06, .8), tik(g, "非常袋", 0, -.3, .55, .58, "tomat")
    g.selesai()
    for x, y in ((-10.6, -2.6), (-24.2, -2.6)):   # kerucut
        g = R(x, y, 1.3, 1.3)
        g.kotak("jingga", 0, .6, 0, 1.3, 1.3, .15), g.tiang("jingga", 0, .6, .1, .48, 1.9, .1, 16), g.tiang("nasi", 0, .6, .8, .36, .4, .28, 16)
        g.selesai()
    hias((-31, -20.8, 1.1, 1), (8.6, -20.6, 1, 0)), keset("火の用心", "tomat", 9), lampu((-22, 0, 22), 7600, (1, .94, .86))


# ---------------------------------------------------------------- kantor pos
def kantorpos():
    mulai(60, "ubin", "krem", "merahpos", 10.5, 4.5)
    d = dinding()
    for x, t, m in ((-20.4, "郵便", "merahpos"), (-8, "貯金", "hijautoko"), (4.4, "荷物", "biru")):
        gantung(d, t, x, 8.2, 11, m)
    d.kotak("kayutua", 20.4, -.1, 4.2, 14.6, .2, 5), d.kotak("birupucat", 20.4, -.22, 4.35, 14.2, .06, 4.7)   # kirim ke luar negeri
    d.gumpal("hijautoko", 16.2, -.3, 5.3, .7, .6, .2, 8), d.gumpal("hijautoko", 18, -.3, 5.1, .5, .4, .2, 8), d.gumpal("hijautoko", 24.6, -.3, 6.4, .45, 1.6, .25, 8), d.gumpal("hijautoko", 25.2, -.3, 7.2, .3, .8, .2, 8)
    d.tabung("nasi", [(24, -.4, 6.6), (21.4, -.4, 7.2), (18.4, -.4, 5.8)], .08, 5), d.tabung("nasi", [(20.7, -.5, 7), (22.5, -.5, 7.25)], [.12, .26], 10), d.mesh("nasi", [(21.4, -.56, 7.1), (22, -.56, 7.2), (21.7, -.56, 7.9), (21.4, -.56, 7.8)], [(0, 1, 2, 3)])
    tik(d, "日本", 25.6, -.42, 5.4, .7), tik(d, "インドネシア", 17.4, -.42, 6.6, .62), d.kotak("biru", 20.4, -.3, 8.05, 14.2, .08, 1), tik(d, "国際郵便", 20.4, -.38, 8.55, .85, "nasi")
    d.selesai()
    g = R(-8, 13.4, 38, 2.8, "solid")   # rak paket di belakang loket
    for z in (0, 2.3, 4.6):
        g.kotak("logam", 0, 1.4, z, 38, 2.6, .16)
    for a in np.arange(-19, 19.5, 7.6):
        g.kotak("logam", a, 1.4, 0, .2, 2.6, 4.6)
    for j, z in enumerate((.16, 2.46)):
        for i in range(13):
            kardus(g, -17.4 + i * 2.9, 1.2, z, 1.5 + .28 * ((i * 3 + j) % 4), 1.7, 1.1 + .22 * ((i * 5 + j) % 4), ("kardus", "kardus", "nasi", "kayumuda")[(i + j) % 4])
    g.selesai()
    g = R(-8, 4, 37.4, 3.4)   # tiga loket
    g.kotak("nasi", 0, 1.7, 0, 37.4, 3.4, 3.4), g.kotak("kayumuda", 0, 1.7, 3.4, 37.8, 3.8, .25)
    for k, (t, m) in enumerate((("① 郵便・切手", "merahpos"), ("② 貯金", "hijautoko"), ("③ 荷物", "biru"))):
        a = (k - 1) * 12.4
        g.kotak(m, a, -.05, .7, 11.8, .14, 2), tik(g, t, a, -.14, 1.7, 1.25, "nasi"), monitor(g, a - 4, 1.9, 3.65), g.kotak("nasi", a - .4, .9, 3.65, 1.7, 1.1, .08)
    for a in (-18.5, -6.2, 6.2, 18.5):
        g.kotak("kacabening", a, 1.7, 3.65, .1, 3.2, 1.8), g.kotak("kayumuda", a, 1.7, 5.4, .24, 3.3, .14)
    for i in range(4):   # lembar perangko
        g.kotak(("sakura", "birupucat", "kuningcat", "hijautoko")[i], -10.2 + i * .85, 1, 3.66, .7, .9, .06)
    g.kotak("karet", 1.2, 1, 3.65, 1.5, 1, .12), g.tiang("emas", 1.2, 1, 3.77, .3, .1, n=14)
    g.kotak("logam", 15.4, 1.6, 3.65, 3.6, 2.4, .5), g.kotak("karet", 15.4, 1.6, 4.15, 3.2, 2, .1), kardus(g, 15.4, 1.7, 4.25, 2.2, 1.5, 1.3), g.kotak("nasi", 12.9, 1, 3.65, 1.3, .5, 1), g.kotak("neon2", 12.9, .72, 3.95, 1.1, .06, .5), tik(g, "2.0kg", 12.9, .66, 4.2, .34)
    g.selesai()
    for x in (17.4, 21.8):
        mesin(x, 12.6, "hijautoko", "ATM", 3.8, 6.4)
    g = R(24.6, 2, 3.6, 3.6)   # kotak pos bundar
    g.tiang("karet", 0, 1.8, 0, 1.6, .4, n=28), g.tiang("merahpos", 0, 1.8, .4, 1.4, 4.4, n=28), g.tiang("merahpos", 0, 1.8, 4.8, 1.65, .3, n=28), g.gumpal("merahpos", 0, 1.8, 5.1, 1.5, .5, 0, 14)
    g.kotak("merahpos", 0, .45, 3.7, 1.9, .4, .5), g.kotak("karet", 0, .22, 3.72, 1.5, .1, .26), g.kotak("nasi", 0, .38, 1.6, 1.6, .1, 1.6), tik(g, "郵便", 0, .3, 2.6, .62, "merahpos"), tik(g, "POST", 0, .3, 1.95, .48, "merahpos")
    g.selesai()
    g = konter(-3, -9.6, 11, "kayutua", "", d=3.4)   # meja tulis
    g.kotak("kayutua", 0, -.05, 1.2, 6, .12, 1.5), tik(g, "記入台", 0, -.14, 1.95, 1.05, "nasi"), g.kotak("kayumuda", 0, 2.8, 3.65, 9, .8, .8)
    for i in range(5):
        g.kotak(("nasi", "sakura", "birupucat", "nasi", "krem")[i], -3.6 + i * 1.8, 2.35, 3.95, 1.3, .1, .9)
    for a in (-3, .6):
        g.kotak("nasi", a, 1, 3.66, 1.8, 1.2, .05), g.tabung("biru", [(a + 1.2, .6, 3.72), (a + 1.6, 1.4, 3.72)], .07, 5)
    g.tiang("kuningcat", 4.2, 1.2, 3.65, .32, .9, n=12), g.tiang("tomat", 4.2, 1.2, 4.55, .2, .3, n=10)
    g.selesai()
    g = R(-20.4, -9.6, 15, 3)   # kartu pos dan kartu tahun baru
    g.kotak("kayumuda", 0, 1.5, 0, 15, 3, 1), g.kotak("kayumuda", 0, 2.6, 1, 15, .3, 5), g.kotak("merahpos", 0, 2.3, 5.4, 15, .4, 1.5), tik(g, "年賀状・はがき", 0, 2.04, 6.15, 1.1, "nasi")
    for j, z in enumerate((1.1, 3.2)):
        g.kotak("kayumuda", 0, 1.1 + j * .8, z - .1, 14.6, 1, .1)
        for i in range(8):
            a, q = -6.4 + i * 1.83, 1 + j * .8
            g.kotak("nasi", a, q, z, 1.4, .1, 1.9)
            c = (i + j * 3) % 5
            if c == 0:
                kota.cakram(g, "tomat", a, q - .06, z + 1.25, .38, .03, 18), tik(g, "賀正", a, q - .1, z + .45, .5)
            elif c == 1:
                g.mesh("biru", [(a - .6, q - .08, z + .2), (a + .6, q - .08, z + .2), (a + .14, q - .08, z + 1.2), (a - .14, q - .08, z + 1.2)], [(0, 1, 2, 3)]), g.mesh("nasi", [(a - .28, q - .1, z + .86), (a + .28, q - .1, z + .86), (a + .14, q - .1, z + 1.21), (a - .14, q - .1, z + 1.21)], [(0, 1, 2, 3)]), kota.cakram(g, "tomat", a + .36, q - .06, z + 1.5, .18, .03, 12)
            elif c == 2:
                g.kotak("sakura", a, q - .07, z + .1, 1.2, .03, 1.7), g.gumpal("nasi", a, q - .1, z + .7, .32, 1, 0, 8), g.gumpal("nasi", a, q - .1, z + 1.15, .22, 1, 0, 8)
            elif c == 3:
                g.kotak("tomat", a, q - .07, z + .1, 1.2, .03, 1.7), tik(g, "迎春", a, q - .11, z + .95, .52, "emas")
            else:
                g.kotak("birupucat", a, q - .07, z + .1, 1.2, .03, 1.7), g.gumpal("daun", a, q - .1, z + .7, .36, .9, .1, 8), g.gumpal("kuningcat", a + .3, q - .1, z + 1.4, .18, 1, 0, 8)
    g.selesai()
    g = R(-20.4, -18.4, 15, 3.6)   # kardus aneka ukuran
    g.kotak("kayumuda", 0, 1.8, 0, 15, 3.6, .4), g.kotak("biru", 0, -.05, .02, 9, .1, .9), tik(g, "箱・荷造り用品", 0, -.12, .48, .72, "nasi")
    for a, w_, h_, t in ((-5.6, 2.2, 1.6, "60"), (-2.4, 3, 2.1, "80"), (1.7, 3.8, 2.7, "100")):
        kardus(g, a, 2, .4, w_, 2.4, h_), tik(g, t, a - w_ * .24, .78, .4 + h_ * .55, .72, "tomat")
    for i in range(3):
        g.tabung("krem", [(5 + i * .1, 1.4, .8 + i * .5), (5 + i * .1, 2.2, .8 + i * .5)], .56, 18), g.tabung("kardus", [(5 + i * .1, 1.36, .8 + i * .5), (5 + i * .1, 2.24, .8 + i * .5)], .3, 14)
    g.tiang("nasi", 6.7, 1.8, .4, .5, 2.6, n=16)
    g.selesai()
    g = papan(19.6, -9, 13, 6.6, "merahpos", "切手", 1.25)   # perangko
    for i in range(10):
        a, z = -4.7 + (i % 5) * 2.35, 1.75 + (1 - i // 5) * 1.85
        m = ("sakura", "birupucat", "kuningcat", "mint", "fuji", "jingga", "birupucat", "nasi", "sakura", "kuningcat")[i]
        g.kotak("krem", a, .34, z - .1, 1.9, .05, 1.6), g.kotak(m, a, .3, z, 1.65, .05, 1.4)
        if i % 5 == 0:
            for k in range(5):
                g.gumpal("magenta", a + math.cos(k * 1.256) * .28, .24, z + .8 + math.sin(k * 1.256) * .28, .19, 1, 0, 6)
        elif i % 5 == 1:
            g.mesh("biru", [(a - .7, .25, z + .1), (a + .7, .25, z + .1), (a, .25, z + 1.1)], [(0, 1, 2)]), g.mesh("nasi", [(a - .22, .23, z + .8), (a + .22, .23, z + .8), (a, .23, z + 1.1)], [(0, 1, 2)])
        elif i % 5 == 2:
            g.gumpal("tomat", a, .24, z + .75, .44, 1, 0, 10)
        elif i % 5 == 3:
            g.gumpal("nasi", a, .24, z + .5, .36, .9, 0, 10), g.gumpal("nasi", a, .24, z + .95, .25, 1, 0, 10)
        else:
            g.kotak("tomat", a, .26, z + .95, 1.2, .04, .16), g.kotak("tomat", a - .35, .26, z + .15, .14, .04, .9), g.kotak("tomat", a + .35, .26, z + .15, .14, .04, .9)
        tik(g, ("85", "110")[i % 2], a + .5, .22, z + .22, .3)
    g.selesai()
    kota.SKALA = r.K   # sepeda pos seukuran ruangan
    kota.sepeda(*P(18.6, -18), "merahpos")
    kota.SKALA = 1.0
    hias((27.4, -20.8, 1.1, 0), (9.4, -20.4, 1, 1), (27.4, 12.6, 1.1, 0)), tempat_sampah(6.2, -9.4), keset("郵便局", "merahpos", 8), lampu((-18, 0, 18), 7000, (1, .93, .82))


# ---------------------------------------------------------------- kantor kelurahan
def kuyakusho():
    mulai(68, "ubin", "putih", "biru", 11, 5)
    LOKET = (("① 転入・転出", "biru"), ("② マイナンバー", "jingga"), ("③ 健康保険", "hijautoko"), ("④ 年金", "magenta"))
    d = dinding()
    gantung(d, "シロセ区役所", 0, 9, 18, "biru")
    for k, (t, m) in enumerate((("住民", "biru"), ("カード", "jingga"), ("保険", "hijautoko"), ("年金", "magenta"))):
        x = -26.6 + k * 11
        d.kotak(m, x, -.2, 6.4, 7, .3, 1.7), tik(d, t, x, -.42, 7.25, 1.2, "nasi")
    kota.cakram(d, "karet", 13.6, -.1, 8, 1, .1, 24), kota.cakram(d, "nasi", 13.6, -.2, 8, .84, .05, 24), d.kotak("hitam", 13.6, -.3, 7.98, .08, .05, .6), d.kotak("hitam", 13.8, -.3, 7.95, .45, .05, .08)
    d.selesai()
    for k in range(3):   # meja pegawai
        g = R(-26.6 + k * 11, 12, 8.4, 3, "solid")
        g.kotak("abu", 0, 1.5, 0, 8.4, 3, 2.6), monitor(g, -2.2, 1.6, 2.6), r.tumpukan(g, 1.4, 1.5, 2.6, 5), buku(g, 3.1, 1.8, 2.6, 1.8, 1.3)
        g.selesai()
    g = R(-10.1, 3.4, 44, 3.6)   # loket panjang
    g.kotak("nasi", 0, 1.8, 0, 44, 3.6, 3.3), g.kotak("kayumuda", 0, 1.8, 3.3, 44.4, 4, .25)
    for k, (t, m) in enumerate(LOKET):
        a = (k - 1.5) * 11
        g.kotak(m, a, -.05, .7, 10.4, .14, 1.9), tik(g, t, a, -.14, 1.65, 1.15, "nasi"), monitor(g, a + 3.2, 2, 3.55), g.kotak("nasi", a - .8, 1, 3.55, 1.5, 1.1, .08), g.tabung("biru", [(a + .4, .7, 3.66), (a + .7, 1.4, 3.66)], .06, 5)
        g.kotak("karet", a - 3.8, 1, 3.55, 1.9, .5, 1.1), tik(g, str(41 + k * 7), a - 3.8, .72, 4.1, .8, "neon3")
    for a in (-11, 0, 11):
        g.kotak("mint", a, 1.8, 3.55, .16, 3.4, 1.7)
    g.kotak("nasi", 21.9, 5.6, 0, .3, 4, 3.3)
    g.selesai()
    g = R(20.4, 9, 9.4, 5)   # bilik pas foto
    g.kotak("nasi", 0, 2.5, 0, 9.4, 5, 7), g.kotak("biru", 0, 2.5, 7, 9.6, 5.2, 1.5), g.tulis("証明写真", 0, -.14, 7.75, 1.15, "nasi"), g.kotak("karet", 1.9, -.03, .4, 5, .08, 6.2), g.kotak("logam", 1.9, -.1, 6.4, 5, .12, .14)
    for k in range(6):
        g.kotak(kain("#2f67a8"), .1 + k * .55, -.12 - .1 * (k % 2), 2, .56, .14, 4.4)
    g.tiang("tomat", 3.4, -.1, 1.9, .7, .25, n=18), g.tiang("logam", 3.4, -.1, .4, .12, 1.5), g.kotak("birupucat", -2.7, -.04, 2.2, 3, .08, 4), g.gumpal("salem", -2.7, -.12, 4.9, .6, 1.1, 0, 12), g.gumpal("karet", -2.7, -.1, 5.3, .62, .7, .05, 12), g.gumpal("biru", -2.7, -.1, 3.1, 1, .85, 0, 12), g.kotak("karet", -2.7, -.1, 1.2, 1.4, .1, .5)
    g.selesai()
    mesin(29.6, 11.6, "hijautoko", "証明書", 4, 6.4)
    mesin(13.2, -4.4, "biru", "番号札", 3.4, 5.6)
    bangku(-9.4, -7, 5, "biru", "birupucat"), bangku(-9.4, -15, 5, "biru", "birupucat")
    g = konter(24, -5, 15, "kayutua", "", d=3.6)   # meja mengisi formulir
    g.kotak("biru", 0, -.05, 1.1, 8, .12, 1.6), tik(g, "記入台", 0, -.14, 1.9, 1.15, "nasi"), g.kotak("kayumuda", 0, 3, 3.65, 13, .8, 1)
    for i in range(6):
        m = ("sakura", "birupucat", "nasi", "kuningcat", "mint", "krem")[i]
        g.kotak(m, -5.4 + i * 2.15, 2.5, 3.9, 1.5, .12, 1.7), g.kotak("nasi", -5.4 + i * 2.15, 2.42, 4.2, 1.2, .04, .5)
    for a in (-4.4, 0, 4.4):
        g.kotak("nasi", a, 1, 3.66, 1.7, 1.2, .05), g.tabung("karet", [(a + 1.2, .6, 3.72), (a + 1.5, 1.4, 3.72)], .07, 5)
    g.selesai()
    g = papan(-26.6, -15, 12, 7, "hijautoko", "ごみの分け方", 1.15)   # cara memilah sampah
    for i, (t, m) in enumerate((("燃える", "tomat"), ("プラ", "jingga"), ("缶・びん", "biru"), ("紙", "hijautoko"))):
        a = -4.2 + i * 2.8
        g.kotak(m, a, .34, 1.6, 2.5, .06, .9), tik(g, t, a, .28, 2.05, .6, "nasi"), g.kotak(m, a, .3, 2.9, 1.3, .3, 1.4), g.kotak("karet", a, .28, 4.3, 1.5, .36, .2), g.kotak("nasi", a, .12, 3.3, .7, .04, .5)
    g.selesai()
    g = R(23, -17.4, 13, 3)   # brosur berbagai bahasa
    g.kotak("kayumuda", 0, 1.5, 0, 13, 3, .8), g.kotak("kayumuda", 0, 2.6, .8, 13, .3, 4.6)
    for j, z in enumerate((.9, 2.7)):
        g.kotak("logam", 0, 1 + j * .8, z - .1, 12.6, 1, .1)
        for i in range(8):
            m, a, q = WARNA[(i * 3 + j * 2) % 8], -5.5 + i * 1.57, .9 + j * .8
            g.kotak(m, a, q, z, 1.2, .16, 1.6), g.kotak("nasi", a, q - .1, z + .9, .9, .04, .4), g.kotak("nasi", a, q - .1, z + .25, .9, .04, .1), g.kotak("nasi", a, q - .1, z + .45, .9, .04, .1)
    g.kotak("biru", 0, 2.3, 4.9, 13, .4, 1.4), tik(g, "外国語の案内", 0, 2.04, 5.6, 1.05, "nasi")
    g.selesai()
    g = lapis()
    for k in range(5):
        g.kotak("kuningcat", 0, -18 + k * 1.9, 0, 1.1, 1.7, .06)
    g.kotak("kuningcat", 0, -8.4, 0, 1.6, 1.6, .06), garis(g, "biru", [(1.6, -8.4), (1.6, 1.4), (-26.6, 1.4)])
    g.selesai()
    hias((-31.6, -20.8, 1.1, 1), (31.4, -20.8, 1.2, 0), (13.6, 14, 1.2, 0)), tempat_sampah(9.6, -20.2), keset("ようこそ", "biru", 9), lampu((-23, 0, 23), 8600, (1, .96, .9))


# ---------------------------------------------------------------- agen kamar sewa
def denah(d, x, z, jenis, harga, m):
    """lembar info kamar: denah kecil, tipe, harga sewa"""
    d.kotak("nasi", x, -.1, z, 5.4, .08, 4.8), d.kotak(m, x, -.17, z + 4.05, 5.4, .05, .75), tik(d, jenis, x, -.22, z + 4.42, .7, "nasi")
    for a, q, w, h, c in ((-.9, 1.4, 2.6, 2.4, "krem"), (1.25, 2.5, 1.6, 1.3, "birupucat"), (1.25, 1.4, 1.6, 1, "sakura")):   # kamar, kamar mandi, dapur
        d.kotak("hitam", x + a, -.17, z + q, w + .16, .04, h + .1), d.kotak(c, x + a, -.21, z + q + .06, w, .04, h - .02)
    d.kotak("kayumuda", x - 1.5, -.26, z + 2.4, .9, .04, 1.1)
    tik(d, harga, x, -.22, z + .7, .95, "tomat")


def fudousan():
    mulai(56, "kayu", "krem", "hijautoko", 10.5, 4.5)
    d = dinding()
    gantung(d, "シロセ不動産", -13.6, 8.7, 20, "hijautoko")
    for i, (j, h, m) in enumerate((("ワンルーム", "5.8万円", "biru"), ("1K", "6.5万円", "jingga"), ("1DK", "8.2万円", "hijautoko"), ("2LDK", "14万円", "magenta"))):
        denah(d, -22.9 + i * 6.2, 3.5, j, h, m)
    d.kotak("kayutua", 9.6, -.1, 3.4, 14, .2, 5.2), d.kotak("krem", 9.6, -.22, 3.6, 13.5, .06, 4.8)   # peta sekitar stasiun
    for q in (4.6, 6.2):
        d.kotak("nasi", 9.6, -.3, q, 13.3, .04, .3)
    for a in (5.4, 9, 13.4):
        d.kotak("nasi", a, -.3, 3.7, .3, .04, 4.4)
    d.kotak("karet", 9.6, -.34, 7.5, 13.3, .04, .16)
    for a in np.arange(3.4, 16, .8):
        d.kotak("karet", a, -.34, 7.4, .12, .04, .36)
    d.kotak("tomat", 9, -.38, 7.2, 1.7, .06, .75), tik(d, "駅", 9, -.46, 7.58, .62, "nasi"), d.kotak("daun", 11.2, -.3, 5, 2.6, .04, .9)
    for a, z in ((4.2, 5.5), (7.2, 5.4), (12, 6.8), (14.8, 5.4), (7.4, 4)):
        d.gumpal("jingga", a, -.42, z, .24, 1, 0, 8)
    gantung(d, "駅まで徒歩5分", 9.6, 8.7, 11, "jingga")
    d.kotak("kayutua", 22.4, -.1, 3.8, 7.6, .3, 4.6), d.kotak("mint", 22.4, -.28, 4, 7.2, .06, 4.2), tik(d, "鍵", 22.4, -.34, 7.6, .8, "nasi")   # papan kunci
    for i in range(15):
        a, z = 19.8 + (i % 5) * 1.3, 6.5 - (i // 5) * 1
        if i not in (3, 11):
            d.gumpal("emas", a, -.42, z, .2, 1, 0, 8), d.kotak("emas", a, -.42, z - .62, .1, .06, .5), d.kotak(WARNA[i % 8], a + .22, -.44, z - .3, .26, .05, .4)
    d.selesai()
    g = R(-16.4, 3, 13, 6)   # maket apartemen
    g.kotak("kayutua", 0, 3, 0, 12, 5, 1.8), g.kotak("kayumuda", 0, 3, 1.8, 13, 6, .3), g.kotak("daunm", 0, 3, 2.1, 12.4, 5.4, .12), g.kotak("abu", 0, 1, 2.22, 12.4, 1, .03)
    for a, w, n, m in ((-3.6, 4.2, 3, "krem"), (2.8, 5, 2, "salem")):
        g.kotak(m, a, 3.9, 2.2, w, 2.6, n * 1.3)
        g.kotak("genterabu", a, 3.9, 2.2 + n * 1.3, w + .4, 3, .25)
        for z in range(n):
            g.kotak("nasi", a, 2.5, 2.2 + z * 1.3, w, .5, .14), g.kotak("logam", a, 2.28, 2.34 + z * 1.3, w, .05, .3)
            for k in range(int(w / 1.3)):
                q = a - w / 2 + (k + .5) * w / int(w / 1.3)
                g.kotak("terang" if (k + z) % 2 else "kacakota", q, 2.56, 2.6 + z * 1.3, .7, .08, .75)
    for a, q in ((-.4, 4.6), (5.8, 2.2), (-5.9, 2.4), (-.2, 2.6)):
        g.tiang("batang", a, q, 2.2, .08, .5), g.gumpal("daun", a, q, 3, .45, 1, .15, 8)
    g.kotak("tomat", -1.6, 1, 2.26, .9, .45, .3), g.kotak("nasi", 0, .46, .4, 7, .1, 1), tik(g, "アパートの模型", 0, .38, .9, .8, "hijautoko")
    g.selesai()
    g = konter(13, 0, 20, "hijautoko", "お部屋探し・ご相談", d=3.6)   # meja konsultasi
    monitor(g, -6.4, 2.2, 3.65), monitor(g, 5.4, 2.2, 3.65), g.kotak("nasi", -2.6, 1, 3.65, 2.2, 1.4, .05), g.kotak("nasi", 1.8, 1, 3.65, 2.2, 1.4, .05), tik(g, "ご案内", 8.4, .5, 4.2, .4), g.kotak("krem", 8.4, 1, 3.65, 1.7, .8, .9), telepon(g, -9, 1.6, 3.65)
    g.selesai()
    for x in (7, 11, 15, 19):   # kursi tamu, menghadap petugas
        g = R(x, -4.4, 2.4, 2.2)
        g.kotak("jingga", 0, 1.1, 1.5, 2.3, 2, .35), g.kotak("jingga", 0, .2, 1.85, 2.3, .28, 1.5)
        for p in (-.9, .9):
            for q in (.25, 1.95):
                g.kotak("kayutua", p, q, 0, .18, .18, 1.5)
        g.selesai()
    g = papan(-3.4, -5, 9, 7.4, "jingga", "はじめに払うお金", 1)   # biaya awal
    for i, (t, h) in enumerate((("敷金", "1か月"), ("礼金", "1か月"), ("仲介手数料", "1か月"), ("保証会社", "50%"))):
        z = 5.15 - i * 1
        g.kotak("krem" if i % 2 else "birupucat", 0, .34, z - .45, 8.3, .05, .9), tik(g, t, -1.7, .28, z, .74), tik(g, h, 2.6, .28, z, .7, "tomat")
    g.selesai()
    g = R(-19, -9.6, 12, 3.6)   # sofa
    g.kotak(kain("#4fae9d"), 0, 1.6, .6, 11, 3, 1.1), g.kotak(kain("#4fae9d"), 0, 3.2, .6, 11, .8, 3.2)
    for s in (-1, 1):
        g.kotak(kain("#3d9484"), s * 5.7, 1.8, .4, 1, 3.4, 2.2), g.kotak(kain("#f0b83a" if s < 0 else "#ee8a36"), s * 3.8, 2.3, 1.7, 1.7, .6, 1.5, ry=.12 * s)
    g.selesai()
    g = R(-19, -15.4, 8, 3)   # meja rendah: melihat kamar lewat tablet
    g.kotak("kayumuda", 0, 1.5, 1.4, 8, 3, .25), g.kotak("kayutua", 0, 1.5, 0, 6, .4, 1.4), g.kotak("karet", -1.6, 1.5, 1.65, 2.8, 1.9, .14), g.kotak("layar", -1.6, 1.5, 1.79, 2.5, 1.6, .03), g.kotak("kayumuda", -1.6, 1.3, 1.82, 1.2, .5, .02), g.kotak("nasi", -2, 1.8, 1.82, .6, .5, .02)
    g.kotak("nasi", 1.4, 1.5, 1.65, 1.4, 1.9, .05), g.kotak("jingga", 1.4, 2.1, 1.7, 1.2, .4, .02)
    for a in (3, 3.5):
        g.tiang("nasi", a, 1 + (a - 3) * 1.6, 1.65, .3, .55, .36, 12)
    g.selesai()
    g = R(19.6, -14.4, 11, 4)   # meja kontrak
    g.kotak("kayutua", 0, 2, 2.6, 11, 4, .3)
    for a in (-5, 5):
        g.kotak("kayutua", a, 2, 0, .4, 3.6, 2.6)
    g.kotak("nasi", 0, .05, 1.3, 6, .1, 1.3), tik(g, "契約", 0, -.03, 1.95, 1.05, "hijautoko")
    g.kotak("nasi", -2, 1.9, 2.9, 2.2, 2.6, .06), g.kotak("nasi", .6, 1.9, 2.9, 2.2, 2.6, .06)
    for a in (-2, .6):
        for k in range(4):
            g.kotak("abu", a, 1.3 + k * .4, 2.97, 1.6, .07, .01)
    g.tiang("tomat", 3, 1.5, 2.9, .5, .2, n=18), g.tiang("kayutua", 4, 1.7, 2.9, .2, 1, n=10), g.gumpal("emas", 3.2, 2.9, 3, .24, .5, 0, 8), g.kotak("emas", 3.8, 2.9, 2.92, 1, .14, .08), g.tabung("karet", [(-3.6, 1, 2.98), (-3.3, 2.6, 2.98)], .08, 5)
    g.selesai()
    g = papan(8.4, -17.6, 5.4, 5.4, "tomat", "空室あり", .95)   # papan kamar kosong
    g.kotak("biru", 0, .32, 1.8, 2.6, .06, 1.6), g.mesh("tomat", [(-1.7, .28, 3.2), (1.7, .28, 3.2), (0, .28, 3.85)], [(0, 1, 2)]), g.kotak("terang", -.6, .26, 2.3, .6, .05, .6), g.kotak("kayutua", .6, .26, 1.8, .6, .05, 1)
    g.selesai()
    hias((-25.6, -20.6, 1.2, 0), (25.4, -20.6, 1.2, 1), (25.4, 6, 1.1, 0), (1, 13.8, 1.1, 1)), tempat_sampah(-8.6, -17), keset("いらっしゃいませ", "hijautoko", 8.8), lampu((-17, 0, 17), 6200, (1, .87, .68))


SEMUA = {f.__name__: f for f in (rumahsakit, pemadam, kantorpos, kuyakusho, fudousan)}
