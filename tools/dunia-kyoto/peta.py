"""Render peta: python peta.py <folder-keluaran> <kota|pasar|pelabuhan|sekolah|sendagi|sudou|ueno|shibuya|shinjuku> [sampel] [skala]"""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import benda as b
import rakit as r
import akihabara
import ameyoko
import skytree
import harajuku
import tsukiji
import ikebukuro
import asakusa
import haneda
import importlib
import importlib.util
import dalam
import miyajima
import fuji
import osakajo
import dotonbori
import kelas
import nezu
import nara
import kinkakuji
import kamakura
import fushimi
import yokohama
import odaiba
import ochanomizu
import otemachi
import yushima
import pelabuhan as teluk
import pulau
import ruang
import tokyotower
import taman
from rakit import G, Tanah, kain, rng
from sendagi import sekolah, sendagi, sudou
from ueno_selatan import ueno
from ueno_utara import uenokoen
from shibuya import shibuya, shinjuku


def tepi_hutan(titik, jenis=("daun", "matsu", "daun")):
    for x, y in titik:
        k = jenis[int(rng.integers(len(jenis)))]
        s = rng.uniform(.95, 1.25)
        b.matsu(x, y, s) if k == "matsu" else b.pohon(x, y, k, s)


def kota():
    t = Tanah()
    t.poli("air", [(-5, 76), (8, 78), (20, 80.5), (31, 85), (40, 91), (46, 105), (31, 105), (28, 98), (20, 92), (8, 89), (-5, 87)])
    t.jalan("batu", [(12, 55.5), (30, 55.5), (50, 55.5), (70, 55.5), (88, 55.5), (104, 55.5)], 5.2)
    t.jalan("batu", [(29.5, 26), (29.5, 55), (28.5, 66), (22, 74), (15, 79), (15, 82)], 4)
    t.jalan("batu", [(70.5, 26), (70.5, 55), (70.5, 76), (74, 88), (80, 104)], 4)
    for y in (27.5, 77):
        t.jalan("batu", [(84, y), (77, y), (70.5, y)], 3)
    t.jalan("batu", [(16, 27.5), (24, 27.5), (29.5, 27.5)], 3), t.jalan("batu", [(17, 76), (22, 75)], 3)
    t.jalan("tanah", [(15, 92), (14.5, 97), (14, 106)], 5)
    t.poli("ubin", [(46.4, 33), (53.6, 33), (53.6, 56), (46.4, 56)])
    t.elips("ubin", 50, 55.5, 10.5, 12)
    t.poli("kerikil", [(32, 7), (68, 7), (68, 35), (32, 35)])
    t.poli("ubin", [(47.4, 26), (52.6, 26), (52.6, 36), (47.4, 36)])
    t.jalan("ubin", [(54.5, 88), (54.5, 96), (62, 97), (72, 95), (77, 94)], 3.4)
    t.poli("kerikil", [(47, 74), (69, 74), (69, 92), (47, 92)])
    t.poli("ubin", [(52.8, 86), (56.2, 86), (56.2, 96), (52.8, 96)])
    t.bangun()
    # istana (gosho) + tembok keliling + gerbang
    b.tembok(32, 7, 68, 7), b.tembok(32, 36, 32, 7), b.tembok(68, 36, 68, 7)
    b.tembok(32, 36, 45.6, 36), b.tembok(54.4, 36, 68, 36)
    b.gerbang(50, 36, 9.4, 7.2, atap="hiwada", H=4.2)
    b.balai(50, 24.5, 30, 12, atap="hiwada", H=7.5, tiang="merah", papan="御所")
    b.balai(36.8, 22, 9, 7, atap="hiwada", H=4.4, tiang="merah", s=.8, karahafu=False)
    b.balai(63.2, 22, 9, 7, atap="hiwada", H=4.4, tiang="merah", s=.8, karahafu=False)
    b.pohon(40, 32.5, "sakura", .72), b.pohon(60, 32.5, "ginkgo", .72), b.matsu(35, 33, .7), b.matsu(65, 33, .7)
    # barisan machiya kiri & kanan
    b.balai(16, 24.5, 20, 10, H=5.8, papan="道場", s=.86, dinding="plester")
    b.machiya(5.6, 49.5, 12, 10, "#7a5230", lantai=2)
    b.machiya(17.5, 49.5, 19, 10.5, "#7b3f8f", "呉服", "呉服屋")
    b.machiya(16.5, 73, 18, 10, "#fff3e0", "", "髪結")
    b.machiya(5.2, 72.2, 11, 9.5, "#2f5d50")
    b.machiya(82, 24.5, 19, 10.5, "#23456b", "書", "図書館", lampu="lampionk")
    b.machiya(94.3, 24.5, 12, 10, "#8a3b2f")
    b.balai(84, 48.5, 21, 10, H=6, papan="学問所", s=.86, dinding="plester")
    b.machiya(82.5, 74, 19, 10.5, "#c2452d", "遊", "遊技場")
    b.machiya(95, 74, 12, 10, "#2c5aa0")
    # kuil hafalan: aula, pagoda, torii
    b.balai(54.5, 86, 15, 9, H=5.4, tiang="merah", papan="神社", s=.8)
    b.pagoda(64.3, 88, s=.8)
    b.torii(54.5, 93.5, .86)
    for x in (50.5, 58.6):
        b.lentera(x, 91.5, .8)
    b.pohon(47.6, 80, "momiji", .85), b.pohon(69.5, 82, "sakura", .8), b.pohon(47.5, 92, "sakura", .8)
    b.jembatan(15, 92.5, 9, 20.5, 2.2)
    # plaza: lentera besar, bangku teh, sakura
    b.lentera(50, 57, 1.35)
    for x, y in ((40.5, 47), (59.5, 47), (40, 69), (60.3, 69), (34, 47), (66, 47)):
        b.pohon(x, y, "sakura", rng.uniform(.82, .98))
    b.payung(36.8, 65.5), b.payung(64.4, 65.5)
    for x, y in ((45, 39.5), (55, 39.5), (34, 51), (66, 51), (34, 61), (66, 61), (26.7, 60.5), (73.5, 51)):
        b.lentera(x, y, .82)
    tepi_hutan([(2, 5), (7, 3), (26.5, 6), (28.5, 14), (72, 6), (73, 15), (98, 5), (3, 16), (1.5, 26), (98.6, 33), (28, 3), (73, 24)], ("daun", "matsu", "sakura"))
    for x, y, m in ((2, 99, "daun"), (6.5, 96, "sakura"), (24, 99.5, "sakura"), (36, 82, "sakura"), (42, 87, "matsu"), (92, 88, "sakura"), (97.5, 97, "daun"), (87, 97, "matsu"),
                    (95, 58.8 + 6, "sakura"), (26, 90 + 9, "daun"), (68, 100, "sakura"), (33, 76, "matsu"), (24.6, 41, "matsu"), (75.6, 40, "sakura"), (1.5, 58.5, "sakura"), (98.5, 47, "matsu")):
        b.matsu(x, y, .9) if m == "matsu" else b.pohon(x, y, m, .9)
    for x, y in ((8.5, 93.5), (22, 96), (39, 79), (36, 72), (62, 73), (90, 83), (77.5, 62), (24, 32), (76, 33)):
        b.semak(x, y, .85, "sakura" if x > 30 else "bungak")
    for x, y in ((10, 77.2), (25, 79.5), (34.5, 98), (3, 91.5)):
        b.batu(x, y, .9)
    b.gerobak(39.5, 60.5), b.peti(73.8, 28, .7, 2), b.peti(9.6, 53, .7, 1), b.peti(91, 77.5, .7, 0)


def pasar():
    t = Tanah()
    t.poli("lumpur", [(-3, -3), (18, -3), (17, 20), (-3, 24)]), t.poli("lumpur", [(-3, 80), (15.5, 83), (17, 104), (-3, 104)])
    for q in ([(-3, -3), (8, -3), (7.6, 9), (-3, 10)], [(8.7, -3), (17, -3), (16.4, 8), (8.4, 9)], [(-3, 11.5), (7.6, 10.5), (7.4, 21), (-3, 22.5)], [(8.4, 10.5), (16.3, 9.6), (16, 18.7), (8.2, 20.6)],
              [(-3, 81.5), (6.6, 83), (7, 92), (-3, 91)], [(7.6, 83.2), (14.6, 84.3), (15.3, 93), (8, 92.2)], [(-3, 92.6), (7, 93.5), (7.4, 104), (-3, 104)], [(8, 93.8), (15.5, 94.6), (16.2, 104), (8.4, 104)]):
        t.poli("air", q, 120)
    t.jalan("tanah", [(-4, 50.5), (15, 50.5), (30, 51), (50, 52), (68, 51), (76, 46)], 7)
    t.elips("tanah", 50, 52, 19, 15)
    t.jalan("tanah", [(24, 34), (25, 42), (28, 50)], 4), t.jalan("tanah", [(56, 29), (54, 38), (51, 46)], 4.4)
    t.jalan("tanah", [(27, 52), (26, 66), (25, 76), (30, 92), (52, 94), (54, 80), (51, 60)], 4.4)
    t.jalan("tanah", [(12, 73), (20, 73), (25, 74)], 3.4), t.jalan("tanah", [(62, 58), (67, 66), (74, 71)], 3.6)
    t.jalan("tanah", [(30, 92), (31, 105)], 4), t.jalan("tanah", [(52, 92), (52, 105)], 4)
    t.poli("gelap", [(72, -4), (104, -4), (104, 36), (90, 38), (82, 34), (76, 24)])
    t.jalan("batu", [(70, 50), (76, 45), (82, 36), (88, 27), (88, 20)], 5.4)
    t.elips("air", 82, 82, 12.5, 13)
    t.bangun(8000)
    # padi
    g = G(50, 50, kelas="hias")
    for x0, x1, y0, y1 in ((-1, 7.2, 0, 9), (9, 16, 0, 7.8), (-1, 7, 12.5, 20), (8.8, 15.8, 11, 18.5), (-1, 6.4, 83.5, 90), (8.2, 14.4, 85, 91.6), (-1, 6.8, 94.5, 101), (8.6, 15.4, 95.6, 101)):
        for x in np.arange(x0, x1, .72):
            for y in np.arange(y0, y1, 1.35):
                X, Y = r.dunia(x + rng.uniform(-.08, .08), y)
                for k in range(5):
                    a = k * 1.26
                    g.mesh("daunm", [(X - .08, Y, -1), (X + .08, Y, -1), (X + math.cos(a) * .4, Y + math.sin(a) * .4, .75)], [(0, 1, 2)])
    g.selesai()
    b.rumah_jerami(24, 29)
    b.pagar(12, 41, 21, 41), b.pagar(12, 30, 12, 41)
    k = G(16.5, 38, kelas="occ", jari=(3.4, 2))
    for i in range(3):
        k.kotak("tanahgelap", 0, i * 1.9, 0, 9, 1.1, .4)
        for j in range(7):
            k.gumpal("sayur", -3.9 + j * 1.3, i * 1.9, .6, .5, .8, .1, 5)
    k.selesai()
    # onsen
    b.balai(58, 24, 18, 10, H=6, papan="湯", s=.88, dinding="plester")
    k = G(43.5, 24)
    k.tiang("airpanas", 0, 3.4, .25, 5, .15, n=26)
    for i in range(19):
        a = i / 19 * 2 * math.pi
        k.gumpal("batu", math.cos(a) * 5.4, 3.4 + math.sin(a) * 4.9, .4, rng.uniform(.9, 1.35), .8, .15, 7)
    k.tabung("bambu", [(-6, 7, 2.4), (-3, 5, 1.8)], .3), k.tiang("bambu", -5.4, 6.6, 0, .26, 2.8)
    k.selesai()
    b.pagar(36, 12, 49, 12), b.pagar(36, 27, 36, 12)
    for x in (35, 38.5, 42, 46):
        b.bambu(x, 10, 10)
    # toko
    b.machiya(12, 70, 19, 10.5, "#23456b", "本", "本屋", lampu="lampionk", yaw=7)
    b.machiya(30, 89, 19, 10.5, "#2f7a5a", "万", "万屋", yaw=-5)
    b.machiya(52, 90, 18, 10, "#c2342d", "ラーメン", "", lantai=1, yaw=6)
    # pasar: dua baris lapak mengapit jalan
    for x, y, w, isi in ((37, 42.5, "#c8402f", "sayur"), (45.2, 41, "#e08a2a", "buah"), (58.6, 41, "#2f7d5b", "gerabah"), (66.4, 42.5, "#7b3f8f", "kain"),
                         (36.4, 66.5, "#2c5aa0", "ikan"), (44.6, 68.5, "#e08a2a", "sayur"), (59, 68.5, "#c8402f", "buah")):
        b.kios(x, y, w, isi, yaw=(50 - x) * .55, s=1.12)
    b.sumur(50.5, 53.5)
    b.nobori(32, 43, "#c8402f", "市場"), b.nobori(70.8, 44, "#2c5aa0", "安い"), b.nobori(43.8, 92, "#c2342d", "うまい"), b.nobori(40.6, 71, "#2f7d5b", "野菜")
    b.gerobak(33, 58.5), b.peti(56.6, 57, .7, 1), b.peti(41, 47.5, .65, 0), b.peti(63, 46.5, .65, 2), b.peti(20.4, 73.5, .7, 0), b.peti(39.6, 91.5, .7, 1)
    b.bangku(58.5, 93.8), b.payung(64.6, 95)
    # gerbang oni (Rashomon) di tebing gelap
    for x, y, s in ((74, 9, 3), (78, 14, 2.6), (98.5, 22, 3.4), (99, 33, 2.6), (75.5, 19, 2), (81, 3, 3.2), (95, 4, 3.6), (100, 11, 3)):
        g = G(x, y)
        g.gumpal("batugelap", 0, 0, 1.4, 2.1 * s, 1.15, .22, 10)
        g.selesai()
    b.gerbang(88, 20, 13, 7.6, merah=True, H=5, papan="羅生門", tingkat=2, s=.92)
    for x in (81.6, 94.4):
        g = G(x, 24, kelas="occ", jari=(1.1, .9))
        g.tiang("besi", 0, 0, 0, .2, 3), g.tiang("besi", 0, 0, 3, .6, .8, 1.1)
        for k in range(5):
            g.gumpal("apioni", rng.uniform(-.4, .4), rng.uniform(-.3, .3), 4 + k * .4, .62 - k * .1, 1.3, .2, 6)
        g.selesai()
    b.torii(80.5, 39.5, .8), b.torii(85, 32.5, .8)
    b.lentera(72.5, 43, .85), b.lentera(80, 47, .85)
    # kolam pancing + dermaga + gubuk
    g = G(74.5, 81, kelas="lantai")
    for i in range(21):
        g.kotak("papan", 0, i * .82 - 3, .35, 5.2, .74, .25)
    for a in (-2.6, 2.6):
        for q in (-3, 4, 11):
            g.tiang("kayu", a, q, -2, .3, 3.4)
    g.selesai()
    b.machiya(90, 96, 11, 8, "#7a5230", "釣", "", lantai=1, atap="jerami", s=.85)
    g = G(82, 82, kelas="hias")
    for _ in range(11):
        x, y = rng.uniform(-10, 15), rng.uniform(-9, 9)
        g.tiang("daun", x, y, -.7, rng.uniform(.7, 1.1), .06, n=12)
        if rng.random() < .5:
            g.gumpal("bunga", x, y, -.45, .34, .8, .2, 5)
    g.selesai()
    for x, y, m, s in ((31.5, 20, "sakura", 1), (12.5, 25.5, "sakura", .95), (34.5, 32, "momiji", .9), (68.5, 23, "ginkgo", 1), (68, 12, "daun", 1), (22, 9, "daun", 1), (29, 6, "daunm", 1),
                       (92, 50, "sakura", 1.1), (97.5, 45, "daun", 1.1), (97, 58, "momiji", 1.1), (90.5, 62, "ginkgo", .95), (98, 71, "daun", 1), (69, 98, "momiji", 1), (66.5, 80, "sakura", 1), (40.5, 80, "sakura", .95),
                       (3, 45, "matsu", .9), (2.5, 72, "sakura", .9), (20.5, 97, "sakura", .9), (98, 90, "matsu", .9), (6, 32, "ginkgo", 1), (2, 37, "daun", 1), (72.5, 60, "matsu", .9)):
        b.matsu(x, y, s) if m == "matsu" else b.pohon(x, y, m, s)
    for x, y in ((8, 44.5), (19, 58.5), (66, 56.5), (84, 56), (76.5, 65), (92, 68), (43, 98), (63, 86), (47.5, 32), (88, 47), (30, 73)):
        b.semak(x, y, .85, "sakura" if x > 40 else "bungak")
    for x, y in ((69.5, 74), (86.5, 69.3), (94.3, 79), (71, 91)):
        b.batu(x, y, .95)
    for x in (71.5, 79.5):
        b.bambu(x, 97 if x > 75 else 71.5, 4, .42)


TAMBAHAN = {}   # sarana masyarakat di selatan Sendagi + hiburan malam
for _m in ("darurat", "warga", "hiburan", "toko"):   # Nezu musim dingin lama (nezu_salju.py) diganti Nezu 4 musim (nezu.py)
    if importlib.util.find_spec(_m):
        try:
            TAMBAHAN |= importlib.import_module(_m).SEMUA
        except Exception as e:   # satu berkas rusak tidak boleh menghentikan render peta lain
            print("lewati", _m, e, file=sys.stderr)
PETA_FUNGSI = {"kota": kota, "pasar": pasar, "pelabuhan": teluk.pelabuhan, "sekolah": sekolah, "sendagi": sendagi, "sudou": sudou, "ueno": ueno, "uenokoen": uenokoen, "tokyotower": tokyotower.tokyotower, "haneda": haneda.haneda, "akihabara": akihabara.akihabara, "asakusa": asakusa.asakusa, "shibuya": shibuya, "shinjuku": shinjuku, "klinik": ruang.klinik, "kafe": ruang.kafe, "halaman": ruang.halaman, "kamar": ruang.kamar, "konbini": ruang.konbini, "arena": pulau.arena, **kelas.SEMUA, **dalam.SEMUA, **TAMBAHAN, "nezu": nezu.nezu, "yushima": yushima.yushima, "ochanomizu": ochanomizu.ochanomizu, "otemachi": otemachi.otemachi, "taman1": taman.taman1, "taman2": taman.taman2, "taman3": taman.taman3, "taman4": taman.taman4, "dotonbori": dotonbori.dotonbori, "osakajo": osakajo.osakajo, "fuji": fuji.fuji, "miyajima": miyajima.miyajima, "odaiba": odaiba.odaiba, "yokohama": yokohama.yokohama, "fushimi": fushimi.fushimi, "kinkakuji": kinkakuji.kinkakuji, "kamakura": kamakura.kamakura, "nara": nara.nara, "ameyoko": ameyoko.ameyoko, "skytree": skytree.skytree, "harajuku": harajuku.harajuku, "tsukiji": tsukiji.tsukiji, "ikebukuro": ikebukuro.ikebukuro,**{"pulau-" + n: lambda n=n: pulau.pulau(n) for n in pulau.BIDANG}}
CAHAYA = lambda nama: {"langit": "#ffd9bd", "surya": 3.4} if nama in ("sendagi", "sudou", "ueno", "uenokoen", "sekolah", "shibuya", "shinjuku", "nezu", "kuyaku", "gakuen", "yushima", "ochanomizu", "otemachi", "ameyoko", "skytree", "harajuku", "tsukiji", "ikebukuro", "odaiba", "yokohama", "fushimi", "kinkakuji", "kamakura", "nara", "dotonbori", "osakajo", "fuji", "miyajima", "taman1", "taman2", "taman3", "taman4") else {}


if __name__ == "__main__":
    keluar, nama = os.path.abspath(sys.argv[1]), sys.argv[2]
    r.siap()
    PETA_FUNGSI[nama]()
    assert len(r.GRUP) < 255, "terlalu banyak benda untuk id 8-bit"
    with open(os.path.join(keluar, nama + (r.MUSIM and "-" + r.MUSIM) + ".json"), "w") as f:
        json.dump(r.GRUP, f)
    r.render(keluar, nama, int(sys.argv[3]) if len(sys.argv) > 3 else 96, float(sys.argv[4]) if len(sys.argv) > 4 else 1, **CAHAYA(nama))
