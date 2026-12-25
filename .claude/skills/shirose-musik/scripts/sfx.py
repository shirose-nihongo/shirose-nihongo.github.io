"""SFX & suasana Shirose. Pakai: python3 sfx.py <belajar|dunia|tambahan|suasana>"""
import sys
from mesin import *


def sfx():
    N = nada
    S = {
        "01-balik-kartu": jadi([(desir(.2, 1800, 5200), .8, 0), (N(WOOD, [(0, 84, .05, 60)], .2), .22, .13)], .4, .08, .45),
        "02-hafal": jadi([(N(KOTO, [(0, 81, .5, 90), (.09, 86, .8, 96)], 1.1), 1, 0), (N(MUSICBOX, [(.09, 98, .6, 60)], 1.1), .3, 0)], 1.2, .3, .6),
        "03-belum-hafal": jadi([(N(MARIMBA, [(0, 67, .3, 70), (.13, 62, .5, 62)], .8), 1, 0)], .9, .2, .5),
        "04-sesi-selesai": jadi([(N(KOTO, [(i * .07, n, 1.4, 78 + i * 4) for i, n in enumerate((62, 66, 69, 74, 78, 81, 86))], 2.6), 1, 0), (N(MUSICBOX, [(.5, 93, 1.2, 70), (.5, 98, 1.2, 70)], 2.6), .4, 0)], 2.8, .4, .7),
        "05-pilih-jawaban": jadi([(N(WOOD, [(0, 79, .06, 80)], .25), 1, 0)], .3, .06, .4),
        "06-benar": jadi([(N(MARIMBA, [(0, 79, .2, 92), (.08, 83, .2, 96), (.16, 86, .6, 104)], 1.0), 1, 0), (N(MUSICBOX, [(.16, 98, .6, 70)], 1.0), .4, 0)], 1.1, .25, .65),
        "07-salah": jadi([(N(MARIMBA, [(0, 58, .25, 84), (.14, 53, .5, 80)], .8), 1, 0), (N(TAIKO, [(0, 52, .3, 50)], .8), .25, 0)], .9, .15, .55),
        "08-ujian-mulai": jadi([(N(TAIKO, [(0, 45, .5, 110), (.32, 45, .5, 90), (.64, 43, 1, 124)], 2.2), 1, 0), (N(KOTO, [(.64, 62, 1.4, 80), (.64, 69, 1.4, 80), (.64, 74, 1.4, 84)], 2.2), .5, 0)], 2.4, .4, .75),
        "09-waktu-hampir-habis": jadi([(N(WOOD, [(i * .5, 86 if i % 2 == 0 else 81, .08, 84) for i in range(4)], 2.0), .8, 0), (N(MUSICBOX, [(0, 81, .5, 50), (1, 81, .5, 50)], 2.0), .35, 0)], 2.1, .12, .5),
        "10-ujian-selesai": jadi([(N(14, [(0, 62, 2.6, 80)], 3.2), .9, 0), (N(KOTO, [(.1, 69, 2, 70), (.35, 74, 2, 74)], 3.2), .5, 0)], 3.4, .45, .65),
        "11-lulus": jadi([(N(TAIKO, [(0, 45, .4, 100), (.2, 45, .4, 90), (.4, 43, 1, 124), (1.2, 43, 1, 120)], 3.6), .8, 0),
                          (N(KOTO, [(.4 + i * .1, n, 1.6, 96) for i, n in enumerate((67, 71, 74, 79, 83, 86, 91))] + [(1.2, n, 2, 104) for n in (67, 74, 79, 83)], 3.6), 1, 0),
                          (N(FLUTE, [(.4, 86, .25, 92), (.65, 88, .25, 92), (.9, 90, .28, 94), (1.2, 91, 1.3, 104)], 3.6), .55, 0),
                          (N(MUSICBOX, [(1.2 + i * .09, n, .8, 72) for i, n in enumerate((91, 95, 98, 103))], 3.6), .4, 0)], 3.8, .4, .8),
    }
    jeda = np.zeros((int(.9 * SR), 2)); semua = []
    for k, w in S.items(): save("sfx-" + k, w); semua += [w, jeda]
    save("sfx-SEMUA-berurutan", np.vstack(semua))


def sfx2():
    N = nada; L = letup
    step = lambda lo, hi, s, extra=None: jadi([(L(s, lo, hi), .8, 0), (L(s, lo, hi), .65, .36)] + ([(extra, .5, 0), (extra, .4, .36)] if extra is not None else []), .75, .04, .4)
    G = {
        "langkah-tanah": step(250, 1200, .09), "langkah-batu": step(900, 3200, .05, N(TAIKO, [(0, 70, .05, 50)], .1)),
        "langkah-kayu": step(180, 900, .07, N(WOOD, [(0, 55, .05, 60)], .15)), "langkah-salju": step(1500, 6500, .17),
        "pintu-geser": jadi([(desir(.42, 500, 1100, .6), .6, 0), (N(WOOD, [(0, 57, .1, 90)], .25), .9, .42)], .8, .15, .5),
        "masuk-toko-lonceng": jadi([(N(MUSICBOX, [(0, 91, .4, 90), (.16, 86, .9, 86)], 1.4), 1, 0)], 1.6, .4, .5),
        "npc-ngomong": jadi([(N(MARIMBA, [(i * .075, p, .06, 78) for i, p in enumerate((74, 77, 74, 79, 76))], .5), 1, 0)], .6, .05, .4),
        "buka-kotak": jadi([(N(KOTO, [(0, 74, .3, 74), (.05, 81, .4, 78)], .6), 1, 0)], .7, .15, .4),
        "tutup-kotak": jadi([(N(KOTO, [(0, 81, .2, 68), (.05, 74, .3, 66)], .5), 1, 0)], .6, .12, .35),
        "koin": jadi([(N(MUSICBOX, [(0, 95, .1, 100), (.07, 100, .6, 112)], .9), 1, 0)], 1, .2, .5),
        "beli-barang": jadi([(N(MUSICBOX, [(0, 88, .1, 90), (.08, 92, .1, 94), (.16, 95, .7, 104)], 1), 1, 0), (L(.06, 2000, 7000), .4, 0), (L(.06, 2000, 7000), .3, .12)], 1.2, .25, .55),
        "ganti-baju": jadi([(desir(.28, 900, 3800, .5), .7, 0), (desir(.22, 3000, 1200, .4), .5, .2), (N(MUSICBOX, [(.38, 93, .5, 70), (.44, 98, .5, 70)], 1.1), .5, 0)], 1.2, .2, .45),
        "lonceng-kuil": jadi([(N(14, [(0, 43, 4, 110)], 4.5), 1, 0), (N(TAIKO, [(0, 40, 1, 60)], 1), .3, 0)], 4.6, .6, .6),
        "tepuk-doa": jadi([(L(.07, 900, 4500, 7), 1, 0), (L(.07, 900, 4500, 7), .95, .55)], 1.2, .4, .5),
        "tidur": jadi([(N(MUSICBOX, [(i * .32, p, 1.2, 66 - i * 4) for i, p in enumerate((88, 84, 79, 76, 72))], 3), 1, 0)], 3.2, .6, .45),
        "bangun-pagi": jadi([(N(FLUTE, [(0, 79, .25, 70), (.25, 84, .25, 76), (.5, 88, .8, 82)], 1.6), .8, 0), (N(KOTO, [(.5, 72, 1, 72), (.5, 79, 1, 72)], 1.6), .5, 0)], 1.9, .4, .5),
        "potong-bahan": jadi([(N(WOOD, [(i * .15, 62 + i % 2, .05, 86) for i in range(5)], .9), .7, 0)] + [(L(.03, 2500, 8000), .4, i * .15) for i in range(5)], 1, .06, .45),
        "goreng-desis": jadi([(L(1.6, 3000, 11000, 1.6), 1, 0)] + [(L(.02, 1500, 7000), rng.uniform(.4, .9), rng.uniform(.1, 1.4)) for _ in range(16)], 1.8, .05, .4),
        "masakan-jadi": jadi([(N(MARIMBA, [(0, 72, .15, 90), (.1, 76, .15, 92), (.2, 79, .15, 96), (.34, 84, .7, 108)], 1.2), 1, 0), (N(MUSICBOX, [(.34, 96, .8, 80), (.34, 91, .8, 74)], 1.4), .5, 0)], 1.6, .25, .6),
        "buka-kunci": jadi([(L(.04, 1800, 6000), .8, 0), (N(WOOD, [(.1, 76, .05, 100)], .3), .8, 0), (N(KOTO, [(.22 + i * .06, p, 1, 88) for i, p in enumerate((69, 74, 78, 81, 86))], 1.8), 1, 0)], 2, .35, .6),
        "naik-level": jadi([(N(KOTO, [(i * .05, p, 1.2, 90) for i, p in enumerate((62, 67, 69, 74, 79, 81, 86, 91))], 2.4), .9, 0), (N(FLUTE, [(.42, 86, .2, 94), (.62, 91, 1.1, 104)], 2.4), .7, 0), (N(TAIKO, [(.42, 43, 1, 116)], 2), .6, 0), (N(MUSICBOX, [(.62, 98, 1, 80), (.72, 103, 1, 80)], 2.4), .4, 0)], 2.7, .4, .75),
        "hitung-mundur": jadi([(N(TAIKO, [(0, 52, .3, 96), (.7, 52, .3, 96), (1.4, 52, .3, 100), (2.1, 43, 1.2, 126)], 3), 1, 0), (N(MARIMBA, [(0, 72, .2, 84), (.7, 72, .2, 84), (1.4, 72, .2, 88), (2.1, 84, .8, 110)], 3), .7, 0)], 3.2, .25, .7),
        "combo-naik": jadi([(N(MARIMBA, [(i * .22 + j * .06, p + i * 2, .2, 92 + i * 6) for i in range(4) for j, p in enumerate((76, 83))], 1.4), 1, 0)], 1.5, .15, .55),
        "game-menang": jadi([(N(SHAMI, [(i * .1, p, .3, 108) for i, p in enumerate((74, 76, 79, 81, 83, 86))] + [(.66, 91, .8, 118), (.66, 79, .8, 110)], 2.2), 1, 0), (N(TAIKO, [(0, 48, .2, 90), (.3, 48, .2, 96), (.66, 43, 1, 124)], 2), .8, 0), (N(FLUTE, [(.66, 91, 1, 106)], 2.2), .5, 0)], 2.4, .35, .75),
        "game-kalah": jadi([(N(SHAKU, [(0, 74, .4, 80), (.4, 72, .4, 74), (.8, 67, 1.3, 70)], 2.6), 1, 0), (N(TAIKO, [(.8, 40, 1, 80)], 2), .4, 0)], 2.8, .5, .55),
        "tebas-pedang": jadi([(desir(.2, 1500, 8500, .5), 1, 0), (N(MUSICBOX, [(.1, 103, .3, 80)], .5), .2, 0)], .7, .2, .55),
        "pukulan-kena": jadi([(L(.12, 150, 1800, 6), .8, 0), (N(TAIKO, [(0, 45, .5, 126)], .7), 1, 0)], .8, .12, .7),
        "jurus-sihir": jadi([(geseran(400, 2400, .5), .3, 0), (N(MUSICBOX, [(.2 + i * .05, p, .8, 86) for i, p in enumerate((86, 90, 93, 98, 102))], 1.5), .8, 0), (desir(.7, 1200, 7000, .6), .4, 0)], 1.7, .5, .6),
        "bos-muncul": jadi([(N(TAIKO, [(0, 36, 1, 127), (.5, 36, 1, 120), (1, 36, 1.5, 127)] + [(1.5 + k * .08, 43, .1, 70 + k * 5) for k in range(10)] + [(2.4, 33, 2, 127)], 4), 1, 0), (N(STRINGS, [(0, 38, 3.6, 100), (0, 39, 3.6, 90), (1, 45, 2.6, 96)], 4), .4, 0), (N(SHAKU, [(2.4, 87, 1.2, 110)], 4), .5, 0)], 4.3, .5, .8),
    }
    jeda = np.zeros((int(.8 * SR), 2)); semua = []; at = 0; daftar = []
    for i, (k, w) in enumerate(G.items(), 1):
        save(f"dunia-{i:02d}-{k}", w); daftar.append(f"{int(at // 60)}:{int(at % 60):02d} {i}. {k}"); semua += [w, jeda]; at += (len(w) + len(jeda)) / SR
    save("dunia-SEMUA-berurutan", np.vstack(semua)); print("\n".join(daftar))


def suasana():
    D = 20; n = (D + 2) * SR
    m = angin(n, 200, 900) * .12
    for _ in range(26):
        at, f, p, g = rng.uniform(0, D), rng.uniform(2300, 4200), rng.uniform(-.8, .8), rng.uniform(.05, .16)
        for i in range(rng.integers(2, 6)): k = int(.09 * SR); taruh(m, nada_env(np.linspace(f, f * rng.uniform(.8, 1.35), k), .09), at + i * .13, g, p)
    simpan("suasana-1-musim-semi-burung", m, .3)
    t = np.arange(n) / SR; m = angin(n, 200, 800) * .06
    for f, v, p in ((4300, 38, -.5), (5100, 45, .5), (3700, 31, 0)):
        c = pita(rng.normal(0, 1, (n, 1)), f * .93, f * 1.07)[:, 0]; c /= np.abs(c).max()
        c *= (.5 + .5 * np.sign(np.sin(2 * np.pi * v * t)) * .8) * (.35 + .65 * np.clip(np.sin(2 * np.pi * t / 7 + p * 3) + .4, 0, 1)); taruh(m, c, 0, .3, p)
    simpan("suasana-2-musim-panas-semi", m, .22)
    m = angin(n, 250, 1500, .5) * .25
    for _ in range(40): taruh(m, pita(rng.normal(0, 1, (int(.12 * SR), 1)), 2500, 7000)[:, 0] * np.hanning(int(.12 * SR)), rng.uniform(0, D), rng.uniform(.05, .2), rng.uniform(-.8, .8))
    simpan("suasana-3-musim-gugur-daun", m, .28)
    simpan("suasana-4-musim-dingin-angin", angin(n, 180, 650, .8, 5) + angin(n, 900, 1300, .9, 7) * .15, .28)
    m = angin(n, 150, 500) * .08
    for base, p in ((4200, -.6), (3850, .6), (4600, .1)):
        at = rng.uniform(0, 1)
        while at < D + 1:
            for i in range(8): taruh(m, nada_env(base, .045, .004), at + i * .055, .12, p)
            at += rng.uniform(1.1, 2.2)
    simpan("suasana-5-malam-jangkrik", m, .22)
    m = angin(n, 300, 1600, .95, 5) * .7 + angin(n, 60, 300, .7, 5) * .5
    simpan("suasana-6-laut-ombak", m, .32)
    m = pita(rng.normal(0, 1, (n, 2)), 900, 9000); m = m / np.abs(m).max() * .35
    for _ in range(420): taruh(m, nada_env(rng.uniform(900, 2600), .03, .001), rng.uniform(0, D + 1), rng.uniform(.03, .14), rng.uniform(-.9, .9))
    simpan("suasana-7-hujan", m, .28)



def sfx3():
    N = nada
    kilau = lambda t, ns, v=80: (N(MUSICBOX, [(t + i * .07, n, 1, v) for i, n in enumerate(ns)], 3.2), .5, 0)
    engsel = [(N(WOOD, [(0, 50, .1, 100)], .3), .7, 0), (desir(.35, 300, 900, .5), .35, .05)]
    G = {
        "peti-perak": jadi(engsel + [(N(KOTO, [(.35 + i * .07, n, 1, 88) for i, n in enumerate((67, 71, 74, 79))], 1.8), 1, 0), kilau(.6, (91, 95))], 2.0, .3, .6),
        "peti-emas": jadi(engsel + [(N(KOTO, [(.35 + i * .06, n, 1.4, 92) for i, n in enumerate((62, 67, 71, 74, 79, 83, 86))], 2.6), 1, 0), (N(TAIKO, [(.78, 43, 1, 110)], 2), .5, 0), kilau(.8, (91, 95, 98, 103))], 2.8, .35, .7),
        "peti-mitos": jadi(engsel + [(N(TAIKO, [(.4 + k * .07, 48, .1, 60 + k * 5) for k in range(10)] + [(1.15, 41, 1.6, 127)], 3.4), .8, 0), (N(KOTO, [(1.15 + i * .05, n, 2, 98) for i, n in enumerate((55, 62, 67, 71, 74, 79, 83, 86, 91))], 4), 1, 0), (N(FLUTE, [(1.15, 86, .25, 96), (1.4, 88, .25, 98), (1.65, 91, 1.5, 106)], 4), .6, 0), (N(STRINGS, [(1.15, n, 2.2, 90) for n in (55, 62, 67, 71)], 4), .4, 0), kilau(1.7, (91, 95, 98, 103, 107), 90)], 4.2, .45, .8),
        "goresan-kuas": jadi([(desir(.26, 700, 2400, .3), 1, 0)], .35, .05, .3),
        "huruf-selesai": jadi([(N(KOTO, [(0, 74, .5, 80), (.1, 79, .5, 84), (.2, 83, .9, 90)], 1.3), 1, 0)], 1.4, .3, .5),
        "balik-halaman": jadi([(desir(.34, 900, 4200, .45), 1, 0), (desir(.12, 2500, 1200, .2), .4, .28)], .5, .08, .4),
        "achievement": jadi([(N(MARIMBA, [(0, 79, .15, 96), (.09, 83, .15, 98), (.18, 86, .15, 100), (.3, 91, .9, 112)], 1.6), 1, 0), (N(TAIKO, [(.3, 45, .8, 100)], 1.4), .45, 0), kilau(.4, (98, 103, 107))], 2.4, .3, .65),
        "perahu-berangkat": jadi([(N(58, [(0, 41, 1.3, 70), (0, 48, 1.3, 64)], 2.2), .7, 0), (desir(1.8, 350, 1300, .5), .5, .6)], 2.8, .4, .55),
    }
    jeda = np.zeros((int(.9 * SR), 2)); semua = []; at = 0
    for i, (k, w) in enumerate(G.items(), 1):
        save(f"tambahan-{i}-{k}", w); print(f"{int(at)}s {i}. {k}"); semua += [w, jeda]; at += (len(w) + len(jeda)) / SR
    save("tambahan-SEMUA-berurutan", np.vstack(semua))


if __name__ == "__main__":
    {"belajar": sfx, "dunia": sfx2, "tambahan": sfx3, "suasana": suasana}[sys.argv[1]]()
