// Isi pelatihan SSW: format tiap data/latih-ssw/*.json. node tools/test-latih-ssw.mjs
import { readdirSync, readFileSync } from "node:fs";
const dir = new URL("../data/latih-ssw/", import.meta.url);
let gagal = 0; const salah = (p) => { console.log("GAGAL: " + p); gagal++; };
const teks = (...x) => x.every(s => typeof s === "string" && s.trim());
const baris = (l, n) => Array.isArray(l) && l.length && l.every(b => b.length === n && teks(...b));
const CEK = {
  cerita: a => teks(a.siapa, a.jp, a.id),
  alat: a => baris(a.daftar, 4),
  aturan: a => baris(a.daftar, 2),
  kuis: a => teks(a.tanya) && teks(...a.pilihan) && Number.isInteger(a.benar) && a.benar >= 0 && a.benar < a.pilihan.length,
  urut: a => teks(a.judul) && baris(a.langkah, 2) && a.langkah.length > 1,
  tahan: a => teks(a.judul, a.ikon, a.jp),
};
for (const f of readdirSync(dir).filter(f => f.endsWith(".json"))) {
  const D = JSON.parse(readFileSync(new URL(f, dir)));
  for (const m of JSON.stringify(D).matchAll(/(.?)\[[\u3040-\u309f]+\]/gu)) if (!/[\u4e00-\u9fff々]/u.test(m[1])) salah(f + ": furigana hanya boleh sesudah kanji: " + m[0]);
  if (D.slug + ".json" !== f || !teks(D.nama)) salah(f + ": slug/nama");
  const n = D.hari.map(h => h.n);
  if (n.some((x, i) => x !== i + 1)) salah(f + ": nomor hari harus 1,2,3… berurutan");
  if (!D.draf && n.length !== 20) salah(f + ": harus 20 hari (atau tandai \"draf\": true)");
  for (const h of D.hari) { if (!teks(h.judul) || !h.adegan?.length) salah(f + " hari " + h.n); if (!D.draf) { const j = (t) => h.adegan.filter(x => x.t === t).length; if (!teks(h.sumber) || h.adegan.length < 7 || !j("alat") || !j("aturan") || j("kuis") < 3) salah(f + " hari " + h.n + ": butuh sumber, ≥7 adegan, alat, aturan, 3 kuis"); } h.adegan?.forEach((a, i) => { if (CEK[a.t] && !CEK[a.t](a)) salah(`${f} hari ${h.n} adegan ${i + 1} (${a.t})`); if (!CEK[a.t] && !a.t.startsWith("3d-")) salah(`${f} hari ${h.n}: jenis ${a.t} tidak dikenal`); }); }
  console.log(`${f}: ${n.length}/20 hari${D.draf ? " (draf)" : ""}`);
}
process.exit(gagal ? 1 : 0);
