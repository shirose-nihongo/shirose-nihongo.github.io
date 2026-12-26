"""Bagian dalam Sekolah Shirose: lobi (aula) dengan sembilan pintu kelas + loket JLPT, dan sembilan ruang kelas."""
import math

import numpy as np

import rakit
import ruang
import sendagi as kota
from rakit import bahan, kain
from ruang import K, P, R, SUDUT, WARNA, apar, bendera, boneka, buku, cahaya, cangkang, karpet, meja_bulat, pigura, tas, tempat_sampah, tumpukan

# urutan pintu di lobi, kiri ke kanan: (id kelas, papan nama, warna). Titik pintu di js/dunia.js (PINTU_AULA) memakai urutan & jarak ini.
PINTU = (("kana", "かな", "sakura"), ("n5", "N5", "kuningcat"), ("n4", "N4", "hijautoko"), ("n3", "N3", "biru"), ("n2", "N2", "fuji"), ("n1", "N1", "tomat"), ("jft", "JFT", "jingga"), ("kaiwa", "会話", "birulangit"), ("mensetsu", "面接", "kayutua"))
JARAK = 6.9


def bahan_kelas():
    ruang.bahan_ruang()
    bahan("papanhijau", "#2f6650", .9, .05)
    bahan("birulangit", "#a8d8f6", .6, .05)   # warna cat, tidak menggelap saat malam seperti "langit"
    bahan("kapur", "#fffdf4", .9, 0, nyala=.25)


def jam(d, x, z):
    kota.cakram(d, "kayutua", x, -.1, z, .85, .12, 20), kota.cakram(d, "nasi", x, -.24, z, .7, .05, 20)
    d.kotak("hitam", x, -.34, z, .07, .04, .5), d.kotak("hitam", x + .17, -.34, z - .03, .36, .04, .07)


def jendela(d, x, w):
    d.kotak("putih", x, 0, 3.7, w, .3, 5.2), d.kotak("langit", x, -.2, 4, w - .8, .15, 4.6)
    d.kotak("putih", x, -.35, 4, .22, .15, 4.6), d.kotak("putih", x, -.35, 6.4, w - .8, .15, .2)
    for s in (-1, 1):
        for i in range(3):
            d.kotak(kain("#f4e3bd"), x + s * (w / 2 - i * .36), -.5 - .12 * (i % 2), 3.3, .34, .3, 5.9)


def papan_tulis(d, baris, w=23):
    """papan tulis di tengah dinding belakang; baris = [(teks, ukuran, warna)] dari atas ke bawah"""
    d.kotak("kayutua", 0, -.05, 3.1, w, .25, 6), d.kotak("papanhijau", 0, -.2, 3.4, w - .7, .1, 5.4), d.kotak("kayumuda", 0, -.55, 3, w, .8, .2)
    for a, m in ((-7, "kapur"), (-6, "kuningcat"), (-5, "sakura")):
        d.kotak(m, a, -.6, 3.2, .7, .16, .16)
    d.kotak("biru", 6.5, -.6, 3.2, 1.5, .5, .4)
    z = 8.75
    for teks, u, m in baris:
        z -= u * .62
        d.tulis(teks, 0, -.3, z, u, m, tebal=.01)
        z -= u * .6


def poster(d, x, z, teks, m, w=2.6, h=3.4):
    d.kotak("nasi", x, -.1, z, w, .08, h), d.kotak(m, x, -.16, z + h - .6, w, .05, .6), d.tulis(teks, x, -.2, z + (h - .6) / 2, min(1.7, w * .92 / max(1, len(teks))), "hitam", tebal=.01)


def podium(m):
    g = R(0, 11.4, 6.4, 2.6)
    g.kotak("kayumuda", 0, 1.3, 0, 6, 2.4, 3.3), g.kotak("kayutua", 0, 1.3, 3.3, 6.4, 2.7, .25), g.kotak(m, 0, .06, .5, 5, .1, 2.2), g.tulis("白瀬", 0, -.04, 1.6, 1.2, "nasi")
    g.kotak("biru", -1.6, 1.2, 3.55, 1.7, 1.2, .25), g.kotak("nasi", .4, 1.2, 3.55, 1.7, 1.2, .08), g.tiang("tomat", 2.3, 1.4, 3.55, .3, .6, n=12)
    g.selesai()


def kursi(g, x, y, m, balik=False):
    """kursi sekolah; menghadap papan (sandaran di depan kamera) atau dibalik"""
    s = 1.55 if balik else .1
    g.kotak(m, x, y + .85, 1.6, 1.9, 1.7, .25), g.kotak(m, x, y + s, 2.4, 1.9, .2, 1.3)
    for a in (-.8, .8):
        g.kotak("logam", x + a, y + s, 0, .16, .16, 2.5), g.kotak("logam", x + a, y + 1.65 - s, 0, .16, .16, 1.6)


def meja(g, x, y, w, d, m, isi="buku"):
    g.kotak("kayumuda", x, y + d / 2, 2.8, w, d, .28), g.kotak(m, x, y + .02, 2.82, w, .06, .24)
    for a in (-1, 1):
        for q in (.25, d - .25):
            g.kotak("logam", x + a * (w / 2 - .2), y + q, 0, .18, .18, 2.8)
    if isi == "buku":
        g.kotak("nasi", x - .5, y + d / 2, 3.08, 1.7, 1.2, .08), g.kotak(m, x + 1.1, y + d / 2 + .1, 3.08, .9, 1.2, .3), g.kotak("tomat", x + .42, y + d / 2, 3.1, .1, 1, .1)
    elif isi == "komputer":
        g.kotak("karet", x, y + d - .7, 3.08, 1, .6, .4), g.kotak("karet", x, y + d - .7, 3.4, 3, .2, 2), g.kotak("layar", x, y + d - .84, 3.55, 2.7, .06, 1.7)
        g.kotak("nasi", x - .2, y + .7, 3.08, 1.9, .7, .12), g.kotak("nasi", x + 1.3, y + .7, 3.08, .4, .55, .16)


def bangku(x, y, m, isi="buku", w=4.8):
    g = R(x, y, w, 4.4)
    for a in ((0,) if w < 8 else (-3.4, 0, 3.4)):
        kursi(g, a, 0, m)
        if a:
            g.kotak("nasi", a - .4, 3.2, 3.08, 1.7, 1.2, .08), g.kotak(m, a + .95, 3.3, 3.08, .8, 1.2, .3)
    meja(g, 0, 2, w, 2.4, m, isi)
    r = rakit.rng   # barang murid: ransel, botol minum, kotak pensil, buku; tiap meja berbeda
    if r.random() < .7:
        tas(g, w / 2 + .35, 2.6, .2, WARNA[int(r.integers(8))], .78)
    if r.random() < .6:
        g.tiang(WARNA[int(r.integers(8))], -w / 2 + .5, 3.9, 3.08, .22, .85, n=12), g.tiang("nasi", -w / 2 + .5, 3.9, 3.9, .16, .2, n=10)
    g.kotak(WARNA[int(r.integers(8))], -w / 2 + .75, 2.6, 3.08, .95, .4, .24, rot=r.uniform(-.3, .3))
    g.tabung("kuningcat", [(-.2, 2.7, 3.14), (.5, 3, 3.14)], .05, 5)
    g.selesai()


def rak(x, y, w=5):
    """rak buku merapat ke dinding samping"""
    g = R(x, y, w, 3)
    g.kotak("kayutua", 0, 2.7, 0, w, .4, 6.6)
    for s in (-1, 1):
        g.kotak("kayutua", s * (w / 2 - .12), 1.5, 0, .24, 2.8, 6.6)
    for z in (0, 1.65, 3.3, 4.95, 6.5):
        g.kotak("kayutua", 0, 1.5, z, w, 2.8, .2)
    for z in (.2, 1.85, 3.5, 5.15):
        buku(g, 0, .9, z, w - .7, 1.35)
    g.selesai()


def tanaman(*titik):
    for x, y, s in titik:
        g = R(x, y, 2, 2)
        ruang.tanam(g, 0, .8, s, int(rakit.rng.integers(3)))
        g.selesai()


def keset(teks, m="biru"):
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")
    g.kotak(m, 0, -21.8, 0, 7.6, 3.6, .1), g.tulis(teks, 0, -21.8, .12, 1.15, "nasi", 0)
    g.selesai()


def lampu(warna=(1, .9, .74), daya=5600):
    for x in (-16, 0, 16):
        for y in (-14, 4):
            cahaya(x, y, 10.6, daya, warna)


# ---------------------------------------------------------------- lobi
def aula():
    bahan_kelas()
    cangkang(64, -24, 17, 10.5, "ubin", "krem", "kayutua", 5, "kampus")
    d = R(0, 16.9, kelas="solid")
    d.kotak("strip", 0, -.3, 10, 62, .4, .14)
    for i, (_, nama, m) in enumerate(PINTU):   # pintu geser kayu berkaca, papan nama kelas di atasnya
        x = (i - 4) * JARAK
        d.kotak("kayutua", x, -.05, 0, 5.7, .3, 7.4)
        for s in (-1, 1):
            d.kotak("kayumuda", x + s * 1.28, -.26, .15, 2.5, .16, 6.9), d.kotak("strip" if rakit.MALAM else "kacabening", x + s * 1.28, -.36, 3.2, 1.8, .06, 3.2), d.kotak("kayutua", x + s * 1.28, -.4, 4.7, 1.8, .06, .14)
            d.kotak("papan", x + s * 1.28, -.36, .7, 1.8, .06, 1.9), d.kotak("logam", x + s * .3, -.42, 2.7, .16, .12, .9)
        d.kotak(m, x, -.45, 7.7, 4.6, .3, 1.7), d.tulis(nama, x, -.65, 8.55, 1.35, "hitam" if m in ("kuningcat", "sakura", "birulangit", "jingga") else "nasi")
    d.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")   # lambang sekolah di lantai + keset
    for m, r_, z in (("biru", 6.4, 0), ("nasi", 5.8, .03), ("sakura", 4.6, .06), ("nasi", 2.7, .09)):
        g.tiang(m, 0, -5, z, r_, .06, n=48)
    g.tulis("白瀬", 0, -5, .18, 2.2, "biru", 0)
    for i in range(7):
        g.kotak("kuningcat", 0, 5.4 + i * 1.5, 0, 1.6, 1.2, .03)   # ubin pemandu ke pintu kelas
    g.selesai()
    keset("白瀬学校")
    g = R(20, -7, 16, 3.2)   # loket pendaftaran JLPT
    g.kotak("kayumuda", 0, 1.6, 0, 16, 3.2, 3.4), g.kotak("tomat", 0, -.04, 1, 16, .12, 1.5), g.kotak("kayutua", 0, 1.6, 3.4, 16.4, 3.6, .25), g.tulis("受付  JLPT 申込", 0, -.16, 1.75, 1.1, "nasi")
    g.kotak("karet", 4.6, 2, 3.75, 3, .18, 2), g.kotak("layar", 4.6, 1.88, 3.9, 2.7, .06, 1.7), g.kotak("karet", 4.6, 1.9, 3.65, 1.4, .9, .1)
    for i, m in enumerate(("kuningcat", "hijautoko", "biru", "fuji", "tomat")):   # formulir N5-N1
        g.kotak(m, -6.6 + i * 1.5, 1.4, 3.65, 1.2, 1.5, .25), g.kotak("nasi", -6.6 + i * 1.5, 1.4, 3.9, 1, 1.3, .04), g.tulis(f"N{5 - i}", -6.6 + i * 1.5, 1.4, 3.96, .6, "hitam", 0, .01)
    g.tiang("nasi", 1.6, 1.4, 3.65, .3, .6, .4, 12), g.tiang("sakura", 7.2, 1.6, 3.65, .35, .7, .45, 12), g.gumpal("sakura", 7.2, 1.6, 4.8, .65, .9, .2, 7)
    g.selesai()
    g = R(-22, -7.4, 12, 1.6)   # papan pengumuman beroda
    for a in (-5.4, 5.4):
        g.kotak("logam", a, .7, 0, .25, .25, 7), g.kotak("logam", a, .7, 0, .3, 1.8, .2)
    g.kotak("kayutua", 0, .7, 2.2, 11, .3, 4.9), g.kotak("anyam", 0, .5, 2.5, 10.4, .1, 3.6), g.kotak("hijautoko", 0, .5, 6, 11, .2, 1.1), g.tulis("お知らせ", 0, .36, 6.55, .9, "nasi")
    for a, z, m in ((-4.2, 4.2, "nasi"), (-2.4, 4.4, "kuningcat"), (-.4, 4.1, "sakura"), (1.7, 4.4, "nasi"), (3.9, 4.1, "birulangit"), (-3.6, 2.7, "jingga"), (-1.4, 2.7, "nasi"), (.8, 2.7, "birulangit"), (3, 2.7, "nasi")):
        g.kotak(m, a, .42, z, 1.5, .05, 1.2), g.kotak("tomat", a, .38, z + 1.05, .16, .05, .16)
    g.selesai()
    g = R(-22, -20, 13, 2.6)   # rak sepatu (getabako)
    g.kotak("kayumuda", 0, 1.4, 0, 13, 2.4, .2), g.kotak("kayumuda", 0, 2.5, 0, 13, .2, 4.4)
    for z in (1.4, 2.8, 4.3):
        g.kotak("kayumuda", 0, 1.4, z, 13, 2.4, .18)
    for i in range(8):
        g.kotak("kayumuda", -6.4 + i * 1.83, 1.4, 0, .16, 2.4, 4.4)
        for j, z in enumerate((.2, 1.58, 2.98)):
            if i < 7 and (i * 3 + j) % 4:
                for q in (-.32, .32):
                    g.kotak(WARNA[(i * 2 + j) % 9], -5.5 + i * 1.83 + q, 1, z, .5, 1.5, .5)
    g.selesai()
    for x in (15.5, 25):   # bangku tunggu depan loket
        g = R(x, -20, 8, 2)
        g.kotak("kayumuda", 0, 1, 1.5, 7.6, 1.9, .35)
        for a in (-3, 3):
            g.kotak("besi", a, 1, 0, .3, 1.6, 1.5)
        g.selesai()
    g = R(-26.5, 4, 8, 2.6)   # lemari piala
    g.kotak("kayutua", 0, 1.3, 0, 8, 2.6, 2.2), g.kotak("kayutua", 0, 2.5, 2.2, 8, .2, 3), g.kotak("kayutua", 0, 1.3, 5.1, 8.3, 2.8, .25)
    for a, s in ((-2.7, .9), (0, 1.2), (2.7, 1)):
        g.kotak("kayumuda", a, 1.2, 2.2, 1.1, 1.1, .4), g.tiang("emas", a, 1.2, 2.6, .12, .6 * s), g.tiang("emas", a, 1.2, 2.6 + .6 * s, .3, .9 * s, .65, 14)
    g.selesai()
    for x, m in ((-19.4, "tomat"), (-15.8, "biru")):   # mesin minuman
        g = R(x, 4, 3.4, 2.6)
        g.kotak(m, 0, 1.3, 0, 3.3, 2.6, 6.6), g.kotak("strip", 0, -.04, 3.1, 2.8, .1, 3), g.kotak("nasi", 0, -.05, .5, 2.8, .1, 1.5), g.kotak("karet", -.3, -.12, .7, 1.7, .08, .7)
        for z in (3.3, 4.3, 5.2):
            for k in range(5):
                g.tiang(WARNA[(k + int(z * 2)) % 8], -1.05 + k * .52, -.2, z, .18, .62, n=10)
            g.kotak("nasi", 0, -.14, z - .12, 2.7, .2, .08)
        for k in range(5):
            g.kotak("terang", -1.05 + k * .52, -.12, 2.4, .3, .06, .2)
        g.selesai()
    karpet(20, -12.6, 17, 4.4, "#2f67a8", "#f0d9a8"), karpet(-22, -11.6, 13, 3.4, "#b83a2c", "#f0d9a8")
    g = R(10.2, -9.4, 1.8, 1.6)   # payung
    g.tiang("logam", 0, .8, 0, .75, 1.6, .8, 18)
    for k, m in enumerate(("biru", "tomat", "kuningcat", "hijautoko")):
        a = k * 1.6
        g.tabung(m, [(math.cos(a) * .2, .8 + math.sin(a) * .2, .2), (math.cos(a) * .4, .8 + math.sin(a) * .4, 3)], [.08, .2], 8), g.tabung("kayutua", [(math.cos(a) * .4, .8 + math.sin(a) * .4, 3), (math.cos(a) * .45, .8 + math.sin(a) * .45, 3.7)], .07, 6)
    g.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")
    for x, y, m in ((-7, -18.6, "biru"), (6.6, -18.4, "tomat")):
        for q in (-.45, .45):
            g.kotak(m, x + q, y, .02, .7, 1.7, .16), g.kotak("nasi", x + q, y + .25, .16, .74, .5, .2)
    g.selesai()
    apar(30.6, 9.4), tempat_sampah(12.4, 3.2, "abu")
    tanaman((29.6, 3, 1.4), (9.6, 3, 1.1), (-12, 3, 1.1), (9, -20.6, 1.1), (-13.6, -20.6, 1.1), (29.8, -11, 1.2))
    for x in (-24, -8, 8, 24):
        for y in (-14, 5):
            cahaya(x, y, 10.8, 5600, (1, .93, .8))


# ---------------------------------------------------------------- kelas
def dasar(baris, m, kiri, kanan, salam, alas=True):
    """ruang kelas kayu: papan tulis, dua jendela, poster, jam, meja guru; kiri/kanan = [(teks poster, warna)]"""
    bahan_kelas()
    cangkang(54, -24, 17, 10.5, "kayu", "krem", "kayutua", 4, "kampus")
    d = R(0, 16.9, kelas="solid")
    papan_tulis(d, baris)
    jendela(d, -21.5, 8.4), jendela(d, 21.5, 8.4), jam(d, 0, 9.75)
    for s, (teks, w) in ((-1, kiri), (1, kanan)):
        poster(d, s * 14.4, 4.6, teks, w)
    bendera(d, -26, -12.6, 9.9), bendera(d, 12.6, 26, 9.9)
    d.selesai()
    alas and karpet(0, -5.4, 7.4, 17, {"hijautoko": "#1f7a68", "biru": "#2f67a8", "fuji": "#7c62c0", "tomat": "#b83a2c", "jingga": "#d9782a"}.get(m, "#b8315f"), "#f0d9a8")
    apar(25.8, 8.6), tempat_sampah(4.8, 13.2, "birulangit")
    g = R(-4.9, 12.8, 2, 1.8)   # tumpukan buku pelajaran
    tumpukan(g, 0, .9, 0, 6)
    g.selesai()
    podium(m), keset(salam, m if m not in ("kuningcat", "sakura", "birulangit") else "biru"), lampu()


def baris_meja(m, kolom=(-17.6, -9, 9, 17.6), baris=(1, -7.2, -15.6), isi="buku", w=4.8):
    for y in baris:
        for x in kolom:
            bangku(x, y, m, isi, w)


def n5():
    dasar((("はじめまして！", 1.7, "kuningcat"), ("わたしは がくせいです。", 1.35, "kapur"), ("よろしく おねがいします", 1.2, "sakura")), "jingga", ("一二三", "tomat"), ("月火水", "biru"), "こんにちは")
    for x in (-13.4, 13.4):   # meja kelompok, anak baru belajar bareng
        for y in (-1.5, -13.5):
            g = R(x, y, 13, 7.6)
            for a in (-3.6, 0, 3.6):
                kursi(g, a, 0, "kuningcat"), kursi(g, a, 5.8, "kuningcat", True)
            meja(g, 0, 2, 12.4, 3.8, "jingga", "")
            for i, a in enumerate((-4, -1.2, 1.6, 4.4)):
                g.kotak("nasi", a, 3.2, 3.08, 1.6, 1.2, .08), g.kotak(WARNA[i * 2], a, 4.7, 3.08, .9, .9, .9), g.tulis("あいうえ"[i], a, 4.22, 3.5, .7, "nasi", tebal=.02)
            g.selesai()
    g = R(9, 12.6, 3, 2.4)   # bola dunia di rak kecil
    g.kotak("kayumuda", 0, 1.2, 0, 3, 2.4, 2.6), g.tiang("kayutua", 0, 1.2, 2.6, .6, .3, n=14), g.gumpal("biru", 0, 1.2, 4, 1, 1, 0, 12), g.gumpal("daun", -.2, .7, 4.2, .62, .9, .25, 8)
    g.selesai()
    loker(-20, -21.6, "jingga"), loker(20, -21.6, "jingga")
    tanaman((-24.6, 12.8, 1.3), (24.6, 12.8, 1.3), (-9.4, 13.6, 1.1))


def n4():
    dasar((("〜てもいいですか", 1.6, "kuningcat"), ("写真を とっても いいですか。", 1.3, "kapur"), ("はい、いいですよ。", 1.2, "sakura")), "hijautoko", ("動詞", "hijautoko"), ("て形", "jingga"), "ようこそ")
    baris_meja("hijautoko")
    loker(-20, -21.6, "hijautoko"), loker(20, -21.6, "hijautoko")
    tanaman((-24.8, 12.6, 1.3), (24.8, 12.6, 1.3), (9.4, 13.4, 1.1), (-9.4, 13.4, 1.1))


def n3():
    dasar((("文法：〜ようになる", 1.5, "kuningcat"), ("日本語が話せるように", 1.4, "kapur"), ("なりました。", 1.4, "kapur")), "biru", ("漢字", "biru"), ("読解", "fuji"), "ようこそ")
    baris_meja("biru", (-15.6, 15.6), (1.4, -7.2, -15.6), w=11)
    g = R(-23.6, 11.4, 5.4, 2.4)   # TV beroda untuk menonton pelajaran
    g.kotak("logam", 0, 1.2, .4, 4, 2.2, .2), g.kotak("logam", 0, 1.5, .5, .4, .4, 3), g.kotak("karet", 0, 1.2, 3.2, 5.2, .35, 3.2), g.kotak("layar", 0, 1, 3.4, 4.8, .06, 2.8), g.tulis("ニュース", 0, .94, 4.8, 1, "nasi", tebal=.01)
    g.selesai()
    rak(23.6, 11.6, 5.4)
    tanaman((9.4, 13.4, 1.1), (-24.8, -21.4, 1.2), (24.8, -21.4, 1.2))


def n2():
    dasar((("〜に違いない", 1.7, "kuningcat"), ("彼は合格するに違いない。", 1.4, "kapur"), ("聴解・読解・文法", 1.2, "birulangit")), "fuji", ("敬語", "fuji"), ("新聞", "kayutua"), "ようこそ")
    baris_meja("fuji", (-16.8, -8.6, 8.6, 16.8), (.6, -8.2))
    for x in (-21, -14.8, 14.8, 21):   # perpustakaan kecil di belakang kelas
        rak(x, -20.6, 6)
    tanaman((-24.8, 12.6, 1.3), (24.8, 12.6, 1.3))


def n1():
    dasar((("一期一会", 2.3, "kuningcat"), ("努力なくして成功なし", 1.55, "kapur")), "tomat", ("合格", "tomat"), ("必勝", "tomat"), "目指せ合格")
    for y in (.6, -7.8, -16.2):   # meja ujian satu-satu, berjarak, berlampu
        for x in (-18.6, -8.8, 8.8, 18.6):
            g = R(x, y, 5.2, 4.4)
            kursi(g, 0, 0, "tomat"), meja(g, 0, 2, 5.2, 2.4, "tomat")
            g.tabung("besi", [(2, 3.9, 3.1), (2, 3.9, 4.6), (1.4, 3.4, 5)], .09), g.tiang("kuningcat", 1.3, 3.3, 4.6, .5, .5, .22, 12)
            g.selesai()
    g = R(23.4, 12.4, 5, 2.4)   # piala kelulusan
    g.kotak("kayutua", 0, 1.2, 0, 5, 2.4, 2.8)
    for a, s in ((-1.4, 1), (.2, 1.4), (1.7, .9)):
        g.tiang("emas", a, 1.2, 2.8, .4, .2, n=12), g.tiang("emas", a, 1.2, 3, .12, .6 * s), g.tiang("emas", a, 1.2, 3 + .6 * s, .28, .9 * s, .6, 14)
    g.selesai()
    rak(-23.6, 11.6, 5.4)


def jft():
    dasar((("JFT-Basic", 1.8, "kuningcat"), ("コンピューターで受けるテスト", 1.3, "kapur"), ("文字・会話・聴解・読解", 1.2, "birulangit")), "jingga", ("A2", "jingga"), ("CBT", "biru"), "ようこそ")
    for y in (.6, -7.8, -16.2):   # bilik komputer bersekat, seperti ruang tes sungguhan
        for x in (-19.6, -13.4, -7.2, 7.2, 13.4, 19.6):
            g = R(x, y, 5.8, 4.4)
            kursi(g, 0, 0, "jingga"), meja(g, 0, 2, 5.4, 2.4, "jingga", "komputer")
            for s in (-1, 1):
                g.kotak("birulangit", s * 2.8, 3.2, 2.2, .16, 2.4, 2.6)
            g.tabung("karet", [(1.7, 2.7, 3.2), (1.7, 3.1, 3.9), (1.7, 3.5, 3.2)], .1), g.gumpal("tomat", 1.7, 2.7, 3.3, .24, 1, 0, 6), g.gumpal("tomat", 1.7, 3.5, 3.3, .24, 1, 0, 6)
            g.selesai()
    loker(-20, -21.6, "jingga"), loker(20, -21.6, "jingga")
    tanaman((-24.8, 12.6, 1.3), (24.8, 12.6, 1.3))


def kaiwa():
    dasar((("今日のテーマ：自己紹介", 1.5, "kuningcat"), ("ご出身はどちらですか。", 1.35, "kapur"), ("インドネシアから来ました。", 1.25, "sakura")), "biru", ("話す", "jingga"), ("聞く", "hijautoko"), "話しましょう", False)
    for x, y, i in ((-15, 2, (("kopi", -.7, .2), ("buku", .8, -.2))), (15, 2, (("buku", -.6, 0), ("kopi", 1, .3))), (-15, -10, (("kue", .5, 0), ("kopi", -.9, .3))), (15, -10, (("kopi", 0, .4), ("buku", .7, -.5)))):
        meja_bulat(x, y, isi=i)
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")   # karpet lingkaran obrolan
    for m, r_, z in (("birulangit", 6.2, 0), ("nasi", 5.4, .03), ("birulangit", 4.6, .06)):
        g.tiang(m, 0, -5, z, r_, .06, n=44)
    g.tulis("会話", 0, -5, .16, 2.4, "biru", 0)
    g.selesai()
    g = R(9.2, 12.6, 3.4, 2.4)   # mikrofon + pengeras suara
    g.kotak("karet", 0, 1.4, 0, 2.6, 2, 4.6), kota.cakram(g, "abu", 0, .36, 1.5, .95), kota.cakram(g, "abu", 0, .36, 3.4, .6), g.tabung("logam", [(-2, .6, 0), (-2, .6, 4.4)], .1), g.gumpal("karet", -2, .5, 4.7, .34, 1.2, 0, 8)
    g.selesai()
    g = R(-22, -20.6, 7, 3.4)   # sofa pojok
    g.kotak(kain("#4f8fc4"), 0, 1.6, .5, 7, 3.2, 1.4), g.kotak(kain("#4f8fc4"), 0, 3, 1.9, 7, .8, 2), g.kotak(kain("#f0b83a"), -1.8, 2, 1.9, 1.7, .6, 1.5), g.kotak(kain("#e4573d"), 1.8, 2, 1.9, 1.7, .6, 1.5)
    g.selesai()
    rak(22.6, -20.6, 6)
    tanaman((-24.8, 12.6, 1.3), (24.8, 12.6, 1.3))


def mensetsu():
    bahan_kelas()
    cangkang(54, -24, 17, 10.5, "kayu", "putih", "kayutua", 4, "kampus")
    d = R(0, 16.9, kelas="solid")
    jendela(d, -19, 11), jendela(d, 19, 11), jam(d, 0, 9.5)
    d.kotak("kayutua", 0, -.05, 3.6, 13, .2, 4.7), d.kotak("nasi", 0, -.18, 3.8, 12.6, .06, 4.3), d.tulis("面接会場", 0, -.26, 6.6, 2, "hitam", tebal=.01), d.tulis("株式会社シロセ", 0, -.26, 4.7, 1.1, "biru", tebal=.01)
    pigura(d, -10, -.1, 5, 4, 3.4, "fuji"), pigura(d, 10, -.1, 5, 4, 3.4, "kota")
    d.selesai()
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")
    g.kotak(kain("#5a7fa8"), 0, -2, 0, 24, 21, .1), g.kotak(kain("#e8dcc0"), 0, -2, .02, 22.6, 19.6, .1), g.kotak(kain("#5a7fa8"), 0, -2, .04, 22, 19, .1)
    g.selesai()
    g = R(0, 3, 18, 6)   # meja pewawancara, kursinya di belakang meja
    for a in (-5.4, 0, 5.4):
        g.kotak("karet", a, 5, 1.7, 2.4, 2.2, .4), g.kotak("karet", a, 6, 2.1, 2.4, .35, 3)
    g.kotak("kayutua", 0, 1.6, 0, 18, .3, 3.1), g.kotak("kayutua", 0, 2.6, 3.1, 18.4, 3.6, .3)
    for a, t in ((-5.4, "社長"), (0, "部長"), (5.4, "人事")):
        g.kotak("nasi", a, .95, 3.4, 2.2, .2, .8), g.tulis(t, a, .82, 3.8, .62, "hitam", tebal=.01), g.kotak("nasi", a, 2.6, 3.4, 1.7, 1.3, .08), g.tiang("birulangit", a + 1.7, 2.6, 3.4, .28, .8, n=12)
    g.selesai()
    g = R(0, -8.4, 2.6, 2.4)   # kursi pelamar
    kursi(g, 0, 0, "biru")
    g.selesai()
    for s in (-1, 1):   # kursi tunggu di sisi ruangan
        g = R(s * 19.6, -12, 10, 2.4)
        for a in (-3.2, 0, 3.2):
            kursi(g, a, 0, "biru", True)
        g.selesai()
    rak(-23.4, 11.6, 5.6)
    g = R(23.4, 12, 5.4, 2.6)   # lemari arsip
    for a in (-1.3, 1.3):
        g.kotak("abu", a, 1.3, 0, 2.5, 2.6, 5)
        for z in (.3, 1.9, 3.5):
            g.kotak("logam", a, -.03, z, 2.2, .08, 1.3), g.kotak("karet", a, -.12, z + .8, .8, .08, .14)
    g.selesai()
    tanaman((-12.6, 12.8, 1.5), (12.6, 12.8, 1.5), (-24.8, -21.2, 1.3), (24.8, -21.2, 1.3))
    keset("失礼します"), lampu()


def kana():
    dasar((("あ い う え お", 1.35, "kuningcat"), ("か き く け こ", 1.35, "kapur"), ("ア イ ウ エ オ", 1.35, "sakura")), "magenta", ("あ", "sakura"), ("ア", "birulangit"), "あいうえお")
    g = rakit.G(*P(0, 0), SUDUT, K, "lantai")   # tatami
    for x in (-15.6, 15.6):
        for i, y in enumerate((-15.4, -8.2, -1)):
            g.kotak("tatami", x, y, 0, 17, 7, .12)
            for s in (-1, 1):
                g.kotak("hijautoko", x, y + s * 3.4, .02, 17, .3, .12)
    g.selesai()
    for x in (-19.4, -11.8, 11.8, 19.4):   # meja kaligrafi rendah + zabuton
        for i, y in enumerate((-1.4, -9, -16.6)):
            z = rakit.G(*P(x, y - 1.6), SUDUT, K, "lantai")
            z.kotak(kain(("#b8315f", "#3e6fa8", "#3e9c86")[i]), 0, 0, .12, 2.7, 2.4, .4)
            z.selesai()
            g = R(x, y, 5, 2.4)
            g.kotak("kayutua", 0, 1.2, 1.3, 5, 2.4, .25)
            for a in (-2.2, 2.2):
                g.kotak("kayutua", a, 1.2, 0, .3, 2, 1.3)
            g.kotak("nasi", -.6, 1.2, 1.56, 1.9, 1.9, .05), g.tulis("あいうえおかきくけこさし"[(i * 4 + int((x + 20) / 7.8)) % 12], -.6, 1.2, 1.63, 1.6, "hitam", 0, .01)
            g.kotak("karet", 1.4, 1.4, 1.56, .9, 1.3, .2), g.tabung("kayumuda", [(.7, .6, 1.7), (.7, 1.9, 1.7)], .09)
            g.selesai()
    for x, h in ((-23.4, "かな"), (23.4, "カナ")):   # balok huruf bertumpuk
        g = R(x, 12.4, 5, 2.4)
        for a, z, m, t in ((-1.4, 0, "tomat", "さ"), (.5, 0, "biru", "く"), (2.2, 0, "hijautoko", "ら"), (-.5, 1.75, "kuningcat", h[0]), (1.3, 1.75, "jingga", h[1])):
            g.kotak(m, a, 1.2, z, 1.65, 1.65, 1.65), g.tulis(t, a, .34, z + .82, 1.25, "nasi")
        g.selesai()
    tanaman((9.4, 13.4, 1.1), (-9.4, 13.4, 1.1))


def loker(x, y, m):
    """loker murid terbuka berisi ransel"""
    g = R(x, y, 9.4, 2.4)
    g.kotak("kayumuda", 0, 2.2, 0, 9.4, .25, 4.2)
    for z in (0, 2, 4.1):
        g.kotak("kayumuda", 0, 1.2, z, 9.4, 2.4, .18)
    for i in range(5):
        g.kotak("kayumuda", -4.6 + i * 2.3, 1.2, 0, .18, 2.4, 4.2)
    for i in range(4):
        for z in (.18, 2.18):
            c = int(rakit.rng.integers(4))
            if c < 2:
                tas(g, -3.45 + i * 2.3, 1.1, z, WARNA[int(rakit.rng.integers(8))], .78)
            elif c == 2:
                tumpukan(g, -3.45 + i * 2.3, 1.1, z, 4)
    g.kotak(m, 0, 1.2, 4.28, 9.4, 2.4, .06), tumpukan(g, -2.8, 1.2, 4.32, 3), g.tiang("nasi", 2.8, 1.2, 4.32, .5, .7, .62, 16), g.daun("daun", [(2.8, 1.2, 5.6)], [.7], 150, .22, .9)
    g.selesai()


SEMUA = {"aula": aula, **{"kelas-" + f.__name__: f for f in (n5, n4, n3, n2, n1, jft, kaiwa, mensetsu, kana)}}
