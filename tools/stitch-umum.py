"""Jahit N gambar tumpang tindih (render kuadran Gemini) jadi satu peta.
Pakai: python3 tools/stitch-umum.py out.png a.webp b.webp c.webp ...
Cocokkan fitur SIFT -> homografi ke gambar pertama; tiap piksel diambil dari gambar
yang pusatnya paling dekat (tanpa rata-rata, supaya tidak ghosting), tepi 4px halus."""
import sys
import cv2, numpy as np

out_path, files = sys.argv[1], sys.argv[2:]
im = [cv2.imread(f) for f in files]
n = len(im)
sift = cv2.SIFT_create(8000)
kd = [sift.detectAndCompute(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY), None) for i in im]
bf = cv2.BFMatcher()

def rel(a, b):
    """homografi b -> a dan jumlah inlier"""
    m = bf.knnMatch(kd[b][1], kd[a][1], k=2)
    g = [x for x, y in m if x.distance < 0.7 * y.distance]
    if len(g) < 12:
        return None, 0
    p = np.float32([kd[b][0][x.queryIdx].pt for x in g])
    q = np.float32([kd[a][0][x.trainIdx].pt for x in g])
    M, inl = cv2.findHomography(p, q, cv2.RANSAC, 2.0)
    return (M, int(inl.sum())) if M is not None else (None, 0)

# pohon rentang: sambungkan tiap gambar ke yang sudah terpasang dengan inlier terbanyak
T = {0: np.eye(3)}
while len(T) < n:
    best = (0, None, None, None)
    for b in range(n):
        if b in T: continue
        for a in T:
            M, k = rel(a, b)
            if k > best[0]: best = (k, a, b, M)
    k, a, b, M = best
    if k < 25:
        print("gambar", files[b] if b is not None else "?", "tidak nyambung (inlier", k, ")"); sys.exit(1)
    print("pasang", files[b], "ke", files[a], "inlier", k)
    T[b] = T[a] @ M

h, w = im[0].shape[:2]
c = np.float32([[0, 0], [w, 0], [0, h], [w, h]]).reshape(-1, 1, 2)
pts = np.vstack([cv2.perspectiveTransform(c, T[i]).reshape(-1, 2) for i in range(n)])
x0, y0 = np.floor(pts.min(0)).astype(int)
x1, y1 = np.ceil(pts.max(0)).astype(int)
W, H = int(x1 - x0), int(y1 - y0)
sh = np.array([[1, 0, -x0], [0, 1, -y0], [0, 0, 1]], float)
imgs, valid, cen = [], [], []
for i in range(n):
    M = sh @ T[i]
    imgs.append(cv2.warpPerspective(im[i], M, (W, H), flags=cv2.INTER_CUBIC))
    m = cv2.warpPerspective(np.full((h, w), 255, np.uint8), M, (W, H), flags=cv2.INTER_NEAREST)
    valid.append(cv2.erode(m, np.ones((5, 5), np.uint8)) > 0)
    cen.append(cv2.perspectiveTransform(np.float32([[[w / 2, h / 2]]]), M)[0, 0])
yy, xx = np.mgrid[0:H, 0:W]
dist = np.stack([np.where(valid[i], np.hypot(xx - cen[i][0], yy - cen[i][1]), 1e9) for i in range(n)])
lab = dist.argmin(0)
wts = [cv2.GaussianBlur((lab == i).astype(np.float32), (0, 0), 4) * valid[i] + 1e-5 * valid[i] for i in range(n)]
tot = np.maximum(sum(wts), 1e-9)
out = sum(imgs[i].astype(np.float32) * (wts[i] / tot)[..., None] for i in range(n))
cv2.imwrite(out_path, np.clip(out, 0, 255).astype(np.uint8))
print("selesai", W, H, "-> ", out_path)
