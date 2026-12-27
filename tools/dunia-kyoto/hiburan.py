"""Bagian dalam empat sekolah umum (TK, SD, SMP, SMA) dan dua tempat hiburan malam (pachinko, klub).
Satuan dan alatnya sama dengan dalam.py dan kelas.py (x -w/2..w/2, y -24 = depan .. 17 = dinding belakang). Semua merek rekaan."""
import math

import numpy as np

import dalam
import kelas
import rakit
import ruang as r
import sendagi as kota
from dalam import dinding, kasir, lampu, rak
from kelas import jam, jendela, papan_tulis
from rakit import bahan, kain, rng
from ruang import P, R, WARNA, apar, barisan, bendera, boneka, buku, cahaya, cangkang, papan_nama, tanam, tas, tempat_sampah, tumpukan


def cat(lantai, tirai, jenis="lantaikayu"):
    """bahan yang sudah ada tidak ditimpa, jadi warna lantai dan tirai cukup dipesan sebelum cangkang"""
    for n, w in zip(("ubinputih", "ubinabu", "ubinhangat") if jenis == "ubin" else ("lantaikayu", "lantaikayu2", "lantaikayu3", "lantaikayu4"), lantai):
        bahan(n, w, .28, .12, .8)
    bahan("kain#f4e3bd", tirai, .95, .08, .8)


def plakat(d, x, z, w, h, m, baris, y=-.12, bingkai=None):
    """papan rata di dinding; baris = [(teks, ukuran, warna)] dibagi rata dari atas"""
    if bingkai:
        d.kotak(bingkai, x, y + .06, z - .2, w + .4, .08, h + .4)
    d.kotak(m, x, y, z, w, .1, h)
    t = h / len(baris)
    for i, (teks, u, c) in enumerate(baris):
        d.tulis(teks, x, y - .1, z + h - t * (i + .5), min(u, w * .92 / len(teks)), c, tebal=.01)


def lantai():
    return rakit.G(*P(0, 0), 0, r.K, "lantai")


def bintang(d, m, x, y, z, s, n=5):
    t = [(x + math.sin(k * math.pi / n) * s * (1 if k % 2 == 0 else .45), y, z + math.cos(k * math.pi / n) * s * (1 if k % 2 == 0 else .45)) for k in range(2 * n)]
    d.mesh(m, t, [tuple(range(2 * n))])


def standing(x, y, m, baris, w=4.6, h=4.4):
    """papan berdiri di lantai"""
    g = R(x, y, w, 1.2)
    for a in (-w / 2 + .4, w / 2 - .4):
        g.kotak("logam", a, .5, 0, .2, 1, .8)
    plakat(g, 0, .5, w, h, m, baris, .3, "logam")
    g.selesai()


# ---------------------------------------------------------------- TK
def bangau(g, x, y, z, m, s=1):
    """bangau kertas (origami)"""
    v = lambda *t: [(x + a * s, y + b * s, z + c * s) for a, b, c in t]
    g.mesh(m, v((-.35, 0, .3), (0, -.25, .3), (.35, 0, .3), (0, .25, .3), (0, 0, 0)), [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)])
    for q in (-1, 1):
        g.mesh(m, v((-.28, 0, .3), (.28, 0, .3), (0, q * .8, .95)), [(0, 1, 2)])
        g.mesh(m, v((q * .2, -.1, .3), (q * .2, .1, .3), (q * .85, 0, 1)), [(0, 1, 2)])
    g.mesh(m, v((-.85, 0, 1), (-.7, 0, .86), (-1.15, 0, .8)), [(0, 1, 2)])


def kursi_kecil(g, x, y, m, balik=False):
    g.kotak(m, x, y, 1, 1.5, 1.3, .22), g.kotak(m, x, y + (.6 if balik else -.6), 1.2, 1.5, .18, 1.1)
    for a in (-.6, .6):
        for q in (-.5, .5):
            g.kotak("kayumuda", x + a, y + q, 0, .16, .16, 1)


def tk():
    kelas.bahan_kelas()
    cat(("#e6c795", "#ddbb86", "#ecd0a2", "#d5b07a"), "#f9b9cb")
    bahan("mint", "#cfeeda", .85, .05)
    cangkang(54, -24, 17, 10.5, "kayu", "mint", "jingga", 4, "kampus")
    d = dinding()
    for i, m in enumerate(("tomat", "jingga", "kuningcat", "hijautoko", "biru", "fuji")):   # pelangi
        d.tabung(m, [(math.cos(t) * (6.6 - i * .5), -.25, 4.2 + math.sin(t) * (5.2 - i * .5)) for t in np.linspace(0, math.pi, 25)], .27, 8)
    d.tulis("ひよこぐみ", 0, -.5, 5.2, 1.25, "tomat")
    for a in (-6.2, 6.2):
        for p, q in ((-.9, 0), (0, .4), (.9, 0)):
            d.gumpal("nasi", a + p, -.3, 4.5 + q, .85, .8, .05, 10)
    d.kotak("nasi", -13.6, -.1, 4.7, 10, .1, 4.6)   # tabel hiragana
    for i, t in enumerate(("あいうえお", "かきくけこ", "さしすせそ")):
        for k, h in enumerate(t):
            d.kotak(("sakura", "kuningcat", "birulangit")[i], -17.6 + k * 2, -.18, 7.85 - i * 1.45, 1.75, .06, 1.25), d.tulis(h, -17.6 + k * 2, -.24, 8.48 - i * 1.45, 1, "hitam", tebal=.01)
    d.tabung("nasi", [(8.4, -.3, 9.1), (13.6, -.3, 8.7), (18.8, -.3, 9.1)], .06, 5)   # gambar anak dijemur
    for i in range(4):
        a, m = 9.8 + i * 2.6, ("birulangit", "nasi", "sakura", "kuningcat")[i]
        d.kotak(m, a, -.35, 6, 2.1, .06, 2.8), d.kotak("tomat", a, -.42, 8.6, .25, .12, .45)
        if i == 0:
            kota.cakram(d, "kuningcat", a, -.42, 7.8, .5, .05, 16), d.kotak("daun", a, -.42, 6.1, 1.9, .05, .5)
        elif i == 1:
            d.kotak("salem", a, -.42, 6.4, 1.1, .05, .9), d.mesh("tomat", [(a - .8, -.46, 7.3), (a + .8, -.46, 7.3), (a, -.46, 8.1)], [(0, 1, 2)])
        elif i == 2:
            kota.cakram(d, "nasi", a, -.42, 7.2, .7, .05, 16), kota.cakram(d, "hitam", a - .25, -.5, 7.3, .1, .05, 8), kota.cakram(d, "hitam", a + .25, -.5, 7.3, .1, .05, 8)
        else:
            bintang(d, "tomat", a, -.45, 7.3, .8)
    jendela(d, -23.2, 6), jendela(d, 23.2, 6)
    d.selesai()
    g = R(-14, 13, 14.4, 2.4)   # rak tas dan topi bernama
    g.kotak("kayumuda", 0, 2.2, 0, 14.4, .25, 4)
    for z in (0, 2, 3.9):
        g.kotak("kayumuda", 0, 1.2, z, 14.4, 2.4, .18)
    for i in range(7):
        g.kotak("kayumuda", -7.1 + i * 2.37, 1.2, 0, .18, 2.4, 4)
    for i, n in enumerate(("ゆい", "はると", "ひな", "そうた", "めい", "りく")):
        a = -5.93 + i * 2.37
        tas(g, a, 1.1, .16, "kuningcat", .74), g.gumpal(("sakura", "biru", "jingga", "hijautoko", "tomat", "fuji")[i], a, 1, 2.5, .72, .7, 0, 10), g.tiang(("sakura", "biru", "jingga", "hijautoko", "tomat", "fuji")[i], a, .9, 2.2, .95, .1, n=16)
        g.kotak("nasi", a, -.05, 1.86, 1.7, .08, .5), g.tulis(n, a, -.12, 2.11, .44, "hitam", tebal=.01)
    for i in range(3):
        bangau(g, -4 + i * 4, 1.2, 4.1, ("tomat", "biru", "kuningcat")[i], 1.1)
    g.selesai()
    g = R(0, 10.6, 7.4, 2.6)   # meja guru
    g.kotak("nasi", 0, 1.3, 0, 7, 2.4, 2.8), g.kotak("jingga", 0, 1.3, 2.8, 7.4, 2.8, .25), g.tulis("うけつけ", 0, 0, 1.5, 1.15, "tomat")
    g.kotak("biru", -2.2, 1.3, 3.05, 1.6, 1.2, .2), g.tiang("sakura", 2.6, 1.4, 3.05, .35, .8, n=12), g.gumpal("tomat", 2.6, 1.4, 4.1, .4, .8, .2, 7)
    g.selesai()
    g = R(12.4, 12.4, 7.4, 3)   # piano tegak
    g.kotak("kayutua", 0, 2, 0, 7.4, 1.9, 4.7), g.kotak("kayutua", 0, .7, 1.9, 7.4, 1.5, .35), g.kotak("nasi", 0, .5, 2.25, 6.8, .95, .14)
    for k in range(21):
        if k % 7 not in (2, 6):
            g.kotak("hitam", -3.1 + k * .32, .72, 2.38, .16, .55, .1)
    for a in (-3.45, 3.45):
        g.kotak("kayutua", a, .5, 0, .35, 1, 2)
    g.kotak("nasi", 0, .9, 3, 2.6, .08, 1.3), g.kotak("emas", 0, .98, 2.9, 3, .3, .1), g.tulis("ドレミ", 0, .82, 3.7, .6, "biru", tebal=.01), boneka(g, 2.6, 2, 4.7, "jingga", .55)
    g.selesai()
    g = R(12.4, 9.6, 2.6, 1.5)
    g.kotak("tomat", 0, .75, 1.4, 2.6, 1.5, .4)
    for a in (-1, 1):
        g.kotak("kayutua", a, .75, 0, .25, 1.1, 1.4)
    g.selesai()
    g = R(21.6, 12.6, 7, 2.8)   # wastafel rendah
    g.kotak("birulangit", 0, 1.4, 0, 7, 2.8, 2.1), g.kotak("nasi", 0, 1.4, 2.1, 7.2, 2.9, .3), g.kotak("airjernih", 0, 1.1, 2.36, 6, 1.7, .08), g.tulis("てあらい", 0, -.08, 1.15, 1, "biru")
    for i in range(3):
        g.tabung("logam", [(-2 + i * 2, 2.4, 2.4), (-2 + i * 2, 2.4, 3.5), (-2 + i * 2, 1.6, 3.5), (-2 + i * 2, 1.6, 3.2)], .11, 6), g.tiang(WARNA[i * 2], -1 + i * 2, 2.4, 2.4, .26, .6, .3, 10)
    g.selesai()
    for x, y, m, c in ((-19, 2.4, "kuningcat", "tomat"), (-9.4, 2.4, "sakura", "hijautoko"), (-19, -8.6, "birulangit", "jingga"), (-9.4, -8.6, "hijautoko", "kuningcat")):   # meja rendah
        g = R(x, y, 7, 6.6)
        kursi_kecil(g, -1.5, .8, c), kursi_kecil(g, 1.5, .8, c), kursi_kecil(g, -1.5, 5.9, c, True), kursi_kecil(g, 1.5, 5.9, c, True)
        g.tiang(m, 0, 3.4, 1.75, 2.9, .25, n=28), g.tiang("nasi", 0, 3.4, 1.7, 2.75, .1, n=28)
        for a in (-1.5, 1.5):
            for q in (2.2, 4.6):
                g.tiang("kayumuda", a, q, 0, .14, 1.75)
        for i, (a, q) in enumerate(((-1.5, 2.7), (.3, 2.3), (1.7, 3.2), (-.6, 4.4))):
            g.kotak(WARNA[(i * 3 + int(abs(x))) % 8], a, q, 2, .95, .95, .04, rot=i * .5)
        bangau(g, -.2, 3.5, 2.02, "tomat" if m != "sakura" else "biru", .95), bangau(g, 1.2, 4.4, 2.02, "nasi", .8)
        for k in range(3):
            g.tabung(WARNA[k * 2], [(-2 + k * .25, 3.6, 2.07), (-1.8 + k * .25, 4.2, 2.07)], .07, 5)
        g.selesai()
    g = lantai()   # matras puzzle
    for i in range(6):
        for j in range(4):
            g.kotak(("sakura", "kuningcat", "birulangit", "mint")[(i + j * 2) % 4], 8.4 + i * 3.05, -11 + j * 3.05, 0, 2.95, 2.95, .16)
            if j == 0 and i < 5:
                g.tulis("あそぼうね"[i], 8.4 + i * 3.05, -11 + j * 3.05, .18, 1.7, "nasi", 0, .01)
    g.selesai()
    g = R(21, -5.2, 6.4, 4.4)   # perosotan kecil
    g.kotak("tomat", 1.9, 2.2, 0, 2.4, 2.6, 3), g.kotak("kuningcat", 1.9, 2.2, 3, 2.6, 2.8, .2)
    for q in (1, 3.4):
        g.mesh("kuningcat", [(.8, q, 3.2), (-3, q, .2), (-3, q, .8), (.8, q, 3.9)], [(0, 1, 2, 3)]), g.tabung("biru", [(.8, q, 3.4), (.8, q, 5), (3, q, 5), (3, q, 3.2)], .13, 6)
    g.mesh("biru", [(.8, 1, 3.2), (.8, 3.4, 3.2), (-3, 3.4, .3), (-3, 1, .3)], [(0, 1, 2, 3)]), g.tulis("すべりだい", 1.9, .84, 1.6, .46, "nasi")
    g.selesai()
    g = R(11, -4, 5.6, 2.4)   # istana balok
    for a, z, m, l in ((-2, 0, "biru", 1.4), (-.5, 0, "tomat", 1.4), (1, 0, "kuningcat", 1.4), (2.5, 0, "hijautoko", 1.4), (-1.25, 1.4, "kuningcat", 1.4), (1.75, 1.4, "tomat", 1.4), (.25, 1.4, "sakura", 1.4)):
        g.kotak(m, a, 1.2, z, l, 1.4, 1.38)
    for a, m in ((-1.25, "tomat"), (1.75, "biru")):
        g.tiang(m, a, 1.2, 2.8, .85, 1.1, .02, 4)
    g.selesai()
    g = R(12.4, -10.6, 8, 1.8)   # kereta mainan
    for k, m in enumerate(("tomat", "kuningcat", "biru")):
        a = -2.6 + k * 2.4
        g.kotak(m, a, .9, .45, 2, 1.2, .9)
        for p in (-.6, .6):
            for q in (.25, 1.55):
                g.tabung("karet", [(a + p, q - .06, .4), (a + p, q + .06, .4)], .34, 12)
    g.kotak("tomat", -2.1, .9, 1.35, 1, 1.2, .8), g.tiang("hitam", -3.2, .9, 1.35, .2, .6), boneka(g, -.2, .9, 1.3, "sakura", .42), g.gumpal("jingga", 2.2, .9, 1.6, .5, 1, 0, 10)
    g.selesai()
    g = R(20.4, -10.8, 2, 2)
    g.gumpal("tomat", 0, 1, 1, 1, 1, 0, 14)
    g.selesai()
    g = R(-16.5, -20.8, 13, 2.2)   # rak sepatu
    g.kotak("kayumuda", 0, 2, 0, 13, .25, 3), g.kotak("jingga", 0, 1.1, 3, 13.2, 2.3, .2)
    for z in (0, 1.5):
        g.kotak("kayumuda", 0, 1.1, z, 13, 2.2, .15)
        for i in range(8):
            for q in (-.28, .28):
                g.kotak(WARNA[(i * 3 + int(z)) % 8], -5.6 + i * 1.6 + q, .7, z + .15, .42, 1.1, .4)
    for i in range(9):
        g.kotak("kayumuda", -6.4 + i * 1.6, 1.1, 0, .14, 2.2, 3)
    papan_nama(g, "くつばこ", 0, 1.2, 3.2, 5.6, "hijautoko")
    g.selesai()
    g = R(16.5, -20.8, 13, 2.4)   # buku bergambar menghadap depan
    g.kotak("kayumuda", 0, 1.9, 0, 13, .3, 3.4)
    for k, z in enumerate((.2, 1.8)):
        g.kotak("kayumuda", 0, 1 + k * .4, z - .2, 13, 1.6, .2)
        for i, n in enumerate(("ねこ", "うみ", "もり", "ぞう", "ゆき", "そら", "パン", "くま", "いぬ", "つき", "はな", "とり")[k * 6:k * 6 + 6]):
            a = -5.3 + i * 2.12
            g.kotak(WARNA[(i * 2 + k * 3) % 8], a, .75 + k * .5, z, 1.8, .16, 1.35), g.tulis(n, a, .62 + k * .5, z + .75, .68, "nasi" if WARNA[(i * 2 + k * 3) % 8] not in ("kuningcat", "sakura", "putih") else "hitam", tebal=.01)
    papan_nama(g, "えほん", 0, 1.7, 3.4, 4.6, "magenta")
    g.selesai()
    kelas.keset("おはよう", "jingga"), apar(25.8, 4), kelas.lampu((1, .88, .74))


# ---------------------------------------------------------------- SD
def ransel(g, x, y, z, m, s=1):
    """ranselru: kotak kaku dengan penutup panjang"""
    g.kotak(m, x, y, z, 1.5 * s, 1.1 * s, 1.6 * s), g.kotak(m, x, y - .6 * s, z + .35 * s, 1.56 * s, .14 * s, 1.35 * s), g.tabung(m, [(x - .78 * s, y - .5 * s, z + 1.6 * s), (x + .78 * s, y - .5 * s, z + 1.6 * s)], .16 * s, 8)
    g.kotak("logam", x, y - .7 * s, z + .3 * s, .3 * s, .08 * s, .22 * s), g.kotak("nasi", x, y - .69 * s, z + 1.2 * s, 1.2 * s, .03, .05)


def bangku_sd(x, y, m):
    g = R(x, y, 4, 4)
    g.M = g.M @ rakit.Matrix.Diagonal((1, 1, .86, 1))
    kelas.kursi(g, 0, 0, "kayumuda"), g.kotak(kain(m), 0, .02, 2.3, 2, .28, 1.5)   # penutup kepala darurat jadi sarung sandaran
    g.kotak("kayumuda", 0, 2.9, 2.8, 4, 2.2, .24), g.kotak("logam", 0, 2.9, 2.2, 3.5, 1.9, .14)
    for a in (-1.7, 1.7):
        for q in (2, 3.8):
            g.kotak("logam", a, q, 0, .16, .16, 2.8)
    c = int(rng.integers(3))
    g.kotak(("tomat", "biru", "hijautoko")[c], -.9, 3, 3.04, 1.3, 1.6, .12), g.tulis(("こくご", "さんすう", "りか")[c], -.9, 3.3, 3.18, .36, "nasi", 0, .01), g.kotak("nasi", .7, 3, 3.04, 1.5, 1.4, .08), g.tabung("kuningcat", [(.4, 2.5, 3.16), (1.2, 2.8, 3.16)], .05, 5)
    if rng.random() < .6:
        g.kotak(kain(("#e58aa8", "#6fa8d6", "#8cc48a")[c]), 2.2, 2.9, 1, .4, 1.3, 1.5)
    g.selesai()


def sd():
    pelajaran = dict(zip("国算理社体音図道学", ("sakura", "birulangit", "daunm", "kuningcat", "salem", "krem", "krem", "nasi", "nasi")))
    kelas.bahan_kelas()
    cat(("#d9b27c", "#cfa56d", "#e2be8c", "#c4985f"), "#bfe3c4")
    bahan("kuningmuda", "#fbf0c9", .85, .05)
    cangkang(56, -24, 17, 10.5, "kayu", "kuningmuda", "hijautoko", 4, "kampus")
    d = dinding()
    papan_tulis(d, (("今日の めあて", 1.35, "kuningcat"), ("かけ算を おぼえよう", 1.45, "kapur"), ("３ × ７ ＝ ２１", 1.5, "sakura")), 22)
    d.tulis("日直", 9.4, -.3, 7.9, .8, "kapur", tebal=.01), d.tulis("はな", 9.4, -.3, 6.9, .8, "kuningcat", tebal=.01)
    jam(d, 0, 9.8)
    d.kotak("biru", -19.6, -.05, 3.9, 14, .1, 5.8), d.tulis("一年生の かん字", -19.6, -.16, 9.05, .95, "nasi", tebal=.01)   # poster kanji
    for i, h in enumerate("一二三四五六山川木日月火水人口"):
        a, z = -24.9 + (i % 5) * 2.65, 6.9 - (i // 5) * 1.45
        d.kotak("nasi", a, -.14, z, 2.4, .06, 1.3), d.tulis(h, a, -.2, z + .66, 1.05, "hitam", tebal=.01)
    d.kotak("nasi", 19.6, -.05, 3.9, 14, .1, 5.8), d.tulis("時間わり", 19.6, -.16, 9.1, .9, "hijautoko", tebal=.01)   # jadwal pelajaran
    for k, (h, s) in enumerate(zip("月火水木金", ("国算体音", "算国理図", "国社算体", "理算国道", "算国社学"))):
        a = 14.6 + k * 2.5
        d.kotak("hijautoko", a, -.14, 7.55, 2.3, .06, 1), d.tulis(h, a, -.2, 8.05, .8, "nasi", tebal=.01)
        for i, c in enumerate(s):
            d.kotak(pelajaran[c], a, -.14, 6.65 - i * .88, 2.3, .06, .8), d.tulis(c, a, -.2, 7.05 - i * .88, .62, "hitam", tebal=.01)
    d.selesai()
    g = R(0, 11, 7.4, 2.8)   # meja guru
    g.kotak("logam", 0, 1.4, 0, 7, 2.6, 2.9), g.kotak("kayumuda", 0, 1.4, 2.9, 7.4, 2.9, .25), g.kotak("hijautoko", 0, .04, .5, 5.4, .1, 1.9), g.tulis("先生", 0, -.06, 1.45, 1.3, "nasi")
    tumpukan(g, -2.4, 1.5, 3.15, 4), g.gumpal("tomat", 2.4, 1.3, 3.55, .42, .95, 0, 10), g.kotak("nasi", .2, 1.3, 3.15, 1.8, 1.3, .1)
    g.selesai()
    for y in (2.4, -5, -12.4):
        for i, x in enumerate((-20.4, -13.6, -6.8, 6.8, 13.6, 20.4)):
            bangku_sd(x, y, ("#d8604e", "#4f86c6")[(i + int(y)) % 2])
    g = R(-24, 13, 6, 2.8)   # akuarium
    g.kotak("kayumuda", 0, 1.4, 0, 6, 2.8, 2.2), g.kotak("airjernih", 0, 1.4, 2.3, 5, 2, 1.9), g.kotak("krem", 0, .36, 2.3, 5, .06, .35), g.kotak("karet", 0, 1.4, 4.2, 5.2, 2.2, .3)
    for a, z in ((-1.5, 3.2), (.2, 3.6), (1.5, 3)):
        g.gumpal("jingga", a, .3, z, .28, .7, 0, 8), g.mesh("jingga", [(a + .2, .28, z), (a + .55, .28, z + .22), (a + .55, .28, z - .22)], [(0, 1, 2)])
    g.tabung("daun", [(-2, .3, 2.6), (-1.9, .3, 3.6)], .1, 5), g.kotak("nasi", 0, -.05, .7, 3.6, .1, 1), g.tulis("めだか", 0, -.12, 1.2, .9, "biru", tebal=.01)
    g.selesai()
    g = R(24.6, 13, 5, 2.6)   # lemari alat kebersihan
    g.kotak("logam", 0, 1.4, 0, 4.8, 2.4, 3.9), g.kotak("nasi", 0, .16, .3, 4.2, .1, 3.3), g.kotak("karet", .1, .06, 1.8, .16, .1, .6), g.tulis("そうじ用具", 0, .04, 3, .72, "hijautoko", tebal=.01)
    for a, m in ((-2.9, "kuningcat"), (-3.5, "tomat")):
        g.tabung("kayumuda", [(a, .8, .6), (a + .2, 1.6, 4)], .1, 6), g.kotak(m, a, .8, 0, 1, .4, .7)
    g.selesai()
    g = R(-17, -21, 16, 2.6)   # rak ransel
    g.kotak("kayumuda", 0, 2.4, 0, 16, .25, 4.1)
    for z in (0, 2, 4):
        g.kotak("kayumuda", 0, 1.3, z, 16, 2.6, .18)
    for i in range(9):
        g.kotak("kayumuda", -7.92 + i * 1.98, 1.3, 0, .16, 2.6, 4.1)
    for i in range(8):
        for z in (.18, 2.18):
            if (i * 5 + int(z)) % 7 != 3:
                ransel(g, -6.93 + i * 1.98, 1.4, z, ("tomat", "hitam", "biru", "sakura", "kayutua", "fuji", "birulangit")[(i * 3 + int(z)) % 7], .92)
    papan_nama(g, "ランドセル", 0, 1.3, 4.2, 6.4, "tomat")
    g.selesai()
    g = R(16.6, -20.4, 13, 3.6)   # troli makan siang
    for z in (.9, 2.9):
        g.kotak("logam", 0, 1.8, z, 13, 3.4, .16)
    for a in (-6.4, 6.4):
        for q in (.2, 3.4):
            g.kotak("logam", a, q, .4, .18, .18, 3.4), g.tabung("karet", [(a, q - .1, .3), (a, q + .1, .3)], .3, 12)
    g.tiang("logam", -4.6, 1.8, 3.06, 1.35, 1.7, n=24), g.tiang("jingga", -4.6, 1.8, 4.6, 1.2, .1, n=24), g.tabung("logam", [(-4.3, 1.6, 4.4), (-3.4, 1.2, 6)], .08, 6)   # panci sup
    g.kotak("logam", -1.4, 1.8, 3.06, 2.8, 2.6, 1), g.gumpal("nasi", -1.4, 1.8, 3.95, 1.15, .4, .1, 10)   # nasi
    g.kotak("biru", 1.9, 1.8, 3.06, 2.8, 2.6, .7)
    for i in range(6):   # susu kotak
        g.kotak("nasi", 1.1 + (i % 3) * .8, 1.2 + (i // 3) * 1.1, 3.2, .6, .6, 1.1), g.kotak("birulangit", 1.1 + (i % 3) * .8, .88 + (i // 3) * 1.1, 3.75, .6, .04, .3)
    g.kotak("nasi", 5, 1.8, 3.06, 2.4, 2, .16)
    for a, m in ((4.4, "jingga"), (5.1, "daun"), (5.7, "krem")):
        g.tiang("nasi", a, 1.6, 3.2, .34, .22, .42, 12), g.gumpal(m, a, 1.6, 3.5, .32, .6, .1, 7)
    for k in range(5):   # nampan
        g.kotak(("salem", "birulangit")[k % 2], -3.6, 1.8, 1.08 + k * .16, 3, 2.4, .12), g.tiang("nasi", 1 + (k % 3) * 1.8, 1.8, 1.08, .75, .9, n=16)
    g.kotak("tomat", 0, -.02, 1.95, 4.4, .16, 1.2), g.tulis("給食", 0, -.16, 2.55, 1.05, "nasi")
    g.selesai()
    kelas.keset("みんな なかよく", "hijautoko"), kelas.tanaman((26, 9, 1), (-26, 9, 1)), kelas.lampu()


# ---------------------------------------------------------------- SMP: laboratorium IPA
def gelas(g, x, y, z, m, j=0, s=1):
    """0 gelas kimia, 1 labu erlenmeyer, 2 tabung reaksi dalam rak"""
    if j == 0:
        g.tiang(m, x, y, z, .38 * s, .5 * s, n=14), g.tiang("kacabening", x, y, z, .43 * s, 1 * s, n=14)
    elif j == 1:
        g.tiang(m, x, y, z, .55 * s, .5 * s, .38 * s, 14), g.tiang("kacabening", x, y, z + .5 * s, .38 * s, .5 * s, .16 * s, 14), g.tiang("nasi", x, y, z + 1 * s, .18 * s, .3 * s, n=12)
    else:
        g.kotak("kayumuda", x, y, z, 1.8 * s, .6 * s, .14), g.kotak("kayumuda", x, y, z + .7 * s, 1.8 * s, .6 * s, .1)
        for k in range(4):
            g.tiang(("tomat", "kuningcat", "biru", "hijautoko")[k], x + (k - 1.5) * .42 * s, y, z + .14, .13 * s, .9 * s, n=8), g.tiang("nasi", x + (k - 1.5) * .42 * s, y, z + 1 * s, .14 * s, .25 * s, n=8)


def mikroskop(g, x, y, z):
    g.kotak("karet", x, y, z, 1, 1.2, .16), g.tabung("nasi", [(x + .35, y + .3, z + .1), (x + .42, y + .4, z + .9), (x + .1, y + .2, z + 1.5)], .15, 8), g.kotak("karet", x, y - .1, z + .6, .8, .8, .1), g.tabung("nasi", [(x, y - .05, z + .85), (x + .05, y + .1, z + 1.9)], .19, 10), g.tabung("karet", [(x + .05, y + .1, z + 1.9), (x + .06, y + .14, z + 2.15)], .22, 10)


def smp():
    kelas.bahan_kelas()
    cat(("#d3e0d6", "#bccfc4", "#c9d8cd"), "#a9cfe4", "ubin")
    bahan("mejalab", "#30363d", .35, .04), bahan("apibiru", "#5aa8ff", .5, 0, nyala=2.4), bahan("tulang", "#f7efda", .7, .03)
    cangkang(56, -24, 17, 10.5, "ubin", "putih", "biru", 4, "kampus")
    d = dinding()
    papan_tulis(d, (("水の 電気分解", 1.45, "kuningcat"), ("水 → 水素 ＋ 酸素", 1.5, "kapur"), ("水は 何から できている？", 1.1, "sakura")), 19)
    jam(d, 0, 9.8)
    d.kotak("nasi", -18.6, -.05, 3.7, 16, .1, 6), d.tulis("元素周期表", -18.6, -.16, 9.15, .85, "hitam", tebal=.01)   # tabel periodik
    kolom = {0: (0, 17), 1: (0, 1, 12, 13, 14, 15, 16, 17), 2: (0, 1, 12, 13, 14, 15, 16, 17)}
    simbol = {(0, 0): "H", (0, 17): "He", (1, 0): "Li", (1, 1): "Be", (1, 12): "B", (1, 13): "C", (1, 14): "N", (1, 15): "O", (1, 16): "F", (1, 17): "Ne", (2, 0): "Na", (2, 1): "Mg", (2, 12): "Al", (2, 13): "Si", (2, 14): "P", (2, 15): "S", (2, 16): "Cl", (2, 17): "Ar"}
    for i in range(6):
        for k in kolom.get(i, range(18)):
            a, z = -25.8 + k * .85, 7.75 - i * .74
            d.kotak("tomat" if k == 0 and i else "jingga" if k == 1 else "kuningcat" if 2 <= k <= 11 else "sakura" if k == 17 else "daunm" if (k > 13 or not i) else "birulangit", a, -.14, z, .78, .06, .67)
            if (i, k) in simbol:
                d.tulis(simbol[i, k], a, -.2, z + .34, .46, "hitam", tebal=.01)
    plakat(d, 13.6, 4, 6.4, 5.4, "biru", (("部員募集！", 1.1, "kuningcat"), ("サッカー部", .95, "nasi"), ("吹奏楽部", .95, "nasi"), ("科学部", .95, "nasi")), bingkai="nasi")
    plakat(d, 21.6, 4, 7, 5.4, "kuningcat", (("理科室の きまり", .85, "tomat"), ("走らない", .85, "hitam"), ("めがねを かける", .85, "hitam"), ("手を 洗う", .85, "hitam")), bingkai="nasi")
    d.selesai()
    g = R(0, 9.6, 13, 3.4)   # meja demonstrasi
    g.kotak("nasi", 0, 1.7, 0, 13, 3.2, 3), g.kotak("mejalab", 0, 1.7, 3, 13.4, 3.6, .25), g.kotak("biru", 0, .06, .7, 5.4, .1, 1.7), g.tulis("理科室", 0, -.04, 1.55, 1.25, "nasi")
    g.kotak("logam", -4.2, 1.8, 3.25, 2, 1.4, .15)
    for q, m in ((-.45, "tomat"), (.45, "biru")):   # alat elektrolisis
        g.tiang("birulangit", -4.2 + q, 1.8, 3.4, .24, 2.1, n=12), g.tiang(m, -4.2 + q, 1.8, 5.5, .28, .22, n=12)
    g.kotak("karet", -1.9, 1.7, 3.25, 1.3, 1, .8), g.tabung("tomat", [(-1.9, 1.5, 4.05), (-2.6, 1.3, 4.3), (-3.6, 1.5, 3.7)], .06, 6)
    gelas(g, 1.4, 1.5, 3.25, "biru", 1, 1.2), gelas(g, 3, 1.5, 3.25, "tomat", 0, 1.2), gelas(g, 4.9, 1.6, 3.25, "", 2, 1.2)
    g.selesai()
    for x in (-15, 15):   # meja percobaan kelompok
        for i, y in enumerate((-1.4, -12.6)):
            for a in (-4, 0, 4):   # bangku kayu
                for q in (-1.7, 6.3):
                    g = R(x + a, y + q, 1.6, 1.5)
                    g.kotak("kayumuda", 0, .75, 1.75, 1.6, 1.5, .25)
                    for p in (-.6, .6):
                        for t in (.2, 1.3):
                            g.kotak("kayumuda", p, t, 0, .18, .18, 1.75)
                    g.selesai()
            g = R(x, y + .9, 13, 4.8)
            g.kotak("nasi", 0, 2.4, 0, 12, 4, 2.7), g.kotak("mejalab", 0, 2.4, 2.7, 13, 4.8, .28)
            for p in (-4, 0, 4):
                g.kotak("birulangit", p, .36, .5, 3.4, .1, 1.8), g.kotak("logam", p, .26, 1.9, 1, .1, .14)
            g.kotak("logam", 5, 2.4, 2.9, 2.2, 2.6, .12), g.kotak("airjernih", 5, 2.4, 2.96, 1.8, 2.2, .1), g.tabung("logam", [(5, 4, 2.9), (5, 4, 4.4), (5, 3, 4.4), (5, 3, 4)], .12, 8)
            mikroskop(g, -5, 2, 2.98), gelas(g, 2.6, 1.4, 2.98, "", 2)
            g.tiang("logam", -1.2, 2.6, 2.98, .5, .14, n=14), g.tiang("logam", -1.2, 2.6, 3.1, .14, .8, n=10), g.tiang("apibiru", -1.2, 2.6, 3.9, .17, .6, .02, 8)   # pembakar gas
            for t in (0, 2.1, 4.2):
                g.tabung("logam", [(-1.2 + math.cos(t) * .8, 2.6 + math.sin(t) * .8, 2.98), (-1.2 + math.cos(t) * .6, 2.6 + math.sin(t) * .6, 4.5)], .05, 5)
            g.kotak("logam", -1.2, 2.6, 4.5, 1.5, 1.5, .06), gelas(g, -1.2, 2.6, 4.56, ("biru", "tomat")[i], 0, 1.05), gelas(g, .7, 3.4, 2.98, ("kuningcat", "hijautoko")[i], 1), g.kotak("nasi", -3.2, 1.3, 2.98, 1.6, 1.1, .06)
            g.selesai()
    g = R(-24.8, 11, 3, 2.4)   # rangka manusia
    g.tiang("karet", 0, 1.2, 0, 1, .2, n=18), g.tiang("logam", 0, 1.5, .2, .09, 6)
    g.gumpal("tulang", 0, 1.1, 6.6, .62, 1.1, 0, 12), g.kotak("tulang", 0, .85, 5.75, .6, .6, .4)
    for a in (-.22, .22):
        g.gumpal("hitam", a, .55, 6.6, .15, 1, 0, 8), g.tabung("tulang", [(a * 1.6, 1.1, 3.1), (a * 1.9, .95, 1.7), (a * 1.7, 1.1, .4)], .12, 6), g.tabung("tulang", [(a * 4, 1.1, 5.3), (a * 5, 1, 4.2), (a * 4.8, .8, 3.1)], .1, 6)
    g.tiang("tulang", 0, 1.15, 3, .13, 2.8), g.tabung("tulang", [(-.95, 1.1, 5.35), (.95, 1.1, 5.35)], .1, 6), g.gumpal("tulang", 0, 1.1, 3.2, .62, .5, .1, 8)
    for k in range(5):
        l = .75 - abs(k - 1.5) * .08
        g.tabung("tulang", [(math.cos(t) * l, 1.1 + math.sin(t) * .5, 5 - k * .3) for t in np.linspace(math.pi, 2 * math.pi, 9)], .07, 5)
    g.selesai()
    g = R(-18, -21.2, 14, 2.4)   # lemari alat gelas
    g.kotak("kayumuda", 0, 2.2, 0, 14, .25, 4.2)
    for z in (0, 2, 4.1):
        g.kotak("kayumuda", 0, 1.2, z, 14, 2.4, .2)
    for a in (-6.9, 0, 6.9):
        g.kotak("kayumuda", a, 1.2, 0, .2, 2.4, 4.2)
    for i in range(12):
        for z in (.2, 2.2):
            gelas(g, -6.1 + i * 1.11, 1.2, z, WARNA[(i * 3 + int(z)) % 8], (i + int(z)) % 2, .95)
    g.kotak("kacabening", 0, .02, .2, 13.6, .05, 3.9), papan_nama(g, "実験器具", 0, 1.2, 4.3, 5.6, "biru")
    g.selesai()
    g = R(18, -21.2, 14, 2.6)   # rak barang klub
    g.kotak("logam", 0, 1.3, .3, 14, 2.6, .18), g.kotak("logam", 0, 1.3, 2.2, 14, 2.6, .18)
    for a in (-6.9, 6.9):
        for q in (.1, 2.5):
            g.kotak("logam", a, q, 0, .2, .2, 4)
    for i in range(4):
        tas(g, -5.4 + i * 2.4, 1.3, .48, ("biru", "biru", "tomat", "hijautoko")[i], .75), g.gumpal("nasi", -5.6 + i * 1.7, 1.3, 3.05, .68, 1, 0, 14)
        for t in range(4):
            g.gumpal("hitam", -5.6 + i * 1.7 + math.cos(t * 1.57 + .5) * .42, .78, 3.05 + math.sin(t * 1.57 + .5) * .42, .17, 1, 0, 6)
    g.tabung("emas", [(2.4, 1.3, 2.9), (4.4, 1.3, 2.9)], .14, 8), g.tabung("emas", [(4.4, 1.3, 2.9), (4.9, 1.3, 2.9), (5.4, 1.3, 2.9)], [.14, .3, .72], 16), g.tabung("emas", [(2.8, 1.3, 2.9), (2.8, 1.3, 3.5), (4, 1.3, 3.5), (4, 1.3, 2.9)], .1, 8)   # terompet
    for k in range(2):
        g.tabung("kayumuda", [(4.4 + k * .8, 1, .6), (5 + k * .8, 1.6, 2)], [.12, .26], 10)
    papan_nama(g, "部活", 0, 1.2, 4, 4, "tomat")
    g.selesai()
    kelas.keset("理科室", "biru"), kelas.tanaman((26, 13, 1.2)), apar(25.8, 7), tempat_sampah(-9.4, 12.6), lampu((-18, 0, 18), 6400, (1, .96, .88))


# ---------------------------------------------------------------- SMA
def loker_besi(x, y, n, m):
    g = R(x, y, n * 1.7, 2.2)
    g.kotak("logam", 0, 1.1, 0, n * 1.7, 2.2, 4)
    for i in range(n):
        a = (i - (n - 1) / 2) * 1.7
        for z in (.15, 2.1):
            g.kotak(m, a, 0, z, 1.56, .12, 1.8), g.kotak("nasi", a, -.08, z + 1.35, .7, .05, .26), g.kotak("karet", a + .5, -.1, z + .65, .14, .1, .4)
            for k in range(3):
                g.kotak("nila", a - .1, -.07, z + .25 + k * .16, .7, .04, .06)
    for a, c in ((-n * .5, "biru"), (n * .3, "kayutua")):
        tas(g, a, 1.1, 4, c, .66)
    g.selesai()


def sma():
    kelas.bahan_kelas()
    cat(("#a9825c", "#9c754f", "#b48d66", "#8f6a46"), "#c8cfda")
    bahan("abubiru", "#d9e2ec", .85, .05), bahan("gabus", "#cf9f63", .95, .15, 2)
    cangkang(56, -24, 17, 10.5, "kayu", "abubiru", "nila", 4, "kampus")
    d = dinding()
    papan_tulis(d, (("進路に ついて", 1.6, "kuningcat"), ("将来 何が したいですか。", 1.3, "kapur"), ("しめきり：金曜日", 1.2, "sakura")), 21)
    jam(d, 0, 9.8)
    d.kotak("kayutua", -19.4, -.05, 4.2, 15.4, .12, 5.6), d.kotak("gabus", -19.4, -.14, 4.4, 14.8, .08, 5.2)   # papan jalur masa depan
    d.kotak("nila", -19.4, -.2, 8.4, 9, .06, 1.05), d.tulis("進路情報", -19.4, -.26, 8.93, .9, "nasi", tebal=.01)
    for a, t, m, c in ((-24.6, "大学", "nasi", "biru"), (-21.1, "専門学校", "kuningcat", "hitam"), (-17.6, "就職", "nasi", "hijautoko"), (-14.1, "共通テスト", "sakura", "tomat")):
        d.kotak(m, a, -.22, 4.9, 3.2, .05, 3.1), d.tulis(t, a, -.28, 7.2, min(1.05, 2.95 / len(t)), c, tebal=.01), kota.cakram(d, "tomat", a, -.3, 7.85, .13, .08, 8)
        for k in range(3):
            d.kotak("abu", a, -.26, 6.3 - k * .5, 2.4 - .5 * (k == 2), .03, .12)
    d.kotak("fuji", 15.4, -.08, 3.9, 7, .1, 6)   # poster festival budaya
    bintang(d, "kuningcat", 13, -.16, 9, .7), bintang(d, "sakura", 12.7, -.16, 6, .6), bintang(d, "jingga", 17.8, -.16, 9, .5)
    d.tulis("文化祭", 15.4, -.18, 7.5, 1.9, "nasi", tebal=.01), d.tulis("２年Ｂ組", 15.4, -.18, 6, .95, "kuningcat", tebal=.01), d.tulis("おばけやしき", 15.4, -.18, 4.9, .95, "nasi", tebal=.01)
    plakat(d, 23.4, 3.9, 6.4, 6, "nasi", (("校則", 1.2, "tomat"), ("チャイムを 守る", .8, "hitam"), ("スマホは ロッカーへ", .8, "hitam"), ("あいさつを する", .8, "hitam")), bingkai="nila")
    d.selesai()
    loker_besi(-19, 13.8, 8, "birulangit"), loker_besi(19, 13.8, 8, "birulangit")
    g = R(0, 11, 5.4, 2.6)   # mimbar
    g.kotak("kayutua", 0, 1.3, 0, 5, 2.4, 3.4), g.kotak("kayumuda", 0, 1.3, 3.4, 5.6, 2.8, .25), g.kotak("nila", 0, .04, .7, 4, .1, 2), g.tulis("２年Ｂ組", 0, -.06, 1.7, .85, "nasi")
    g.kotak("karet", -.9, 1.2, 3.65, 2, 1.4, .12), g.kotak("layar", -.9, 1.2, 3.77, 1.8, 1.2, .04), g.kotak("tomat", 1.4, 1.2, 3.65, 1.2, 1.5, .25)
    g.selesai()
    for y in (2.6, -5, -12.6):   # meja ujian satu-satu
        for x in (-21.4, -14.2, -7):
            g = R(x, y, 4.4, 4.4)
            kelas.kursi(g, 0, 0, "kayumuda"), kelas.meja(g, 0, 2, 4.4, 2.4, "nila", "")
            g.kotak("nasi", -.5, 3.1, 3.08, 2.1, 1.6, .05), g.tulis("模試", -.5, 3.5, 3.15, .55, "hitam", 0, .01), g.tabung("kuningcat", [(.8, 2.7, 3.14), (1.1, 3.6, 3.14)], .05, 5), g.kotak("nasi", 1.6, 3.4, 3.08, .5, .3, .2)
            if rng.random() < .75:
                tas(g, 2.5, 2.8, .1, ("nila", "kayutua", "hitam")[int(rng.integers(3))], .74)
            g.selesai()
    g = R(14.8, 2, 10, 7)   # konsultasi dengan wali kelas
    for a in (-3.8, 3.8):
        kelas.kursi(g, a, 0, "biru")
    kelas.kursi(g, 0, 5.2, "tomat", True), kelas.meja(g, 0, 2, 10, 3.2, "nila", "")
    g.kotak("nasi", -2.6, 3.2, 3.08, 2, 1.5, .05), g.kotak("kuningcat", 0, 3.6, 3.08, 1.8, 1.4, .12), g.kotak("karet", 3, 3.7, 3.08, 2.6, 1.6, .12), g.kotak("karet", 3, 4.5, 3.2, 2.6, .14, 1.6), g.kotak("layar", 3, 4.4, 3.3, 2.3, .06, 1.35)
    g.kotak("nasi", 0, 1.98, 1.4, 5, .08, 1.3), g.tulis("進路相談", 0, 1.9, 2.05, 1.05, "tomat", tebal=.01)
    g.selesai()
    g = R(20.6, -9.6, 10, 5)   # pojok klub musik
    g.kotak("karet", 2.8, 2.6, 0, 3.6, 2.2, 3.2), g.kotak("abu", 2.8, 1.46, .3, 3.1, .08, 2), g.kotak("nasi", 2.8, 1.44, 2.55, 3.1, .08, .4)
    for k in range(5):
        kota.cakram(g, "tomat" if k == 0 else "karet", 1.6 + k * .6, 1.36, 2.75, .13, .08, 10)
    for a, m, s in ((-3, "tomat", 1), (-.4, "nasi", 1)):   # gitar listrik di penyangga
        g.kotak("karet", a, 2.4, 0, 1.6, 1.4, .2), g.gumpal(m, a, 2, 1.35, .95, 1, .05, 12), g.gumpal(m, a, 2, 2.35, .7, 1, .05, 12), g.tabung("kayumuda", [(a, 1.7, 2.2), (a, 2.4, 6)], .17, 8), g.kotak("kayutua", a, 2.45, 5.9, .55, .2, .9), g.kotak("karet", a, 1.05, 1.5, .8, .1, .9)
    g.tabung("karet", [(-2.6, 1.6, .9), (-.8, .3, .1), (1, .5, .1), (1.6, 1.3, 2.7)], .07, 6), g.kotak("magenta", 2.8, 2.6, 3.2, 3, 1.2, 1), g.tulis("軽音部", 2.8, 1.94, 3.72, .8, "nasi")
    g.selesai()
    g = R(-17.4, -21.2, 15, 2.2)   # soal ujian tahun lalu bersampul merah
    g.kotak("kayutua", 0, 2, 0, 15, .25, 4)
    for z in (0, 1.9, 3.9):
        g.kotak("kayutua", 0, 1.1, z, 15, 2.2, .18)
    for a in (-7.4, 0, 7.4):
        g.kotak("kayutua", a, 1.1, 0, .2, 2.2, 4)
    for z in (.18, 2.08):
        for i in range(34):
            if i != 17:
                h = rng.uniform(1.25, 1.5)
                g.kotak("tomat" if i % 6 else "biru", -7.05 + i * .425, .8, z, .36, 1.2, h), g.kotak("nasi", -7.05 + i * .425, .18, z + h * .45, .24, .04, h * .38)
    papan_nama(g, "過去問", 0, 1.1, 4.1, 5, "tomat")
    g.selesai()
    g = R(17.6, -20.6, 12, 2.4)   # loker sepatu dalam ruangan
    g.kotak("logam", 0, 1.2, 0, 12, 2.4, 3.4)
    for i in range(7):
        for z in (.2, 1.8):
            g.kotak("nila" if (i + int(z)) % 2 else "birulangit", -5.1 + i * 1.7, -.03, z, 1.5, .1, 1.4), g.kotak("nasi", -5.1 + i * 1.7, -.1, z + 1, .7, .05, .22)
    papan_nama(g, "下駄箱", 0, 1.2, 3.4, 5, "nila"), tanam(g, 4.8, 1.2, .8, 1)
    g.selesai()
    kelas.keset("夢を かなえよう", "nila"), kelas.tanaman((26.4, 9.4, 1)), tempat_sampah(4.8, 13.2, "biru"), kelas.lampu((1, .93, .82))


# ---------------------------------------------------------------- pachinko
def dinding_gelap(w, m, strip):
    """panel kedap suara menutupi ubin putih dan jendela di dinding samping"""
    for s in (-1, 1):
        g = R(s * (w / 2 - .5), -23.6, 1, 40, "solid")
        g.kotak(m, 0, 20, 0, 1.1, 40, 9.9)
        for k, z in enumerate((3.2, 6.6)):
            g.kotak(strip[k], -s * .58, 20, z, .08, 38, .22)
        for q in range(1, 8):
            g.kotak("karet", -s * .57, q * 5, 0, .05, .12, 9.8)
        g.selesai()


def pachinko_baris(x, y, n, awal):
    """satu deret mesin menghadap kamera + kursi; awal = nomor mesin pertama"""
    L = 3.1
    g = R(x, y, n * L + .4, 3)
    g.kotak("kayutua", 0, 1.5, 0, n * L + .4, 3, 1.5), g.kotak("karet", 0, 1.9, 1.5, n * L + .4, 2.2, 4.2), g.kotak("emas", 0, 1.9, 5.7, n * L + .6, 2.4, .16)
    for i in range(n):
        a, m = (i - (n - 1) / 2) * L, ("tomat", "biru", "fuji", "jingga", "magenta", "hijautoko")[(i + awal) % 6]
        g.kotak(m, a - .16, .8, 1.5, 2.5, .3, 3.5), g.kotak("nasi", a - .16, .6, 2.45, 2.2, .1, 2.4)
        kota.cakram(g, ("neon2", "neon1", "neon3")[(i + awal) % 3], a - .16, .5, 3.68, 1.02, .08, 24), kota.cakram(g, "karet", a - .16, .42, 3.68, .82, .06, 24), g.kotak("layar", a - .16, .36, 3.35, 1.1, .05, .8), g.tulis(("海", "花", "星", "祭", "風", "夢")[(i + awal) % 6], a - .16, .3, 3.76, .62, "tomat", tebal=.01)
        for k in range(9):   # paku
            g.gumpal("emas", a - .16 + math.cos(k * .7) * .93, .3, 3.68 + math.sin(k * .7) * .93, .06, 1, 0, 5)
        g.kotak("neon3", a - .16, .6, 4.72, 2.2, .12, .2), g.kotak(m, a - .16, .35, 1.7, 2.4, 1, .55), g.kotak("logam", a - .16, .3, 2.22, 1.9, .7, .06)   # baki bola
        for k in range(12):
            g.gumpal("logam", a - .8 + (k % 6) * .24, .1 + (k // 6) * .24, 2.36, .12, 1, 0, 5)
        g.tabung("logam", [(a + .75, .1, 1.95), (a + .75, -.35, 1.95)], .3, 12), g.kotak("karet", a + 1.38, .75, 1.6, .34, .3, 3.2), g.kotak("neon2", a + 1.38, .58, 3.2, .2, .04, .4)
        g.kotak("karet", a - .16, .8, 5.05, 2, .3, .62), g.tulis(str(awal + i), a - .16, .62, 5.36, .5, "neon3", tebal=.01)   # nomor mesin
    g.selesai()
    for i in range(n):
        a = x + (i - (n - 1) / 2) * L - .16
        g = R(a, y - 2.7, 1.7, 1.6)
        g.tiang("logam", 0, .8, 0, .6, .12, n=16), g.tiang("logam", 0, .8, .1, .13, 1.6), g.tiang("tomat", 0, .8, 1.6, .85, .4, n=20), g.kotak("tomat", 0, .1, 2, 1.4, .22, 1)
        g.selesai()


def pachinko():
    cat(("#8e2f3b", "#7c2733", "#99394a"), "#5b2130", "ubin")
    dalam.mulai(62, "ubin", "kayutua", "emas", 10.5, 5)
    dinding_gelap(62, kain("#5a2333"), ("neon3", "neon1"))
    d = dinding()
    d.kotak(kain("#5a2333"), 0, .02, 0, 61, .1, 9.9)
    d.kotak("karet", -13, -.2, 7.1, 32, .3, 2.6), d.tulis("パチンコ シロセ", -13, -.42, 8.4, 1.95, "neon3")
    for k in range(27):
        for z in (7.25, 9.55):
            d.gumpal(("neon1", "neon3")[k % 2], -28.4 + k * 1.185, -.42, z, .15, 1, 0, 6)
    d.kotak("nasi", 7, -.1, 0, 4.4, .3, 6.4), d.kotak("biru", 7, -.28, .2, 3.8, .1, 6), d.kotak("logam", 8.3, -.42, 2.6, .2, .16, 1), kota.cakram(d, "nasi", 7, -.36, 5, .45, .05, 16), d.kotak("nasi", 7, -.36, 3, .9, .05, 1.4)   # toilet
    d.kotak("biru", 7, -.2, 7.1, 5.6, .3, 1.5), d.tulis("お手洗い", 7, -.42, 7.85, 1.15, "nasi")
    d.kotak("tomat", 20, -.2, 7.6, 17, .3, 1.8), d.tulis("景品カウンター", 20, -.42, 8.5, 1.5, "nasi")
    d.selesai()
    pachinko_baris(-15.4, 11.6, 9, 101), pachinko_baris(-17, .2, 7, 201), pachinko_baris(-17, -11.4, 7, 301)
    rak(20, 12.4, 18, ("kotak", "kantong", "botol"), "おかし・日用品", "jingga", .8)
    kasir(20, 3, 18, "tomat", "景品", 2)
    g = R(20, 2, 18, .8)   # pesan di depan konter
    plakat(g, -5.6, .7, 5.6, 2.2, "nasi", (("のめり込みに", .72, "tomat"), ("注意しましょう", .72, "tomat")), .2), plakat(g, 5.6, .7, 5.6, 2.2, "kuningcat", (("現金の景品は", .72, "hitam"), ("ありません", .72, "hitam")), .2)
    g.selesai()
    g = R(23, -12.6, 11, 6)   # bilik merokok berkaca
    g.kotak("abu", 0, 3, 0, 11, 6, .12), g.kotak("nasi", 0, 5.9, 0, 11, .2, 5.6)
    for a in (-5.4, 5.4):
        for q in (.1, 5.9):
            g.kotak("logam", a, q, 0, .22, .22, 5.6)
    g.kotak("logam", 0, .1, 0, 11, .2, .4), g.kotak("biru", 0, .1, 5.5, 11.2, .25, 1.2), g.tulis("喫煙室", 0, -.1, 6.1, .95, "nasi"), g.kotak("kacabening", 0, .1, .4, 10.6, .05, 5.1), g.kotak("logam", 1.6, .02, .4, .14, .12, 5.1)
    g.tiang("logam", -2.6, 3.4, .1, .8, 2.3, n=18), g.tiang("karet", -2.6, 3.4, 2.4, .7, .06, n=18), g.kotak("logam", -2.6, 5.4, 4, 3, .8, 1)
    plakat(g, 3.6, 1.6, 2.8, 2.2, "nasi", (("20歳から", .6, "tomat"),), .0)
    g.selesai()
    standing(9.6, -19.6, "tomat", (("18歳未満", 1.15, "nasi"), ("お断り", 1.3, "kuningcat")), 5.6, 4.2), standing(-9.6, -19.6, "nasi", (("全席", 1, "hitam"), ("禁煙", 1.7, "tomat")), 4.6, 4.2)
    for x, y in ((-3.2, 4.4), (-3.2, -7.2)):   # kotak bola di lorong
        g = R(x, y, 2.6, 1.8)
        for k in range(3):
            g.kotak(("biru", "tomat")[k % 2], 0, .9, k * .75, 2.6, 1.8, .7)
        for k in range(28):
            g.gumpal("logam", -1.1 + (k % 7) * .37, .3 + (k // 7) * .4, 2.3, .19, 1, 0, 6)
        g.selesai()
    g = lantai()   # karpet lorong
    g.kotak(kain("#d9a441"), 1.6, -4, 0, 5.4, 27, .04), g.kotak(kain("#5a1622"), 1.6, -4, .02, 4.8, 26.4, .04)
    for k in range(8):
        g.mesh(kain("#d9a441"), [(.6, -15 + k * 3.2, .08), (1.6, -16 + k * 3.2, .08), (2.6, -15 + k * 3.2, .08), (1.6, -14 + k * 3.2, .08)], [(0, 1, 2, 3)])
    g.selesai()
    dalam.hias((28.6, -20.6, 1.2, 1), (-28.6, -20.8, 1.2, 1)), dalam.keset("いらっしゃいませ", "tomat", 9), lampu((-20, 0, 20), 6800, (1, .8, .66))


# ---------------------------------------------------------------- klub
def sorot(x, y, z, x2, y2, m, l=1.9):
    """berkas cahaya dari rangka lampu ke lantai dansa"""
    g = rakit.G(*P(0, 0), 0, r.K, "hias")
    g.tanpa_bayangan = True
    g.tabung(m, [(x, y, z), (x2, y2, .3)], [.22, l], 20)
    g.selesai()


def bola_cermin(x, y, z, s, atas):
    g = rakit.G(*P(0, 0), 0, r.K, "hias")
    n, k = 9, 18
    for i in range(n):
        for j in range(k):
            a0, a1, b0, b1 = math.pi * i / n + .02, math.pi * (i + 1) / n - .02, 2 * math.pi * j / k + .03, 2 * math.pi * (j + 1) / k - .03
            v = [(x + s * math.sin(a) * math.cos(b), y + s * math.sin(a) * math.sin(b), z + s * math.cos(a)) for a, b in ((a0, b0), (a0, b1), (a1, b1), (a1, b0))]
            g.mesh(("logam", "nasi", "neon2", "logam", "langit2", "neon1", "nasi")[(i * 5 + j * 3) % 7], v, [(3, 2, 1, 0)])
    g.gumpal("karet", x, y, z, s * .97, 1, 0, 14), g.tabung("logam", [(x, y, z + s), (x, y, atas)], .08, 6)
    g.selesai()


def minuman(g, x, y, z, m):
    g.tiang(m, x, y, z, .3, .75, .38, 14), g.tiang("nasi", x, y, z + .75, .4, .1, n=14), g.tabung("tomat", [(x, y, z + .7), (x + .2, y, z + 1.5)], .05, 5), g.gumpal("jingga", x - .3, y, z + .95, .2, 1, 0, 8)


def diskotik():
    bahan("langit", "#241c3d", .5, .04), bahan("langit2", "#a8c4ff", .2, 0)
    cat(("#3a3350", "#322b47", "#423a5b"), "#2a2140", "ubin")
    dalam.mulai(60, "ubin", "karet", "fuji", 10.5, 5)
    gelap = kain("#2a2342")
    for i, w in enumerate(("#ff5fa8", "#5fd0ff", "#ffd84a", "#a06bff")):
        bahan(f"ubinlampu{i}", w, .4, 0, nyala=.4 if rakit.MALAM else .75), bahan(f"sorot{i}", w, .5, 0, nyala=.9)
        rakit._mats[f"sorot{i}"].node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = .13
    dinding_gelap(60, gelap, ("neon1", "neon2"))
    d = dinding()
    d.kotak(gelap, 0, .02, 0, 59, .1, 9.9), d.kotak("karet", 0, -.1, 3.4, 17, .2, 5.9)   # layar panggung
    for k in range(17):   # batang irama
        h = 1 + 3.1 * abs(math.sin(k * 1.35) * math.cos(k * .55))
        d.kotak(("neon2", "neon1", "neon3")[k * 3 // 17], -7.7 + k * .96, -.24, 3.7, .68, .06, h)
    d.tulis("CLUB シロセ", 0, -.3, 8.55, 1.35, "neon1")
    d.kotak("karet", 20, -.2, 7.7, 17, .3, 1.7), d.tulis("ソフトドリンク", 20, -.42, 8.55, 1.35, "neon2")
    d.kotak("karet", -20, -.2, 7.7, 17, .3, 1.7), d.tulis("ロッカー・クローク", -20, -.42, 8.55, 1.35, "neon3")
    d.selesai()
    g = lantai()   # lantai dansa menyala
    g.kotak("karet", 0, -4.6, 0, 20.6, 18, .1)
    for i in range(7):
        for j in range(6):
            g.kotak(f"ubinlampu{(i * 3 + j * 5 + i * j) % 4}", -8.7 + i * 2.9, -11.9 + j * 2.9, .08, 2.7, 2.7, .1)
    g.selesai()
    g = R(0, 9, 17, 7)   # panggung DJ
    g.kotak("karet", 0, 3.5, 0, 17, 7, 1), g.kotak("neon1", 0, -.03, .75, 17, .08, .16)
    g.kotak("karet", 0, 2.2, 1, 11, 2.8, 2.6), g.kotak("fuji", 0, .76, 1.3, 10.4, .1, 2), g.tulis("DJ SHIROSE", 0, .64, 2.3, 1.35, "nasi"), g.kotak("logam", 0, 2.2, 3.6, 11.4, 3, .16)
    for a in (-3.4, 3.4):   # pemutar piringan hitam
        g.kotak("abu", a, 2.2, 3.76, 3, 2.4, .22), g.tiang("hitam", a - .2, 2.2, 3.98, 1, .1, n=28), g.tiang("tomat" if a < 0 else "kuningcat", a - .2, 2.2, 4.08, .35, .04, n=16), g.tabung("logam", [(a + 1.2, 3, 4.1), (a + 1.1, 2, 4.2), (a + .5, 1.7, 4.15)], .07, 6)
    g.kotak("karet", 0, 2.2, 3.76, 2.6, 2.4, .3)
    for k in range(4):
        g.kotak("logam", -.9 + k * .6, 1.7, 4.06, .1, 1, .05), g.kotak(("neon1", "neon2", "neon3", "nasi")[k], -.9 + k * .6, 1.5 + k * .15, 4.08, .3, .2, .16)
    g.selesai()
    for s in (-1, 1):   # pengeras suara
        g = R(s * 11.6, 9.4, 4.4, 3.4)
        g.kotak("hitam", 0, 1.7, 0, 4.4, 3.4, 7)
        for z, q in ((1.8, 1.5), (4.6, 1.2)):
            kota.cakram(g, "abu", 0, -.02, z, q + .15, .1, 28), kota.cakram(g, "karet", 0, -.1, z, q, .1, 28), g.gumpal("logam", 0, -.12, z, q * .35, 1, 0, 10)
        g.kotak("abu", 0, -.03, 6, 3, .08, .6)
        g.selesai()
    g = rakit.G(*P(0, 7.6), 0, r.K, "hias")   # rangka lampu
    for q in (0, .8):
        g.tabung("logam", [(-14.6, q, 10.4), (14.6, q, 10.4)], .13, 6)
    for k in range(19):
        g.tabung("logam", [(-14.4 + k * 1.6, 0, 10.4), (-13.6 + k * 1.6, .8, 10.4)], .07, 5)
    for i, a in enumerate((-11, -5.6, 5.6, 11)):
        g.tabung("karet", [(a, 0, 10.3), (a * .93, -.8, 9.4)], [.3, .55], 14), g.tabung(f"ubinlampu{i}", [(a * .93, -.8, 9.4), (a * .925, -.86, 9.33)], .48, 14)
    g.selesai()
    bola_cermin(0, 4.6, 8.4, 1.55, 11.4)
    g = R(-21, 13, 15, 2.4)   # loker
    g.kotak("logam", 0, 1.3, 0, 15, 2.2, 5.6)
    for i in range(8):
        for k in range(3):
            g.kotak(("fuji", "biru", "magenta")[(i + k) % 3], -6.56 + i * 1.875, .16, .2 + k * 1.8, 1.7, .1, 1.64), g.kotak("nasi", -6.56 + i * 1.875, .08, 1.2 + k * 1.8, .75, .05, .36), g.kotak("logam", -6.05 + i * 1.875, .04, .6 + k * 1.8, .2, .1, .3)
    g.selesai()
    g = R(-21.4, 1.6, 12, 5.4)   # penitipan jaket
    g.kotak("karet", 0, 1, 0, 12, 1.9, 3), g.kotak("fuji", 0, 1, 3, 12.4, 2.2, .22), g.kotak("neon3", 0, .02, 2.7, 12, .06, .14), g.tulis("クローク", 0, -.06, 1.6, 1.3, "neon3")
    for a in (-5.4, 5.4):
        g.kotak("logam", a, 4.6, 0, .2, .2, 5.6)
    g.tabung("logam", [(-5.4, 4.6, 5.6), (5.4, 4.6, 5.6)], .12, 8)
    for i in range(8):
        a, m = -4.5 + i * 1.28, WARNA[(i * 3 + 1) % 8]
        g.kotak(m, a, 4.6, 2.5, .95, 1.3, 2.6), g.tabung("logam", [(a, 4.6, 5.1), (a, 4.6, 5.7)], .05, 5), g.kotak("nasi", a, 3.9, 3.7, .4, .04, .5)
    g.tiang("emas", 4.4, 1, 3.22, .35, .3, .1, 14)
    g.selesai()
    rak(20.6, 12.8, 17, ("botol", "botol", "botol"), "ジュース・お茶・水", "biru", .84)
    g = R(20.4, 3.2, 17, 3.6)   # bar minuman ringan
    g.kotak("karet", 0, 1.8, 0, 17, 3.4, 3.4), g.kotak("fuji", 0, 1.8, 3.4, 17.6, 4, .26), g.kotak("neon2", 0, .04, 3.05, 17, .06, .16), g.kotak("neon2", 0, .04, .3, 17, .06, .16)
    for i, m in enumerate(("jingga", "hijautoko", "sakura", "kuningcat", "airjernih")):
        minuman(g, -1.4 + i * 1.3, 1.1, 3.66, m)
    g.tiang("logam", -6.6, 1.6, 3.66, .7, 1.1, .85, 18)
    for k in range(7):
        g.kotak("kacabening", -6.6 + math.cos(k) * .4, 1.6 + math.sin(k) * .4, 4.7, .4, .4, .35, rot=k)
    g.kotak("karet", 6.8, 2, 3.66, 2, 1.4, .5), g.kotak("layar", 6.8, 1.9, 4.1, 1.7, .1, 1.1)
    plakat(g, 0, .75, 5, 2.1, "nasi", (("お水は", .85, "biru"), ("無料です", .95, "tomat")), .0)
    g.selesai()
    dalam.kursi(14.6, .6, "magenta", 2, 3.2), dalam.kursi(26.2, .6, "magenta", 2, 3.2)
    g = R(-18, -13.6, 11, 3)   # pemeriksaan umur dekat pintu
    g.kotak("karet", 0, 1.5, 0, 11, 3, 3), g.kotak("tomat", 0, 1.5, 3, 11.4, 3.2, .22), g.kotak("neon1", 0, -.03, 2.76, 11, .06, .14)
    plakat(g, 0, .4, 9.6, 2.1, "nasi", (("年齢確認", 1.1, "tomat"), ("身分証を お見せください", .8, "hitam")), -.05)
    g.kotak("karet", -3.6, 1.7, 3.22, 1.8, 1.2, .3), g.kotak("neon2", -3.6, 1.5, 3.52, 1.2, .7, .05), g.kotak("nasi", -1, 1.5, 3.22, 1.5, .95, .06), g.kotak("salem", -1.4, 1.5, 3.29, .45, .6, .03), g.tiang("magenta", 3.6, 1.5, 3.22, .5, .3, n=14), g.kotak("kuningcat", 1.6, 1.5, 3.22, 1.4, 1, .5), g.tulis("耳栓", 1.6, .96, 3.48, .42, "hitam", tebal=.01)
    g.selesai()
    standing(-9, -19.8, "tomat", (("二十歳未満", 1, "nasi"), ("お断り", 1.3, "kuningcat")), 5.6, 4.2), standing(10, -19.8, "biru", (("終電", 1.4, "kuningcat"), ("０時２０分", 1, "nasi")), 5.2, 4.2)
    g = R(-10.2, -13, .9, 6, "occ")   # tali antrean
    for q in (.4, 5.4):
        g.tiang("emas", 0, q, 0, .45, .12, n=14), g.tiang("emas", 0, q, .1, .11, 2.2), g.gumpal("emas", 0, q, 2.4, .22, 1, 0, 8)
    g.tabung("tomat", [(0, .4, 2.1), (0, 1.8, 1.6), (0, 4, 1.6), (0, 5.4, 2.1)], .14, 8)
    g.selesai()
    g = R(21, -11.2, 14, 3.6)   # sofa istirahat
    ungu, tua = kain("#8d3fa8"), kain("#6b2c84")
    g.kotak(tua, 0, 1.8, .3, 14, 3.4, 1), g.kotak(tua, 0, 3.1, 1.3, 14, .8, 1.9)
    for k in range(4):
        g.kotak(ungu, -5.1 + k * 3.4, 1.4, 1.3, 3.2, 2.5, .5)
    for a in (-6.8, 6.8):
        g.kotak(tua, a, 1.8, .3, .8, 3.4, 2)
    g.selesai()
    for x in (18, 24.4):
        g = R(x, -16.4, 3, 3)
        g.tiang("karet", 0, 1.5, 0, .9, .14, n=18), g.tiang("logam", 0, 1.5, .1, .16, 1.7), g.tiang("fuji", 0, 1.5, 1.8, 1.5, .2, n=26), minuman(g, -.4, 1.4, 2, "jingga" if x < 20 else "hijautoko"), minuman(g, .6, 1.8, 2, "airjernih")
        g.selesai()
    for i, (x, x2, y2) in enumerate(((-10.2, -5.4, -7.5), (-5.2, 3.6, -9), (5.2, -2.4, -3), (10.2, 6, -6.6))):
        sorot(x, 6.8, 9.3, x2, y2, f"sorot{i}")
    dalam.keset("ようこそ", "fuji", 8), lampu((-20, 0, 20), 5200, (.82, .66, 1))


SEMUA = {f.__name__: f for f in (tk, sd, smp, sma, pachinko, diskotik)}
