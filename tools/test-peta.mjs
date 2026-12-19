// Cek hitungRencana & integritas data peta.
import fs from "node:fs";
import assert from "node:assert/strict";
import { hitungRencana } from "../js/peta.js";
assert.deepEqual(hitungRencana([]), { hari: 0, biaya: 0 });
assert.deepEqual(hitungRencana([{ hari: 2, biaya: 10000 }, { hari: 3, biaya: 12000 }]), { hari: 5, biaya: 56000 });
const d = JSON.parse(fs.readFileSync("data/peta.json", "utf8"));
const ids = new Set();
for (const k of d.kota) {
  assert(!ids.has(k.id), "id ganda " + k.id); ids.add(k.id);
  assert(k.x >= 0 && k.x <= 360 && k.y >= 0 && k.y <= 470, "koordinat di luar peta: " + k.id);
  assert(k.spot.length && k.kata.length && k.biaya > 0, "data kurang: " + k.id);
}
console.log("✅ peta ok:", d.kota.length, "kota");
