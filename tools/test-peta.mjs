// Cek hitungRencana, proyeksi, dan integritas data peta (geo + wisata).
import fs from "node:fs";
import assert from "node:assert/strict";
import { hitungRencana, keSvg } from "../js/peta.js";
assert.deepEqual(hitungRencana([]), { hari: 0, biaya: 0 });
assert.deepEqual(hitungRencana([{ hari: 2, biaya: 10000 }, { hari: 3, biaya: 12000 }]), { hari: 5, biaya: 56000 });
const g = JSON.parse(fs.readFileSync("data/jepang-geo.json", "utf8"));
const w = JSON.parse(fs.readFileSync("data/wisata.json", "utf8"));
assert.equal(g.pref.length, 47, "harus 47 prefektur");
for (const p of g.pref) assert(p.d.startsWith("M") && p.w, "prefektur rusak: " + p.nama);
// Tokyo harus jatuh di dalam kotak prefektur Tokyo/Kanto (cek kasar: di dalam kotak Kanto, di bawah Hokkaido)
const [tx, ty] = keSvg(35.68, 139.76, g.proj);
const kanto = g.pref.filter(p => p.w === "kanto"), hok = g.pref.find(p => p.w === "hokkaido");
const bb = (ps) => ps.map(p => p.d.match(/-?\d+\.?\d*/g).map(Number)).map(n => { const x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2 === 1); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; });
const kb = bb(kanto).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
assert(tx >= kb[0] && tx <= kb[2] && ty >= kb[1] && ty <= kb[3], "Tokyo di luar kotak Kanto");
assert(ty > bb([hok])[0][3], "Tokyo harus di selatan Hokkaido");
for (const r of w.wilayah) for (const s of r.spot) {
  assert(Array.isArray(s.ll) && s.ll[0] > 24 && s.ll[0] < 46 && s.ll[1] > 122 && s.ll[1] < 146, "koordinat salah: " + s.id);
  const [x, y] = keSvg(s.ll[0], s.ll[1], g.proj); assert(x > 0 && x < g.w && y > 0 && y < g.h, "di luar peta: " + s.id);
}
console.log("✅ peta ok:", g.pref.length, "prefektur,", w.wilayah.reduce((a, r) => a + r.spot.length, 0), "spot");
