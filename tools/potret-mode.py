"""python3 tools/potret-mode.py <folder bingkai>: bingkai tools/potret-mode.mjs -> cuplikan bergerak assets/pratinjau/mode-*.webp (maju lalu mundur supaya mulus berulang)"""
import glob
import os
import sys

from PIL import Image

ke = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "pratinjau")
os.makedirs(ke, exist_ok=True)
for d in sorted(glob.glob(sys.argv[1] + "/*/")):
    im = [Image.open(f).convert("RGB").resize((320, 180), Image.LANCZOS) for f in sorted(glob.glob(d + "*.png"))]
    f = os.path.join(ke, "mode-" + os.path.basename(d[:-1]) + ".webp")
    im[0].save(f, save_all=True, append_images=im[1:], duration=[90] * (len(im) - 1) + [700], loop=0, quality=58, method=6)
    print(f, len(im), os.path.getsize(f) // 1024, "KB")
