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
  kerajaan: {
    r: [
      [0, 0, 100, 3.5],                                                 // pohon tepi atas
      [33.5, 5, 33.5, 28], [33.5, 33, 14, 6], [53, 33, 14, 6],          // istana + tembok (gerbang 47,5–53 terbuka)
      [8, 6, 17, 20],    // bengkel senjata + pohon tepi kiri
      [8, 29, 17, 23],                                                  // toko baju
      [9, 55, 17, 23],                                                  // salon
      [76, 4, 17, 23],                                                  // toko buku
      [77, 29, 17, 26],                                                 // akademi (halaman berpagar)
      [77, 59, 17, 23],               // kedai + pohon kanan
      [47.5, 52, 3.5, 8],                                               // lentera plaza
      [54, 68, 13, 19], [60, 82, 12, 8],                                // kuil + pagar
      [32, 66, 5, 8], [35, 75, 6, 8], [40, 72, 5, 8], [43, 82, 7, 8],   // cemara
    ],
    p: [
      [[0, 81], [17, 84], [17, 93], [0, 94]],                           // sungai kiri
      [[28, 88], [35, 85], [44, 80], [53, 75], [56, 80], [48, 88], [38, 93], [28, 96]],   // sungai sebelah kuil
    ],
    buka: [],
  },
  desa: {
    r: [
      [0, 0, 100, 1.5],
      [0, 0, 22, 22], [0, 80, 18, 20], [28, 0, 22, 8],                  // sawah
      [19, 8, 17, 25], [8, 29, 20, 14],                                 // rumah jerami + kebun berpagar
      [41, 5, 12, 19], [52, 2, 18, 24],                                 // kolam onsen + rumah pemandian
      [12, 40, 3, 4],                                                   // papan
      [34, 31, 15, 14], [55, 32, 9, 13], [48, 35, 6, 7], [33, 52, 15, 16], [53, 50, 14, 13],   // kios pasar + sumur
      [5, 52, 18, 26],                                                  // toko buku
      [20, 69, 19, 23], [43, 71, 17, 22],                               // konbini + ramen
      [83, 82, 11, 15],                                                 // gubuk pancing
      [60, 0, 40, 8], [72, 0, 10, 16], [82, 42, 6, 16], [94, 52, 6, 16],   // tebing atas + pohon
    ],
    p: [
      [[64, 75], [70, 68], [90, 68], [97, 76], [96, 90], [84, 94], [70, 92], [64, 84]],   // kolam pancing
    ],
    buka: [[74, 73, 6, 7]],                                             // dermaga pancing
  },
  pelabuhan: {
    // dermaga lurus (y 43-52) + 3 tangga/jembatan ke plaza batu; kios di kiri-kanan, peti, gerbang di bawah tengah
    r: [[0, 53, 9, 28], [88, 53, 12, 27], [20, 56, 10, 10], [71, 57, 9, 9], [4, 83, 8, 8], [22, 88, 11, 6], [68, 88, 11, 6], [41.5, 80, 3.2, 20], [55.3, 80, 3.2, 20], [10, 90, 12, 10], [77, 90, 11, 10]],
    p: [],
    buka: [],
    lantai: [
      [[0, 43.5], [100, 43.5], [100, 51.8], [0, 51.8]],      // dermaga
      [[13, 51], [21, 51], [21, 60.5], [13, 60.5]],          // tangga kiri
      [[46, 51], [54, 51], [54, 60.5], [46, 60.5]],          // jembatan tengah
      [[79, 51], [87, 51], [87, 60.5], [79, 60.5]],          // tangga kanan
      [[1, 59], [99, 59], [99, 100], [1, 100]],              // plaza batu
    ],
  },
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
  /* Sekolah Shirose (futuristik): luar, aula, 9 ruang kelas. Dihitung dari gambar di assets/dunia (luar-sekolah, dalam-aula, dalam-n5…). */
  "sekolah": { r: [[59,57,5,6],[39.5,69,4.5,5],[47.5,89,5.5,7],[81,71,5.5,8],[28,85,7,11]], p: [[[0,0],[76.5,0],[76.5,48.5],[70,52],[63,55.5],[62.5,61],[46,61],[45,66],[40,68.5],[10,74],[9.5,60],[9.5,27],[0,27]]], buka: [], lantai: [[[0,0],[100,0],[100,73],[83,84],[69.5,91.5],[54,100],[24,100],[17,92],[0,74]]] },
  "aula": { r: [[21,54,5,14],[26,65,9,5],[64.5,47,9,12],[74.5,54,4.5,14],[65.5,65,9,5],[87.3,54,3,8],[10,54,3,8],[18,82,4,6],[77.8,83,3.5,5],[23.5,84,9,3.5],[67.5,84,9,3.5]], p: [], buka: [], lantai: [[[16.5,32.5],[84.5,32.5],[97,87.5],[64,87.5],[64,100],[36,100],[36,87.5],[3.5,87.5]]] },
  "kelas-n5": { r: [[22,58,10,8],[34,67,11,9],[35,48,9,9],[47,57,9,10],[57,68,10,9],[59,50,10,9],[68,59,10,10],[48,41,12,12],[13,55,5,9],[47.5,33,4.5,5],[78,52,9,12]], p: [], buka: [], lantai: [[[10.5,65.5],[50,37],[89.5,65.5],[57,90],[57,100],[43,100],[43,90]]] },
  "kelas-n4": { r: [[46,36,10,10],[39,41,10,8],[30,48,11,9],[22,54,10,10],[35,64,10,10],[43,56,11,11],[52,50,10,11],[57,66,10,11],[65,59,10,12],[77.5,53,7,10]], p: [], buka: [], lantai: [[[12.3,64.5],[50,41],[87.7,65],[50,93.8],[47.7,92.6],[39.6,100],[21.3,100],[38.3,85.5]]] },
  "kelas-n3": { r: [[46,38,9,8],[39,44,6,6],[32,49,6,6],[24,55,6,6],[34,62,6,6],[41,67,6,6],[48,59,6,6],[44,54,6,6],[50,53,6,6],[56,55,6,6],[56,67,6,6],[65,61,6,6],[72,60,6,6],[66,69,6,6],[50,74,6,6],[55,75,6,6],[12,53,10,10],[81,53,7,10]], p: [], buka: [], lantai: [[[9,65],[50,41.5],[91,65],[50,94.3],[33.3,81.6],[21,93],[15,87],[26.7,76.5]]] },
  "kelas-n2": { r: [[52,44,7,8],[78,52,10,12]], p: [[[24,56],[27.7,52.5],[49,40],[49.5,48.5],[39,55.3],[31.4,60]],[[24,57],[50,70],[53.5,79],[50.5,81],[24,66]],[[50,70],[72,55.5],[73,59],[55,80],[50.5,80]]], buka: [], lantai: [[[11.4,62],[50,36.5],[88,61],[50,93.5],[39.5,85],[20,100],[2,100],[2,94],[29.5,76.4]]] },
  "kelas-n1": { r: [[45,36,10,8]], p: [[[21,55],[31,47],[47,46],[47.5,54],[45,63],[45,70],[30,67],[22,60]],[[79,55],[69,47],[53,46],[52.5,54],[55,63],[55,70],[70,67],[78,60]]], buka: [], lantai: [[[28,42],[33,36],[67,36],[72,42],[72,54],[56,60],[57,80],[57,100],[43,100],[43,80],[44,60],[28,54]]] },
  "kelas-jft": { r: [[48,38,10,9],[18,52,12,12],[34,42,19,14],[60,57,15,12],[45,68,19,11],[71,50,15,11]], p: [], buka: [], lantai: [[[10.7,55.5],[50,33.5],[90,55],[50,84.5],[37.5,76],[10,98],[3,100],[3,96],[29.5,68.5]]] },
  "kelas-kaiwa": { r: [[44,33,10,9],[31,42,8,8],[18,53,8,8],[30,63,8,7],[43,55,8,7],[57,43,8,8],[74,48,10,16],[71,54,6,5],[61,64,9,9]], p: [], buka: [], lantai: [[[13.5,60.7],[50,37],[86.4,60.7],[57,86],[57,100],[43,100],[43,85.5]]] },
  "kelas-mensetsu": { r: [[57,64,6,9],[76,58,4,6]], p: [[[32,64],[46,50],[56,43],[56,53],[46,61],[36,72]]], buka: [], lantai: [[[17.3,65],[50,39.6],[83,65],[57,87],[57,100],[43,100],[43,87]]] },
  "kelas-kana": { r: [[19,54,10,9],[30,46,8,8],[37,41,9,8],[49,50,10,8],[41,57,9,8],[32,66,10,10],[55,67,9,10],[64,61,9,9],[73,52,9,8],[55,44,10,10],[48,33,7,7]], p: [], buka: [], lantai: [[[10.2,65],[50,36],[89.8,65],[58,88.5],[58,100],[42.7,100],[42.7,88.5]]] },
};
/* Pohon sakura (kanopi, [x, y, lebar, tinggi] persen gambar; terdeteksi dari warna di gambar). Batang di bawah kanopi = 30% tinggi kanopi.
 * Hanya batangnya yang menghalangi; kanopi digambar ulang DI ATAS karakter yang berdiri di belakangnya (lihat dunia.js, lapisan .dn-occ). */
import { RUMPUT } from "./dunia-rumput.js?v=20261223a";
import { KECIL } from "./dunia-kecil.js?v=20261223a";
export const OCC = {
  kerajaan: [[20.9, 4.0, 5.8, 8.2], [72.9, 5.3, 4.8, 7.7], [94.3, 16.9, 5.7, 9.8], [0.0, 19.0, 6.7, 10.4], [36.8, 40.6, 5.5, 7.3], [58.6, 40.6, 5.3, 7.3], [0.0, 45.1, 6.5, 10.4], [37.6, 57.1, 5.9, 7.8], [57.2, 57.1, 6.0, 7.7], [50.1, 69.7, 5.7, 7.9], [92.9, 71.6, 7.1, 11.2], [84.3, 83.9, 9.0, 11.4], [30.7, 7.1, 4.9, 7.94, 33.3], [65.4, 9.2, 4.8, 7.58, 67.6], [66.8, 21.8, 4.7, 7.48, 68.8], [32.0, 68.9, 6.4, 10.53, 34.8], [42.4, 73.3, 6.0, 10.43, 45.8], [35.3, 86.8, 7.4, 7.63, 39.3], [61.9, 86.3, 9.5, 10.53, 65.6]],
  desa: [[31.0, 8.6, 6.3, 10.2], [13.0, 12.8, 7.4, 10.1], [83.1, 41.3, 8.4, 10.8], [32.8, 67.3, 7.5, 11.1]]
};
export const tinggiOcc = (h) => h * 1.3;   // kanopi + batang
for (const [id, list] of Object.entries(OCC)) for (const [x, y, w, h, c] of list) {
  const dasar = y + tinggiOcc(h), cx = c ?? x + w / 2;
  (RINTANGAN[id].t ??= []).push(c == null ? [cx - 0.9, dasar - 1.0, 1.8, 1.3] : [cx - 1.3, dasar - 1.6, 2.6, 1.6]);   // batang: sakura lebih ramping dan lebih rendah
}

const dalamPoli = (p, x, y) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; };

/* true bila titik kaki (x%, y%) menabrak rintangan di scene itu */
export const GRID = {};   // scene bertile (dunia-peta.js) mendaftarkan fungsi tabrakannya di sini
export function terhalang(scene, x, y) {
  if (GRID[scene]) return GRID[scene](x, y);
  const o = RINTANGAN[scene]; if (!o) return false;
  if (o.lantai && !o.lantai.some(p => dalamPoli(p, x, y))) return true;
  if (o.buka.some(([cx, cy, rx, ry]) => ((cx - x) / rx) ** 2 + ((cy - y) / ry) ** 2 < 1)) return false;
  if (o.t?.some(([a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h)) return true;
  const k = KECIL[scene];   // lentera, bangku, batu, semak, kios: terblokir persis sesuai siluet
  if (k && k.d[Math.floor(y / 100 * k.h) * k.w + Math.floor(x / 100 * k.w)] === "1") return true;
  const g = RUMPUT[scene];   // sel rumput terang tidak pernah terblokir oleh persegi → merah mengikuti siluet
  if (g && x > 3 && x < 97 && y > 4 && y < 96 && g.d[Math.floor(y / 100 * g.h) * g.w + Math.floor(x / 100 * g.w)] === "1") return false;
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
