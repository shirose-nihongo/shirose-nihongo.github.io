"""Cek nada alat, sambungan ulang, dan keseimbangan. Pakai: python3 cek.py [nama lagu...]"""
import sys
import numpy as np
from scipy.io import wavfile
import mesin as R
for nm in "PIANO MUSICBOX MARIMBA NYLON UPRIGHT SLAP SYNBASS STRINGS FLUTE SHAKU SAW PAD SHAMI KOTO".split():
    res = []
    for note in (57, 69, 81):
        w = R.synth(getattr(R, nm), [(0, 1, note, 90), (.9, 0, note, 0)], 1.2).mean(axis=1)[4410:4410 + 32768]
        f = np.abs(np.fft.rfft(w * np.hanning(len(w)), 262144)); hz = np.fft.rfftfreq(262144, 1 / R.SR); f0 = 440 * 2 ** ((note - 69) / 12)
        def near(h): b = (hz > h * .96) & (hz < h * 1.04); i = np.argmax(f * b); return f[i], 1200 * np.log2(hz[i] / h)
        a, c = near(f0); sub = near(f0 / 2)[0]
        res.append(f"{note}: {c:+.0f}c kuat={a / f.max():.2f} sub={sub / f.max():.2f}")
    print(nm, " | ".join(res))
for s in sys.argv[1:]:
    x = wavfile.read(f"{R.OUT}/{s}.wav")[1] / 32768
    e = np.sqrt((x.reshape(-1, 2)[: len(x) // R.SR * R.SR].reshape(-1, R.SR, 2) ** 2).mean(axis=(1, 2)))
    m = np.abs(np.diff(x, axis=0)).max()
    k = np.fft.rfft(x.mean(axis=1)); h = np.fft.rfftfreq(len(x), 1 / R.SR); p = np.abs(k) ** 2; T = p.sum()
    print(s, f"sambungan={np.abs(x[0] - x[-1]).max():.3f} (lompatan maks di dalam lagu {m:.3f})", f"detik terpelan={20 * np.log10(e.min()):.0f}dB terkeras={20 * np.log10(e.max()):.0f}dB",
          "bass/mid/treble=%.0f/%.0f/%.0f%%" % tuple(100 * p[(h >= a) & (h < b)].sum() / T for a, b in ((0, 200), (200, 2000), (2000, 20000))), f"mentok={(np.abs(x) > .9).mean() * 100:.2f}%")
