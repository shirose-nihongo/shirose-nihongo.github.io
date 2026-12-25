"""Lagu Shirose. Pakai: python3 lagu.py <nama fungsi>, mis. belajar1"""
import sys
from mesin import *


def belajar1():
    """Senja di Meja Belajar — lo-fi 74 BPM, D mayor: koto, piano lembut, shakuhachi, bass kayu."""
    A1 = "Gmaj7 F#m7 Em7 Dmaj7 Gmaj7 F#m7 Em7 A7sus"
    A2 = "Gmaj7 F#m7 Em7 Dmaj7 Gmaj7 F#m7 Em7,A7 Dmaj7"
    B = "Bm7 F#m7 Gmaj7 Dmaj7 Bm7 F#m7 Gmaj7 A7sus,A7"
    ch = chords(" ".join([A1, A2, B, A2]))
    a = "r:.5 B4:.5 D5:.5 F#5:1.5 E5:1 | C#5:1 A4:1 r:2 | r:.5 G4:.5 B4:.5 D5:1.5 B4:1 | A4:3 r:1 | r:.5 B4:.5 D5:.5 F#5:1.5 A5:1 | E5:1 C#5:1 r:1 A4:1 | "
    a1 = mel(a + "B4:1.5 D5:.5 E5:1 F#5:1 | E5:3 r:1")
    a2 = mel(a + "B4:1.5 D5:.5 E5:.5 C#5:.5 B4:1 | D5:3 r:1")
    b = mel("F#5:1.5 E5:.5 D5:1 B4:1 | C#5:1.5 A4:.5 E5:2 | D5:1 B4:1 G5:1 F#5:1 | E5:1 F#5:1 A4:1 r:1 | F#5:1.5 A5:.5 B5:1 A5:1 | E5:1.5 C#5:.5 A4:2 | B4:1 D5:1 F#5:1 G5:1 | E5:2 C#5:1 r:1")
    jawab = mel("r:4 | r:2 E5:.5 F#5:.5 A5:1 | r:4 | r:1 F#5:1 E5:1 D5:1 | r:4 | r:4 | r:4 | r:1 A5:.5 F#5:.5 E5:2")
    cek("a1", a1, ch); cek("b", b, chords(B))
    s = Song(74, 32, swing=0.1, human=0.011)
    keys, bass, dr = [], [], []
    for t, d, r, iv in ch:
        for i, n in enumerate(voicing(r, iv, 54)):
            keys += [(t + i * 0.03, n, d * 0.62, 54)]
            if d == 4: keys += [(t + 2.5 + i * 0.02, n, 1.4, 42)]
        lo = 28 + (r - 28) % 12
        bass += [(t, lo, 1.6 if d == 4 else 1.8, 74)]
        if d == 4: bass += [(t + 2.5, lo, 0.9, 60), (t + 3.5, lo + 7, 0.45, 50)]
    for b_ in range(32):
        if b_ % 16 >= 4 or b_ >= 16:
            t = b_ * 4
            dr += [(t, 36, .4, 70), (t + 2.5, 36, .4, 56), (t + 1, 37, .3, 50), (t + 3, 37, .3, 54)]
            dr += [(t + k * .5, 42, .2, 34 if k % 2 else 44) for k in range(8)]
    s.add(PIANO, keys, -21, rev=.35, lp=2200, legato=1)
    s.add(UPRIGHT, bass, -20, rev=.05, lp=900)
    s.add(0, dr, -29, drum=True, rev=.15, lp=4500, accent=0)
    s.add(KOTO, a1 + shift(a2, 32) + shift(a2, 96), -18, vel=74, pan=-.15, rev=.45, legato=1.6, lp=5000)
    s.add(PIANO, shift(b, 64), -18, vel=66, pan=.1, rev=.45, legato=1.1, lp=3500)
    s.add(SHAKU, shift(jawab, 32) + shift(jawab, 96), -24, vel=58, pan=.3, rev=.8, lp=4000)
    s.add(PAD, [(t, n, d) for t, d, r, iv in ch for n in voicing(r, iv, 50)], -29, vel=60, rev=.5, lp=1800, legato=1)
    return s.mix(-21, lp=9000, noise=.012)


def belajar2():
    """Malam yang Tenang — 66 BPM, G mayor, tanpa drum: piano, gitar nilon, kotak musik."""
    A = "Cmaj7 D Bm7 Em7 Am7 D G G"
    B = "Em7 Bm7 Cmaj7 G Am7 Bm7 Cmaj7 D"
    ch = chords(" ".join([A, A, B, A]))
    a0 = "E5:1.5 G5:.5 B5:2 | A5:1 F#5:1 D5:2 | D5:1.5 F#5:.5 A5:1 F#5:1 | G5:3 r:1 | C5:1 E5:1 G5:1 A5:1 | F#5:1.5 E5:.5 D5:2 | "
    a1, a2 = mel(a0 + "B4:1 D5:1 G5:2 | r:4"), mel(a0 + "B4:1 D5:1 A5:1 G5:1 | G5:3 r:1")
    b = mel("B5:1.5 A5:.5 G5:1 E5:1 | F#5:2 D5:2 | E5:1 G5:1 B5:1 D6:1 | B5:3 r:1 | C6:1.5 B5:.5 A5:1 E5:1 | D5:1 F#5:1 A5:2 | G5:1.5 E5:.5 C5:1 E5:1 | D5:2 F#5:1 A5:1")
    cek("a", a1, chords(A)); cek("b", b, chords(B))
    s = Song(66, 32, human=0.014)
    gt, bs, st, mb = [], [], [], []
    for t, d, r, iv in ch:
        v = voicing(r, iv, 52); pat = [v[0], v[1], v[2], v[-1], v[0] + 12, v[-1], v[2], v[1]]
        gt += [(t + i * .5, n, 1.3, 56 - (i % 2) * 8) for i, n in enumerate(pat)]
        bs += [(t, 36 + (r - 36) % 12, 3.6, 58)]
        st += [(t, n, d) for n in voicing(r, iv[:3], 55)]
    for k in (32, 96):
        mb += [(t + k, n + 12, d) for t, n, d in a2 if t % 4 < 2]
    koto = [(k * 4 + 2 + i * .5, n, 1) for k in (7, 15, 31) for i, n in enumerate((74, 79, 83, 86))]
    s.add(NYLON, gt, -23, pan=-.25, rev=.35, lp=5000, legato=1)
    s.add(PIANO, a1 + shift(a2, 32) + shift(b, 64) + shift(a2, 96), -17, vel=62, rev=.5, legato=1.15, lp=3800)
    s.add(PIANO, bs, -24, rev=.25, lp=1200, legato=1.05)
    s.add(STRINGS, st, -28, vel=56, rev=.6, lp=2500, legato=1.02)
    s.add(MUSICBOX, mb, -30, vel=55, pan=.3, rev=.8)
    s.add(KOTO, koto, -26, vel=56, pan=.25, rev=.7, legato=1.6)
    return s.mix(-22, lp=10000)


def game1():
    """Matsuri Dash — 140 BPM, G mayor: shamisen melompat, suling festival, slap bass, taiko."""
    A = "G G C D G Em C,D G"; C = "C D Bm Em C D G G"; R = "Em Em C C Am Am D D"
    a = mel("D5:.5 E5:.5 G5:.5 E5:.5 D5:.5 B4:.5 D5:1 | G5:.5 G5:.5 A5:.5 B5:.5 A5:.5 G5:.5 E5:1 | E5:.5 G5:.5 A5:.5 G5:.5 C6:.5 A5:.5 G5:1 | A5:.5 B5:.5 A5:.5 F#5:.5 D5:1 r:1 | D5:.5 E5:.5 G5:.5 E5:.5 D5:.5 B4:.5 D5:1 | B5:.5 B5:.5 G5:.5 E5:.5 G5:.5 A5:.5 B5:1 | C6:.5 B5:.5 A5:.5 G5:.5 F#5:.5 A5:.5 D6:1 | G5:1 D5:.5 E5:.5 G5:2")
    c = mel("E6:1.5 D6:.5 C6:1 G5:1 | D6:1.5 C6:.5 A5:1 F#5:1 | D6:1 B5:.5 D6:.5 F#6:1 D6:1 | E6:3 B5:1 | C6:.5 D6:.5 E6:1 G6:1 E6:1 | D6:.5 E6:.5 F#6:1 A6:1 F#6:1 | G6:1 D6:.5 E6:.5 D6:1 B5:1 | G5:1 B5:1 D6:1 r:1")
    r = mel("E5:.5 r:.5 E5:.5 G5:.5 A5:.5 G5:.5 E5:1 | r:2 B5:.5 A5:.5 G5:1 | E5:.5 r:.5 E5:.5 G5:.5 C6:.5 B5:.5 G5:1 | r:2 C6:.5 B5:.5 G5:1 | A5:.5 r:.5 A5:.5 C6:.5 E6:.5 D6:.5 C6:1 | r:2 E6:.5 D6:.5 C6:1 | D6:.5 D6:.5 C6:.5 A5:.5 F#5:.5 A5:.5 D6:1 | D5:.5 F#5:.5 A5:.5 C6:.5 D6:2")
    cek("a", a, chords(A)); cek("c", c, chords(C))
    ch = chords(" ".join([A, A, C, R, C])); s = Song(140, 40, human=.004)
    bs, kt = [], []
    for t, d, ro, iv in ch:
        lo = 31 + (ro - 31) % 12
        bs += [(t + k, lo + o, .4, v) for k, o, v in ((0, 0, 105), (.75, 0, 80), (1.5, 12, 98), (2, 0, 100), (2.75, 7, 82), (3.5, 12, 96)) if k < d]
        v = voicing(ro, iv, 62); kt += [(t + k + .5, n, .3, 70) for k in range(int(d)) for n in v]
    tk = [(b * 4 + k, n, .5, v) for b in range(40) for k, n, v in ((0, 45, 110), (1.5, 50, 76), (2, 45, 96), (3.5, 50, 84))] + \
         [(b * 4 + k * .5, 48, .3, 84 + k * 4) for b in (25, 27, 29, 31) for k in range(8)]
    s.add(24, kit(40, {7, 15, 23, 31, 39}, "matsuri"), -17, drum=True, rev=.08, accent=0)
    s.add(SLAP, bs, -18, rev=.04, lp=3500)
    s.add(KOTO, kt, -23, pan=.3, rev=.2, hp=250)
    s.add(TAIKO, tk, -20, rev=.25)
    s.add(SHAMI, a + shift(a, 32) + shift(r, 96), -15, vel=104, pan=-.12, rev=.2, legato=1.1, hp=200)
    s.add(FLUTE, shift(c, 64) + shift(c, 128), -15.5, vel=100, rev=.35, hp=300)
    s.add(SHAMI, shift(c, 64, -12) + shift(c, 128, -12), -19, vel=96, pan=-.3, rev=.2, hp=200)
    s.add(FLUTE, shift([x for x in a if x[0] % 8 >= 4], 32, 12), -22, vel=84, pan=.2, rev=.4)
    return s.mix(-16)


def game2():
    """Kejar Waktu — 156 BPM, A minor: riff tsugaru shamisen, bass synth, koto cepat, taiko."""
    A = "Am Am F G Am Am F E"; C = "F G Em Am F G C E"; R = "Dm Dm Am Am F F E E"
    a = mel("A4:.5 C5:.5 D5:.5 E5:1 D5:.5 C5:.5 D5:.5 | E5:.5 G5:.5 E5:.5 D5:.5 C5:.5 D5:.5 A4:1 | A4:.5 C5:.5 F5:.5 E5:1 C5:.5 D5:.5 E5:.5 | D5:.5 G5:.5 D5:.5 B4:.5 D5:1 G5:1 | A4:.5 C5:.5 D5:.5 E5:1 D5:.5 C5:.5 D5:.5 | E5:.5 G5:.5 A5:.5 G5:.5 E5:.5 D5:.5 E5:1 | F5:.5 A5:.5 C6:.5 A5:.5 F5:.5 E5:.5 C5:1 | E5:.5 G#5:.5 B5:.5 G#5:.5 E5:2")
    c = mel("A5:1.5 C6:.5 F6:1 E6:1 | D6:1.5 B5:.5 G5:1 D6:1 | E6:1 B5:.5 G5:.5 B5:1 E6:1 | C6:1.5 B5:.5 A5:2 | A5:.5 C6:.5 F6:1 G6:.5 F6:.5 E6:1 | D6:.5 E6:.5 G6:1 D6:1 B5:1 | E6:1 G6:1 C7:1 G6:1 | B5:.5 E6:.5 G#6:1 E6:2")
    cek("a", a, chords(A)); cek("c", c, chords(C))
    ch = chords(" ".join([A, A, C, R, A, C])); s = Song(156, 48, human=.003)
    bs, arp, st = [], [], []
    for i, (t, d, ro, iv) in enumerate(ch):
        lo = 33 + (ro - 33) % 12; v = voicing(ro, iv, 69)
        bs += [(t + k * .5, lo + (12 if k in (3, 6) else 0), .42, 108 if k % 2 == 0 else 88) for k in range(8)]
        if 16 <= i < 32 or i >= 40:
            p = v + [v[0] + 12]; arp += [(t + k * .25, p[(0, 1, 2, 3, 2, 1, 2, 3)[k % 8]], .3, 88 if k % 4 == 0 else 66) for k in range(16)]
        st += [(t, n, d) for n in voicing(ro, iv, 57)]
    lead = shift(c, 64) + shift(c, 160)
    br = [(96 + t, n, d) for t, n, d in mel("D5:3 F5:1 | A5:4 | C6:2 A5:2 | E5:4 | F5:2 A5:2 | C6:3 A5:1 | B5:2 G#5:2 | E5:2 G#5:1 B5:1")]
    dr = [x for x in kit(48, {7, 15, 23, 31, 39, 47}, "kejar") if not 96 <= x[0] < 112]
    tk = [(b * 4 + k, n, .5, v) for b in range(48) for k, n, v in ((0, 43, 118), (1.5, 48, 82), (2.5, 43, 104), (3.5, 48, 90))] + \
         [(112 + 8 + k * .25, 46, .2, 60 + k * 2) for k in range(32)]
    s.add(16, dr, -16.5, drum=True, rev=.08, accent=0)
    s.add(SYNBASS, bs, -18, rev=.02, lp=2600)
    s.add(TAIKO, tk, -19, rev=.3)
    s.add(SHAMI, a + shift(a, 32) + shift(a, 128) + shift(lead, 0, -12), -15, vel=112, pan=-.12, rev=.18, legato=1.1, hp=200)
    s.add(KOTO, arp, -21, pan=.3, rev=.25, hp=300)
    s.add(SAW, lead, -19, vel=92, rev=.35, lp=5500, hp=300)
    s.add(FLUTE, lead + br, -18, vel=100, rev=.4)
    s.add(STRINGS, st, -25, vel=84, rev=.4, hp=200)
    return s.mix(-16)


def belajar3():
    """Pagi di Teras — 80 BPM, A mayor: gitar nilon memimpin, piano, bass kayu, sikat drum."""
    A = "Dmaj7 E C#m7 F#m7 Dmaj7 E A A"; B = "F#m7 C#m7 Dmaj7 A Bm7 C#m7 Dmaj7 E"
    a = mel("C#5:1 D5:1 F#5:1 A5:1 | G#5:1.5 F#5:.5 E5:2 | E5:1 G#5:1 B5:1 G#5:1 | A5:3 r:1 | F#5:1.5 E5:.5 D5:1 F#5:1 | E5:1 B4:1 G#4:1 B4:1 | C#5:3 r:1 | r:4")
    b = mel("A5:1.5 G#5:.5 F#5:1 E5:1 | G#5:2 E5:2 | F#5:1 A5:1 C#6:1 A5:1 | E5:3 r:1 | D5:1 F#5:1 B5:1 A5:1 | G#5:1 E5:1 B5:2 | A5:1 F#5:1 D5:1 F#5:1 | E5:2 G#5:1 B5:1")
    cek("a", a, chords(A)); cek("b", b, chords(B))
    ch = chords(" ".join([A, A, B, A])); s = Song(80, 32, swing=.07, human=.012)
    ky, bs, dr = [], [], []
    for t, d, r, iv in ch:
        v = voicing(r, iv, 55)
        ky += [(t + i * .5, v[k % len(v)] + 12 * (k // len(v)), 1.1, 50) for i, k in enumerate((0, 1, 2, 3, 4, 3, 2, 1))]
        bs += [(t, bass_akar(r, 28), 1.7, 70), (t + 2, bass_akar(r, 28) + 7, 1.6, 58)]
    for b_ in range(8, 32): dr += [(b_ * 4 + k, n, .2, v) for k, n, v in ((0, 36, 58), (1, 37, 46), (2, 36, 50), (3, 37, 50), (.5, 42, 32), (1.5, 42, 32), (2.5, 42, 32), (3.5, 42, 36))]
    s.add(PIANO, ky, -23, rev=.4, lp=2600, legato=1)
    s.add(UPRIGHT, bs, -20, rev=.05, lp=900)
    s.add(0, dr, -30, drum=True, rev=.15, lp=4500, accent=0)
    s.add(NYLON, a + shift(a, 32) + shift(b, 64) + shift(a, 96), -16, vel=78, pan=-.1, rev=.4, legato=1.3)
    s.add(KOTO, shift([x for x in a if x[0] % 8 >= 4], 32, 12) + shift([x for x in a if x[0] % 8 >= 4], 96, 12), -26, vel=60, pan=.3, rev=.6, legato=1.5)
    s.add(STRINGS, [(t, n, d) for t, d, r, iv in ch[16:] for n in voicing(r, iv[:3], 57)], -29, vel=54, rev=.6, lp=2200, legato=1.02)
    return s.mix(-21, lp=9500)


def sendagi_siang():
    """Jalan Sore Sendagi — 96 BPM, F mayor: suling & koto, hangat dan ringan untuk jalan-jalan siang."""
    A1, A2, B = "F Am Bb C F Dm Gm7 C", "F Am Bb C F Dm Gm7,C F", "Bb C Am Dm Bb C F F"
    a0 = "C5:1 F5:1 A5:1.5 G5:.5 | E5:1 C5:1 E5:2 | D5:1 F5:1 Bb5:1 A5:1 | G5:3 r:1 | A5:1.5 G5:.5 F5:1 C5:1 | D5:1 F5:1 A5:2 | "
    a1, a2 = mel(a0 + "Bb5:1 A5:.5 G5:.5 F5:1 D5:1 | E5:1 G5:1 C5:2"), mel(a0 + "Bb5:1 G5:1 E5:1 G5:1 | F5:3 r:1")
    b = mel("D6:1.5 C6:.5 Bb5:1 F5:1 | C6:1.5 Bb5:.5 G5:2 | A5:1 C6:1 E6:1 C6:1 | D6:3 A5:1 | Bb5:1 D6:1 F6:1 D6:1 | E6:1 C6:1 G5:2 | A5:1 G5:.5 A5:.5 C6:1 A5:1 | F5:2 r:2")
    cek("a", a1, chords(A1)); cek("b", b, chords(B))
    ch = chords(" ".join([A1, A2, B, A2])); s = Song(96, 32, human=.009)
    kt, bs, pr = [], [], []
    for t, d, r, iv in ch:
        v = voicing(r, iv, 60); p = v + [v[0] + 12]
        kt += [(t + i * .5, p[k % len(p)], .9, 66 - (i % 2) * 10) for i, k in enumerate((0, 2, 1, 3, 2, 1, 2, 1)[: int(d * 2)])]
        bs += [(t, bass_akar(r, 29), 1.4, 78)] + ([(t + 2, bass_akar(r, 29) + 7, 1.2, 66), (t + 3.5, bass_akar(r, 29) + 12, .4, 54)] if d == 4 else [])
    for b_ in range(32): pr += [(b_ * 4 + k, n, .4, v) for k, n, v in ((0, 45, 70), (2, 50, 50), (3.5, 50, 40))]
    tik = [(b_ * 4 + k, 82, .1, v) for b_ in range(8, 32) for k, v in ((1, 46), (3, 52), (2.5, 34))]
    s.add(KOTO, kt, -22, pan=.25, rev=.35, legato=1.4)
    s.add(UPRIGHT, bs, -20, rev=.05, lp=1100)
    s.add(TAIKO, pr, -26, rev=.3)
    s.add(WOOD, tik, -33, rev=.3, pan=-.3)
    s.add(FLUTE, a1 + shift(b, 64), -17, vel=78, rev=.45)
    s.add(KOTO, shift(a2, 32) + shift(a2, 96), -17, vel=88, pan=-.1, rev=.4, legato=1.5)
    s.add(FLUTE, shift(a2, 96), -21, vel=72, rev=.5)
    s.add(STRINGS, [(t, n, d) for t, d, r, iv in ch for n in voicing(r, iv[:3], 55)], -28, vel=58, rev=.5, lp=2600, legato=1.02)
    return s.mix(-19)


def sendagi_malam():
    """Lentera Malam — 68 BPM, E minor: shakuhachi sendu, koto jarang, senar lembut."""
    A = "Em Cmaj7 G D Em Cmaj7 Am7 Bm7"; B = "Cmaj7 D Bm7 Em7 Cmaj7 D Em7 Em7"
    a = mel("B4:1 E5:2 G5:1 | E5:3 D5:1 | B4:1 D5:1 G5:2 | F#5:1.5 E5:.5 D5:2 | B5:2 A5:1 G5:1 | E5:2 G5:2 | A5:1 G5:1 E5:1 C5:1 | B4:3 r:1")
    b = mel("G5:1 E5:1 B5:2 | A5:1 F#5:1 D5:2 | D5:1 F#5:1 A5:1 B5:1 | G5:3 r:1 | E5:1 G5:1 B5:1 D6:1 | A5:2 F#5:1 A5:1 | B5:1 G5:1 E5:2 | r:4")
    cek("a", a, chords(A)); cek("b", b, chords(B))
    ch = chords(" ".join([A, B, A])); s = Song(68, 24, human=.014)
    kt, bs = [], []
    for t, d, r, iv in ch:
        v = voicing(r, iv, 59); kt += [(t + k, n, 2, 56) for k, n in ((.5, v[0]), (1, v[1]), (1.5, v[2]), (3, v[-1]))]
        bs += [(t, bass_akar(r, 36), 3.7, 56)]
    s.add(KOTO, kt, -24, pan=.25, rev=.6, legato=1.5)
    s.add(PIANO, bs, -24, rev=.3, lp=1100, legato=1.05)
    s.add(SHAKU, a + shift(a, 64), -18, vel=70, rev=.7, lp=5000)
    s.add(KOTO, shift(b, 32), -17, vel=78, rev=.6, legato=1.6)
    s.add(STRINGS, [(t, n, d) for t, d, r, iv in ch for n in voicing(r, iv[:3], 52)], -25, vel=56, rev=.6, lp=2200, legato=1.03)
    s.add(MUSICBOX, [(b_ * 4 + 3, 95, 1, 46) for b_ in (3, 7, 11, 15, 19, 23)], -34, rev=.9, pan=-.4)
    return s.mix(-22, lp=9000)


def kamar():
    """Pulang ke Kamar — 84 BPM, C mayor: marimba, gitar, bass kayu; untuk Shirose House."""
    A = "Cmaj7 Am7 Dm7 G7 Cmaj7 Am7 Dm7,G7 Cmaj7"; B = "Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Dm7 G7"
    a = mel("G5:1.5 E5:.5 C5:1 D5:1 | E5:1 C5:1 A4:2 | F5:1 D5:.5 F5:.5 A5:1 F5:1 | D5:3 r:1 | G5:1.5 E5:.5 C5:1 D5:1 | E5:1 A5:1 G5:1 E5:1 | F5:1 D5:1 B4:1 D5:1 | C5:3 r:1")
    b = mel("A5:1.5 G5:.5 E5:1 C5:1 | B5:1 G5:1 E5:2 | A5:1 F5:1 D5:1 F5:1 | E5:3 r:1 | C6:1.5 B5:.5 A5:1 F5:1 | G5:1 B5:1 E5:2 | F5:1 A5:1 C6:1 A5:1 | B5:2 G5:1 r:1")
    cek("a", a, chords(A)); cek("b", b, chords(B))
    ch = chords(" ".join([A, A, B, A])); s = Song(84, 32, swing=.08, human=.01)
    gt, bs = [], []
    for t, d, r, iv in ch:
        v = voicing(r, iv, 55); gt += [(t + k + i * .02, n, .6, 58) for k in ((1, 2.5) if d == 4 else (1,)) for i, n in enumerate(v)]
        bs += [(t, bass_akar(r, 28), 1.2, 76)] + ([(t + 2, bass_akar(r, 28) + 7, 1.2, 64)] if d == 4 else [])
    dr = [(b_ * 4 + k, n, .2, v) for b_ in range(32) for k, n, v in ((0, 36, 54), (2, 36, 48), (1, 37, 42), (3, 37, 46), (1.5, 42, 32), (3.5, 42, 32))]
    s.add(NYLON, gt, -22, pan=.25, rev=.25, lp=4500)
    s.add(UPRIGHT, bs, -19, rev=.04, lp=1000)
    s.add(0, dr, -29, drum=True, rev=.12, lp=4500, accent=0)
    s.add(MARIMBA, a + shift(a, 32) + shift(a, 96), -17, vel=78, rev=.3, legato=1.2)
    s.add(PIANO, shift(b, 64), -18, vel=68, rev=.35, lp=3800, legato=1.1)
    s.add(FLUTE, shift(a, 96), -25, vel=60, rev=.5)
    return s.mix(-20, lp=10000)


def bos_oni():
    """Gerbang Oni — 172 BPM, D minor: taiko berat, shamisen menggeram, senar rendah, suling melengking."""
    A = "Dm Dm Eb Eb Dm Dm Bb A"; C = "Gm Dm Bb F Gm Dm Eb A"
    a = mel("D5:.5 D5:.5 Eb5:.5 D5:.5 A4:.5 C5:.5 D5:1 | D5:.5 D5:.5 Eb5:.5 D5:.5 G5:.5 F5:.5 D5:1 | Eb5:.5 Eb5:.5 G5:.5 Eb5:.5 Bb5:.5 A5:.5 G5:1 | Bb5:.5 G5:.5 Eb5:.5 G5:.5 F5:.5 Eb5:.5 D5:1 | D5:.5 D5:.5 Eb5:.5 D5:.5 A4:.5 C5:.5 D5:1 | A5:.5 A5:.5 Bb5:.5 A5:.5 F5:.5 G5:.5 A5:1 | Bb5:.5 D6:.5 Bb5:.5 F5:.5 D5:.5 F5:.5 Bb5:1 | A5:.5 C#6:.5 E6:.5 C#6:.5 A5:2")
    c = mel("D6:1.5 C6:.5 Bb5:1 G5:1 | A5:3 F5:1 | D6:1 F6:1 Bb5:1 D6:1 | C6:3 A5:1 | G6:1.5 F6:.5 D6:1 Bb5:1 | F6:1.5 E6:.5 D6:2 | Eb6:1 G6:1 Bb6:1 G6:1 | A6:2 E6:1 C#6:1")
    cek("a", a, chords(A)); cek("c", c, chords(C))
    ch = chords(" ".join([A, A, C, A, C])); s = Song(172, 40, human=.003)
    bs, st, tk, dr = [], [], [], []
    for t, d, r, iv in ch:
        lo = bass_akar(r, 26); bs += [(t + k * .5, lo + (12 if k in (3, 7) else 0), .42, 112 if k % 2 == 0 else 90) for k in range(8)]
        st += [(t + k, n, .6, 100) for k in (0, 1.5, 3) for n in (lo + 12, lo + 19, lo + 24)]
    for b_ in range(40):
        t = b_ * 4
        tk += [(t, 40, 1, 126), (t + 1.5, 43, .5, 96), (t + 2, 40, 1, 116), (t + 3, 45, .5, 100), (t + 3.5, 45, .5, 92)]
        dr += [(t + k * .5, 36, .2, 112 if k % 2 == 0 else 88) for k in range(8)] + [(t + 1, 38, .3, 116), (t + 3, 38, .3, 118)] + [(t + k * .5, 42, .1, 66) for k in range(8)]
        if b_ % 8 == 0: dr += [(t, 49, 2, 104), (t, 52, 2, 84)]
        if b_ % 8 == 7: tk += [(t + 2 + k * .25, 50, .2, 84 + k * 5) for k in range(8)]
    lead = shift(c, 64) + shift(c, 128)
    s.add(16, dr, -18, drum=True, rev=.1, accent=0)
    s.add(TAIKO, tk, -15.5, rev=.35)
    s.add(SYNBASS, bs, -19, rev=.02, lp=1800)
    s.add(STRINGS, st, -20, rev=.35)
    s.add(SHAMI, a + shift(a, 32) + shift(a, 96) + shift(lead, 0, -12), -15.5, vel=116, pan=-.1, rev=.2, legato=1.1, hp=180)
    s.add(SHAMI, shift(a, 32, -12) + shift(a, 96, -12), -19, vel=110, pan=.25, rev=.2, hp=120)
    s.add(FLUTE, lead, -17, vel=108, rev=.45)
    s.add(STRINGS, lead, -21, vel=100, rev=.4)
    return s.mix(-15.5)


def ulang(bars, pola, mulai=0):
    """Pola perkusi satu birama [(ketukan, nada, kekuatan)] diulang mulai birama tertentu."""
    return [(b * 4 + k, n, .3, v) for b in range(mulai, bars) for k, n, v in pola]


def pasar():
    """Pasar Shirose — 126 BPM, D mayor: shamisen dan suling riang, marimba, tepuk tangan."""
    A = "D G A D Bm G A D"; B = "G A F#m Bm G A D D"
    a = mel("F#5:.5 A5:.5 B5:.5 A5:.5 F#5:1 D5:1 | G5:.5 B5:.5 D6:.5 B5:.5 G5:1 B5:1 | A5:.5 C#6:.5 E6:1 C#6:.5 A5:.5 C#6:1 | D6:2 A5:1 r:1 | F#5:.5 B5:.5 D6:.5 B5:.5 F#5:1 B5:1 | D6:.5 B5:.5 G5:.5 B5:.5 D6:1 B5:1 | C#6:.5 B5:.5 A5:.5 G5:.5 E5:1 C#5:1 | D5:1 F#5:1 D5:1 r:1")
    b = mel("B5:1.5 A5:.5 G5:1 D6:1 | C#6:1.5 B5:.5 A5:1 E5:1 | A5:1 C#6:1 F#6:1 C#6:1 | D6:3 B5:1 | G5:.5 A5:.5 B5:1 D6:1 B5:1 | E6:1 C#6:1 A5:1 C#6:1 | D6:1 A5:.5 B5:.5 A5:1 F#5:1 | D5:2 r:2")
    cek("a", a, chords(A)); cek("b", b, chords(B))
    ch = chords(" ".join([A, A, B, A])); s = Song(126, 32, swing=.06, human=.006)
    bs, mr = [], []
    for t, d, r, iv in ch:
        lo = bass_akar(r, 31); v = voicing(r, iv, 60)
        bs += [(t + k, lo + o, .5, 88) for k, o in ((0, 0), (1, 7), (2, 0), (3, 7))]
        mr += [(t + k + .5, n, .3, 66) for k in range(4) for n in v]
    s.add(0, ulang(32, [(0, 36, 84), (2, 36, 80), (1, 39, 60), (3, 39, 64)] + [(k * .5, 70, 44 if k % 2 else 30) for k in range(8)]), -23, drum=True, rev=.15, accent=0)
    s.add(TAIKO, ulang(32, [(0, 48, 76), (1.5, 53, 52), (2.5, 48, 64), (3.5, 53, 50)]), -23, rev=.25)
    s.add(UPRIGHT, bs, -19, rev=.05, lp=1500)
    s.add(MARIMBA, mr, -24, pan=.3, rev=.2)
    s.add(SHAMI, a + shift(a, 32) + shift(a, 96), -16.5, vel=92, pan=-.12, rev=.25, legato=1.1, hp=200)
    s.add(FLUTE, shift(b, 64) + shift(a, 96), -18, vel=84, pan=.1, rev=.35)
    s.add(KOTO, shift(b, 64), -20, vel=80, pan=-.25, rev=.35, legato=1.4)
    return s.mix(-18.5)


def pulau():
    """Berangkat Kerja — 116 BPM, C mayor: gitar, piano, suling, senar; cerah untuk semua pulau SSW."""
    A = "C G Am F C G F G"; B = "F G Em Am F G C C"
    a = mel("E5:1 G5:.5 C6:1.5 B5:.5 G5:.5 | D5:1 G5:.5 B5:1.5 A5:.5 G5:.5 | E5:1 A5:.5 C6:1.5 B5:.5 A5:.5 | A5:2 F5:1 A5:1 | G5:1 C6:.5 E6:1.5 D6:.5 C6:.5 | D6:1 B5:.5 G5:1.5 A5:.5 B5:.5 | C6:1 A5:1 F5:1 A5:1 | G5:3 r:1")
    b = mel("C6:1.5 A5:.5 F5:1 C6:1 | D6:1.5 B5:.5 G5:1 D6:1 | E6:1 B5:1 G5:1 B5:1 | C6:3 A5:1 | F5:1 A5:1 C6:1 F6:1 | E6:.5 D6:.5 B5:1 D6:1 G6:1 | E6:2 C6:1 G5:1 | C6:2 r:2")
    cek("a", a, chords(A)); cek("b", b, chords(B))
    ch = chords(" ".join([A, A, B, A])); s = Song(116, 32, human=.007)
    gt, bs = [], []
    for t, d, r, iv in ch:
        v = voicing(r, iv, 55); lo = bass_akar(r, 31)
        gt += [(t + k + i * .015, n, .5, 74 if k % 1 == 0 else 58) for k in (0, 1, 1.5, 2.5, 3, 3.5) for i, n in enumerate(v)]
        bs += [(t + k, lo + o, .7, 88) for k, o in ((0, 0), (1.5, 0), (2, 7), (3, 12))]
    s.add(0, ulang(32, [(0, 36, 88), (1.5, 36, 60), (2, 36, 84), (1, 37, 66), (3, 37, 70)] + [(k * .5, 42, 50 if k % 2 == 0 else 38) for k in range(8)]) + [(b_ * 32, 49, 1, 70) for b_ in range(4)], -23, drum=True, rev=.12, accent=0)
    s.add(NYLON, gt, -22, pan=.3, rev=.2, hp=150)
    s.add(UPRIGHT, bs, -19, rev=.04, lp=1400)
    s.add(PIANO, a + shift(a, 32) + shift(a, 96), -17.5, vel=84, pan=-.1, rev=.3, legato=1.05)
    s.add(FLUTE, shift(b, 64) + shift(a, 96), -18, vel=84, rev=.4)
    s.add(KOTO, shift(a, 32), -22, vel=78, pan=-.3, rev=.35, legato=1.4)
    s.add(STRINGS, [(t, n, d) for t, d, r, iv in ch[8:] for n in voicing(r, iv, 60)], -26, vel=66, rev=.45, lp=4000, legato=1.02)
    return s.mix(-18.5)


def duel_npc():
    """Adu Cepat — 144 BPM, E minor: shamisen lincah, drum rapat, taiko; lebih ringan dari lagu bos."""
    A = "Em D C D Em D C B"; B = "C D Em Em C D B B"
    m1 = "E5:.5 G5:.5 A5:.5 B5:1 A5:.5 G5:.5 A5:.5 | "
    a = mel(m1 + "F#5:.5 A5:.5 D6:1 A5:.5 F#5:.5 D5:1 | E5:.5 G5:.5 C6:.5 B5:.5 G5:.5 E5:.5 G5:1 | F#5:.5 A5:.5 F#5:.5 D5:.5 A5:2 | " + m1 + "D6:.5 A5:.5 F#5:.5 A5:.5 D6:1 A5:1 | C6:.5 B5:.5 G5:.5 E5:.5 C5:.5 E5:.5 G5:1 | F#5:.5 B5:.5 D#6:.5 B5:.5 F#5:2")
    b = mel("E6:1.5 D6:.5 C6:1 G5:1 | F#6:1.5 E6:.5 D6:1 A5:1 | G6:1 E6:1 B5:1 E6:1 | B5:3 r:1 | C6:.5 D6:.5 E6:1 G6:1 E6:1 | D6:.5 E6:.5 F#6:1 A6:1 F#6:1 | D#6:1 F#6:1 B6:1 F#6:1 | B5:.5 D#6:.5 F#6:1 B5:2")
    cek("a", a, chords(A)); cek("b", b, chords(B))
    ch = chords(" ".join([A, A, B, A, B])); s = Song(144, 40, human=.004)
    bs = [(t + k * .5, bass_akar(r, 28) + (12 if k in (3, 6) else 0), .4, 98 if k % 2 == 0 else 80) for t, d, r, iv in ch for k in range(8)]
    st = [(t + k, n, .5, 84) for t, d, r, iv in ch for k in (0, 1.5, 3) for n in voicing(r, iv, 60)]
    s.add(0, kit(40, {7, 15, 23, 31, 39}, "kejar"), -18.5, drum=True, rev=.1, accent=0)
    s.add(SLAP, bs, -18.5, rev=.03, lp=2800)
    s.add(TAIKO, ulang(40, [(0, 45, 100), (1.5, 50, 74), (2, 45, 90), (3.5, 50, 80)]), -20, rev=.25)
    s.add(STRINGS, st, -23, pan=.25, rev=.3, hp=200)
    s.add(SHAMI, a + shift(a, 32) + shift(a, 96) + shift(b, 64, -12) + shift(b, 128, -12), -15.5, vel=106, pan=-.12, rev=.2, legato=1.1, hp=200)
    s.add(FLUTE, shift(b, 64) + shift(b, 128), -17, vel=98, rev=.4)
    s.add(KOTO, shift(a, 32, 12) + shift(a, 96, 12), -23, vel=84, pan=.3, rev=.3)
    return s.mix(-16.5)


def game_mikir():
    """Hmm, Sebentar — 104 BPM, D dorian: marimba dan petikan senar yang penasaran, bass kayu, jentik kayu."""
    PIZZ = 45
    A = "Dm7 G7 Dm7 G7 Cmaj7 Am7 Dm7 G7"; B = "Fmaj7 Em7 Am7 Am7 Fmaj7 G7 Cmaj7 A7"
    a = mel("D5:.5 r:.5 F5:.5 A5:.5 r:.5 G5:.5 F5:1 | G5:.5 r:.5 B5:.5 D6:.5 B5:1 r:1 | D5:.5 r:.5 F5:.5 A5:.5 r:.5 C6:.5 A5:1 | G5:1 F5:1 D5:1 r:1 | E5:.5 r:.5 G5:.5 B5:.5 r:.5 A5:.5 G5:1 | E5:.5 G5:.5 A5:1 C6:1 r:1 | A5:.5 F5:.5 D5:.5 F5:.5 A5:1 F5:1 | B5:1 G5:1 D5:1 r:1")
    b = mel("C6:1.5 A5:.5 F5:1 A5:1 | B5:1.5 G5:.5 E5:2 | C6:1 A5:1 E5:1 G5:1 | A5:3 r:1 | C6:1 F5:.5 A5:.5 C6:1 E6:1 | D6:1 B5:1 G5:2 | E5:1 G5:1 B5:1 G5:1 | A5:1 C#6:1 E6:1 r:1")
    cek("a", a, chords(A)); cek("b", b, chords(B))
    ch = chords(" ".join([A, A, B, A])); s = Song(104, 32, swing=.08, human=.007)
    bs, pz = [], []
    for t, d, r, iv in ch:
        lo = bass_akar(r, 28); v = voicing(r, iv, 57)
        bs += [(t, lo, .8, 82), (t + 1.5, lo + 7, .4, 64), (t + 2, lo + 12, .6, 74), (t + 3, lo + 7, .6, 66)]
        pz += [(t + k, n, .3, 62) for k in (1, 2.5) for n in v]
    s.add(0, ulang(32, [(0, 36, 58), (2.5, 36, 48), (1, 37, 48), (3, 37, 52)] + [(k * .5, 42, 34) for k in range(8)], 8), -28, drum=True, rev=.12, accent=0)
    s.add(WOOD, ulang(32, [(0, 76, 60), (1.5, 81, 46), (2, 76, 54), (3.5, 83, 44)]), -31, pan=-.35, rev=.25)
    s.add(UPRIGHT, bs, -18.5, rev=.04, lp=1300)
    s.add(PIZZ, pz, -23, pan=.3, rev=.25)
    s.add(MARIMBA, a + shift(a, 32) + shift(a, 96), -17, vel=84, pan=-.1, rev=.3, legato=1.1)
    s.add(FLUTE, shift(b, 64), -19, vel=72, rev=.4)
    s.add(PIZZ, shift(b, 64) + shift(a, 96, 12), -21, vel=78, pan=.2, rev=.3)
    return s.mix(-19.5)


def shop():
    """Lemari Baru — 108 BPM, G mayor: piano elektrik, slap bass, koto; groovy untuk shop dan lemari."""
    EP = 4
    A = "Am7 D7 Gmaj7 Em7 Am7 D7 Gmaj7 Gmaj7"; B = "Cmaj7 Bm7 Am7 Gmaj7 Cmaj7 Bm7 Am7 D7"
    a = mel("r:.5 C5:.5 E5:.5 G5:1 E5:.5 G5:.5 A5:.5 | F#5:1 A5:.5 F#5:.5 D5:2 | r:.5 B4:.5 D5:.5 F#5:1 G5:.5 F#5:.5 D5:.5 | E5:2 B4:1 r:1 | r:.5 C5:.5 E5:.5 G5:1 A5:.5 C6:.5 A5:.5 | A5:1 F#5:.5 A5:.5 C6:1 A5:1 | B5:1.5 A5:.5 G5:1 D5:1 | G5:2 r:2")
    b = mel("E6:1.5 D6:.5 B5:1 G5:1 | D6:1.5 B5:.5 A5:1 F#5:1 | C6:1 B5:.5 A5:.5 G5:1 E5:1 | B5:3 r:1 | E6:1 G6:.5 E6:.5 D6:1 B5:1 | D6:1 F#6:.5 D6:.5 B5:1 A5:1 | G5:.5 A5:.5 C6:1 E6:1 C6:1 | D6:1 C6:1 A5:1 F#5:1")
    cek("a", a, chords(A)); cek("b", b, chords(B))
    ch = chords(" ".join([A, A, B, A])); s = Song(108, 32, swing=.05, human=.006)
    ep, bs = [], []
    for t, d, r, iv in ch:
        lo = bass_akar(r, 31); v = voicing(r, iv, 58)
        ep += [(t + k, n, l, vv) for k, l, vv in ((0, .9, 70), (1.5, .35, 58), (2.5, 1.2, 66)) for n in v]
        bs += [(t + k, lo + o, l, vv) for k, o, l, vv in ((0, 0, .6, 96), (.75, 0, .2, 70), (1.5, 12, .3, 86), (2.5, 7, .4, 82), (3, 10 if iv[-1] == 10 else 11, .3, 76), (3.5, 12, .3, 84))]
    s.add(0, ulang(32, [(0, 36, 92), (2.5, 36, 84), (1.75, 36, 56), (1, 39, 74), (3, 39, 78)] + [(k * .25, 42, 52 if k % 4 == 2 else 34) for k in range(16)]), -20.5, drum=True, rev=.1, accent=0)
    s.add(SLAP, bs, -18, rev=.03, lp=2600)
    s.add(EP, ep, -21, pan=.2, rev=.3, lp=4500)
    s.add(KOTO, a + shift(a, 32) + shift(a, 96), -17, vel=90, pan=-.12, rev=.3, legato=1.3)
    s.add(FLUTE, shift(b, 64), -18, vel=82, rev=.35)
    s.add(EP, shift(b, 64, -12), -23, vel=72, pan=-.25, rev=.3)
    s.add(MUSICBOX, shift([x for x in a if x[0] % 8 >= 4], 96, 12), -29, vel=60, pan=.35, rev=.5)
    return s.mix(-18.5)


def jelajah():
    """Kereta ke Kota Kecil — 92 BPM, G mayor: gitar, suling, piano; untuk Cerita, Peta Wisata, Budaya."""
    A = "G Cmaj7 G D Em7 Cmaj7 Am7 D"; B = "Cmaj7 D Bm7 Em7 Cmaj7 D G G"
    a = mel("D5:1 G5:1 B5:1.5 A5:.5 | G5:2 E5:1 G5:1 | D5:1 B4:1 D5:1 G5:1 | A5:3 r:1 | B5:1.5 A5:.5 G5:1 E5:1 | G5:1 B5:1 C6:1 B5:1 | A5:1.5 G5:.5 E5:1 C5:1 | D5:1 F#5:1 A5:2")
    b = mel("E6:1.5 D6:.5 B5:1 G5:1 | A5:1 D6:1 F#5:2 | B5:1 D6:1 F#6:1 D6:1 | E6:3 B5:1 | C6:1 B5:1 G5:1 E5:1 | F#5:1 A5:1 D6:2 | B5:1 A5:.5 G5:.5 D5:1 G5:1 | G5:2 r:2")
    cek("a", a, chords(A)); cek("b", b, chords(B))
    ch = chords(" ".join([A, A, B, A])); s = Song(92, 32, human=.01)
    gt, bs = [], []
    for t, d, r, iv in ch:
        v = voicing(r, iv, 55); p = v + [v[0] + 12]
        gt += [(t + i * .5, p[k % len(p)], .9, 66 - (i % 2) * 8) for i, k in enumerate((0, 2, 1, 3, 0, 2, 1, 3))]
        bs += [(t, bass_akar(r, 31), 1.7, 74), (t + 2, bass_akar(r, 31) + 7, 1.5, 62)]
    s.add(NYLON, gt, -21, pan=.25, rev=.3, legato=1.2)
    s.add(UPRIGHT, bs, -20, rev=.05, lp=1100)
    s.add(0, ulang(32, [(k * .5, 70, 46 if k % 2 == 0 else 30) for k in range(8)] + [(1, 37, 40), (3, 37, 44), (0, 36, 54), (2, 36, 48)], 8), -29, drum=True, rev=.15, accent=0)
    s.add(FLUTE, a + shift(b, 64), -17.5, vel=76, rev=.45)
    s.add(PIANO, shift(a, 32) + shift(a, 96), -17.5, vel=70, pan=-.1, rev=.4, legato=1.1, lp=4500)
    s.add(KOTO, shift(b, 64, -12) + shift([x for x in a if x[0] % 8 >= 4], 96, 12), -23, vel=70, pan=-.3, rev=.45, legato=1.5)
    s.add(STRINGS, [(t, n, d) for t, d, r, iv in ch[8:] for n in voicing(r, iv[:3], 57)], -27, vel=58, rev=.55, lp=2800, legato=1.02)
    return s.mix(-20)


if __name__ == "__main__":
    save(sys.argv[1], globals()[sys.argv[1]]())
