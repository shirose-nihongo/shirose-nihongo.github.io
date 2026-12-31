/* =====================================================================
 * RINTANGAN dunia: area yang tidak boleh ditembus. Kisinya dari model 3D (KISI_KYOTO di dunia-kyoto.js), didaftarkan ke GRID oleh dunia.js.
 * Semua koordinat dalam persen gambar peta (x kanan, y bawah).
 * ===================================================================== */
/* true bila titik kaki (x%, y%) menabrak rintangan di scene itu */
export const GRID = {};   // peta luar (dunia-kyoto.js) mendaftarkan fungsi tabrakannya di sini
export function terhalang(scene, x, y) {
  return GRID[scene] ? GRID[scene](x, y) : false;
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
/* Peta tidak berubah, jadi hasil terhalang() disimpan: kisi kasar 1% untuk BFS. */
const _M = {};
const memo = (scene) => _M[scene] ??= { c: new Int8Array(101 * 101) };
const bebasKasar = (scene, cx, cy) => { const m = memo(scene), k = cy * 101 + cx; return m.c[k] || (m.c[k] = terhalang(scene, cx, cy) ? 2 : 1); };
const lurus = (scene, a, b) => {   // tiap 0,1%: kotak kisi tabrakan selebar 0,5%, jadi tiang tertipis pun terdeteksi
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / .1);
  for (let i = 1; i < n; i++) if (terhalang(scene, a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false;
  return true;
};

/* Cari jalan memutar (BFS grid 1%) dari a ke b. Mengembalikan daftar titik, atau null bila tak terjangkau → ambil titik terdekat. */
export function carijalan(scene, a, b) {
  const N = 100, W1 = N + 1, id = (cx, cy) => cy * W1 + cx, ok = (cx, cy) => cx >= 2 && cx <= 98 && cy >= 3 && cy <= 99 && bebasKasar(scene, cx, cy) === 1;
  // mulai dari titik kisi terdekat yang benar-benar bisa didatangi dari posisi sekarang
  const s = [[Math.round(a.x), Math.round(a.y)], ...[0, 1, 2, 3].map(i => [Math.floor(a.x) + (i & 1), Math.floor(a.y) + (i >> 1)])].find(([x, y]) => ok(x, y) && lurus(scene, a, { x, y })) || [Math.round(a.x), Math.round(a.y)];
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
      if (!lurus(scene, { x: cx, y: cy }, { x: nx, y: ny })) continue;   // rintangan tipis (tiang) di antara dua titik kisi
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
