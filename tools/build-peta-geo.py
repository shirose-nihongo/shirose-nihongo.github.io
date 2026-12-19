"""Bangun data/jepang-geo.json dari Natural Earth (domain publik) — bentuk 47 prefektur Jepang
dalam proyeksi Web Mercator (seperti Google Maps), disederhanakan untuk SVG.
Pakai: python3 tools/build-peta-geo.py <ne_10m_admin_1_states_provinces.geojson>
Keluaran: data/jepang-geo.json  {w,h,proj:{...},pref:[{iso,nama,w,d}]}  (koordinat SVG skala 2000 lebar)."""
import json, math, sys

SRC = sys.argv[1]
W = 2000.0
TOL = 0.4          # toleransi penyederhanaan (satuan SVG)
MIN_SPAN = 1.5     # buang pulau yang terlalu kecil
REG = {1: "hokkaido", 47: "okinawa"}
for i in range(2, 8): REG[i] = "tohoku"
for i in range(8, 15): REG[i] = "kanto"
for i in range(15, 24): REG[i] = "chubu"
for i in range(24, 31): REG[i] = "kansai"
for i in range(31, 40): REG[i] = "chugoku-shikoku"
for i in range(40, 47): REG[i] = "kyushu"

def merc(lon, lat):
    return (math.radians(lon), math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))

def dp(pts, tol):
    if len(pts) < 3: return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy
        md, mi = -1, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            if L == 0: d = math.hypot(px - ax, py - ay)
            else:
                t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
                d = math.hypot(px - ax - t * dx, py - ay - t * dy)
            if d > md: md, mi = d, i
        if md > tol:
            keep[mi] = True; stack += [(a, mi), (mi, b)]
    return [p for p, k in zip(pts, keep) if k]

data = json.load(open(SRC, encoding="utf-8"))
feats = [f for f in data["features"] if f["properties"].get("iso_a2") == "JP"]
polys = []   # (iso, [rings in merc])
for f in feats:
    iso = int(f["properties"]["iso_3166_2"].split("-")[1])
    g = f["geometry"]; mp = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    for poly in mp:
        polys.append((iso, f["properties"], [[merc(x, y) for x, y in ring] for ring in poly]))
xs = [x for _, _, rs in polys for r in rs for x, _ in r]; ys = [y for _, _, rs in polys for r in rs for _, y in r]
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
sc = W / (x1 - x0); H = (y1 - y0) * sc
def to_svg(p): return ((p[0] - x0) * sc, (y1 - p[1]) * sc)

out = {}
for iso, pr, rings in polys:
    d = out.setdefault(iso, {"iso": iso, "nama": pr.get("name"), "ja": pr.get("name_ja") or "", "w": REG[iso], "d": []})
    for ri, r in enumerate(rings):
        pts = [to_svg(p) for p in r]
        bx = [p[0] for p in pts]; by = [p[1] for p in pts]
        if max(max(bx) - min(bx), max(by) - min(by)) < MIN_SPAN: continue
        s = dp(pts, TOL)
        if len(s) < 4: continue
        d["d"].append("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in s) + "Z")
pref = []
for iso in sorted(out):
    o = out[iso]; o["d"] = "".join(o["d"]); pref.append(o)
res = {"w": round(W), "h": round(H, 1), "proj": {"x0": x0, "y1": y1, "sc": sc}, "pref": pref}
json.dump(res, open("data/jepang-geo.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(pref), "prefektur, ukuran", round(sum(len(p["d"]) for p in pref) / 1024), "KB, viewBox", round(W), "x", round(H))
