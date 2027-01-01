/* MAIN · HEMAT — supaya HP tidak panas di mode 3D: pilihan kualitas Low/Medium, dan bayangan bulat pengganti shadow map.
 * Peta yang dipotong per petak ada di main-petak.js. */
import * as THREE from "./vendor/three.module.min.js";
import { tingkat } from "./dunia-grafik.js?v=20270112b";

/* ---------- kualitas ---------- */
const K = "shirose-3d-kualitas";
export const KUALITAS = {
  low: { rasio: 1, fps: 24, jauh: 45 },
  medium: { rasio: 1.5, fps: 30, jauh: 60 },
};
let _q = null;
const baca = () => { try { return localStorage.getItem(K); } catch (e) { return null; } };
/** belum pernah dipilih: ikut mutu grafik Dunia (Hemat = Low) */
export const namaKualitas = () => _q || (KUALITAS[baca()] ? baca() : tingkat() === "hemat" ? "low" : "medium");
export const kualitas = () => KUALITAS[namaKualitas()];
export const pilihKualitas = (v) => { if (!KUALITAS[v]) return; _q = v; try { localStorage.setItem(K, v); } catch (e) {} globalThis.dispatchEvent?.(new Event(K)); };
export const dengarKualitas = (f) => { addEventListener(K, f); return () => removeEventListener(K, f); };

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
