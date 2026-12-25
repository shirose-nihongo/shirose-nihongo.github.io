// node tools/test_pindah_kanji.mjs — kanji/bunpou satu level (kosakata boleh dobel), progres tersalin, silabus lengkap.
import assert from "node:assert";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { levelAsal, salinSrs, salinTulis } from "../js/kanji-pindah.js";

const J = (p) => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const LV = ["n5", "n4", "n3", "n2", "n1"];
const bersih = (s) => String(s || "").replace(/\[[^\]]*\]/g, "").trim();
const data = Object.fromEntries(["kosakata", "kanji", "kanji-kata", "bunpou"].map(t => [t, Object.fromEntries(LV.map(l => [l, J(`data/${t}-${l}.json`)]))]));

// 1. Nol dobel (tulisan + bacaan) di antara entri tampil, antar maupun dalam level.
for (const [t, kunci] of [["kanji", e => e.k], ["kanji-kata", e => e.k + "|" + e.kana]]) {
  const seen = new Map();
  for (const l of LV) for (const e of data[t][l]) {
    if (e.pindah) continue;
    assert.ok(!seen.has(kunci(e)), `${t} dobel ${kunci(e)}: ${seen.get(kunci(e))} & ${l}`);
    seen.set(kunci(e), l);
  }
}

// 2. Tidak ada entri lama yang dihapus/digeser dibanding commit sebelum dedup.
for (const t of ["kosakata", "kanji", "kanji-kata", "bunpou"]) for (const l of LV) {
  const lama = JSON.parse(execFileSync("git", ["show", `7ad70b34:data/${t}-${l}.json`], { maxBuffer: 1 << 26 }));
  lama.forEach((e, i) => assert.equal(data[t][l][i]?.k ?? data[t][l][i]?.kata ?? data[t][l][i]?.pola, e.k ?? e.kata ?? e.pola, `${t}-${l}#${i} bergeser`));
}

// Kosakata: hanya N5 yang disembunyikan (PINDAH_KOSAKATA); entri lama utuh, tiap yang pindah punya entri tujuan + jalur progres.
for (const l of LV) {
  const lama = JSON.parse(execFileSync("git", ["show", `7ad70b34:data/kosakata-${l}.json`], { maxBuffer: 1 << 26 }));
  lama.forEach((e, i) => assert.ok(data.kosakata[l][i].kata === e.kata && data.kosakata[l][i].arti === e.arti, `kosakata-${l}#${i}`));
  if (l !== "n5") assert.ok(data.kosakata[l].every(e => !e.pindah), `kosakata-${l} disembunyikan`);
}
data.kosakata.n5.forEach((e, i) => {
  if (!e.pindah) return;
  const asal = "k:" + (e.no ?? i + 1), daftar = data.kosakata[e.pindah];
  const j = daftar.findIndex(x => (x.dari || []).some(([a, k]) => a === "n5" && k === asal));
  const u = daftar[j];
  assert.ok(u && !u.pindah && bersih(u.kata) === bersih(e.kata) && u.kana === e.kana, `kosakata-n5#${i} ${e.kata}`);
  const no = u.no ?? j + 1;
  assert.deepEqual(salinSrs([{ ...u, no }], {}, { n5: { [asal]: { n: 4 } } })["k:" + no], { n: 4 });
});
for (const l of LV) {   // kunci SRS kosakata unik per level
  const nos = data.kosakata[l].map((e, i) => e.no ?? i + 1);
  assert.equal(new Set(nos).size, nos.length, `kosakata-${l}: no bentrok`);
}
for (const k of ["です","はい", "洗濯機"]) assert.ok(data.kosakata.n5.some(e => e.kata === k && !e.pindah), k);

// 3. Setiap entri tersembunyi (kata kanji & bunpou) bisa disalin progresnya ke level tujuan.
for (const l of LV) {
  for (const [t, key] of [["kanji-kata", e => e.skey], ["bunpou", (e, i) => `b:${l}:${e.no ?? i + 1}`]]) {
    data[t][l].forEach((e, i) => {
      if (!e.pindah) return;
      // pindahan bisa berantai (n3→n4→n5): entri tampilnya harus membawa asal ini langsung.
      assert.ok(LV.some(t2 => data[t][t2].some(x => !x.pindah && (x.dari || []).some(([a, k]) => a === l && k === key(e, i)))), `${t}-${l}#${i} tanpa jalur progres`);
    });
  }
}
const n5 = data.bunpou.n5.map((e, i) => ({ ...e, no: e.no ?? i + 1 }));
const tujuan = n5.find(e => e.dari?.length);
const [asal, kunci] = tujuan.dari[0];
const lama = { [asal]: { [kunci]: { n: 3 } } };
assert.ok(levelAsal(n5).includes(asal));
const srs = salinSrs(n5, {}, lama);
assert.deepEqual(srs[tujuan.skey], { n: 3 });
assert.deepEqual(salinSrs(n5, structuredClone(srs), lama), srs, "idempoten");
assert.deepEqual(salinSrs(n5, { [tujuan.skey]: { n: 9 } }, lama)[tujuan.skey], { n: 9 }, "progres baru tidak ditimpa");

const kk = data["kanji-kata"].n5, w = kk.find(e => e.dw?.length), [a, no] = w.dw[0];
const P = { [a]: { [no]: { m: 1 } } };
assert.equal(salinTulis("n5", kk, P), true);
assert.equal(P.n5[w.satuan ? w.pno : 300000 + w.no].m, 1);
assert.equal(salinTulis("n5", kk, P), false);

// 4. Silabus: jadwal lama sama persis; semua materi tampil terjadwal tepat sekali.
for (const l of LV) {
  const s = J(`data/silabus/${l}.json`);
  const asli = JSON.parse(execFileSync("git", ["show", `7ad70b34:data/silabus/${l}.json`], { maxBuffer: 1 << 26 }));
  assert.deepEqual(s.hari, asli.hari, `${l}: jadwal lama berubah`);
  const ids = s.hari.filter(h => h.jenis === "belajar").flatMap(h => Object.values(h.materi).flat()).concat(Object.values(s.tambahan).flat());
  assert.equal(ids.length, new Set(ids).size, `${l}: jadwal dobel`);
  const set = new Set(ids);
  for (const t of ["kosakata", "kanji-kata", "bunpou"]) data[t][l].forEach((e, i) => e.pindah || assert.ok(set.has(`${t}-${l}#${i}`), `${t}-${l}#${i} tak terjadwal`));
}
console.log("OK", Object.fromEntries(["kosakata", "kanji", "kanji-kata", "bunpou"].map(t => [t, LV.map(l => data[t][l].filter(e => !e.pindah).length).join("/")])));
