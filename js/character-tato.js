/* ========================================================================
   BADAN COWOK TANPA BAJU + OTOT + TATO (Des 2026, versi 2)
   - Siluet badan TIDAK pernah lebih lebar dari bahu standar (x 136–264): otot ditampilkan
     lewat definisi dada/perut & lengan, bukan dengan melebarkan badan.
   - Lengan digambar sebagai poligon yang mengikuti kurva lengan istirahat (sama dengan restArms).
   - Tato digambar di ruang (u,v) lengan / koordinat dada lalu DI-CLIP ke kulit → tidak ada yang keluar.
   - Semua tato berwarna (tanpa hitam). Gaya irezumi: full sleeve & full dada.
   ======================================================================== */
const SK = "#f5d4b3";
const TORSO = "M135 200 Q200 180 265 200 L270 345 L130 345 Z";
const SLV_L = "M135 205 Q110 240 115 300 L135 330 L145 325 L140 295 Q145 240 155 215 Z", SLV_R = "M265 205 Q290 240 285 300 L265 330 L255 325 L260 295 Q255 240 245 215 Z";
const HANDS = `<circle cx="123" cy="325" r="11" fill="${SK}"/><circle cx="277" cy="325" r="11" fill="${SK}"/>`;
const r1 = (n) => Math.round(n * 10) / 10;
const SHD = `stroke="#8b4a2b" stroke-opacity=".38" fill="none" stroke-linecap="round"`;
let _id = 0; const uid = (p) => p + (++_id);

/* ---------- geometri ---------- */
function cr(pts, n = 8, closed = false) {   // Catmull-Rom → titik rapat
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]], out = [];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < n; k++) {
    const t = k / n, t2 = t * t, t3 = t2 * t, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    out.push([0, 1].map(j => .5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3)));
  }
  if (!closed) out.push(pts[pts.length - 1]);
  return out;
}
const poly = (pts, z = true) => "M" + pts.map(p => r1(p[0]) + " " + r1(p[1])).join(" L") + (z ? "Z" : "");
const smooth = (pts, closed = true, n = 8) => poly(cr(pts, n, closed), closed);
/* tabung (badan naga/ular) dari garis tengah: r(t) = tebal */
function tube(center, rf, n = 6) {
  const c = cr(center, n), L = [], R = [], N = [];
  c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, r = rf(i / (c.length - 1)); N.push([nx, ny, r]); L.push([p[0] + nx * r, p[1] + ny * r]); R.push([p[0] - nx * r, p[1] - ny * r]); });
  return { c, L, R, N, d: poly([...L, ...R.reverse()]), Rr: R.slice().reverse() };
}

/* ---------- BADAN (torso) ---------- */
export function torsoD(m = 0) {
  const sw = 64, wa = 50 - m * 1.5, X = (v) => r1(200 + v), Y = (v) => r1(200 - v);
  return `M${Y(sw)} 206 Q200 189 ${X(sw)} 206 C${X(sw + 2)} 250 ${X(wa + 5)} 292 ${X(wa)} 342 L${Y(wa)} 342 C${Y(wa + 5)} 292 ${Y(sw + 2)} 250 ${Y(sw)} 206Z`;
}
export function badanTorso(m = 0, celana = false, tatoChest = "") {
  const wa = 50 - m * 1.5, X = (v) => r1(200 + v), Y = (v) => r1(200 - v), D = torsoD(m), cid = uid("tsc");
  let s = `<path d="${TORSO}" fill="${SK}" fill-opacity="0"/>`;   // dibaca weapon-anim → lengan warna kulit
  s += `<path d="${SLV_L}" fill="${SK}"/><path d="${SLV_R}" fill="${SK}"/>${HANDS}`;   // lengan statis (bila memegang item non-animasi)
  s += `<path d="${D}" fill="${SK}" stroke="#c48b62" stroke-width="1.6"/>`;
  if (tatoChest) s += `<defs><clipPath id="${cid}"><path d="${D}"/></clipPath></defs><g clip-path="url(#${cid})">${tatoChest}</g>`;
  let o = "";   // definisi otot DI ATAS tato (tato ikut "melengkung" di badan)
  if (m >= 3) o += `<path d="M186 197 Q168 204 146 208 M214 197 Q232 204 254 208" ${SHD} stroke-width="2"/>`;   // trapezius
  o += `<path d="M176 204 Q188 211 198 206 M224 204 Q212 211 202 206" ${SHD} stroke-width="1.6"/>`;   // tulang selangka
  if (m === 0) o += `<path d="M168 246 Q184 254 196 248 M232 246 Q216 254 204 248" ${SHD} stroke-width="1.6"/>`;
  else {
    const pw = 24 + m * 4, ph = 236 + m * 3;
    o += `<path d="M200 220 C188 216 ${200 - pw} 218 ${200 - pw - 4} 230 C${200 - pw} ${ph + 10} 186 ${ph + 14} 200 ${ph + 6}Z M200 220 C212 216 ${200 + pw} 218 ${200 + pw + 4} 230 C${200 + pw} ${ph + 10} 214 ${ph + 14} 200 ${ph + 6}Z" fill="#8b4a2b" fill-opacity="${.05 + m * .02}" ${SHD} stroke-width="2"/>`;
    const rows = Math.min(4, m + 1), y0 = ph + 16, rh = (334 - y0) / (rows + .3);
    for (let i = 0; i < rows; i++) { const y = r1(y0 + i * rh), hh = r1(rh - 4), w = 14 - i; o += `<rect x="${200 - w - 2}" y="${y}" width="${w}" height="${hh}" rx="5" fill="#8b4a2b" fill-opacity="${.04 + m * .015}" ${SHD} stroke-width="1.4"/><rect x="202" y="${y}" width="${w}" height="${hh}" rx="5" fill="#8b4a2b" fill-opacity="${.04 + m * .015}" ${SHD} stroke-width="1.4"/>`; }
    if (m >= 2) o += `<path d="M${Y(wa + 6)} 294 Q${Y(wa - 8)} 322 184 338 M${X(wa + 6)} 294 Q${X(wa - 8)} 322 216 338" ${SHD} stroke-width="2"/>`;   // garis V
    if (m >= 3) o += `<path d="M144 252 l9 4 M145 264 l9 4 M146 276 l9 4 M256 252 l-9 4 M255 264 l-9 4 M254 276 l-9 4" ${SHD} stroke-width="1.5"/>`;
  }
  if (m < 3) o += `<ellipse cx="200" cy="326" rx="2.4" ry="3.4" fill="#8b4a2b" fill-opacity=".45"/>`;
  o += `<path d="M150 214 Q200 202 250 214" stroke="#fff" stroke-opacity=".16" stroke-width="6" fill="none"/>`;
  s += o;
  if (!celana) s += `<rect x="160" y="334" width="80" height="12" rx="3" fill="#f7f8fc" stroke="#c7cde0" stroke-width="2"/>`;   // karet celana putih bawaan
  return s;
}

/* ---------- LENGAN (pose istirahat, sama seperti restArms) ---------- */
const ARM = { L: [[146, 218], [127, 284], [140, 322]], R: [[254, 218], [273, 284], [260, 322]] };
const bez = (k, t) => { const [a, b, c] = ARM[k], u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1], 2 * u * (b[0] - a[0]) + 2 * t * (c[0] - b[0]), 2 * u * (b[1] - a[1]) + 2 * t * (c[1] - b[1])]; };
/* lebar setengah lengan di sisi luar/dalam pada parameter t */
const halfW = (m, t, outer) => { const W = 10 + m * 1.3, bic = m * 1.5 * Math.exp(-(((t - .34) / .14) ** 2)), del = (1 + m * .7) * Math.exp(-(((t - .04) / .09) ** 2)); return W * (1 - .2 * t) + (outer ? bic + del : bic * .35 + del * .3); };
/* titik di lengan: u = -1 (sisi dalam) … +1 (sisi luar), v = 0 (bahu) … 1 (pergelangan) */
export function armMap(k, m) {
  return (u, v) => { const [x, y, dx, dy] = bez(k, v), l = Math.hypot(dx, dy) || 1; let nx = dy / l, ny = -dx / l; if (k === "L") { nx = -nx; ny = -ny; } const w = halfW(m, v, u >= 0); return [x + nx * u * w, y + ny * u * w]; };
}
export function armD(k, m) { const f = armMap(k, m), o = [], i = []; for (let t = 0; t <= 1.0001; t += .04) { o.push(f(1, t)); i.push(f(-1, t)); } return poly([...o, ...i.reverse()]); }
export function badanLengan(m = 0, skin = SK, tato = null) {
  const st = "#c48b62"; let s = "";
  for (const k of ["L", "R"]) {
    const d = armD(k, m), cid = uid("arc"), f = armMap(k, m);
    s += `<path d="${d}" fill="${skin}" stroke="${st}" stroke-width="1.6" stroke-linejoin="round"/>`;
    const tt = tato ? tato(k, f, m) : "";
    if (tt) s += `<defs><clipPath id="${cid}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${cid})">${tt}</g>`;
    if (m >= 1) { const a = f(.15, .2), b = f(.55, .46), c = f(-.5, .62), e = f(.5, .62); s += `<path d="M${r1(a[0])} ${r1(a[1])} Q${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2 - 2)} ${r1(b[0])} ${r1(b[1])}" ${SHD} stroke-width="1.3"/><path d="M${r1(c[0])} ${r1(c[1])} Q${r1((c[0] + e[0]) / 2)} ${r1((c[1] + e[1]) / 2 + 3)} ${r1(e[0])} ${r1(e[1])}" ${SHD} stroke-width="1.3"/>`; }
    if (m >= 1) { const a = f(1, .12), b = f(.2, .14); s += `<path d="M${r1(a[0])} ${r1(a[1])} Q${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2 + 4)} ${r1(b[0])} ${r1(b[1])}" ${SHD} stroke-width="1.3"/>`; }
    if (m >= 4) { const p = [f(.2, .7), f(-.1, .8), f(.15, .9)]; s += `<path d="${poly(cr(p, 6), false)}" stroke="#7aa2c8" stroke-opacity=".6" stroke-width="1.3" fill="none"/>`; }
    s += `<circle cx="${ARM[k][2][0]}" cy="326" r="${11 + Math.floor(m / 2)}" fill="${skin}" stroke="${st}" stroke-width="1.2"/>`;
  }
  return s;
}

/* ======================= TATO ======================= */
/* --- unsur gaya irezumi (koordinat bebas) --- */
const C = {   // palet (tanpa hitam)
  navy: "#1e3a8a", biru: "#2563eb", langit: "#7dd3fc", hijau: "#16a34a", hijauT: "#14532d", emas: "#facc15", emasT: "#a16207",
  merah: "#dc2626", merahT: "#7f1d1d", oranye: "#f97316", pink: "#f9a8d4", pinkT: "#db2777", ungu: "#7c3aed", unguT: "#4c1d95", krem: "#fef3c7",
};
const sakura = (x, y, r = 4, rot = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${rot})">${[0, 72, 144, 216, 288].map(a => `<path d="M0 0 Q${-r * .7} ${-r * .9} 0 ${-r * 1.6} Q${r * .7} ${-r * .9} 0 0Z" fill="${C.pink}" stroke="${C.pinkT}" stroke-width=".6" transform="rotate(${a})"/>`).join("")}<circle r="${r * .3}" fill="${C.emas}"/></g>`;
const cloud = (x, y, s = 1, f = "#bfdbfe", st = C.biru) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})"><path d="M-16 4 Q-18 -6 -8 -6 Q-6 -14 4 -12 Q12 -16 16 -6 Q24 -4 20 6 Z" fill="${f}" stroke="${st}" stroke-width="1.4"/><path d="M-8 2 q4 -6 8 0 M4 0 q4 -5 8 0" stroke="${st}" stroke-width="1.1" fill="none"/></g>`;
const flame = (x, y, s = 1, rot = 0, f = C.oranye, st = C.merahT) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${rot}) scale(${s})"><path d="M0 12 Q-10 2 -4 -6 Q-2 2 2 -2 Q-2 -10 4 -16 Q4 -6 10 -2 Q12 8 0 12Z" fill="${f}" stroke="${st}" stroke-width="1.2"/><path d="M0 9 Q-4 4 -1 0 Q2 4 4 2 Q4 7 0 9Z" fill="${C.emas}"/></g>`;
/* latar "angin" (gakubori) berwarna untuk full sleeve/dada — diagonal tebal biru/ungu */
const windBars = (x0, y0, x1, y1, c1 = C.navy, c2 = C.unguT, op = .55) => { let s = ""; for (let i = -12; i < 22; i++) { const x = x0 + i * 14; s += `<path d="M${x} ${y1} Q${x + 30} ${(y0 + y1) / 2} ${x + 60} ${y0}" stroke="${i % 2 ? c1 : c2}" stroke-width="7" stroke-opacity="${op}" fill="none"/>`; } return s; };
/* naga (dari garis tengah xy): sisik, perut, sirip */
function dragon(center, o = {}) {
  const { r = 7, body = C.hijau, dark = C.hijauT, belly = C.emas, fin = C.merah } = o;
  const T = tube(center, (t) => r * (t < .1 ? .75 + t * 2.5 : t > .8 ? 1 - (t - .8) * 4 : 1), 5);
  let s = "";
  T.L.forEach((p, i) => { if (i % 3 === 1 && i < T.L.length - 3) { const [nx, ny] = T.N[i], q = T.L[i + 1]; s += `<path d="M${r1(p[0])} ${r1(p[1])} L${r1((p[0] + q[0]) / 2 + nx * 7)} ${r1((p[1] + q[1]) / 2 + ny * 7)} L${r1(q[0])} ${r1(q[1])}Z" fill="${fin}" stroke="${dark}" stroke-width="1"/>`; } });
  s += `<path d="${T.d}" fill="${body}" stroke="${dark}" stroke-width="1.8" stroke-linejoin="round"/>`;
  const B = T.c.map((p, i) => [p[0] - T.N[i][0] * T.N[i][2] * .55, p[1] - T.N[i][1] * T.N[i][2] * .55]), B2 = T.R.map((p, i) => p);
  s += `<path d="${poly(B, false)}" stroke="${belly}" stroke-width="${r1(r * .7)}" fill="none" stroke-linecap="round"/>`;
  for (let i = 2; i < T.c.length - 2; i += 2) { const [x, y] = T.c[i], [nx, ny, rr] = T.N[i]; s += `<path d="M${r1(x + nx * rr * .8)} ${r1(y + ny * rr * .8)} q${r1(-ny * 3)} ${r1(nx * 3)} ${r1(-nx * rr * .9)} ${r1(-ny * rr * .9)}" stroke="${dark}" stroke-width="1" fill="none" stroke-opacity=".7"/>`; }
  for (let i = 1; i < B.length - 1; i += 2) { const [x, y] = B[i], [nx, ny] = T.N[i]; s += `<path d="M${r1(x + nx * 2.4)} ${r1(y + ny * 2.4)} L${r1(x - nx * 2.4)} ${r1(y - ny * 2.4)}" stroke="${C.emasT}" stroke-width="1" stroke-opacity=".7"/>`; }
  void B2;
  return s;
}
/* kepala naga menghadap kanan; s = skala, a = rotasi */
const dragonHead = (x, y, s = 1, a = 0, o = {}) => { const { body = C.hijau, dark = C.hijauT, mane = C.merah } = o; return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${a}) scale(${s})">
  <path d="M-14 -6 Q-22 -18 -10 -22 Q-14 -12 -4 -12 Q-8 -24 4 -24 Q0 -16 8 -14 Z" fill="${mane}" stroke="${C.merahT}" stroke-width="1"/>
  <path d="M-12 -8 Q2 -18 18 -12 L30 -10 Q34 -6 28 -3 L16 -2 Q22 2 30 4 Q30 10 20 10 Q4 12 -12 6 Z" fill="${body}" stroke="${dark}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M16 -2 L28 -3 M18 4 l2 3 l2 -3 l2 3 l2 -3" stroke="#fff" stroke-width="1.4" fill="none"/>
  <path d="M-2 -10 Q8 -14 14 -10" stroke="${C.emas}" stroke-width="2" fill="none"/>
  <ellipse cx="8" cy="-9" rx="3.2" ry="2.2" fill="${C.emas}" stroke="${C.merahT}" stroke-width=".8"/><circle cx="8.6" cy="-9" r="1" fill="${C.merahT}"/>
  <path d="M-6 -12 Q-12 -26 -22 -28 M0 -12 Q-2 -26 -10 -32" stroke="${C.krem}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M28 -6 Q40 -14 46 -6 M26 6 Q38 12 44 6" stroke="${C.oranye}" stroke-width="1.4" fill="none"/>
  <path d="M-12 6 Q-20 10 -24 4 M-12 0 Q-22 0 -26 -6" stroke="${mane}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`; };

/* --- ruang lengan: gambar dengan f(u,v) → otomatis mengikuti lengan --- */
const at = (f, u, v) => f(u, v).map(r1);
const mapPoly = (f, pts, closed = true, n = 6) => poly(cr(pts, n, closed).map(([u, v]) => f(u, v)), closed);
const armBg = (f, c1, c2) => {   // latar full sleeve: pita diagonal berwarna
  let s = ""; for (let i = 0; i < 14; i++) { const v = i / 13; s += `<path d="${mapPoly(f, [[-1.3, v - .05], [0, v + .02], [1.3, v + .1]], false)}" stroke="${i % 2 ? c1 : c2}" stroke-width="5.5" stroke-opacity=".9" fill="none"/>`; } return s;
};
const ARMSET = {
  naga: (k, f, m) => {   // full sleeve naga hijau + awan + api
    let s = armBg(f, "#3b82f6", "#60a5fa");
    const cl = [[.1, .55], [-.2, .88]].map(([u, v]) => { const [x, y] = at(f, u, v); return cloud(x, y, .65); }).join("");
    s += cl + [[.6, .72], [-.6, .3]].map(([u, v]) => { const [x, y] = at(f, u, v); return flame(x, y, .7, k === "L" ? -20 : 20); }).join("");
    const ctr = [[.5, .05], [-.45, .24], [.5, .44], [-.45, .64], [.35, .84], [-.1, 1.02]].map(([u, v]) => f(u, v));
    s += dragon(ctr, { r: 5.4 + m * .3 });
    const [hx, hy] = at(f, .1, .06); s += dragonHead(hx, hy, .45, k === "L" ? 160 : 20);
    return s;
  },
  koi: (k, f) => {   // full sleeve koi + ombak + sakura
    let s = "";
    for (let i = 0; i < 9; i++) { const v = .1 + i * .11; s += `<path d="${mapPoly(f, [[-1.2, v], [-.6, v - .04], [0, v], [.6, v - .04], [1.2, v]], false)}" stroke="${C.biru}" stroke-width="4.5" stroke-opacity=".7" fill="none"/><path d="${mapPoly(f, [[-1.2, v + .025], [-.6, v - .015], [0, v + .025], [.6, v - .015], [1.2, v + .025]], false)}" stroke="${C.langit}" stroke-width="1.6" fill="none"/>`; }
    const koi = (v0, dir, col) => { const body = [[0, v0], [.45, v0 + .06 * dir], [.2, v0 + .2 * dir], [0, v0 + .26 * dir], [-.2, v0 + .2 * dir], [-.45, v0 + .06 * dir]]; const [tx, ty] = at(f, 0, v0 + .3 * dir); return `<path d="${mapPoly(f, body)}" fill="${col}" stroke="${C.merahT}" stroke-width="1.4"/><path d="${mapPoly(f, [[0, v0 + .25 * dir], [-.5, v0 + .36 * dir], [0, v0 + .31 * dir], [.5, v0 + .36 * dir]])}" fill="${col}" stroke="${C.merahT}" stroke-width="1.2"/>` + [[.15, v0 + .08 * dir], [-.15, v0 + .15 * dir]].map(([u, v]) => { const [x, y] = at(f, u, v); return `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`; }).join("") + (() => { const [x, y] = at(f, .12, v0 + .03 * dir); return `<circle cx="${x}" cy="${y}" r="1.2" fill="${C.navy}"/>`; })() + `<path d="M${tx} ${ty} l0 0" />`; };
    s += koi(.04, 1, C.oranye) + koi(.96, -1, C.merah);
    s += [[.6, .5, 4], [-.5, .55, 3.4], [.1, .44, 3]].map(([u, v, r]) => { const [x, y] = at(f, u, v); return sakura(x, y, r, 20); }).join("");
    return s;
  },
  phoenix: (k, f) => {   // full sleeve phoenix api
    let s = armBg(f, "#c084fc", "#f0abfc");
    for (let i = 0; i < 7; i++) { const v = .12 + i * .12, u = i % 2 ? .35 : -.35; s += `<path d="${mapPoly(f, [[u, v], [u + .5, v + .1], [u * .2, v + .22], [u - .5, v + .1]])}" fill="${i % 2 ? C.oranye : C.merah}" stroke="${C.merahT}" stroke-width="1.2"/><path d="${mapPoly(f, [[u, v + .02], [u * .3, v + .18]], false)}" stroke="${C.emas}" stroke-width="1.4" fill="none"/>`; }
    const [x, y] = at(f, 0, .06); s += `<g transform="translate(${x} ${y}) rotate(${k === "L" ? 10 : -10})"><path d="M-6 6 Q0 -10 8 -6 L14 -4 L8 0 Q6 8 -6 6Z" fill="${C.emas}" stroke="${C.merahT}" stroke-width="1.2"/><circle cx="4" cy="-4" r="1.4" fill="${C.merahT}"/><path d="M-4 -4 Q-10 -14 -2 -16 M0 -6 Q0 -16 8 -16" stroke="${C.oranye}" stroke-width="2" fill="none"/></g>`;
    return s;
  },
  tribal: (k, f) => {   // full sleeve tribal biru-tosca
    let s = "";
    for (let i = 0; i < 5; i++) { const v = i * .2; s += `<path d="${mapPoly(f, [[-1.1, v], [-.2, v + .06], [.6, v + .02], [1.1, v + .12], [.4, v + .14], [-.3, v + .2], [-1.1, v + .14]])}" fill="#0891b2" stroke="#155e75" stroke-width="1.2"/><path d="${mapPoly(f, [[-.6, v + .09], [0, v + .12], [.5, v + .08]], false)}" stroke="${C.langit}" stroke-width="1.6" fill="none"/>`; }
    return s;
  },
  kanji: (k, f) => { const [x, y] = at(f, .1, .34), [, , dx, dy] = bez(k, .34), a = r1(Math.atan2(dy, dx) * 180 / Math.PI - 90); return `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="11" fill="${C.merah}" opacity=".85"/><text x="0" y="6" text-anchor="middle" font-size="17" font-weight="900" fill="${C.krem}" font-family="serif">力</text></g>` + sakura(...at(f, -.3, .58), 3.4, 10) + sakura(...at(f, .4, .66), 3, 40); },
  bintang: (k, f) => { const [x, y] = at(f, 0, .93); return `<g transform="translate(${x} ${y})"><path d="M0 -6 L1.8 -1.8 6 -1.8 2.6 1 4 5.6 0 2.8 -4 5.6 -2.6 1 -6 -1.8 -1.8 -1.8Z" fill="${C.langit}" stroke="${C.navy}" stroke-width="1"/></g>` + (() => { const [a, b] = at(f, .4, .84); return `<circle cx="${a}" cy="${b}" r="1.6" fill="${C.emas}"/>`; })(); },
  mawar: (k, f) => { if (k !== "R") return ""; const [x, y] = at(f, 0, .9); return `<g transform="translate(${x} ${y})"><circle r="5" fill="#e11d48" stroke="#9f1239" stroke-width="1"/><path d="M-3 0 q3 -4 6 0 q-3 3 -6 0 M-1.5 -2 q2 -2 3 1" stroke="#fecdd3" stroke-width="1" fill="none"/><path d="M-4 4 q-5 2 -6 -2 q4 -1 6 2Z M4 4 q5 2 6 -2 q-4 -1 -6 2Z" fill="${C.hijau}"/></g>`; },
  petir: (k, f) => { if (k !== "L") return ""; const [x, y] = at(f, 0, .86); return `<path d="M${x - 2} ${y - 9} L${x + 4} ${y - 2} L${x - 1} ${y} L${x + 3} ${y + 9} L${x - 5} ${y} L${x} ${y - 2}Z" fill="${C.emas}" stroke="${C.emasT}" stroke-width="1"/>`; },
};

/* --- dada (koordinat badan, di-clip ke torso) --- */
const CHEST = {
  hannya: () => `<g transform="translate(200 262)">
    <path d="M-22 -34 Q-34 -54 -46 -52 Q-34 -46 -32 -30Z M22 -34 Q34 -54 46 -52 Q34 -46 32 -30Z" fill="${C.emas}" stroke="${C.emasT}" stroke-width="1.6"/>
    <path d="M-30 -30 Q0 -44 30 -30 Q38 -4 30 18 Q16 40 0 42 Q-16 40 -30 18 Q-38 -4 -30 -30Z" fill="${C.merah}" stroke="${C.merahT}" stroke-width="2"/>
    <path d="M-26 -22 Q-14 -30 -4 -20 M26 -22 Q14 -30 4 -20" stroke="${C.merahT}" stroke-width="2.4" fill="none"/>
    <path d="M-22 -14 Q-12 -22 -4 -10 Q-14 -6 -22 -14Z M22 -14 Q12 -22 4 -10 Q14 -6 22 -14Z" fill="${C.emas}" stroke="${C.merahT}" stroke-width="1.2"/><circle cx="-11" cy="-12" r="2.2" fill="${C.merahT}"/><circle cx="11" cy="-12" r="2.2" fill="${C.merahT}"/>
    <path d="M-6 -4 Q0 4 6 -4" stroke="${C.merahT}" stroke-width="2" fill="none"/>
    <path d="M-22 10 Q0 2 22 10 Q14 30 0 32 Q-14 30 -22 10Z" fill="${C.merahT}"/>
    <path d="M-18 11 L-14 20 L-10 12 L-6 21 L-2 12 L2 21 L6 12 L10 20 L14 12 L18 11 Q0 5 -18 11Z" fill="#fff"/>
    <path d="M-14 28 L-10 22 L-6 28 M6 28 L10 22 L14 28" fill="#fff"/>
    <path d="M-20 0 q-6 6 -4 14 M20 0 q6 6 4 14" stroke="${C.merahT}" stroke-width="1.6" fill="none"/></g>`,
  hannyaBg: () => [[-46, -10], [44, -4], [-40, 36], [42, 40]].map(([x, y], i) => cloud(200 + x, 262 + y, .9, i % 2 ? "#bfdbfe" : "#c4b5fd", i % 2 ? C.biru : C.ungu)).join("") + flame(156, 228, 1.1, -20) + flame(244, 228, 1.1, 20),
  harimau: () => `<g transform="translate(200 266)">
    <path d="M-36 -26 L-30 -46 L-16 -32 Q0 -38 16 -32 L30 -46 L36 -26 Q44 -2 30 20 Q14 38 0 38 Q-14 38 -30 20 Q-44 -2 -36 -26Z" fill="${C.oranye}" stroke="${C.merahT}" stroke-width="2"/>
    <path d="M-28 -40 L-24 -32 L-18 -34Z M28 -40 L24 -32 L18 -34Z" fill="${C.pink}"/>
    <path d="M-36 -12 l12 5 M-38 0 l14 2 M-36 12 l12 -2 M36 -12 l-12 5 M38 0 l-14 2 M36 12 l-12 -2 M-8 -34 l4 10 l4 -10 M0 -36 v10 M-14 -30 l4 8 M14 -30 l-4 8" stroke="${C.unguT}" stroke-width="3" stroke-linecap="round"/>
    <path d="M-24 -10 Q-14 -18 -4 -10 Q-14 -4 -24 -10Z M24 -10 Q14 -18 4 -10 Q14 -4 24 -10Z" fill="${C.emas}" stroke="${C.merahT}" stroke-width="1"/><ellipse cx="-14" cy="-10" rx="1.6" ry="3.4" fill="${C.hijauT}"/><ellipse cx="14" cy="-10" rx="1.6" ry="3.4" fill="${C.hijauT}"/>
    <path d="M-18 8 Q0 -2 18 8 Q14 28 0 30 Q-14 28 -18 8Z" fill="${C.krem}" stroke="${C.merahT}" stroke-width="1.4"/>
    <path d="M-6 2 L6 2 L0 9Z" fill="#e11d48"/><path d="M-12 14 Q0 26 12 14 Q0 20 -12 14Z" fill="${C.merah}"/><path d="M-10 13 l2 6 l2 -6 M10 13 l-2 6 l-2 -6" fill="#fff"/>
    <path d="M-20 6 l-14 -2 M-20 10 l-14 2 M20 6 l14 -2 M20 10 l14 2" stroke="${C.krem}" stroke-width="1.2"/></g>`,
  harimauBg: () => [[154, 314], [246, 314]].map(([x, y], i) => cloud(x, y, 1.1, i ? "#bfdbfe" : "#c4b5fd", i ? C.biru : C.ungu)).join("") + [[152, 226], [248, 226], [146, 270], [254, 270], [168, 334], [232, 334]].map(([x, y], i) => sakura(x, y, 5, i * 30)).join(""),
  phoenix: () => { let s = ""; for (const o of [-1, 1]) { for (let i = 0; i < 6; i++) { const a = -30 + i * 14, L = 62 - i * 5; s += `<g transform="translate(200 246) scale(${o} 1) rotate(${a})"><path d="M6 0 Q${L * .5} -10 ${L} -2 Q${L * .55} 6 6 6Z" fill="${i % 2 ? C.oranye : C.merah}" stroke="${C.merahT}" stroke-width="1.2"/><path d="M10 2 Q${L * .5} -2 ${L - 6} -1" stroke="${C.emas}" stroke-width="1.4" fill="none"/></g>`; } }
    s += `<path d="M200 226 Q190 250 194 290 Q196 316 186 336 M200 226 Q200 260 200 300 Q200 324 204 340 M200 226 Q212 250 206 292 Q206 316 216 336" stroke="${C.oranye}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M200 226 Q200 260 200 300" stroke="${C.emas}" stroke-width="2" fill="none"/>`;
    s += [[186, 336], [204, 340], [216, 336]].map(([x, y]) => flame(x, y - 4, .8, 180)).join("");
    s += `<path d="M194 240 Q190 224 200 214 Q208 210 214 216 L224 214 L214 222 Q212 236 200 244 Z" fill="${C.emas}" stroke="${C.merahT}" stroke-width="1.4"/><circle cx="206" cy="220" r="1.8" fill="${C.merahT}"/><path d="M198 216 Q190 204 196 196 M202 214 Q202 202 210 198" stroke="${C.merah}" stroke-width="2.4" fill="none"/>`;
    return s; },
  nagaDada: (big) => {   // naga melingkar dari bahu kiri melintasi dada ke pinggang
    let s = [[150, 300], [250, 250], [170, 228], [236, 322]].map(([x, y], i) => cloud(x, y, 1, i % 2 ? "#bfdbfe" : "#c4b5fd", i % 2 ? C.biru : C.ungu)).join("");
    s += [[158, 262, -30], [246, 292, 20], [214, 230, 0]].map(([x, y, a]) => flame(x, y, 1, a)).join("");
    const o = big ? { body: C.emas, dark: C.merahT, belly: C.krem, fin: C.merah } : {};
    s += dragon([[182, 222], [222, 226], [248, 256], [216, 288], [170, 288], [152, 316], [196, 332], [238, 340]], { r: 8.5, ...o });
    s += dragonHead(178, 226, .7, 192, big ? { body: C.emas, dark: C.merahT } : {});
    s += `<circle cx="214" cy="262" r="7" fill="${C.langit}" stroke="${C.biru}" stroke-width="1.6"/><circle cx="212" cy="260" r="2" fill="#fff"/>`;   // mutiara naga
    return s; },
  sakuraOmbak: () => { let s = ""; for (let i = 0; i < 4; i++) { const y = 300 + i * 12; s += `<path d="M130 ${y} Q150 ${y - 14} 170 ${y} T210 ${y} T250 ${y} T290 ${y}" stroke="${C.biru}" stroke-width="6" stroke-opacity=".75" fill="none"/><path d="M130 ${y + 3} Q150 ${y - 11} 170 ${y + 3} T210 ${y + 3} T250 ${y + 3} T290 ${y + 3}" stroke="${C.langit}" stroke-width="1.6" fill="none"/>`; }
    s += `<path d="M138 210 Q166 236 196 230 M162 226 Q170 246 186 252 M262 210 Q234 236 204 230 M238 226 Q230 246 214 252" stroke="#9a3412" stroke-width="2.4" fill="none"/>`;
    s += [[146, 214], [166, 226], [186, 230], [178, 250], [254, 214], [234, 226], [214, 230], [222, 250], [158, 238], [242, 238]].map(([x, y], i) => sakura(x, y, 5, i * 25)).join("");
    return s; },
};
/* daftar tato: [id, nama, rarity, { chest(m), arm(k, f, m) }] — chest/arm boleh kosong */
const both = (...fs) => (k, f, m) => fs.map(fn => fn(k, f, m)).join("");
const only = (side, fn) => (k, f, m) => k === side ? fn(k, f, m) : "";
export const TATO = [
  ["bintang_tangan", "Tato Bintang di Tangan", "common", { arm: ARMSET.bintang }],
  ["mawar_tangan", "Tato Mawar di Tangan", "common", { arm: ARMSET.mawar }],
  ["petir_tangan", "Tato Petir di Pergelangan", "common", { arm: ARMSET.petir }],
  ["kanji_lengan", "Tato Kanji 力 + Sakura", "uncommon", { arm: only("L", ARMSET.kanji) }],
  ["tribal_sleeve", "Full Sleeve Tribal Tosca", "uncommon", { arm: only("R", ARMSET.tribal) }],
  ["koi_sleeve", "Full Sleeve Koi & Ombak", "rare", { arm: only("R", ARMSET.koi) }],
  ["sakura_ombak", "Dada Sakura & Ombak Jepang", "rare", { chest: CHEST.sakuraOmbak }],
  ["hannya", "Topeng Hannya Merah (Dada)", "epic", { chest: () => CHEST.hannyaBg() + CHEST.hannya() }],
  ["harimau", "Harimau Jepang (Dada)", "epic", { chest: () => CHEST.harimauBg() + CHEST.harimau() }],
  ["phoenix", "Phoenix Bentang Sayap + Sleeve", "epic", { chest: CHEST.phoenix, arm: only("L", ARMSET.phoenix) }],
  ["naga_sleeve", "Full Sleeve Naga Hijau", "epic", { arm: only("R", ARMSET.naga) }],
  ["naga_hijau", "Naga Irezumi Dada + Sleeve", "legendary", { chest: () => CHEST.nagaDada(false), arm: only("R", ARMSET.naga) }],
  ["naga_emas", "Full Body Irezumi Naga Emas", "mythic", { chest: () => CHEST.nagaDada(true), arm: both(only("R", ARMSET.naga), only("L", ARMSET.phoenix)) }],
];
