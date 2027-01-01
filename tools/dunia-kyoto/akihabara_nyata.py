"""Peta Akihabara dari denah asli, area wisata saja (satu peta): Electric Town, Kanda Myojin, Manseibashi.

Peta diputar: utara ke KIRI, timur ke ATAS. Chuo-dori jadi jalan mendatar di tengah (diluruskan), gedung tinggi
(Yodobashi, UDX, stasiun) di belakang, deretan barat yang rendah dan kuil di depan. Urutan antar tempat tetap asli.
Jalan, sungai, dan tapak bangunan dari akihabara-nyata.json (diringkas dari keluaran nyata.py):
(c) OpenStreetMap contributors, Overture Maps Foundation (ODbL). Ikon sengaja dibesarkan.
Papan toko memakai sebutan umum, tanpa logo atau merek."""
import json
import math
import os

import numpy as np

import benda as b
import rakit
import sendagi as kota
from akihabara import PAPAN, datar, gacha, gambar, pembatas, tegak
from rakit import Tanah, bahan, dunia, rng

FOLDER = os.path.dirname(os.path.abspath(__file__))
# sumbu Chuo-dori asli: (meter ke selatan, meter ke timur)
CHUO = ((0, 512), (190, 496), (312, 480), (560, 465), (720, 455), (780, 452), (1000, 400))
# jarak dari sumbu ke timur (meter) -> persen y. Dekat jalan direnggangkan, pinggiran dimampatkan.
LINTANG = ((-470, 103), (-320, 91), (-180, 87), (-100, 83), (-40, 76), (0, 60), (40, 49), (80, 45), (135, 37), (220, 27), (320, 18), (480, 2))
TENGAH = 60   # persen y Chuo-dori


def X(s):
    return (s - 170) / 7.5 + 4


def P(e, s):
    """(timur, selatan) asli dalam meter -> persen peta"""
    u = e - np.interp(s, *zip(*CHUO))
    return float(X(s)), float(np.interp(u, *zip(*LINTANG)))


# pintu/alas depan tiap ikon, persen peta
IKON = {
    "yodobashi": (X(622), 19.5), "udx": (43, 39), "daibiru": (54.3, 40), "donki": (35.5, 53), "stasiun": (63, 51.5),
    "jembatan_sobu": (74.2, 60), "radio_kaikan": (81.5, 52.5), "suehirocho": (7, 53),
    "kuil": (10.5, 87), "gerbang_kuil": (20.5, 96), "gachapon": (25, 77), "maid": (34, 78.5), "manga_hitam": (43, 78),
    "retro": (50.5, 83), "game_merah": (59.5, 78.5), "radio_kios": (68.6, 76.5), "maach": (86.5, 90), "manseibashi": (93.3, 60),
}


def lampu(x, y, z, daya, warna=(1, .72, .42)):
    px, py = dunia(x, y)[:2]
    rakit.LAMPU.append((px, py, z, daya, warna))


def G(nama, skala=1, kelas="solid", jari=None):
    return rakit.G(*IKON[nama], 0, skala, kelas, jari)


def jendela(g, w, h, z0=5.4, lantai=2.6, kaca="kacakota", y=-.06):
    k = max(3, int(w / 2.3))
    for z in np.arange(z0, h - 1.7, lantai):
        g.kotak("beton3", 0, y - .02, z - .4, w + .1, .3, .2)
        for j in range(k):
            g.kotak("terang" if rng.random() < (.7 if rakit.MALAM else .18) else kaca, -w / 2 + (j + .5) * w / k, y, z, w / k * .76, .16, 1.6)


def badan(g, w, h, d, m, toko=True, jend=True, **kw):
    """badan gedung: alas, dinding, atap bermesin, lantai toko berkaca"""
    g.kotak("beton2", 0, d / 2, 0, w + .4, d + .4, .35), g.kotak(m, 0, d / 2, .35, w, d, h - .35)
    kota.atap_datar(g, w, d, h)
    kota.ac(g, -w / 4, d * .6, h + .2), kota.ac(g, w / 5, d * .55, h + .2)
    if jend:
        jendela(g, w, h, **kw)
    if toko:
        g.kotak("terang", 0, -.06, .4, w - .8, .2, 3.6)
        for a in np.linspace(-w / 2 + .3, w / 2 - .3, max(4, int(w / 2.8))):
            g.kotak("logam", a, -.22, .35, .2, .2, 3.8)
        g.kotak("karet", 0, -.28, .35, 3, .12, 3.4)


def etalase(g, a0, a1):
    for a in np.arange(a0 + .6, a1 - .4, 1.4):
        g.kotak("nasi", a, -.9, .3, 1.25, .9, .9)
        for i in range(2):
            g.kotak(("biru2", "merah2", "kuning2", "toska2", "pink2", "ungu2")[int(rng.integers(6))], a - .28 + i * .56, -.95, 1.2, .45, .45, rng.uniform(.35, .8))


# ------------------------------------------------------------------ ikon
def radio_kaikan():
    """gedung sepuluh lantai berkisi, papan kuning besar dengan huruf merah di puncak"""
    w, h, d = 14.5, 19, 7
    g = G("radio_kaikan")
    badan(g, w, h, d, "putih2", jend=False)
    for i in range(5):   # lantai kaca penuh berisi papan penyewa
        z = 4.6 + i * 2.05
        g.kotak("terang" if rakit.MALAM else "kacakota", 0, -.08, z, w - 1.2, .18, 1.6)
        for j in range(6):
            g.kotak(("merah2", "biru2", "pink2", "toska2", "jingga2", "ungu2")[(i * 5 + j) % 6], -w / 2 + 1.7 + j * 2.2, -.2, z + .25, 1.3 if (i + j) % 3 else .5, .1, 1.1)
    for a in np.linspace(-w / 2 + .5, w / 2 - .5, 7):
        g.kotak("nasi", a, -.3, 4.4, .18, .2, 10.4)
    datar(g, "秋葉原ラジオ会館", 0, 14.9, w + .4, 3.5, "kuning2", "merah2", y=-.35)
    datar(g, "ホビー・フィギュア", 0, 3.5, w - 2, 1, "merah2", "putih2", y=-.9)
    etalase(g, -w / 2, -2), etalase(g, 2, w / 2)
    g.selesai()


def donki():
    """toko diskon bermuka kuning-hitam, teater idola di lantai atas"""
    w, h, d = 13, 16, 6
    g = G("donki")
    badan(g, w, h, d, "dindinggelap", jend=False)
    datar(g, "激安ディスカウント", 0, 4.4, w + .3, 2.9, "kuning2", "merah2", y=-.35)
    datar(g, "アイドル劇場", 0, 12.4, w - .6, 2.8, "pink2", "putih2", y=-.3)
    tegak(g, "激安", -4.6, 7.8, 2.9, 4.2, "hitam2", "kuning2", y=-.2)
    gambar(g, "bintang", 1.2, 7.8, 7.6, 4.2, "biru2")
    for a in np.linspace(-w / 2 + .6, w / 2 - .6, 11):
        g.gumpal("bohlam", a, -1.3, 4.2, .22, 1, 0, 5), g.gumpal("bohlam", a, -1.3, 7.5, .22, 1, 0, 5)
    etalase(g, -w / 2, -2), etalase(g, 2, w / 2)
    g.selesai()


def udx():
    """menara kaca lebar bergaris mendatar di atas podium"""
    w, d = 17, 5.5
    g = G("udx")
    badan(g, w + 2, 5, d + 1, "beton2", jend=False)
    g.kotak("langit", 0, d / 2 + .4, 5.4, w, d, 14.5)
    for z in np.arange(6.8, 19.5, 1.6):
        g.kotak("nasi", 0, d / 2 + .4, z, w + .25, d + .25, .3)
    for a in np.linspace(-w / 2, w / 2, 6):
        g.kotak("perak", a, .35, 5.4, .22, .2, 14.5)
    g.kotak("beton3", 0, d / 2 + .4, 19.9, w - 1, d - 1, .8)
    datar(g, "UDX", 3.4, 16.4, 7.6, 2.8, "putih2", "biru2", y=.35)
    g.selesai()


def daibiru():
    """menara kaca ramping biru tua"""
    w, d, h = 8.5, 5, 23
    g = G("daibiru")
    badan(g, w, 4, d + .6, "beton3", jend=False)
    g.kotak("kacagelap", 0, d / 2 + .3, 4.2, w, d, h - 4.2)
    for z in np.arange(6.2, h, 2):
        g.kotak("perak", 0, d / 2 + .3, z, w + .14, d + .14, .14)
    g.kotak("perak", -w / 4, .24, 4.2, .24, .2, h - 4.2), g.kotak("perak", w / 4, .24, 4.2, .24, .2, h - 4.2)
    g.kotak("beton3", 0, d / 2 + .3, h, w - 2, d - 2, 1)
    g.selesai()


def yodobashi():
    """toko elektronik raksasa: kotak lebar putih-abu, pita merah, papan besar di atap"""
    w, h, d = 31, 13.5, 8
    g = G("yodobashi")
    badan(g, w, h, d, "dindingputih", jend=False)
    for z in (6.6, 9.2):
        g.kotak("kacakota", 0, -.08, z, w - 1, .16, 1.5)
    g.kotak("merah2", 0, -.1, 11.1, w + .3, .3, .6), g.kotak("merah2", 0, -.1, 4.3, w + .3, .3, .6)
    datar(g, "カメラ・家電の大型店", 0, h + .6, 24, 3.4, "putih2", "merah2", y=.5)
    for a in (-12.6, 12.6):
        tegak(g, "家電", a, 4.9, 3.4, 6.2, "merah2", "putih2", y=-.3)
    g.selesai()


def stasiun():
    """pintu Electric Town: gedung stasiun rendah, kanopi, gerbang tiket, papan hijau JR"""
    w, h, d = 17, 7.6, 5.5
    g = G("stasiun")
    badan(g, w, h, d, "nasi", toko=False, jend=False)
    g.kotak("karet", 0, -.06, .35, 11, .2, 3.8)
    for a in np.linspace(-4.4, 4.4, 6):
        g.kotak("logam", a, -.7, .35, .5, 1.5, 1.5), g.kotak("strip", a, -1.5, 1.3, .34, .06, .28)
    for a in (-7, 7):
        g.kotak("terang", a, -.1, 1, 2.2, .2, 2.8)
    g.kotak("hijau2", 0, -1.2, 4.2, w + .8, 2.6, .35)
    datar(g, "秋葉原駅", -3.6, 4.6, 9.4, 2.4, "putih2", "hitam2", y=-2.1, tebal=.4), datar(g, "電気街口", 4.9, 4.6, 6.8, 2.4, "kuning2", "hitam2", y=-2.1, tebal=.4)
    kota.cakram(g, "nasi", 6.6, -.35, h + 1.2, 1.1, .3, 20), kota.cakram(g, "hijau2", 6.6, -.35, h + 1.2, 1.25, .2, 20)
    g.kotak("hitam2", 6.6, -.62, h + 1.2, .12, .05, .75), g.kotak("hitam2", 6.85, -.62, h + 1.15, .55, .05, .12)
    g.selesai()


def game_merah():
    """gedung game center merah menyala: huruf putih, deretan mesin capit di bawah"""
    w, h, d = 12, 10.8, 4.5
    g = G("game_merah")
    badan(g, w, h, d, "merah2", toko=False, jend=False)
    g.kotak("putih2", 0, -.04, .35, w - .6, .16, 3.4)
    for i, a in enumerate((-4.5, -2.4, 2.4, 4.5)):
        c = ("pink2", "toska2", "kuning2", "ungu2")[i]
        g.kotak(c, a, -.8, .35, 1.8, 1.2, 1), g.kotak("kacabening", a, -.75, 1.35, 1.65, 1, 1.3), g.kotak(c, a, -.8, 2.65, 1.8, 1.2, .45)
        for q in range(3):
            g.gumpal(("putih2", "kuning2", "pink2")[q], a - .45 + q * .45, -1.15, 1.6, .25, 1, 0, 5)
    datar(g, "ゲームセンター", 0, 3.9, w + .4, 2.4, "putih2", "merah2", y=-.35)
    gambar(g, "stik", -2.6, 6.8, 5.6, 3.6, "merah2")
    tegak(g, "ゲーム", 3.2, 6.6, 3, 5.6, "putih2", "merah2", y=-.2)
    for z in (6.6, 9.4):
        g.kotak("putih2", -2.6, -.1, z + .9, 6.2, .2, .2)
    g.selesai()


def manga_hitam():
    """menara hitam penuh koleksi manga dan barang langka"""
    w, h, d = 10.5, 12, 4.5
    g = G("manga_hitam")
    badan(g, w, h, d, "hitam2", jend=False)
    datar(g, "まんが専門館", 0, 8.8, w + .2, 2.6, "hitam2", "kuning2", y=-.3)
    gambar(g, "kucing", -2.4, 4.4, 4.6, 4, "ungu2")
    tegak(g, "コミック", 2.6, 4.2, 3, 4.4, "putih2", "hitam2", y=-.2)
    etalase(g, -w / 2, -1.7), etalase(g, 1.7, w / 2)
    g.selesai()


def retro():
    w, h, d = 8.4, 7.6, 3.8
    g = G("retro")
    badan(g, w, h, d, "biru2", jend=False)
    datar(g, "レトロゲーム", 0, 4.3, w + .2, 2.4, "kuning2", "hitam2", y=-.3)
    gambar(g, "stik", 0, h + .6, 5.4, 3, "hijau2", y=.6)
    g.selesai()


def maid():
    w, h, d = 10, 10.5, 4.5
    g = G("maid")
    badan(g, w, h, d, "sakura", z0=8.4, lantai=5)
    kota.kanopi(g, 0, -.1, 4.1, w - .2, 2, "#ff5fa2")
    datar(g, "メイド喫茶", 0, 5.2, w + .2, 2.7, "putih2", "pink2", y=-.3)
    gambar(g, "kucing", 0, h + .4, 5.4, 3.8, "pink2", y=.8)
    for a in (-4.2, 4.2):
        kota.pot(g, a, -1.4, .8, "azalea")
    g.selesai()
    for dx in (-2.4, 2.6):   # pramusaji di depan pintu
        x, y = IKON["maid"]
        g = rakit.G(x + dx, y + 2.2, 0, 1, "hias")
        g.tiang("hitam2", 0, 0, 0, .65, 1.4, .3), g.kotak("putih2", 0, -.45, .35, .6, .12, .9), g.gumpal("krem", 0, 0, 1.95, .42, 1, 0, 8), g.gumpal("putih2", 0, 0, 2.35, .36, .4, 0, 7)
        g.selesai()


def gachapon():
    w, h, d = 9.5, 8.6, 4
    g = G("gachapon")
    badan(g, w, h, d, "kuning2", jend=False)
    datar(g, "ガチャポン会館", 0, 4.4, w + .2, 2.4, "merah2", "putih2", y=-.3)
    for a, c in ((-2.4, "merah2"), (0, "toska2"), (2.4, "pink2")):   # bola kapsul raksasa di atap
        g.gumpal(c, a, 1.2, h + 1.6, 1.15, 1, 0, 12), g.gumpal("putih2", a, 1.2, h + 1.55, 1.18, .12, 0, 12)
    g.selesai()
    gacha(IKON["gachapon"][0] - 1.2, IKON["gachapon"][1] + 3.6, 3)


def radio_kios():
    """lorong kios komponen radio di bawah rel"""
    g = G("radio_kios", 1, "occ", {"kotak": [6.5, 2]})
    for i, a in enumerate((-4.2, 0, 4.2)):
        g.kotak(("kayumuda", "dindingabu", "kayumuda")[i], a, 1.4, 0, 3.9, 2.6, 3.2)
        g.kotak("terang", a, .05, .8, 3.2, .1, 1.7), g.kotak(("merah2", "hijau2", "biru2")[i], a, -.3, 2.8, 4, 1.4, .25)
        for q in range(6):
            g.kotak(("merah2", "kuning2", "toska2", "putih2")[(i + q) % 4], a - 1.4 + q * .55, -.25, .8, .35, .35, .4 + .2 * (q % 3))
    datar(g, "電子部品・ラジオ", 0, 3.5, 12, 1.9, "kuning2", "hitam2", y=.2)
    g.selesai()


def kuil():
    """Kanda Myojin: aula merah beratap hijau tembaga, lentera, dan spanduk"""
    g = G("kuil")
    g.kotak("batumuda", 0, 3.4, 0, 15, 8.4, 1), g.kotak("merah", 0, 3.6, 1, 11.4, 6, 4.4)
    for a in np.linspace(-5.4, 5.4, 7):
        g.tiang("merah", a, .2, 1, .26, 4.2)
    for a in (-3.6, 0, 3.6):
        g.kotak("shoji", a, .52, 1.2, 2.4, .1, 3)
        g.kotak("emas", a, .44, 4.3, 2.5, .1, .25)
    g.atap("irimoya", 15.4, 10.6, 4.4, 5.2, y=3.4, m="hijautoko", naik=1.1, lekuk=.55, nok="emas")
    g.kotak("hitam", 0, -1.75, 5, 5.4, .2, 1.6), g.tulis("神田明神", 0, -1.9, 5.8, 1.15, "emas")
    for i in range(3):
        g.kotak("batumuda", 0, -1.2 - i * .6, 0, 4.4, .7, 1 - i * .32)
    g.selesai()


def gerbang_kuil():
    """Zuishinmon: gerbang merah dua tingkat berhias emas"""
    g = G("gerbang_kuil", 1, "occ", (4.4, 1))
    for a in (-3.8, -1.7, 1.7, 3.8):
        g.tiang("merah", a, 0, 0, .34, 4.4), g.tiang("merah", a, 2.4, 0, .34, 4.4)
    for a in (-2.75, 2.75):
        g.kotak("putih", a, 1.2, 0, 1.8, 2.2, 3.6)
    g.kotak("merah", 0, 1.2, 4, 8.6, 3.4, .8), g.kotak("emas", 0, -.56, 4.15, 8.7, .1, .35), g.kotak("merah", 0, 1.2, 4.8, 7.2, 2.6, 1.8)
    g.atap("irimoya", 10.4, 5.4, 2.4, 6.5, y=1.2, m="hijautoko", naik=.8, nok="emas")
    g.kotak("hitam", 0, -.3, 4.9, 2.8, .16, 1.1), g.tulis("随神門", 0, -.42, 5.45, .75, "emas")
    g.selesai()
    x, y = IKON["kuil"]
    for dx in (-7.5, 7.5):
        b.lentera(x + dx, y + 4.5, .55), lampu(x + dx, y + 5, 3, 420)
    for i in range(3):
        b.nobori(x - 8.6 + i * 1.7, y + 8.5, ("#d8402a", "#f7f1e4", "#2f7d5b")[i], "神田祭")


def maach():
    """deretan lengkung bata merah tua bekas stasiun Manseibashi, di tepi sungai Kanda"""
    bahan("batamerah", "#a8452f", .9, .3), bahan("batatua", "#7e3426", .9, .3)
    g = G("maach", 1, "occ", {"kotak": [11, 2.6]})
    w, n = 21, 5
    g.kotak("batamerah", 0, 2, 0, w, 4, 5.2)
    for i in range(n):
        a = -w / 2 + (i + .5) * w / n
        kota.cakram(g, "putih2", a, -.02, 2.4, 1.65, .14, 20), kota.cakram(g, "kacakota", a, -.1, 2.4, 1.35, .14, 20)
        g.kotak("putih2", a, -.06, 0, 3.3, .14, 2.4), g.kotak("terang", a, -.14, .2, 2.7, .14, 2.2)
        g.kotak("logam", a, -.24, .2, .14, .06, 3.4)
    for i in range(n + 1):
        g.kotak("batatua", -w / 2 + i * w / n, -.2, 0, .7, .5, 5.2)
    g.kotak("batumuda", 0, 2, 5.2, w + .5, 4.6, .45)
    datar(g, "旧万世橋駅", 0, 5.9, 10, 2, "putih2", "hitam2", y=1)
    for a in np.linspace(-w / 2 + 1, w / 2 - 1, 5):
        g.tiang("logam", a, .4, 5.6, .08, 1), g.kotak("logam", a, .4, 6.5, 3.8, .08, .12)
    g.selesai()


def manseibashi():
    """jembatan batu: pagar tebal dan tiang lampu di kedua sisi jalan"""
    x = IKON["manseibashi"][0]
    for y, nama in ((TENGAH - 5.2, True), (TENGAH + 5.4, False)):
        g = rakit.G(x, y, 0, 1, "occ", {"kotak": [5.6, .6]})
        g.kotak("batumuda", 0, 0, 0, 11, 1, .5), g.kotak("batumuda", 0, 0, 1.7, 11, 1.1, .45)
        for a in np.linspace(-4.4, 4.4, 9):
            g.tiang("batumuda", a, 0, .5, .22, 1.3)
        for a in (-5.6, 5.6):
            g.kotak("batu", a, 0, 0, 1.5, 1.5, 3), g.kotak("batumuda", a, 0, 3, 1.8, 1.8, .4)
            g.tiang("besi", a, 0, 3.4, .16, 1.6), g.gumpal("bohlam", a, 0, 5.4, .55, 1, 0, 8)
        if not nama:
            g.kotak("putih2", 0, -.65, .3, 7, .2, 2.3), g.tulis("万世橋", 0, -.8, 1.45, 1.8, "hitam2", gemuk=.03)
        g.selesai()
    lampu(x, TENGAH, 5, 600)


def suehirocho():
    """pintu kereta bawah tanah di ujung utara"""
    g = G("suehirocho", 1, "occ", (3, 1.4))
    g.kotak("beton3", 0, 1.4, 0, 5.6, 3, .4)
    for a in (-2.5, 2.5):
        g.kotak("kacabening", a, 1.4, .4, .2, 2.8, 2.8)
    g.kotak("karet", 0, 2.7, .4, 4.8, .2, 2.6), g.kotak("jingga2", 0, 1.4, 3.2, 5.8, 3.2, .35)
    datar(g, "末広町駅", 0, 3.6, 7.4, 1.9, "putih2", "hitam2", y=.1)
    g.selesai()


# ------------------------------------------------------------------ rel layang
def jalur_layang(p1, p2, z, warna, gerbong, mulai, badan_="perak", dek=("bajahijau", "bajatua"), lebar=1.0):
    """jembatan rel dari p1 ke p2 (persen) dengan satu rangkaian kereta"""
    A, B = (np.array(dunia(*p)[:2]) for p in (p1, p2))
    v = B - A
    L = float(np.linalg.norm(v))
    yaw = math.degrees(math.atan2(v[1], v[0]))
    g = rakit.G(*p1, yaw, 1, "occ", {"kotak": [.1, .1]})
    utama, rusuk, s2 = *dek, 1.9 * lebar
    g.kotak(utama, L / 2, 0, z, L, s2 * 2, 1), g.kotak(rusuk, L / 2, -s2, z - .15, L, .2, .3), g.kotak(rusuk, L / 2, -s2, z + 1, L, .2, .3)
    for o in (-s2 * .42, s2 * .42):   # batang rel dan bantalan
        g.kotak("besi", L / 2, o, z + 1, L, .16, .1)
    for a in np.arange(.6, L, 1.2):
        g.kotak("kayutua", a, 0, z + .96, .4, s2 * 1.3, .08)
    for a in np.arange(1, L, 2.4):
        g.kotak(rusuk, a, -s2 - .02, z, .22, .2, 1)
    for a in np.arange(4, L, 11):
        x, y = rakit.persen((*(A + v * a / L), 0))
        if abs(y - TENGAH) < 6:   # tiang tidak berdiri di tengah Chuo-dori
            continue
        g.tiang(utama, a, 0, 0, .55 * lebar, z, n=10), g.kotak("beton3", a, 0, 0, 1.7, 1.7, .5)
    for i in range(gerbong):
        a = L * mulai + i * 9.4
        k = 2.6 * lebar
        g.kotak(badan_, a, 0, z + 1.15, 9, k, 2.4), g.kotak("dakterang", a, 0, z + 3.55, 8.7, k - .4, .3), g.kotak(warna, a, 0, z + 1.4, 9.04, k + .06, .75), g.kotak("logam", a, 0, z + 3.85, 3, k - 1, .35)
        for q in np.linspace(-3.4, 3.4, 5):
            for s in (-k / 2 - .03, k / 2 + .03):
                g.kotak("terang" if rakit.MALAM else "kaca", a + q, s, z + 2.4, 1.15, .06, .95)
    g.selesai()


# ------------------------------------------------------------------ tanah, kota, isi
def baca():
    with open(os.path.join(FOLDER, "akihabara-nyata.json")) as f:
        return json.load(f)


LEBAR = {"motorway": 3, "trunk": 2.8, "primary": 2.8, "secondary": 2.2, "tertiary": 1.8, "pedestrian": 1.4}
JALAN_UTAMA = [(-4, TENGAH), (30, TENGAH), (60, TENGAH), (104, TENGAH)]
KUIL_HALAMAN = [(-2, 73), (17, 73), (31, 88), (31, 104), (-2, 104)]


def padat(q, n=8):
    """titik tambahan di tiap ruas supaya pelurusan Chuo-dori ikut melengkungkan jalan dan sungai"""
    return [(a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n) for a, c in zip(q, q[1:]) for i in range(n)] + [q[-1]]


def tanah(d):
    t = Tanah("beton")
    sungai = [[P(*p) for p in padat(q + q[:1])] for q in d["air"] if len(q) > 12]
    jalan = []
    for jenis, q, _ in d["jalan"]:
        q2 = [P(*p) for p in padat(q)]
        if all(abs(y - TENGAH) < 4.5 for _, y in q2):   # Chuo-dori digambar sendiri
            continue
        jalan.append((jenis, q2))
    for jenis, q in jalan:
        if jenis in LEBAR:
            t.jalan("trotoar", q, LEBAR[jenis] + 1.1)
    for jenis, q in jalan:
        t.jalan("aspal", q, LEBAR.get(jenis, .9))
    for q in d["taman"]:
        t.poli("rumput", [P(*p) for p in q])
    t.poli("batu", KUIL_HALAMAN)
    t.poli("kerikil", [(2, 88), (19, 88), (24, 104), (2, 104)])
    for q in sungai:
        t.poli("air", q)
    for q in d["air"]:   # garis tengah sungai: dilebarkan supaya sungai Kanda terbaca
        if len(q) <= 12:
            t.jalan("air", [P(*p) for p in padat(q)], 3.6)
    for jenis, q in jalan:   # jembatan menyeberangi sungai
        if jenis in LEBAR:
            t.jalan("air", q, LEBAR[jenis] + .6, 0)
    t.jalan("air", JALAN_UTAMA, 9.6, 0)
    t.jalan("trotoar", JALAN_UTAMA, 10.4)
    t.jalan("aspal", JALAN_UTAMA, 6.6)
    t.poli("ubin", [(59, 52), (68.5, 52), (68.5, 55.5), (59, 55.5)])   # alun-alun depan stasiun
    kota.garis_putus(t, [(-3, TENGAH), (103, TENGAH)], 1.4, 1.2, .22)
    for x in (15, 39, 69):   # zebra cross
        for i in range(8):
            y = TENGAH - 3.6 + i * .95
            t.poli("marka", [(x - 1.6, y), (x + 1.6, y), (x + 1.6, y + .5), (x - 1.6, y + .5)])
    t.bangun(0)
    return jalan, sungai


def dalam_poli(q, poli):
    x, y = q
    ada = False
    for i in range(len(poli)):
        (x1, y1), (x2, y2) = poli[i - 1], poli[i]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            ada = not ada
    return ada


# ruang kosong untuk ikon: (x0, x1, y0, y1) persen
KOSONG = ((53, 76, 10, 20.5), (36, 52, 30, 42), (50, 61, 34, 43), (30, 41, 43, 55), (54, 72, 40, 55), (75, 88, 40, 55), (2, 12, 47, 55),
          (20, 30, 64, 85), (30, 48, 65, 80), (47, 56, 68, 85), (55, 73, 64, 81), (-2, 33, 70, 104), (74, 100, 78, 104), (88, 100, 50, 72))

DINDING = ("dindingputih", "krempucat", "dindingabu", "cokelatmuda", "dindinggelap", "salem", "beton2", "biru", "krem", "langit")
ATAP = ("dakabu", "dakterang", "dakhijau", "beton3", "dakabu")


def gedung_kota(d, sungai):
    """tapak asli diekstrusi sebagai latar: tinggi di belakang, rendah di depan supaya ikon dan jalan terlihat"""
    g = rakit.G(50, 50, 0, 1, "solid", {"kotak": [.1, .1]})
    g.M = rakit.Matrix.Identity(4)
    ada = []
    for i, (q, lantai) in enumerate(d["gedung"]):
        pq = [P(*p) for p in q]
        cx, cy = np.mean(pq, 0)
        xs, ys = [p[0] for p in pq], [p[1] for p in pq]
        if not (-3 < cx < 103 and -2 < cy < 103) or max(xs) - min(xs) > 11:
            continue
        if any(min(xs) < x1 and max(xs) > x0 and min(ys) < y1 and max(ys) > y0 for x0, x1, y0, y1 in KOSONG):
            continue
        if min(ys) < TENGAH + 6 and max(ys) > TENGAH - 6:   # Chuo-dori bebas
            continue
        if any(dalam_poli(p, s) for p in [(cx, cy), *pq] for s in sungai) or (25 < cy < 31):   # sungai dan rel JR
            continue
        if cy > 66 and (i % 3 == 0):
            continue
        ada.append((cx, cy))
        Q = np.array([dunia(*p)[:2] for p in pq])
        if sum(Q[j - 1][0] * Q[j][1] - Q[j][0] * Q[j - 1][1] for j in range(len(Q))) < 0:
            Q = Q[::-1]
        H = (lantai or 4 + i % 5) * (.95 if cy < 45 else .7)
        H = min(H, 11) if cy < 25 else min(H, 8) if cy < 56 else min(H, 3.6)
        H = max(H, 2.2)
        m = len(Q)
        g.mesh(DINDING[i * 7 % len(DINDING)], [(*p, 0) for p in Q] + [(*p, H) for p in Q], [(j, (j + 1) % m, (j + 1) % m + m, j + m) for j in range(m)])
        g.mesh(ATAP[i * 3 % 5], [(*p, H) for p in Q], [tuple(range(m))])
        pusat = Q.mean(0)
        if H > 3:
            g.kotak("logam", *pusat, H, 1.1, .8, .45)
        for j in range(m):
            a, c = Q[j], Q[(j + 1) % m]
            v = c - a
            L = np.linalg.norm(v)
            if L < 1.3 or v[0] / L < .4:
                continue
            o = np.array([v[1], -v[0]]) / L * .07
            rot = math.atan2(v[1], v[0])
            for z in np.arange(.5, H - .9, 1.5):
                g.kotak("terang" if rng.random() < (.6 if rakit.MALAM else .15) else "kacakota", *((a + c) / 2 + o), z, L - .5, .07, .7, rot=rot)
            if H > 5 and i % 3 == 0 and L > 2.4:   # papan nama tegak khas Akihabara
                s = a + v * .82 + o * 5
                g.kotak(("merah2", "biru2", "kuning2", "pink2", "toska2", "ungu2", "jingga2")[i % 7], *s, 2, .9, .35, H - 2.4, rot=rot)
    g.selesai()
    return ada


def orang(n=46):
    """pejalan kaki di hari bebas kendaraan"""
    g = rakit.G(50, 50, 0, 1, "hias")
    O = np.array(dunia(50, 50)[:2])
    r = np.random.default_rng(11)
    for i in range(n):
        x, y = r.uniform(2, 88), TENGAH + r.uniform(-4.4, 4.4)
        q = np.array(dunia(x, y)[:2]) - O
        g.tiang(("biru2", "merah2", "nasi", "hitam2", "toska2", "pink2", "kuning2")[i % 7], *q, 0, .42, 1.15, .24, 7)
        g.gumpal("krem", *q, 1.55, .36, 1, 0, 6), g.gumpal("karet" if i % 4 else "kayu", q[0], q[1] + .05, 1.74, .36, .65, 0, 6)
    g.selesai()


def payung(x, y, warna):
    g = rakit.G(x, y, 0, 1, "occ", (.4, .4))
    g.tiang("logam", 0, 0, 0, .1, 2.5), g.tiang(warna, 0, 0, 2.4, 1.7, .6, .1, 10)
    g.kotak("nasi", 0, 0, .9, 1, 1, .15), g.tiang("logam", 0, -.3, 0, .1, .9)
    g.selesai()


def akihabara_nyata():
    """satu peta wisata Akihabara"""
    kota.bahan_kota()
    for n, w in PAPAN.items():
        bahan(n, w, .6, .02, nyala=0 if n == "hitam2" else (.13 if rakit.MALAM else .2) if n == "putih2" else .2 if rakit.MALAM else .25)
    bahan("bohlam", "#ffe08a", .5, 0, nyala=2.2), bahan("bajahijau", "#1f8a55", .55, .06), bahan("bajatua", "#176b43", .55, .06), bahan("perak", "#d5dade", .4, .04)
    bahan("kacakota", "#4f86ab", .12, .08), bahan("kacagelap", "#2f567d", .12, .08), bahan("beton2", "#d6dade", .8, .04), bahan("beton3", "#bcc3ca", .8, .04)
    bahan("hijaumuda", "#8fd13f", .6, .02), bahan("strip", "#c9f3ff", .6, 0, nyala=1.6), bahan("langit", "#8fc8ee", .5, .06)

    d = baca()
    _, sungai = tanah(d)
    gedung_kota(d, sungai)

    radio_kaikan(), donki(), udx(), daibiru(), yodobashi(), stasiun()
    game_merah(), manga_hitam(), retro(), maid(), gachapon(), radio_kios()
    kuil(), gerbang_kuil(), maach(), manseibashi(), suehirocho()

    jalur_layang((-3, 28), (103, 28), 2.8, "hijaumuda", 6, .04, dek=("beton3", "beton2"))   # Yamanote: kereta hijau muda
    x = IKON["jembatan_sobu"][0]
    jalur_layang((x - .4, 103), (x + .2, 29), 5.4, "kuning2", 3, .36, "kuning2", lebar=.9)   # Sobu: garis kuning, melintas di atas Chuo-dori
    g = rakit.G(47, TENGAH - 5.2, 0, 1, "occ", {"kotak": [6, .4]})
    for a in (-7.4, 7.4):
        g.tiang("merah2", a, 0, 0, .3, 7.4)
    datar(g, "秋葉原電気街", 0, 5, 15, 2.8, "putih2", "merah2", y=.2, tebal=.4)
    g.selesai()

    orang()
    for x, y, m in ((11, 63.6, "merah2"), (47, 63.8, "toska2"), (55, 56.8, "kuning2"), (78, 63.6, "pink2")):
        payung(x, y, m)
    pembatas(3.5, TENGAH + 1), pembatas(86.5, TENGAH + 1)
    for x in (13, 19, 29):
        b.pohon(x, 54.2, "daun", .5)
    for x in (5, 16, 30, 39, 56, 66, 82):
        b.pohon(x, 66.2, "sakura" if x % 2 else "daun", .5)
    for x, y, s in ((2.5, 79, .85), (18.5, 80, .8), (3, 96, .75), (29, 91, .7), (31, 99, .8), (17, 75, .6)):
        b.pohon(x, y, "sakura", s)
    for x, y in ((38, 90), (45, 94), (53, 92), (60, 96), (66, 88), (76, 95), (70.5, 92), (79.5, 99), (97, 78), (98.5, 92), (96, 101), (69, 99)):
        b.pohon(x, y, "sakura", .6)
    b.torii(29.5, 96.5, .55)
    for x in (8, 22, 37, 51, 66, 79):   # lampu jalan
        for y in (TENGAH - 5, TENGAH + 5):
            g = rakit.G(x, y, 0, 1, "occ", (.3, .3))
            g.tiang("besi", 0, 0, 0, .14, 4.6), g.kotak("bohlam", 0, 0, 4.6, .9, .5, .4)
            g.selesai()
        lampu(x, TENGAH, 7, 700)
    for nama in ("radio_kaikan", "donki", "udx", "stasiun", "game_merah", "manga_hitam", "maid", "gachapon", "kuil", "gerbang_kuil", "maach", "yodobashi", "retro"):
        x, y = IKON[nama]
        lampu(x, y + 3.5, 5, 520)
