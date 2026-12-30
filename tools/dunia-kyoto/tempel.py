"""tempel.py bandara          : tambal render ruangan sebelum proses.py
tempel.py <peta> [lihat]   : tempel jalan kosong ke semua webp peta (+ -kecil), tepinya dibaurkan"""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)) + "/"

import numpy as np
from PIL import Image, ImageFilter
S = os.environ["KERJA"].rstrip("/") + "/"
A = D + "../../assets/dunia/sendagi/"
import ast
src = open(D + "kendaraan.py", encoding="utf-8").read()
i = src.index("KOSONG = ") + 9
KOSONG = ast.literal_eval(src[i:src.index("\n}\n", i) + 2])
peta = sys.argv[1]
def tempel(im, p, kotak, pudar=.004):
    W, H = im.size
    x, y = round(kotak[0] / 100 * W), round(kotak[1] / 100 * H)
    w, h = min(W, round((kotak[0] + kotak[2]) / 100 * W)) - x, min(H, round((kotak[1] + kotak[3]) / 100 * H)) - y
    p = p.resize((w, h), Image.LANCZOS)
    d = max(2, round(W * pudar))
    A0, P0 = np.asarray(im.crop((x, y, x + w, y + h)), "f4"), np.asarray(p, "f4")   # samakan warna dengan tepi di sekitarnya (pendar di luar potongan)
    tepi = np.zeros((h, w), bool)
    e = d * 2
    if x > 0: tepi[:, :e] = 1
    if x + w < W: tepi[:, -e:] = 1
    if y > 0: tepi[:e] = 1
    if y + h < H: tepi[-e:] = 1
    k = np.clip(np.median((A0[tepi] + 4) / (P0[tepi] + 4), 0), .85, 1.18)
    beda = np.median(np.abs(A0[tepi] - P0[tepi] * k))
    print("  penyama", np.round(k, 3), "sisa beda tepi", round(float(beda), 1))
    p = Image.fromarray(np.clip(P0 * k, 0, 255).astype("u1"))
    m = np.ones((h, w), "f4")
    r = np.arange(1, d + 1) / (d + 1)
    if x > 0: m[:, :d] *= r
    if x + w < W: m[:, -d:] *= r[::-1]
    if y > 0: m[:d] *= r[:, None]
    if y + h < H: m[-d:] *= r[::-1, None]
    im.paste(p, (x, y), Image.fromarray((m * 255).astype("u1")))
if peta == "bandara":
    for s in ("semi", "semi-malam"):
        f = S + f"ruang/bandara-{s}-warna.png"
        im = Image.open(f).convert("RGB")
        tempel(im, Image.open(S + f"kosong/bandara-{s}-kosong-0-warna.png").convert("RGB"), KOSONG["bandara"][0])
        im.save(f)
        print(f)
else:
    berkas = "kerajaan" if peta == "sendagi" else peta
    for s in ("dingin", "semi", "panas", "gugur"):
        for m, t in (("", "siang"), ("-malam", "malam")):
            for nm in dict.fromkeys((f"{berkas}-{s}{m}", f"{berkas}-{s}-{t}", f"{berkas}-{t}", f"{peta}-{s}-{t}")):   # nama siang peta 4 musim tanpa akhiran
                f = A + nm + ".webp"
                q = [S + f"kosong/{peta}-{s}{m}-kosong-{n}-warna.png" for n in range(len(KOSONG[peta]))]
                if not os.path.exists(f) or not all(map(os.path.exists, q)): continue
                for g in (f, f.replace(".webp", "-kecil.webp")):
                    if not os.path.exists(g): print("TANPA", g); continue
                    im = Image.open(g).convert("RGB")
                    for a, k in zip(q, KOSONG[peta]): tempel(im, Image.open(a).convert("RGB"), k)
                    if "lihat" in sys.argv: im.save(S + "tempel-" + os.path.basename(g)[:-5] + ".png")
                    else: im.save(g, quality=88, method=6)
                    print(os.path.basename(g), im.size)
