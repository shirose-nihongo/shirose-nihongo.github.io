/* =====================================================================
 * GAMBAR DUNIA — menggambar peta tile ke <canvas> lewat kode (vektor, tajam di zoom berapa pun).
 * Gaya: kartun hangat, garis cokelat tua tegas, bayangan lembut. Palet diambil dari peta referensi Kerajaan Shirose.
 * Data peta: dunia-peta.js  (def = {w, h, g: [baris karakter], o: [objek], seed, tema})
 * ===================================================================== */
export const S = 64;   // piksel canvas per tile
const LINE = "#3b2a1e";
const mul = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const TEMA = {
  normal: { rumput: ["#92d05b", "#8fcd58", "#95d35e"], tuft: "#6aae3c", tanah: ["#ecd29c", "#c9a76a"], batu: ["#d6cfbd", "#a79e88"], air: ["#4fa8de", "#9ad7f5"], daun: ["#4caf50", "#2f7d3c", "#7bd36a"], pinus: ["#2f8f5a", "#1f6a40"] },
  oni: { rumput: ["#675563", "#645260", "#6a5866"], tuft: "#463743", tanah: ["#8a6f62", "#5e483f"], batu: ["#8b8190", "#5f566a"], air: ["#d9482b", "#ff9a3c"], daun: ["#5a4a5a", "#352a37", "#7a687a"], pinus: ["#3a2f45", "#241c2e"] },
};

function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function kotak(x, a, b, w, h, fill, r = 6, lw = 4) { rr(x, a, b, w, h, r); x.fillStyle = fill; x.fill(); x.lineWidth = lw; x.strokeStyle = LINE; x.stroke(); }
function poli(x, pts, fill, lw = 4) { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = fill; x.fill(); x.lineWidth = lw; x.lineJoin = "round"; x.strokeStyle = LINE; x.stroke(); }
function bulat(x, cx, cy, r, fill, lw = 4) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = fill; x.fill(); if (lw) { x.lineWidth = lw; x.strokeStyle = LINE; x.stroke(); } }
function bayang(x, cx, cy, rx, ry, a = .2) { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fillStyle = `rgba(0,0,0,${a})`; x.fill(); }
function terang(c, d) { const n = parseInt(c.slice(1), 16), f = (v) => Math.max(0, Math.min(255, v + d)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }

/* ---------- objek ---------- */
function rumah(x, o, T) {
  const px = o.x * S, py = o.y * S, W = o.w * S, H = o.h * S, [atap, dinding] = o.warna || ["#c8523a", "#f3e6c4"];
  bayang(x, px + W / 2, py + H - 2, W * .56, 16, .22);
  kotak(x, px + W * .08, py + H * .4, W * .84, H * .6, dinding, 5);
  x.strokeStyle = "#8b5a33"; x.lineWidth = 5;   // rangka kayu
  [.08, .3, .7, .92].forEach(f => { x.beginPath(); x.moveTo(px + W * f, py + H * .4); x.lineTo(px + W * f, py + H); x.stroke(); });
  x.beginPath(); x.moveTo(px + W * .08, py + H * .7); x.lineTo(px + W * .92, py + H * .7); x.stroke();
  x.fillStyle = "#5b6b5a"; x.fillRect(px + W * .08, py + H * .9, W * .84, H * .1);   // pondasi batu
  const dw = Math.min(S * .95, W * .22), dh = Math.min(S * 1.35, H * .55), dx = px + W / 2 - dw / 2;
  rr(x, dx, py + H - dh, dw, dh, dw / 2.2); x.fillStyle = "#7a4a28"; x.fill(); x.lineWidth = 4; x.strokeStyle = LINE; x.stroke();
  bulat(x, dx + dw * .78, py + H - dh * .45, 3.5, "#f0c850", 0);
  const jw = Math.min(S * .75, W * .15);
  [[.2, .52], [.8 - jw / W, .52]].forEach(([fx, fy]) => { const jx = px + W * fx; kotak(x, jx, py + H * fy, jw, jw, "#9ad7f5", 3, 3); x.strokeStyle = LINE; x.lineWidth = 2; x.beginPath(); x.moveTo(jx + jw / 2, py + H * fy); x.lineTo(jx + jw / 2, py + H * fy + jw); x.stroke(); });
  poli(x, [[px - W * .02, py + H * .46], [px + W * .13, py + H * .02], [px + W * .87, py + H * .02], [px + W * 1.02, py + H * .46]], atap, 5);   // atap
  x.strokeStyle = terang(atap, -50); x.lineWidth = 3;
  for (let k = 1; k < 5; k++) { const yy = py + H * (.02 + k * .088); x.beginPath(); x.moveTo(px + W * (.13 - k * .028), yy); x.lineTo(px + W * (.87 + k * .028), yy); x.stroke(); }
  x.fillStyle = terang(atap, 45); x.fillRect(px + W * .15, py + H * .02 + 3, W * .7, 6);
  if (o.cerobong) kotak(x, px + W * .74, py - H * .06, W * .08, H * .16, "#a89e8c", 3, 3);
  if (o.tenda) {   // kanopi belang (toko)
    const ty = py + H * .5, tw = W * .5, tx = px + W / 2 - tw / 2, n = 8;
    for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? "#fff" : o.tenda; x.fillRect(tx + i * tw / n, ty, tw / n + 1, S * .42); }
    x.lineWidth = 3; x.strokeStyle = LINE; x.strokeRect(tx, ty, tw, S * .42);
  }
}
function istana(x, o) {
  const px = o.x * S, py = o.y * S, W = o.w * S, H = o.h * S, batu = "#e3d8bc", biru = "#3d5fa8", emas = "#e0a93a";
  bayang(x, px + W / 2, py + H - 2, W * .55, 18, .22);
  const menara = (cx, top, w, h, atap) => {
    kotak(x, cx - w / 2, top, w, h, batu, 4);
    x.fillStyle = "#c9bd9e"; x.fillRect(cx - w / 2 + w * .62, top + 4, w * .3, h - 8);
    for (let k = 0; k < 3; k++) x.fillRect(cx - w * .3 + k * w * .27, top - 10, w * .15, 12);
    kotak(x, cx - w * .1, top + h * .25, w * .2, h * .22, "#3f4f7a", 4, 3);
    poli(x, [[cx - w * .72, top], [cx, top - h * .75], [cx + w * .72, top]], atap, 5);
    x.strokeStyle = LINE; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, top - h * .75); x.lineTo(cx, top - h * .75 - 30); x.stroke();
    poli(x, [[cx, top - h * .75 - 30], [cx + 24, top - h * .75 - 21], [cx, top - h * .75 - 12]], "#d63a4a", 3);
  };
  kotak(x, px + W * .27, py + H * .16, W * .46, H * .5, batu, 5);   // bangunan utama (di belakang)
  for (let k = 0; k < 7; k++) kotak(x, px + W * .3 + k * W * .058, py + H * .1, W * .034, H * .08, batu, 2, 3);
  menara(px + W * .34, py + H * .24, W * .075, H * .5, biru); menara(px + W * .66, py + H * .24, W * .075, H * .5, biru);
  menara(px + W * .5, py + H * .1, W * .1, H * .56, emas);
  kotak(x, px + W * .465, py + H * .38, W * .07, H * .26, "#3a2e2a", 20, 4);
  menara(px + W * .08, py + H * .42, W * .09, H * .5, biru); menara(px + W * .92, py + H * .42, W * .09, H * .5, biru);
  kotak(x, px + W * .1, py + H * .62, W * .8, H * .38, batu, 4);   // tembok depan
  for (let k = 0; k < 26; k++) kotak(x, px + W * .105 + k * W * .0305, py + H * .575, W * .019, H * .055, batu, 2, 3);
  x.strokeStyle = "#b9ad90"; x.lineWidth = 2;
  for (let r = 0; r < 4; r++) for (let k = 0; k < 24; k++) { const bx = px + W * .11 + k * W * .033 + (r % 2) * 18, by = py + H * .67 + r * H * .075; x.strokeRect(bx, by, W * .033, H * .075); }
  rr(x, px + W * .455, py + H * .66, W * .09, H * .34, W * .04); x.fillStyle = "#2a201d"; x.fill(); x.lineWidth = 5; x.strokeStyle = LINE; x.stroke();   // gerbang
  x.strokeStyle = "#6b5a50"; x.lineWidth = 3; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(px + W * (.455 + k * .018), py + H * .68); x.lineTo(px + W * (.455 + k * .018), py + H); x.stroke(); }
}
function kuil(x, o) {
  const px = o.x * S, py = o.y * S, W = o.w * S, H = o.h * S;
  bayang(x, px + W / 2, py + H - 2, W * .55, 14, .22);
  kotak(x, px + W * .12, py + H * .42, W * .76, H * .58, "#e8dfc6", 5);
  kotak(x, px + W * .42, py + H * .58, W * .16, H * .42, "#3b2a55", W * .08, 4);
  [.2, .72].forEach(f => kotak(x, px + W * f, py + H * .52, W * .08, H * .26, "#9ad7f5", W * .04, 3));
  poli(x, [[px, py + H * .46], [px + W * .18, py + H * .1], [px + W * .5, py], [px + W * .82, py + H * .1], [px + W, py + H * .46]], "#8c63c9", 5);
  x.strokeStyle = "#e0b64a"; x.lineWidth = 4; [.3, .5, .7].forEach(f => { x.beginPath(); x.moveTo(px + W * .5, py); x.lineTo(px + W * f * 1.0 + (f < .5 ? -W * .1 : f > .5 ? W * .1 : 0), py + H * .46); x.stroke(); });
  poli(x, [[px + W * .48, py + 2], [px + W * .5, py - H * .22], [px + W * .52, py + 2]], "#e0b64a", 3);
}
function benteng(x, o) {   // markas Oni
  const px = o.x * S, py = o.y * S, W = o.w * S, H = o.h * S, batu = "#5a4d63", merah = "#b82e2e";
  bayang(x, px + W / 2, py + H - 2, W * .55, 20, .3);
  kotak(x, px + W * .08, py + H * .36, W * .84, H * .64, batu, 6);
  x.strokeStyle = "#3f3547"; x.lineWidth = 3; for (let r = 0; r < 8; r++) for (let k = 0; k < 16; k++) x.strokeRect(px + W * .09 + k * W * .052 + (r % 2) * 20, py + H * .4 + r * H * .07, W * .052, H * .07);
  const tingkat = (cx, y, w, h) => { poli(x, [[cx - w * .6, y + h], [cx - w * .38, y], [cx + w * .38, y], [cx + w * .6, y + h]], merah, 5); poli(x, [[cx - w * .7, y + h + 10], [cx - w * .58, y + h - 16], [cx + w * .58, y + h - 16], [cx + w * .7, y + h + 10]], "#7d1f1f", 4); };
  tingkat(px + W * .5, py + H * .05, W * .5, H * .16); tingkat(px + W * .5, py + H * .2, W * .7, H * .17);
  [.12, .88].forEach(f => { kotak(x, px + W * f - W * .05, py + H * .26, W * .1, H * .42, "#4a3f53", 5); tingkat(px + W * f, py + H * .13, W * .16, H * .14); });
  const cx = px + W / 2, cy = py + H * .6;   // lambang wajah Oni
  poli(x, [[cx - W * .09, cy - H * .06], [cx - W * .13, cy - H * .2], [cx - W * .03, cy - H * .09]], "#f2e6c8", 4); poli(x, [[cx + W * .09, cy - H * .06], [cx + W * .13, cy - H * .2], [cx + W * .03, cy - H * .09]], "#f2e6c8", 4);
  bulat(x, cx, cy, W * .1, "#d63a2e", 5); bulat(x, cx - W * .04, cy - H * .015, 8, "#ffe27a", 3); bulat(x, cx + W * .04, cy - H * .015, 8, "#ffe27a", 3);
  poli(x, [[cx - W * .05, cy + H * .035], [cx - W * .035, cy + H * .075], [cx - W * .02, cy + H * .035]], "#fff", 2); poli(x, [[cx + W * .05, cy + H * .035], [cx + W * .035, cy + H * .075], [cx + W * .02, cy + H * .035]], "#fff", 2);
  rr(x, px + W * .45, py + H * .78, W * .1, H * .22, W * .05); x.fillStyle = "#1c1218"; x.fill(); x.lineWidth = 5; x.strokeStyle = LINE; x.stroke();
  [.36, .64].forEach(f => { bulat(x, px + W * f, py + H * .86, 10, "#ff8a2a", 3); bulat(x, px + W * f, py + H * .86, 5, "#ffe27a", 0); });
}
function air(x, o, T) {
  const cx = (o.x + o.w / 2) * S, cy = (o.y + o.h / 2) * S, R = o.w * S / 2;
  bayang(x, cx, cy + R * .15, R * 1.05, R * .8, .2);
  bulat(x, cx, cy, R * .95, "#e6dfcc", 5); bulat(x, cx, cy, R * .78, T.air[0], 4); bulat(x, cx, cy, R * .5, T.air[1], 0);
  x.strokeStyle = "#fff"; x.lineWidth = 3; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx, cy, R * (.55 + k * .08), .3 + k, 1.2 + k); x.stroke(); }
  bulat(x, cx, cy, R * .26, "#e6dfcc", 4); bulat(x, cx, cy - R * .12, R * .14, T.air[1], 3);
  x.strokeStyle = "#e9f8ff"; x.lineWidth = 4; x.lineCap = "round"; [-1, 0, 1].forEach(d => { x.beginPath(); x.moveTo(cx, cy - R * .25); x.quadraticCurveTo(cx + d * R * .2, cy - R * .6, cx + d * R * .34, cy - R * .32); x.stroke(); });
}
function sumur(x, o) { const cx = (o.x + o.w / 2) * S, cy = (o.y + o.h / 2) * S, R = o.w * S * .36; bayang(x, cx, cy + R, R * 1.3, R * .6, .2); bulat(x, cx, cy, R, "#b9ae98", 5); bulat(x, cx, cy, R * .62, "#1f3d52", 3); kotak(x, cx - R * 1.05, cy - R * 1.6, 7, R * 1.4, "#7a4a28", 2, 3); kotak(x, cx + R * .95, cy - R * 1.6, 7, R * 1.4, "#7a4a28", 2, 3); poli(x, [[cx - R * 1.4, cy - R * 1.5], [cx, cy - R * 2.3], [cx + R * 1.4, cy - R * 1.5]], "#c8523a", 4); }
function torii(x, o) { const px = o.x * S, py = o.y * S, W = o.w * S, H = o.h * S; bayang(x, px + W / 2, py + H, W * .5, 10, .2); [.12, .82].forEach(f => kotak(x, px + W * f, py + H * .2, W * .06, H * .8, "#d33a2c", 3, 4)); kotak(x, px - W * .03, py + H * .12, W * 1.06, H * .12, "#d33a2c", 3, 4); kotak(x, px + W * .06, py + H * .34, W * .88, H * .08, "#d33a2c", 2, 4); poli(x, [[px - W * .06, py + H * .12], [px - W * .02, py + H * .02], [px + W * 1.02, py + H * .02], [px + W * 1.06, py + H * .12]], "#2a2a2a", 4); }
function tong(x, o) { const cx = (o.x + .5) * S, cy = (o.y + .6) * S; bayang(x, cx, cy + S * .3, S * .35, 8, .2); kotak(x, cx - S * .3, cy - S * .3, S * .6, S * .6, "#a8703a", 10, 4); x.strokeStyle = LINE; x.lineWidth = 3; [-.1, .12].forEach(d => { x.beginPath(); x.moveTo(cx - S * .3, cy + S * d); x.lineTo(cx + S * .3, cy + S * d); x.stroke(); }); }
const OBJ = { rumah, istana, kuil, benteng, air, sumur, torii, tong };

/* ---------- pohon, semak, batu ---------- */
function pohon(x, cx, cy, T, r, pinus, mati) {
  bayang(x, cx, cy + S * .06, S * .5, S * .16, .22);
  if (mati) { x.strokeStyle = "#3a2c33"; x.lineWidth = 8; x.lineCap = "round"; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy - S * 1.1); x.moveTo(cx, cy - S * .6); x.lineTo(cx - S * .4, cy - S * 1.0); x.moveTo(cx, cy - S * .8); x.lineTo(cx + S * .35, cy - S * 1.2); x.stroke(); return; }
  kotak(x, cx - 8, cy - S * .5, 16, S * .52, "#8b5a33", 3, 3);
  if (pinus) { [[.9, -.55, 1.0], [.7, -.95, .8], [.5, -1.3, .6]].forEach(([w, y, s]) => poli(x, [[cx - S * w * .55, cy + S * y + S * .5], [cx, cy + S * y - S * .35], [cx + S * w * .55, cy + S * y + S * .5]], T.pinus[0], 4)); x.fillStyle = T.pinus[1]; return; }
  const R = S * (.5 + r * .16);
  [[-.55, -.9, .72], [.55, -.9, .72], [0, -1.35, .78], [0, -.75, .95]].forEach(([dx, dy, k]) => bulat(x, cx + dx * R, cy + dy * R, R * k, T.daun[0], 4));
  [[-.5, -1.0, .3], [.1, -1.45, .3], [-.1, -.85, .35]].forEach(([dx, dy, k]) => bulat(x, cx + dx * R, cy + dy * R, R * k, T.daun[2], 0));
}
function semak(x, cx, cy, T) { bayang(x, cx, cy + 8, S * .4, 9, .2); [[-.22, -.2, .3], [.22, -.2, .3], [0, -.34, .34]].forEach(([dx, dy, k]) => bulat(x, cx + dx * S, cy + dy * S, S * k, T.daun[0], 4)); bulat(x, cx - S * .1, cy - S * .4, 6, T.daun[2], 0); }
function batuBesar(x, cx, cy, T) { bayang(x, cx, cy + 8, S * .45, 10, .25); poli(x, [[cx - S * .42, cy + 6], [cx - S * .3, cy - S * .35], [cx + S * .05, cy - S * .5], [cx + S * .4, cy - S * .2], [cx + S * .45, cy + 6]], T.batu[0], 4); x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(cx - S * .2, cy - S * .35, S * .2, 6); }

/* ---------- render utama ---------- */
export function gambar(def) {
  const { w, h, g } = def, T = TEMA[def.tema] || TEMA.normal, r = mul(def.seed * 31 + 7);
  const c = document.createElement("canvas"); c.width = w * S; c.height = h * S; const x = c.getContext("2d");
  const sel = (chs, f) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (chs.includes(g[j][i])) f(i, j, g[j][i]); };
  // 1. rumput: warna per tile + bercak besar + rumput kecil + bunga
  sel(".fTPXrb|c^", (i, j) => { x.fillStyle = T.rumput[Math.floor(r() * 3)]; x.fillRect(i * S, j * S, S + 1, S + 1); });
  for (let k = 0; k < w * h / 9; k++) { x.fillStyle = r() < .5 ? "rgba(255,255,255,.07)" : "rgba(0,60,0,.06)"; x.beginPath(); x.ellipse(r() * w * S, r() * h * S, S * (1 + r() * 2), S * (.8 + r() * 1.4), 0, 0, 7); x.fill(); }
  sel(".fb", (i, j, ch) => {
    if (r() < .5) { const tx = i * S + r() * S * .8 + 8, ty = j * S + r() * S * .8 + 12; x.strokeStyle = T.tuft; x.lineWidth = 3; x.lineCap = "round"; [-5, 0, 5].forEach(d => { x.beginPath(); x.moveTo(tx + d, ty); x.lineTo(tx + d * 1.4, ty - 9 - Math.abs(d)); x.stroke(); }); }
    if (ch === "f" || (def.tema !== "oni" && r() < .05)) { const n = ch === "f" ? 4 : 1; for (let k = 0; k < n; k++) { const fx = i * S + r() * S, fy = j * S + r() * S; bulat(x, fx, fy, 5, ["#fff", "#ffd1e3", "#fff2a0", "#d7c2ff"][Math.floor(r() * 4)], 0); bulat(x, fx, fy, 2, "#f2a93b", 0); } }
  });
  if (def.tema === "oni") sel("^", (i, j) => { if (r() < .22) { x.strokeStyle = "#3a2c37"; x.lineWidth = 2; x.beginPath(); const sx = i * S + r() * S, sy = j * S + r() * S; x.moveTo(sx, sy); x.lineTo(sx + 14, sy + 10); x.lineTo(sx + 10, sy + 24); x.stroke(); } });
  // 2. air + lahar (busa tepi, isi, gelombang)
  // petak membulat: sudut luar dibulatkan bila kedua sisi tetangganya kosong → bentuk melengkung, bukan tangga
  const ada = (chs, i, j) => i >= 0 && j >= 0 && i < w && j < h && chs.includes(g[j][i]);
  const petak = (chs, i, j, pad, rad) => {
    const N = ada(chs, i, j - 1), Sx = ada(chs, i, j + 1), Wn = ada(chs, i - 1, j), E = ada(chs, i + 1, j);
    const x0 = i * S - pad, y0 = j * S - pad, x1 = i * S + S + pad, y1 = j * S + S + pad;
    const tl = !N && !Wn ? rad : 0, tr = !N && !E ? rad : 0, br = !Sx && !E ? rad : 0, bl = !Sx && !Wn ? rad : 0;
    x.beginPath(); x.moveTo(x0 + tl, y0); x.arcTo(x1, y0, x1, y1, tr); x.arcTo(x1, y1, x0, y1, br); x.arcTo(x0, y1, x0, y0, bl); x.arcTo(x0, y0, x1, y0, tl); x.closePath(); x.fill();
  };
  const airCh = "~l";
  x.fillStyle = "rgba(255,255,255,.9)"; sel(airCh, (i, j) => petak(airCh, i, j, 6, 34));
  x.fillStyle = T.air[0]; sel(airCh, (i, j) => petak(airCh, i, j, 1, 30));
  sel(airCh, (i, j) => { for (let k = 0; k < 2; k++) { x.strokeStyle = T.air[1]; x.lineWidth = 3; x.lineCap = "round"; const sx = i * S + r() * S * .5 + 8, sy = j * S + r() * S * .8 + 8; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(sx + 12, sy - 7, sx + 24, sy); x.stroke(); } });
  // 3. jalan tanah & batu (tepi gelap membulat, isi, tekstur)
  const lapis = (chs, [isi, tepi], tb, rad) => { x.fillStyle = tepi; sel(chs, (i, j) => petak(chs, i, j, tb, rad + tb)); x.fillStyle = isi; sel(chs, (i, j) => petak(chs, i, j, 1, rad)); };
  lapis("=", T.tanah, 6, 26);
  sel("=", (i, j) => { for (let k = 0; k < 3; k++) { x.fillStyle = "rgba(160,120,60,.28)"; x.beginPath(); x.ellipse(i * S + r() * S, j * S + r() * S, 7 + r() * 8, 4 + r() * 4, 0, 0, 7); x.fill(); } });
  lapis("o", T.batu, 5, 30);
  sel("o", (i, j) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const sx = i * S + a * S / 2 + 3, sy = j * S + b * S / 2 + 3 + (a % 2) * 4; rr(x, sx, sy, S / 2 - 6, S / 2 - 6, 8); x.fillStyle = r() < .5 ? "rgba(255,255,255,.22)" : "rgba(0,0,0,.07)"; x.fill(); x.strokeStyle = T.batu[1]; x.lineWidth = 2; x.stroke(); } });
  // jembatan kayu
  sel("%", (i, j) => { x.fillStyle = "#a87038"; x.fillRect(i * S, j * S, S, S); x.strokeStyle = "#6e4622"; x.lineWidth = 3; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(i * S, j * S + k * S / 4); x.lineTo(i * S + S, j * S + k * S / 4); x.stroke(); } });
  sel("%", (i, j) => { if (g[j][i - 1] !== "%") { x.fillStyle = "#6e4622"; x.fillRect(i * S - 4, j * S, 8, S); } if (g[j][i + 1] !== "%") { x.fillStyle = "#6e4622"; x.fillRect(i * S + S - 4, j * S, 8, S); } });
  // ladang
  sel("c", (i, j) => { x.fillStyle = "#8a5a32"; x.fillRect(i * S, j * S, S + 1, S + 1); for (let k = 0; k < 4; k++) { x.strokeStyle = "#5d9a3a"; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(i * S + 6, j * S + k * 16 + 8); x.lineTo(i * S + S - 6, j * S + k * 16 + 8); x.stroke(); x.strokeStyle = "#8fd05a"; x.lineWidth = 2; x.stroke(); } });
  // pagar
  sel("|", (i, j) => { x.fillStyle = "rgba(0,0,0,.15)"; x.fillRect(i * S, j * S + S * .62, S, 8); x.strokeStyle = "#8b5a33"; x.lineWidth = 6; x.beginPath(); x.moveTo(i * S, j * S + S * .4); x.lineTo(i * S + S, j * S + S * .4); x.moveTo(i * S, j * S + S * .62); x.lineTo(i * S + S, j * S + S * .62); x.stroke(); kotak(x, i * S + S * .4, j * S + S * .22, 10, S * .5, "#a87038", 2, 3); });
  // 4. objek + pohon, diurutkan menurut kaki (y) agar tumpang-tindih wajar
  const item = [];
  def.o.forEach(o => item.push({ y: (o.y + o.h) * S, f: () => OBJ[o.t](x, o, T) }));
  sel("TPXbr", (i, j, ch) => {
    const cx = i * S + S / 2 + (r() - .5) * 14, cy = j * S + S * .78 + (r() - .5) * 8, rad = r();
    item.push({ y: cy, f: () => ch === "b" ? semak(x, cx, cy, T) : ch === "r" ? batuBesar(x, cx, cy, T) : pohon(x, cx, cy, T, rad, ch === "P" || (ch === "T" && r() < .22), ch === "X") });
  });
  item.sort((a, b) => a.y - b.y).forEach(it => it.f());
  // 5. dekorasi: lingkaran sihir (kerajaan)
  (def.sihir || []).forEach(([ti, tj]) => { const cx = ti * S, cy = tj * S; x.strokeStyle = "rgba(180,240,255,.9)"; x.lineWidth = 4; x.shadowColor = "#9ee8ff"; x.shadowBlur = 16; x.beginPath(); x.arc(cx, cy, S * .8, 0, 7); x.stroke(); for (let k = 0; k < 2; k++) { x.beginPath(); for (let a = 0; a < 3; a++) { const an = a * 2.094 + k * 1.047 - 1.57; x.lineTo(cx + Math.cos(an) * S * .8, cy + Math.sin(an) * S * .8); } x.closePath(); x.stroke(); } x.shadowBlur = 0; });
  return c;
}
