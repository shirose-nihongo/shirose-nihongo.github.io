"""Gambar kecil kartu peta (layar awal Dunia, js/dunia-awal.js) dari peta yang sudah dirender.
assets/dunia/sendagi/<nama>-kecil.webp → assets/dunia/kartu/<nama>.webp (480×270). Jalankan lagi sesudah peta dirender ulang."""
import glob
import os

from PIL import Image

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "dunia"))
os.makedirs("kartu", exist_ok=True)
for f in glob.glob("sendagi/*-kecil.webp"):
    Image.open(f).convert("RGB").resize((480, 270), Image.LANCZOS).save("kartu/" + os.path.basename(f).replace("-kecil", ""), quality=72, method=6)
print(len(os.listdir("kartu")), "kartu")
