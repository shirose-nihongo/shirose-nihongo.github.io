// Perbaikan massal bank lama: pengecoh 漢字読み ber-ゃゅょ besar (しやく) dan 冩真.
// Menulis file versi baru lalu mengarahkan jlpt/index.json ke sana (LAPORAN-AWAL.md §8).
import fs from "fs";
import assert from "assert";
const root = new URL("../../jlpt/", import.meta.url);
const read = f => fs.readFileSync(new URL(f, root), "utf8");

const besar = s => s.replace(/[ゃゅょ]/g, c => ({ ゃ: "や", ゅ: "ゆ", ょ: "よ" })[c]);
const janggal = (o, benar) => o !== benar && besar(o) === besar(benar);
const DAKU = ["かが", "きぎ", "くぐ", "けげ", "こご", "さざ", "しじ", "すず", "せぜ", "そぞ", "ただ", "てで", "とど", "はば", "ひび", "ふぶ", "へべ", "ほぼ"];
const PANJANG = /[おこそとのほもよろごぞどぼぽょくすつぬふむゆるぐずづぶぷゅ]/; // tanpa う supaya tidak jadi うう

// Pengecoh wajar ala ujian asli: vokal panjang ditambah/dibuang, lalu dakuten.
function calon(k) {
  const out = [];
  for (let i = 0; i < k.length; i++) {
    if (k[i] === "う" && i > 0) out.push(k.slice(0, i) + k.slice(i + 1));
    if (PANJANG.test(k[i]) && !"うゃゅょっ".includes(k[i + 1] || "")) out.push(k.slice(0, i + 1) + "う" + k.slice(i + 1));
  }
  for (let i = 0; i < k.length; i++) {
    const p = DAKU.find(d => d.includes(k[i]));
    if (p) out.push(k.slice(0, i) + p[1 - p.indexOf(k[i])] + k.slice(i + 1));
  }
  // Cadangan: tukar ゃ/ゅ/ょ (でんしゃ → でんしょ).
  for (let i = 0; i < k.length; i++)
    if ("ゃゅょ".includes(k[i]))
      for (const c of "ょゅゃ") if (c !== k[i]) out.push(k.slice(0, i) + c + k.slice(i + 1));
  return out;
}

function perbaiki(pkg) {
  let n = 0;
  for (const s of pkg.sections) for (const it of s.items || []) {
    if (!it.opts) continue;
    const benar = it.opts[it.ans];
    it.opts.forEach((o, i) => {
      let baru = null;
      if (it.tipe === "yomi" && i !== it.ans && janggal(o, benar))
        baru = calon(benar).find(c => c !== benar && !it.opts.includes(c));
      else if (i !== it.ans && o.includes("冩"))
        baru = ["社真", "写直", "写具"].find(c => !it.opts.includes(c));
      if (!baru) return;
      it.opts[i] = baru;
      if (it.ex?.opsi?.[i]) it.ex.opsi[i] = it.ex.opsi[i].split(o).join(baru);
      n++;
    });
    assert.strictEqual(new Set(it.opts).size, it.opts.length, "opsi dobel: " + it.q);
    assert.strictEqual(it.opts[it.ans], benar);
  }
  return n;
}

let index = read("index.json");
const files = Object.values(JSON.parse(index).level).flatMap(lv => Object.values(lv).flat().map(e => e.file));
let total = 0, paket = 0;
const sisa = [];
for (const file of files) {
  const pkg = JSON.parse(read(file));
  const n = perbaiki(pkg);
  for (const s of pkg.sections) for (const it of s.items || [])
    if (it.tipe === "yomi" && it.opts.some(o => janggal(o, it.opts[it.ans]))) sisa.push(file + " " + it.q + " " + it.opts.join("|") + " →" + it.ans);
  if (!n) continue;
  const v = +(file.match(/\.v(\d+)\.json$/)?.[1] || 1) + 1;
  const baru = file.replace(/(\.v\d+)?\.json$/, `.v${v}.json`);
  fs.writeFileSync(new URL(baru, root), JSON.stringify(pkg));
  assert(index.includes(`"${file}"`));
  index = index.replace(`"${file}"`, `"${baru}"`);
  total += n; paket++;
}
fs.writeFileSync(new URL("index.json", root), index);
console.log({ diganti: total, paket, sisa: sisa.length });
console.log(sisa.slice(0, 5));
