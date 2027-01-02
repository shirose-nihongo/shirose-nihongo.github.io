/* TANGGA — anak tangga dan tanjakan yang bisa dinaiki di mode 3D. Satu tabel ini dipakai main-jalan.js (tinggi pijakan) dan
 * tools/dunia-kyoto/langkah.py (jalannya tidak ikut ditutup), jadi sesudah mengubahnya jalankan lagi langkah.py. Isi tabel harus tetap JSON murni.
 * Satuan dunia three.js: x, z = tengah tangga di kaki tebingnya; lebar = lebar anak tangga; tinggi = tinggi tebing.
 * Tangga: anak = banyaknya anak tangga, tapak = dalamnya satu anak tangga (sama dengan loop di sendagi.py, fuji.py, kamakura.py, yushima.py).
 * Tanjakan: anak = 0, tapak = panjang lerengnya.
 * bordes = panjang pelataran datar di puncak, dihitung dari z ke utara (bawaan 1,3): tanah di balik bibir tebing masih melandai (ada parit di
 * model), jadi pelatarannya menjembatani sampai dataran atas; main-jalan.js menggambar batunya. */
export const TANGGA = /*json*/{
  "sudou": [
    {"nama": "Tangga Sudou", "x": 55.7, "z": -21.61, "lebar": 12, "tinggi": 9, "anak": 9, "tapak": 1.5, "bordes": 1.5},
    {"nama": "Tanjakan Sudou", "x": -67.53, "z": -16.58, "lebar": 11, "tinggi": 9, "anak": 0, "tapak": 25, "bordes": 6.4}
  ],
  "fuji": [{"nama": "Tangga Chureito", "x": -45.26, "z": -4.08, "lebar": 6.5, "tinggi": 8, "anak": 16, "tapak": 1.15, "bordes": 12.9}],
  "kamakura": [{"nama": "Oishidan Hachimangu", "x": -53.87, "z": -40.86, "lebar": 9, "tinggi": 7, "anak": 12, "tapak": 1.25, "bordes": 12}],
  "yushima": [
    {"nama": "Otokozaka", "x": 16.95, "z": -23.46, "lebar": 7, "tinggi": 7, "anak": 10, "tapak": 1.5},
    {"nama": "Onnazaka", "x": 69.51, "z": -23.46, "lebar": 6, "tinggi": 7, "anak": 13, "tapak": 2.1}
  ]
}/*json*/;

/* Geladak jembatan di atas jurang: tanpa ini karakter menembus geladaknya dan berjalan di dasar sungai. [x0, x1, z0, z1, tinggi geladak]
 * (ochanomizu.py: hijiribashi() dan jembatan_ochanomizu()). Dibaca juga oleh langkah.py, jadi harus tetap JSON murni. */
export const JEMBATAN = /*jembatan*/{ "ochanomizu": [[-47.5, -1.2, 8.1, 18.9, 0.1], [-47.5, -1.1, 56, 64.3, 0.1]] }/*jembatan*/;

/** ujung selatan (kaki tangga) dan utara (akhir pelataran puncak) dalam z */
export const kakiTangga = (t) => t.z + (t.anak ? .3 + t.tapak * (t.anak - 1) : t.tapak);
export const puncakTangga = (t) => t.z - (t.bordes || 1.3);

/** tinggi pijakan di (x, z) bila ada di atas tangga atau geladak jembatan peta itu, selain itu null */
export function tinggiTangga(peta, x, z) {
  for (const [x0, x1, z0, z1, h] of JEMBATAN[peta] || []) if (x >= x0 && x <= x1 && z >= z0 && z <= z1) return h;
  for (const t of TANGGA[peta] || []) {
    if (Math.abs(x - t.x) > t.lebar / 2 || z < puncakTangga(t) || z > kakiTangga(t)) continue;
    if (!t.anak) return t.tinggi * Math.min(1, (kakiTangga(t) - z) / t.tapak);
    return t.tinggi * (1 - Math.max(0, Math.ceil((z - t.z - .3) / t.tapak - 1e-6)) / t.anak);
  }
  return null;
}

/** pagar di kiri dan kanan tangga: petak di situ tertutup, jadi dari tengah tangga orang tidak bisa menembus ke samping (pusat petak mode 3D, lebar ±0,8) */
export const pagarTangga = (peta, x, z) => (TANGGA[peta] || []).some(t => { const d = Math.abs(x - t.x) - t.lebar / 2; return d > -.45 && d < 1.2 && z > puncakTangga(t) + .5 && z < kakiTangga(t) - 1; });
