// Render gambar referensi peta (bentuk asli, tanpa label/pin) untuk diunggah ke Gemini sebagai acuan geometri.
// Pakai: NODE_PATH=$(npm root -g) node tools/render-ref-peta.js   → tools/dunia-aset/ref/ref-*.png
const { chromium } = require("playwright");
const fs = require("fs");
const g = JSON.parse(fs.readFileSync("data/jepang-geo.json", "utf8"));
const w = JSON.parse(fs.readFileSync("data/wisata.json", "utf8"));
const P = g.proj;
const keSvg = (lat, lon) => [(lon * Math.PI / 180 - P.x0) * P.sc, (P.y1 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))) * P.sc];
function vbWilayah(r) {   // sama dengan js/peta.js
  const pts = r.spot.map(s => keSvg(s.ll[0], s.ll[1])), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const a = Math.min(...xs), b = Math.min(...ys), c = Math.max(...xs), d = Math.max(...ys), pad = Math.max(c - a, d - b) * 0.28 + 20;
  let W = c - a + 2 * pad, H = d - b + 2 * pad; if (W / H < 0.9) W = H * 0.9; else H = W / 0.9;
  return [(a + c) / 2 - W / 2, (b + d) / 2 - H / 2, W, H];
}
const svg = (vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" width="1440" height="1600" style="display:block;background:#a8d4e6"><rect x="-999" y="-999" width="9999" height="9999" fill="#a8d4e6"/>${g.pref.map(p => `<path d="${p.d}" fill="#cfe8b8" stroke="#6f9a5d" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`).join("")}</svg>`;
(async () => {
  fs.mkdirSync("tools/dunia-aset/ref", { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 1600 } });
  const jobs = [["ref-jepang", [40, 0, 1480, 1700]], ...w.wilayah.map(r => ["ref-" + r.id, vbWilayah(r)])];
  for (const [n, vb] of jobs) { await p.setContent(`<body style="margin:0">${svg(vb)}</body>`); await p.screenshot({ path: `tools/dunia-aset/ref/${n}.png` }); console.log(n); }
  await b.close();
})();
