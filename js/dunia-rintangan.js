/* =====================================================================
 * RINTANGAN dunia: area yang tidak boleh ditembus (bangunan, pohon, sungai, laut).
 * Semua koordinat dalam persen gambar peta (x kanan, y bawah). Diukur dari gambar di assets/dunia.
 *   r = [x, y, lebar, tinggi]   p = [[x,y],...] poligon   buka = elips [x,y,rx,ry] yang DIBOLEHKAN (menimpa blok)
 *   lantai = [poligon,...] daerah yang boleh dijalani (di luarnya otomatis terhalang)
 * ===================================================================== */
const PULAU_LANTAI = [[[15, 46], [18, 30], [28, 16], [50, 10], [72, 16], [83, 30], [87, 50], [83, 70], [70, 80], [62, 86], [62, 100], [38, 100], [38, 86], [24, 80], [17, 66]]];
const pulau = (r) => ({ r, p: [], buka: [], lantai: PULAU_LANTAI });
const RUANG = (r) => ({ r, p: [], buka: [], lantai: [[[22, 36], [78, 36], [92, 82], [92, 88], [58, 88], [58, 100], [42, 100], [42, 88], [8, 88], [8, 80]]] });

export const RINTANGAN = {
  arena: {
    r: [[12, 45, 9, 35], [79, 45, 9, 35], [47, 28, 6, 6]],
    p: [], buka: [],
    lantai: [[[14, 48], [22, 35], [40, 30], [60, 30], [78, 35], [86, 48], [86, 70], [72, 82], [58, 84], [58, 100], [42, 100], [42, 84], [28, 82], [14, 70]]],
  },
  "pulau-restoran": pulau([[25, 3, 50, 46]]),
  "pulau-kaigo": pulau([[29, 5, 42, 38]]),
  "pulau-kereta": pulau([[37, 18, 26, 24]]),
  "pulau-konstruksi": pulau([[37, 4, 26, 36], [18, 20, 12, 22], [22, 38, 13, 20]]),
  "pulau-perikanan": pulau([[35, 7, 30, 38]]),
  "pulau-pertanian": pulau([[35, 6, 28, 27], [13, 40, 23, 28], [62, 40, 24, 30]]),
  "pulau-kebersihan": pulau([[33, 9, 31, 38]]),
  "pulau-makanan": pulau([[36, 13, 34, 37]]),
  "pulau-akomodasi": pulau([[34, 9, 40, 35], [24, 50, 16, 17], [23, 22, 10, 12]]),
  "pulau-peternakan": pulau([[38, 12, 30, 32]]),
  "pulau-mobil": pulau([[34, 9, 30, 38]]),
  "pulau-industri": pulau([[33, 12, 34, 38]]),
  "pulau-kayu": pulau([[36, 9, 27, 38], [25, 52, 15, 17], [64, 52, 12, 12]]),
  "pulau-angkutan": pulau([[33, 9, 34, 35], [24, 36, 14, 16], [60, 52, 18, 14]]),
  "pulau-hutan": pulau([[38, 14, 26, 34], [68, 12, 10, 28]]),
  "pulau-linen": pulau([[36, 12, 28, 33]]),
  "pulau-perkapalan": pulau([[22, 8, 36, 44], [58, 30, 18, 22], [68, 8, 12, 28], [68, 50, 12, 18], [26, 58, 13, 12]]),
  "pulau-logistik": pulau([[32, 5, 36, 48], [17, 22, 10, 20], [33, 48, 7, 10], [61, 47, 9, 8], [17, 57, 17, 16], [72, 56, 14, 14]]),
  "pulau-daurulang": pulau([[33, 8, 34, 36], [27, 50, 17, 9], [56, 46, 10, 12], [74, 28, 16, 24], [18, 22, 14, 16]]),
  "pulau-penerbangan": pulau([[35, 34, 22, 24], [56, 24, 19, 22], [72, 12, 10, 24], [66, 38, 13, 12]]),
  onsen: { r: [[38, 26, 24, 13], [14, 60, 24, 22], [19, 40, 17, 20], [64, 40, 18, 20]], p: [], buka: [], lantai: [[[24, 27], [76, 27], [90, 60], [90, 88], [58, 88], [58, 100], [42, 100], [42, 88], [10, 88], [10, 70]]] },
  ramen: { r: [[34, 36, 32, 16], [13, 56, 17, 14], [70, 56, 17, 14]], p: [], buka: [], lantai: [[[17, 33], [83, 33], [92, 80], [92, 88], [58, 88], [58, 100], [42, 100], [42, 88], [8, 88], [8, 80]]] },
  baju: RUANG([[38, 33, 24, 13], [26, 44, 12, 16], [21, 60, 12, 14], [17, 42, 10, 13], [7, 55, 8, 18], [77, 36, 6, 13], [70, 57, 14, 10], [85, 60, 6, 15]]),
  buku: RUANG([[38, 33, 24, 14], [8, 45, 10, 32], [23, 52, 16, 22], [66, 43, 12, 14], [68, 60, 12, 16], [80, 52, 9, 10]]),
  salon: RUANG([[39, 33, 23, 13], [13, 36, 20, 19], [13, 56, 20, 19], [68, 35, 10, 15], [78, 48, 8, 14], [61, 63, 6, 10], [70, 65, 10, 8], [83, 62, 7, 12]]),
  akademi: RUANG([[40, 33, 20, 13], [25, 37, 13, 9], [21, 49, 12, 11], [31, 47, 13, 11], [17, 62, 11, 12], [28, 61, 12, 12], [61, 48, 13, 11], [73, 47, 13, 11], [61, 62, 13, 12], [73, 62, 14, 12]]),
  kedai: RUANG([[38, 33, 24, 14], [21, 43, 14, 16], [19, 60, 14, 14], [70, 57, 14, 10]]),
  senjata: RUANG([[36, 37, 28, 14], [24, 53, 13, 10], [63, 53, 13, 10], [69, 40, 8, 10], [10, 72, 10, 13], [80, 72, 10, 13]]),
  kuil: RUANG([[46, 38, 8, 5], [19, 45, 6, 35], [76, 45, 6, 35], [23, 55, 7, 12], [70, 55, 7, 12]]),
  rumah: RUANG([[37, 33, 26, 10], [62, 53, 17, 17], [8, 73, 17, 12]]),
  istana: { r: [[15, 70, 6, 16], [81, 70, 6, 16]], p: [], buka: [], lantai: [[[8, 48], [92, 48], [92, 88], [58, 88], [58, 100], [42, 100], [42, 88], [8, 88]], [[43, 30], [57, 30], [57, 48], [43, 48]]] },
  /* Sekolah Shirose: aula, 9 ruang kelas. Hanya tembok yang menghalangi; meja, kursi, dan perabot sengaja boleh ditembus. */
  "aula": { r: [], p: [], buka: [], lantai: [[[16.5,32.5],[84.5,32.5],[97,87.5],[64,87.5],[64,100],[36,100],[36,87.5],[3.5,87.5]]] },
  "kelas-n5": { r: [], p: [], buka: [], lantai: [[[10.5,65.5],[50,37],[89.5,65.5],[57,90],[57,100],[43,100],[43,90]]] },
  "kelas-n4": { r: [], p: [], buka: [], lantai: [[[12.3,64.5],[50,41],[87.7,65],[50,93.8],[47.7,92.6],[39.6,100],[21.3,100],[38.3,85.5]]] },
  "kelas-n3": { r: [], p: [], buka: [], lantai: [[[9,65],[50,41.5],[91,65],[50,94.3],[33.3,81.6],[21,93],[15,87],[26.7,76.5]]] },
  "kelas-n2": { r: [], p: [], buka: [], lantai: [[[11.4,62],[50,36.5],[88,61],[50,93.5],[39.5,85],[20,100],[2,100],[2,94],[29.5,76.4]]] },
  "kelas-n1": { r: [], p: [], buka: [], lantai: [[[28,42],[33,36],[67,36],[72,42],[72,54],[56,60],[57,80],[57,100],[43,100],[43,80],[44,60],[28,54]]] },
  "kelas-jft": { r: [], p: [], buka: [], lantai: [[[10.7,55.5],[50,33.5],[90,55],[50,84.5],[37.5,76],[10,98],[3,100],[3,96],[29.5,68.5]]] },
  "kelas-kaiwa": { r: [], p: [], buka: [], lantai: [[[13.5,60.7],[50,37],[86.4,60.7],[57,86],[57,100],[43,100],[43,85.5]]] },
  "kelas-mensetsu": { r: [], p: [], buka: [], lantai: [[[17.3,65],[50,39.6],[83,65],[57,87],[57,100],[43,100],[43,87]]] },
  "kelas-kana": { r: [], p: [], buka: [], lantai: [[[10.2,65],[50,36],[89.8,65],[58,88.5],[58,100],[42.7,100],[42.7,88.5]]] },
};
Object.assign(RINTANGAN, { lapakbuku: RINTANGAN.buku, serbaada: RINTANGAN.baju });   // toko di pasar memakai gambar ruangan yang sama
const dalamPoli = (p, x, y) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; };

/* true bila titik kaki (x%, y%) menabrak rintangan di scene itu */
export const GRID = {};   // peta luar (dunia-kyoto.js) mendaftarkan fungsi tabrakannya di sini
export function terhalang(scene, x, y) {
  if (GRID[scene]) return GRID[scene](x, y);
  const o = RINTANGAN[scene]; if (!o) return false;
  if (o.lantai && !o.lantai.some(p => dalamPoli(p, x, y))) return true;
  if (o.buka.some(([cx, cy, rx, ry]) => ((cx - x) / rx) ** 2 + ((cy - y) / ry) ** 2 < 1)) return false;
  return o.r.some(([a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h) || o.p.some(p => dalamPoli(p, x, y));
}

/* titik bebas terdekat dari (x, y) — dipakai untuk tempat muncul */
export function bebas(scene, x, y) {
  if (!terhalang(scene, x, y)) return { x, y };
  for (let r = 1; r < 60; r++) for (let a = 0; a < 360; a += 15) {
    const nx = x + Math.cos(a * Math.PI / 180) * r, ny = y + Math.sin(a * Math.PI / 180) * r * .8;
    if (nx > 3 && nx < 97 && ny > 4 && ny < 97 && !terhalang(scene, nx, ny)) return { x: nx, y: ny };
  }
  return { x, y };
}
/* Peta tidak berubah, jadi hasil terhalang() disimpan: kisi kasar 1% untuk BFS, kisi halus 0,5% untuk cek garis lurus. */
const _M = {};
const memo = (scene) => _M[scene] ??= { c: new Int8Array(101 * 101), f: new Int8Array(201 * 201) };
const bebasKasar = (scene, cx, cy) => { const m = memo(scene), k = cy * 101 + cx; return m.c[k] || (m.c[k] = terhalang(scene, cx, cy) ? 2 : 1); };
const lurus = (scene, a, b) => {
  const m = memo(scene), n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / .5);
  for (let i = 1; i < n; i++) {
    const fx = Math.max(0, Math.min(200, Math.round((a.x + (b.x - a.x) * i / n) * 2))), fy = Math.max(0, Math.min(200, Math.round((a.y + (b.y - a.y) * i / n) * 2))), k = fy * 201 + fx;
    if ((m.f[k] || (m.f[k] = terhalang(scene, fx / 2, fy / 2) ? 2 : 1)) === 2) return false;
  }
  return true;
};

/* Cari jalan memutar (BFS grid 1%) dari a ke b. Mengembalikan daftar titik, atau null bila tak terjangkau → ambil titik terdekat. */
export function carijalan(scene, a, b) {
  const N = 100, W1 = N + 1, id = (cx, cy) => cy * W1 + cx, ok = (cx, cy) => cx >= 2 && cx <= 98 && cy >= 3 && cy <= 98 && bebasKasar(scene, cx, cy) === 1;
  const s = [Math.round(a.x), Math.round(a.y)];
  let t = [Math.round(b.x), Math.round(b.y)];
  const prev = new Int32Array(W1 * W1).fill(-2), q = new Int32Array(W1 * W1);
  let qh = 0, qt = 0; prev[id(...s)] = -1; q[qt++] = id(...s);
  let best = s, bd = Math.hypot(s[0] - b.x, s[1] - b.y);
  const ARAH = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  while (qh < qt) {
    const kk = q[qh++], cx = kk % W1, cy = (kk / W1) | 0, d = Math.hypot(cx - b.x, cy - b.y);
    if (d < bd) { bd = d; best = [cx, cy]; }
    if (cx === t[0] && cy === t[1]) { best = t; break; }
    for (const [dx, dy] of ARAH) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || nx > N || ny < 0 || ny > N) continue;
      const k = id(nx, ny);
      if (prev[k] !== -2 || !ok(nx, ny)) continue;
      if (dx && dy && (!ok(cx + dx, cy) || !ok(cx, cy + dy))) continue;   // jangan memotong sudut rintangan
      prev[k] = kk; q[qt++] = k;
    }
  }
  const out = []; for (let k = id(...best); k >= 0; k = prev[k]) out.push({ x: k % W1, y: Math.floor(k / W1) });
  out.reverse(); out.shift();
  if (best === t && terhalang(scene, b.x, b.y) === false) out.push({ x: b.x, y: b.y });
  // rapikan: lewati titik perantara bila garis lurus ke titik berikutnya bebas rintangan
  const pts = [{ x: a.x, y: a.y }, ...out], hasil = []; let i = 0;
  while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !lurus(scene, pts[i], pts[j])) j--; hasil.push(pts[j]); i = j; }
  return hasil;
}
