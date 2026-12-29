/* DUNIA — mobil & bus yang melaju di jalan dan pesawat di landasan Haneda. Gambarnya dari model Blender yang sama dengan peta (tools/dunia-kyoto/kendaraan.py).
 * Lalu lintas Jepang: lajur kiri, jadi yang ke timur di lajur atas, yang ke barat di lajur bawah. Kendaraan berhenti bila ada orang di depannya. */
import { UKURAN } from "./dunia-kendaraan-gambar.js?v=20261229aw5";

const WARNA = ["tomat", "biru", "nasi", "kuningcat"], acak = (a) => a[Math.floor(Math.random() * a.length)];
/* jalur: ke = 1 timur / -1 barat · y = tinggi roda depan, angka atau titik [x, y] · s = ukuran mobil, b = ukuran bus (0 = tanpa bus) · n = jumlah · potong = bangunan yang menutupi jalan (poligon persen) */
const JALUR = {
  kerajaan: [{ ke: 1, y: [[-10, 62], [14, 60.3], [29, 58.6], [45, 55.6], [60, 53.3], [110, 53.3]], s: .93, b: .92, n: 2 }, { ke: -1, y: [[-10, 67], [14, 65.6], [29, 63.8], [45, 60.6], [62, 57.4], [110, 57.4]], s: .93, b: .92, n: 2 }],
  shibuya: [{ ke: 1, y: [[-10, 65], [14, 63.4], [27, 61.6], [42, 60.3], [110, 60.3]], s: .93, b: .97, n: 2, potong: [[[87.2, 48], [92, 48], [95.4, 62.6], [88.5, 62.6]]] },
    { ke: -1, y: [[-10, 69], [14, 67.6], [30, 65.6], [42, 64.6], [110, 64.6]], s: .93, b: .97, n: 2, potong: [[[87.2, 48], [92, 48], [95.4, 62.6], [88.5, 62.6]], [[73.6, 62.4], [120, 62.4], [120, 90], [73.6, 90]], [[22.8, 62.3], [33.6, 62.3], [33.6, 90], [22.8, 90]], [[-20, 66.8], [22.8, 66.8], [22.8, 90], [-20, 90]]] }],
  shinjuku: [{ ke: 1, y: 69.6, s: .95, b: .97, n: 3 }, { ke: -1, y: 73.8, s: .95, b: .97, n: 3, potong: [[[2.6, 71.4], [32.6, 71.4], [33.4, 95], [1, 95]]] }],
  haneda: [{ ke: -1, y: 92, s: 1.65, b: 1.5, n: 2 }],
  asakusa: [{ ke: 1, y: 96.6, s: 1.75, b: 1.5, n: 2 }],
  akihabara: [{ ke: 1, y: 96.6, s: 1.75, b: 1.5, n: 2 }],
  tokyotower: [{ ke: 1, y: 96.6, s: 1.75, b: 1.5, n: 2 }, { ke: 1, y: 22.8, s: .84, b: .84, n: 2, potong: [[[47.8, 10], [52.2, 10], [52.2, 23], [51.7, 30], [48.3, 30], [47.8, 23]]] }, { ke: -1, y: 25.4, s: .84, b: .84, n: 2, potong: [[[47.8, 10], [52.2, 10], [52.2, 23], [51.7, 30], [48.3, 30], [47.8, 23]]] }],
  sekolah: [{ ke: 1, y: 96.6, s: 1.6, b: 1.4, n: 2 }],
};
/** letak gambar kendaraan yang roda depannya di x, y (persen peta) */
export const tempat = (n, x, y, s) => { const [w, h, gx] = UKURAN[n], gy = UKURAN[n.replace(/-w$/, "-e")][3]; return { w: w * s, h: h * s, x: x + gx * s, y: y + gy * s }; };
const tinggiDi = (j, x) => { if (!Array.isArray(j.y)) return j.y; const i = Math.max(1, j.y.findIndex(p => p[0] >= x)), [a, b] = [j.y[i - 1], j.y[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
/* layar penuh dikurangi bangunan: aturan evenodd, tiap bangunan dikelilingi satu putaran */
const lubang = (p) => `polygon(evenodd,-20% -20%,120% -20%,120% 120%,-20% 120%,-20% -20%${p.map(a => "," + [...a, a[0]].map(([x, y]) => `${x}% ${y}%`).join(",") + ",-20% -20%").join("")})`;

/** pasang di panggung peta; mengembalikan fungsi per frame (dt detik, orang = [{x, y}], pemain ikut di dalamnya) */
const SIAP = ["shibuya", "shinjuku", "haneda", "tokyotower", "asakusa", "akihabara"];   // map yang jalannya sudah dirender tanpa kendaraan parkir (kerajaan belum: gambar petanya lebih lama daripada model, perlu render ulang)
export function pasangKendaraan(st, id, malam, hemat, bunyi) {
  if (!SIAP.includes(id)) return null;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches || (!JALUR[id] && id !== "haneda")) return null;
  const W = () => st.offsetWidth, H = () => st.offsetHeight, src = (n) => `./assets/dunia/kendaraan/${n}-${malam ? "malam" : "siang"}.webp?v=20270101a`;
  let lebar = 0, tinggi = 0, ukur = 0;
  const buat = (induk) => { const e = document.createElement("img"); e.className = "dn-knd"; e.alt = ""; e.draggable = false; e.setAttribute("aria-hidden", "true"); induk.append(e); return e; };
  const gambar = (k, x, y, miring = 0) => {
    const t = tempat(k.n, x, y, k.s), z = Math.round(y * 10);
    k.e.style.transform = `translate3d(${(t.x / 100 * lebar).toFixed(1)}px,${(t.y / 100 * tinggi).toFixed(1)}px,0)${miring ? ` rotate(${miring.toFixed(2)}deg)` : ""}`; if (k.z !== z) { k.z = z; k.e.style.zIndex = z; }
  };
  const ganti = (k, n, s) => { k.n = n; k.s = s; k.e.src = src(n); k.e.style.width = UKURAN[n][0] * s + "%"; };
  const jalur = (JALUR[id] || []).map(j => {
    let induk = st; if (j.potong) { induk = document.createElement("div"); induk.className = "dn-lajur"; induk.style.cssText = `clip-path:${lubang(j.potong)};z-index:${Math.round(tinggiDi(j, 50) * 10)}`; st.append(induk); }
    const n = hemat ? 1 : j.n, isi = Array.from({ length: n }, (_, i) => ({ e: buat(induk), x: 0, v: 0, tunda: 0, i }));
    const muncul = (k, x) => { const bis = j.b && Math.random() < .3; ganti(k, (bis ? "bus" : "mobil-" + acak(WARNA)) + (j.ke > 0 ? "-e" : "-w"), bis ? j.b : j.s); k.p = (bis ? 7.2 : 2.6) * k.s; k.maks = (bis ? 6 : 7.5 + Math.random() * 3) * Math.max(1, k.s * .85); k.x = x; k.v = k.maks; k.diam = 0; };
    isi.forEach((k, i) => muncul(k, (i + .2 + Math.random() * .6) / n * 100)); return { j, isi, muncul };
  });
  const pesawat = id === "haneda" ? { e: buat(st), t: -3, i: 0 } : null;
  return (dt, orang) => {
    if ((ukur -= dt) <= 0) { ukur = .5; lebar = W(); tinggi = H(); }
    for (const { j, isi, muncul } of jalur) for (const k of isi) {
      if (k.tunda > 0) { if ((k.tunda -= dt) > 0) continue; muncul(k, j.ke > 0 ? -16 : 116); k.e.hidden = false; }   // digambar di frame yang sama, supaya tidak sekejap tampak di posisi lama
      const y = tinggiDi(j, k.x), depan = (x) => (x - k.x) * j.ke - k.p;   // jarak dari moncong
      let sisa = 99, siapa = null;
      for (const o of orang) if (o.y > y - 4.2 * k.s && o.y < y + 1.2) { const d = depan(o.x); if (d > -k.p && d < sisa) { sisa = d; siapa = o; } }
      for (const l of isi) if (l !== k && !(l.tunda > 0)) { const d = depan(l.x) - l.p; if (d > -k.p && d < sisa) { sisa = d; siapa = null; } }
      const mau = sisa < 1.6 ? 0 : sisa < 7 ? k.maks * (sisa - 1.6) / 5.4 : k.maks;
      k.v += Math.max(-26 * dt, Math.min(5 * dt, mau - k.v)); if (k.v < 0 || (mau === 0 && k.v < .4)) k.v = 0;
      if (k.v === 0 && siapa) { k.diam += dt; if (k.diam > 2.5 && siapa.minggir) { siapa.minggir(); k.diam = 0; } } else k.diam = 0;   // warga yang melamun di jalan disuruh jalan
      k.x += k.v * dt * j.ke;
      if (j.ke > 0 ? k.x > 116 : k.x < -16) { k.tunda = 1 + Math.random() * 6; k.e.hidden = true; continue; }
      const a = tinggiDi(j, k.x + 2) - tinggiDi(j, k.x - 2); gambar(k, k.x, tinggiDi(j, k.x), a ? Math.atan(a * .5625 / 4) * 57.3 : 0);
    }
    if (pesawat) {   // bergantian: lepas landas (merah) lalu mendarat (hijau)
      const p = pesawat; p.t += dt; if (p.t < 0) return;
      const naik = p.i % 2 === 0;
      if (!p.main) { p.main = 1; ganti(p, naik ? "jet-e" : "jet-naik-e", .85); p.e.hidden = false; if (naik) bunyi?.(); }
      let x, y = 14.5;
      if (naik) { x = -14 + 2.1 * p.t * p.t; if (x > 52) { if (p.n !== "jet-naik-e") ganti(p, "jet-naik-e", .85); y -= Math.pow((x - 52) / 11, 1.6); } }
      else { const u = Math.min(1, p.t / 9); x = -14 + 134 * (1 - Math.pow(1 - u, 1.7)); if (x < 34) y -= Math.pow((34 - x) / 14, 1.5) * 2.4; else if (p.n !== "jet2-e") ganti(p, "jet2-e", .9); }
      gambar(p, x, y);
      if (x > 118 || p.t > 12) { p.main = 0; p.i++; p.t = -7 - Math.random() * 6; p.e.hidden = true; }
    }
  };
}
