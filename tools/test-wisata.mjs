// Cek integritas data/wisata.json
import fs from "node:fs";
import assert from "node:assert/strict";
const d = JSON.parse(fs.readFileSync("data/wisata.json", "utf8"));
const ids = new Set(); let n = 0;
for (const w of d.wilayah) {
  assert(w.spot.length >= 5, "spot kurang: " + w.id);
  for (const s of w.spot) {
    assert(!ids.has(s.id), "id ganda " + s.id); ids.add(s.id); n++;
    for (const f of ["nama", "jp", "kat", "ket", "tips", "cari"]) assert(s[f], `${s.id}: field ${f} kosong`);
  }
}
console.log("✅ wisata ok:", d.wilayah.length, "wilayah,", n, "spot");
