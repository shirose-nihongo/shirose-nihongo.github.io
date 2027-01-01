// Tes karaoke & maid café: lagu, ketukan, aturan fals, dan semua file suaranya ada.
// Server: python3 -m http.server 8765. Jalankan: node tools/test-karaoke.mjs
import fs from "fs";
import assert from "assert";
import { LAGU } from "../js/lagu-karaoke.js";
const src = fs.readFileSync("js/main-karaoke.js", "utf8"), potong = (a, b) => src.slice(src.indexOf(a), src.indexOf(b)).replace(/export /g, "");
const { ketukan, meleset } = new Function(src.match(/const PAS = .*?, BOLEH = [.\d]+/)[0] + ";" + potong("export function ketukan", "async function pilihLagu") + "return { ketukan, meleset };")();

assert(LAGU.length >= 8);
for (const L of LAGU) {
  for (const k of "wci") assert(fs.statSync(`assets/dunia/karaoke/${L.id}-${k}.mp3`).size > 50000, L.id + k);
  assert.equal(L.baris[0][0], 0, "baris pertama mulai dari not pertama " + L.id);
  for (const r of [.9, .5]) {
    const K = ketukan(L, r);
    assert(K.length >= 15 && new Set(K.map(k => k.j)).size === 3, `${L.id}: ketukan cukup dan tiga tombol terpakai`);
    assert.equal(K.map(k => k.kana).join(""), L.not.map(n => n[3]).join(""), "tidak ada suku kata hilang " + L.id);
    K.forEach((k, i) => { assert(k.sampai > k.t); if (i) assert(k.t - K[i - 1].t >= .44, `${L.id}: jarak ketukan masih terkejar jari`); });
    const tb = {}; for (const k of K) assert.equal(tb[k.p] ??= k.j, k.j, "nada sama = tombol sama");
  }
}
assert.equal(meleset(0), 0); assert.equal(meleset(.08), 0);
assert(meleset(.2) < -90 && meleset(-.2) > 90, "telat turun, kecepatan naik");
assert(Math.abs(meleset(.24)) > Math.abs(meleset(.1)), "makin meleset makin fals");
assert(meleset(0, 1) > 200 && meleset(0, -2) < -400, "salah tombol jauh lebih fals");

/* kalimat maid & klipnya */
const { execFileSync } = await import("child_process"), { kunci } = await import("../js/dunia-suara.js");
const kal = JSON.parse(execFileSync("node", ["tools/karaoke/kalimat.mjs"], { encoding: "utf8" })), polos = (t) => t.replace(/([^\s\[\]ぁ-ゖァ-ヺー、。！？]+)\[[^\]]+\]/g, "$1");
let n = 0; for (const [t, akhir] of [...kal.m.map(t => [t, [""]]), ...kal.p.map(t => [t, ["c", "w"]])]) for (const a of akhir) { n++; assert(fs.existsSync(`assets/dunia/suara/${kunci(polos(t))}${a}.mp3`), "klip hilang: " + t); }
console.log("✅ karaoke ok:", LAGU.length, "lagu,", n, "klip maid café");
