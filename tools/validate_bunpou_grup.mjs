// Validasi data/bunpou-grup-<lv>.json: tiap indeks data/bunpou-<lv>.json muncul tepat sekali.
// Jalankan: node tools/validate_bunpou_grup.mjs
import fs from "fs";
const read = (f) => JSON.parse(fs.readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));
let gagal = 0;
for (const lv of ["n5", "n4", "n3", "n2", "n1"]) {
  const n = read(`bunpou-${lv}.json`).length, groups = read(`bunpou-grup-${lv}.json`);
  const err = [], seen = new Set();
  for (const g of groups) {
    if (!g.judul || !Array.isArray(g.anggota) || !g.anggota.length) { err.push(`grup rusak: ${JSON.stringify(g)}`); continue; }
    const multi = g.anggota.length > 1;
    if (multi && !g.ringkasan) err.push(`tanpa ringkasan: ${g.judul}`);
    for (const a of g.anggota) {
      if (!Number.isInteger(a.i) || a.i < 0 || a.i >= n) err.push(`indeks di luar data: ${a.i}`);
      if (seen.has(a.i)) err.push(`indeks dobel: ${a.i}`);
      if (multi && !a.beda) err.push(`tanpa beda: ${a.i}`);
      seen.add(a.i);
    }
  }
  for (let i = 0; i < n; i++) if (!seen.has(i)) err.push(`indeks hilang: ${i}`);
  gagal += err.length;
  console.log(`${lv}: ${n} pola -> ${groups.length} kartu (${groups.filter(g => g.anggota.length > 1).length} grup) ${err.length ? "GAGAL\n  " + err.join("\n  ") : "OK"}`);
}
process.exit(gagal ? 1 : 0);
