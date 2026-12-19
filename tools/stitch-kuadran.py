import glob
import cv2, numpy as np
D = "/tmp/claude-0/-home-user-shirose-nihongo-github-io/dd89502f-a94f-5953-9598-092860531f95/images/"
ids = [86, 87, 88, 89]
im = [cv2.imread(glob.glob(D + "%d.*" % n)[0]) for n in ids]
sift = cv2.SIFT_create(8000)
kd = [sift.detectAndCompute(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY), None) for i in im]
bf = cv2.BFMatcher()

def rel(a, b):
    m = bf.knnMatch(kd[b][1], kd[a][1], k=2)
    g = [x for x, y in m if x.distance < 0.7 * y.distance]
    p = np.float32([kd[b][0][x.queryIdx].pt for x in g])
    q = np.float32([kd[a][0][x.trainIdx].pt for x in g])
    M, inl = cv2.findHomography(p, q, cv2.RANSAC, 2.0)
    print(ids[a], ids[b], len(g), int(inl.sum()))
    return M, int(inl.sum())

T = [np.eye(3)]
T.append(rel(0, 1)[0])
T.append(rel(0, 2)[0])
a, n1 = rel(1, 3); b, n2 = rel(2, 3)
T.append(T[1] @ a if n1 >= n2 else T[2] @ b)
h, w = im[0].shape[:2]
c = np.float32([[0, 0], [w, 0], [0, h], [w, h]]).reshape(-1, 1, 2)
pts = np.vstack([cv2.perspectiveTransform(c, t).reshape(-1, 2) for t in T])
x0, y0 = np.floor(pts.min(0)).astype(int)
x1, y1 = np.ceil(pts.max(0)).astype(int)
W, H = int(x1 - x0), int(y1 - y0)
print("canvas", W, H)
sh = np.array([[1, 0, -x0], [0, 1, -y0], [0, 0, 1]], float)
imgs, masks = [], []
for i in range(4):
    M = sh @ T[i]
    imgs.append(cv2.warpPerspective(im[i], M, (W, H), flags=cv2.INTER_CUBIC))
    m = cv2.warpPerspective(np.full((h, w), 255, np.uint8), M, (W, H), flags=cv2.INTER_NEAREST)
    masks.append(cv2.erode(m, np.ones((5, 5), np.uint8)))
Y, XT, XB = 615, 1100, 1330
yy, xx = np.mgrid[0:H, 0:W]
zones = [
    (yy < Y) & (xx < XT),
    (yy < Y) & (xx >= XT),
    (yy >= Y) & (xx < XB),
    (yy >= Y) & (xx >= XB),
]
wts = []
for i in range(4):
    z = cv2.GaussianBlur(zones[i].astype(np.float32), (0, 0), 5)
    v = (masks[i] > 0).astype(np.float32)
    wts.append(z * v + 1e-5 * v)
tot = np.maximum(sum(wts), 1e-9)
out = sum(imgs[i].astype(np.float32) * (wts[i] / tot)[..., None] for i in range(4))
out = np.clip(out, 0, 255).astype(np.uint8)
cv2.imwrite("/tmp/claude-0/s/823458905755/scratchpad/kerajaan-z.png", out)
print(out.shape, "holes", int((tot < 1e-6).sum()))
