// node tools/test_urut_kanji.mjs — urutan tampil Kanji: permutasi penuh, kata berbagi huruf berdekatan, data tidak berubah.
import assert from "node:assert";
import fs from "node:fs";
import { urutKanjiKata } from "../js/kanji-pindah.js";

const kata = ["学生", "山", "先生", "学校"].map(k => ({ k, kt: 1 }));
assert.deepEqual(urutKanjiKata(kata), [0, 3, 2, 1]);   // 学生, 学校, 先生, 山
assert.deepEqual(urutKanjiKata([{ k: "一" }, { k: "二" }, { k: "一" }]), [0, 1, 2], "non-kata tetap");

for (const l of ["n5", "n4", "n3", "n2", "n1"]) {
  const d = JSON.parse(fs.readFileSync(new URL(`../data/kanji-kata-${l}.json`, import.meta.url))).filter(x => !x.pindah);
  const asal = JSON.stringify(d), urut = urutKanjiKata(d);
  assert.deepEqual([...urut].sort((a, b) => a - b), d.map((_, i) => i), l);
  assert.equal(JSON.stringify(d), asal);
}
console.log("OK urut kanji");
