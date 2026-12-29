"""Meiji Jingu & Harajuku (明治神宮・原宿): di kiri hutan Meiji Jingu dengan torii kayu raksasa, jalan kerikil, dinding tong sake (酒樽)
dan tong anggur persembahan, aula utama beratap tembaga; di kanan Takeshita-dori (竹下通り) yang sempit dan warna-warni (krep, baju lucu, permen);
di tengah bawah bangunan stasiun Harajuku gaya lama (dinding putih, rangka kayu, menara jam kecil) di atas rel Yamanote.

Denah dipadatkan: rel membujur di x 44, Jingu di barat (kiri), Takeshita-dori naik ke timur laut digambar lurus ke atas mulai dari gerbangnya.
Semua toko rancangan sendiri, nama usaha rekaan, tanpa logo asli."""
import math

import numpy as np
from mathutils import Vector

import benda as b
import rakit
import sendagi as kota
from rakit import G, Tanah, bahan, dunia, kain, rng
from sendagi import cakram, pohon_musim
from shibuya import HANGAT, PINK, bahan_neon, gapura, gedung_kota, neon, papan, rel_layang
import taman


def torii_kayu(x, y, s=1.0):
    """torii myojin kayu hinoki tanpa cat"""
    g = G(x, y, 0, s, "occ", "tiang")
    for a in (-1, 1):
        g.tabung("hinoki", [(a * 4.6, 0, 0), (a * 4.3, 0, 9.4)], [.7, .62], 14)
        g.tiang("kayutua", a * 4.6, 0, 0, .82, .7, n=14)
    g.kotak("hinoki", 0, 0, 7, 11.6, .6, .8)
    g.kotak("hinoki", 0, -.05, 7.8, .8, .45, 1.5)
    n = 16
    for i in range(n):
        u = (i + .5) / n * 2 - 1
        g.kotak("hinoki", u * 6.6, 0, 9.3 + .6 * abs(u) ** 2.4, 13.4 / n + .05, .9, .7)
        g.kotak("kayutua", u * 6.8, 0, 10 + .65 * abs(u) ** 2.4, 13.8 / n + .05, 1.1, .4)
    rakit.GRUP[g.id - 1][3] = {"tiang": [g.di(a * 4.6, 0) for a in (-1, 1)], "r": [.9 * s, .8 * s]}
    g.selesai()


def tong(x, y, n, isi, kayu=False):
    """dinding tong persembahan: tong rebah, muka bundar menghadap depan, tiga tingkat di rak kayu"""
    w = n * 2.3
    g = G(x, y, 0, 1, "solid")
    g.kotak("kayutua", 0, 1.5, 0, w + 1, 3.4, .6)
    for k in range(3):
        for i in range(n - (k == 2)):
            a = -w / 2 + 1.15 + i * 2.3 + (k == 2) * 1.15
            z = .6 + 1.08 + k * 2.1
            if kayu:   # tong anggur
                g.tabung("papan", [(a, 3, z), (a, 1.5, z), (a, 0, z)], [.95, 1.08, .95], 14)
                for q in (.5, 2.5):
                    g.tabung("besi", [(a, q - .1, z), (a, q + .1, z)], 1.06, 14)
                cakram(g, "kayumuda", a, -.02, z, .9, .05, 14)
            else:   # tong sake berbungkus jerami, muka berlabel
                g.tabung("anyam", [(a, 3, z), (a, 0, z)], 1.05, 14)
                cakram(g, isi[(i + k) % len(isi)][1], a, -.02, z, .98, .06, 16)
                g.tulis(isi[(i + k) % len(isi)][0], a, -.1, z, .55, "hitam" if isi[(i + k) % len(isi)][1] == "nasi" else "nasi", tebal=.01)
    g.kotak("kayutua", 0, -.4, 7.2, w + 1, .4, 1.2)
    g.tulis("奉献 ワイン" if kayu else "奉献 清酒", 0, -.62, 7.8, .85, "nasi", tebal=.02)
    g.selesai()


def hutan(titik, jenis=("daun", "matsu", "daun", "daunm")):
    """rumpun pohon hutan dalam satu grup supaya hemat id"""
    x0, y0 = titik[0]
    g = G(x0, y0, kelas="solid")
    for x, y in titik:
        X, Y = dunia(x, y)
        p = g.M.inverted() @ Vector((X, Y, 0))
        px, py = p[0], p[1]
        s = rng.uniform(.9, 1.3)
        g.tabung("batang", [(px, py, -.3), (px, py, 4 * s)], [.7 * s, .45 * s], 7)
        m = jenis[int(rng.integers(len(jenis)))]
        for k in range(3):
            g.gumpal(m, px + rng.uniform(-1, 1), py + rng.uniform(-1, 1), (5 + k * 1.8) * s, (3 - k * .7) * s, .8, .15, 7)
    g.selesai()


def stasiun_lama(x, y):
    """bangunan stasiun Harajuku gaya lama: dinding putih berangka kayu, atap curam, menara jam kecil"""
    g = G(x, y)
    w, d, h = 28, 10, 6.6
    g.kotak("batumuda", 0, d / 2, 0, w + .8, d + .8, .4)
    g.kotak("plester", 0, d / 2, .4, w, d, h)
    for a in np.linspace(-w / 2, w / 2, 9):   # rangka kayu
        g.kotak("kayutua", a, -.06, .4, .35, .15, h)
    for i, a in enumerate(np.linspace(-w / 2, w / 2, 9)[:-1]):
        L = w / 8
        g.kotak("kayutua", a + L / 2, -.08, 4.2, L, .15, .3)
        g.kotak("kayutua", a + L / 2, -.09, 5.3, L * 1.08, .12, .22, rot=.0, ry=(.55 if i % 2 else -.55))
        if abs(a + L / 2) > 3:
            g.kotak("terang", a + L / 2, -.1, 1.3, L - 1, .12, 2.4)
    g.kotak("kayutua", 0, -.1, h - .1, w + .4, .3, .4)
    g.atap("pelana", w + 2, d + 3, 4.6, h + .2, y=d / 2, m="genterabu", naik=.3)
    g.atap("pelana", 7, 6, 3.4, h - .2, x=0, y=-.6, m="genterabu", naik=.2, putar=True)   # serambi masuk
    g.kotak("plester", 0, -1.6, .4, 6.4, 3, h - 1)
    g.kotak("terang", 0, -3.15, .4, 3.4, .1, 3.4)
    g.kotak("kayutua", 0, -3.2, 4.2, 5.4, .14, 1.4), g.tulis("原宿駅", 0, -3.32, 4.9, 1.05, "nasi")
    # menara jam
    tx = 8
    g.kotak("plester", tx, 3, h, 3.2, 3.2, 5.4)
    for z in (h + 1, h + 4.6):
        g.kotak("kayutua", tx, 1.36, z, 3.3, .16, .3)
    cakram(g, "nasi", tx, 1.36, h + 3, 1.05, .1, 20), cakram(g, "hitam", tx, 1.28, h + 3, .1, .05, 8)
    g.kotak("hitam", tx, 1.2, h + 3, .1, .05, .8), g.kotak("hitam", tx + .3, 1.2, h + 3, .6, .05, .1)
    g.mesh("hijaulumut", [(tx - 2.1, .9, h + 5.4), (tx + 2.1, .9, h + 5.4), (tx + 2.1, 5.1, h + 5.4), (tx - 2.1, 5.1, h + 5.4), (tx, 3, h + 9.6)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)])
    g.tiang("logam", tx, 3, h + 9.5, .08, 1.6)
    g.kotak("keretahijau", -w / 2 + 3, -.3, 4.4, 3.6, .2, 1.2), g.tulis("JR", -w / 2 + 3, -.42, 5, .8, "nputih")
    g.selesai()
    X, Y = dunia(x, y)
    rakit.LAMPU.append((X, Y - 5, 5, 1100, HANGAT)), rakit.LAMPU.append((X + 8, Y - 2, 11, 500, HANGAT))


def bendera(x0, x1, ys):
    """untaian bendera segitiga warna-warni melintang di atas lorong"""
    g = G((x0 + x1) / 2, ys[0], kelas="hias")
    for y in ys:
        A, B = np.array(dunia(x0, y)), np.array(dunia(x1, y))
        P = lambda t: (*(A + (B - A) * t - np.array(g.M.translation[:2])), 10.5 - 1.6 * 4 * t * (1 - t))
        g.tabung("karet", [P(t) for t in np.linspace(0, 1, 12)], .05, 4)
        for k, t in enumerate(np.linspace(.05, .95, 11)):
            p = P(t)
            g.mesh(kain(("#f28fb1", "#8fd3f4", "#f6c445", "#b48ee6", "#7fd6a8")[k % 5]), [(p[0] - .45, p[1], p[2]), (p[0] + .45, p[1], p[2]), (p[0], p[1], p[2] - 1.1)], [(0, 1, 2)])
    g.selesai()


TOKO = (  # (warna dinding, gaya, (nama, latar, huruf), papan tegak, papan atap)
    ("sakura", "kotak", ("クレープ", "lpink", "nputih"), "クレープ", ("CREPE", "nputih", "magenta")),
    ("dindingputih", "kaca", ("古着 USED", "birutua", "nputih"), "古着", None),
    ("kuningtoko", "kotak", ("キャンディ", "nmerah", "nputih"), "あめ", ("CANDY", "lpink", "nputih")),
    ("fuji", "kotak", ("カワイイ服", "nungu", "nputih"), "洋服", None),
    ("salem", "kaca", ("わたあめ", "lbiru", "nputih"), "わたあめ", ("SWEETS", "lkuning", "magenta")),
    ("hijautoko", "kotak", ("アクセサリー", "nkuning", "karet"), "小物", None),
    ("krem", "kotak", ("タピオカ", "noranye", "nputih"), "タピオカ", ("TEA", "nhijau", "nputih")),
    ("dindingabu", "kaca", ("靴下 ソックス", "nmerah", "nputih"), "靴下", None),
    ("magenta", "kotak", ("プリクラ", "nputih", "magenta"), "写真", ("PHOTO", "lkuning", "magenta")),
    ("biru", "kotak", ("雑貨", "nkuning", "karet"), "雑貨", None),
)


def harajuku():
    taman.bahan_taman()
    bahan("hinoki", "#a88462", .85, .22, .9), bahan("hijaulumut", "#5e9a85", .6, .14, .5), bahan("atapdo", "#5e9a85", .6, .14, .5)
    t = Tanah("rumput")
    t.poli("rumput", [(-5, -5), (40, -5), (40, 86), (-5, 86)])   # lantai hutan
    t.poli("kerikil", [(4, 10), (36, 10), (36, 34), (4, 34)])   # halaman aula
    t.jalan("kerikil", [(20, 34), (20, 50), (20, 70), (20, 87)], 10.5)
    t.poli("kerikil", [(2, 56), (38, 56), (38, 66), (2, 66)])
    t.poli("kerikil", [(40.5, -5), (47.5, -5), (47.5, 80), (40.5, 80)])   # rel
    t.poli("beton", [(48, -5), (105, -5), (105, 86), (48, 86)])
    t.poli("ubin", [(62, 72), (105, 72), (105, 86), (62, 86)])   # Takeshita-dori
    t.poli("ubin", [(48, 79), (105, 79), (105, 86), (48, 86)])
    t.poli("trotoar", [(-5, 86), (105, 86), (105, 105), (-5, 105)])
    t.bangun(4000)

    # Meiji Jingu: aula utama, torii kedua, tong persembahan, torii besar
    b.balai(20, 22, 26, 11, atap="atapdo", H=7, tiang="hinoki", dinding="putih", papan="明治神宮", s=.95)
    b.tembok(4, 33, 14.4, 33), b.tembok(25.6, 33, 36, 33)
    torii_kayu(20, 46, .9)
    tong(31.4, 58, 7, (("清酒", "nasi"), ("奉納", "merah"), ("銘酒", "nasi"), ("寿", "biru"), ("御神酒", "nasi")))
    tong(8.6, 58, 5, (), kayu=True)
    torii_kayu(20, 79, 1.35)
    g = G(11, 83, 0, 1, "occ", (.9, .6))   # tugu batu nama kuil
    g.kotak("batu", 0, 0, 0, 2.6, 1.6, .6), g.kotak("batumuda", 0, 0, .6, 1.6, 1, 7.4)
    for i, c in enumerate("明治神宮"):
        g.tulis(c, 0, -.52, 7 - i * 1.5, 1.1, "hitam", tebal=.02)
    g.selesai()
    for kel in (((1, 2), (6, 4), (2, 8), (10, 3), (37, 3), (32, 2), (27, 4), (38, 8), (14, 2), (20, 1), (2, 16), (38, 17), (1, 26), (38, 27)),
                ((1, 60), (38, 54), (2, 54), (39, 62)),
                ((1, 38), (5, 44), (2, 50), (10, 41), (11, 36), (37, 40), (32, 44), (37, 49), (28, 39)),
                ((1, 70), (5, 75), (2, 82), (8, 70), (11, 74), (38, 70), (32, 73), (36, 77), (28, 69), (38, 83))):
        hutan(kel)
    for x, y in ((9, 66.6), (31, 66.6)):
        b.lentera(x, y, 1)
    # rel Yamanote dan stasiun lama
    rel_layang(-5, 79, 44, "keretahijau", z=.4, mulai=.08, gerbong_=3, tegak_=True)
    stasiun_lama(51.5, 86)
    # Takeshita-dori: membentang ke timur dari stasiun; deret depan menghadap jalan, deret belakang menyembul dengan papan atap
    for k, (yf, xs, n0) in enumerate(((40, (58, 72, 86, 100), 6), (56, (58, 70, 82, 94), 5), (72, (70.5, 81, 91.5, 102), 3))):
        for i, xc in enumerate(xs):
            dinding, gaya, nama, tg, atas = TOKO[(4 * k + i) % len(TOKO)]
            w = 2 * abs(dunia(xc + (5.2 if k == 2 else 6), yf)[0] - dunia(xc, yf)[0]) - .2
            gedung_kota(xc, yf, w, 12, n0 + (i % 2), dinding, gaya, nama, [(1 if i % 2 else -1, tg, nama[1], "nputih")], atas if k < 2 or i % 2 == 0 else None, rak=True)
    gapura(67.4, 85.6, "竹下通り", "lpink", "magenta", .95)
    bendera(64, 100, (77.5,))
    b.kios(77.6, 82.6, "#f28fb1", "buah", s=.9), b.kios(95, 82.6, "#8fd3f4", "sayur", s=.9)
    b.nobori(72.4, 82, "#e0559a", "クレープ"), b.nobori(89.6, 82, "#2f67a8", "古着")
    for x, y in ((70, 76), (81, 76), (91.5, 76), (100, 76)):
        neon(x, y, PINK, 650, 6, 2)


    # trotoar depan: halte, rambu, lampu
    kota.SKALA = 1.25
    kota.halte(10, 93.4, .85, tujuan="渋谷・新宿"), kota.mesin_minum(96, 89, "biru")
    kota.SKALA = 1.0
    kota.lampu_taman(((36, 88.6), (88, 88.6), (26.5, 72), (13.5, 52)))
    for x in (60, 84):
        b.bangku(x, 97.4)
    X, Y = dunia(20, 22)
    rakit.LAMPU.append((X, Y - 8, 8, 1400, HANGAT))
    for x, y in ((20, 79), (20, 46), (31.4, 58), (8.6, 58)):
        X, Y = dunia(x, y)
        rakit.LAMPU.append((X, Y - 4, 6, 700, HANGAT))

    # hiasan Natal: peta ini hanya punya versi musim dingin, jadi ikut di semua render
    taman.natal(pohon=((9, 17, .75), (32, 17, .75), (57, 95, .55)), salju=((9.5, 72, .8), (31, 74, .8), (10, 28, .7)), hadiah=((12, 19), (29, 19), (61, 95)),
                untai=([(12, 34), (20, 37), (28, 34)], [(64, 74), (73, 73), (82, 74), (91, 73), (101, 74)], [(8, 87), (20, 87), (32, 87)], [(66, 87), (78, 87), (90, 87), (102, 87)]))

    # isi lahan kosong: deret toko paling belakang dan plaza Natal di antara rel dan Takeshita-dori
    for i, xc in enumerate((60, 73, 86, 99)):
        dinding, gaya, nama, tg, atas = TOKO[(i * 3 + 1) % len(TOKO)]
        w = 2 * abs(dunia(xc + 6, 22)[0] - dunia(xc, 22)[0]) - .2
        gedung_kota(xc, 22, w, 10, 4 + (i % 2), dinding, gaya, nama, [(1 if i % 2 else -1, tg, nama[1], "nputih")], atas, rak=True)
    taman.natal(pohon=((55, 58, 1.0), (63, 66, .55), (51, 30, .7)), salju=((51, 68, .9), (62, 46, .7)), hadiah=((58.5, 62), (52, 58)),
                untai=([(50, 42), (56, 46), (62, 42)], [(50, 72), (56, 75), (64, 72)]), lapak=((52, 48, "クレープ", "#b4383a"),))
