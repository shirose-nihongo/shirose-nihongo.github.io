// Isi pelatihan SSW: format tiap data/latih-ssw/*.json. node tools/test-latih-ssw.mjs
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { LANGKAH } from "../js/dunia-langkah.js";
import { TEMPAT } from "../js/latih-ssw.js";
const dir = new URL("../data/latih-ssw/", import.meta.url);
let gagal = 0; const salah = (p) => { console.log("GAGAL: " + p); gagal++; };
/* stasiun tiap gedung bidang (js/latih-peta/<slug>.js, boleh tidak ada) */
const STASIUN = {};
for (const f of existsSync(new URL("../js/latih-peta/", import.meta.url)) ? readdirSync(new URL("../js/latih-peta/", import.meta.url)) : []) {
  const M = await import("../js/latih-peta/" + f), slug = f.replace(/\.js$/, ""); STASIUN[slug] = M.STASIUN || {};
  if (typeof M.bangun !== "function" || !Object.values(STASIUN[slug]).length || !Object.values(STASIUN[slug]).every(p => p.length === 2 && p.every(Number.isFinite))) salah(`latih-peta/${f}: butuh bangun() dan STASIUN = { nama: [x, z] }`);
}
const teks = (...x) => x.every(s => typeof s === "string" && s.trim());
const baris = (l, n) => Array.isArray(l) && l.length && l.every(b => b.length === n && teks(...b));
/* adegan 3d-*: judul + langkah (kartu urut tanpa WebGL 2), kecuali aksi bawaan yang punya datanya sendiri */
const BAWAAN = { "3d-pasang": a => baris(a.bagian, 2), "3d-angkat": a => a.benda?.length && a.tujuan, "3d-pilah": a => a.benda?.length && a.wadah?.length, "3d-kendali": a => a.jenis, "3d-pesawat": a => baris(a.langkah, 3) };
const cek3d = a => teks(a.judul) && (BAWAAN[a.t]?.(a) || (Array.isArray(a.langkah) && a.langkah.length > 1 && a.langkah.every(b => teks(b[0], b[1]))));
/* tempat kerja di peta: bersih dari gedung, pagar, dan air (titik (x,y) persen → dunia, sama dengan js/main-mesin.js) */
const E = 33 * Math.PI / 180, SE = Math.sin(E), CE = Math.cos(E), DE = 330;
const dariPersen = (x, y) => { const cx = (x - 50) * 1.6, cy = (50 - y) * .9, t = (-DE * SE) / (cy * CE - DE * SE); return [t * cx, -(-DE * CE + t * (cy * SE + DE * CE))]; };
const kePersen = (x, z) => { const Y = -z, k = DE / (DE + Y * CE); return [x * k / 1.6 + 50, 50 - Y * SE * k / .9]; };
for (const [slug, T] of Object.entries(TEMPAT)) {
  const [cx, cz] = dariPersen(T.x, T.y); let n = 0;
  for (let dx = -6; dx <= 6; dx += .5) for (let dz = -5; dz <= 4; dz += .5) if (LANGKAH[T.peta](...kePersen(cx + dx, cz + dz), true)) n++;
  if (n) salah(`${slug}: tempat kerja di ${T.peta} kena ${n} petak terhalang`);
}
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
  if (!TEMPAT[D.slug]) salah(f + ": belum punya TEMPAT di js/latih-ssw.js");
  if (D.slug + ".json" !== f || !teks(D.nama)) salah(f + ": slug/nama");
  const n = D.hari.map(h => h.n);
  if (n.some((x, i) => x !== i + 1)) salah(f + ": nomor hari harus 1,2,3… berurutan");
  if (!D.draf && n.length !== 20) salah(f + ": harus 20 hari (atau tandai \"draf\": true)");
  for (const h of D.hari) { if (!teks(h.judul) || !h.adegan?.length) salah(f + " hari " + h.n); if (!D.draf) { const j = (t) => h.adegan.filter(x => x.t === t).length; if (!teks(h.sumber) || h.adegan.length < 7 || !j("alat") || !j("aturan") || j("kuis") < 3) salah(f + " hari " + h.n + ": butuh sumber, ≥7 adegan, alat, aturan, 3 kuis"); } h.adegan?.forEach((a, i) => { if (CEK[a.t] && !CEK[a.t](a)) salah(`${f} hari ${h.n} adegan ${i + 1} (${a.t})`); if (!CEK[a.t] && !a.t.startsWith("3d-")) salah(`${f} hari ${h.n}: jenis ${a.t} tidak dikenal`); if (a.t.startsWith("3d-") && !cek3d(a)) salah(`${f} hari ${h.n} adegan ${i + 1} (${a.t}): butuh judul + langkah`); if (a.di && (typeof a.di === "string" ? !STASIUN[D.slug]?.[a.di] : !(a.di.length === 2 && a.di.every(Number.isFinite)))) salah(`${f} hari ${h.n} adegan ${i + 1}: di harus [x, z] atau nama stasiun di js/latih-peta`); }); }
  console.log(`${f}: ${n.length}/20 hari${D.draf ? " (draf)" : ""}`);
}
process.exit(gagal ? 1 : 0);
