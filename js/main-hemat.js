/* MAIN · HEMAT — supaya HP tidak panas di mode 3D: kualitas menurut tombol Grafik, dan bayangan bulat pengganti shadow map.
 * Peta yang dipotong per petak ada di main-petak.js, detail bangunan di main-lod.js. */
import * as THREE from "./vendor/three.module.min.js";
import { GANTI, tingkat } from "./dunia-grafik.js?v=20270116a";

/* ---------- kualitas ----------
 * rasio  = ketajaman (piksel gambar per piksel layar, paling banyak sebanyak milik HP-nya)
 * lod    = jarak [bagian kecil hilang, bangunan jadi kotak]
 * daun   = bagian helai daun yang digambar
 * orang  = warga 3D paling banyak (layar kecil, layar lebar)
 * bayang = ukuran peta bayangan; 0 = hanya bulatan di kaki */
export const KUALITAS = {
  hemat: { rasio: .75, fps: 60, lod: [12, 28], daun: .35, orang: [3, 3], bayang: 0 },
  sedang: { rasio: 1, fps: 60, lod: [22, 50], daun: .6, orang: [6, 8], bayang: 0 },
  tinggi: { rasio: 1.5, fps: 60, lod: [40, 90], daun: 1, orang: [9, 14], bayang: 1024 },
  ultra: { rasio: 2, fps: 60, lod: [1e4, 2e4], daun: 1, orang: [9, 14], bayang: 2048 },
};
export const kualitas = () => KUALITAS[tingkat()];
export const dengarKualitas = (f) => { addEventListener(GANTI, f); return () => removeEventListener(GANTI, f); };

/* ---------- blob shadow ---------- */
let _bt = null;
const teksturBlob = () => {
  if (_bt) return _bt; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 4, 32, 32, 31);
  g.addColorStop(0, "rgba(10,18,45,.55)"); g.addColorStop(.6, "rgba(10,18,45,.35)"); g.addColorStop(1, "rgba(10,18,45,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return _bt = new THREE.CanvasTexture(c);
};
/** lingkaran gelap rata di tanah, di bawah karakter */
export function blob(lebar = 2.4, dalam = 1.9) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(lebar, dalam), new THREE.MeshBasicMaterial({ map: teksturBlob(), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = .04; m.renderOrder = 1; m.name = "blob"; return m;
}
