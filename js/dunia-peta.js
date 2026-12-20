/* =====================================================================
 * DATA PETA DUNIA — tiga area bertile 60×34: Kerajaan, Desa Warga, Markas Oni.
 * Satu sumber untuk gambar (dunia-gambar.js), tabrakan (blokir) dan titik pintu — jadi gambar & rintangan selalu cocok.
 * Karakter tile: . rumput  f bunga  T pohon  P cemara  X pohon mati  b semak  r batu  ~ air  l lahar
 *                = tanah  o batu jalan  % jembatan  c ladang  | pagar  ^ tanah gelap (Oni)
 * ===================================================================== */
const mul = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const KERAS = "TPXbr~lc|";   // tile yang tidak bisa dilewati
const TEMBUS = new Set(["torii"]);   // objek hiasan yang boleh dilewati

const peta = (w, h, seed, tema = "normal") => ({ w, h, seed, tema, g: Array.from({ length: h }, () => Array(w).fill(tema === "oni" ? "^" : ".")), o: [], titik: [], sihir: [] });
const set = (m, i, j, c) => { if (i >= 0 && j >= 0 && i < m.w && j < m.h) m.g[j][i] = c; };
const isi = (m, x1, y1, x2, y2, c) => { for (let j = y1; j <= y2; j++) for (let i = x1; i <= x2; i++) set(m, i, j, c); };
const kolom = (m, x, y1, y2, c, l = 2) => isi(m, x - ((l - 1) >> 1), Math.min(y1, y2), x + (l >> 1), Math.max(y1, y2), c);
const baris = (m, y, x1, x2, c, l = 2) => isi(m, Math.min(x1, x2), y - ((l - 1) >> 1), Math.max(x1, x2), y + (l >> 1), c);
const lingkar = (m, cx, cy, r, c) => { for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (Math.hypot(i + .5 - cx, j + .5 - cy) <= r) set(m, i, j, c); };
const ruteV = (m, x1, y1, x2, y2, c) => { kolom(m, x1, y1, y2, c); baris(m, y2, x1, x2, c); };
const ruteH = (m, x1, y1, x2, y2, c) => { baris(m, y1, x1, x2, c); kolom(m, x2, y1, y2, c); };

/* bangunan: gambar + (opsional) titik pintu. Pintu di tengah-bawah; titik berdiri tepat di bawahnya. */
function gedung(m, d) {
  m.o.push({ t: d.t || "rumah", x: d.x, y: d.y, w: d.w, h: d.h, warna: d.warna, tenda: d.tenda, cerobong: d.cerobong });
  const cx = d.x + d.w / 2;
  if (d.ke || d.route) m.titik.push({ x: +(cx / m.w * 100).toFixed(2), y: +((d.y + d.h + .55) / m.h * 100).toFixed(2), aksi: d.ke ? "masuk" : "route", ke: d.ke, route: d.route, label: d.label, desk: d.desk });
  if (d.t !== "torii" && d.t !== "tong") kolom(m, Math.ceil(cx) - 1, d.y + d.h, d.y + d.h + 1, d.t === "istana" ? "o" : "=", 2);   // petak jalan di bawah pintu
}
const keluar = (m, x, y, ke, label) => m.titik.push({ x: +(x / m.w * 100).toFixed(2), y: +(y / m.h * 100).toFixed(2), aksi: "masuk", ke, label });

/* hutan tepi + sebaran pohon di tanah kosong (jauh dari jalan & bangunan) */
function hutan(m, { tebal = 2, rapat = .9, isiP = .06, semak = .03, batu = .02, bunga = .05, jenis = "T", utara = null }) {
  const r = mul(m.seed * 13 + 5), dekat = (i, j, pad) => m.o.some(o => i >= o.x - pad && i < o.x + o.w + pad && j >= o.y - pad && j < o.y + o.h + pad + 1);
  const bersih = (i, j, rad) => { for (let b = -rad; b <= rad; b++) for (let a = -rad; a <= rad; a++) { const ch = (m.g[j + b] || [])[i + a]; if (ch && "=o%~l".includes(ch)) return false; } return true; };
  const dasar = m.tema === "oni" ? "^" : ".";
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) {
    if (m.g[j][i] !== dasar || dekat(i, j, 1)) continue;
    const tepi = Math.min(i, j, m.w - 1 - i, m.h - 1 - j) < tebal, p = r();
    const k = utara && utara(i, j) ? "P" : jenis;
    if (tepi) { if (p < rapat) set(m, i, j, k); else if (p < rapat + .05) set(m, i, j, "b"); continue; }
    if (!bersih(i, j, 1)) continue;
    if (p < isiP) set(m, i, j, k); else if (p < isiP + semak) set(m, i, j, "b"); else if (p < isiP + semak + batu) set(m, i, j, "r"); else if (m.tema !== "oni" && p < isiP + semak + batu + bunga) set(m, i, j, "f");
  }
}
/* tabrakan: blok[j][i] */
function selesai(m) {
  m.blok = m.g.map(row => row.map(ch => KERAS.includes(ch)));
  m.o.forEach(o => { if (TEMBUS.has(o.t)) return; for (let j = o.y; j < o.y + o.h; j++) for (let i = o.x; i < o.x + o.w; i++) if (m.blok[j]) m.blok[j][i] = true; });
  return m;
}
export const blokir = (m, x, y) => { const i = Math.floor(x / 100 * m.w), j = Math.floor(y / 100 * m.h); return i < 0 || j < 0 || i >= m.w || j >= m.h || m.blok[j][i]; };

/* ---------------------------------------------------------------- KERAJAAN */
function kerajaan() {
  const m = peta(60, 34, 11);
  isi(m, 0, 31, 24, 32, "~"); isi(m, 38, 31, 59, 32, "~");   // sungai kiri & kanan
  baris(m, 19, 0, 24, "=", 2); baris(m, 19, 36, 59, "=", 2);   // jalan barat & timur
  ruteV(m, 11, 10, 27, 14, "="); ruteV(m, 47, 10, 33, 14, "=");   // senjata & salon → alun-alun
  kolom(m, 6, 18, 19, "="); kolom(m, 52, 18, 19, "=");   // baju & buku → jalan
  baris(m, 28, 13, 25, "="); kolom(m, 24, 22, 28, "=");   // akademi → alun-alun
  baris(m, 27, 35, 48, "="); kolom(m, 35, 22, 28, "=");   // kedai → alun-alun
  kolom(m, 13, 28, 33, "="); isi(m, 13, 31, 14, 32, "%");   // jalan ke pelabuhan + jembatan
  lingkar(m, 30, 20, 6.2, "o"); kolom(m, 29, 8, 14, "o"); kolom(m, 29, 25, 26, "o");   // alun-alun & jalan istana/kuil
  gedung(m, { t: "istana", x: 22, y: 0, w: 16, h: 8, ke: "istana", label: "Istana", desk: "Ujian simulasi" });
  gedung(m, { x: 9, y: 5, w: 6, h: 5, warna: ["#5d6b82", "#f0e2c0"], ke: "senjata", label: "Toko Senjata", desk: "Senjata & item" });
  gedung(m, { x: 45, y: 5, w: 6, h: 5, warna: ["#9b7bd0", "#f4e8f0"], ke: "salon", label: "Salon", desk: "Ubah penampilan" });
  gedung(m, { x: 4, y: 13, w: 6, h: 5, warna: ["#e8d9b0", "#f6ecd2"], tenda: "#e0405e", ke: "baju", label: "Toko Baju", desk: "Pakaian & lemari" });
  gedung(m, { x: 50, y: 13, w: 6, h: 5, warna: ["#2f7a52", "#f1e4c4"], ke: "buku", label: "Toko Buku", desk: "Cerita & Berita" });
  gedung(m, { x: 10, y: 22, w: 8, h: 6, warna: ["#3b5ca6", "#f3e9cf"], cerobong: true, ke: "akademi", label: "Akademi", desk: "Kaiwa & pelajaran" });
  gedung(m, { x: 44, y: 22, w: 8, h: 5, warna: ["#c8523a", "#f3e6c4"], cerobong: true, ke: "kedai", label: "Kedai Permainan", desk: "Ruang Game" });
  gedung(m, { t: "kuil", x: 26, y: 26, w: 8, h: 5, ke: "kuil", label: "Kuil", desk: "Misi harian" });
  m.o.push({ t: "air", x: 28, y: 18, w: 4, h: 4 });
  gedung(m, { t: "tong", x: 16, y: 26, w: 1, h: 1 }); gedung(m, { t: "tong", x: 43, y: 24, w: 1, h: 1 });
  m.titik.push({ x: +(14 / 60 * 100).toFixed(2), y: +(33.3 / 34 * 100).toFixed(2), aksi: "masuk", ke: "pelabuhan", label: "Pelabuhan", desk: "Berlayar ke bidang SSW" });
  keluar(m, 58.6, 20, "desa", "Desa Warga ➜");
  m.sihir = [[30, 32.6]];
  hutan(m, { tebal: 2 });
  return selesai(m);
}

/* ---------------------------------------------------------------- DESA WARGA */
function desa() {
  const m = peta(60, 34, 23);
  baris(m, 19, 0, 50, "=", 2); kolom(m, 50, 5, 19, "=", 2); baris(m, 5, 50, 59, "=", 2);   // jalan utama → timur laut (markas Oni)
  baris(m, 29, 4, 46, "=", 2); kolom(m, 24, 19, 29, "=", 2);   // jalur bawah
  lingkar(m, 30, 20, 3.6, "o");
  gedung(m, { x: 6, y: 12, w: 6, h: 5, warna: ["#c8523a", "#f3e6c4"], cerobong: true, ke: "rumah", label: "Rumah Pak Haru", desk: "Kaiwa & percakapan" });
  gedung(m, { x: 34, y: 11, w: 8, h: 5, warna: ["#2f7a52", "#f6ecd2"], tenda: "#f0a030", ke: "warung", label: "Warung Sakura", desk: "Ruang Game" });
  gedung(m, { x: 34, y: 23, w: 8, h: 5, warna: ["#7d1f1f", "#e8dcc0"], ke: "dojo", label: "Dojo", desk: "Tantang duel" });
  [[14, 12, 6], [44, 11, 6]].forEach(([x, y, w]) => { gedung(m, { x, y, w, h: 5, warna: ["#8a6a42", "#f1e4c4"], cerobong: x > 20 }); });
  [[10, 23, 6], [20, 23, 6]].forEach(([x, y, w]) => gedung(m, { x, y, w, h: 5, warna: ["#5d6b82", "#f3e9cf"] }));
  [[8, 17], [16, 17], [46, 16]].forEach(([x, y]) => kolom(m, x, y, 19, "="));   // jalan setapak ke rumah-rumah
  kolom(m, 37, 16, 19, "="); kolom(m, 37, 28, 29, "="); kolom(m, 12, 28, 29, "="); kolom(m, 22, 28, 29, "=");
  m.o.push({ t: "sumur", x: 29, y: 19, w: 2, h: 2 });
  isi(m, 46, 23, 57, 28, "c"); isi(m, 46, 22, 57, 22, "|"); isi(m, 45, 22, 45, 28, "|");   // ladang berpagar
  keluar(m, 1.2, 20, "kerajaan", "⬅ Kerajaan"); keluar(m, 58.6, 6, "markas", "Markas Oni ➜");
  hutan(m, { tebal: 2, utara: (i, j) => i > 38 && j < 12 });
  return selesai(m);
}

/* ---------------------------------------------------------------- MARKAS ONI */
function markas() {
  const m = peta(60, 34, 37, "oni");
  lingkar(m, 10, 12, 3.6, "l"); lingkar(m, 50, 15, 4.2, "l"); lingkar(m, 13, 23, 2.6, "l"); lingkar(m, 47, 25, 3.2, "l");
  baris(m, 29, 0, 31, "=", 2); kolom(m, 29, 13, 29, "=", 2);
  gedung(m, { t: "benteng", x: 18, y: 1, w: 24, h: 12, ke: "arena", label: "Arena Bos", desk: "Duel lawan bos" });
  gedung(m, { t: "torii", x: 27, y: 20, w: 6, h: 3 });
  gedung(m, { t: "tong", x: 22, y: 15, w: 1, h: 1 }); gedung(m, { t: "tong", x: 37, y: 15, w: 1, h: 1 });
  keluar(m, 1.2, 30, "desa", "⬅ Desa Warga");
  hutan(m, { tebal: 2, jenis: "X", isiP: .05, semak: .01, batu: .05, bunga: 0 });
  return selesai(m);
}

export const PETA = { kerajaan: kerajaan(), desa: desa(), markas: markas() };
