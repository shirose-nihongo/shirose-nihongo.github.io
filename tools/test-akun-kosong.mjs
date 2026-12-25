// Tes: akun daftar sendiri ("kosong") terbuka begitu guru memberi akses, dan tetap terkunci bila belum.
// Jalankan: node tools/test-akun-kosong.mjs
import { readFileSync } from "fs";
const src = readFileSync(new URL("../js/firebase-sync.js", import.meta.url), "utf8");
const ambil = (re) => { const m = src.match(re); if (!m) throw new Error("tidak ketemu: " + re); return m[0].replace(/^export /, ""); };
const akunStatus = new Function([
  ambil(/export const DEMO_HARI = .*/), ambil(/export const isDemoKelas = .*/), ambil(/export const demoSisaMs = .*/), ambil(/export const memberSisaMs = .*/),
  ambil(/const _sudahDiberiAkses = [\s\S]*?;\n/), ambil(/export function akunStatus\(d\) \{[\s\S]*?\n\}/), "return akunStatus;",
].join("\n"))();
const tutup = { n5: false, n4: false, n3: false, n2: false, n1: false }, HARI = 86400000;
const k = (x) => ({ role: "student", kelas: "Akun Desember 2026", kosong: true, demoPakai: false, aksesLevel: tutup, aksesJft: false, aksesSsw: false, ...x });
const kasus = [
  ["baru, belum diberi akses", k(), "kosong"],
  ["demo habis, belum diberi akses", k({ demoPakai: true }), "demo_habis"],
  ["guru buka N5", k({ aksesLevel: { ...tutup, n5: true } }), "ok"],
  ["demo habis lalu guru buka N4", k({ demoPakai: true, aksesLevel: { ...tutup, n4: true } }), "ok"],
  ["guru buka JFT", k({ aksesJft: true }), "ok"],
  ["guru buka SSW", k({ aksesSsw: true }), "ok"],
  ["membership aktif", k({ memberPaket: "1", memberSampai: Date.now() + HARI }), "ok"],
  ["membership habis", k({ memberPaket: "1", memberSampai: Date.now() - HARI }), "kosong"],
  ["demo berjalan", k({ kosong: false, kelas: "demo", demoSejak: Date.now() }), "demo"],
  ["demo lewat 1 hari", k({ kosong: false, kelas: "demo", demoSejak: Date.now() - 2 * HARI, aksesLevel: { n5: true } }), "demo_habis"],
];
for (const [nama, d, mau] of kasus) {
  const h = akunStatus(d);
  console.log(h === mau ? "ok:" : "GAGAL:", nama, "→", h);
  if (h !== mau) process.exitCode = 1;
}
