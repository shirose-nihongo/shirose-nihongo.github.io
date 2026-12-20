/* =====================================================================
 * RINTANGAN dunia: area yang tidak boleh ditembus (bangunan, pohon, sungai, laut).
 * Semua koordinat dalam persen gambar peta (x kanan, y bawah). Diukur dari gambar di assets/dunia.
 *   r = [x, y, lebar, tinggi]   p = [[x,y],...] poligon   buka = lingkaran [x,y,radius] yang DIBOLEHKAN (menimpa blok)
 * ===================================================================== */
const KAPAL_BUKA = [   // dermaga kapal di pelabuhan: dilubangi dari laut supaya kapal bisa dijangkau
  [19.2, 89.9], [20, 80.6], [21.8, 74.3], [23.1, 65.5], [26.3, 58.7], [29.4, 53], [33.5, 47.8], [37.7, 43.1],
  [41.6, 39], [46.3, 34.8], [50.7, 32.2], [55.9, 32.2], [60.8, 31.7], [65.3, 31.7], [69.7, 36.4], [73.3, 40],
].map(([x, y]) => [x, y, 6.5, 7.5]);   // elips: rx, ry

export const RINTANGAN = {
  kerajaan: {
    r: [
      [32, 0, 16, 33], [52.7, 0, 15.3, 33], [48, 0, 4.7, 26],          // istana + tembok (gerbang 48–52.7 terbuka)
      [0, 0, 14, 32], [14, 0, 16, 10], [27, 3, 4, 10],                  // hutan kiri atas (titik pintu digeser keluar dari badan bangunan di dunia.js)
      [86, 0, 14, 32], [69, 2, 4.5, 8],                                 // hutan kanan atas
      [15, 11, 14, 21],                                                 // toko senjata
      [72, 11, 14, 22],                                                 // salon
      [5.8, 33, 13.5, 21.5], [0, 33, 4.5, 22],                          // toko baju + pohon kiri
      [81, 34, 13.5, 22.5], [97, 46, 3, 22],                        // toko buku + pohon kanan
      [21.5, 53.5, 10.5, 12.5], [14.6, 66, 17.4, 14], [0, 53, 12, 19],                          // akademi + pohon kiri
      [43.6, 66, 13.2, 22], [40, 76, 3.8, 10], [57, 76, 3.3, 10],       // kuil + cemara
      [69, 60, 12, 17.5], [79, 66, 7.3, 11.5],[75.6, 79.5, 4.7, 5.8], [67.3, 72.5, 1.8, 4.2], // kedai + meja + tong
      [46, 43, 8, 12],                                                  // air mancur
      [34.5, 42.5, 3, 6], [34.5, 54, 3, 5.5], [63, 42.5, 3, 6], [62.7, 54, 3.2, 5.5],   // pagar tanaman
      [40, 32.5, 4.4, 3.5], [56, 32.5, 4.4, 3.5],
      [22, 36.5, 4, 8.5], [74.5, 36.5, 3.8, 8],                          // pohon tengah
    ],
    p: [
      [[0, 66], [5.6, 67.2], [9, 73.4], [10.7, 81.2], [15.3, 87.4], [22.7, 89.4], [22.7, 100], [0, 100]],            // sungai kiri
      [[27.8, 92.7], [34.3, 93.6], [40.8, 96.5], [41.8, 100], [27.8, 100]],                                          // sungai kiri (setelah jembatan)
      [[100, 65.1], [95.6, 68.4], [92.3, 72.5], [90, 77.5], [88.2, 83.3], [83.5, 87.4], [78.9, 89.9], [68.7, 93.2], [65, 95.6], [61.7, 100], [100, 100]],   // sungai kanan
    ],
    buka: [],
  },
  pelabuhan: {
    r: [
      [22.9, 8.8, 13.2, 21], [36.1, 8.3, 8.6, 14], [46, 5.2, 8.6, 13],   // balai + 2 gudang
      [7, 36.4, 10.4, 23.4], [2.9, 62.9, 7, 20.3],                       // gudang kayu + rumah kecil kiri
    ],
    p: [
      [[14, 100], [14.3, 90.4], [15.6, 79], [18.2, 66.5], [22.4, 56.1], [27.6, 46.8], [33.8, 38.5], [40.6, 32.2], [46.8, 27.5],
       [54.6, 24.4], [62.4, 25.5], [70.2, 27], [77, 30.5], [81.5, 36.5], [83.5, 37], [83.5, 31], [69.2, 19.2], [59, 16.6], [59, 0], [100, 0], [100, 100]],   // laut + mercusuar
    ],
    buka: KAPAL_BUKA,
  },
};
/* ruangan dalam: dinding atas/kiri/kanan/bawah (pintu keluar di tengah bawah) + meja/altar di depan NPC */
const DALAM = { r: [[0, 0, 100, 25], [0, 0, 6, 100], [94, 0, 6, 100], [0, 95.5, 41, 4.5], [59, 95.5, 41, 4.5], [45, 33, 10, 5]], p: [], buka: [] };
Object.assign(RINTANGAN, Object.fromEntries(["istana", "baju", "senjata", "buku", "salon", "akademi", "kedai", "kuil"].map(k => [k, DALAM])));
RINTANGAN.arena = { r: [[0, 0, 100, 14], [0, 0, 5, 100], [95, 0, 5, 100], [0, 96, 40, 4], [60, 96, 40, 4]], p: [], buka: [] };

const dalamPoli = (p, x, y) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; };

/* true bila titik kaki (x%, y%) menabrak rintangan di scene itu */
export const GRID = {};   // scene bertile (dunia-peta.js) mendaftarkan fungsi tabrakannya di sini
export function terhalang(scene, x, y) {
  if (GRID[scene]) return GRID[scene](x, y);
  const o = RINTANGAN[scene]; if (!o) return false;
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
const lurus = (scene, a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / .5); for (let i = 1; i < n; i++) if (terhalang(scene, a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; };

/* Cari jalan memutar (BFS grid 1%) dari a ke b. Mengembalikan daftar titik, atau null bila tak terjangkau → ambil titik terdekat. */
export function carijalan(scene, a, b) {
  const N = 100, id = (cx, cy) => cy * (N + 1) + cx, ok = (cx, cy) => cx >= 2 && cx <= 98 && cy >= 3 && cy <= 98 && !terhalang(scene, cx, cy);
  const s = [Math.round(a.x), Math.round(a.y)];
  let t = [Math.round(b.x), Math.round(b.y)];
  const prev = new Map([[id(...s), -1]]), q = [s];
  let best = s, bd = Math.hypot(s[0] - b.x, s[1] - b.y);
  for (let i = 0; i < q.length; i++) {
    const [cx, cy] = q[i], d = Math.hypot(cx - b.x, cy - b.y);
    if (d < bd) { bd = d; best = [cx, cy]; }
    if (cx === t[0] && cy === t[1]) { best = t; break; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nx = cx + dx, ny = cy + dy, k = id(nx, ny);
      if (prev.has(k) || !ok(nx, ny)) continue;
      if (dx && dy && (!ok(cx + dx, cy) || !ok(cx, cy + dy))) continue;   // jangan memotong sudut rintangan
      prev.set(k, id(cx, cy)); q.push([nx, ny]);
    }
  }
  const out = []; for (let k = id(...best); k !== -1 && k !== undefined; k = prev.get(k)) out.push({ x: k % (N + 1), y: Math.floor(k / (N + 1)) });
  out.reverse(); out.shift();
  if (best === t && terhalang(scene, b.x, b.y) === false) out.push({ x: b.x, y: b.y });
  // rapikan: lewati titik perantara bila garis lurus ke titik berikutnya bebas rintangan
  const pts = [{ x: a.x, y: a.y }, ...out], hasil = []; let i = 0;
  while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !lurus(scene, pts[i], pts[j])) j--; hasil.push(pts[j]); i = j; }
  return hasil;
}
