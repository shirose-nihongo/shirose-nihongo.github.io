// Jalankan: node tools/test_pindah_kanji.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { salinSrs, salinTulis } from "../js/kanji-pindah.js";
const J = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const lama = (p) => JSON.parse(execSync(`git show ${process.env.DASAR || "HEAD"}:${p}`, { maxBuffer: 1 << 26 }));

// 1. posisi lama tidak bergeser di semua berkas (hanya boleh bertambah "pindah")
for (const jenis of ["kosakata", "kanji", "kanji-kata", "bunpou"]) for (let n = 1; n <= 5; n++) {
  const p = `data/${jenis}-n${n}.json`, a = lama(p), b = J(p);
  assert.ok(b.length >= a.length, p);
  a.forEach((x, i) => { const { pindah, ...y } = b[i]; assert.deepEqual(y, x, `${p}[${i}]`); });
}
const n1 = J("data/kanji-kata-n1.json"), n2 = J("data/kanji-kata-n2.json");
// 2. kunci unik & nomor = posisi di kanji-kata
for (const d of [n1, n2]) { d.forEach((x, i) => assert.equal(x.no, i + 1)); }
assert.equal(new Set(n2.map((x) => x.skey)).size, n2.length, "skey N2 unik");
const dipindah = n2.filter((x) => x.dari);
assert.ok(dipindah.every((x) => n1.some((y) => y.pindah === "n2" && y.skey === x.dari)));
// 3. migrasi SRS: menyalin, tidak menimpa, idempoten, N1 utuh
const [a, b] = dipindah;
const s1 = { [a.dari]: { n: 3 }, [b.dari]: { n: 5 } }, s2 = { [b.skey]: { n: 9 } };
const hasil = structuredClone(salinSrs(n2, s2, s1));
assert.equal(hasil[a.skey].n, 3); assert.equal(hasil[b.skey].n, 9);
assert.deepEqual(salinSrs(n2, s2, s1), hasil); assert.equal(s1[a.dari].n, 3);
// 4. migrasi latihan tulis
const P = { n1: { [a.dw]: { s: 1, m: 1 } } };
assert.equal(salinTulis(n2, P), true);
assert.deepEqual(P.n2[a.satuan ? a.pno : 300000 + a.no], { s: 1, m: 1 });
assert.equal(salinTulis(n2, P), false); assert.equal(salinTulis(n2, {}), false);
// 5. data goresan ada untuk kanji baru
const strok = new Set(fs.readdirSync("data/kanji-strokes").filter((f) => !f.startsWith("_")).flatMap((f) => Object.keys(J("data/kanji-strokes/" + f))));
assert.deepEqual([..."椅誰鍵頃捉諦"].filter((c) => !strok.has(c)), []);
console.log("lulus:", dipindah.length, "kata bermigrasi");
