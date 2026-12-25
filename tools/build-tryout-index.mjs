// Dari data/jft/tryout.json (SUMBER UTAMA, diedit tools/jft_*.py) dibangun:
//   data/jft/tryout-index.json   daftar paket TANPA soal (±12 KB) untuk hub & daftar Tryout,
//                                plus jumlah kosakata/kanji/bunpou per level (hub JFT tidak perlu mengunduh ±830 KB data materi)
//   data/jft/tryout/p{i}.json     satu file per paket (urutan = indeks di tryout.json), diunduh saat ujian dimulai
// Jangan edit file hasil secara manual. Jalankan setiap tryout.json atau data/{kosakata,kanji,bunpou}-ir0.json berubah:  node tools/build-tryout-index.mjs
// CI:  node tools/build-tryout-index.mjs --check   (gagal bila hasil tidak sesuai tryout.json)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";
const SRC = "data/jft/tryout.json", OUT = "data/jft/tryout-index.json", DIR = "data/jft/tryout";
const T = JSON.parse(readFileSync(SRC, "utf8"));
const paket = T.paket || [];
const idx = { sumber: SRC, versi: T.versi ?? null, paket: paket.map(p => {
  const o = { id: p.id, judul: p.judul };
  if (p.menit != null) o.menit = p.menit;
  if (p.latihan) o.latihan = p.latihan;
  if (p.standar) o.standar = p.standar;
  o.n = (p.soal || []).length;
  o.audioKurang = (p.soal || []).some(q => q.sec === "listening" && !q.audio);
  return o;
}) };
const LEVEL = ["ir0"], panjang = (f) => { try { const d = JSON.parse(readFileSync(f, "utf8")); return Array.isArray(d) ? d.length : 0; } catch { return 0; } };
idx.jumlah = Object.fromEntries(LEVEL.map(l => [l, ["kosakata", "kanji", "bunpou"].map(j => panjang(`data/${j}-${l}.json`))]));
const want = new Map([[OUT, JSON.stringify(idx) + "\n"], ...paket.map((p, i) => [`${DIR}/p${i}.json`, JSON.stringify(p) + "\n"])]);
const read = (f) => { try { return readFileSync(f, "utf8"); } catch { return null; } };
// soal isian bunpou berlabel bab (dari ref "Bunpou irL·N") untuk tes per bab di js/jft.js
const PETA = { ir0: [0, 25], ir1: [25, 13], ir2: [38, 12] }, bun = new Map();
for (const q of paket.flatMap(p => p.soal || [])) {
  const m = /^Bunpou (ir\d)·(\d+)/.exec(q.ref || "");
  if (m) bun.set(q.q + q.o[q.a], { ...q, sec: "bunpou", bab: PETA[m[1]][0] + Math.max(1, Math.ceil(m[2] * PETA[m[1]][1] / 18)) });
}
want.set("data/jft/bunpou-bab.json", JSON.stringify([...bun.values()]) + "\n");
let ada = [];try { ada = readdirSync(DIR).filter(f => /^p\d+\.json$/.test(f)).map(f => `${DIR}/${f}`); } catch {}
const lebih = ada.filter(f => !want.has(f));
if (process.argv.includes("--check")) {
  const beda = [...want].filter(([f, t]) => read(f) !== t).map(([f]) => f);
  if (beda.length || lebih.length) { console.error(`❌ Hasil tidak sesuai ${SRC} (${beda.length} beda, ${lebih.length} lebih): ${[...beda, ...lebih].slice(0, 5).join(", ")}. Jalankan: node tools/build-tryout-index.mjs`); process.exit(1); }
  console.log(`✅ indeks + ${paket.length} file paket sesuai ${SRC}`);
} else {
  mkdirSync(DIR, { recursive: true });
  for (const [f, t] of want) if (read(f) !== t) writeFileSync(f, t);
  for (const f of lebih) unlinkSync(f);
  console.log(`✅ ${OUT} + ${paket.length} file di ${DIR}/`);
}
