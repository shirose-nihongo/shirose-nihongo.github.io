/* Mutu grafik Dunia (peta 2D dan mode 3D, lihat KUALITAS di main-hemat.js): mulai dari Hemat, pemain bisa menaikkannya di menu ☰. Pilihan Otomatis mengikuti RAM perangkat, lalu turun sendiri bila fps rendah. */
const K = "shirose-dunia-grafik", OTO = K + "-oto", URUT = ["hemat", "sedang", "tinggi", "ultra"];
const K_ZOOM = "shirose-dunia-camzoom";
const baca = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const simpan = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
export const WARGA_MAKS = { hemat: 6, sedang: 12, tinggi: 19, ultra: 26 };
export const pilihan = () => { const v = baca(K); return v === "oto" || URUT.includes(v) ? v : "hemat"; };
/** dipancarkan tiap kali mutu berubah; mode 3D yang sedang terbuka langsung menyesuaikan */
export const GANTI = K;
const kabari = () => { globalThis.dispatchEvent?.(new Event(GANTI)); };
export const pilih = (v) => { simpan(K, v); if (v === "oto") simpan(OTO, ""); kabari(); };
export const camZoom = () => { const v = parseFloat(baca(K_ZOOM)); return Number.isFinite(v) ? Math.max(1.0, Math.min(1.8, v)) : 1.0; };
export const setCamZoom = (v) => { const c = Math.max(1.0, Math.min(1.8, +v || 1.0)); simpan(K_ZOOM, c.toFixed(2)); return c; };
/** iPhone tidak memberi tahu RAM-nya: mulai dari sedang, penghitung fps yang menurunkan */
export const tebak = (ram, hp) => ram && ram <= 4 ? (hp ? "hemat" : "sedang") : hp ? "sedang" : "tinggi";
export function tingkat() {
  const p = pilihan(), o = baca(OTO);
  return p !== "oto" ? p : URUT.includes(o) ? o : tebak(navigator.deviceMemory, Math.min(innerWidth, innerHeight) < 700);
}
/** Dipanggil tiap frame (ms). true = fps di bawah 25 selama 4 detik dan mutu otomatis baru saja diturunkan. */
let mulai = 0, akhir = 0, n = 0;
export function pantau(kini) {
  if (!mulai || kini - akhir > 1000) { mulai = akhir = kini; n = 0; return false; }   // baru mulai, atau tab baru dibuka lagi
  akhir = kini; n++;
  if (kini - mulai < 4000) return false;
  const fps = n / (kini - mulai) * 1000, i = URUT.indexOf(tingkat()); mulai = 0;
  if (fps >= 25 || !i || pilihan() !== "oto") return false;
  simpan(OTO, URUT[i - 1]); kabari(); return true;
}
export const ulangPantau = () => { mulai = 0; };

/* Pengaman force close: selama Dunia tampil, ada tanda di penyimpanan. Tanda dihapus saat keluar, ditutup, atau app disembunyikan.
 * Kalau tanda masih ada saat modul dimuat lagi, sesi lalu mati mendadak (biasanya RAM habis): mutu kembali ke Hemat, apa pun pilihannya. */
const JALAN = K + "-jalan";
let aktif = false;
const tandai = () => { if (aktif && !document.hidden) simpan(JALAN, "1"); else simpan(JALAN, ""); };
export const turunkanKeHemat = () => simpan(K, "hemat");
export const jaga = (ya) => { aktif = ya; tandai(); };
if (baca(JALAN)) { turunkanKeHemat(); simpan(JALAN, ""); }
if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("visibilitychange", tandai);
  addEventListener("pagehide", () => simpan(JALAN, ""));
  addEventListener("pageshow", tandai);
}
