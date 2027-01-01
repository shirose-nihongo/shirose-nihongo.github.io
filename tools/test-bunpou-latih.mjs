// Tes data latihan bunpou: semua pola punya soal rumpang yang sehat. Jalankan: node tools/test-bunpou-latih.mjs
import fs from "fs";
import assert from "assert";
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
globalThis.fetch = async (u) => ({ ok: true, json: async () => J(u.split("?")[0]) });
const BL = await import("../js/bunpou-latih.js");
const KEMBAR = [["それ", "あれ"], ["その", "あの"], ["そこ", "あそこ"]];
for (const lv of BL.LV_LATIH) {
  const bun = J(`data/bunpou-${lv}.json`), d = await BL.muat(lv);
  let soal = 0;
  assert(Object.keys(d).every(i => bun[i]), lv + ": indeks di luar daftar pola");
  bun.forEach((it, i) => {
    const s = BL.soalPola(lv, i); soal += s.length;
    if (!it.pindah) assert(s.length, `${lv}#${i} ${it.pola}: tidak ada soal rumpang`);
    for (const x of s) {
      const di = `${lv}#${i} ${x.baca}`;
      assert(x.opts.filter(o => o === x.benar).length === 1, di + ": jawaban benar harus tepat satu");
      assert(new Set(x.opts).size === x.opts.length && x.opts.length >= 3, di + ": pilihan kurang / ganda");
      assert(x.q.includes("（") && x.arti, di + ": kalimat atau arti kosong");
      assert(x.opts.every(o => o.includes("[")) || x.opts.every(o => !o.includes("[")) || x.opts.every(o => o.includes("[") || !/[㐀-鿿]/.test(o)), di + ": furigana membocorkan jawaban");
      for (const g of KEMBAR) assert(!(g.includes(x.benar) && x.opts.filter(o => g.includes(o)).length > 1), di + ": それ/あれ ambigu");
    }
  });
  console.log("ok", lv, bun.length, "pola,", soal, "soal");
}
