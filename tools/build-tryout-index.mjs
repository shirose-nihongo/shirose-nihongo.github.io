// Buat data/jft/tryout-index.json dari data/jft/tryout.json: daftar paket TANPA soal (~beberapa KB),
// dipakai halaman JFT hub & daftar Tryout supaya tidak mengunduh tryout.json (6 MB) hanya untuk daftar.
// Jalankan setiap tryout.json berubah:  node tools/build-tryout-index.mjs
// CI:                                   node tools/build-tryout-index.mjs --check
import { readFileSync, writeFileSync } from "node:fs";
const SRC = "data/jft/tryout.json", OUT = "data/jft/tryout-index.json";
const T = JSON.parse(readFileSync(SRC, "utf8"));
const idx = { sumber: SRC, versi: T.versi ?? null, paket: (T.paket || []).map(p => {
  const o = { id: p.id, judul: p.judul };
  if (p.menit != null) o.menit = p.menit;
  if (p.latihan) o.latihan = p.latihan;
  if (p.standar) o.standar = p.standar;
  o.n = (p.soal || []).length;
  o.audioKurang = (p.soal || []).some(q => q.sec === "listening" && !q.audio);
  return o;
}) };
const txt = JSON.stringify(idx) + "\n";
if (process.argv.includes("--check")) {
  let cur = ""; try { cur = readFileSync(OUT, "utf8"); } catch {}
  if (cur !== txt) { console.error(`❌ ${OUT} tidak sesuai ${SRC}. Jalankan: node tools/build-tryout-index.mjs`); process.exit(1); }
  console.log(`✅ ${OUT} sesuai (${idx.paket.length} paket)`);
} else { writeFileSync(OUT, txt); console.log(`✅ ${OUT} ditulis (${idx.paket.length} paket, ${txt.length} byte)`); }
