"""Scene kecil untuk memeriksa kit.py: papan, huruf tegak, orang, kamera."""
import math

from kit import *


def build():
    reset()
    sky("#3a2a5c", "#0b1030", 0.6)
    Build().box((0, 0, -0.05), (40, 40, 0.1), mat("#2a2b33", 0.35)).box((-5, 6, 4), (4, 6, 8), mat("#6a6f80")).done("tanah")
    sign("秋葉原\n電気街ー", (2.2, 3, 3.4), 1.8, 5, "#d8232a", "#ffffff", vertical=True, glow=0.8, fg_glow=3)
    sign("ラーメン一番", (-1.2, 4, 3.4), 3, 0.9, "#10131f", "#ffd23d", fg_glow=5, frame="#ffd23d")
    person([(-1.6, 1), (1.6, 1)], (1, 72), seed=1, bag="#d8443c")
    person([(0.5, 4), (0.5, -4)], (1, FRAMES), kimono="#5a4fb0", top="#f0b53a", style="bun", seed=2)
    person([(-0.8, 0)], style="long", seed=3, top="#f3f0ea")
    person([(1.5, 0)], style="cap", seed=4, face=math.pi / 2)
    camera([dict(f=(1, FRAMES), pos=((0, -6, 1.6), (0, -4, 1.6)), look=((0, 3, 2.2), (0, 3, 2.2)), lens=28)])
    bloom()
