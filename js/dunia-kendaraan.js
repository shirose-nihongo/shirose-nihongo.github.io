/* DUNIA — pesawat yang lepas landas dan mendarat di landasan Haneda. Gambarnya dari model Blender yang sama dengan peta (tools/dunia-kyoto/kendaraan.py). */
import { UKURAN } from "./dunia-kendaraan-gambar.js?v=20261231c";

/** letak gambar kendaraan yang roda depannya di x, y (persen peta) */
export const tempat = (n, x, y, s) => { const [w, h, gx] = UKURAN[n], gy = UKURAN[n.replace(/-w$/, "-e")][3]; return { w: w * s, h: h * s, x: x + gx * s, y: y + gy * s }; };
/** pasang di panggung peta; mengembalikan fungsi per frame (dt detik) */
export function pasangKendaraan(st, id, malam, hemat, bunyi) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches || id !== "haneda") return null;
  const W = () => st.offsetWidth, H = () => st.offsetHeight, src = (n) => `./assets/dunia/kendaraan/${n}-${malam ? "malam" : "siang"}.webp?v=20270102a`;
  let lebar = 0, tinggi = 0, ukur = 0;
  const buat = (induk) => { const e = document.createElement("img"); e.className = "dn-knd"; e.alt = ""; e.draggable = false; e.setAttribute("aria-hidden", "true"); induk.append(e); return e; };
  const gambar = (k, x, y, miring = 0) => {
    const t = tempat(k.n, x, y, k.s), z = Math.round(y * 10);
    k.e.style.transform = `translate3d(${(t.x / 100 * lebar).toFixed(1)}px,${(t.y / 100 * tinggi).toFixed(1)}px,0)${miring ? ` rotate(${miring.toFixed(2)}deg)` : ""}`; if (k.z !== z) { k.z = z; k.e.style.zIndex = z; }
  };
  const ganti = (k, n, s) => { k.n = n; k.s = s; k.e.src = src(n); k.e.style.width = UKURAN[n][0] * s + "%"; };
  const pesawat = { e: buat(st), t: -3, i: 0 };
  return (dt) => {
    if ((ukur -= dt) <= 0) { ukur = .5; lebar = W(); tinggi = H(); }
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
